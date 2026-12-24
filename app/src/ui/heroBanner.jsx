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
//   live clock    a decorative clock face (about 84 px, aria-hidden): twelve ticks, the hour and minute hands from the office time (once a
//                 minute), a thin amber second hand turning once in 60 s, started at the current second. Placed where it covers nothing
//                 (the greeting, the worked time, the chips, the panel), smaller or not at all when there is no room; none below 600 px.
//   due           the Check in button breathes (scale 1 to 1.03 and a soft glow, 2.4 s)
//   check-in      once: one calm ripple spreads from the button and the worked time's numbers flash (about 900 ms)
//   out           the aurora slows to a drift
// Transform and opacity only; paused while the tab is hidden (:root[data-tab-hidden]); nothing moves under reduced motion or the Motion
// setting off (the final still frame is drawn). Nothing takes room: the aurora, the lights and the clock are absolutely placed, the worked
// time sits in the greeting row's right padding. design/roundb.css draws it.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { motionOn } from "./motion.js";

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
export function HeroAurora({ period, state }) {
  return (
    <div className="hb-aurora" data-period={period} data-state={state} aria-hidden="true">
      {PERIODS.map((p) => (
        <div key={p} className={`hb-set hb-set--${p}${p === period ? " is-on" : ""}`} data-set={p}>
          {FIELDS.map((i) => <span key={i} className={`hb-field hb-field--${i}`} />)}
        </div>
      ))}
      <span className="hb-scrim" />
      <span className="hb-lights">
        {LIGHTS.map(([x, s, d, delay], i) => (
          <i key={i} className="hb-light" style={{ left: `${x}%`, width: s, height: s, "--hb-d": `${d}s`, animationDelay: `${delay}s` }} />
        ))}
      </span>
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

// where the clock goes: the largest face (84 px down to 60) that covers nothing on the banner, beside the worked time or at the right
// of the greeting's column, nearest its middle; null when there is no room (and below 600 px)
const OBSTACLES = "#dash-greeting, .dh-wave, .hb-time, .dh-hero__role, .dh-chips > li, .dh-hero__actions > *";
function clockSpot(hero) {
  if (window.innerWidth < 600) return null;
  const H = hero.getBoundingClientRect(), main = hero.querySelector(".dh-hero__main")?.getBoundingClientRect(), time = hero.querySelector(".hb-time")?.getBoundingClientRect();
  if (!main || !H.width) return null;
  const blocks = [...hero.querySelectorAll(OBSTACLES)].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height);
  const free = (x, y, s) => x >= H.left + 8 && y >= H.top + 6 && y + s <= H.bottom - 6
    && blocks.every((r) => x + s + 8 <= r.left || x - 8 >= r.right || y + s + 6 <= r.top || y - 6 >= r.bottom);
  const mid = (main.top + main.bottom) / 2;
  for (let s = 84; s >= 60; s -= 6) {
    for (const right of [time ? time.left - 14 : null, main.right].filter((v) => v !== null)) {
      const x = Math.round(right - s);
      for (let d = 0; d <= H.height; d += 3) {
        for (const y of [Math.round(mid - s / 2 - d), Math.round(mid - s / 2 + d)]) if (free(x, y, s)) return { x: x - H.left, y: y - H.top, s };
      }
    }
  }
  return null;
}
function useClockSpot(ref) {
  const [spot, setSpot] = useState(null);
  useLayoutEffect(() => {
    const hero = ref.current?.closest(".dh-hero");
    if (!hero) return undefined;
    let raf = 0;
    const place = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setSpot((was) => { const s = clockSpot(hero); return was && s && was.x === s.x && was.y === s.y && was.s === s.s ? was : s; })); };
    const ro = new ResizeObserver(place);
    ro.observe(hero);
    for (const el of hero.querySelectorAll(".dh-hero__main, .dh-hero__head, .dh-hero__meta, .dh-hero__actions")) ro.observe(el);
    const mo = new MutationObserver(place);
    mo.observe(hero, { childList: true, subtree: true, characterData: true });
    window.addEventListener("resize", place);
    hero.addEventListener("animationend", place);   // a card that slid in is measured where it rests
    hero.addEventListener("transitionend", place);
    document.fonts?.ready?.then(place);
    place();
    return () => { cancelAnimationFrame(raf); ro.disconnect(); mo.disconnect(); window.removeEventListener("resize", place); hero.removeEventListener("animationend", place); hero.removeEventListener("transitionend", place); };
  }, [ref]);
  return spot;
}

const TICKS = Array.from({ length: 12 }, (_, i) => i);
// the live clock: decorative (aria-hidden); the hour and minute hands follow the office minute, the second hand turns once a minute from
// the current second (a negative animation delay), so it is exactly right; with motion off it rests at the second the page was drawn
export function LiveClock({ minute }) {
  const ref = useRef(null);
  const spot = useClockSpot(ref);
  const [sec] = useState(() => (Date.now() % 60000) / 1000);
  const hDeg = ((Math.floor(minute / 60) % 12) + (minute % 60) / 60) * 30, mDeg = (minute % 60) * 6;
  return (
    <div className="hb-clock" ref={ref} aria-hidden="true" data-placed={spot ? "" : undefined} data-hour-deg={hDeg} data-minute-deg={mDeg}
      style={spot ? { left: spot.x, top: spot.y, width: spot.s, height: spot.s } : undefined}>
      <svg className="hb-clock__svg" viewBox="0 0 100 100" focusable="false">
        <circle className="hb-clock__face" cx="50" cy="50" r="47" />
        {TICKS.map((i) => <line key={i} className={`hb-clock__tick${i % 3 === 0 ? " is-major" : ""}`} x1="50" y1={i % 3 === 0 ? 8 : 10} x2="50" y2="16" transform={`rotate(${i * 30} 50 50)`} />)}
        <line className="hb-clock__hand hb-clock__hand--h" x1="50" y1="54" x2="50" y2="29" transform={`rotate(${hDeg} 50 50)`} />
        <line className="hb-clock__hand hb-clock__hand--m" x1="50" y1="56" x2="50" y2="17" transform={`rotate(${mDeg} 50 50)`} />
        <g className="hb-clock__sec" style={{ "--hb-sec": `${sec * 6}deg`, animationDelay: `-${sec}s` }}>
          <line className="hb-clock__hand hb-clock__hand--s" x1="50" y1="60" x2="50" y2="12" />
        </g>
        <circle className="hb-clock__pin" cx="50" cy="50" r="3" />
      </svg>
    </div>
  );
}