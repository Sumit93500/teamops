// data/demo-reset.js (PY2, 2026-12-16): what "Reset demo data" does on the Users page. Every record the app keeps in this browser goes, whichever store it is in, so a store added
// later can't be forgotten: everything under "officeos:" except what is listed in KEPT, and the bytes of every file. The seeds come back when they are next read.
// KEPT: who is signed in, this browser's device token, each person's own screen choices, and the old static site's inventory store (that site has its own button for it).
//   keptKey(key)   leftBehind() -> the keys a reset would clear that exist now   resetEverything() -> async { ok }
import { clearFileBytes } from "./files.js";
import { resetMailOutbox } from "./mail-outbox.js";

const P = "officeos:";
const KEPT = ["session", "device-token", "theme", "accent", "sidebar", "prefs", "inventory-items", "stock-movements", "assets", "vendors"];
const KEPT_PREFIXES = ["prefs:", "nav-groups:", "nova-hinted:", "nova-voice:", "nova-voice-notice:"];
export const keptKey = (key) => !key.startsWith(P) || KEPT.includes(key.slice(P.length)) || KEPT_PREFIXES.some((x) => key.slice(P.length).startsWith(x));

function keys() {
  const out = [];
  for (let i = 0; i < localStorage.length; i += 1) { const k = localStorage.key(i); if (k !== null) out.push(k); }
  return out;
}
export const leftBehind = () => keys().filter((k) => !keptKey(k)).sort();
export async function resetEverything() {
  resetMailOutbox();   // its one-time links are also held in memory
  for (const k of leftBehind()) localStorage.removeItem(k);
  await clearFileBytes();
  return { ok: leftBehind().length === 0 };
}