// POLISH-1 (D6): the desktop's slim rail (76 px, the default; design-ref/sidebar-*-rail.png). One icon per section, at most eight:
// RT3's groups gathered as RAIL says (Me with My team, People with Company, Reports with Masters and Setup). Pressing an icon (or
// resting the pointer on it for a moment) opens its flyout beside the rail: the section's pages under their group names, with counts,
// the page shown highlighted. Each group shows its first TOP pages and "Show all" for the rest. An Employee sees about twelve everyday
// pages (EVERYDAY per group) and every other page under one "More" icon. Pinned pages sit at the top as their own icons.
// Keys: Up / Down move between the icons, Right / Enter / Space open a flyout (focus on its first page), Up / Down move inside it,
// Esc or Left closes it and gives focus back to its icon; a press outside closes it. Items, labels, order inside a group and who sees
// them are the sidebar's own (navItemVisible); nothing is hidden that the person may open: every page is in a flyout, under Show all,
// under More, or in the search (Ctrl K and Jump to).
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
  { key: "admin", label: "Reports and setup", groups: ["Reports", "Masters", "Setup"] },
];
export const TOP = 4;
export const EVERYDAY = 2;   // six groups x 2 = the Employee's twelve everyday pages
const MORE_ICON = "M5 12h.01M12 12h.01M19 12h.01M4 4h16v16H4z";
const HOVER_OPEN_MS = 280, HOVER_CLOSE_MS = 320;

const Svg = ({ d }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

// the rail's sections for this person: [{ key, label, icon, parts: [{ group, items, more }] }]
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
      out.push({ key: d.key, label: d.label, icon: d.icon ?? iconOf(first.group), parts: parts.map((p) => ({ ...p, more: p.fixed ? 0 : Math.max(0, p.items.length - TOP) })) });
    }
  }
  if (overflow.length) out.push({ key: "more", label: "More", icon: MORE_ICON, parts: overflow.map((p) => ({ ...p, more: 0 })) });
  return out;
}

function Flyout({ sec, open, btn, activeHref, hrefOf, countOf, iconOfItem, onClose, onPointer }) {
  const box = useRef(null);
  const [all, setAll] = useState({});
  const [top, setTop] = useState(0);
  useLayoutEffect(() => {
    if (!open || !btn.current || !box.current) return;
    const r = btn.current.getBoundingClientRect(), h = box.current.offsetHeight;
    setTop(Math.max(8, Math.min(r.top - 6, window.innerHeight - h - 8)));
  }, [open, all, btn]);
  const onKey = (e) => {
    const items = [...box.current.querySelectorAll("a[href], button")].filter((x) => !x.closest("[hidden]"));
    const i = items.indexOf(document.activeElement);
    if (e.key === "Escape" || e.key === "ArrowLeft") { e.preventDefault(); e.stopPropagation(); onClose(true); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus(); }
    else if (e.key === "Home" || e.key === "End") { e.preventDefault(); (e.key === "Home" ? items[0] : items.at(-1))?.focus(); }
  };
  return (
    <div className="rail-fly" id={`rail-fly-${sec.key}`} ref={box} hidden={!open} role="group" aria-labelledby={`rail-fly-title-${sec.key}`}
      style={{ top: `${top}px` }} onKeyDown={onKey} onPointerEnter={() => onPointer(true)} onPointerLeave={() => onPointer(false)}>
      <p className="rail-fly__title" id={`rail-fly-title-${sec.key}`}>{sec.label}</p>
      {sec.parts.map((p) => {
        const showAll = Boolean(all[p.group]);
        const cut = p.more && !showAll ? p.items.length - p.more : p.items.length;
        return (
          <div className="rail-fly__group nav__section" data-group={p.group} key={p.group}>
            {(sec.parts.length > 1 || p.group !== sec.label) && <p className="rail-fly__head nav__group-title">{p.group}</p>}
            <div className="nav__items" role="group" aria-label={p.group}>
              {p.items.map((item, i) => {
                const href = hrefOf(item), active = href === activeHref, count = countOf(item);
                return (
                  <div className="nav__row" key={href} hidden={i >= cut || undefined}>
                    <Link className={`nav__item rail-fly__item${active ? " is-active" : ""}${count ? " has-count" : ""}`} to={pageUrl(href)} data-label={item.label}
                      aria-current={active ? "page" : undefined} aria-label={count ? `${item.label} ${count}` : undefined} data-count-waiting={item.countWaiting ? "" : undefined}
                      onClick={() => onClose(false)}>
                      <Svg d={iconOfItem(item)} /><span className="nav__label">{item.label}</span>{count && <span className="nav__count">{count}</span>}
                    </Link>
                  </div>
                );
              })}
            </div>
            {p.more > 0 && (
              <button type="button" className="rail-fly__all" aria-expanded={String(showAll)} onClick={() => setAll((a) => ({ ...a, [p.group]: !a[p.group] }))}>
                {showAll ? "Show fewer" : `Show all ${p.items.length}`}<span className="visually-hidden"> {p.group} pages</span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

function RailSection({ sec, open, setOpen, activeHref, hrefOf, countOf, iconOfItem }) {
  const btn = useRef(null), timer = useRef(0), byHover = useRef(false);
  const current = sec.parts.some((p) => p.items.some((i) => hrefOf(i) === activeHref));
  const count = sec.parts.reduce((n, p) => n + p.items.reduce((m, i) => m + (Number(countOf(i)) || 0), 0), 0);
  const show = (focusFirst) => {
    setOpen(sec.key);
    if (focusFirst) window.requestAnimationFrame(() => document.querySelector(`#rail-fly-${sec.key} a[href]:not([hidden] *)`)?.focus());
  };
  const close = (focusBack) => { setOpen(null); byHover.current = false; if (focusBack) btn.current?.focus(); };
  const hover = (inside) => {
    window.clearTimeout(timer.current);
    if (inside && !open) timer.current = window.setTimeout(() => { byHover.current = true; setOpen(sec.key); }, HOVER_OPEN_MS);
    else if (!inside && open && byHover.current) timer.current = window.setTimeout(() => { if (!document.querySelector(`#rail-fly-${sec.key}`)?.contains(document.activeElement)) close(false); }, HOVER_CLOSE_MS);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return (
    <li className={`rail__item${current ? " is-current" : ""}${open ? " is-open" : ""}`} data-rail={sec.key}>
      <button type="button" ref={btn} className="rail__btn" id={`rail-btn-${sec.key}`} aria-expanded={String(open)} aria-controls={`rail-fly-${sec.key}`}
        aria-label={count ? `${sec.label}, ${count} waiting` : sec.label} data-label={sec.label} aria-current={current ? "true" : undefined}
        onClick={() => (open ? close(false) : (byHover.current = false, show(false)))}
        onKeyDown={(e) => { if (e.key === "ArrowRight" || ((e.key === "Enter" || e.key === " ") && !open)) { e.preventDefault(); byHover.current = false; show(true); } }}
        onPointerEnter={(e) => e.pointerType === "mouse" && hover(true)} onPointerLeave={(e) => e.pointerType === "mouse" && hover(false)}>
        <Svg d={sec.icon} />{count > 0 && <span className="rail__dot" aria-hidden="true" />}
      </button>
      <Flyout sec={sec} open={open} btn={btn} activeHref={activeHref} hrefOf={hrefOf} countOf={countOf} iconOfItem={iconOfItem} onClose={close}
        onPointer={(inside) => { window.clearTimeout(timer.current); if (!inside && byHover.current) hover(false); }} />
    </li>
  );
}

export default function RailNav({ rail, pins, byHref, activeHref, hrefOf, countOf, iconOfItem, navRef }) {
  const [open, setOpen] = useState(null);
  const root = useRef(null);
  useEffect(() => { setOpen(null); }, [activeHref]);
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!root.current?.contains(e.target)) setOpen(null); };
    const esc = (e) => { if (e.key === "Escape" && !e.defaultPrevented) { const b = document.getElementById(`rail-btn-${open}`); setOpen(null); b?.focus(); } };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => { document.removeEventListener("pointerdown", away); document.removeEventListener("keydown", esc); };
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
          <RailSection key={sec.key} sec={sec} open={open === sec.key} setOpen={setOpen} activeHref={activeHref} hrefOf={hrefOf} countOf={countOf} iconOfItem={iconOfItem} />
        ))}
      </ul>
    </nav>
  );
}