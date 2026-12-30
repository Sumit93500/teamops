// QA-FIX2 (#58, 2026-12-30): sign out after the Settings idle time (core/idle.js holds the rules and the shared activity clock).
// Activity: a mouse move (a real one: same place again is not), key press, click, scroll or touch anywhere in the app. The idle time is
// checked every second AND on focus, on the tab becoming visible, on load, on a route change and on each data change, because a browser
// slows a background tab's timers. 60 s before the limit a calm dialog counts down with "Stay signed in"; any activity closes it. At the
// limit: sign out, the session cleared, the sign-in page, which says once why. A form with unsaved changes is named in the dialog; what was
// typed is not kept (the page is replaced).
import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import Modal from "../components/Modal.jsx";
import { idleState, markActivity, idleSignOut, isLeaving } from "../../../assets/js/core/idle.js";
import { getSession } from "../../../assets/js/core/auth.js";
import { subscribe } from "../data/bus.js";
import { signOutNow } from "../data/hooks.js";
import { pageUrl } from "../routes.js";

const EVENTS = ["mousemove", "keydown", "pointerdown", "click", "scroll", "wheel", "touchstart"];
const LOGIN = pageUrl("auth/login.html");

export default function IdleGuard() {
  const { key } = useLocation();
  const [left, setLeft] = useState(null);   // seconds shown in the dialog, or null
  const [dirty, setDirty] = useState(false);
  const check = useRef(() => {});
  check.current = () => {
    if (isLeaving()) return;
    if (!getSession()) { setLeft(null); return; }   // signed out elsewhere: the app's own guard goes to the sign-in page
    const s = idleState(Date.now());
    if (!s) return;
    if (s.phase === "out") { setLeft(null); idleSignOut(s.minutes, { loginUrl: LOGIN, beforeSignOut: () => signOutNow({ quiet: true }) }); return; }
    setLeft(s.phase === "warn" ? Math.max(1, Math.ceil(s.left / 1000)) : null);
  };
  useEffect(() => {
    let at = null;
    const onActivity = (e) => {
      if (e.type === "mousemove") { const p = `${e.screenX},${e.screenY}`; if (p === at) return; at = p; }
      markActivity(Date.now());
      check.current();
    };
    const onCheck = () => check.current();
    const onVisible = () => { if (document.visibilityState === "visible") check.current(); };
    EVENTS.forEach((t) => window.addEventListener(t, onActivity, { capture: true, passive: true }));
    window.addEventListener("focus", onCheck); window.addEventListener("pageshow", onCheck); window.addEventListener("storage", onCheck);
    document.addEventListener("visibilitychange", onVisible);
    const off = subscribe(onCheck);
    const timer = setInterval(onCheck, 1000);
    check.current();   // on load
    return () => {
      EVENTS.forEach((t) => window.removeEventListener(t, onActivity, { capture: true }));
      window.removeEventListener("focus", onCheck); window.removeEventListener("pageshow", onCheck); window.removeEventListener("storage", onCheck);
      document.removeEventListener("visibilitychange", onVisible);
      off(); clearInterval(timer);
    };
  }, []);
  useEffect(() => { setDirty(false); check.current(); }, [key]);   // a route change: check, and a new page has nothing typed yet
  // what was typed into a form on this page and not yet saved (Shell.jsx DirtyGuard's rule: not search or filter fields)
  useEffect(() => {
    const onInput = (e) => { const el = e.target; if (e.isTrusted && el?.closest?.("#main form") && !el.closest('[role="search"], .ds-filterbar, .modal') && el.type !== "search") setDirty(true); };
    const onSubmit = () => setDirty(false);
    document.addEventListener("input", onInput, true); document.addEventListener("change", onInput, true); document.addEventListener("submit", onSubmit, true);
    return () => { document.removeEventListener("input", onInput, true); document.removeEventListener("change", onInput, true); document.removeEventListener("submit", onSubmit, true); };
  }, []);
  const stay = () => { markActivity(Date.now()); check.current(); };
  return (
    <Modal open={left !== null} onClose={stay} guard={false} id="idle-dialog" title="Still there?"
      footer={<button type="button" className="ds-btn ds-btn--primary" id="idle-stay" onClick={stay}>Stay signed in</button>}>
      <p id="idle-text" role="timer" aria-live="polite">{`You will be signed out in ${left ?? 0} s because of no activity.`}</p>
      {dirty && <p className="ds-note ds-note--warning" id="idle-unsaved">This page has changes that aren't saved. If you are signed out, they are lost.</p>}
    </Modal>
  );
}