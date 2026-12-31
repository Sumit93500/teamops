// data/one-on-ones.js (PM1, 2026-12-12): 1:1s between a manager and a direct report (docs/performance-1.md).
//   "officeos:perf-oneonones"         { version: 1, next, list: [{ id "OO-n", managerId, reportId, on, status planned | held | cancelled, cadence null | weekly |
//                                       fortnightly | monthly, agenda: [{ id, by, text }], notes, notesBy, notesAt,
//                                       actions: [{ id, title, ownerId, due, done, doneAt, by }], nextOn, createdBy, createdAt, heldAt }] }
//   "officeos:perf-private:<userId>"  { version: 1, notes: { "<1:1 id>": { text, at } } }: that person's PRIVATE notes. They are never in the shared
//                                       record, and every read and write here goes by the person signed in: nobody else has a way to them, HR included.
// Only the two people read a 1:1. performance:manage sees that one took place (the two people and the day), never its content.
// "1:1 due" (the manager's reminder) is worked out when read: the last one held is older than the cadence the pair chose last.
//   reads  oneOnOnesOf(userId)  getOneOnOne(viewerId, id)  partnersOf(userId)  privateNote(viewerId, id)  rhythmOf(managerId, reportId)
//          heldDates(viewerId)  oneOnOnesDue(managerId)  oneOnOneCounts(scope, from, to)
//   writes planOneOnOne  setCadence  addAgenda  removeAgenda  saveNotes  savePrivateNote  addAction  setActionDone  markHeld  cancelOneOnOne
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers } from "./store.js";
import { isValidDate, dayNumber, addDays } from "./holidays.js";
import { managerOf, directReportsOf } from "./reporting.js";
import { todayLocal } from "./approvers.js";
import { mayManagePerformance, SAVE_FAILED } from "./perf-cycles.js";
import { logEvent } from "./audit-trail.js";

const KEY = "perf-oneonones", PRIVATE = "perf-private";
export const CADENCES = { weekly: "Every week", fortnightly: "Every two weeks", monthly: "Every month" };
export const CADENCE_DAYS = { weekly: 7, fortnightly: 14, monthly: 30 };
export const ONE_STATUS = { planned: "Planned", held: "Held", cancelled: "Cancelled" };
export const ITEM_MAX = 200, NOTES_MAX = 4000, AHEAD_MAX = 180;
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const line = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const nameOf = (id) => getUser(id)?.name ?? id;
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const party = (x, userId) => Boolean(active(userId)) && (x.managerId === userId || x.reportId === userId);
const log = (actorId, x, kind, detail) => logEvent({ actorId, userId: x.reportId, kind, detail: `${x.id}: ${detail}` });
function open(userId, id) {
  const b = box(), x = b.list.find((o) => o.id === id);
  return x && party(x, userId) && x.status !== "cancelled" ? { b, x } : null;
}
const NOT_YOURS = "That 1:1 isn't yours.";
const badText = (t, max) => !t || t.length > max || /[<>]/.test(t);

// ---------- reads ----------
const view = (x, userId, today) => {
  const withId = x.managerId === userId ? x.reportId : x.managerId;
  return { ...copy(x), withId, withName: nameOf(withId), iLead: x.managerId === userId, actions: x.actions.map((a) => ({ ...copy(a), ownerName: nameOf(a.ownerId), overdue: !a.done && Boolean(a.due) && a.due < today })) };
};
export const oneOnOnesOf = (userId, today = todayLocal()) => (active(userId) ? box().list.filter((x) => party(x, userId)).sort((a, b) => b.on.localeCompare(a.on) || b.id.localeCompare(a.id, "en", { numeric: true })).map((x) => view(x, userId, today)) : []);
export function getOneOnOne(viewerId, id, today = todayLocal()) { const x = box().list.find((o) => o.id === id); return x && party(x, viewerId) ? view(x, viewerId, today) : null; }
// who this person can have a 1:1 with, their manager and their direct reports: [{ id, name, iLead }]
export function partnersOf(userId) {
  const m = managerOf(userId);
  return [...(m && m !== userId && active(m) ? [{ id: m, name: nameOf(m), iLead: false }] : []), ...directReportsOf(userId).filter((u) => u.status !== "inactive").map((u) => ({ id: u.id, name: u.name, iLead: true }))];
}
const held = (list, m, r) => list.filter((x) => x.status === "held" && x.managerId === m && x.reportId === r).sort((a, b) => a.on.localeCompare(b.on));
const cadenceOf = (list, m, r) => list.filter((x) => x.status !== "cancelled" && x.managerId === m && x.reportId === r).sort((a, b) => a.on.localeCompare(b.on) || a.createdAt.localeCompare(b.createdAt)).at(-1)?.cadence ?? null;
// the pair's cadence, the last day held and the day the next is due (null without a cadence or a 1:1 held). Inside this module and for the two people.
function rhythm(managerId, reportId) {
  const list = box().list, last = held(list, managerId, reportId).at(-1)?.on ?? null, cadence = cadenceOf(list, managerId, reportId);
  return { cadence, last, dueOn: cadence && last ? addDays(last, CADENCE_DAYS[cadence]) : null };
}
export const rhythmOf = (viewerId, managerId, reportId) => (active(viewerId) && [managerId, reportId].includes(viewerId) ? rhythm(managerId, reportId) : null);
// PM2: how many actions from their 1:1s this person still has to do, for My to-do: two numbers, nothing else. They open the 1:1 to read them.
export function openActionsOf(userId, today = todayLocal()) {
  const list = active(userId) ? box().list.filter((x) => x.status !== "cancelled" && party(x, userId)).flatMap((x) => x.actions.filter((a) => a.ownerId === userId && !a.done)) : [];
  return { open: list.length, overdue: list.filter((a) => a.due && a.due < today).length };
}
// performance:manage: that 1:1s took place, the day only
export const heldDates = (viewerId) => (mayManagePerformance(viewerId) ? box().list.filter((x) => x.status === "held").map((x) => ({ managerId: x.managerId, reportId: x.reportId, on: x.on })).sort((a, b) => b.on.localeCompare(a.on)) : null);
// For the manager's reminder: the last 1:1 is older than the cadence. [{ reportId, date (the day it was due), days (late), last }]
export function oneOnOnesDue(managerId, today = todayLocal()) {
  if (!active(managerId)) return [];
  return directReportsOf(managerId).filter((u) => u.status !== "inactive").map((u) => ({ reportId: u.id, ...rhythm(managerId, u.id) })).filter((r) => r.dueOn && r.dueOn < today)
    .map((r) => ({ reportId: r.reportId, date: r.dueOn, days: dayNumber(today) - dayNumber(r.dueOn), last: r.last }));
}
// Counts for the report: each person with a manager, how many 1:1s were held in the period and whether one is due. Never content.
export function oneOnOneCounts(scope, from, to, today = todayLocal()) {
  const list = box().list;
  return getAllUsers().filter((u) => u.status !== "inactive" && (!scope || scope.has(u.id)) && managerOf(u.id)).map((u) => {
    const m = managerOf(u.id), r = rhythm(m, u.id);
    return { userId: u.id, managerId: m, department: u.department, held: held(list, m, u.id).filter((x) => x.on >= from && x.on <= to).length, cadence: r.cadence, late: Boolean(r.dueOn && r.dueOn < today) };
  });
}

// ---------- private notes: each person's own box ----------
const pKey = (userId) => `${PRIVATE}:${userId}`;
const pBox = (userId) => { const b = load(pKey(userId)); return b && b.version === 1 && b.notes && typeof b.notes === "object" ? b : { version: 1, notes: {} }; };
// "" when there is none; null for anyone but the author (authorId is only there to be refused)
export function privateNote(viewerId, id, authorId = viewerId) {
  const x = box().list.find((o) => o.id === id);
  return x && viewerId === authorId && party(x, viewerId) ? pBox(authorId).notes[id]?.text ?? "" : null;
}
export function savePrivateNote(userId, id, text) {
  if (!open(userId, id)) return fail(NOT_YOURS);
  const t = String(text ?? "").trim();
  if (t.length > NOTES_MAX) return fail(`Keep it to ${NOTES_MAX} characters.`, "private");
  const p = pBox(userId);
  if (t) p.notes[id] = { text: t, at: iso() }; else delete p.notes[id];
  return save(pKey(userId), p) ? { ok: true } : fail(SAVE_FAILED);   // no audit row: that somebody keeps a private note is private too
}

// ---------- writes ----------
// fields { withId, on, cadence }. Either of the two plans it; a day in the past records one that already took place.
export function planOneOnOne(actorId, f = {}, today = todayLocal()) {
  const p = active(actorId) ? partnersOf(actorId).find((x) => x.id === f.withId) : null, on = String(f.on ?? "");
  if (!p) return fail("Choose your manager or someone who reports to you.", "withId");
  if (!isValidDate(on) || on > addDays(today, AHEAD_MAX) || on < addDays(today, -AHEAD_MAX)) return fail("Pick the day.", "on");
  const cadence = f.cadence || null;
  if (cadence && !Object.hasOwn(CADENCES, cadence)) return fail("Choose how often, or leave it empty.", "cadence");
  const managerId = p.iLead ? actorId : p.id, reportId = p.iLead ? p.id : actorId, b = box();
  if (b.list.some((x) => x.status === "planned" && x.managerId === managerId && x.reportId === reportId && x.on === on)) return fail("There is already a 1:1 with them on that day.", "on");
  const x = { id: `OO-${b.next}`, managerId, reportId, on, status: "planned", cadence: cadence ?? cadenceOf(b.list, managerId, reportId), agenda: [], notes: "", notesBy: null, notesAt: null, actions: [], nextOn: null, createdBy: actorId, createdAt: iso(), heldAt: null };
  b.list.push(x);
  b.next += 1;
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  log(actorId, x, "oneonone-planned", `planned for ${dayText(on)}`);
  return { ok: true, id: x.id };
}
export function setCadence(actorId, id, cadence) {
  const o = open(actorId, id);
  if (!o) return fail(NOT_YOURS);
  if (cadence && !Object.hasOwn(CADENCES, cadence)) return fail("Choose how often.", "cadence");
  o.x.cadence = cadence || null;
  return save(KEY, o.b) ? { ok: true } : fail(SAVE_FAILED);
}
export function addAgenda(actorId, id, text) {
  const o = open(actorId, id), t = line(text);
  if (!o || o.x.status !== "planned") return fail(o ? "This 1:1 has taken place." : NOT_YOURS);
  if (badText(t, ITEM_MAX)) return fail(`Write what to talk about (up to ${ITEM_MAX} characters, no < or >).`, "agenda");
  const n = Math.max(0, ...o.x.agenda.map((a) => Number(a.id.slice(1)))) + 1;
  o.x.agenda.push({ id: `A${n}`, by: actorId, text: t });
  return save(KEY, o.b) ? { ok: true } : fail(SAVE_FAILED);
}
export function removeAgenda(actorId, id, itemId) {
  const o = open(actorId, id), a = o?.x.agenda.find((x) => x.id === itemId);
  if (!a || a.by !== actorId || o.x.status !== "planned") return fail("You can take off only what you added.");
  o.x.agenda = o.x.agenda.filter((x) => x !== a);
  return save(KEY, o.b) ? { ok: true } : fail(SAVE_FAILED);
}
// the notes both of them read
export function saveNotes(actorId, id, text) {
  const o = open(actorId, id), t = String(text ?? "").trim();
  if (!o) return fail(NOT_YOURS);
  if (t.length > NOTES_MAX || /[<>]/.test(t)) return fail(`Keep the notes to ${NOTES_MAX} characters, no < or >.`, "notes");
  Object.assign(o.x, { notes: t, notesBy: actorId, notesAt: iso() });
  return save(KEY, o.b) ? { ok: true } : fail(SAVE_FAILED);
}
export function addAction(actorId, id, f = {}) {
  const o = open(actorId, id), title = line(f.title), due = f.due ? String(f.due) : null;
  if (!o) return fail(NOT_YOURS);
  if (badText(title, ITEM_MAX)) return fail(`Say what is to be done (up to ${ITEM_MAX} characters, no < or >).`, "title");
  if (![o.x.managerId, o.x.reportId].includes(f.ownerId)) return fail("It belongs to one of the two of you.", "ownerId");
  if (due && !isValidDate(due)) return fail("Pick the day it is due.", "due");
  o.x.actions.push({ id: `T${o.x.actions.length + 1}`, title, ownerId: f.ownerId, due, done: false, doneAt: null, by: actorId });
  return save(KEY, o.b) ? { ok: true } : fail(SAVE_FAILED);
}
export function setActionDone(actorId, id, actionId, done) {
  const o = open(actorId, id), a = o?.x.actions.find((x) => x.id === actionId);
  if (!a) return fail(NOT_YOURS);
  Object.assign(a, { done: Boolean(done), doneAt: done ? iso() : null });
  if (!save(KEY, o.b)) return fail(SAVE_FAILED);
  log(actorId, o.x, "oneonone-action", `${actionId} ${done ? "done" : "open"}`);
  return { ok: true };
}
// It took place. nextOn (optional) plans the next one for that day.
export function markHeld(actorId, id, { nextOn = "" } = {}, today = todayLocal()) {
  const o = open(actorId, id);
  if (!o || o.x.status !== "planned") return fail(o ? "This 1:1 has already taken place." : NOT_YOURS);
  if (o.x.on > today) return fail("It is still ahead: mark it on the day.");
  if (nextOn && (!isValidDate(nextOn) || nextOn <= o.x.on || nextOn > addDays(today, AHEAD_MAX))) return fail("The next one comes after this one.", "nextOn");
  Object.assign(o.x, { status: "held", heldAt: iso(), nextOn: nextOn || null });
  if (!save(KEY, o.b)) return fail(SAVE_FAILED);
  log(actorId, o.x, "oneonone-held", `held on ${dayText(o.x.on)}`);
  if (nextOn) planOneOnOne(actorId, { withId: o.x.managerId === actorId ? o.x.reportId : o.x.managerId, on: nextOn }, today);
  return { ok: true };
}
export function cancelOneOnOne(actorId, id) {
  const o = open(actorId, id);
  if (!o || o.x.status !== "planned") return fail(o ? "This 1:1 has already taken place." : NOT_YOURS);
  o.x.status = "cancelled";
  if (!save(KEY, o.b)) return fail(SAVE_FAILED);
  log(actorId, o.x, "oneonone-cancelled", "cancelled");
  return { ok: true };
}