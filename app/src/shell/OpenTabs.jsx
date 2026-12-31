// Round B (RT4c): the open-page tabs, a row between the top bar and the page (900 px and wider; none on a phone). Every page opened gets a
// tab: a small icon in its area's colour, its title (cut short with an ellipsis), and a close button on the active tab and on the others
// while hovered or focused. The Dashboard is tab one: pinned, never closed or moved, always there; sign-in lands on it and the sidebar's
// mark goes to it. Opening a page that has a tab switches to it (its address with the query, and where it was scrolled). At most 8; the
// 9th closes the least recently used tab that isn't pinned. Closing the active tab shows its left neighbour; a middle click closes.
// The row scrolls sideways with a fade at the edges. "Tab options" at the end lists them all ("Open tabs (N)"), each with a close button
// (not the Dashboard), and "Close all tabs" (the Dashboard stays). Tabs are navigation only: a page with unsaved changes asks through the
// shell's one guard (the router's blocker), and RT2's Back and history are unchanged. A11y: a nav landmark "Open pages", the tabs are
// links (aria-current="page" on the shown one), arrows / Home / End move between them, each close button is "Close <title>".
// Round C: the Tab options chevron shows ONLY while the tabs overflow the row (measured by a ResizeObserver: on open, close, resize and
// when the fonts load); without it the tabs have the whole row. Each tab has its own small menu (right-click, a long press on touch,
// Shift+F10 or the context-menu key): Close tab, Close other tabs, Close all tabs (the Dashboard stays), so closing many stays reachable.
// RD1 (F9): the workspace tabs. Home is the first tab, pinned: a house icon only, no close button, never closed, moved or hidden. Every
// other tab has its close button (x) always; a middle click or Delete on a focused tab closes it too; Left / Right move between tabs. A
// record's page is its own tab (tabList.js tabKey). The shown tab with unsaved changes has an amber dot, and closing it asks "Discard
// changes?" first. While the tabs overflow: scroll arrows at both ends and the "..." list of every tab (Tab options). Stored per person
// in sessionStorage (openTabs.js), cleared on sign-out.
// POLISH-1 (D21), presentation: each tab has its sidebar item's icon; the active tab a 2.5px accent line on top, joined to the page;
// the close button on hover and on the active tab (always on touch); an unsaved tab a dot in its place (closing it still asks); a fixed
// width with an ellipsis and the full title as a tooltip; "+N more" lists the tabs out of view; Home's tooltip says it stays pinned (no
// text beside the row); the tab's menu has Close tabs to the right; drag, or Alt+Left / Right, moves a tab; a proper tablist (arrows,
// Home / End, one tab in the Tab order).
// POLISH-2 (F1), as design-ref/workspace-tabs-polished-*.png: a tab is as wide as its title (200 px at most), the accent line sits inside the
// shown tab, an unsaved tab has an accent dot, and "+N more" (a pill with a caret) is the one control while tabs overflow: no scroll arrows.
// ARIA: the list is a tablist and each tab a link with role="tab" and aria-selected (aria-current kept). Arrows, Home and End move the focus,
// Enter opens (a page load on every arrow would be wrong); one tab is in the Tab order. A selector for a page's own tabs starts at #main.
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { APP_NAV } from "./appNav.js";
import { ICONS } from "../../../assets/js/ui/icons.js";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSession } from "../data/hooks.js";
import { pageUrl } from "../routes.js";
import { useMedia } from "./media.js";
import { pageLook } from "./pageLook.js";
import { useTabs, touchTab, closeTab, closeAllTabs, closeOtherTabs, closeRightTabs, moveTab, rememberScroll, scrollOf, MAX_TABS, tabKey } from "./openTabs.js";
import { useDirty, discardChanges } from "./dirtyState.js";   // RD1 (F9)
import { useConfirm } from "../components/Confirm.jsx";
import { motionMs } from "../ui/motion.js";

export const TABS_MEDIA = "(min-width: 900px)";
// a switch's scroll to put back and a close waiting for the next page: kept outside the component, since a page that draws its own
// shell frame mounts a new tab row
const pending = { now: null }, leaving = { now: null };
const Icon = ({ d, cls = "icon" }) => <svg className={cls} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const X = "M6 6l12 12M18 6 6 18";
const MORE = "M5 12h.01M12 12h.01M19 12h.01";   // RD1: "..."
const HOUSE = "M3 10.5 12 3l9 7.5M5 9.5V20h5v-6h4v6h5V9.5";
const DOWN = "M6 9l6 6 6-6";   // POLISH-2 (F1)
// POLISH-1 (D21): a tab's icon is its sidebar item's (else the page's area icon)
const NAV_ITEMS = APP_NAV.flatMap((g) => g.items);
const dragging = { key: null };   // the tab being dragged (one drag at a time)
const tabIcon = (page) => { const i = NAV_ITEMS.find((x) => x.href === page); return i ? i.iconPath ?? ICONS[i.icon] ?? pageLook(page).icon : pageLook(page).icon; };

function TabOptions({ tabs, current, onSwitch, onClose, onCloseAll, hidden = [] }) {
  const [open, setOpen] = useState(false);
  const btn = useRef(null), pop = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    pop.current?.querySelector(".otabs-pop__go")?.focus();
    const away = (e) => { if (!pop.current?.contains(e.target) && !btn.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  const shut = () => { setOpen(false); btn.current?.focus(); };
  const onKey = (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); shut(); return; }
    const rows = [...pop.current.querySelectorAll(".otabs-pop__go, .otabs-pop__all")], i = rows.indexOf(document.activeElement);
    const go = { ArrowDown: rows[(i + 1) % rows.length], ArrowUp: rows[(i - 1 + rows.length) % rows.length], Home: rows[0], End: rows[rows.length - 1] }[e.key];
    if (go) { e.preventDefault(); go.focus(); }
  };
  return (
    <div className="otabs__options">
      <button type="button" className="otabs__more" id="tab-options" ref={btn} aria-label="Tab options" title="Tab options" aria-haspopup="dialog" aria-expanded={String(open)}
        aria-controls={open ? "tab-options-pop" : undefined} onClick={() => setOpen((o) => !o)} data-more={hidden.length || undefined}>
        {hidden.length ? <span className="otabs__more-n" aria-hidden="true">{`+${hidden.length} more`}<Icon d={DOWN} /></span> : <Icon d={MORE} />}
        {hidden.length ? <span className="visually-hidden">{`, ${hidden.length} out of view`}</span> : null}</button>
      {open && (
        <div className="otabs-pop" id="tab-options-pop" role="dialog" aria-labelledby="tab-options-title" ref={pop} onKeyDown={onKey}>
          <h2 className="otabs-pop__title" id="tab-options-title">{`Open tabs (${tabs.length})`}</h2>
          <ul className="otabs-pop__list">
            {tabs.map((t, i) => {
              const look = pageLook(t.page), on = t.key === current;
              return (
                <li key={t.key} className={`otabs-pop__row${on ? " is-active" : ""}`} data-dom={look.dom} data-row={t.key}>
                  <button type="button" className="otabs-pop__go" aria-current={on ? "page" : undefined} onClick={() => { setOpen(false); onSwitch(t); }}>
                    <span className="otab__icon" aria-hidden="true"><Icon d={i === 0 ? HOUSE : tabIcon(t.page)} /></span>
                    <span className="otabs-pop__name">{t.title}</span>
                    {on && <span className="otabs-pop__now">Showing</span>}
                    {!on && hidden.includes(t.key) && <span className="otabs-pop__now otabs-pop__away">Out of view</span>}
                  </button>
                  {i > 0 && <button type="button" className="otabs-pop__x" aria-label={`Close ${t.title}`} onClick={() => onClose(t)}><Icon d={X} /></button>}
                </li>
              );
            })}
          </ul>
          <button type="button" className="otabs-pop__all" id="tab-close-all" disabled={tabs.length < 2} onClick={() => { setOpen(false); onCloseAll(); }}>Close all tabs</button>
        </div>
      )}
    </div>
  );
}

// Round C: a tab's own menu (role menu): Close tab (not the Dashboard), Close other tabs, Close all tabs. Arrows, Home and End move;
// Esc or Tab closes it and puts the focus back on the tab; a press elsewhere, the tab row's own scroll or a resize closes it.
function TabMenu({ menu, tabs, onDone, onClose, onCloseOthers, onCloseAll, onCloseRight }) {
  const ref = useRef(null);
  const t = tabs.find((x) => x.key === menu.key);
  const pinned = tabs[0]?.key === menu.key;
  const back = () => document.querySelector(`#open-tabs .otab[data-tab="${CSS.escape(menu.key)}"] .otab__link`)?.focus();
  useLayoutEffect(() => {
    const el = ref.current; if (!el) return;
    const r = el.getBoundingClientRect();   // kept on the screen
    el.style.left = `${Math.max(8, Math.min(menu.x, window.innerWidth - r.width - 8))}px`;
    el.style.top = `${Math.max(8, Math.min(menu.y, window.innerHeight - r.height - 8))}px`;
    el.querySelector(".otabs-menu__item:not(:disabled)")?.focus();
  }, [menu]);
  useEffect(() => {
    const away = (e) => { if (!ref.current?.contains(e.target)) onDone(); };
    const shut = () => onDone();
    document.addEventListener("pointerdown", away, true);
    window.addEventListener("resize", shut);   // the row is sticky: a page scroll leaves the tab where it was; the strip's own scroll closes it (OpenTabs)
    return () => { document.removeEventListener("pointerdown", away, true); window.removeEventListener("resize", shut); };
  }, [onDone]);
  if (!t) return null;
  const onKey = (e) => {
    if (e.key === "Escape" || e.key === "Tab") { if (e.key === "Escape") e.preventDefault(); e.stopPropagation(); onDone(); back(); return; }
    const items = [...ref.current.querySelectorAll(".otabs-menu__item:not(:disabled)")], i = items.indexOf(document.activeElement);
    const go = { ArrowDown: items[(i + 1) % items.length], ArrowUp: items[(i - 1 + items.length) % items.length], Home: items[0], End: items[items.length - 1] }[e.key];
    if (go) { e.preventDefault(); go.focus(); }
  };
  const act = (f) => () => { onDone(); back(); f(t); };
  return (
    <div className="otabs-menu" id="tab-menu" role="menu" aria-label={`Tab: ${t.title}`} ref={ref} onKeyDown={onKey} onContextMenu={(e) => e.preventDefault()} style={{ left: menu.x, top: menu.y }}>
      <button type="button" role="menuitem" className="otabs-menu__item" id="tab-menu-close" disabled={pinned} onClick={act(onClose)}>Close tab</button>
      <button type="button" role="menuitem" className="otabs-menu__item" id="tab-menu-others" disabled={tabs.length - (pinned ? 1 : 2) < 1} onClick={act(onCloseOthers)}>Close other tabs</button>
      <button type="button" role="menuitem" className="otabs-menu__item" id="tab-menu-right" disabled={tabs.findIndex((x) => x.key === menu.key) >= tabs.length - 1} onClick={act(onCloseRight)}>Close tabs to the right</button>
      <button type="button" role="menuitem" className="otabs-menu__item" id="tab-menu-all" disabled={tabs.length < 2} onClick={act(onCloseAll)}>Close all tabs</button>
    </div>
  );
}

export default function OpenTabs({ page, title }) {
  const { userId, role } = useSession();
  const home = role?.landing ?? null;
  const location = useLocation();
  const navigate = useNavigate();
  const confirm = useConfirm();
  const wide = useMedia(TABS_MEDIA);
  const tabs = useTabs(userId, home);
  const dirty = useDirty();
  const strip = useRef(null);
  const [closing, setClosing] = useState(null);
  const [fade, setFade] = useState({ l: false, r: false });
  // a tab links to the page's own address: an old route that leads to a page (attendance/mark-attendance.html opens the dashboard) is never kept
  const to = location.pathname === pageUrl(page) ? location.pathname + location.search : pageUrl(page);
  const key = page === home ? home : tabKey(page, location.pathname === pageUrl(page) ? location.search : "");

  // every page shown gets (or refreshes) its tab; a page the person may not open never does (openTabs.js asks the guard)
  useEffect(() => {
    if (!userId || !home || !page) return;
    const l = leaving.now;
    if (l && l.next === key) { leaving.now = null; if (l.all) closeAllTabs(userId, home); else if (l.right) closeRightTabs(userId, home, l.right); else if (l.keep) closeOtherTabs(userId, home, l.keep); else closeTab(userId, home, l.key); }
    else if (l && l.key !== key) leaving.now = null;   // the guard kept the person, and they went elsewhere: nothing waits any more
    // booked a moment later, and only if the address is still the page's: a route that only sends the person on (the old Mark attendance
    // opens the dashboard) is drawn for one render and never gets a tab
    const id = window.setTimeout(() => { if (window.location.pathname === pageUrl(page)) touchTab(userId, home, { page, to, title, key }); }, 0);
    return () => window.clearTimeout(id);
  }, [userId, home, page, to, title, key]);
  // where the tab is scrolled to, for a later switch back; a switch puts it back once the page is shown
  const shown = useRef(key);
  useLayoutEffect(() => { shown.current = key; }, [key]);
  useEffect(() => {
    const on = () => { if (window.location.pathname === pageUrl(shown.current.split("?")[0])) rememberScroll(shown.current, window.scrollY); };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useLayoutEffect(() => {
    const p = pending.now;
    if (!p || p.key !== key) return undefined;
    if (p.y === null || p.y === undefined || Date.now() - p.at > 3000) { pending.now = null; return undefined; }
    const timers = [0, 60, 160, 360, 700].map((ms, i, all) => window.setTimeout(() => {
      if (pending.now !== p) return;
      if (Math.abs(window.scrollY - p.y) > 2) window.scrollTo(0, p.y);
      if (Math.abs(window.scrollY - p.y) <= 2 || i === all.length - 1) pending.now = null;
    }, ms));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [key]);
  // the active tab in view, and the edge fades
  const [away, setAway] = useState([]);   // POLISH-1 (D21): the tabs not fully in view, for "+N more"
  const edges = () => {
    const s = strip.current; if (!s) return;
    setFade({ l: s.scrollLeft > 2, r: s.scrollLeft + s.clientWidth < s.scrollWidth - 2 });
    const b = s.getBoundingClientRect();
    const out = [...s.querySelectorAll(".otabs__list > .otab")].filter((e) => { const r = e.getBoundingClientRect(); return r.left < b.left - 1 || r.right > b.right + 1; }).map((e) => e.dataset.tab);
    setAway((o) => (o.length === out.length && o.every((k, i) => k === out[i]) ? o : out));
  };
  // Round C: do the tabs overflow the row? Only then the arrows and the "..." list (they take no width otherwise)
  // RD1: the arrows and "..." take the place of the "Home stays pinned" hint, so the strip's room is judged as it would be WITHOUT them
  // (its width now, plus theirs, less the hint's last measured width): showing them never makes the tabs fit and hides them again,
  // which looped (React error #185) when the hint is wider than the arrows and the button
  const [over, setOver] = useState(false);
  const overNow = useRef(false), hintW = useRef(0);
  const measure = () => {
    const s = strip.current; if (!s) return;
    const nav = s.parentElement, gap = parseFloat(getComputedStyle(nav).columnGap) || 0;
    const side = (sel) => [...nav.querySelectorAll(sel)].reduce((a, e) => a + e.offsetWidth + gap, 0);
    let room = s.clientWidth;
    if (overNow.current) room += side(":scope > .otabs__options") - hintW.current;
    else hintW.current = side(":scope > .otabs__hint");
    // the tabs' own width (the list stretches to the strip, so the strip's scrollWidth is never less than its width)
    const last = [...s.querySelectorAll(".otabs__list > .otab")].at(-1);
    const need = last ? last.getBoundingClientRect().right - s.getBoundingClientRect().left + s.scrollLeft : 0;
    overNow.current = Math.max(need, s.scrollWidth > s.clientWidth + 1 ? s.scrollWidth : 0) > room + 1;
    setOver(overNow.current); edges();
  };
  const reveal = () => {
    const s = strip.current;
    const a = s?.querySelector(".otab.is-active");
    if (a) { const r = a.getBoundingClientRect(), b = s.getBoundingClientRect(); if (r.left < b.left) s.scrollLeft -= b.left - r.left + 8; else if (r.right > b.right) s.scrollLeft += r.right - b.right + 8; }
    measure();
  };
  useLayoutEffect(() => {
    reveal();
    // RD2-fix: the tabs are measured before the web font arrives on a fresh load (their widths then grow): reveal the active one again once
    // the fonts are in, or it can end half under the strip's edge (tabs2 O2)
    let live = true;
    document.fonts?.ready?.then(() => { if (live) reveal(); });
    // POLISH-1 (D21): a new tab grows from no width (180 ms); reveal the active one again once it has its full width
    const grown = window.setTimeout(() => { if (live) reveal(); }, 240);
    return () => { live = false; window.clearTimeout(grown); };
  }, [key, tabs.length, wide, over]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { window.addEventListener("resize", measure); return () => window.removeEventListener("resize", measure); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const s = strip.current;
    if (!s || typeof ResizeObserver === "undefined") return undefined;
    const ro = new ResizeObserver(() => measure());
    ro.observe(s);
    const list = s.querySelector(".otabs__list");
    if (list) ro.observe(list);
    document.fonts?.ready?.then(() => measure());
    return () => ro.disconnect();
  }, [wide, home, tabs.length > 0]);   // eslint-disable-line react-hooks/exhaustive-deps
  // the "+N more" button that had the focus is gone: the shown tab takes it. Only then: on a fresh page the focus stays at the page's start (POLISH-2 F1)
  const wasOver = useRef(false);
  useEffect(() => { if (wasOver.current && !over && document.activeElement === document.body) strip.current?.querySelector(".otab.is-active .otab__link")?.focus(); wasOver.current = over; }, [over]);
  const [menu, setMenu] = useState(null);
  const doneMenu = useCallback(() => setMenu(null), []);
  const press = useRef({ timer: 0, x: 0, y: 0, opened: false });
  const openMenu = (t, x, y) => setMenu({ key: t.key, x, y });
  const atTab = (el) => { const r = el.getBoundingClientRect(); return [r.left, r.bottom + 4]; };

  if (!wide || !home || !tabs.length) return null;
  const current = tabs.some((t) => t.key === key) ? key : null;
  const switchTo = (t) => { if (t.key !== key) { rememberScroll(key, window.scrollY); pending.now = { key: t.key, y: scrollOf(t.key), at: Date.now() }; } navigate(t.to); };
  // closing the shown tab goes to its left neighbour first; the tab goes once that page is shown
  const doClose = (t) => {
    setClosing(null);
    if (t.key !== key) { closeTab(userId, home, t.key); return; }
    const at = tabs.findIndex((x) => x.key === t.key), left = tabs[at - 1] ?? tabs[0];
    if (!left) return;
    leaving.now = { key: t.key, next: left.key };
    switchTo(left);
  };
  const close = async (t) => {
    if (t.key === home) return;
    // RD1: the shown tab with unsaved changes asks first; Discard drops them, so the guard doesn't ask again
    if (t.key === key && dirty) {
      const ok = await confirm({ message: "Discard changes?\nWhat you've entered on this page will be lost.", confirmLabel: "Discard", cancelLabel: "Keep editing", danger: true });
      if (!ok) return;
      discardChanges();
    }
    const ms = motionMs("--dur-fast");
    if (!ms) { doClose(t); return; }
    setClosing(t.key);
    window.setTimeout(() => doClose(t), Math.min(ms, 160));
  };
  const closeAll = () => {
    if (key === home) { closeAllTabs(userId, home); return; }
    leaving.now = { all: true, key, next: home };
    switchTo(tabs[0]);
  };
  const closeRight = (t) => {   // POLISH-1 (D21)
    const at = tabs.findIndex((x) => x.key === t.key), shownAt = tabs.findIndex((x) => x.key === key);
    if (shownAt <= at) { closeRightTabs(userId, home, t.key); return; }
    leaving.now = { right: t.key, key, next: t.key };
    switchTo(t);
  };
  const move = (k, to) => { moveTab(userId, home, k, to); window.requestAnimationFrame(() => { strip.current?.querySelector(`.otab[data-tab="${CSS.escape(k)}"] .otab__link`)?.focus(); reveal(); }); };
  const closeOthers = (t) => {
    if (key === t.key || key === home) { closeOtherTabs(userId, home, t.key); return; }
    leaving.now = { keep: t.key, key, next: t.key };
    switchTo(t);
  };
  const onKey = (e) => {
    const links = [...strip.current.querySelectorAll(".otab__link")], i = links.indexOf(document.activeElement);
    if (i < 0) return;
    const t = tabs.find((x) => x.key === links[i].closest(".otab")?.dataset.tab);
    if ((e.key === "F10" && e.shiftKey) || e.key === "ContextMenu") {   // the tab's menu by keyboard
      e.preventDefault();
      if (t) openMenu(t, ...atTab(links[i]));
      return;
    }
    if (e.altKey && (e.key === "ArrowLeft" || e.key === "ArrowRight")) {   // POLISH-1 (D21): Alt+Left / Right moves the tab (Home stays first)
      e.preventDefault(); e.stopPropagation();
      if (t && t.key !== home) move(t.key, i + (e.key === "ArrowLeft" ? -1 : 1));
      return;
    }
    if (e.key === "Delete" && t && t.key !== home) {   // RD1: Delete on a focused tab closes it (Ctrl+W stays the browser's)
      e.preventDefault();
      const nextFocus = links[i - 1] ?? links[0];
      close(t).then(() => nextFocus?.focus());
      return;
    }
    const go = { ArrowRight: links[(i + 1) % links.length], ArrowLeft: links[(i - 1 + links.length) % links.length], Home: links[0], End: links[links.length - 1] }[e.key];
    if (go) { e.preventDefault(); go.focus(); go.scrollIntoView?.({ block: "nearest", inline: "nearest" }); }
  };
  return (
    <nav className="otabs" id="open-tabs" aria-label="Open pages" data-count={tabs.length} data-max={MAX_TABS} data-overflow={over ? "" : undefined}>
      <div className={`otabs__strip${fade.l ? " fade-l" : ""}${fade.r ? " fade-r" : ""}`} ref={strip} onScroll={() => { edges(); if (menu) setMenu(null); }} onKeyDown={onKey}>
        <ul className="otabs__list" role="tablist" aria-label="Open pages">{/* POLISH-2 (F1): ARIA tabs that are links */}
          {tabs.map((t, i) => {
            const look = pageLook(t.page), on = t.key === current, pinned = i === 0, isDirty = on && dirty && !pinned;
            return (
              <li key={t.key} className={`otab${on ? " is-active" : ""}${pinned ? " is-pinned otab--home" : ""}${closing === t.key ? " is-closing" : ""}${isDirty ? " is-dirty" : ""}`} role="presentation" data-tab={t.key} data-page={t.page} data-dom={look.dom}
                draggable={!pinned || undefined}
                onDragStart={pinned ? undefined : (e) => { dragging.key = t.key; e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", t.title); } catch { /* some browsers */ } }}
                onDragOver={(e) => { if (dragging.key && dragging.key !== t.key) { e.preventDefault(); e.dataTransfer.dropEffect = "move"; } }}
                onDrop={(e) => { const k = dragging.key; dragging.key = null; if (!k || k === t.key) return; e.preventDefault(); move(k, Math.max(1, i)); }}
                onDragEnd={() => { dragging.key = null; }}>
                <Link className="otab__link" to={t.to} draggable={false} role="tab" aria-selected={on} aria-controls={on ? "main" : undefined} aria-current={on ? "page" : undefined} tabIndex={on || (!current && pinned) ? 0 : -1}
                  title={pinned ? "Home" : t.title}
                  aria-label={pinned ? "Home, pinned" : isDirty ? `${t.title}, unsaved changes` : t.title} aria-keyshortcuts={pinned ? undefined : "Delete Alt+ArrowLeft Alt+ArrowRight"}
                  onClick={(e) => { if (press.current.opened) { press.current.opened = false; e.preventDefault(); return; } if (e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); switchTo(t); }}
                  onMouseDown={(e) => { if (e.button === 1) e.preventDefault(); }}
                  onAuxClick={(e) => { if (e.button !== 1) return; e.preventDefault(); close(t); }}
                  onContextMenu={(e) => { e.preventDefault(); const kb = !e.clientX && !e.clientY; if (kb) openMenu(t, ...atTab(e.currentTarget)); else openMenu(t, e.clientX, e.clientY); }}
                  onPointerDown={(e) => {   // a long press on touch opens the tab's menu
                    if (e.pointerType !== "touch") return;
                    const p = press.current; window.clearTimeout(p.timer); p.x = e.clientX; p.y = e.clientY; p.opened = false;
                    p.timer = window.setTimeout(() => { p.opened = true; openMenu(t, p.x, p.y); }, 550);
                  }}
                  onPointerMove={(e) => { const p = press.current; if (p.timer && Math.hypot(e.clientX - p.x, e.clientY - p.y) > 10) { window.clearTimeout(p.timer); p.timer = 0; } }}
                  onPointerUp={() => { window.clearTimeout(press.current.timer); press.current.timer = 0; }}
                  onPointerCancel={() => { window.clearTimeout(press.current.timer); press.current.timer = 0; }}>
                  {pinned ? <span className="otab__icon otab__home" aria-hidden="true"><Icon d={HOUSE} /></span> : <><span className="otab__icon" aria-hidden="true"><Icon d={tabIcon(t.page)} /></span><span className="otab__title">{t.title}</span></>}
                </Link>
                {/* the close button: a mouse's (keyboard: Delete, or the tab's menu); an unsaved tab shows a dot here until hovered */}
                {!pinned && <button type="button" className="otab__x" tabIndex={-1} aria-hidden="true" aria-label={`Close ${t.title}`} onClick={() => close(t)}>{isDirty && <span className="otab__dirty" />}<Icon d={X} /></button>}
              </li>
            );
          })}
        </ul>
      </div>
      {over ? <TabOptions tabs={tabs} current={current} onSwitch={switchTo} onClose={close} onCloseAll={closeAll} hidden={away} /> : null}{/* POLISH-1 (D21): Home's tooltip, not a line of text */}
      {menu && <TabMenu menu={menu} tabs={tabs} onDone={doneMenu} onClose={close} onCloseOthers={closeOthers} onCloseAll={closeAll} onCloseRight={closeRight} />}
    </nav>
  );
}