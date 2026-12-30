// data/attendance-reminders.js (RD1, 2026-12-30): "Nudge": an in-app reminder to check in, sent from the Admin home's Not in yet list.
// The app had no general in-app notification store (each module keeps its own notices), so this is the smallest one the bell can show.
// In-app only: no email, no SMS. Additive: nothing older reads it.
//   "officeos:attendance-reminders"  { version: 1, nextNum, list: [{ id "AR-n", userId, byUserId, at (ISO), date (office day), read }] }
//
// WHO SENDS: an active person with attendance:view-all (the Admin, HR) to anyone; a manager only to their direct reports.
// WHO GETS ONE: only someone OVERDUE today (data/shift-days.js: not checked in, past their shift's start + grace, the shift still
// open); at most once per person per 30 minutes (lastNudgedAt: the newest reminder to them, from anyone). One audit row per send:
// "attendance-reminder-sent" with the count and the names.
//   sendReminders(actorId, userIds, now = Date.now()) -> { ok, sent: [userId], skipped: [{ userId, why }] } | { ok: false, error }
//   lastNudgedAt(userId) -> ISO | null      mayNudge(actorId, userId)      nudgeWait(userId, now) -> minutes until one may be sent (0 = now)
//   remindersFor(userId, { unreadOnly }) -> newest first      markReminderRead(userId, id)
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { directReportsOf } from "./reporting.js";
import { logEvent } from "./audit-trail.js";
import { load, save } from "../core/storage.js";
import { shiftDayFor } from "./shift-days.js";
import { officeNow } from "./shift-engine.js";

const KEY = "attendance-reminders";
export const NUDGE_GAP_MIN = 30;
const active = (id) => { const u = id ? getUser(String(id)) : null; return u && u.status !== "inactive" ? u : null; };
const empty = () => ({ version: 1, nextNum: 1, list: [] });
function read() {
  const b = load(KEY);
  return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.nextNum) ? b : empty();
}

export function mayNudge(actorId, userId) {
  const a = active(actorId);
  if (!a || !active(userId) || String(actorId) === String(userId)) return false;
  return hasPermission(a, "attendance:view-all") || directReportsOf(a.id).some((u) => u.id === String(userId));
}
export function lastNudgedAt(userId) {
  const mine = read().list.filter((r) => r.userId === String(userId));
  return mine.length ? mine[mine.length - 1].at : null;
}
export function nudgeWait(userId, now = Date.now()) {
  const last = lastNudgedAt(userId);
  if (!last) return 0;
  const left = NUDGE_GAP_MIN - (Number(now) - Date.parse(last)) / 60000;
  return left > 0 ? Math.ceil(left) : 0;
}
// overdue today: not checked in, past the start + grace, the shift still open
const overdueNow = (userId, now) => { const o = officeNow(now); const d = shiftDayFor(String(userId), o.date, o); return Boolean(d && !d.checkIn && d.overdue); };

export function sendReminders(actorId, userIds, now = Date.now()) {
  const a = active(actorId);
  if (!a) return { ok: false, error: "Sign in again to send reminders." };
  const ms = Number(new Date(now));
  const box = read();
  const sent = [], skipped = [];
  for (const id of [...new Set((userIds ?? []).map(String))]) {
    if (!mayNudge(a.id, id)) skipped.push({ userId: id, why: "not yours to remind" });
    else if (!overdueNow(id, ms)) skipped.push({ userId: id, why: "not overdue" });
    else if (nudgeWait(id, ms) > 0) skipped.push({ userId: id, why: "reminded in the last 30 minutes" });
    else {
      box.list.push({ id: `AR-${box.nextNum}`, userId: id, byUserId: a.id, at: new Date(ms).toISOString(), date: officeNow(ms).date, read: false });
      box.nextNum += 1;
      sent.push(id);
    }
  }
  if (!sent.length) return { ok: true, sent, skipped };
  save(KEY, box);
  const names = sent.map((id) => getUser(id)?.name ?? id);
  logEvent({ actorId: a.id, userId: sent.length === 1 ? sent[0] : null, kind: "attendance-reminder-sent", detail: `${sent.length} ${sent.length === 1 ? "person" : "people"}: ${names.join(", ")}` }, ms);
  return { ok: true, sent, skipped };
}

export function remindersFor(userId, { unreadOnly = false } = {}) {
  return read().list.filter((r) => r.userId === String(userId) && (!unreadOnly || !r.read)).reverse().map((r) => ({ ...r, byName: getUser(r.byUserId)?.name ?? r.byUserId }));
}
export function markReminderRead(userId, id) {
  const box = read();
  const r = box.list.find((x) => x.id === id && x.userId === String(userId));
  if (!r || r.read) return false;
  r.read = true;
  save(KEY, box);
  return true;
}