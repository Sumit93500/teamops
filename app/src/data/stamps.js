// Where each check-in and check-out came from (L3): the place stamps round 14 writes on attendance records
// (data/attendance-store.js stampFields: checkInPlace / checkInDistanceM, checkOutPlace / checkOutDistanceM, flagged,
// flagReasons). The derived days don't carry them, so the attendance pages read them here, from the saved records, in one
// read: stampsBy() -> Map("<userId>|<date>" -> stamp). A record without a stamp (the seed, a check-in before L3) isn't in it.
// Reads only: storage that was never written gives an empty map (nothing is seeded by looking).
import { grouped } from "../ui/number.js";   // POLISH-2 (H6)
import { load } from "../../../assets/js/core/storage.js";
import { getOffice } from "../../../assets/js/data/offices-store.js";
import { allSavedPlaces } from "../../../assets/js/data/saved-places.js";   // CI2
import { placeSettings } from "../../../assets/js/data/place-settings.js";   // FIN (C17)
import { distanceM } from "../../../assets/js/data/places.js";

export const PLACE_LABEL = { head: "Head office", branch: "Branch office", homePermanent: "Permanent home", homeTemporary: "Temporary home", home: "Home" };
// F1: a place in words. An office checked in from by attendance:any-office ("office:<id>") is named by the office itself.
// CI2: a saved Home is "home"; a temporary place ("temp:<id>") is named by the place itself.
export function placeLabel(place) {
  if (PLACE_LABEL[place]) return PLACE_LABEL[place];
  if (typeof place === "string" && place.startsWith("office:")) return getOffice(place.slice(7))?.name ?? "Office";
  if (typeof place === "string" && place.startsWith("temp:")) return allSavedPlaces().find((p) => p.id === place.slice(5))?.name ?? "Temporary place";
  return place;
}
export const PLACE_ICON = {
  office: "M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4",
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
};
export const iconOfPlace = (place) => (place === "homePermanent" || place === "homeTemporary" || place === "home" ? PLACE_ICON.home : PLACE_ICON.office);   // CI2: home
export const FLAG_LABEL = {
  "place-changed": "Checked out from a different place",
  "device-changed": "Checked out from a different device",
  "shared-device": "Device also registered to someone else",
};
export const flagText = (reasons) => (reasons ?? []).map((r) => FLAG_LABEL[r] ?? r).join("; ");
// L5: a file's Flagged cell says why, from the store's reason codes: "Yes: checked out from a different place",
// "Yes: shared device", several joined with "; " (a code with no wording here is written as it is; a flag with no
// reason is "Yes"), and "No" otherwise.
export const FLAG_EXPORT = {
  "place-changed": "checked out from a different place",
  "device-changed": "checked out from a different device",
  "shared-device": "shared device",
};
export function flaggedCell(stamp) {
  if (!stamp?.flagged) return "No";
  const why = (stamp.reasons ?? []).map((r) => FLAG_EXPORT[r] ?? r).join("; ");
  return why ? `Yes: ${why}` : "Yes";
}
const metres = (m) => (m == null ? null : `${grouped(m)} m`);

// FIN (C17): a check-out away from where the person checked in: both points recorded and farther apart than the check-in place's radius
// (Settings > Places: home and temporary places; an office's own radius; 200 m when none is known). A flag only: it never blocks a check-out.
export const AWAY_DEFAULT_M = 200;
export function awayRadiusM(place, settings = placeSettings()) {
  const p = String(place ?? "");
  if (p === "homePermanent" || p === "homeTemporary" || p === "home") return Number(settings.radius?.home) || AWAY_DEFAULT_M;
  if (p.startsWith("temp:")) return Number(settings.radius?.temporary) || AWAY_DEFAULT_M;
  if (settings.radius?.office) return Number(settings.radius.office);
  const office = p.startsWith("office:") ? getOffice(p.slice(7)) : null;
  return Number(office?.radiusM) || AWAY_DEFAULT_M;
}
export function awayOf(r, settings) {
  const pts = [r?.checkInLat, r?.checkInLng, r?.checkOutLat, r?.checkOutLng];
  if (pts.some((v) => typeof v !== "number" || !Number.isFinite(v))) return null;
  const metresApart = Math.round(distanceM({ lat: r.checkInLat, lng: r.checkInLng }, { lat: r.checkOutLat, lng: r.checkOutLng }));
  const radius = awayRadiusM(r.checkInPlace, settings);
  return metresApart > radius ? { metresApart, radius } : null;
}
export const AWAY_LABEL = "Checked out away";
export const awayText = (a) => (a ? `${AWAY_LABEL}: ${grouped(a.metresApart)} m from the check-in point (more than ${a.radius} m)` : "");

export function stampsBy() {
  let records = [];
  try { records = load("attendance")?.records ?? []; } catch { records = []; }
  const map = new Map();
  let settings = null;
  try { settings = placeSettings(); } catch { settings = { radius: {} }; }
  for (const r of Array.isArray(records) ? records : []) {
    const away = r ? awayOf(r, settings) : null;
    if (!r || !(r.checkInPlace || r.checkOutPlace || r.flagged || away)) continue;
    map.set(`${r.userId}|${r.date}`, { away,
      inPlace: r.checkInPlace ?? null, inDistance: metres(r.checkInDistanceM), outPlace: r.checkOutPlace ?? null, outDistance: metres(r.checkOutDistanceM),
      flagged: Boolean(r.flagged), reasons: Array.isArray(r.flagReasons) ? r.flagReasons : [],
    });
  }
  return map;
}
export const stampKey = (userId, date) => `${userId}|${date}`;