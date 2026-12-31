// data/direct-punch.js (QF1, 2026-11-30): checking in and out with one press, WITHOUT the device's location. Additive: the place
// check (data/locations-store.js checkInAt / checkOutAt, judgePlace, checkPlace) and the shift path's shiftCheckInAt /
// shiftCheckOutAt are unchanged and still work; Mark attendance just doesn't call them any more.
//
// What a check-in checks now, in this order (nothing is written when one refuses):
//   1. the person exists;
//   2. the place they chose is one of theirs (placesFor: their office, every active office with attendance:any-office, their
//      homes when home-eligible). The choice is what they say, not a measurement: no location is read, no distance is worked
//      out, and nobody is refused for being somewhere. Someone with no place set checks in with no place (office work);
//   3. this browser as a device (the device limit, as before);
//   4. the attendance rules (the shift path from the shift rules start date, the old path before): the window, a day off,
//      leave, already checked in ...
// The record keeps the chosen place as its check-in place and NO distance (checkInDistanceM: null), so the attendance pages
// still say where the day was worked from. A check-out is stamped with the open check-in's own place, so it is never
// flagged as "a different place"; a different or shared device is still flagged, as before.
//
//   checkInDirect(userId, mode, placeId?, token?, now?)    -> checkIn()'s / shiftCheckIn()'s answer, or a refusal
//   checkOutDirect(userId, token?, now?)                   -> checkOut()'s / shiftCheckOut()'s answer, or a refusal
//   directPlaceFor(userId, placeId?)                       -> { ok, place } (the place a check-in will name) or a refusal
import { getUser } from "./store.js";
import { storedRecord, checkIn, checkOut, checkInRefusal, checkOutRefusal } from "./attendance-store.js";
import { placesFor, punchStamp } from "./locations-store.js";
import { deviceToken, peekDevice } from "./devices-store.js";
import { shiftCheckIn, shiftCheckOut, shiftCheckInRefusal, shiftCheckOutRefusal } from "./shift-punch.js";
import { shiftRulesApply } from "./shift-settings.js";
import { officeNow, addDays } from "./shift-engine.js";
import { openSessionOf } from "./day-sessions.js";   // CI2
import { placeByRef } from "./saved-places.js";   // CI2

const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, code) => ({ ok: false, error, code });

// The place a check-in names: the chosen one (it must be one of the person's), else their first place, else none.
export function directPlaceFor(userId, placeId) {
  const places = placesFor(userId);
  // CI2: the saved Home and an approved temporary place (data/saved-places.js; judgePunch has already checked them)
  if (placeId === "home" || String(placeId ?? "").startsWith("temp:")) return { ok: true, place: { place: placeId, name: placeByRef(userId, placeId)?.name ?? "Home" } };
  if (placeId !== undefined && placeId !== null && placeId !== "") {
    const chosen = places.find((p) => p.place === placeId);
    return chosen ? { ok: true, place: chosen } : fail("That place isn't one you may check in from. Choose one of your places.", "not-allowed");
  }
  return { ok: true, place: places[0] ?? null };
}

// The check-in still open (today's, or yesterday's night shift): its check-in place, or null.
function openPlace(userId, now) {
  for (const date of [now.date, addDays(now.date, -1)]) {
    const r = storedRecord(userId, date);
    if (r?.checkIn && !r.checkOut) return openSessionOf(r)?.placeRef ?? r.checkInPlace ?? null;
  }
  return null;
}

// CI2: the extra's flags are added to the device's, not put in their place
const merge = (stamp, extra) => Object.assign(stamp, extra, { flagReasons: [...new Set([...(stamp.flagReasons ?? []), ...(extra.flagReasons ?? [])])] });

export function checkInDirect(userId, mode, placeId, token = deviceToken(), now = officeNow(), extra = null) {   // CI1: extra { source, location }
  if (!getUser(userId)) return fail(`No employee with id ${userId}.`, "no-employee");
  const where = directPlaceFor(userId, placeId);
  if (!where.ok) return where;
  const device = peekDevice(userId, token);
  if (!device.ok) return device;
  const shift = shiftRulesApply(now.date);
  const refused = shift ? shiftCheckInRefusal(userId, mode, now, true) : checkInRefusal(userId, mode, true);   // CI2: another session may start
  if (refused) return refused;
  const stamp = punchStamp(userId, { place: where.place?.place ?? null, distanceM: null }, token);
  if (!stamp) return fail(SAVE_FAILED, "storage");
  if (extra) merge(stamp, extra);
  return shift ? shiftCheckIn(userId, mode, stamp, now, true) : checkIn(userId, mode, stamp, true);   // CI2
}

export function checkOutDirect(userId, token = deviceToken(), now = officeNow(), extra = null) {   // CI1: extra { source, location }
  if (!getUser(userId)) return fail(`No employee with id ${userId}.`, "no-employee");
  const device = peekDevice(userId, token);
  if (!device.ok) return device;
  const shift = shiftRulesApply(now.date);
  const refused = shift ? shiftCheckOutRefusal(userId, now) : checkOutRefusal(userId);
  if (refused) return refused;
  const stamp = punchStamp(userId, { place: openPlace(userId, now), distanceM: null }, token);
  if (!stamp) return fail(SAVE_FAILED, "storage");
  if (extra) merge(stamp, extra);
  return shift ? shiftCheckOut(userId, stamp, now) : checkOut(userId, stamp);
}