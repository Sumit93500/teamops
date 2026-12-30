// ui/idle-watch.js (QA-FIX2 #58, 2026-12-30): the old pages' idle sign-out, the same rules as the React app (core/idle.js): activity is a
// mouse move, key press, click, scroll or touch; the idle time is checked every second and on focus, visibility, load and storage changes
// (another tab's activity); 60 s before the limit a dialog counts down with "Stay signed in"; at the limit the session is cleared and the
// sign-in page says why, once. Not started under jsdom (the page suites), whose clocks and timers are the tests' own.
import { idleState, markActivity, idleSignOut, isLeaving } from "../core/idle.js";
import { getSession } from "../core/auth.js";
import { resolvePageLink } from "../core/paths.js";

const EVENTS = ["mousemove", "keydown", "pointerdown", "click", "scroll", "wheel", "touchstart"];
let box = null, dirty = false;

function dialog(seconds) {
  if (seconds === null) { box?.remove(); box = null; return; }
  if (!box) {
    box = document.createElement("div");
    box.id = "idle-dialog";
    box.setAttribute("role", "alertdialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-labelledby", "idle-title");
    box.style.cssText = "position:fixed;inset:0;z-index:9999;display:grid;place-items:center;background:rgba(15,23,42,.45)";
    box.innerHTML = '<div style="max-width:360px;margin:16px;padding:20px 22px;border-radius:14px;background:var(--surface,#fff);color:var(--text,#111);box-shadow:0 10px 30px rgba(0,0,0,.25)">'
      + '<h2 id="idle-title" style="margin:0 0 8px;font-size:1.1rem">Still there?</h2><p id="idle-text" role="timer"></p>'
      + '<p id="idle-unsaved" hidden style="color:#92400e">This page has changes that aren\'t saved. If you are signed out, they are lost.</p>'
      + '<button type="button" class="btn btn--primary" id="idle-stay">Stay signed in</button></div>';
    document.body.appendChild(box);
    box.querySelector("#idle-stay").addEventListener("click", () => { markActivity(Date.now()); check(); });
    box.querySelector("#idle-stay").focus();
  }
  box.querySelector("#idle-text").textContent = `You will be signed out in ${seconds} s because of no activity.`;
  box.querySelector("#idle-unsaved").hidden = !dirty;
}
function check() {
  if (isLeaving() || !getSession()) { dialog(null); return; }
  const s = idleState(Date.now());
  if (!s) return;
  if (s.phase === "out") { dialog(null); idleSignOut(s.minutes, { loginUrl: resolvePageLink("auth/login.html") }); return; }
  dialog(s.phase === "warn" ? Math.max(1, Math.ceil(s.left / 1000)) : null);
}
export function startIdleWatch() {
  // the page's own navigator (Node's global one says "Node.js", not jsdom), and never inside Node at all
  if (typeof window === "undefined" || /jsdom/i.test(window.navigator?.userAgent ?? "") || globalThis.process?.versions?.node || !getSession()) return;
  let at = null;
  EVENTS.forEach((t) => window.addEventListener(t, (e) => {
    if (e.type === "mousemove") { const p = `${e.screenX},${e.screenY}`; if (p === at) return; at = p; }
    markActivity(Date.now()); check();
  }, { capture: true, passive: true }));
  document.addEventListener("input", (e) => { if (e.isTrusted && e.target?.closest?.("main form") && e.target.type !== "search") dirty = true; }, true);
  document.addEventListener("submit", () => { dirty = false; }, true);
  ["focus", "pageshow", "storage"].forEach((t) => window.addEventListener(t, check));
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") check(); });
  setInterval(check, 1000);
  check();
}