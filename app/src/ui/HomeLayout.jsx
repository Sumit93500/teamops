// POLISH-2 (H11): the one layout of every role home (Admin, HR, Finance, Manager, Employee, IT) and of the cards under a dashboard. A home gives
// its cards as an ordered list; no page places a card by hand.
//   <HomeLayout items={[{ id, el, size, pin, cls }]} />      the order of the list is the priority, the DOM order, the Tab and the reading order
//     size  "narrow" (the default: one column) | "wide" (two columns when there are three; at two columns one, the wider) | "full" (every column)
//     pin   "end": the top of the last column (Your day); at one column it stands where the list has it, first
// Columns come from the layout's own width (never the window's): one under TWO px, two from TWO (the first a little wider), three from THREE.
// Placement (place(), below): the cards in order, each into the column that is shortest so far, by their measured heights. A wide card spans two
// neighbouring columns only where they end level (LEVEL px), or a hole would open under the shorter one; else it takes one column. The same cards,
// heights and width always give the same places. It runs before the first paint, and again when the width or a card's height changes
// (ResizeObserver, also before paint). The last card of a column grows by up to FILL px when that makes the columns end level.
// A card that draws nothing (a role without it) takes no place. At one column, and on paper, the cards simply follow each other.
import { useLayoutEffect, useRef } from "react";
import "../design/homelayout.css";

const GAP = 18, TWO = 720, THREE = 1500, LEVEL = 24, FILL = 140;
export const columnsFor = (width) => (width >= THREE ? 3 : width >= TWO ? 2 : 1);

/**
 * Where each card goes: pure, so the same input always gives the same places.
 * @param {{ h: number, size?: string, pin?: string }[]} cards  the measured heights, in priority order (0: draws nothing)
 * @param {number} cols
 */
export function place(cards, cols, gap = GAP) {
  const at = Array(cols).fill(0), last = Array(cols).fill(-1), out = cards.map(() => null);
  const put = (i, col, span) => {
    const top = Math.max(...at.slice(col, col + span));
    out[i] = { col, span, top, fill: 0 };
    for (let c = col; c < col + span; c++) { at[c] = top + cards[i].h + gap; last[c] = i; }
  };
  // the columns end level where the difference is small: the last card of each shorter one grows to the longest
  const level = () => {
    const end = Math.max(...at);
    for (let c = 0; c < cols; c++) {
      const i = last[c], need = end - at[c];
      if (i >= 0 && out[i].span === 1 && need > 0 && need <= FILL) { out[i].fill = need; at[c] = end; }
    }
  };
  cards.forEach((c, i) => { if (c.h && c.pin === "end") put(i, cols - 1, 1); });
  cards.forEach((c, i) => {
    if (!c.h || out[i]) return;
    if (c.size === "full") { level(); put(i, 0, cols); return; }
    if (c.size === "wide" && cols > 2) {   // never the whole width: at most all the columns but one
      const pairs = at.slice(0, -1).map((h, k) => ({ k, top: Math.max(h, at[k + 1]), off: Math.abs(h - at[k + 1]) })).filter((p) => p.off <= LEVEL).sort((a, b) => a.top - b.top || a.k - b.k);
      if (pairs.length) { put(i, pairs[0].k, 2); return; }
    }
    let col = 0;
    for (let k = 1; k < cols; k++) if (at[k] < at[col] - 0.5) col = k;
    put(i, col, 1);
  });
  level();
  return { out, height: Math.max(0, Math.max(...at) - gap) };
}
// each column's left edge and width: two columns are 6 : 5 (a wide card has the wider one), three are equal
export function tracks(width, cols, gap = GAP) {
  const parts = cols === 2 ? [6, 5] : Array(cols).fill(1), sum = parts.reduce((a, b) => a + b, 0), room = width - gap * (cols - 1);
  let x = 0;
  return parts.map((p) => { const w = Math.floor((room * p) / sum), t = { x, w }; x += w + gap; return t; });
}

export default function HomeLayout({ items, className = "", label }) {
  const ref = useRef(null);
  const run = useRef(null);
  run.current = () => {
    const box = ref.current;
    if (!box) return;
    const width = box.clientWidth, cols = columnsFor(width), els = [...box.children];
    if (!width) return;
    box.dataset.cols = String(cols);
    if (cols === 1) {
      if (box.style.height) box.style.height = "";
      for (const e of els) { e.style.cssText = ""; e.dataset.w = width < 520 ? "s" : "m"; delete e.dataset.col; }
      return;
    }
    const t = tracks(width, cols), list = items.filter((x) => x.el);
    // widths first (a card's height depends on its own), then every height in one read
    const size = (e, w) => { const s = `${w}px`; if (e.style.width !== s) e.style.width = s; e.dataset.w = w < 520 ? "s" : w < 760 ? "m" : "l"; };
    els.forEach((e, i) => { size(e, list[i].size === "full" ? width : list[i].pin === "end" ? t[cols - 1].w : t[0].w); if (e.style.height) e.style.height = ""; });
    let cards = els.map((e, i) => ({ h: e.offsetHeight, size: list[i].size, pin: list[i].pin })), r = null;
    // a card's height changes with its column's width, so place, size to the place, measure and place again until nothing moves (three rounds at most)
    for (let round = 0; round < 3; round++) {
      r = place(cards, cols);
      els.forEach((e, i) => { const p = r.out[i]; if (p) size(e, t[p.col + p.span - 1].x + t[p.col + p.span - 1].w - t[p.col].x); });
      const next = els.map((e, i) => ({ ...cards[i], h: e.offsetHeight }));
      if (next.every((c, i) => c.h === cards[i].h)) break;
      cards = next;
      r = place(cards, cols);
    }
    els.forEach((e, i) => {
      const p = r.out[i];
      if (!p) { delete e.dataset.col; e.style.left = ""; e.style.top = ""; return; }
      e.dataset.col = String(p.col); e.dataset.span = String(p.span);
      e.style.left = `${t[p.col].x}px`; e.style.top = `${p.top}px`;
      if (p.fill) e.style.height = `${cards[i].h + p.fill}px`;
    });
    box.style.height = `${r.height}px`;
  };
  useLayoutEffect(() => { run.current(); });   // after every draw, before the paint: a card added, gone or changed
  useLayoutEffect(() => {
    const box = ref.current;
    let seen = "";
    const ro = new ResizeObserver(() => {
      // what this layout set itself (a filled card) must not set it off again: only a new width or a card's own new height counts
      const now = `${box.clientWidth}|${[...box.children].map((e) => e.firstElementChild?.offsetHeight ?? 0).join()}`;
      if (now === seen) return;
      run.current();
      seen = `${box.clientWidth}|${[...box.children].map((e) => e.firstElementChild?.offsetHeight ?? 0).join()}`;
    });
    ro.observe(box);
    const watch = () => { for (const e of box.children) if (e.firstElementChild) ro.observe(e.firstElementChild); };
    watch();
    const mo = new MutationObserver(watch);   // a card that starts to draw something later
    for (const e of box.children) mo.observe(e, { childList: true });
    mo.observe(box, { childList: true });
    const ready = window.setTimeout(() => { box.dataset.ready = ""; }, 900);   // a later move slides; the first places never do
    return () => { ro.disconnect(); mo.disconnect(); window.clearTimeout(ready); };
  }, []);
  return (
    <div className={`hl m-stagger${className ? ` ${className}` : ""}`} ref={ref} aria-label={label}>
      {items.filter((x) => x.el).map((x, i) => <div key={x.id} className={`hl-item${x.cls ? ` ${x.cls}` : ""}`} data-card={x.id} data-order={i} data-size={x.size ?? "narrow"} data-pin={x.pin}>{x.el}</div>)}
    </div>
  );
}
