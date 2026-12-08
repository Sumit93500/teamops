export const DAY_MINUTES = 1440;
export const OFFICE_OFFSET_MIN = 330; // Asia/Kolkata (IST, UTC+05:30)
export const EARTH_M = 6371008.8;
export const STORE_DECIMALS = 3;
export const SAVE_DECIMALS = 5;

const pad = (n) => String(n).padStart(2, "0");
const rad = (deg) => (deg * Math.PI) / 180;

export function officeNow(ms = Date.now()) {
  const d = new Date(ms + OFFICE_OFFSET_MIN * 60_000);
  return {
    date: d.toISOString().slice(0, 10),
    minutes: d.getUTCHours() * 60 + d.getUTCMinutes(),
  };
}

export function formatHhmm(minutes) {
  const m = ((minutes % DAY_MINUTES) + DAY_MINUTES) % DAY_MINUTES;
  return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`;
}

export function toMin(hhmm) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(hhmm ?? ""));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

export function dayNo(iso) {
  if (typeof iso !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const t = Date.parse(`${iso}T00:00:00Z`);
  if (Number.isNaN(t) || new Date(t).toISOString().slice(0, 10) !== iso) return null;
  return Math.round(t / 86_400_000);
}

export function isoOfDay(n) {
  return new Date(n * 86_400_000).toISOString().slice(0, 10);
}

export function addDays(iso, k) {
  const n = dayNo(iso);
  return n === null ? null : isoOfDay(n + k);
}

export function distanceM(a, b) {
  const dLat = rad(b.lat - a.lat);
  const dLng = rad(b.lng - a.lng);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function coordsProblem(lat, lng) {
  if (typeof lat !== "number" || !Number.isFinite(lat) || typeof lng !== "number" || !Number.isFinite(lng)) {
    return "Latitude and longitude must be numbers.";
  }
  if (lat < -90 || lat > 90) return "Latitude must be between -90 and 90.";
  if (lng < -180 || lng > 180) return "Longitude must be between -180 and 180.";
  return null;
}

export const round3 = (n) => Math.round(Number(n) * 10 ** STORE_DECIMALS) / 10 ** STORE_DECIMALS;
export const round5 = (n) => Math.round(Number(n) * 10 ** SAVE_DECIMALS) / 10 ** SAVE_DECIMALS;

export function normalizeReading(reading) {
  if (!reading || typeof reading !== "object") return { valid: false };
  const lat = Number(reading.lat);
  const lng = Number(reading.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    return { valid: false };
  }
  const rawAcc = reading.accuracyM ?? reading.accuracy;
  const acc = rawAcc === null || rawAcc === undefined || rawAcc === "" ? NaN : Number(rawAcc);
  return {
    valid: true,
    lat,
    lng,
    lat3: round3(lat),
    lng3: round3(lng),
    rawAccuracyM: Number.isFinite(acc) ? Math.round(acc) : null,
    accuracyM: Number.isFinite(acc) ? Math.max(10, Math.round(acc / 10) * 10) : null,
  };
}