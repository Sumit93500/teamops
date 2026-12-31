// data/attendance-store/times.js (POLISH-2, step B): clock and date helpers
// Part of data/attendance-store.js, which lists the whole and exports it: import from there, not from here.

// ---------- small helpers ----------

export const pad = (n) => String(n).padStart(2, "0");

// "09:45" -> 585. Anything that isn't a real 24-hour "HH:MM" -> null.
export function toMinutes(hhmm) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(hhmm ?? ""));
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

export const fromMinutes = (n) => `${pad(Math.floor(n / 60))}:${pad(n % 60)}`;

export const isValidTime = (hhmm) => toMinutes(hhmm) !== null;

export function todayIso() {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

// Minutes since local midnight, now.
export function nowMinutes() {
  const d = new Date();
  return d.getHours() * 60 + d.getMinutes();
}

// 1110 -> "6:30 PM", as the check-in refusals state a time.
export function clockLabel(minutes) {
  const h = Math.floor(minutes / 60);
  return `${h % 12 || 12}:${pad(minutes % 60)} ${h < 12 ? "AM" : "PM"}`;
}

// The moment a local date and time happened, as a stored ISO timestamp.
export function stampOf(date, hhmm) {
  const [y, m, d] = date.split("-").map(Number);
  const minutes = toMinutes(hhmm);
  return new Date(y, m - 1, d, Math.floor(minutes / 60), minutes % 60).toISOString();
}

export const isTracked = (user) => Boolean(user) && user.status !== "inactive";   // "on-leave" is a profile label, not a leave