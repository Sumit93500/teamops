// data/approvers.js (MG1, 2026-12-08): who decides the manager stage of a request, worked out each time it is read. One resolver for
// every manager-stage approval: leave, attendance requests (corrections and day fixes), expense claims, shift changes, client visits,
// temporary places and location changes. Overtime stays permission-based (data/overtime-store.js); the old asset-request chain is closed.
//
// The people-manager flag  "officeos:manager-flags"  { version: 1, flags: { [userId]: { value: true | false, by, at } } }
//   Set by HR or an Admin (users:edit) on the employee form, audited (people-manager-set). Until someone has a stored flag it reads true
//   when anyone who is not inactive reports to them (reportingManagerId), false otherwise; a stored flag wins. data/users.js is untouched.
// The resolver  approverFor(requesterId, kind, day) -> { approverId | null, via, chain, delegatorId? }
//   via "manager" | "skip-level" | "delegate" | "hr". Start at the requester's reporting manager and walk up the reporting chain
//   (cycle-safe, at most 10 steps). Skip anyone who is not flagged, is inactive, is the requester, or is away today (status "on-leave",
//   or an approved leave that is not work from home covering today) with no delegate. A flagged manager with a delegation live today
//   for the kind sends it to the delegate (one hop: a delegate's own delegation is never followed); a delegate who is the requester, or
//   can't act, passes it up from the delegator. Nobody qualifies: approverId null, via "hr", and each kind's own fallback decides
//   (HR or an Admin; Finance for an expense claim, as before). chain: [{ id, step }] in the order walked; step is "approver",
//   "delegated", "not-flagged", "inactive", "requester", "away", "delegate-is-requester" or "delegate-cannot-act".
// Escalation  routeFor({ userId, kind, sentOn }, day) -> the resolver's answer, plus escalated { fromId, days, waited } | null, previousId
//   Working days (holidays.js: weekends and national / company holidays) counted after the later of the day the request reached the
//   manager stage and ESCALATION_FROM (the day MG1 took effect: older requests don't all escalate at once), up to today. More than the
//   kind's SLA: it moves ONE step up the chain from whoever it was with (the delegator for a delegated item), else to HR. The new
//   approver and the previous one may both decide it. Worked out at read time from the stored day and the clock: a read never writes.
//   The audit entry (approval-escalated) is written by the store that records the decision, when the new approver decides.
// Delegation  "officeos:delegations"  { version: 1, next, list: [{ id "DG-n", fromId, toId, from, to, kinds "all" | [kind], note, setBy, setAt,
//   endedAt | null, endedBy | null }] }. A flagged manager hands their approvals to another flagged manager for a date range (both days
//   included, at most the rules' maxDelegationDays), for every kind or chosen kinds; HR or an Admin (approvals:settings) may set one for
//   someone, with a note. Live while from <= today <= to and not ended: it ends by itself after its last day (nothing is written then)
//   and may be ended early (delegation-ended). No re-delegation: someone covering for another can't hand approvals on, and nobody can
//   cover while they have handed on their own.
// Rules  "officeos:approval-rules"  { version: 1, sla: { [kind]: working days }, maxDelegationDays } (HR, Admin: approvals:settings).
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { dayNumber, isoFromDayNumber, isValidDate, dayOffChecker } from "./holidays.js";
import { allRequests } from "./leave-store.js";   // read only inside functions: leave-store loads this file through approval-chain.js
import { logEvent } from "./audit-trail.js";

// TE1: "travel" (trip requests, data/travel.js) and "advance" (cash advances, data/advances.js) added; "places" now means location
// changes only (CI3: a temporary home is set by the person, with no approval; requests already waiting are still decided as before).
export const APPROVAL_KINDS = ["leave", "attendance", "expenses", "visits", "shifts", "places", "travel", "advance", "exit", "goal", "appeal", "pip", "requisition", "offer", "payitem", "settlement"];   // OX1: exit = resignations (data/exits.js); PM1: goal = individual goals (data/perf-goals.js); RC1: requisition = openings (data/rec-requisitions.js), offer (data/rec-offers.js); PY1: payitem = one-time pay items (data/pay-items.js); PY2: settlement = final settlements (data/settlements.js)
// PM2: decided by HR alone (performance:manage), never by a manager: an appeal (data/review-results.js), the start of an improvement plan (data/improvement-plans.js).
// They have working days to answer like every kind, but nobody hands them on and they don't move up: past the SLA they read "late".
export const HR_KINDS = ["appeal", "pip"];
// RC1: kinds whose way is fixed in code and never includes a manager: HR's own, offers (HR, then Finance) and, PY1, one-time pay items (Finance), PY2: final settlements (HR, then Finance). Nobody hands them on.
export const FIXED_KINDS = [...HR_KINDS, "offer", "payitem", "settlement"];
export const KIND_WORDS = { leave: "Leave", attendance: "Attendance requests", expenses: "Expense claims", visits: "Client visits", shifts: "Shift changes", places: "Location changes", travel: "Trips", advance: "Advances", exit: "Resignations", goal: "Goals", appeal: "Appeals", pip: "Improvement plans", requisition: "Openings", offer: "Offers", payitem: "One-time pay items", settlement: "Final settlements" };
// AD2: what each kind is and who decides it in turn, for the Approval workflows page (data/workflow-settings.js); every kind has an entry
export const KIND_INFO = {
  leave: { about: "Leave and work from home", route: ["Manager", "HR"] },
  attendance: { about: "Corrections and day fixes", route: ["Manager", "HR"] },
  expenses: { about: "Money claimed back", route: ["Manager", "Finance", "Admin for large claims"] },
  visits: { about: "Visits to a client or another site", route: ["Manager"] },
  shifts: { about: "Another shift, or a swap with a teammate", route: ["Manager"] },
  places: { about: "A saved place that has to move", route: ["Manager", "IT"] },
  travel: { about: "A trip and its estimate", route: ["Manager", "Finance, with an advance or over the limit"] },
  advance: { about: "Money before it is spent", route: ["Manager", "Finance"] },
  exit: { about: "Leaving the company", route: ["Manager", "HR"] },
  goal: { about: "A person's own goals", route: ["Manager"] },
  appeal: { about: "Disagreeing with a review result", route: ["HR"] },
  pip: { about: "Starting an improvement plan", route: ["HR"] },
  requisition: { about: "A new opening on a team", route: ["Manager", "HR", "Finance"] },   // RC1
  offer: { about: "An offer to a candidate", route: ["HR", "Finance"] },
  payitem: { about: "An amount paid or deducted once", route: ["Finance"] },   // PY1
  settlement: { about: "What someone who leaves is paid", route: ["HR", "Finance"] },   // PY2
};
export const SLA_DEFAULTS = { leave: 2, attendance: 2, expenses: 3, visits: 1, shifts: 2, places: 2, travel: 2, advance: 1, exit: 2, goal: 3, appeal: 5, pip: 2, requisition: 3, offer: 2, payitem: 2, settlement: 3 };
export const SLA_MIN = 1, SLA_MAX = 20;
export const REMINDER_PCT = 50;   // AD2
export const DELEGATION_DAYS_DEFAULT = 60, DELEGATION_DAYS_MIN = 1, DELEGATION_DAYS_MAX = 90;
export const ESCALATION_FROM = "2026-12-08";
export const MAX_DEPTH = 10;
export const NOTE_MIN = 3, NOTE_MAX = 200;
export const VIA_WORDS = { manager: "manager", "skip-level": "next manager up", delegate: "delegate", hr: "HR", admin: "Admin" };   // AD2: admin

const FLAGS = "manager-flags", DELEGATIONS = "delegations", RULES = "approval-rules";
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });
const copy = (v) => JSON.parse(JSON.stringify(v));
const pad = (n) => String(n).padStart(2, "0");
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const nameOf = (id) => getUser(id)?.name ?? id;
// today on the local calendar, as leave and attendance read "today"
export const todayLocal = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
// the local calendar day of a stored instant (ISO timestamp), or the date itself when given one
export function localDay(stamp) {
  if (!stamp) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(stamp)) return stamp;
  const d = new Date(stamp);
  return Number.isNaN(d.getTime()) ? null : `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// ---------- the people-manager flag ----------

function flagBox() {
  const b = load(FLAGS);
  return b && b.version === 1 && b.flags && typeof b.flags === "object" && !Array.isArray(b.flags) ? b : { version: 1, flags: {} };
}
// the stored flag (true / false), or null when none is stored
export function storedFlag(userId) {
  const f = flagBox().flags[userId];
  return f && typeof f.value === "boolean" ? f.value : null;
}
// does anyone who is not inactive report to this person (by reportingManagerId)?
export const hasReports = (userId) => Boolean(userId) && getAllUsers().some((u) => u.id !== userId && u.status !== "inactive" && u.reportingManagerId === userId);
export function isPeopleManager(userId) {
  const s = storedFlag(userId);
  return s === null ? hasReports(userId) : s;
}
// HR or an Admin (users:edit), never for themselves; only a change is written
export function setPeopleManager(actorId, userId, value) {
  const actor = active(actorId);
  if (!actor || !hasPermission(actor, "users:edit")) return fail("Only HR or an Admin can change who is a people manager.");
  const user = getUser(userId);
  if (!user) return fail("No such employee.");
  if (typeof value !== "boolean") return fail("Choose on or off.");
  if (isPeopleManager(userId) === value && storedFlag(userId) !== null) return { ok: true, changed: false };
  const box = flagBox();
  box.flags[userId] = { value, by: actor.id, at: new Date().toISOString() };
  if (!save(FLAGS, box)) return fail(SAVE_FAILED);
  logEvent({ actorId: actor.id, userId, kind: "people-manager-set", detail: `${user.name}: people manager ${value ? "on" : "off"}` });
  return { ok: true, changed: true };
}

// ---------- the rules ----------

export function approvalRules() {
  const b = load(RULES);
  const sla = { ...SLA_DEFAULTS };
  if (b && b.version === 1 && b.sla && typeof b.sla === "object") for (const k of APPROVAL_KINDS) if (Number.isInteger(b.sla[k]) && b.sla[k] >= SLA_MIN && b.sla[k] <= SLA_MAX) sla[k] = b.sla[k];
  const max = b && b.version === 1 && Number.isInteger(b.maxDelegationDays) && b.maxDelegationDays >= DELEGATION_DAYS_MIN && b.maxDelegationDays <= DELEGATION_DAYS_MAX ? b.maxDelegationDays : DELEGATION_DAYS_DEFAULT;
  return { sla, maxDelegationDays: max };
}
export const mayChangeRules = (actorId) => { const a = active(actorId); return Boolean(a) && hasPermission(a, "approvals:settings"); };
// fields: { sla: { [kind]: n }, maxDelegationDays } (either may be left out). Whole numbers in range; an error names its field.
export function setApprovalRules(actorId, fields = {}) {
  if (!mayChangeRules(actorId)) return fail("Only HR or an Admin can change the approval rules.");
  const now = approvalRules();
  const sla = { ...now.sla };
  for (const k of APPROVAL_KINDS) {
    if (fields.sla?.[k] === undefined) continue;
    const n = Number(fields.sla[k]);
    if (!Number.isInteger(n) || n < SLA_MIN || n > SLA_MAX) return fail(`${KIND_WORDS[k]}: enter a whole number of working days from ${SLA_MIN} to ${SLA_MAX}.`, `sla-${k}`);
    sla[k] = n;
  }
  let max = now.maxDelegationDays;
  if (fields.maxDelegationDays !== undefined) {
    max = Number(fields.maxDelegationDays);
    if (!Number.isInteger(max) || max < DELEGATION_DAYS_MIN || max > DELEGATION_DAYS_MAX) return fail(`Enter a whole number of days from ${DELEGATION_DAYS_MIN} to ${DELEGATION_DAYS_MAX}.`, "max-delegation");
  }
  if (APPROVAL_KINDS.every((k) => sla[k] === now.sla[k]) && max === now.maxDelegationDays) return { ok: true, changed: false, rules: now };
  if (!save(RULES, { version: 1, sla, maxDelegationDays: max })) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "approval-rules-changed", detail: `${APPROVAL_KINDS.map((k) => `${KIND_WORDS[k]} ${sla[k]}`).join(", ")}; delegation up to ${max} days` });
  return { ok: true, changed: true, rules: approvalRules() };
}

// ---------- delegations ----------

function delegationBox() {
  const b = load(DELEGATIONS);
  return b && b.version === 1 && Number.isInteger(b.next) && Array.isArray(b.list) ? b : { version: 1, next: 1, list: [] };
}
const covers = (d, kind) => d.kinds === "all" || (Array.isArray(d.kinds) && d.kinds.includes(kind));
const isLive = (d, day) => !d.endedAt && d.from <= day && day <= d.to;
const overlaps = (d, from, to) => !d.endedAt && d.from <= to && from <= d.to;
export const allDelegations = () => copy(delegationBox().list);
// "upcoming" | "live" | "ended" (ended early, or past its last day)
export function delegationState(d, day = todayLocal()) {
  if (d.endedAt || d.to < day) return "ended";
  return d.from > day ? "upcoming" : "live";
}
// this person's delegation live today for this kind, or null
export function liveDelegationOf(userId, kind, day = todayLocal()) {
  const d = delegationBox().list.find((x) => x.fromId === userId && isLive(x, day) && covers(x, kind));
  return d ? copy(d) : null;
}
// who sees which: HR and an Admin (approvals:settings) every one; anyone else the ones they handed on or cover. Newest first.
export function delegationsFor(viewerId) {
  const v = active(viewerId);
  if (!v) return [];
  const all = hasPermission(v, "approvals:settings");
  return copy(delegationBox().list.filter((d) => all || d.fromId === v.id || d.toId === v.id)).sort((a, b) => b.id.localeCompare(a.id, "en", { numeric: true }));
}
// may this person hand on approvals at all? Their own (approvals:delegate and flagged), or anyone's (approvals:settings)
export const mayDelegateOwn = (actorId) => { const a = active(actorId); return Boolean(a) && hasPermission(a, "approvals:delegate") && isPeopleManager(a.id); };
export const mayDelegateFor = (actorId) => { const a = active(actorId); return Boolean(a) && hasPermission(a, "approvals:settings"); };
// the flagged managers someone may hand approvals to (active, flagged, not the person)
export const delegateChoices = (fromId) => getAllUsers().filter((u) => u.id !== fromId && u.status !== "inactive" && isPeopleManager(u.id)).sort((a, b) => a.name.localeCompare(b.name));

// null when the delegation could be set, else { ok: false, error, field }
export function delegationProblem(actorId, fields = {}, today = todayLocal()) {
  const actor = active(actorId);
  if (!actor) return fail("Sign in again.");
  const fromId = fields.fromId || actor.id;
  const own = fromId === actor.id;
  if (own ? !mayDelegateOwn(actor.id) : !mayDelegateFor(actor.id)) return fail(own ? "Only a people manager can hand on their approvals." : "Only HR or an Admin can set a delegation for someone else.");
  const from = active(fromId);
  if (!from) return fail("Choose an active person whose approvals are handed on.", "fromId");
  if (!isPeopleManager(from.id)) return fail(`${from.name} is not a people manager.`, "fromId");
  const to = active(fields.toId);
  if (!to) return fail("Choose who covers the approvals.", "toId");
  if (to.id === from.id) return fail("Choose someone else to cover.", "toId");
  if (!isPeopleManager(to.id)) return fail(`${to.name} is not a people manager: choose a people manager to cover.`, "toId");
  const start = String(fields.from ?? ""), end = String(fields.to ?? "");
  if (!isValidDate(start)) return fail("Choose the first day.", "from");
  if (!isValidDate(end)) return fail("Choose the last day.", "to");
  if (start < today) return fail("The first day can't be in the past.", "from");
  if (end < start) return fail("The last day can't be before the first.", "to");
  const max = approvalRules().maxDelegationDays;
  if (dayNumber(end) - dayNumber(start) + 1 > max) return fail(`A delegation can cover at most ${max} days.`, "to");
  const kinds = fields.kinds ?? "all";
  if (kinds !== "all" && (!Array.isArray(kinds) || !kinds.length || kinds.some((k) => !APPROVAL_KINDS.includes(k) || FIXED_KINDS.includes(k)))) return fail("Choose what is handed on.", "kinds");
  const text = clean(fields.note);
  if (!own && text.length < NOTE_MIN) return fail(`Say why (${NOTE_MIN} to ${NOTE_MAX} characters).`, "note");
  if (text.length > NOTE_MAX) return fail(`Keep the note to ${NOTE_MAX} characters.`, "note");
  const list = delegationBox().list;
  if (list.some((d) => d.fromId === from.id && overlaps(d, start, end))) return fail(`${own ? "You have" : `${from.name} has`} already handed on approvals for some of those days.`, "from");
  // no re-delegation: someone covering for another on those days can't hand approvals on, and nobody covers while away themselves
  const covering = list.find((d) => d.toId === from.id && overlaps(d, start, end));
  if (covering) return fail(`${own ? "You are" : `${from.name} is`} covering for ${nameOf(covering.fromId)} on some of those days, so approvals can't be handed on again.`, "toId");
  if (list.some((d) => d.fromId === to.id && overlaps(d, start, end))) return fail(`${to.name} has handed on their own approvals for some of those days.`, "toId");
  return null;
}
export function setDelegation(actorId, fields = {}, today = todayLocal()) {
  const problem = delegationProblem(actorId, fields, today);
  if (problem) return problem;
  const actor = getUser(actorId);
  const box = delegationBox();
  const row = { id: `DG-${box.next}`, fromId: fields.fromId || actor.id, toId: fields.toId, from: fields.from, to: fields.to, kinds: fields.kinds === undefined || fields.kinds === "all" ? "all" : [...fields.kinds],
    note: clean(fields.note), setBy: actor.id, setAt: new Date().toISOString(), endedAt: null, endedBy: null };
  box.list.push(row);
  box.next += 1;
  if (!save(DELEGATIONS, box)) return fail(SAVE_FAILED);
  logEvent({ actorId: actor.id, userId: row.fromId, kind: "delegation-set", detail: `${row.id}: ${nameOf(row.fromId)} to ${nameOf(row.toId)}, ${dayText(row.from)} to ${dayText(row.to)}, ${row.kinds === "all" ? "all approvals" : row.kinds.map((k) => KIND_WORDS[k].toLowerCase()).join(", ")}${row.note ? `: ${row.note}` : ""}` });
  return { ok: true, record: copy(row) };
}
// the person who handed them on, or HR / an Admin (approvals:settings); only while upcoming or live
export function mayEndDelegation(actorId, d, day = todayLocal()) {
  const a = active(actorId);
  return Boolean(a && d) && delegationState(d, day) !== "ended" && (d.fromId === a.id || hasPermission(a, "approvals:settings"));
}
export function endDelegation(actorId, id, day = todayLocal()) {
  const box = delegationBox();
  const row = box.list.find((d) => d.id === id);
  if (!row) return fail("That delegation doesn't exist.");
  if (delegationState(row, day) === "ended") return fail("That delegation has already ended.");
  if (!mayEndDelegation(actorId, row, day)) return fail("Only the person who handed on their approvals, HR or an Admin can end this.");
  row.endedAt = new Date().toISOString();
  row.endedBy = actorId;
  if (!save(DELEGATIONS, box)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: row.fromId, kind: "delegation-ended", detail: `${row.id}: ${nameOf(row.fromId)} to ${nameOf(row.toId)}, ${dayText(row.from)} to ${dayText(row.to)}` });
  return { ok: true, record: copy(row) };
}

// ---------- the resolver ----------

// away today: status "on-leave", or an approved leave (not work from home) covering the day
function awayCheck(day) {
  let leaveBy = null;
  return (u) => {
    if (u.status === "on-leave") return true;
    if (!leaveBy) { leaveBy = new Set(); for (const r of allRequests()) if (r.status === "approved" && r.type !== "wfh" && r.from <= day && day <= r.to) leaveBy.add(r.userId); }
    return leaveBy.has(u.id);
  };
}
// why this person can't be the approver for this requester (before delegation and absence), or null
function cannotDecide(u, requesterId) {
  if (!u) return "inactive";
  if (u.status === "inactive") return "inactive";
  if (u.id === requesterId) return "requester";
  if (!isPeopleManager(u.id)) return "not-flagged";
  return null;
}
// walk up from startId: the first person who can decide (or their delegate), or null; chain gets each step
function walk(startId, requesterId, kind, day, chain, seen, firstVia, isAway, mayHandOn = true) {   // AD2: mayHandOn false = delegations are ignored
  let id = startId, via = firstVia, steps = 0;
  while (id && steps < MAX_DEPTH && !seen.has(id)) {
    seen.add(id); steps += 1;
    const u = getUser(id);
    const why = cannotDecide(u, requesterId);
    if (why) chain.push({ id, step: why });
    else {
      const d = mayHandOn ? liveDelegationOf(id, kind, day) : null;
      const t = d ? getUser(d.toId) : null;
      const tWhy = d ? (t?.id === requesterId ? "requester" : !t || t.status === "inactive" || !isPeopleManager(t.id) || isAway(t) ? "cannot" : null) : null;
      if (d && !tWhy) { chain.push({ id, step: "delegated" }); return { approverId: t.id, via: "delegate", delegatorId: id, delegationId: d.id }; }
      if (d && tWhy === "requester") chain.push({ id, step: "delegate-is-requester" });
      else if (isAway(u)) chain.push({ id, step: d ? "delegate-cannot-act" : "away" });
      else { chain.push({ id, step: "approver" }); return { approverId: id, via }; }
    }
    id = u?.reportingManagerId ?? null;
    via = "skip-level";
  }
  return null;
}
export function approverFor(requesterId, kind, day = todayLocal(), mayHandOn = true) {
  const chain = [];
  const r = getUser(requesterId);
  const found = r ? walk(r.reportingManagerId ?? null, requesterId, kind, day, chain, new Set(), "manager", awayCheck(day), mayHandOn) : null;
  return found ? { ...found, chain } : { approverId: null, via: "hr", chain };
}

// working days after `start` up to and including `end` (weekends and national / company holidays don't count)
export function workingDaysAfter(start, end) {
  const a = dayNumber(start), b = dayNumber(end);
  if (a === null || b === null || b <= a) return 0;
  const off = dayOffChecker();
  let n = 0;
  for (let d = a + 1; d <= b && d - a <= 800; d += 1) if (!off(isoFromDayNumber(d))) n += 1;
  return n;
}
// request: { userId, kind, sentOn } (sentOn: the local day it reached the manager stage; none = never escalates)
// AD2: request.workflow, the rules stored on a request when it was sent (data/workflow-settings.js workflowStamp), decides its days, whether a
// delegation counts and where it goes when late: "manager" (the next one up, then HR: the only way without stored rules), "hr" / "finance"
// (nobody up the chain: the kind's own fallback) or "admin" (an active Admin, not the person or whoever it was with; none: the fallback).
// `remind` is true on a route whose time to answer is running out (reminderPct of the days, at least one day), never on one that moved up.
const adminFor = (...notThese) => getAllUsers().find((u) => u.role === "admin" && u.status !== "inactive" && !notThese.includes(u.id)) ?? null;
export function routeFor(request, day = todayLocal()) {
  const w = request.workflow ?? null, mayHandOn = w?.delegation !== false;   // AD2
  const base = approverFor(request.userId, request.kind, day, mayHandOn);
  const plain = { ...base, escalated: null, previousId: null };
  if (!base.approverId || !request.sentOn) return plain;
  const start = request.sentOn > ESCALATION_FROM ? request.sentOn : ESCALATION_FROM;
  const waited = workingDaysAfter(start, day), sla = w?.slaDays ?? approvalRules().sla[request.kind] ?? SLA_DEFAULTS[request.kind] ?? 2;
  if (waited <= sla) return waited >= Math.max(1, Math.ceil((sla * (w?.reminderPct ?? REMINDER_PCT)) / 100)) ? { ...plain, remind: true } : plain;
  const from = base.delegatorId ?? base.approverId;
  const chain = [...base.chain];
  const seen = new Set(chain.map((c) => c.id));
  seen.add(base.approverId);
  const to = w?.escalateTo ?? "manager", admin = to === "admin" ? adminFor(request.userId, from, base.approverId) : null;   // AD2
  if (admin) chain.push({ id: admin.id, step: "approver" });
  const up = to === "manager" ? walk(getUser(from)?.reportingManagerId ?? null, request.userId, request.kind, day, chain, seen, "skip-level", awayCheck(day), mayHandOn) : admin ? { approverId: admin.id, via: "admin" } : null;
  // QA-FIX 46: it moved up from the original approver (the delegator), not the cover; coverId names the cover, who may still decide (previousId)
  return { ...(up ?? { approverId: null, via: "hr" }), chain, escalated: { fromId: from, days: sla, waited, ...(base.delegatorId ? { coverId: base.approverId } : {}) }, previousId: base.approverId };
}
// PM2: the route of an HR kind: HR from the first day, and late once more than its SLA of working days has passed since it was sent
export function hrRoute(request, day = todayLocal()) {
  const waited = request.sentOn ? workingDaysAfter(request.sentOn, day) : 0, days = approvalRules().sla[request.kind];
  return { approverId: null, via: "hr", chain: [], escalated: null, previousId: null, waited, days, late: waited > days };
}
// may this person decide the manager stage on this route? The approver, or the previous one after an escalation. (A null approver:
// the kind's own fallback decides, and the caller checks that.)
export const decidesRoute = (route, userId) => Boolean(userId) && (userId === route.approverId || (Boolean(route.previousId) && userId === route.previousId));
// "Sneha Rao", "Aarav Mehta (covering for Sneha Rao)", "HR"; fallback words for a null approver
export function routeWords(route, fallback = "HR") {
  if (!route.approverId) return fallback;
  return route.via === "delegate" && route.delegatorId ? `${nameOf(route.approverId)} (covering for ${nameOf(route.delegatorId)})` : nameOf(route.approverId);
}
// "Escalated from Sneha Rao after 2 working days", or ""
export const escalationWords = (route) => (route.escalated ? `Escalated from ${nameOf(route.escalated.fromId)} after ${route.escalated.days} working ${route.escalated.days === 1 ? "day" : "days"}` : "");
// ---------- the bell: which "moved up" notices a person has read ----------
// "officeos:approval-notices"  { version: 1, read: { [userId]: [noticeKey] } }. Written only when the person opens a notice (a click),
// never by a read; a notice's key names the item and where it moved, so a further move is a new notice.
const NOTICES = "approval-notices", NOTICES_KEPT = 200;
function noticeBox() {
  const b = load(NOTICES);
  return b && b.version === 1 && b.read && typeof b.read === "object" && !Array.isArray(b.read) ? b : { version: 1, read: {} };
}
export const noticeKey = (kind, id, route) => `${kind}:${id}:${route.approverId ?? "hr"}`;
export const noticesRead = (userId) => new Set(Array.isArray(noticeBox().read[userId]) ? noticeBox().read[userId] : []);
export function markNoticeRead(userId, key) {
  if (!active(userId) || !key) return false;
  const box = noticeBox();
  const list = Array.isArray(box.read[userId]) ? box.read[userId] : [];
  if (list.includes(key)) return true;
  box.read[userId] = [...list, key].slice(-NOTICES_KEPT);
  return save(NOTICES, box);
}

// the record of an escalated decision: the stores call it when the new approver decides (nothing is written on a read)
export function noteEscalatedDecision(route, deciderId, requesterId, what) {
  if (!route?.escalated || deciderId === route.previousId) return;
  logEvent({ actorId: deciderId, userId: requesterId, kind: "approval-escalated", detail: `${what}: decided by ${nameOf(deciderId)} after it moved up from ${nameOf(route.escalated.fromId)} (${route.escalated.days} working days)` });
}