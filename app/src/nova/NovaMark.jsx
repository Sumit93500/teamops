// NovaMark (RT4a, 2026-12-23; RT4b "Pulse bars"): Nova's own mark, used wherever Nova is named: the floating button, the panel's header and
// its messages, the sign-in page, the About page and the favicon (nova/favicon.js draws the same shape from PULSE_BARS). An ORIGINAL mark: a
// circle in the person's accent colour (--ds-primary, which data/prefs.js derive() keeps at 4.5:1 with --ds-on-primary) with five rounded
// vertical bars inside, drawn in --ds-on-primary (white on the default and on dark accents), so it reads on a very light accent and on black alike.
// The bars, in a 112 viewBox: 8 wide, 6 apart, 32 / 56 / 76 / 56 / 32 tall, centred.
//   state  "idle"       still
//          "listening"  the bars move up and down out of step (the microphone is on)
//          "thinking"   a ripple runs through the bars, left to right (an answer is on its way)
//   unread              a small badge at the top right (a reply came while the panel was closed)
//   still               no motion at all (a message's small avatar)
// prefers-reduced-motion (and the app's own Motion setting) stops every loop: the bars stand still. design/rt4b.css draws them.
export const PULSE_HEIGHTS = [32, 56, 76, 56, 32];
export const PULSE_BARS = PULSE_HEIGHTS.map((h, i) => ({ x: 24 + i * 14, y: 56 - h / 2, w: 8, h }));

export default function NovaMark({ size = 40, state = "idle", unread = false, still = false, className = "", id }) {
  return (
    <span className={`nova-mark nova-mark--${state}${still ? " nova-mark--still" : ""}${className ? ` ${className}` : ""}`} id={id} data-state={state} data-unread={unread ? "" : undefined}
      style={{ "--nm-size": `${size}px` }} aria-hidden="true">
      <svg className="nova-mark__svg" viewBox="0 0 112 112" focusable="false">
        <circle className="nova-mark__orb" cx="56" cy="56" r="56" />
        <g className="nova-mark__bars">
          {PULSE_BARS.map((b, i) => <rect key={i} className="nova-mark__bar" x={b.x} y={b.y} width={b.w} height={b.h} rx="4" style={{ "--i": i }} />)}
        </g>
      </svg>
      {unread && <span className="nova-mark__badge" />}
    </span>
  );
}