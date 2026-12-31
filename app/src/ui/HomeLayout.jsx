// POLISH-2 (H11): the one layout of every role home (Admin, HR, Finance, Manager, Employee, IT) and of the cards under a dashboard: a main area
// with a fixed right rail. A home gives its cards as a list; no page places a card by hand.
//   <HomeLayout items={[{ id, priority, el, size, pin, rail, cls }]} />
//     priority  a number, lowest first: the DOM order, the Tab order and the reading order
//     size      "normal" (the default: one column) | "wide" (the whole main area) | "full" (main area and rail: the tables, after every other card)
//     pin       "rail": the top of the right rail (Your day); on a phone it stands where its priority puts it, first
//     rail      true: a side card, always in the rail; false: never in it (a card with a table); left out: it goes where there is room
// Columns come from the layout's own width, never the window's: under SIDE px one column; from SIDE a main column and the rail; from TWO two main
// columns and the rail. place() below is pure: the cards in priority order, each into the shortest column so far; a wide card waits until the main
// columns end level; at the end single cards change column when that closes a gap. The same heights and width always give the same places.
// It runs before the first paint, and again when the width or a card's height changes (ResizeObserver, also before paint).
// CI-FIX 2: the final places depend on the cards and the width only, never on what loaded first: the layout is shown once the web fonts are there
// (at most SHOW ms), a late font or a card's late content places again, and a card keeps its column through a change of height only after the
// person has pressed something on the page (before that, keeping it made the end depend on the order in which the charts arrived).
// A card that draws nothing (a role without it) takes no place. In one column, and on paper, the cards simply follow each other.
import { useLayoutEffect, useRef } from "react";
import "../design/homelayout.css";

const GAP = 18, SIDE = 960, TWO = 1300, LEVEL = 48, KEEP = 3, HOLD = 240, WIDER = 12, SHOW = 500;
/** The columns at a width: main columns (0: one column, no rail) and each column's left edge and width, the rail last. */
export function columnsFor(width, gap = GAP) {
  if (width < SIDE) return { main: 0, tracks: [{ x: 0, w: width }] };
  const main = width >= TWO ? 2 : 1, rail = width >= TWO ? 400 : 380, room = width - rail - gap * main, w = Math.floor(room / main);
  return { main, tracks: [...Array.from({ length: main }, (_, k) => ({ x: k * (w + gap), w })), { x: width - rail, w: rail }] };
}

// one arrangement: `col` names each normal card's column (null: the shortest so far); returns the places, the holes left between cards and the ends
function arrange(cards, main, gap, col) {
  const rail = main, at = Array(main + 1).fill(0), stack = Array.from({ length: main + 1 }, () => []), out = cards.map(() => null);   // stack: each column's cards since the last card across it
  let holes = 0;
  const span = (i, n) => {   // across the first n columns: a shorter one ends level when its last card grows by up to LEVEL px and its gaps open by up to WIDER px each
    const top = Math.max(...at.slice(0, n));
    for (let c = 0; c < n; c++) {
      const need = top - at[c], cs = stack[c], grow = Math.min(need, LEVEL), rest = need - grow, from = cs.length && out[cs[0]].top === 0 ? 1 : 0, gaps = Math.max(1, cs.length - from);   // the column's first card stays at the top
      if (need > 0 && cs.length && rest <= WIDER * (cs.length - from)) { out[cs.at(-1)].fill = grow; cs.forEach((k, q) => { out[k].top += (rest * (q + 1 - from)) / gaps; }); } else if (at[c] > 0) holes += need;
      at[c] = top + cards[i].h.span + gap; stack[c] = [];
    }
    out[i] = { col: 0, span: n, top, fill: 0, h: cards[i].h.span };
  };
  const one = (i, c) => { const h = c === rail ? cards[i].h.rail : cards[i].h.main; out[i] = { col: c, span: 1, top: at[c], fill: 0, h }; at[c] += h + gap; stack[c].push(i); };
  const uneven = () => { const m = at.slice(0, main); return Math.max(...m) - Math.min(...m); };
  const draws = (c) => (c.h.main || c.h.rail || c.h.span) > 0;
  cards.forEach((c, i) => { if (draws(c) && c.pin === "rail") one(i, rail); });
  const waiting = [];
  // at the end a waiting wide card (never the first, the hero) stands in the shorter main column where the columns are still uneven
  const settle = (all) => { while (waiting.length && (all || uneven() <= LEVEL)) { const i = waiting.shift(); if (uneven() > LEVEL && cards[i].h.main) one(i, at.slice(0, main).indexOf(Math.min(...at.slice(0, main)))); else span(i, main); } };
  cards.forEach((c, i) => {
    if (!draws(c) || out[i] || c.size === "full") return;
    if (c.size === "wide") { waiting.push(i); settle(false); return; }
    let to = col?.[i] ?? (c.rail ? rail : 0);
    if (col?.[i] == null && !c.rail) for (let k = 1; k <= (c.rail === false ? main - 1 : rail); k++) if (at[k] < at[to] - 0.5) to = k;
    one(i, to);
    settle(false);
  });
  settle(true);
  // the tables: across everything where the columns end level, else across the main area with the rail beside them
  cards.forEach((c, i) => { if (draws(c) && c.size === "full") span(i, Math.max(...at) - Math.min(...at) <= LEVEL ? main + 1 : main); });
  return { out, at, holes, off: Math.max(...at) - Math.min(...at), uneven: uneven() };
}

/**
 * Where each card goes. Pure: the same input always gives the same places.
 * @param {{ h: { main: number, rail: number, span: number }, size?: string, pin?: string, rail?: boolean }[]} cards  heights at each width, in priority order (0: draws nothing)
 * @param {number} main  the number of main columns (1 or 2)
 * @param {(number | null)[] | null} held  the columns the same cards have now: kept while that opens no gap and the ends stay about as level (a line that
 *   wraps, a list that opens: no card changes column under the person's hand)
 */
export function place(cards, main, gap = GAP, held = null) {
  const cost = (r) => r.holes * 4 + r.off + r.uneven;
  const done = (r) => ({ out: r.out, height: Math.max(0, Math.max(...r.at) - gap) });
  const now = held && arrange(cards, main, gap, held);
  if (now && now.holes <= LEVEL && now.uneven <= HOLD) return done(now);
  let best = arrange(cards, main, gap, null);
  const free = cards.map((c, i) => i).filter((i) => best.out[i] && best.out[i].span === 1 && !cards[i].pin && !cards[i].rail);
  const col = cards.map((c, i) => (free.includes(i) ? best.out[i].col : null)), late = free.slice(KEEP);   // the first few stay where their priority put them
  const fits = (i, c) => c !== main || cards[i].rail !== false;
  for (let round = 0; round < 4 && (best.holes > 0 || best.off > LEVEL); round++) {
    let pick = null;
    const consider = (changes) => {
      const next = col.slice(); for (const [i, c] of changes) next[i] = c;
      const r = arrange(cards, main, gap, next);
      if (cost(r) < cost(pick?.r ?? best) - 24) pick = { r, next };
    };
    for (const i of late) for (let c = 0; c <= main; c++) if (c !== col[i] && fits(i, c)) consider([[i, c]]);
    for (let a = 0; a < late.length; a++) for (let b = a + 1; b < late.length; b++) if (col[late[a]] !== col[late[b]] && fits(late[a], col[late[b]]) && fits(late[b], col[late[a]])) consider([[late[a], col[late[b]]], [late[b], col[late[a]]]]);
    if (!pick) break;
    best = pick.r; pick.next.forEach((c, i) => { col[i] = c; });
  }
  return done(best);
}

const band = (w) => (w < 520 ? "s" : w < 1000 ? "m" : "l");
export default function HomeLayout({ items, className = "", label }) {
  const ref = useRef(null), run = useRef(null), held = useRef({ key: "", col: null }), used = useRef(false);   // used: the person has pressed something
  const list = items.filter((x) => x.el).sort((a, b) => (a.priority ?? 500) - (b.priority ?? 500));
  run.current = () => {
    const box = ref.current, width = box?.clientWidth;
    if (!width) return;
    const { main, tracks } = columnsFor(width), els = [...box.children];
    box.dataset.cols = String(main ? main + 1 : 1);
    if (!main) {
      box.style.height = "";
      for (const e of els) { e.style.cssText = ""; e.dataset.w = band(width); delete e.dataset.col; delete e.dataset.span; }
      return;
    }
    const size = (e, w) => { e.style.width = `${w}px`; e.dataset.w = band(w); };
    const mainW = tracks[main].x - GAP, railW = tracks[main].w, colW = tracks[0].w;
    // every height in three reads: as a rail card, as a card of a main column, across the main area (a card's height depends on its own width)
    els.forEach((e) => { e.style.height = ""; });
    const read = (w, only) => { els.forEach((e, i) => { if (only(list[i])) size(e, w); }); return els.map((e, i) => (only(list[i]) ? e.offsetHeight : 0)); };
    const normal = (x) => x.size !== "wide" && x.size !== "full", asRail = read(railW, normal), asMain = read(colW, (x) => x.size !== "full" && !x.pin && !x.rail), across = read(mainW, (x) => !normal(x));
    const key = `${main}|${list.map((x, i) => (asRail[i] || asMain[i] || across[i] ? x.id : "")).join()}`;   // the cards that draw something, and the number of columns
    const r = place(list.map((x, i) => ({ h: { rail: asRail[i], main: asMain[i], span: across[i] }, size: x.size, pin: x.pin, rail: x.rail })), main, GAP, used.current && held.current.key === key ? held.current.col : null);
    held.current = { key, col: r.out.map((p) => (p?.span === 1 ? p.col : null)) };
    els.forEach((e, i) => {
      const p = r.out[i];
      if (!p) { delete e.dataset.col; e.style.left = ""; e.style.top = ""; return; }
      const end = tracks[p.col + p.span - 1];
      size(e, end.x + end.w - tracks[p.col].x);
      e.dataset.col = p.col === main ? "rail" : String(p.col); e.dataset.span = String(p.span);
      e.style.left = `${tracks[p.col].x}px`; e.style.top = `${p.top}px`;
      e.style.height = p.fill ? `${p.h + p.fill}px` : "";
    });
    box.style.height = `${r.height}px`;
  };
  useLayoutEffect(() => { run.current(); });   // after every draw, before the paint: a card added, gone or changed
  useLayoutEffect(() => {
    const box = ref.current;
    let seen = "";
    const sizes = () => `${box.clientWidth}|${[...box.children].map((e) => e.firstElementChild?.scrollHeight ?? 0).join()}`;
    // what this layout set itself (a grown card) must not set it off again: only a new width or a card's own new height counts
    const again = () => { run.current(); seen = sizes(); };
    const ro = new ResizeObserver(() => { if (sizes() !== seen) again(); });
    ro.observe(box);
    const watch = () => { for (const e of box.children) if (e.firstElementChild) ro.observe(e.firstElementChild); };
    watch();
    let frame = 0;
    // a card that starts to draw something later; and new content in a card this layout made taller, which can shrink without its box changing (CI-FIX 2)
    const mo = new MutationObserver(() => { watch(); if (!frame) frame = window.requestAnimationFrame(() => { frame = 0; again(); }); });
    mo.observe(box, { childList: true, subtree: true });
    // CI-FIX 2: shown when the fonts are there, or after SHOW ms with the fallback font; a font that comes later places again
    const fonts = document.fonts, show = () => { if (!("shown" in box.dataset)) box.dataset.shown = ""; };
    let gone = false;
    if (fonts?.status === "loading") fonts.ready.then(() => { if (!gone) { again(); show(); } }); else show();
    const latest = window.setTimeout(show, SHOW), press = () => { used.current = true; };
    fonts?.addEventListener?.("loadingdone", again);
    window.addEventListener("pointerdown", press, true); window.addEventListener("keydown", press, true);
    const ready = window.setTimeout(() => { box.dataset.ready = ""; }, 900);   // a later move slides; the first places never do
    return () => {
      gone = true; ro.disconnect(); mo.disconnect(); window.clearTimeout(ready); window.clearTimeout(latest); window.cancelAnimationFrame(frame);
      fonts?.removeEventListener?.("loadingdone", again); window.removeEventListener("pointerdown", press, true); window.removeEventListener("keydown", press, true);
    };
  }, []);
  return (
    <div className={`hl m-stagger${className ? ` ${className}` : ""}`} ref={ref} aria-label={label}>
      {list.map((x) => <div key={x.id} className={`hl-item${x.cls ? ` ${x.cls}` : ""}`} data-card={x.id} data-priority={x.priority} data-size={x.size ?? "normal"} data-pin={x.pin}>{x.el}</div>)}
    </div>
  );
}