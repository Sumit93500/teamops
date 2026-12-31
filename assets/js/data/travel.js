// data/travel.js (TE1, 2026-12-08): trip requests (docs/travel-expenses.md). Expense claims stay in data/expenses-store.js, untouched; a
// claim sent for a trip is linked to it through data/claim-links.js.
//   "officeos:trips"  { version: 1, next, list: [trip] }
//   trip: { id "TR-n", userId, purpose, from, to, start, end, mode, lines: { travel, stay, allowance, other } (whole rupees), advance (0 =
//           none), status, appliedOn, requestedAt, advanceId | null, history: [{ at, by, what, note }], closedAt? }
//   status (stored): "waiting-manager" | "waiting-finance" | "approved" | "rejected" | "cancelled" | "closed"; shown as "in-trip" while
//           an approved trip's dates include today (tripStatus).
// Who decides: the approver from data/approvers.js approverFor(requester, "travel") (escalation by the "travel" SLA; nobody on the route:
// HR or an Admin, approvals:settings), then Finance (advances:manage) when the trip carries an advance or its estimate is above the
// settings' Finance limit. Approving the last stage makes the trip's advance (data/advances.js addTripAdvance), waiting for the payout.
// A trip can be cancelled by its requester before its start; closed by the requester or Finance once it has ended.
// Policy (data/expense-settings.js): a mode the settings don't allow, a daily allowance above days x the destination tier's rate, or stay
// above nights x the tier's hotel cap is flagged "Above policy", never refused. Claims linked to the trip more than overEstimatePct over
// its estimate are flagged "Over estimate", never refused. A read never writes.
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { routeFor, decidesRoute, noteEscalatedDecision, todayLocal } from "./approvers.js";
import { workflowStamp, needsRejectNote } from "./workflow-settings.js";   // AD2: the rules in force when a request is sent
import { dayNumber, isValidDate } from "./holidays.js";
import { logEvent } from "./audit-trail.js";
import { expenseSettings, cityTier, TRAVEL_MODES, MODE_WORDS } from "./expense-settings.js";
import { claimsLinkedTo, claimedOf, approvedOf, writeLink, linkOf } from "./claim-links.js";
import { submitExpense, getExpense } from "./expenses-store.js";
import { addTripAdvance, getAdvance } from "./advances.js";

const KEY = "trips";
export const LINE_KEYS = ["travel", "stay", "allowance", "other"];
export const LINE_WORDS = { travel: "Travel", stay: "Stay", allowance: "Daily allowance", other: "Other" };
export const TRIP_STATUS = { "waiting-manager": "Waiting for manager", "waiting-finance": "Waiting for Finance", approved: "Approved", "in-trip": "On the trip", rejected: "Rejected", cancelled: "Cancelled", closed: "Closed" };
export const TRIP_DAYS_MAX = 90, LINE_MAX = 1000000;
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field, code) => ({ ok: false, error, ...(field ? { field } : {}), ...(code ? { code } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const iso = () => new Date().toISOString();
const money = (n) => `₹${Number(n).toLocaleString("en-IN")}`;
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const note = (row, by, what, text = "") => row.history.push({ at: iso(), by, what, note: text });

export const estimateOf = (trip) => LINE_KEYS.reduce((s, k) => s + (trip.lines?.[k] ?? 0), 0);
export const tripDays = (trip) => dayNumber(trip.end) - dayNumber(trip.start) + 1;
export const allTrips = () => copy(box().list);
export const getTrip = (id) => { const t = box().list.find((x) => x.id === id); return t ? copy(t) : null; };
export const tripsFor = (userId) => copy(box().list.filter((t) => t.userId === userId));
export const tripRoute = (t) => routeFor({ userId: t.userId, kind: "travel", sentOn: t.appliedOn ?? null, workflow: t.workflow });
// the status to show: an approved trip whose dates include today is "in-trip"
export function tripStatus(t, today = todayLocal()) {
  return t.status === "approved" && t.start <= today && today <= t.end ? "in-trip" : t.status;
}
export const needsFinance = (t, settings = expenseSettings()) => t.advance > 0 || estimateOf(t) > settings.financeLimit;

// ---------- policy and estimate checks (flags, never refusals) ----------
// [{ code: "mode" | "allowance" | "stay", line, words }] the lines above the settings' policy
export function policyFlags(t, settings = expenseSettings()) {
  const tier = cityTier(t.to, settings), days = tripDays(t), nights = Math.max(0, days - 1);
  const out = [];
  if (!settings.modes.includes(t.mode)) out.push({ code: "mode", line: "travel", words: `${MODE_WORDS[t.mode] ?? t.mode} isn't an allowed way to travel` });
  const da = settings.tiers[tier].daily * days, hotel = settings.tiers[tier].hotel * nights;
  if ((t.lines?.allowance ?? 0) > da) out.push({ code: "allowance", line: "allowance", words: `Daily allowance ${money(t.lines.allowance)} is above ${money(da)} (${days} ${days === 1 ? "day" : "days"} in a tier ${tier} city)` });
  if ((t.lines?.stay ?? 0) > hotel) out.push({ code: "stay", line: "stay", words: `Stay ${money(t.lines.stay)} is above ${money(hotel)} (${nights} ${nights === 1 ? "night" : "nights"} in a tier ${tier} city)` });
  return out;
}
// estimate against what is claimed: { estimate, claimed, approved, overBy, over, pct }
export function claimedAgainst(t, settings = expenseSettings()) {
  const claims = claimsLinkedTo("tripId", t.id);
  const estimate = estimateOf(t), claimed = claimedOf(claims), approved = approvedOf(claims);
  const limit = Math.floor(estimate * (100 + settings.overEstimatePct) / 100);
  return { estimate, claimed, approved, overBy: Math.max(0, claimed - estimate), over: claimed > limit, pct: settings.overEstimatePct, claims };
}

// ---------- who may do what ----------
export const mayRequestTrip = (userId) => { const u = active(userId); return Boolean(u) && hasPermission(u, "travel:request"); };
export function mayDecideTrip(deciderId, t) {
  const d = active(deciderId);
  if (!d || !t || d.id === t.userId) return false;
  if (t.status === "waiting-finance") return hasPermission(d, "advances:manage");
  if (t.status !== "waiting-manager" || !hasPermission(d, "travel:approve")) return false;
  const route = tripRoute(t);
  return route.approverId ? decidesRoute(route, d.id) : hasPermission(d, "approvals:settings");
}
export const tripsWaitingFor = (viewerId) => copy(box().list.filter((t) => mayDecideTrip(viewerId, t)));

// ---------- requesting, deciding, cancelling, closing ----------
// fields: { purpose, from, to, start, end, mode, lines: { travel, stay, allowance, other }, advance }
export function tripProblem(userId, fields = {}, today = todayLocal(), settings = expenseSettings()) {
  if (!mayRequestTrip(userId)) return fail("You can't ask for a trip.");
  const purpose = clean(fields.purpose), from = clean(fields.from), to = clean(fields.to), start = String(fields.start ?? "").trim(), end = String(fields.end ?? "").trim();
  if (purpose.length < 3 || purpose.length > 120) return fail("Give the purpose in 3 to 120 characters.", "purpose");
  if (from.length < 2 || from.length > 40) return fail("Name the city you leave from.", "from");
  if (to.length < 2 || to.length > 40) return fail("Name the city you go to.", "to");
  if ([purpose, from, to].some((s) => /[<>]/.test(s))) return fail("The purpose and cities can't contain < or >.", "purpose");
  if (!isValidDate(start)) return fail("Pick the start date.", "start");
  if (!isValidDate(end)) return fail("Pick the end date.", "end");
  if (start < today) return fail("The trip can't start in the past.", "start");
  if (end < start) return fail("The end date can't be before the start date.", "end");
  if (dayNumber(end) - dayNumber(start) + 1 > TRIP_DAYS_MAX) return fail(`A trip lasts at most ${TRIP_DAYS_MAX} days.`, "end");
  if (!TRAVEL_MODES.includes(fields.mode)) return fail("Choose how you travel.", "mode");
  const lines = {};
  for (const k of LINE_KEYS) {
    const raw = fields.lines?.[k];
    const n = raw === undefined || raw === "" ? 0 : Number(raw);
    if (!Number.isSafeInteger(n) || n < 0 || n > LINE_MAX) return fail("Enter whole rupees.", `line-${k}`);
    lines[k] = n;
  }
  if (!LINE_KEYS.some((k) => lines[k] > 0)) return fail("Give at least one estimate line.", "line-travel");
  const advance = fields.advance === undefined || fields.advance === "" ? 0 : Number(fields.advance);
  const est = LINE_KEYS.reduce((s, k) => s + lines[k], 0);
  if (!Number.isSafeInteger(advance) || advance < 0 || advance > est) return fail(`An advance is whole rupees, up to the estimate (${money(est)}).`, "advance");
  return { ok: true, trip: { purpose, from, to, start, end, mode: fields.mode, lines, advance }, settings };
}
export function requestTrip(userId, fields = {}, today = todayLocal()) {
  const v = tripProblem(userId, fields, today);
  if (!v.ok) return v;
  const b = box();
  const row = { id: `TR-${b.next}`, userId, ...v.trip, status: "waiting-manager", appliedOn: today, requestedAt: iso(), advanceId: null, history: [], ...workflowStamp("travel") };
  note(row, userId, "requested", row.purpose);
  b.next += 1;
  b.list.push(row);
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  const flags = policyFlags(row);
  logEvent({ actorId: userId, userId, kind: "travel-requested", detail: `${row.id} ${row.from} to ${row.to}, ${dayText(row.start)} to ${dayText(row.end)}, estimate ${money(estimateOf(row))}${row.advance ? `, advance ${money(row.advance)}` : ""}${flags.length ? `; above policy: ${flags.map((f) => f.code).join(", ")}` : ""}` });
  return { ok: true, record: copy(row), flags };
}
// decision "approve" | "reject" (a rejection needs a note)
export function decideTrip(tripId, deciderId, decision, noteText = "", today = todayLocal()) {
  const b = box();
  const row = b.list.find((x) => x.id === tripId);
  if (!row) return fail("That trip wasn't found.");
  if (!mayDecideTrip(deciderId, row)) return fail("You can't decide this trip.");
  if (decision !== "approve" && decision !== "reject") return fail("Approve or reject it.");
  const text = clean(noteText);
  if (decision === "reject" && text.length < 3 && (text || needsRejectNote(row))) return fail("Say why it is rejected (3 characters or more).", "note");
  const stage = row.status;
  const route = stage === "waiting-manager" ? tripRoute(row) : null;
  if (decision === "reject") row.status = "rejected";
  else row.status = stage === "waiting-manager" && needsFinance(row) ? "waiting-finance" : "approved";
  note(row, deciderId, decision === "reject" ? "rejected" : row.status === "waiting-finance" ? "approved-manager" : "approved", text);
  if (row.status === "approved" && row.advance > 0) {
    const adv = addTripAdvance(row.userId, row.id, row.advance, `Advance for ${row.purpose}`, deciderId, today);
    if (!adv) return fail(SAVE_FAILED);
    row.advanceId = adv.id;
  }
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  if (route?.escalated) noteEscalatedDecision(route, deciderId, row.userId, `Trip ${row.id}`);
  logEvent({ actorId: deciderId, userId: row.userId, kind: decision === "reject" ? "travel-rejected" : "travel-approved", detail: `${row.id}: ${stage === "waiting-manager" ? "manager" : "Finance"}${row.status === "waiting-finance" ? ", now with Finance" : ""}${text ? `: ${text}` : ""}` });
  return { ok: true, record: copy(row) };
}
export function cancelTrip(tripId, userId, today = todayLocal()) {
  const b = box();
  const row = b.list.find((x) => x.id === tripId && x.userId === userId);
  if (!row || !["waiting-manager", "waiting-finance", "approved"].includes(row.status) || row.start <= today) return fail("Only a trip that hasn't started can be cancelled.");
  if (row.advanceId && getAdvance(row.advanceId)?.status === "paid") return fail("Its advance has been paid out: ask Finance to record the money given back first, then close the trip.");
  row.status = "cancelled";
  note(row, userId, "cancelled");
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId: userId, userId, kind: "travel-cancelled", detail: `${row.id} ${row.from} to ${row.to}, ${dayText(row.start)}` });
  return { ok: true, record: copy(row) };
}
export const mayCloseTrip = (actorId, t, today = todayLocal()) => { const a = active(actorId); return Boolean(a) && Boolean(t) && t.status === "approved" && t.end < today && (a.id === t.userId || hasPermission(a, "advances:manage")); };
export function closeTrip(tripId, actorId, today = todayLocal()) {
  const b = box();
  const row = b.list.find((x) => x.id === tripId);
  if (!mayCloseTrip(actorId, row, today)) return fail("Only an approved trip that has ended can be closed.");
  row.status = "closed";
  row.closedAt = iso();
  note(row, actorId, "closed");
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  const c = claimedAgainst(row);
  logEvent({ actorId, userId: row.userId, kind: "travel-closed", detail: `${row.id}: estimate ${money(c.estimate)}, claimed ${money(c.claimed)}` });
  return { ok: true, record: copy(row) };
}

// ---------- claims for a trip or an advance ----------
// the person's trips a claim may be linked to (approved, on or ended, closed ones too)
export const claimableTrips = (userId) => copy(box().list.filter((t) => t.userId === userId && ["approved", "closed"].includes(t.status)));
// checks the links before a claim is sent: the trip and the advance must be the claimant's own, the trip approved, the advance paid
export function linkProblem(userId, links = {}) {
  const tripId = links.tripId || null, advanceId = links.advanceId || null;
  if (tripId) { const t = getTrip(tripId); if (!t || t.userId !== userId || !["approved", "closed"].includes(t.status)) return fail("Choose one of your approved trips.", "trip"); }
  if (advanceId) {
    const a = getAdvance(advanceId);
    if (!a || a.userId !== userId || a.status !== "paid") return fail("Choose one of your paid-out advances.", "advance");
    if (tripId && a.tripId && a.tripId !== tripId) return fail("That advance belongs to another trip.", "advance");
  }
  return { ok: true, tripId, advanceId };
}
// sends an ordinary expense claim (data/expenses-store.js submitExpense, unchanged) and links it. A link is written once, never edited.
// Returns submitExpense's answer plus { flags: { overEstimate } }.
// FIN: opts as submitExpense's third argument ({ claimBackDays }: past trip spending up to that many days back, late when over 30)
export function submitLinkedClaim(userId, fields = {}, links = {}, opts = {}) {
  const l = linkProblem(userId, links);
  if (!l.ok) return l;
  let advanceId = l.advanceId;
  if (!advanceId && l.tripId) { const t = getTrip(l.tripId); const a = t.advanceId ? getAdvance(t.advanceId) : null; if (a && a.status === "paid") advanceId = a.id; }
  const r = submitExpense(userId, fields, opts);
  if (!r.ok) return r;
  const id = r.record?.id;
  if ((l.tripId || advanceId) && !writeLink(id, l.tripId, advanceId)) return { ...r, linkSaved: false };
  const trip = l.tripId ? getTrip(l.tripId) : null;
  return { ...r, linkSaved: true, flags: { overEstimate: trip ? claimedAgainst(trip).over : false } };
}
// the link of a claim with the trip and advance it names (for the claim's view)
export function claimTripOf(claimId) {
  const l = linkOf(claimId);
  if (!l) return null;
  return { trip: l.tripId ? getTrip(l.tripId) : null, advance: l.advanceId ? getAdvance(l.advanceId) : null };
}
export const tripWords = (t) => `${t.id}: ${t.from} to ${t.to}, ${t.start}`;
export { getExpense as claimById };