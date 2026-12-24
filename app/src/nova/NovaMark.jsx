// NovaMark (RT4a, 2026-12-23): Nova's own mark, used wherever Nova is named: the floating button, the panel's header and its messages, the
// sign-in page, the About page and the favicon (nova/favicon.js draws the same shape). An ORIGINAL mark: a soft orb in the person's accent
// colour (--ds-primary, which data/prefs.js derive() keeps at 4.5:1 with --ds-on-primary) with one flowing "N" line inside, drawn in
// --ds-on-primary, so it reads on a very light accent and on black alike. Not a sparkle, and not blue unless the person's accent is.
//   state  "idle"       a slow breathing halo
//          "listening"  a ring of twelve bars that move in turn (the microphone is on)
//          "thinking"   three dots in place of the N (an answer is on its way)
//   unread              a small badge at the top right (a reply came while the panel was closed)
//   still               no motion at all (a message's small avatar)
// prefers-reduced-motion (and the app's own Motion setting) stops every loop: the states still differ by shape.
// Round B (2026-12-24): back from RT4b's Pulse bars, exactly as RT4a drew it (fd056eb); design/rt4a.css draws it again.
import { useId } from "react";

export const N_PATH = "M16 31C16 24 16.5 18 18.5 17.2C20.5 16.4 27.5 31.6 29.5 30.8C31.5 30 32 24 32 17";   // up, a flowing diagonal down, up again
const BARS = Array.from({ length: 12 }, (_, i) => i);

export default function NovaMark({ size = 40, state = "idle", unread = false, still = false, className = "", id }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const g = `nm-g-${uid}`, s = `nm-s-${uid}`;
  return (
    <span className={`nova-mark nova-mark--${state}${still ? " nova-mark--still" : ""}${className ? ` ${className}` : ""}`} id={id} data-state={state} data-unread={unread ? "" : undefined}
      style={{ "--nm-size": `${size}px` }} aria-hidden="true">
      <svg className="nova-mark__svg" viewBox="0 0 48 48" focusable="false">
        <defs>
          <radialGradient id={g} cx="50%" cy="50%" r="50%">
            <stop offset="0" className="nova-mark__stop1" />
            <stop offset="0.66" className="nova-mark__stop2" />
            <stop offset="1" className="nova-mark__stop3" />
          </radialGradient>
          <radialGradient id={s} cx="50%" cy="50%" r="50%">
            <stop offset="0.62" className="nova-mark__halo1" />
            <stop offset="1" className="nova-mark__halo2" />
          </radialGradient>
        </defs>
        <circle className="nova-mark__halo" cx="24" cy="24" r="23.5" fill={`url(#${s})`} />
        <g className="nova-mark__bars">
          {BARS.map((i) => <rect key={i} className="nova-mark__bar" x="23" y="0.8" width="2" height="4.6" rx="1" transform={`rotate(${i * 30} 24 24)`} style={{ "--i": i }} />)}
        </g>
        <circle className="nova-mark__orb" cx="24" cy="24" r="18" fill={`url(#${g})`} />
        <path className="nova-mark__n" d={N_PATH} />
        <g className="nova-mark__dots">
          <circle cx="17" cy="24" r="2.4" style={{ "--i": 0 }} /><circle cx="24" cy="24" r="2.4" style={{ "--i": 1 }} /><circle cx="31" cy="24" r="2.4" style={{ "--i": 2 }} />
        </g>
      </svg>
      {unread && <span className="nova-mark__badge" />}
    </span>
  );
}