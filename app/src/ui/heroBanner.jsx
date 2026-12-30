// ui/heroBanner.jsx (Round B, 2026-12-24): the check-in banner's animation, v2 (it replaces RT4b's day arc, marker and roster dots).
// Round C (banner v3): stronger and quicker, so it is seen on an ordinary laptop screen.
//   aurora        three large soft colour fields behind the greeting: pre-blurred radial gradients (no filter), travelling about a third
//                 of the banner's width by transform and opacity (loops of 10, 13 and 16 s, out of phase). Their colours follow the office
//                 time: morning (5:00) warm gold and peach into the accent, daytime (11:00) the accent and its tints, evening (16:30) amber
//                 dusk, night (19:30) deep indigo-teal. One set per period; a change cross-fades over 2 s (opacity), checked once a minute.
//                 A scrim behind the words keeps the greeting at 4.5:1 in every period, light and dark.
//   rising lights twelve small soft dots rising from the bottom edge and fading (5 to 9 s each, already moving on the first paint); four,
//                 slower, once the day is done
//   worked time   (Round C, in place of the hours ring) "0h 28m" at the right end of the greeting row with "worked today" under it:
//                 counted from the check-in, once a minute, counting up once on the first draw; "Not checked in yet" in amber before a
//                 check-in; the day's total, muted, after the check-out; nothing on a day off, leave or a holiday. Under the greeting on a
//                 phone. Screen readers get one sentence ("0 hours 28 minutes worked today").
//   shift bar     (Round C, block 1, in place of the live clock) a slim bar under the chips: the shift's start and end at its ends, an amber
//                 segment from the check-in to now, the late minutes striped, a tick at the check-in and the NOW dot with a pulsing ring
//                 (ShiftBar below, ui/shiftBar.js measures it); none on a day off, leave or a holiday.
//   due           the Check in button breathes (scale 1 to 1.03 and a soft glow, 2.4 s)
//   check-in      once: one calm ripple spreads from the button and the worked time's numbers flash (about 900 ms)
//   out           the aurora slows to a drift
// Transform and opacity only; paused while the tab is hidden (:root[data-tab-hidden]); nothing moves under reduced motion or the Motion
// setting off (the final still frame is drawn). Nothing takes room but the shift bar (20 px at most): the aurora and the lights are
// absolutely placed, the worked time sits in the greeting row's right padding. design/roundb.css draws it.
import { useEffect, useRef, useState } from "react";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { motionOn } from "./motion.js";
import { shiftBarGeometry } from "./shiftBar.js";
import { festivalFor } from "../../../assets/js/data/festivals.js";   // Round C, block 2
import { useData } from "../data/hooks.js";
import { accentHexOf } from "../data/prefs.js";   // FIN 29
import { DEFAULT_ACCENT } from "../design/accent.js";
import "../design/festivals.css";

const toMin = (hm) => { if (!hm) return null; const [h, m] = String(hm).split(":").map(Number); return Number.isFinite(h) ? h * 60 + (Number.isFinite(m) ? m : 0) : null; };
// "in" | "due" | "out", from the person's day under its rules (data/shift-days.js)
export function bannerState(day) {
  if (!day || ["no-data", "not-joined", "left"].includes(day.status)) return "out";
  if (day.checkIn && !day.checkOut) return "in";
  if (day.checkIn) return "out";
  return ["on-leave", "holiday", "weekend", "weekly-off", "on-site", "visit-planned"].includes(day.status) ? "out" : "due";
}
// the part of the day, by the office time (minutes after midnight)
export const PERIODS = ["morning", "day", "evening", "night"];
export const periodOf = (m) => (m >= 300 && m < 660 ? "morning" : m >= 660 && m < 990 ? "day" : m >= 990 && m < 1170 ? "evening" : "night");
// the shift's length and the minutes worked today (a night shift runs past midnight)
export function hoursOf(day, minutes = officeNow().minutes) {
  const start = toMin(day?.shiftStart ?? "09:30"), end0 = toMin(day?.shiftEnd ?? "18:30");
  const span = start === null || end0 === null ? 540 : (end0 <= start || day?.crossesMidnight ? end0 + 1440 : end0) - start;
  const total = Number.isFinite(day?.expected) && day.expected > 0 ? day.expected : span;
  const cin = toMin(day?.checkIn), cout = toMin(day?.checkOut);
  let worked = 0;
  if (cin !== null) {
    if (cout !== null) worked = Number.isFinite(day?.minutesWorked) ? day.minutesWorked : (cout - cin + 1440) % 1440;
    else worked = (minutes - cin + 1440) % 1440;
  }
  return { worked: Math.max(0, worked), total: Math.max(1, total) };
}
// "0 hours 28 minutes worked today"
export const workedSentence = (m) => { const t = Math.round(m), h = Math.floor(t / 60), r = t % 60; return `${h} ${h === 1 ? "hour" : "hours"} ${r} ${r === 1 ? "minute" : "minutes"} worked today`; };

// the office minute, read again once a minute (on the minute)
export function useMinute() {
  const [m, setM] = useState(() => officeNow().minutes);
  useEffect(() => {
    let timer = 0;
    const tick = () => { setM(officeNow().minutes); timer = window.setTimeout(tick, 60000 - (Date.now() % 60000) + 50); };
    timer = window.setTimeout(tick, 60000 - (Date.now() % 60000) + 50);
    return () => window.clearTimeout(timer);
  }, []);
  return m;
}

// the check-in moment: a new number each time the state turns "in" while the page is open (never on the first draw); `on` for about 900 ms
export function useCheckInMoment(state) {
  const prev = useRef(state);
  const [n, setN] = useState(0);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (state === "in" && prev.current !== "in") { setN((x) => x + 1); setOn(true); }
    prev.current = state;
  }, [state]);
  useEffect(() => {
    if (!on) return undefined;
    const t = window.setTimeout(() => setOn(false), 1000);
    return () => window.clearTimeout(t);
  }, [on, n]);
  return { n, on };
}

// the rising lights: [left %, size px, seconds, delay s]; the delays are negative so they are already moving on the first paint
const LIGHTS = [[6, 4, 7.2, -1.1], [14, 6, 8.6, -5.3], [22, 3, 5.4, -2.6], [31, 5, 6.8, -4.9], [39, 7, 8.9, -0.7], [47, 4, 6.1, -3.8],
  [55, 3, 5.2, -1.9], [63, 6, 7.7, -6.4], [71, 5, 6.5, -2.2], [79, 3, 5.8, -4.1], [87, 7, 8.2, -3.3], [94, 4, 6.9, -5.8]];
const FIELDS = [1, 2, 3];
export function HeroAurora({ period, state, festival = null }) {
  return (
    <div className="hb-aurora" data-period={period} data-state={state} data-festival={festival?.id} aria-hidden="true">
      {PERIODS.map((p) => (
        <div key={p} className={`hb-set hb-set--${p}${p === period && !festival ? " is-on" : ""}`} data-set={p}>
          {FIELDS.map((i) => <span key={i} className={`hb-field hb-field--${i}`} />)}
        </div>
      ))}
      {festival && (   /* Round C, block 2: the festival's colours on the same three fields, in place of the part of the day's */
        <div className="hb-set hb-set--fest is-on" data-set="festival">
          {FIELDS.map((i) => <span key={i} className={`hb-field hb-field--${i}`} />)}
        </div>
      )}
      <span className="hb-scrim" />
      <span className="hb-lights">
        {LIGHTS.map(([x, s, d, delay], i) => (
          <i key={i} className="hb-light" style={{ left: `${x}%`, width: s, height: s, "--hb-d": `${d}s`, animationDelay: `${delay}s` }} />
        ))}
      </span>
      {festival && <FestDeco kind={festival.kind} />}
    </div>
  );
}

// the number counts up once, on the first draw (with motion on), then follows the minute
function useCountUp(value) {
  const [shown, setShown] = useState(() => (motionOn() ? 0 : value));
  const done = useRef(!motionOn());
  useEffect(() => {
    if (done.current) { setShown(value); return undefined; }
    done.current = true;
    const t0 = performance.now();
    let raf = 0;
    const step = (now) => {
      const k = Math.min(1, (now - t0) / 900), e = 1 - (1 - k) ** 3;
      setShown(value * e);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return shown;
}

// the worked time, "0h 28m" with "worked today" under it (Round C, in place of the hours ring)
export function WorkedTime({ day, state, minute }) {
  const { worked } = hoursOf(day, minute);
  const shown = Math.round(useCountUp(state === "due" ? 0 : worked));
  if (state === "due") return <p className="hb-time" id="dash-worked" data-state="due" data-worked="0"><span className="hb-time__due">Not checked in yet</span></p>;
  const h = Math.floor(shown / 60), m = String(shown % 60).padStart(2, "0");
  return (
    <p className="hb-time" id="dash-worked" data-state={state} data-worked={Math.round(worked)}>
      <span className="hb-time__v" aria-hidden="true"><b>{h}</b><i>h</i> <b>{m}</b><i>m</i></span>
      <span className="hb-time__cap" aria-hidden="true">worked today</span>
      <span className="visually-hidden">{workedSentence(worked)}</span>
    </p>
  );
}

// the shift bar (Round C, block 1, in place of the live clock): under the chips, the shift from its start (left) to its end (right); an amber
// segment from the check-in to now (it draws in once from the left, 900 ms), the late minutes before the check-in striped, a tick at the
// check-in, and the NOW dot at the office time with a ring that pulses on its own layer. Not checked in: only the amber NOW dot. Checked
// out: the segment muted, no dot. The caller draws it on a working day only. One sentence for screen readers. ui/shiftBar.js measures it.
const pc = (f) => `${Math.round(f * 10000) / 100}%`;
export function ShiftBar({ day, minute }) {
  const { worked } = hoursOf(day, minute);
  const g = shiftBarGeometry(day, minute, worked);
  if (!g) return null;
  return (
    <div className="hb-shift" id="dash-shiftbar" role="img" aria-label={g.sentence} data-state={g.state}
      data-seg={g.seg ? g.seg.join(",") : undefined} data-now={g.now ?? undefined} data-cin={g.cin ?? undefined} data-late={g.late ? g.late.join(",") : undefined}>
      <span className="hb-shift__label hb-shift__label--start" aria-hidden="true">{g.start}</span>
      <span className="hb-shift__track" aria-hidden="true">
        {g.late && <span className="hb-shift__late" style={{ left: pc(g.late[0]), width: pc(g.late[1] - g.late[0]) }} />}
        {g.seg && <span className="hb-shift__seg" style={{ left: pc(g.seg[0]), width: pc(g.seg[1] - g.seg[0]) }} />}
        {g.cin !== null && <span className="hb-shift__tick" style={{ left: pc(g.cin) }} />}
        {g.now !== null && <span className="hb-shift__now" style={{ left: pc(g.now) }} />}
      </span>
      <span className="hb-shift__label hb-shift__label--end" aria-hidden="true">{g.end}</span>
    </div>
  );
}

// ---------- the festival themes (Round C, block 2; data/festivals.js chooses, design/festivals.css draws) ----------
// the festival on the office date (its lead-up or its day), read again each minute and whenever the stored switches change
export function useFestival(minute) {
  const date = officeNow().date;
  return useData(() => festivalFor(date), [date, minute]);
}
// the festival's colours, as variables on the banner: the three aurora fields, the accent, and the banner's own colour (none for the
// company's own holidays: the person's accent stays)
// FIN 29: a person who has chosen an accent (a stored Appearance choice that isn't the default; never chosen = default) keeps it on
// festival days: the banner's base stays the accent's deep shade (white text reads 4.5:1 on it, accent.js baseLight) and the three
// aurora fields take the daytime treatment, with about a quarter of the festival's glow mixed in. The festival still brings its
// decorations and their colour (--fx-accent). Only colour variables change: no keyframes, durations or motion rules.
export const accentChosen = (prefs) => Boolean(prefs?.accent) && accentHexOf(prefs) !== DEFAULT_ACCENT;
const TINT = 25;   // percent of the festival glow mixed into each aurora field
const dayField = (pc, c) => `color-mix(in srgb, var(--primary-base) ${pc}%, ${c})`;
export function festivalStyle(f, chosen = false) {
  if (!f) return undefined;
  const p = f.palette, base = p.banner ?? "var(--primary-base)";
  if (chosen) {
    const g1 = p.glow[0], g2 = p.glow[1] ?? p.glow[0];
    const tint = (field, g) => `color-mix(in srgb, ${field} ${100 - TINT}%, ${g})`;
    return { "--fx-1": tint(dayField(45, "rgb(40 160 190 / 0.9)"), g1), "--fx-2": tint(dayField(35, "rgb(100 110 224 / 0.9)"), g2),
      "--fx-3": tint(dayField(55, "rgb(60 170 130 / 0.9)"), g1), "--fx-accent": p.accent };
  }
  return { "--fx-1": p.glow[0], "--fx-2": p.glow[1] ?? "color-mix(in srgb, var(--primary-base) 85%, transparent)", "--fx-3": `color-mix(in srgb, ${base} 55%, ${p.glow[0]})`, "--fx-accent": p.accent, ...(p.banner ? { "--banner": p.banner } : {}) };
}
// the decoration layer's pieces: [class, style] (left in percent, sizes in px, loop seconds, negative delays so they move on the first paint)
const pct = (x) => `${x}%`;
const SNOW = [[4, 5, 9.6, -1.2, 10, 120], [11, 3, 7.8, -5.1, -8, 150], [18, 6, 11.2, -3.3, 14, 135], [26, 4, 8.4, -7.0, -6, 160], [33, 3, 9.9, -0.6, 9, 128], [41, 5, 10.6, -4.4, -12, 145],
  [49, 4, 8.1, -2.2, 7, 170], [57, 6, 12.0, -8.3, -9, 125], [64, 3, 7.4, -3.9, 11, 155], [72, 5, 10.2, -6.1, -7, 140], [80, 4, 9.1, -1.8, 8, 165], [88, 6, 11.6, -5.6, -10, 130], [94, 3, 8.8, -2.9, 6, 150], [98, 4, 9.4, -7.6, -5, 138]];
const BULBS = ["var(--c-ff6b6b)", "var(--fx-accent)", "var(--c-6be0a0)", "var(--c-7ab8ff)"];   // RD2: the colours live in rd1.css
const SPARKS = [[8, 10, 3.4, -0.4], [19, 7, 2.8, -1.9], [29, 12, 3.9, -2.7], [38, 8, 3.1, -0.9], [47, 10, 3.6, -2.2], [56, 7, 2.9, -1.4], [65, 11, 3.8, -3.1], [74, 8, 3.2, -0.7], [83, 10, 3.5, -2.5], [92, 7, 3.0, -1.6]];
const SPARK_Y = [18, 34, 10, 26, 40, 14, 30, 22, 36, 12];
const CLOUDS = [[6, 120, "rgb(236 72 153 / 0.85)", 6.2, -1.1], [26, 140, "rgb(245 190 30 / 0.8)", 7.4, -3.6], [48, 130, "rgb(56 132 255 / 0.85)", 6.8, -2.2], [68, 150, "rgb(34 197 94 / 0.8)", 7.9, -5.0], [86, 120, "rgb(236 72 153 / 0.85)", 6.5, -4.1]];
const KITES = [[14, "rgb(255 196 64)", 9.2, -1.4], [36, "rgb(255 112 67)", 11.0, -4.8], [60, "rgb(250 220 120)", 10.1, -2.9], [82, "rgb(255 140 40)", 12.2, -6.3]];
const BURSTS = [[22, 46, -0.2], [50, 64, -1.1], [76, 40, -1.9]];
export function FestDeco({ kind }) {
  const items = [];
  const add = (cls, style) => items.push(<i key={items.length} className={cls} style={style} />);
  if (kind === "snow") {
    for (const [x, s, d, delay, dx, rest] of SNOW) add("hf-flake", { left: pct(x), width: s, height: s, "--hf-d": `${d}s`, "--hf-x": `${dx}px`, "--hf-rest": `${rest}px`, animationDelay: `${delay}s` });
    for (let k = 0; k < 12; k++) add("hf-bulb", { left: pct(4 + k * 8.3), "--hf-c": BULBS[k % 4], "--hf-d": `${2 + (k % 3) * 0.5}s`, animationDelay: `${-(k * 0.37).toFixed(2)}s` });
  } else if (kind === "diya") {
    for (const x of [12, 30, 48, 66, 84]) { add("hf-bowl", { left: pct(x) }); add("hf-flame", { left: pct(x), "--hf-d": `${1.4 + (x % 3) * 0.3}s`, animationDelay: `${-(x / 50).toFixed(2)}s` }); }
    SPARKS.forEach(([x, s, d, delay], k) => add("hf-spark", { left: pct(x), bottom: 40 + SPARK_Y[k], "--hf-s": `${s}px`, "--hf-d": `${d + 1.2}s`, animationDelay: `${delay}s` }));
  } else if (kind === "powder") {
    for (const [x, s, c, d, delay] of CLOUDS) add("hf-cloud", { left: `calc(${pct(x)} - ${s / 2}px)`, width: s, height: s, "--hf-c": c, "--hf-d": `${d}s`, animationDelay: `${delay}s` });
  } else if (kind === "crescent") {
    add("hf-moon", { left: pct(44) });
    SPARKS.forEach(([x, s, d, delay], k) => add("hf-spark", { left: pct(x), bottom: 10 + SPARK_Y[k] * 1.4, "--hf-s": `${Math.max(6, s - 2)}px`, "--hf-c": "var(--fx-accent)", "--hf-d": `${d}s`, animationDelay: `${delay}s` }));
  } else if (kind === "bands") {
    for (const k of [1, 2, 3]) add(`hf-band hf-band--${k}`, { "--hf-d": `${7 + k}s`, animationDelay: `${-k * 1.3}s` });
  } else if (kind === "fireworks") {
    for (const [x, y, delay] of BURSTS) for (let r = 0; r < 10; r++) add("hf-ray", { left: pct(x), bottom: y, "--hf-a": `${r * 36}deg`, "--hf-d": "2.8s", animationDelay: `${delay}s` });
  } else if (kind === "kites") {
    for (const [x, c, d, delay] of KITES) add("hf-kite", { left: pct(x), "--hf-c": c, "--hf-d": `${d}s`, animationDelay: `${delay}s` });
  } else if (kind === "dandiya") {
    add("hf-ring", { left: pct(38), "--hf-d": "10s" }); add("hf-ring hf-ring--2", { left: pct(58), "--hf-d": "12s" });
    SPARKS.slice(0, 6).forEach(([x, s, d, delay], k) => add("hf-spark", { left: pct(x), bottom: 54 + SPARK_Y[k], "--hf-s": `${s}px`, "--hf-d": `${d + 1}s`, animationDelay: `${delay}s` }));
  } else if (kind === "sparkle") {
    SPARKS.forEach(([x, s, d, delay], k) => add("hf-spark", { left: pct(x), bottom: 8 + SPARK_Y[k] * 1.5, "--hf-s": `${s}px`, "--hf-d": `${d + 1.4}s`, animationDelay: `${delay}s` }));
  }
  if (!items.length) return null;   // calm: the colours only
  return <span className={`hb-deco hb-deco--${kind}`} data-kind={kind} aria-hidden="true">{items}</span>;
}