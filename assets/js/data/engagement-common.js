// data/engagement-common.js (EN1, 2026-12-14): what the engagement modules share (docs/engagement.md). Pure helpers: nothing is stored here.
import { load } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";

export const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
export const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
export const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
export const mayManageEngagement = (id) => { const a = active(id); return Boolean(a) && hasPermission(a, "engagement:manage"); };
export const nameOf = (id) => getUser(id)?.name ?? id;
// a versioned box; a page that only reads writes nothing
export const boxOf = (key, seed) => () => { const b = load(key); return b && b.version === 1 ? b : { version: 1, ...seed() }; };
export const cleanText = (t) => String(t ?? "").trim();
export const badText = (t, min, max) => t.length < min || t.length > max || /[<>]/.test(t);
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function randomCode(length) {
  const bytes = crypto.getRandomValues(new Uint8Array(length));
  return [...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join("");
}
// the ISO week of a day, "2026-W50"
export function weekOf(iso) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7));
  const year = d.getUTCFullYear();
  return `${year}-W${String(Math.ceil(((d - Date.UTC(year, 0, 1)) / 86400000 + 1) / 7)).padStart(2, "0")}`;
}