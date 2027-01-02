// POLISH-1 (D6): the desktop's slim rail (76 px, the default; design-ref/sidebar-*-rail.png). One icon per section, at most eight:
// RT3's groups gathered as RAIL says (Me with My team, People with Company, Reports with Setup). Pressing an icon (or
// pointing at it: at once, ADMIN-HOME-FIX 5b) opens its flyout beside the rail: every page of the section under its group names, with
// counts, the page shown highlighted; a long list scrolls inside the panel under its fixed title, with a fade while more is below. An
// Employee sees about twelve everyday pages (EVERYDAY per group) and every other page under one "More" icon. Pinned pages sit at the top
// as their own icons. Closing waits a moment (HOVER_CLOSE_MS), and a bridge between the icon and the panel keeps it open on the way over.
// Keys: Up / Down move between the icons, Right / Enter / Space open a flyout (focus on its first page), Up / Down move inside it,
// Esc or Left closes it and gives focus back to its icon; a press outside closes it. Items, labels, order inside a group and who sees
// them are the sidebar's own (navItemVisible); nothing is hidden that the person may open: every page is in a flyout, under More, or
// in the search (Ctrl K and Jump to).
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { pageUrl } from "../routes.js";
import { ICONS } from "../../../assets/js/ui/icons.js";

export const RAIL = [
  { key: "home", label: "Home", groups: ["Home"] },
  { key: "me", label: "Me and my team", groups: ["Me", "My team"] },
  { key: "people", label: "People and company", groups: ["People", "Company"], icon: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-1a6 6 0 0 1 12 0v1M16 3.5a4 4 0 0 1 0 7.5M22 21v-1a6 6 0 0 0-4-5.6" },
  { key: "time", label: "Time", groups: ["Time"] },
  { key: "pay", label: "Pay", groups: ["Pay"] },
  { key: "assets", label: "Assets and IT", groups: ["Assets and IT"] },
  { key: "help", label: "Help", groups: ["Help"] },
  { key: "admin", label: "Reports and setup", groups: ["Reports", "Setup"] },
];
export const EVERYDAY = 2;   // six groups x 2 = the Employee's twelve everyday pages
const MORE_ICON = "M5 12h.01M12 12h.01M19 12h.01M4 4h16v16H4z";
const HOVER_CLOSE_MS = 150;   // ADMIN-HOME-FIX 5b: opening is at once (was 280 ms); closing waits 150 ms (was 320)
const REST_MS = 100;          // CI-FIX: an icon crossed on the way to the panel opens once the pointer has rested this long on it

const Svg = ({ d }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

// the rail's sections for this person: [{ key, label, icon, parts: [{ group, items, more, one, lone }] }]
// POLISH-2 F (sidebar consistency): one = the person reaches exactly one page of that section: one link under the section's name, no heading;
// lone = one link in this panel, no heading either (More's last page of a longer section keeps its own name)
// NAV-FIX 1: an item with ownName (Masters) keeps its name and its section's heading even when it is the section's only page
export function railSections(sections, roleKey, iconOf) {
  const byName = new Map(sections.map((s) => [s.group.group, s]));
  const placed = new Set(RAIL.flatMap((r) => r.groups));
  const defs = [...RAIL, ...sections.filter((s) => !placed.has(s.group.group)).map((s) => ({ key: s.group.group.toLowerCase().replace(/\W+/g, "-"), label: s.group.group, groups: [s.group.group] }))];
  const out = [], overflow = [];
  for (const d of defs) {
    const parts = d.groups.map((g) => byName.get(g)).filter(Boolean).map((s) => ({ group: s.group.group, fixed: Boolean(s.group.fixed), items: s.items }));
    if (!parts.length) continue;
    const first = byName.get(d.groups.find((g) => byName.has(g)));
    if (roleKey === "emp") {
      const kept = parts.map((p) => (p.fixed ? p : { ...p, items: p.items.slice(0, EVERYDAY) }));
      parts.forEach((p) => { if (!p.fixed && p.items.length > EVERYDAY) overflow.push({ group: p.group, items: p.items.slice(EVERYDAY) }); });
      out.push({ key: d.key, label: d.label, icon: d.icon ?? iconOf(first.group), parts: kept.map((p) => ({ ...p, more: 0 })) });
    } else {
      out.push({ key: d.key, label: d.label, icon: d.icon ?? iconOf(first.group), parts: parts.map((p) => ({ ...p, more: 0 })) });   // ADMIN-HOME-FIX 5b: every page shown (no Show all)
    }
  }
  if (overflow.length) out.push({ key: "more", label: "More", icon: MORE_ICON, parts: overflow.map((p) => ({ ...p, more: 0 })) });
  out.forEach((s) => s.parts.forEach((p) => { p.lone = p.items.length === 1 && !p.items[0].ownName; p.one = p.lone && byName.get(p.group).items.length === 1; }));
  return out;
}

function Flyout({ sec, open, swap, btn, activeHref, hrefOf, countOf, iconOfItem, onClose, onPointer }) {
  const box = useRef(null), list = useRef(null);
  const [place, setPlace] = useState({ top: 0, bridge: 0, btnTop: 0, btnH: 0 });
  const [below, setBelow] = useState(false);   // more pages below the scroll area's edge: the fade shows
  const edge = () => { const l = list.current; setBelow(Boolean(l && l.scrollHeight - l.scrollTop - l.clientHeight > 2)); };
  useLayoutEffect(() => {
    if (!open || !btn.current || !box.current) return;
    const r = btn.current.getBoundingClientRect(), h = box.current.offsetHeight, left = box.current.getBoundingClientRect().left;
    const top = Math.max(8, Math.min(r.top - 6, window.innerHeight - h - 8));
    setPlace({ top, bridge: Math.max(0, Math.round(left - r.right)), btnTop: Math.round(r.top - top), btnH: Math.round(r.height) });
    edge();
  }, [open, btn]);
  const onKey = (e) => {
    const items = [...box.current.querySelectorAll("a[href], button")].filter((x) => !x.closest("[hidden]"));
    const i = items.indexOf(document.activeElement);
    if (e.key === "Escape" || e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); onClose(true); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus(); }
    else if (e.key === "Home" || e.key === "End") { e.preventDefault(); (e.key === "Home" ? items[0] : items.at(-1))?.focus(); }
  };
  return (
    <div className={`rail-fly${swap ? " rail-fly--swap" : ""}`} id={`rail-fly-${sec.key}`} ref={box} hidden={!open} role="group" aria-labelledby={`rail-fly-title-${sec.key}`}
      style={{ top: `${place.top}px`, "--fly-bridge": `${place.bridge}px`, "--fly-btn-top": `${place.btnTop}px`, "--fly-btn-h": `${place.btnH}px` }}
      onKeyDown={onKey} onPointerEnter={() => onPointer(true)} onPointerLeave={() => onPointer(false)}>
      <span className="rail-fly__bridge" aria-hidden="true" />{/* ADMIN-HOME-FIX 5b: the gap between the icon and the panel counts as the panel */}
      <p className="rail-fly__title" id={`rail-fly-title-${sec.key}`}>{sec.label}</p>
      <div className="rail-fly__scroll" ref={list} onScroll={edge} data-below={below ? "" : undefined}>
      {sec.parts.map((p) => {
        return (
          <div className="rail-fly__group nav__section" data-group={p.group} key={p.group}>
            {!p.lone && (sec.parts.length > 1 || p.group !== sec.label) && <p className="rail-fly__head nav__group-title">{p.group}</p>}
            <div className="nav__items" role={p.lone ? undefined : "group"} aria-label={p.lone ? undefined : p.group}>
              {p.items.map((item, i) => {
                const href = hrefOf(item), active = href === activeHref, count = countOf(item), label = p.one ? p.group : item.label;
                return (
                  <div className="nav__row" key={href}>
                    <Link className={`nav__item rail-fly__item${active ? " is-active" : ""}${count ? " has-count" : ""}`} to={pageUrl(href)} data-label={label}
                      aria-current={active ? "page" : undefined} aria-label={count ? `${label} ${count}` : undefined} data-count-waiting={item.countWaiting ? "" : undefined}
                      onClick={() => onClose(false)}>
                      <Svg d={iconOfItem(item)} /><span className="nav__label">{label}</span>{count && <span className="nav__count">{count}</span>}
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      </div>
    </div>
  );
}

function RailSection({ sec, open, swap, setOpen, openKey, intent, inTri, heading, activeHref, hrefOf, countOf, iconOfItem }) {
  const btn = useRef(null), timer = useRef(0), byHover = useRef(false), hovering = useRef(false);
  const current = sec.parts.some((p) => p.items.some((i) => hrefOf(i) === activeHref));
  const count = sec.parts.reduce((n, p) => n + p.items.reduce((m, i) => m + (Number(countOf(i)) || 0), 0), 0);
  const show = (focusFirst) => {
    setOpen(sec.key);
    if (focusFirst) window.requestAnimationFrame(() => document.querySelector(`#rail-fly-${sec.key} a[href]:not([hidden] *)`)?.focus());
  };
  // closed by a key (Esc, Left): the icon's label chip stays quiet until the pointer leaves or the focus moves (the popup was dismissed)
  // CI-FIX: only ever this section's own panel (the close timer of the icon just left used to close the panel that had replaced it)
  const close = (focusBack) => { if (openKey() === sec.key) setOpen(null); byHover.current = false; if (focusBack) { if (btn.current) btn.current.dataset.quiet = ""; btn.current?.focus(); } };
  // ADMIN-HOME-FIX 5b: open at once; from another open panel it swaps without a fade, except while the pointer is on its way to that
  // panel (moving toward it, inside the "safe triangle" from where it left its icon to the panel's left edge): then this icon waits, and
  // opens as soon as the pointer rests or turns away (CI-FIX). Closing waits HOVER_CLOSE_MS, and longer while the pointer is heading there.
  const hover = (inside) => {
    window.clearTimeout(timer.current);
    hovering.current = inside;
    if (inside && !open) {
      const go = () => { byHover.current = true; setOpen(sec.key); };
      if (openKey() && openKey() !== sec.key && heading()) {
        let seen = intent.current.moves;
        const again = () => {
          if (!hovering.current) return;
          if (intent.current.moves === seen || !heading()) { go(); return; }   // at rest, or turned away
          seen = intent.current.moves; timer.current = window.setTimeout(again, REST_MS);
        };
        timer.current = window.setTimeout(again, REST_MS);
      } else go();
    } else if (!inside && open && byHover.current) {
      let waits = 20;   // at most about 1.2 s of grace while the pointer is in the triangle
      const tryClose = () => {
        if (openKey() !== sec.key) return;   // another panel has taken its place
        if (document.querySelector(`#rail-fly-${sec.key}`)?.contains(document.activeElement)) return;
        if (inTri() && waits-- > 0) { timer.current = window.setTimeout(tryClose, 60); return; }
        close(false);
      };
      timer.current = window.setTimeout(tryClose, HOVER_CLOSE_MS);
    }
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <li className={`rail__item${current ? " is-current" : ""}${open ? " is-open" : ""}`} data-rail={sec.key}>
      <button type="button" ref={btn} className="rail__btn" id={`rail-btn-${sec.key}`} aria-expanded={String(open)} aria-controls={`rail-fly-${sec.key}`}
        aria-label={count ? `${sec.label}, ${count} waiting` : sec.label} data-label={sec.label} aria-current={current ? "true" : undefined}
        onClick={() => { if (open && byHover.current) { window.clearTimeout(timer.current); byHover.current = false; } else if (open) close(false); else { byHover.current = false; show(false); } }}/* POLISH-2 F: a click on a panel that pointing opened keeps it (it is now opened by a click); a click on one a click opened closes it */
        onKeyDown={(e) => { if (e.key === "ArrowRight" || ((e.key === "Enter" || e.key === " ") && !open)) { e.preventDefault(); byHover.current = false; show(true); } }}
        onPointerEnter={(e) => { if (e.pointerType === "mouse") { intent.current.last = { x: e.clientX, y: e.clientY }; hover(true); } }}
        onBlur={() => { if (btn.current) delete btn.current.dataset.quiet; }}
        onPointerLeave={(e) => { if (btn.current) delete btn.current.dataset.quiet; if (e.pointerType === "mouse") { if (open) intent.current.exit = intent.current.last ?? { x: e.clientX, y: e.clientY };   /* the last place on the icon (the leave event already has the new one) */ intent.current.last = { x: e.clientX, y: e.clientY }; hover(false); } }}>
        <Svg d={sec.icon} />{count > 0 && <span className="rail__dot" aria-hidden="true" />}
      </button>
      <Flyout sec={sec} open={open} swap={swap} btn={btn} activeHref={activeHref} hrefOf={hrefOf} countOf={countOf} iconOfItem={iconOfItem} onClose={close}
        onPointer={(inside) => { window.clearTimeout(timer.current); if (!inside && byHover.current) hover(false); }} />
    </li>
  );
}

export default function RailNav({ rail, pins, byHref, activeHref, hrefOf, countOf, iconOfItem, navRef }) {
  const [open, setOpenRaw] = useState(null);
  const root = useRef(null), was = useRef(null), swapped = useRef(false);
  const setOpen = (k) => { swapped.current = Boolean(was.current && k && was.current !== k); was.current = k; intent.current.exit = null; setOpenRaw(k); };   // one panel to another: no fade
  // the pointer's way to the open panel: the triangle from where it left its icon to the panel's left edge (a little taller than the panel)
  const intent = useRef({ exit: null, last: null, moves: 0 });
  const inTri = () => {
    const { exit: a, last: p } = intent.current, k = was.current;
    const f = k && document.getElementById(`rail-fly-${k}`);
    if (!a || !p || !f || f.hidden) return false;
    const r = f.getBoundingClientRect(), b = { x: r.left + 2, y: r.top - 12 }, c = { x: r.left + 2, y: r.bottom + 12 };
    const side = (p1, p2, p3) => (p1.x - p3.x) * (p2.y - p3.y) - (p2.x - p3.x) * (p1.y - p3.y);
    const d1 = side(p, a, b), d2 = side(p, b, c), d3 = side(p, c, a);
    return !((d1 < 0 || d2 < 0 || d3 < 0) && (d1 > 0 || d2 > 0 || d3 > 0));
  };
  // CI-FIX: on the way to the panel = inside the triangle AND moving toward it (straight up or down to another icon is not)
  const heading = () => {
    const { exit: a, last: p } = intent.current;
    if (!a || !p) return false;
    const dx = p.x - a.x, dy = Math.abs(p.y - a.y);
    return dx >= 3 && dx >= dy * 0.1 && inTri();
  };
  useEffect(() => { setOpen(null); }, [activeHref]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!root.current?.contains(e.target)) setOpen(null); };
    const esc = (e) => { if (e.key === "Escape" && !e.defaultPrevented) { const b = document.getElementById(`rail-btn-${open}`); setOpen(null); if (b) b.dataset.quiet = ""; b?.focus(); } };   // eslint-disable-line react-hooks/exhaustive-deps
    const move = (e) => { if (e.pointerType === "mouse") { intent.current.last = { x: e.clientX, y: e.clientY }; intent.current.moves++; } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    document.addEventListener("pointermove", move, { passive: true });
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); document.removeEventListener("pointermove", move); };
  }, [open]);
  const onKey = (e) => {
    if (e.target.closest(".rail-fly") || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return;
    const stops = [...root.current.querySelectorAll(".rail__btn, .rail__pin")];
    const i = stops.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    stops[(i + (e.key === "ArrowDown" ? 1 : -1) + stops.length) % stops.length]?.focus();
  };
  return (
    <nav className="sidebar__nav rail" id="sidebar__nav" aria-label="Main navigation" ref={(el) => { root.current = el; if (navRef) navRef.current = el; }} onKeyDown={onKey}>
      {pins.length > 0 && (
        <ul className="rail__list rail__list--pins" aria-label="Pinned">
          {pins.map((h) => {
            const item = byHref.get(h), count = countOf(item);
            return (
              <li className="rail__item" key={h}>
                <Link className={`rail__pin nav__pin${h === activeHref ? " is-active" : ""}`} to={pageUrl(h)} data-label={item.label} data-pin={h}
                  aria-label={count ? `${item.label} ${count}` : item.label} aria-current={h === activeHref ? "page" : undefined}><Svg d={iconOfItem(item)} />{count && <span className="rail__dot" aria-hidden="true" />}</Link>
              </li>
            );
          })}
        </ul>
      )}
      <ul className="rail__list" aria-label="Sections">
        {rail.map((sec) => (
          <RailSection key={sec.key} sec={sec} open={open === sec.key} swap={open === sec.key && swapped.current} setOpen={setOpen} openKey={() => was.current} intent={intent} inTri={inTri} heading={heading} activeHref={activeHref} hrefOf={hrefOf} countOf={countOf} iconOfItem={iconOfItem} />
        ))}
      </ul>
    </nav>
  );
}