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
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSession } from "../data/hooks.js";
import { pageUrl } from "../routes.js";
import { useMedia } from "./media.js";
import { pageLook } from "./pageLook.js";
import { useTabs, touchTab, closeTab, closeAllTabs, closeOtherTabs, rememberScroll, scrollOf, MAX_TABS } from "./openTabs.js";
import { motionMs } from "../ui/motion.js";

export const TABS_MEDIA = "(min-width: 900px)";
// a switch's scroll to put back and a close waiting for the next page: kept outside the component, since a page that draws its own
// shell frame mounts a new tab row
const pending = { now: null }, leaving = { now: null };
const Icon = ({ d, cls = "icon" }) => <svg className={cls} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const X = "M6 6l12 12M18 6 6 18";
const MORE = "M6 9l6 6 6-6";

function TabOptions({ tabs, current, onSwitch, onClose, onCloseAll }) {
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
        aria-controls={open ? "tab-options-pop" : undefined} onClick={() => setOpen((o) => !o)}><Icon d={MORE} /></button>
      {open && (
        <div className="otabs-pop" id="tab-options-pop" role="dialog" aria-labelledby="tab-options-title" ref={pop} onKeyDown={onKey}>
          <h2 className="otabs-pop__title" id="tab-options-title">{`Open tabs (${tabs.length})`}</h2>
          <ul className="otabs-pop__list">
            {tabs.map((t, i) => {
              const look = pageLook(t.page), on = t.page === current;
              return (
                <li key={t.page} className={`otabs-pop__row${on ? " is-active" : ""}`} data-dom={look.dom} data-row={t.page}>
                  <button type="button" className="otabs-pop__go" aria-current={on ? "page" : undefined} onClick={() => { setOpen(false); onSwitch(t); }}>
                    <span className="otab__icon" aria-hidden="true"><Icon d={look.icon} /></span>
                    <span className="otabs-pop__name">{t.title}</span>
                    {on && <span className="otabs-pop__now">Showing</span>}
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
function TabMenu({ menu, tabs, onDone, onClose, onCloseOthers, onCloseAll }) {
  const ref = useRef(null);
  const t = tabs.find((x) => x.page === menu.page);
  const pinned = tabs[0]?.page === menu.page;
  const back = () => document.querySelector(`#open-tabs .otab[data-tab="${CSS.escape(menu.page)}"] .otab__link`)?.focus();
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
      <button type="button" role="menuitem" className="otabs-menu__item" id="tab-menu-all" disabled={tabs.length < 2} onClick={act(onCloseAll)}>Close all tabs</button>
    </div>
  );
}

export default function OpenTabs({ page, title }) {
  const { userId, role } = useSession();
  const home = role?.landing ?? null;
  const location = useLocation();
  const navigate = useNavigate();
  const wide = useMedia(TABS_MEDIA);
  const tabs = useTabs(userId, home);
  const strip = useRef(null);
  const [closing, setClosing] = useState(null);
  const [fade, setFade] = useState({ l: false, r: false });
  // a tab links to the page's own address: an old route that leads to a page (attendance/mark-attendance.html opens the dashboard) is never kept
  const to = location.pathname === pageUrl(page) ? location.pathname + location.search : pageUrl(page);

  // every page shown gets (or refreshes) its tab; a page the person may not open never does (openTabs.js asks the guard)
  useEffect(() => {
    if (!userId || !home || !page) return;
    const l = leaving.now;
    if (l && l.next === page) { leaving.now = null; if (l.all) closeAllTabs(userId, home); else if (l.keep) closeOtherTabs(userId, home, l.keep); else closeTab(userId, home, l.page); }
    else if (l && l.page !== page) leaving.now = null;   // the guard kept the person, and they went elsewhere: nothing waits any more
    // booked a moment later, and only if the address is still the page's: a route that only sends the person on (the old Mark attendance
    // opens the dashboard) is drawn for one render and never gets a tab
    const id = window.setTimeout(() => { if (window.location.pathname === pageUrl(page)) touchTab(userId, home, { page, to, title }); }, 0);
    return () => window.clearTimeout(id);
  }, [userId, home, page, to, title]);
  // where the page is scrolled to, for a later switch back; a switch puts it back once the page is shown. The page in view is set at
  // commit (a layout effect), so the scroll to the top a new page makes is never booked to the page left.
  const shown = useRef(page);
  useLayoutEffect(() => { shown.current = page; }, [page]);
  useEffect(() => {
    // only while the address is still this page's: leaving it (the next page loading, the document shrinking) moves the scroll too
    const on = () => { if (window.location.pathname === `/pages/${shown.current}`) rememberScroll(shown.current, window.scrollY); };
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  useLayoutEffect(() => {
    const p = pending.now;
    if (!p || p.page !== page) return undefined;
    if (p.y === null || p.y === undefined || Date.now() - p.at > 3000) { pending.now = null; return undefined; }
    // the page may still be filling in (and its frame may mount again): try for a moment until it is tall enough; the request stays
    // until it has been carried out or the last try is over
    const timers = [0, 60, 160, 360, 700].map((ms, i, all) => window.setTimeout(() => {
      if (pending.now !== p) return;
      if (Math.abs(window.scrollY - p.y) > 2) window.scrollTo(0, p.y);
      if (Math.abs(window.scrollY - p.y) <= 2 || i === all.length - 1) pending.now = null;
    }, ms));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [page]);
  // the active tab in view, and the edge fades
  const edges = () => { const s = strip.current; if (!s) return; setFade({ l: s.scrollLeft > 2, r: s.scrollLeft + s.clientWidth < s.scrollWidth - 2 }); };
  // Round C: do the tabs overflow the row? Only then the Tab options chevron (it takes no width otherwise). Showing it narrows the row,
  // which can only keep the overflow, so the answer never flips back and forth.
  const [over, setOver] = useState(false);
  const measure = () => { const s = strip.current; if (!s) return; setOver(s.scrollWidth > s.clientWidth + 1); edges(); };
  useLayoutEffect(() => {
    const s = strip.current;
    const a = s?.querySelector(".otab.is-active");
    if (a) { const r = a.getBoundingClientRect(), b = s.getBoundingClientRect(); if (r.left < b.left) s.scrollLeft -= b.left - r.left + 8; else if (r.right > b.right) s.scrollLeft += r.right - b.right + 8; }
    measure();
  }, [page, tabs.length, wide, over]);   // eslint-disable-line react-hooks/exhaustive-deps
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
  // the chevron went while it had the focus (a tab closed from its list): the focus goes to the shown tab
  useEffect(() => { if (!over && document.activeElement === document.body) strip.current?.querySelector(".otab.is-active .otab__link")?.focus(); }, [over]);
  // Round C: the tab's own menu
  const [menu, setMenu] = useState(null);
  const doneMenu = useCallback(() => setMenu(null), []);
  const press = useRef({ timer: 0, x: 0, y: 0, opened: false });
  const openMenu = (t, x, y) => setMenu({ page: t.page, x, y });
  const atTab = (el) => { const r = el.getBoundingClientRect(); return [r.left, r.bottom + 4]; };

  if (!wide || !home || !tabs.length) return null;
  const current = tabs.some((t) => t.page === page) ? page : null;
  const switchTo = (t) => { if (t.page !== page) { rememberScroll(page, window.scrollY); pending.now = { page: t.page, y: scrollOf(t.page), at: Date.now() }; } navigate(t.to); };
  // closing the shown tab goes to its left neighbour first; the tab goes once that page is shown (if the unsaved-changes guard keeps the
  // person here, the tab stays)
  const doClose = (t) => {
    setClosing(null);
    if (t.page !== page) { closeTab(userId, home, t.page); return; }
    const at = tabs.findIndex((x) => x.page === t.page), left = tabs[at - 1];
    if (!left) return;
    leaving.now = { page: t.page, next: left.page };
    switchTo(left);
  };
  const close = (t) => {
    if (t.page === home) return;
    const ms = motionMs("--dur-fast");
    if (!ms) { doClose(t); return; }
    setClosing(t.page);
    window.setTimeout(() => doClose(t), Math.min(ms, 160));
  };
  // Close all: the Dashboard stays; from another page, the Dashboard is shown first, then the rest go (the guard may keep the person here)
  const closeAll = () => {
    if (page === home) { closeAllTabs(userId, home); return; }
    leaving.now = { all: true, page, next: home };
    switchTo(tabs[0]);
  };
  // Close other tabs: the Dashboard and this tab stay; when the page shown is one that goes, this tab is shown first (the guard may keep
  // the person where they are, and then nothing closes)
  const closeOthers = (t) => {
    if (page === t.page || page === home) { closeOtherTabs(userId, home, t.page); return; }
    leaving.now = { keep: t.page, page, next: t.page };
    switchTo(t);
  };
  const onKey = (e) => {
    const links = [...strip.current.querySelectorAll(".otab__link")], i = links.indexOf(document.activeElement);
    if (i < 0) return;
    if ((e.key === "F10" && e.shiftKey) || e.key === "ContextMenu") {   // the tab's menu by keyboard
      e.preventDefault();
      const t = tabs.find((x) => x.page === links[i].closest(".otab")?.dataset.tab);
      if (t) openMenu(t, ...atTab(links[i]));
      return;
    }
    const go = { ArrowRight: links[(i + 1) % links.length], ArrowLeft: links[(i - 1 + links.length) % links.length], Home: links[0], End: links[links.length - 1] }[e.key];
    if (go) { e.preventDefault(); go.focus(); go.scrollIntoView?.({ block: "nearest", inline: "nearest" }); }
  };
  return (
    <nav className="otabs" id="open-tabs" aria-label="Open pages" data-count={tabs.length} data-max={MAX_TABS} data-overflow={over ? "" : undefined}>
      <div className={`otabs__strip${fade.l ? " fade-l" : ""}${fade.r ? " fade-r" : ""}`} ref={strip} onScroll={() => { edges(); if (menu) setMenu(null); }} onKeyDown={onKey}>
        <ul className="otabs__list">
          {tabs.map((t, i) => {
            const look = pageLook(t.page), on = t.page === current, pinned = i === 0;
            return (
              <li key={t.page} className={`otab${on ? " is-active" : ""}${pinned ? " is-pinned" : ""}${closing === t.page ? " is-closing" : ""}`} data-tab={t.page} data-dom={look.dom}>
                <Link className="otab__link" to={t.to} draggable={false} aria-current={on ? "page" : undefined} title={t.title}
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
                  <span className="otab__icon" aria-hidden="true"><Icon d={look.icon} /></span>
                  <span className="otab__title">{t.title}</span>
                </Link>
                {!pinned && <button type="button" className="otab__x" aria-label={`Close ${t.title}`} onClick={() => close(t)}><Icon d={X} /></button>}
              </li>
            );
          })}
        </ul>
      </div>
      {over && <TabOptions tabs={tabs} current={current} onSwitch={switchTo} onClose={close} onCloseAll={closeAll} />}{/* Round C: only while the tabs overflow */}
      {menu && <TabMenu menu={menu} tabs={tabs} onDone={doneMenu} onClose={close} onCloseOthers={closeOthers} onCloseAll={closeAll} />}
    </nav>
  );
}