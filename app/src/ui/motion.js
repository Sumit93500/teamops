// SD2: the motion system's script side (design/motion.css draws it; docs/motion.md).
//   motionOn()          false with prefers-reduced-motion, <html data-motion="reduce"> (the person's choice) or "off" (the harnesses)
//   motionMs(name)      a duration token in ms ("--dur-fast" | "--dur" | "--dur-slow"); 0 while motion is off
//   useExit(open)       keeps something drawn for its exit animation: [shown, closing]
//   CountUp             a number that counts up once when it first appears. The FINAL value is the element's text from the first
//                       paint (and so what assistive tech reads); the counting copy is a separate aria-hidden layer laid over it,
//                       removed when it ends, so no in-between value is ever left in the page and nothing moves.
// It also marks <html data-tab-hidden> while the tab is hidden, which rests the ambient loops (Nova's glow, the live dot, RT2's
// empty-state float), <html data-scrolled> for the top bar's shadow, and (RT2) draws a button's ripple.
import { createElement, useEffect, useLayoutEffect, useRef, useState } from "react";

export function motionOn() {
  if (typeof window === "undefined") return false;
  const m = document.documentElement.getAttribute("data-motion");
  if (m === "off" || m === "reduce") return false;
  return !window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
}
export function motionMs(name = "--dur") {
  if (!motionOn()) return 0;
  const v = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return v.endsWith("ms") ? parseFloat(v) : v.endsWith("s") ? parseFloat(v) * 1000 : 0;
}

if (typeof document !== "undefined" && !window.__officeosMotion) {
  window.__officeosMotion = true;
  const mark = () => (document.hidden ? document.documentElement.setAttribute("data-tab-hidden", "") : document.documentElement.removeAttribute("data-tab-hidden"));
  document.addEventListener("visibilitychange", mark);
  mark();
  // RT2: <html data-scrolled> once the page has scrolled, for the top bar's blurred sticky shadow (design/rt2.css)
  const scrolled = () => (window.scrollY > 4 ? document.documentElement.setAttribute("data-scrolled", "") : document.documentElement.removeAttribute("data-scrolled"));
  window.addEventListener("scroll", scrolled, { passive: true });
  scrolled();
  // RT2: a ripple from the pointer on a button (only with motion on; it is a decoration, aria-hidden, gone after 0.5 s)
  document.addEventListener("pointerdown", (e) => {
    const b = e.target instanceof Element ? e.target.closest(".btn, .ds-btn") : null;
    if (!b || b.disabled || !motionOn()) return;
    const r = b.getBoundingClientRect(), size = Math.max(r.width, r.height) * 2.2;
    const s = document.createElement("span");
    s.className = "rt2-ripple"; s.setAttribute("aria-hidden", "true");
    s.style.left = `${e.clientX - r.left}px`; s.style.top = `${e.clientY - r.top}px`; s.style.setProperty("--r", `${size}px`);
    if (getComputedStyle(b).position === "static") b.classList.add("rt2-rel");
    b.classList.add("rt2-has-ripple");
    b.append(s);
    window.setTimeout(() => { s.remove(); if (!b.querySelector(".rt2-ripple")) b.classList.remove("rt2-has-ripple", "rt2-rel"); }, 520);
  }, { passive: true });
}

export function useExit(open, name = "--dur-fast") {
  const [shown, setShown] = useState(open);
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    if (open) { setShown(true); setClosing(false); return undefined; }
    if (!shown) return undefined;
    const ms = motionMs(name);
    if (!ms) { setShown(false); return undefined; }
    setClosing(true);
    const t = window.setTimeout(() => { setShown(false); setClosing(false); }, ms);
    return () => window.clearTimeout(t);
  }, [open]);   // eslint-disable-line react-hooks/exhaustive-deps
  // drawn at once when it opens (the same render: a dialog's focus hook finds it), and a moment longer while it closes; with
  // motion off it goes in the same render that closes it, exactly as before (React then has nothing to put focus back into)
  return [open || (shown && motionOn()), !open && closing];
}

// "₹9,65,500" at p -> the same shape with every number scaled by p (Indian grouping kept where the number had commas)
export function partway(text, p) {
  return String(text).replace(/\d[\d,]*(\.\d+)?/g, (m) => {
    const v = Number(m.replace(/,/g, ""));
    if (!Number.isFinite(v)) return m;
    const decimals = m.includes(".") ? m.split(".")[1].length : 0;
    const x = v * p;
    const r = decimals ? x.toFixed(decimals) : String(Math.round(x));
    return m.includes(",") ? Number(r).toLocaleString("en-IN", { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) : r;
  });
}

export function CountUp({ value, className = "" }) {
  const text = value == null ? "" : String(value);
  const [live] = useState(() => /\d/.test(text) && motionOn());   // with motion off it is just the text: the page is as before
  const counts = live;
  const [run, setRun] = useState(null);   // the counting copy's text while it runs
  const done = useRef(false);
  useLayoutEffect(() => {   // before the first paint: the final value is in the page from the start, under the counting copy
    if (done.current || !counts || !motionOn()) return undefined;
    done.current = true;
    const ms = motionMs("--dur-slow") + motionMs("--dur");
    const start = performance.now();
    let frame = 0;
    const step = (t) => {
      const p = Math.min(1, (t - start) / ms);
      const eased = 1 - (1 - p) ** 3;
      if (p >= 1) { setRun(null); return; }
      setRun(partway(text, eased));
      frame = requestAnimationFrame(step);
    };
    setRun(partway(text, 0));
    frame = requestAnimationFrame(step);
    return () => { cancelAnimationFrame(frame); setRun(null); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!counts) return text;
  return createElement("span", { className: `cu${run !== null ? " is-counting" : ""}${className ? ` ${className}` : ""}`, "data-final": text },
    createElement("span", { className: "cu__final" }, text),
    run !== null ? createElement("span", { className: "cu__run", "aria-hidden": "true" }, run) : null);
}