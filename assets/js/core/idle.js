// core/idle.js (QA-FIX2 #58, 2026-12-30): signing out after the Settings idle time. Shared by the React app (app/src/shell/IdleGuard.jsx)
// and the old pages (ui/idle-watch.js); they only draw the warning and call idleSignOut().
//   "officeos:last-activity"  the time of the last mouse move, key press, click, scroll or touch in any tab (ms), kept in memory too, so
//                             every tab of the app shares one idle clock (a background tab whose timers the browser slowed reads it again
//                             on focus, on load and on each check)
//   "officeos:idle-notice"    the minutes of an idle sign-out, read once by the sign-in page ("You were signed out after N minutes without activity.")
// The limit is Settings > Sign-in and passwords > "Sign out when idle for" (security-settings idleMinutes), 5 to 120 minutes; 15 when not set.
// A session counts from its own sign-in too (signedInAt), so a new sign-in never starts out idle.
import { sectionSettings } from "../data/company-settings.js";
import { getSession, signOut } from "./auth.js";

export const IDLE_DEFAULT = 15, IDLE_MIN = 5, IDLE_MAX = 120, WARN_MS = 60 * 1000;
export const LAST_KEY = "officeos:last-activity", NOTICE_KEY = "officeos:idle-notice";
let memLast = 0;

export function idleMinutes() {
  let v = null;
  try { v = Number(sectionSettings("security")?.idleMinutes); } catch { /* unreadable: the default */ }
  return Number.isFinite(v) && v > 0 ? Math.min(IDLE_MAX, Math.max(IDLE_MIN, Math.round(v))) : IDLE_DEFAULT;
}
const stored = () => { try { const n = Number(localStorage.getItem(LAST_KEY)); return Number.isFinite(n) && n > 0 ? n : 0; } catch { return 0; } };
export const lastActivity = () => Math.max(stored(), memLast) || null;
// activity now: in memory at once, in storage at most once a second (other tabs read it)
export function markActivity(now = Date.now()) {
  if (now > memLast) memLast = now;
  try { if (now - stored() >= 1000) localStorage.setItem(LAST_KEY, String(now)); } catch { /* storage blocked: this tab only */ }
}
// -> { minutes, limit, idle, left, phase "ok" | "warn" | "out" } for the signed-in session (null when nobody is signed in)
export function idleState(now = Date.now()) {
  const s = getSession();
  if (!s) return null;
  let last = lastActivity();
  if (!last) { markActivity(now); last = now; }   // nothing recorded yet (a page opened on an existing sign-in): count from now
  const minutes = idleMinutes(), limit = minutes * 60 * 1000;
  const idle = Math.max(0, now - Math.max(last, Number(s.signedInAt) || 0)), left = limit - idle;
  return { minutes, limit, idle, left, phase: left <= 0 ? "out" : left <= WARN_MS ? "warn" : "ok" };
}
// Whatever is on the page is left unsaved: the page is replaced, so nothing typed stays for the next person. Unload prompts are skipped.
let leaving = false;
if (typeof window !== "undefined") window.addEventListener("beforeunload", (e) => { if (leaving) e.stopImmediatePropagation(); }, true);
export const isLeaving = () => leaving;
export function idleSignOut(minutes, { loginUrl = "/pages/auth/login.html", beforeSignOut = null } = {}) {
  leaving = true;
  try { localStorage.setItem(NOTICE_KEY, String(minutes)); localStorage.removeItem(LAST_KEY); } catch { /* blocked */ }
  memLast = 0;
  try { beforeSignOut?.(); } catch { /* still sign out */ }
  signOut();
  window.location.replace(loginUrl);
}
// the sign-in page's line, once (the same words to a second read within 2 s of the first: a page drawn twice as it loads)
let taken = null;
export function takeIdleNotice(now = Date.now()) {
  if (taken && now - taken.at < 2000) return taken.text;
  try {
    const v = localStorage.getItem(NOTICE_KEY);
    if (v === null) return null;
    localStorage.removeItem(NOTICE_KEY);
    taken = { at: now, text: `You were signed out after ${Number(v)} minutes without activity.` };
    return taken.text;
  } catch { return null; }
}
// a new sign-in starts with fresh activity
export function freshActivity(now = Date.now()) { memLast = now; try { localStorage.setItem(LAST_KEY, String(now)); } catch { /* blocked */ } }