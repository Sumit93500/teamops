// The sidebar: Round B's head (the OfficeOS mark and name, a link to the Dashboard, the role chip, the collapse button), the menu
// search, the sections from config/nav.js (only the items this person may see; a one-page section is a plain link), and ONE user card at
// the foot (avatar, name, email, sign-out icon; the avatar alone in the rail, with the same menu), then the copyright line. Above 820px a section's button opens a flyout beside it,
// on hover (with delays), click, tap or the keyboard; at 820px and below the sections expand in place, one at a time, and
// the drawer opens on the section of the page you're on. Links go through the router.
// S1: above 820px the sidebar collapses (the rail, as above) or expands (every item with its label under its group's
// heading, no flyouts): the toggle under the mark (shell/navWide.js keeps the choice; design/sidebar.css).
// SD1: the groups are by area (shell/appNav.js SD1_GROUPS). In the expanded sidebar each group's heading folds it, kept per person
// (shell/navFolds.js); the group of the page you're on is always open. A menu search above the groups ("Find a page", "/" or Ctrl+/)
// lists the pages you may open that match; arrows move, Enter opens, Esc clears. In the rail the shortcut goes to the top bar's search.
import { COPYRIGHT } from "../data/legal.js";   // PL1
import "../design/pl1.css";   // PL1: the copyright line
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { APP_NAV as NAV, APP_OTHER_PAGES, openable } from "./appNav.js";
import { can } from "../../../assets/js/core/rbac.js";
import { ICONS, SECTION_ICONS } from "../../../assets/js/ui/icons.js";
import { managesAnyone, pendingFor } from "../../../assets/js/data/expenses-store.js";
import { isManager as hasReports } from "../../../assets/js/data/reporting.js";
import { waitingCount } from "../data/waiting.js";
import { useData, useSession, signOutNow } from "../data/hooks.js";
import { pageUrl, MASTER_DATA } from "../routes.js";
import { useMedia, RAIL, inRail as railWidth, initialsFrom } from "./media.js";
import { useNavWide, setWide } from "./navWide.js";
import { useFolded, setFolded, rememberedOpen, rememberOpen } from "./navFolds.js";   // RT3: rememberedOpen
import { PRODUCT } from "../data/company.js";
import { OfficeMark } from "./Brand.jsx";   // Round B: the product's mark in the head
import { avatarClass } from "../../../assets/js/ui/leave-view.js";   // Round B: the user card's initials on the person's colour
import "../design/navfind.css";   // SD1
import { motionMs } from "../ui/motion.js";   // SD2
import { recentPages } from "./backNav.js";   // RT2: the last 5 pages visited, first
import { savedPins, togglePin, usePinsVersion } from "./navPins.js";   // RT2: the Pinned list
import { defaultPins } from "../ui/dashConfig.js";
import { GROUP_DOM } from "./pageLook.js";

const OPEN_MS = 120, CLOSE_MS = 250, EDGE = 8;
// CI1: where the sidebar was scrolled to (kept here, so even a sidebar drawn again starts there), and the one reveal rule: the current page's item is
// scrolled into view ONLY when it is out of view (never when it is already seen), by a plain jump, so rapid clicks can't queue animations.
export const NAV_SCROLL = { top: 0 };
export function revealActive(scroller) {
  const item = scroller && [...scroller.querySelectorAll(".nav__item.is-active")].find((a) => a.getClientRects().length > 0);
  if (!item) return;
  const r = item.getBoundingClientRect(), b = scroller.getBoundingClientRect();
  if (r.top < b.top) scroller.scrollTop -= b.top - r.top + EDGE;
  else if (r.bottom > b.bottom) scroller.scrollTop += r.bottom - b.bottom + EDGE;
}
// The flyouts work only in the collapsed rail (S1: expanded lists every item in place).
const inRail = () => railWidth() && !document.documentElement.hasAttribute("data-nav-wide");
const CHEVRON_LEFT = "M15 18l-6-6 6-6", CHEVRON_RIGHT = "M9 18l6-6-6-6", CHEVRON_DOWN = "M6 9l6 6 6-6";
const FIND = "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-3.5-3.5";
const STAR = "M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.8l-5.25 2.8 1-5.8L3.5 9.7l5.9-.9z";
export const SIGN_OUT_ICON = "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9";

// ui/sidebar.js navItemHref / navItemVisible, for the signed-in person.
export const navItemHref = (item, role) => (item.href === "@landing" ? role?.landing ?? "auth/login.html" : item.href);
function isManagerNow(userId, roleKey) {
  return managesAnyone(userId) || pendingFor(userId, roleKey).length > 0;   // IT2: the old asset-request chain is retired: it no longer makes anyone a manager here
}
export function navItemVisible(item, userId, roleKey) {
  return (item.permission ? can(item.permission) : false) || (item.anyOf ?? []).some((p) => can(p)) || (item.alsoForManagers && isManagerNow(userId, roleKey)) || (item.alsoForReports && hasReports(userId)) || Boolean(item.alsoIf?.(userId));   // TE1: alsoIf, Petty cash for a fund's custodian
}
// SD1: the pages the menu search may offer: every sidebar item the person sees, then the pages found by search only, each once.
export function findablePages(userId, role) {
  const fromNav = NAV.flatMap((g) => g.items.filter((i) => !i.masterList && navItemVisible(i, userId, role?.key)).map((i) => ({ label: i.findAs ?? i.label, group: g.group, href: navItemHref(i, role) })));   // RT3: pages only; findAs: the hub is found as Master data
  const seen = new Set(fromNav.map((p) => p.href));
  const others = APP_OTHER_PAGES.filter((p) => !p.needs && !seen.has(p.href) && openable(p.href)).map((p) => ({ label: p.label, group: p.group, href: p.href }));
  return [...fromNav, ...others];
}

const Icon = ({ d, solid }) => (
  <svg className={`icon${solid ? " icon--solid" : ""}`} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>
);

function MenuSearch({ userId, role, inputRef }) {
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [focused, setFocused] = useState(false);
  const [closed, setClosed] = useState(false);   // RT2: Esc closed the list; typing or a new focus opens it again
  const pages = useData(() => findablePages(userId, role), [userId, role?.key]);
  const query = q.trim().toLowerCase();
  // RT2: the recent pages first (only pages this person may open: they come from findablePages); with nothing typed, only them
  const recent = focused ? recentPages().map((h) => pages.find((p) => p.href === h)).filter(Boolean).slice(0, 5) : [];
  const rank = (list) => [...list.filter((p) => recent.includes(p)), ...list.filter((p) => !recent.includes(p))];
  const hits = query ? rank(pages.filter((p) => p.label.toLowerCase().includes(query) || p.group.toLowerCase().includes(query))).slice(0, 8) : recent;
  const listing = !closed && (Boolean(query) || recent.length > 0);
  const go = (p) => { setQ(""); setClosed(true); navigate(pageUrl(p.href)); };
  const onKeyDown = (e) => {
    if (e.key === "Escape") { if (q || !closed) { e.preventDefault(); e.stopPropagation(); setQ(""); setClosed(true); } else inputRef.current?.blur(); }
    else if ((e.key === "ArrowDown" || e.key === "ArrowUp") && hits.length) { e.preventDefault(); setActive((i) => (i + (e.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length); }
    else if (e.key === "Enter" && hits[active]) { e.preventDefault(); go(hits[active]); }
  };
  return (
    <div className="nav__find" role="search">
      <label className="nav__find-box">
        <Icon d={FIND} />
        <input ref={inputRef} type="search" id="menu-search" placeholder="Find a page" aria-label="Find a page in the menu" value={q} autoComplete="off"
          role="combobox" aria-expanded={String(listing)} aria-controls="menu-search-results" aria-autocomplete="list"
          aria-activedescendant={hits[active] ? `menu-hit-${active}` : undefined}
          onChange={(e) => { setQ(e.target.value); setActive(0); setClosed(false); }} onKeyDown={onKeyDown}
          onFocus={() => { setFocused(true); setActive(0); setClosed(false); }} onBlur={() => window.setTimeout(() => setFocused(false), 150)} />
        <kbd className="nav__find-key" aria-hidden="true">/</kbd>
      </label>
      {listing && (
        <ul className="nav__find-list" id="menu-search-results" role="listbox" aria-label={query ? "Pages found" : "Recent pages"}>
          {hits.map((p, i) => (
            <li key={p.href} id={`menu-hit-${i}`} role="option" aria-selected={String(i === active)} className={i === active ? "is-active" : undefined}>
              <Link to={pageUrl(p.href)} tabIndex={-1} onClick={() => { setQ(""); setClosed(true); }}><span>{p.label}</span><small>{recent.includes(p) ? "Recent" : p.group}</small></Link>
            </li>
          ))}
          {query && !hits.length && <li className="nav__find-none" role="option" aria-disabled="true" aria-selected="false">No page called that</li>}
        </ul>
      )}
    </div>
  );
}

// Round B (RT4c): ONE user card at the foot: the initials on the person's colour, the name, the work email (cut short with an ellipsis; the
// whole of it on hover, and on a tap or Enter) and a sign-out icon button. In the rail only the avatar shows; pressing it (or the avatar in
// the card) opens the same small menu: who is signed in, My account, Sign out. Esc closes it and gives focus back.
function UserCard({ user, userId, role, onSignOut }) {
  const [menu, setMenu] = useState(false);
  const [full, setFull] = useState(false);
  const faceRef = useRef(null), menuRef = useRef(null);
  useEffect(() => {
    if (!menu) return undefined;
    menuRef.current?.querySelector("a, button")?.focus();
    const away = (e) => { if (!menuRef.current?.contains(e.target) && !faceRef.current?.contains(e.target)) setMenu(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [menu]);
  const onMenuKey = (e) => {
    const items = [...menuRef.current.querySelectorAll('[role="menuitem"]')], i = items.indexOf(document.activeElement);
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setMenu(false); faceRef.current?.focus(); }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus(); }
  };
  const email = user.email ?? "";
  return (
    <div className="sidebar__user" id="sidebar-user">
      <button type="button" className={`${avatarClass(userId)} sidebar__user-face`} ref={faceRef} aria-haspopup="menu" aria-expanded={String(menu)}
        aria-controls={menu ? "sidebar-user-menu" : undefined} aria-label={`${user.name}: account menu`} data-label={user.name} onClick={() => setMenu((m) => !m)}>
        {initialsFrom(user.name)}
      </button>
      <span className="sidebar__user-text">
        <strong className="sidebar__user-name">{user.name}</strong>
        <span className={`sidebar__user-email${full ? " is-full" : ""}`} id="sidebar-user-email" title={email} tabIndex={0} role="button" aria-expanded={String(full)}
          aria-label={`Work email: ${email}`} onClick={() => setFull((f) => !f)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setFull((f) => !f); } }}>{email}</span>
      </span>
      <button type="button" className="sidebar__user-out" id="sidebar-signout" aria-label="Sign out" title="Sign out" onClick={onSignOut}><Icon d={SIGN_OUT_ICON} /></button>
      {menu && (
        <div className="sidebar__user-menu" id="sidebar-user-menu" role="menu" aria-label={user.name} ref={menuRef} onKeyDown={onMenuKey}>
          <div className="sidebar__user-who" role="none">
            <strong>{user.name}</strong>
            <span title={email}>{email}</span>
            {role && <span className="sidebar__role sidebar__role--menu">{role.label}</span>}
          </div>
          <Link role="menuitem" className="sidebar__user-item" to={pageUrl("account/my-profile.html")} onClick={() => setMenu(false)}>My account</Link>
          <button type="button" role="menuitem" className="sidebar__user-item sidebar__user-item--out" id="sidebar-user-signout" onClick={() => { setMenu(false); onSignOut(); }}><Icon d={SIGN_OUT_ICON} />Sign out</button>
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ page, drawerOpen, closeDrawer }) {
  const { user, role, userId } = useSession();
  const navigate = useNavigate();
  const rail = useMedia(RAIL);
  const wide = useNavWide();
  const folded = useFolded(userId);
  // RT3: a master list opened from the sidebar (?list=) is the item highlighted, not the hub
  const { search } = useLocation(), listParam = page === MASTER_DATA ? new URLSearchParams(search).get("list") : null;
  // SD2: the sliding marker and the group that has just opened
  const placeMarker = () => {
    const m = markerRef.current, nav = navRef.current;
    if (!m || !nav) return;
    const item = [...nav.querySelectorAll(".nav__item.is-active")].find((a) => a.getClientRects().length > 0 && a.offsetParent !== null);
    const base = m.offsetParent;
    if (!item || !base) { m.classList.remove("is-on"); return; }
    const r = item.getBoundingClientRect(), b = base.getBoundingClientRect();
    m.style.height = `${Math.round(r.height)}px`;
    m.style.transform = `translate(${Math.round(r.left - b.left + base.scrollLeft)}px, ${Math.round(r.top - b.top + base.scrollTop)}px)`;
    m.classList.add("is-on");
  };
  useLayoutEffect(() => { placeMarker(); });   // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => {   // CI1: restore the scroll, and keep remembering it
    const side = sidebarRef.current;
    if (!side) return undefined;
    side.scrollTop = NAV_SCROLL.top;
    const on = () => { NAV_SCROLL.top = side.scrollTop; };
    side.addEventListener("scroll", on, { passive: true });
    return () => side.removeEventListener("scroll", on);
  }, []);
  useLayoutEffect(() => { revealActive(sidebarRef.current); }, [page, folded, wide]);   // CI1: only when out of view
  useEffect(() => {
    const nav = navRef.current, on = () => placeMarker();
    nav?.addEventListener("scroll", on, { passive: true }); window.addEventListener("resize", on);
    return () => { nav?.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const markerRef = useRef(null);
  const [opening, setOpening] = useState(null);
  const unfold = (name, fold) => {
    setAcc(fold ? null : name);
    rememberOpen(userId, fold ? null : name);   // RT3: per person
    const ms = fold ? 0 : motionMs("--dur") + motionMs("--dur-fast") + (motionMs("--dur") ? 200 : 0);   // RT2: + the rows' 200 ms stagger
    if (!ms) return;
    setOpening(name);
    window.setTimeout(() => setOpening((o) => (o === name ? null : o)), ms);
  };
  const findRef = useRef(null);
  const sections = useData(() => NAV.map((group, index) => {
    const items = group.items.filter((item) => navItemVisible(item, userId, role?.key));
    return { group, index, items };
  }).filter((s) => s.items.length), [userId, role?.key]);
  const waiting = useData(() => waitingCount(userId, role?.key), [userId, role?.key]);

  const listHref = listParam && sections.some((s) => s.items.some((i) => i.href === `${MASTER_DATA}?list=${listParam}`)) ? `${MASTER_DATA}?list=${listParam}` : null;
  const activeHref = listHref ?? page;
  const currentIndex = sections.find((s) => s.items.some((item) => navItemHref(item, role) === activeHref))?.index ?? null;
  // RT2: one group open at a time in the expanded sidebar; the group holding the current page opens by itself
  // RT3: Home is always open (not collapsible); on a Home page, or one in no group, the group the person last opened by hand opens
  const currentGroup = sections.find((s) => s.index === currentIndex)?.group.group ?? null;
  const fixedGroup = (name) => NAV.find((g) => g.group === name)?.fixed === true;
  const pickOpen = () => (currentGroup && !fixedGroup(currentGroup) ? currentGroup : (() => { const r = rememberedOpen(userId); return r && sections.some((s) => s.group.group === r && !s.group.fixed) ? r : null; })());
  const [acc, setAcc] = useState(pickOpen);
  useEffect(() => { setAcc(pickOpen()); }, [currentGroup, page, userId]);   // eslint-disable-line react-hooks/exhaustive-deps
  // RT2: Pinned: what the person pinned, else their role's first 4 Do next pages that are in their sidebar
  const pinsV = usePinsVersion();
  const byHref = new Map(sections.flatMap((s) => s.items.map((i) => [navItemHref(i, role), i])));
  const saved = savedPins(userId);
  const pins = (saved ?? defaultPins(role?.key, hasReports(userId)).filter((h) => byHref.has(h)).slice(0, 4)).filter((h) => byHref.has(h));
  void pinsV;
  const pinStar = (href, label) => (
    <button type="button" className={`nav__star${pins.includes(href) ? " is-on" : ""}`} aria-pressed={String(pins.includes(href))}
      aria-label={`${pins.includes(href) ? "Unpin" : "Pin"} ${label}`} title={pins.includes(href) ? "Unpin" : "Pin to the top"}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); togglePin(userId, href, pins); }}><Icon d={STAR} /></button>
  );
  const [open, setOpen] = useState(null);
  const navRef = useRef(null), sidebarRef = useRef(null);
  const timers = useRef({ open: 0, close: 0 }), focusFirst = useRef(false), pointer = useRef({});
  const listsInPlace = rail && wide;   // the expanded sidebar: every group in place, folding by its heading

  // fit(): the rail starts with none open; the drawer opens on the current page's section (not a one-page one).
  useEffect(() => {
    const current = sections.find((s) => s.index === currentIndex);
    setOpen(!rail && current && current.items.length > 1 ? currentIndex : null);
  }, [rail, wide, currentIndex]);   // eslint-disable-line react-hooks/exhaustive-deps

  // SD1: "/" (outside a field) and Ctrl+/ go to the menu search; in the collapsed rail, to the top bar's search instead.
  useEffect(() => {
    const onKey = (e) => {
      const slash = e.key === "/" && !e.altKey && !e.metaKey;
      if (!slash) return;
      const typing = e.target.closest?.("input, textarea, select, [contenteditable='true']");
      if (!e.ctrlKey && typing) return;
      if (document.querySelector(".modal.is-open")) return;
      const box = findRef.current;
      const visible = box && box.offsetParent !== null;
      e.preventDefault();
      if (visible) { box.focus(); box.select(); return; }
      const top = document.querySelector("#topbar-search input");
      if (top && top.offsetParent !== null) { top.focus(); top.select(); }
      else document.querySelector(".topbar__search-open")?.click();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // An open flyout sits beside its button, moved up if it would run off the window; keyboard opening focuses its first link.
  useLayoutEffect(() => {
    if (open === null) return;
    const section = navRef.current?.querySelector(`[data-section="${open}"]`);
    const trigger = section?.querySelector(".nav__trigger"), panel = section?.querySelector(".nav__panel");
    if (!panel) return;
    panel.style.top = "";
    if (inRail()) {
      const room = window.innerHeight - panel.offsetHeight - EDGE;
      panel.style.top = `${Math.max(EDGE, Math.min(trigger.getBoundingClientRect().top, room))}px`;
    }
    if (focusFirst.current) { focusFirst.current = false; panel.querySelector("a")?.focus(); }
  }, [open]);

  // A click outside, the sidebar's scroll or a resize closes the rail's flyout.
  useEffect(() => {
    const closeRail = (e) => { if (inRail() && !(e.type === "click" && navRef.current?.contains(e.target))) setOpen(null); };
    const sidebar = sidebarRef.current;
    document.addEventListener("click", closeRail);
    sidebar?.addEventListener("scroll", closeRail);
    window.addEventListener("resize", closeRail);
    return () => { document.removeEventListener("click", closeRail); sidebar?.removeEventListener("scroll", closeRail); window.removeEventListener("resize", closeRail); };
  }, []);

  const clear = () => { window.clearTimeout(timers.current.open); window.clearTimeout(timers.current.close); };
  const sectionOf = (n) => n.closest?.(".nav__section");
  const indexOf = (section) => (section ? Number(section.dataset.section) : null);

  const onPointerOver = (e) => {
    if (e.pointerType !== "mouse" || !inRail()) return;
    clear();
    const section = sectionOf(e.target);
    if (section?.querySelector(".nav__trigger")) timers.current.open = window.setTimeout(() => setOpen(indexOf(section)), OPEN_MS);
    else timers.current.close = window.setTimeout(() => setOpen(null), CLOSE_MS);
  };
  const onPointerOut = (e) => {
    if (e.pointerType !== "mouse" || !inRail() || navRef.current.contains(e.relatedTarget)) return;
    window.clearTimeout(timers.current.open);
    timers.current.close = window.setTimeout(() => setOpen(null), CLOSE_MS);
  };
  const onTrigger = (e, index) => {
    clear();
    const isOpen = open === index;
    // A mouse has already opened it by hovering, so its click keeps it open. Touch and keyboard toggle.
    if (isOpen && inRail() && e.detail > 0 && pointer.current[index] === "mouse") return;
    if (isOpen) setOpen(null);
    else { if (inRail() && e.detail === 0) focusFirst.current = true; setOpen(index); }
  };
  const onKeyDown = (e) => {
    if (!inRail()) return;
    const panel = e.target.closest(".nav__section:not(.nav__section--single) .nav__panel");
    if (panel) {
      const links = [...panel.querySelectorAll("a")], i = links.indexOf(e.target);
      const go = { ArrowDown: links[(i + 1) % links.length], ArrowUp: links[(i - 1 + links.length) % links.length], Home: links[0], End: links[links.length - 1] }[e.key];
      if (go) { e.preventDefault(); go.focus(); }
      else if (e.key === "Escape" || e.key === "ArrowLeft") { e.preventDefault(); setOpen(null); sectionOf(panel).querySelector(".nav__trigger").focus(); }
      return;
    }
    const all = [...navRef.current.querySelectorAll(".nav__trigger, .nav__section--single a")], i = all.indexOf(e.target);
    if (i < 0) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault(); setOpen(null);
      all[(i + (e.key === "ArrowDown" ? 1 : -1) + all.length) % all.length].focus();
    } else if (e.key === "ArrowRight" && e.target.matches(".nav__trigger")) {
      e.preventDefault(); focusFirst.current = true; setOpen(indexOf(sectionOf(e.target)));
    } else if (e.key === "Escape") setOpen(null);
  };
  const onFocusOut = (e) => { if (inRail() && !navRef.current.contains(e.relatedTarget) && document.hasFocus()) setOpen(null); };

  const home = role?.landing ?? "auth/login.html";
  return (
    <aside className={`sidebar${drawerOpen ? " is-open" : ""}`} id="sidebar" ref={sidebarRef}
      onClick={(e) => { if (e.target.closest("a")) closeDrawer(); }}>
      {/* Round B (RT4c): the OfficeOS mark and the product's name, a link to the Dashboard (tab one), and the role as a small chip; the
          rail shows the mark only. The company's name left the sidebar (it stays on About, payslips, documents and printed pages). */}
      <div className="sidebar__head">
        <Link className="sidebar__brand" to={pageUrl(home)} title={`${PRODUCT}: Dashboard`} aria-label={`${PRODUCT}, go to the Dashboard`} data-home-link="">
          <OfficeMark />
          <span className="sidebar__brand-name">{PRODUCT}</span>
        </Link>
        {role && <span className="sidebar__role" id="sidebar-role">{role.label}</span>}
        {/* S1: collapse / expand (desktop only; hidden in the phone's drawer) */}
        <button type="button" className="sidebar__toggle" id="sidebar-toggle" aria-label={wide ? "Collapse sidebar" : "Expand sidebar"} aria-expanded={String(wide)}
          aria-controls="sidebar__nav" data-label={wide ? undefined : "Expand sidebar"} onClick={() => setWide(!wide)}>
          <Icon d={wide ? CHEVRON_LEFT : CHEVRON_RIGHT} />
        </button>
      </div>
      {user && <MenuSearch userId={userId} role={role} inputRef={findRef} />}
      <nav className="sidebar__nav" id="sidebar__nav" aria-label="Main navigation" ref={navRef}
        onPointerOver={onPointerOver} onPointerOut={onPointerOut} onKeyDown={onKeyDown} onBlur={onFocusOut}
        onPointerDown={(e) => { const t = e.target.closest(".nav__trigger"); if (t) pointer.current[indexOf(sectionOf(t))] = e.pointerType; }}>
        {pins.length > 0 && (
          <div className="nav__section nav__pinned" data-section="pinned" data-group="Pinned">
            <div className="nav__group-title nav__pinned-title" id="nav-pinned-title">Pinned</div>
            <div className="nav__pins" role="group" aria-labelledby="nav-pinned-title">
              {pins.map((h) => {
                const item = byHref.get(h), count = item.countWaiting && waiting > 0 ? String(waiting) : null;
                return (
                  <div className="nav__row" key={h}>
                    <Link className={`nav__pin${h === page ? " is-active" : ""}`} to={pageUrl(h)} data-label={item.label} data-pin={h} aria-label={count ? `${item.label} ${count}` : item.label}
                      data-count-waiting={item.countWaiting ? "" : undefined}>
                      <Icon d={item.iconPath ?? ICONS[item.icon] ?? ICONS.default} /><span className="nav__pin-label">{item.label}</span>
                      {count && <span className="nav__count">{count}</span>}
                    </Link>
                    {pinStar(h, item.label)}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {sections.map(({ group, index, items }) => {
          const single = items.length === 1;
          const current = index === currentIndex;
          const fixed = group.fixed === true;   // RT3: Home: always open, no fold button
          const isFolded = listsInPlace && !single && !fixed && group.group !== acc;
          const pinnedOpen = fixed && !rail;   // RT3: in the phone drawer Home is always open, with no fold button
          const groupSolid = !group.iconPath;  // RT3: the new group icons are line drawings
          void folded;
          return (
            <div key={index} data-section={index} data-group={group.group}
              className={`nav__section${single ? " nav__section--single" : ""}${current ? " is-current" : ""}${open === index || pinnedOpen ? " is-open" : ""}${isFolded ? " is-folded" : ""}${fixed ? " nav__section--fixed" : ""}`}
              data-dom={single ? GROUP_DOM[group.group] ?? "accent" : undefined}>
              {!single && !pinnedOpen && (
                <button type="button" className="nav__trigger" data-label={group.group} aria-label={group.group}
                  aria-expanded={String(open === index)} aria-controls={`nav-panel-${index}`} onClick={(e) => onTrigger(e, index)}>
                  <Icon d={group.iconPath ?? SECTION_ICONS[group.icon]} solid={groupSolid} /><span className="nav__trigger-label">{group.group}</span>
                </button>
              )}
              <div className="nav__panel" id={single ? undefined : `nav-panel-${index}`}>
                {single || !listsInPlace ? <div className="nav__group-title">{group.group}</div> : fixed ? (
                  <div className="nav__group-title nav__group-fixed" id={`nav-title-${index}`}>
                    <span className="nav__gtile" data-dom={GROUP_DOM[group.group] ?? "accent"} aria-hidden="true"><Icon d={group.iconPath ?? SECTION_ICONS[group.icon]} solid /></span>
                    <span className="nav__gname">{group.group}</span>
                  </div>
                ) : (
                  <button type="button" className="nav__group-title nav__group-fold" aria-expanded={String(!isFolded)} aria-controls={`nav-items-${index}`}
                    onClick={() => unfold(group.group, !isFolded)}>
                    <span className="nav__gtile" data-dom={GROUP_DOM[group.group] ?? "accent"} aria-hidden="true"><Icon d={group.iconPath ?? SECTION_ICONS[group.icon]} solid={groupSolid} /></span>
                    <span className="nav__gname">{group.group}</span><span className="nav__gcount" aria-hidden="true">{items.length}</span><Icon d={CHEVRON_DOWN} />
                  </button>
                )}
                <div className="nav__fold" data-folded={isFolded ? "" : undefined}>
                <div className={`nav__items${opening === group.group ? " is-opening" : ""}`} id={`nav-items-${index}`} inert={isFolded || undefined}>
                  {items.map((item) => {
                    const href = navItemHref(item, role), active = href === activeHref;
                    return (
                      <div className="nav__row" key={href}>
                      <Link className={`nav__item${active ? " is-active" : ""}`} to={pageUrl(href)}
                        aria-current={active ? "page" : undefined} data-label={single ? item.label : undefined}
                        data-count-waiting={item.countWaiting ? "" : undefined}>
                        <Icon d={single ? group.iconPath ?? SECTION_ICONS[group.icon] : item.iconPath ?? ICONS[item.icon] ?? ICONS.default} solid={single && groupSolid} />{item.label}
                        {item.countWaiting && waiting > 0 && <span className="nav__count">{String(waiting)}</span>}
                      </Link>
                      {listsInPlace && !single && pinStar(href, item.label)}
                      </div>
                    );
                  })}
                </div>
                </div>
              </div>
            </div>
          );
        })}
        <span className="nav__indicator" ref={markerRef} aria-hidden="true" />
      </nav>
      {user && <UserCard user={user} userId={userId} role={role} onSignOut={() => { signOutNow(); navigate(pageUrl("auth/login.html")); }} />}
      <p className="sidebar__copy" id="sidebar-copyright">{COPYRIGHT}</p>
    </aside>
  );
}
