// data/place-settings.js (CI2): HR's check-in settings, and the extra offices HR adds on an employee.
//
// "officeos:place-settings" { version: 1, maxSessions, radius: { office, home, temporary }, mode: { office, home, temporary },
// manageDepartment, extras: { "<userId>": [officeId] } }, read through pureBox (a read stores nothing).
//   radius   metres; office null = each office's own radius, as before
//   mode     "record" (keep the distance, flag nothing), "review" (flag the session for the manager) or "block" (refuse the check-in)
//            RT4a: in "block" a check-in with no usable location is refused too (a check-out never is); fresh data starts offices in "review"
//            (DEFAULT_SETTINGS only: settings already stored are read as they are, never rewritten)
//   manageDepartment   null = IT (places:manage); else a department code whose people may also complete a location change
//
//   placeSettings()   maxSessions()   savePlaceSettings(actorId, changes)   mayEditPlaceSettings(actorId)
//   extraOfficesOf(userId)   setExtraOffices(actorId, userId, officeIds)
//   mayManagePlaces(userId)   the people who may pin or complete a location change
import { pureBox } from "./places.js";
import { getUser, departmentChoices } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { getOffices, officeIdOf } from "./offices-store.js";
import { logEvent } from "./audit-trail.js";
import { remove } from "../core/storage.js";

export const MODES_OF_PLACE = ["record", "review", "block"];
export const MODE_LABEL = { record: "Record", review: "Review", block: "Block" };
// RT4a: what each mode does, in one plain line (the settings page)
export const MODE_WHAT = {
  // RD2-D (R2): the app refuses a punch outside the radius or with location off in EVERY mode (data/check-in.js); the setting is kept
  record: "Record: keeps the distance. A punch outside the radius, or with location off, is refused in every mode.",
  review: "Review: keeps the distance. A punch outside the radius, or with location off, is refused in every mode.",
  block: "Block: a check-in or check-out outside the radius, or with location off, is refused.",
};
export const SESSIONS_MIN = 1, SESSIONS_MAX = 20, RADIUS_MIN = 10, RADIUS_MAX = 5000;
export const DEFAULT_SETTINGS = {
  maxSessions: 8,
  radius: { office: null, home: 100, temporary: 100 },
  mode: { office: "review", home: "review", temporary: "review" },   // RT4a: offices "review" (was "record")
  manageDepartment: null,
};

const KEY = "place-settings";
const store = pureBox(KEY, 1, () => ({ ...DEFAULT_SETTINGS, extras: {} }), (b) => b.radius && b.mode && b.extras && typeof b.extras === "object");
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };

export function placeSettings() {
  const b = store.read();
  return { maxSessions: b.maxSessions, radius: { ...b.radius }, mode: { ...b.mode }, manageDepartment: b.manageDepartment ?? null };
}
export const maxSessions = () => store.read().maxSessions;
// TE1 (CI3): the longest temporary home, in days (HR's setting; kept beside the others, read with its default so placeSettings() is unchanged)
export const TEMP_DAYS_MIN = 1, TEMP_DAYS_MAX = 365, TEMP_DAYS_DEFAULT = 180;
export const temporaryMaxDays = () => { const n = store.read().temporaryMaxDays; return Number.isInteger(n) && n >= TEMP_DAYS_MIN && n <= TEMP_DAYS_MAX ? n : TEMP_DAYS_DEFAULT; };
export const mayEditPlaceSettings = (actorId) => { const u = active(actorId); return Boolean(u) && hasPermission(u, "users:edit"); };

export function savePlaceSettings(actorId, changes = {}) {
  if (!mayEditPlaceSettings(actorId)) return fail("Only HR or an Admin can change the check-in settings.");
  const box = store.read();
  const next = { maxSessions: box.maxSessions, radius: { ...box.radius }, mode: { ...box.mode }, manageDepartment: box.manageDepartment ?? null };
  if (changes.maxSessions !== undefined) {
    const n = Number(changes.maxSessions);
    if (!Number.isInteger(n) || n < SESSIONS_MIN || n > SESSIONS_MAX) return fail(`Use a whole number from ${SESSIONS_MIN} to ${SESSIONS_MAX}.`, "maxSessions");
    next.maxSessions = n;
  }
  for (const type of ["office", "home", "temporary"]) {
    const r = changes.radius?.[type];
    if (r !== undefined) {
      if (type === "office" && (r === null || r === "")) next.radius.office = null;
      else {
        const n = Number(r);
        if (!Number.isInteger(n) || n < RADIUS_MIN || n > RADIUS_MAX) return fail(`A radius is a whole number of metres from ${RADIUS_MIN} to ${RADIUS_MAX}.`, `radius-${type}`);
        next.radius[type] = n;
      }
    }
    const m = changes.mode?.[type];
    if (m !== undefined) {
      if (!MODES_OF_PLACE.includes(m)) return fail("Choose Record, Review or Block.", `mode-${type}`);
      next.mode[type] = m;
    }
  }
  if (changes.manageDepartment !== undefined) {
    const d = changes.manageDepartment || null;
    if (d && !departmentChoices().some((x) => x.code === d)) return fail("Choose a department.", "manageDepartment");
    next.manageDepartment = d;
  }
  let tempDays = null;   // TE1 (CI3): written only when given
  if (changes.temporaryMaxDays !== undefined) {
    tempDays = Number(changes.temporaryMaxDays);
    if (!Number.isInteger(tempDays) || tempDays < TEMP_DAYS_MIN || tempDays > TEMP_DAYS_MAX) return fail(`A temporary home lasts a whole number of days from ${TEMP_DAYS_MIN} to ${TEMP_DAYS_MAX}.`, "temporaryMaxDays");
  }
  if (!store.write({ ...box, ...next, ...(tempDays === null ? {} : { temporaryMaxDays: tempDays }) })) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "place-settings-changed", detail: `sessions ${next.maxSessions}; home ${next.mode.home} ${next.radius.home} m; temporary ${next.mode.temporary} ${next.radius.temporary} m; offices ${next.mode.office}${next.radius.office ? ` ${next.radius.office} m` : ""}; completed by ${next.manageDepartment ?? "IT"}${tempDays === null ? "" : `; temporary home up to ${tempDays} days`}` });
  return { ok: true, settings: placeSettings() };
}

// ---------- extra offices ----------
export const extraOfficesOf = (userId) => [...(store.read().extras[userId] ?? [])];

export function setExtraOffices(actorId, userId, officeIds) {
  if (!mayEditPlaceSettings(actorId)) return fail("Only HR or an Admin can add offices for someone.");
  if (!getUser(userId)) return fail(`No employee with id ${userId}.`);
  const known = new Map(getOffices().map((o) => [o.id, o]));
  const own = officeIdOf(userId);
  const list = [...new Set((officeIds ?? []).map(String))].filter((id) => id !== own);
  if (list.some((id) => !known.has(id))) return fail("Choose offices from the list.", "extraOffices");
  const box = store.read();
  const before = box.extras[userId] ?? [];
  if (before.length === list.length && before.every((id) => list.includes(id))) return { ok: true, offices: [...before] };
  if (list.length) box.extras[userId] = list; else delete box.extras[userId];
  if (!store.write(box)) return fail(SAVE_FAILED);
  const names = (ids) => ids.map((id) => known.get(id)?.name ?? id).join(", ") || "none";
  logEvent({ actorId, userId, kind: "place-office-added", detail: `Extra offices: ${names(before)} -> ${names(list)}` });
  return { ok: true, offices: [...list] };
}

// ---------- who completes a location change ----------
export function mayManagePlaces(userId) {
  const u = active(userId);
  if (!u) return false;
  if (hasPermission(u, "places:manage")) return true;
  const dept = store.read().manageDepartment;
  return Boolean(dept) && u.department === dept;
}

export function resetPlaceSettings() {
  remove(KEY);
}