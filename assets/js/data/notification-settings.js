// data/notification-settings.js (AD2, 2026-12-15): what may raise an item in the bell (docs/admin-settings.md). It decides only what the bell
// shows: the stores still write their records and notices, the Approvals inbox and every page are unchanged.
//   "officeos:notification-settings"      { version: 1, events: { <id>: { bell, locked } }, channels: ["bell"], setBy, setAt }
//   "officeos:notification-prefs:<userId>" { version: 1, muted: [ids], bellMode: "list" | "count" }
// Nothing is stored until someone changes something: until then every event is on and the bell lists.
// MANDATORY (locked here, in the code): approvals waiting (RC1: openings and offers too; PY2: final settlements), locked accounts, checklist tasks and requests that moved up. Neither the Admin nor a
// person can turn them off, whatever is stored. `channels` is there for the server (e-mail and the rest come with it); this build only has the bell.
//   NOTIFICATION_EVENTS   eventsFor(actorId) (Admin)   setEventBell(actorId, id, on)   bellOn(userId, id)
//   myNotifications(userId) -> { bellMode, events: [{ id, label, about, locked, off (by the Admin), muted }] }
//   setMuted(userId, id, muted)   setBellMode(userId, mode)   bellMode(userId)
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";

// one entry per source the bell draws (app/src/ui/ApprovalCard.jsx, shell/Topbar.jsx)
export const NOTIFICATION_EVENTS = Object.freeze([
  { id: "approvals", label: "Approvals waiting for you", about: "Leave, attendance, expenses, trips, goals and everything else you decide", audience: "Whoever decides them", locked: "Someone is waiting for an answer." },
  { id: "security", label: "Locked accounts", about: "Someone is locked out after failed sign-ins", audience: "Admins", locked: "Security items are always shown." },
  { id: "checklist-tasks", label: "Onboarding and exit tasks", about: "Checklist tasks given to you", audience: "Whoever owns the task", locked: "Someone's first or last day depends on them." },
  { id: "escalations", label: "Requests that moved up", about: "A request of yours, or one now with you, moved up after waiting too long", audience: "The requester and the new approver", locked: "A late request must be seen." },
  { id: "sla-reminders", label: "Due soon marks", about: "Marks an approval in the bell when its time to answer is running out", audience: "The approver" },
  { id: "it-requests", label: "IT request updates", about: "Assigned, approved, sent back or done", audience: "The person who raised it" },
  { id: "tasks", label: "Task updates", about: "New, due and changed to-do tasks", audience: "The person the task is for" },
  { id: "announcements", label: "Announcements", about: "New company news", audience: "Everyone it is written for" },
  { id: "helpdesk", label: "Helpdesk replies", about: "Replies and results on tickets", audience: "The person who asked, and whoever handles it" },
  { id: "surveys", label: "Surveys to answer", about: "Open surveys you haven't answered", audience: "Everyone asked" },
  { id: "performance", label: "Performance updates", about: "Goals, feedback, reviews, results and plans, as counts", audience: "The person, or their manager" },
  { id: "documents", label: "Documents to read", about: "HR asks you to read and acknowledge one", audience: "The people asked" },
  // RC1: recruitment (data/rec-notices.js); openings and offers waiting come with the approvals above
  { id: "hiring-approvals", label: "Openings and offers to approve", about: "A new opening or an offer waits for your decision", audience: "Whoever decides them", locked: "Someone is waiting for an answer." },
  { id: "interviews", label: "Interviews", about: "An interview you are on is scheduled, moved or cancelled", audience: "The interviewers" },
  { id: "scorecards", label: "Scorecards due", about: "An interview took place and your scorecard isn't in", audience: "The interviewers" },
  { id: "rec-decisions", label: "Hiring decisions", about: "Your opening or an offer you prepared was decided, or an offer was answered", audience: "Whoever asked for it" },
  // PY2: payroll (data/pay-notices.js); settlements waiting come with the approvals above
  { id: "settlement-waiting", label: "Settlements to approve", about: "A final settlement waits for your decision", audience: "HR, then Finance", locked: "Someone is waiting for an answer." },
  { id: "settlement-approved", label: "Settlement approved", about: "A final settlement was approved", audience: "The person, and whoever built it" },
  { id: "payment-failed", label: "Failed payments", about: "A bank payment came back", audience: "Finance" },
  { id: "reminders", label: "People reminders", about: "Birthdays, work anniversaries, probation, contracts and document expiry", audience: "HR, Admins and managers" },
].map(Object.freeze));
export const BELL_MODES = ["list", "count"];

const KEY = "notification-settings", SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error) => ({ ok: false, error });
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const eventOf = (id) => NOTIFICATION_EVENTS.find((e) => e.id === id) ?? null;
export const mayManageNotifications = (actorId) => { const a = active(actorId); return Boolean(a && hasPermission(a, "settings:edit")); };

function settings() {
  const b = load(KEY);
  return b && b.version === 1 && b.events && typeof b.events === "object" ? b : { version: 1, events: {}, channels: ["bell"], setBy: null, setAt: null };
}
const prefsKey = (userId) => `notification-prefs:${userId}`;
function prefs(userId) {
  const b = userId ? load(prefsKey(userId)) : null;
  return b && b.version === 1 && Array.isArray(b.muted) ? { version: 1, muted: [...b.muted], bellMode: BELL_MODES.includes(b.bellMode) ? b.bellMode : "list" } : { version: 1, muted: [], bellMode: "list" };
}
const companyOn = (e) => Boolean(e.locked) || settings().events[e.id]?.bell !== false;

// may this event raise something in this person's bell?
export function bellOn(userId, id) {
  const e = eventOf(id);
  if (!e) return false;
  return Boolean(e.locked) || (companyOn(e) && !prefs(userId).muted.includes(id));
}
export const bellMode = (userId) => prefs(userId).bellMode;

export function eventsFor(actorId) {
  if (!mayManageNotifications(actorId)) return null;
  return NOTIFICATION_EVENTS.map((e) => ({ ...e, locked: e.locked ?? null, bell: companyOn(e) }));
}
export function setEventBell(actorId, id, on, now = Date.now()) {
  if (!mayManageNotifications(actorId)) return fail("Only an Admin can change the notifications.");
  const e = eventOf(id);
  if (!e) return fail("That notification wasn't found.");
  if (typeof on !== "boolean") return fail("Choose on or off.");
  if (e.locked) return fail(`This one is always on. ${e.locked}`);
  if (companyOn(e) === on) return { ok: true, changed: false };
  const b = settings();
  b.events = Object.fromEntries(NOTIFICATION_EVENTS.map((x) => [x.id, { bell: x.id === id ? on : companyOn(x), locked: Boolean(x.locked) }]));
  Object.assign(b, { channels: ["bell"], setBy: actorId, setAt: new Date(now).toISOString() });
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: "notification-setting-changed", detail: `${id}: bell ${on ? "on" : "off"}` }, now);
  return { ok: true, changed: true };
}

export function myNotifications(userId) {
  if (!active(userId)) return null;
  const p = prefs(userId);
  return { bellMode: p.bellMode, events: NOTIFICATION_EVENTS.map((e) => ({ id: e.id, label: e.label, about: e.about, locked: e.locked ?? null, off: !companyOn(e), muted: !e.locked && p.muted.includes(e.id) })) };
}
export function setMuted(userId, id, muted, now = Date.now()) {
  const u = active(userId), e = eventOf(id);
  if (!u) return fail("Sign in again.");
  if (!e) return fail("That notification wasn't found.");
  if (e.locked) return fail(`This one can't be muted. ${e.locked}`);
  const p = prefs(u.id);
  if (p.muted.includes(id) === Boolean(muted)) return { ok: true, changed: false };
  p.muted = muted ? [...p.muted, id] : p.muted.filter((x) => x !== id);
  if (!save(prefsKey(u.id), p)) return fail(SAVE_FAILED);
  logEvent({ actorId: u.id, userId: u.id, kind: "notification-prefs-changed", detail: `${id} ${muted ? "muted" : "shown"}` }, now);
  return { ok: true, changed: true };
}
export function setBellMode(userId, mode, now = Date.now()) {
  const u = active(userId);
  if (!u) return fail("Sign in again.");
  if (!BELL_MODES.includes(mode)) return fail("Choose a list or counts.");
  const p = prefs(u.id);
  if (p.bellMode === mode) return { ok: true, changed: false };
  p.bellMode = mode;
  if (!save(prefsKey(u.id), p)) return fail(SAVE_FAILED);
  logEvent({ actorId: u.id, userId: u.id, kind: "notification-prefs-changed", detail: `bell shows ${mode === "count" ? "counts" : "a list"}` }, now);
  return { ok: true, changed: true };
}