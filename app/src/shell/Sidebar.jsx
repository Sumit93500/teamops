// The sidebar (RD1, the redesign; design-ref/sidebar-*-full.png and sidebar-*-rail.png):
//   the head      the company's mark and name, the person's office (small), a link to Home; the collapse button
//   Jump to...    the menu search (SD1's Find a page: "/" or Ctrl+/; Ctrl K stays on the top bar's search)
//   the groups    RT3's groups (shell/appNav.js RT3_GROUPS) as small uppercase headings, every item in place with its line icon. RD2-fix: RT2 /
//                 RT3's accordion restored: one group open at a time, the group holding the page shown opens by itself (also after navigation
//                 and on a tab switch); on a Home page, or one in no group, the group the person last opened by hand ("officeos:nav-open:<id>",
//                 shell/navFolds.js). POLISH-2 F (sidebar consistency): every group of two pages or more has the chevron; Home starts open
//                 beside the accordion and folds by its heading (kept per person; a Home page opens it again); a group with ONE page is one
//                 link row under the group's name, with no heading. On the phone's More sheet RD2's folds stay (per
//                 person, every group open until folded). The page shown: a soft accent tint, a 3.5 px accent bar on the left edge, the icon and words in the accent.
//                 Counts only where the app already counts (Approvals: what waits for this person to decide).
//   the account   one card at the foot: the face, the name, the role and a chevron; it opens the account menu (My account, Sign out)
// Collapsed (the rail, 76 px): icons only, the same bar on the page shown, a label chip on hover and keyboard focus (Esc hides it), a red
// dot where a count is; the groups are divided by a line. The choice is kept per person (shell/navWide.js). Items, their order, labels and
// who sees them are exactly as before (navItemVisible: permission, then scope). At 820 px and below this is the drawer; under 640 px the
// phone's More sheet (shell/BottomBar.jsx), which also lists the recent pages.
import { COPYRIGHT } from "../data/legal.js";   // PL1
import "../design/pl1.css";   // PL1: the copyright line
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { APP_NAV as NAV, APP_OTHER_PAGES, openable } from "./appNav.js";
import { useFolded, setFolded, rememberedOpen, rememberOpen } from "./navFolds.js";   // RD2: a group folds by its heading, per person; RD2-fix: RT3's accordion
import { can } from "../../../assets/js/core/rbac.js";
import { ICONS } from "../../../assets/js/ui/icons.js";
import { managesAnyone, pendingFor } from "../../../assets/js/data/expenses-store.js";
import { isManager as hasReports } from "../../../assets/js/data/reporting.js";
import { officeOf } from "../../../assets/js/data/offices-store.js";
import { waitingCount } from "../data/waiting.js";
import { useData, useSession, signOutNow } from "../data/hooks.js";
import { pageUrl, MASTER_DATA, masterListOf } from "../routes.js";
import { initialsFrom, useMedia } from "./media.js";
import { useNavWide, setWide } from "./navWide.js";
import { COMPANY } from "../data/company.js";
import { CompanyMark } from "./Brand.jsx";
import { avatarClass } from "../../../assets/js/ui/leave-view.js";
import "../design/navfind.css";   // SD1
import { recentPages } from "./backNav.js";
import RailNav, { railSections } from "./RailNav.jsx";   // POLISH-1 (D6): the slim rail's sections and flyouts   // RT2: the last 5 pages visited, first
import { savedPins, togglePin, usePinsVersion } from "./navPins.js";   // RT2: the Pinned list (RD1: shown once the person pins a page)

const EDGE = 8;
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
const CHEVRON_LEFT = "M15 18l-6-6 6-6", CHEVRON_RIGHT = "M9 18l6-6-6-6", CHEVRON_DOWN = "M6 9l6 6 6-6";
const FIND = "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14M20 20l-3.5-3.5";
const HOUSE = "M3 10.5 12 3l9 7.5M5 9.5V20h5v-6h4v6h5V9.5";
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
// POLISH-2 F: a section with one page is one link under the section's name; NAV-FIX 1: not Masters alone in Setup, which keeps its own name under the heading
const onePage = (items) => items.length === 1 && !items[0].ownName;
// SD1: the pages the menu search may offer: every sidebar item the person sees, then the pages found by search only, each once.
export function findablePages(userId, role) {
  const fromNav = NAV.flatMap((g) => g.items.filter((i) => !i.masterList && navItemVisible(i, userId, role?.key)).map((i) => ({ label: i.findAs ?? i.label, group: i.findGroup ?? g.group, href: navItemHref(i, role) })));   // RT3: pages only; findAs: the hub is found as Master data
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
        <input ref={inputRef} type="search" id="menu-search" placeholder="Jump to…" aria-label="Find a page in the menu" value={q} autoComplete="off"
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

// RD1: ONE account card at the foot: the face, the name, the role and a chevron; pressing it opens the account menu (who is signed in,
// My account, Sign out). In the rail only the face shows, with the same menu. Esc closes it and gives focus back.
function UserCard({ user, userId, role, onSignOut }) {
  const [menu, setMenu] = useState(false);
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
      <button type="button" className="sidebar__user-card" ref={faceRef} aria-haspopup="menu" aria-expanded={String(menu)}
        aria-controls={menu ? "sidebar-user-menu" : undefined} aria-label={`${user.name} ${role?.label ?? ""}, account menu`.replace(/\s+,/, ",")} data-label={user.name} onClick={() => setMenu((m) => !m)}>
        <span className={`${avatarClass(userId)} sidebar__user-face`} aria-hidden="true" data-initials={initialsFrom(user.name)} />{/* POLISH-1 (D16): initials by CSS */}
        <span className="sidebar__user-text">
          <strong className="sidebar__user-name">{user.name}</strong>
          {role && <span className="sidebar__role" id="sidebar-role">{role.label}</span>}
        </span>
        <Icon d={CHEVRON_DOWN} />
      </button>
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
  const wide = useNavWide();
  const sidebarRef = useRef(null), navRef = useRef(null), findRef = useRef(null);
  const [tipsOff, setTipsOff] = useState(false);   // RD1: Esc hides the rail's label chip until the pointer or focus moves
  useLayoutEffect(() => {   // CI1: restore the scroll, and keep remembering it
    const side = sidebarRef.current;
    if (!side) return undefined;
    side.scrollTop = NAV_SCROLL.top;
    const on = () => { NAV_SCROLL.top = side.scrollTop; };
    side.addEventListener("scroll", on, { passive: true });
    return () => side.removeEventListener("scroll", on);
  }, []);
  useLayoutEffect(() => { revealActive(sidebarRef.current); }, [page, wide]);   // CI1: only when out of view
  const sections = useData(() => NAV.map((group, index) => {
    const items = group.items.filter((item) => navItemVisible(item, userId, role?.key));
    return { group, index, items };
  }).filter((s) => s.items.length), [userId, role?.key]);
  const waiting = useData(() => waitingCount(userId, role?.key), [userId, role?.key]);
  const site = useData(() => (userId ? officeOf(userId)?.name ?? "" : ""), [userId]);
  // RT2's pinning, kept (RD1): the star on a row (shown on hover or focus) pins the page for this person (shell/navPins.js). The Pinned
  // section shows only once the person has pinned a page: no default pins, so a new person's sidebar is the design-ref's.
  const pinsV = usePinsVersion();
  void pinsV;
  const byHref = new Map(sections.flatMap((s) => s.items.map((i) => [navItemHref(i, role), i])));
  const pins = (savedPins(userId) ?? []).filter((h) => byHref.has(h));
  const pinStar = (href, label) => (
    <button type="button" className={`nav__star${pins.includes(href) ? " is-on" : ""}`} aria-pressed={String(pins.includes(href))}
      aria-label={`${pins.includes(href) ? "Unpin" : "Pin"} ${label}`} title={pins.includes(href) ? "Unpin" : "Pin to the top"}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); togglePin(userId, href, pins); }}><Icon d={STAR} /></button>
  );
  const phone = useMedia("(max-width: 639px)");
  const folded = useFolded(userId);   // RD2: the groups this person folded (the current page's group stays open)
  const recent = useData(() => (user ? recentPages().map((h) => findablePages(userId, role).find((p) => p.href === h)).filter(Boolean).slice(0, 5) : []), [userId, role?.key, page]);

  const activeHref = masterListOf(page) ? MASTER_DATA : page;   // POLISH-1 (D7): a master list's own page lights Masters (the lists are not items)
  // RD2-fix: RT2 / RT3's accordion, as at 6c48a6b: one group open; the current page's group opens by itself; on a Home page (or one in no
  // group) the group last opened by hand, per person; Home is always open
  const currentGroup = sections.find((s) => s.items.some((i) => navItemHref(i, role) === activeHref))?.group.group ?? null;
  const fixedGroup = (name) => NAV.find((g) => g.group === name)?.fixed === true;
  const pickOpen = () => (currentGroup && !fixedGroup(currentGroup) ? currentGroup : (() => { const r = rememberedOpen(userId); return r && sections.some((s) => s.group.group === r && !s.group.fixed) ? r : null; })());
  const [acc, setAcc] = useState(pickOpen);
  const accKey = `${userId}|${page}|${currentGroup}`, [accAt, setAccAt] = useState(accKey);
  if (accAt !== accKey) { setAccAt(accKey); setAcc(pickOpen()); }   // CI-FIX 2: in the same draw as the page's own change (was an effect after it)
  useLayoutEffect(() => { if (acc && acc === currentGroup) revealActive(sidebarRef.current); }, [acc, page]);   // eslint-disable-line react-hooks/exhaustive-deps -- POLISH-2: the page's group has just opened: only now is its item there to show
  // POLISH-2 F: Home folds too, outside the accordion (it starts open); showing one of its pages opens it again
  const homeGroup = currentGroup && fixedGroup(currentGroup) ? currentGroup : null;
  useEffect(() => { if (homeGroup) setFolded(userId, homeGroup, false); }, [homeGroup, page, userId]);
  const oneOf = (href) => sections.find((s) => onePage(s.items) && navItemHref(s.items[0], role) === href)?.group.group;   // a one-page section's link has the section's name
  const unfold = (name, fold) => { setAcc(fold ? null : name); rememberOpen(userId, fold ? null : name); };
  const railOnly = useMedia("(min-width: 821px)") && !wide;   // the collapsed rail lists every icon: nothing folds there (RT3: listsInPlace)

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

  const home = role?.landing ?? "auth/login.html";
  const itemIcon = (item) => (item.href === "@landing" ? HOUSE : item.iconPath ?? ICONS[item.icon] ?? ICONS.default);
  const countOf = (item) => (item?.countWaiting && waiting > 0 ? String(waiting) : null);
  const rail = railOnly ? railSections(sections, role?.key, (g) => (g.fixed ? HOUSE : g.iconPath ?? ICONS[g.icon] ?? ICONS.default)) : null;
  return (
    <aside className={`sidebar sidebar--rd1${drawerOpen ? " is-open" : ""}${tipsOff ? " tips-off" : ""}`} id="sidebar" ref={sidebarRef}
      onClick={(e) => { if (e.target.closest("a")) closeDrawer(); }}
      onKeyDown={(e) => { if (e.key === "Escape" && !e.defaultPrevented) setTipsOff(true); }} onPointerMove={() => tipsOff && setTipsOff(false)} onFocus={() => tipsOff && setTipsOff(false)}>
      <div className="sidebar__head">
        <Link className="sidebar__brand" to={pageUrl(home)} title={`${COMPANY.name}: Home`} aria-label={`${COMPANY.name}, go to Home`} data-home-link="">
          <CompanyMark className="brand-mark sidebar__logo" />
          <span className="sidebar__brand-text">
            <span className="sidebar__brand-name">{COMPANY.shortName}</span>{/* RD1: the short name (Settings, "for small places"); the title has the whole name */}
            {site && <small className="sidebar__site" id="sidebar-site">{site}</small>}
          </span>
        </Link>
        {/* S1: collapse / expand (desktop only; hidden in the phone's drawer) */}
        <button type="button" className="sidebar__toggle" id="sidebar-toggle" aria-label={wide ? "Collapse sidebar" : "Expand sidebar"} aria-expanded={String(wide)}
          aria-controls="sidebar__nav" data-label={wide ? undefined : "Expand sidebar"} onClick={() => setWide(!wide)}>
          <Icon d={wide ? CHEVRON_LEFT : CHEVRON_RIGHT} />
        </button>
      </div>
      {user && <MenuSearch userId={userId} role={role} inputRef={findRef} />}
      {rail ? <RailNav rail={rail} pins={pins} byHref={byHref} activeHref={activeHref} hrefOf={(i) => navItemHref(i, role)} countOf={countOf} iconOfItem={itemIcon} navRef={navRef} /> : (
      <nav className="sidebar__nav" id="sidebar__nav" aria-label="Main navigation" ref={navRef}>
        {phone && recent.length > 0 && (   /* RD1: in the phone's More sheet only; the desktop sidebar starts with Home */
          <div className="nav__section nav__recent" data-group="Recent">
            <div className="nav__group-title" id="nav-recent-title">Recent</div>
            <div className="nav__items" role="group" aria-labelledby="nav-recent-title">
              {recent.map((p) => (
                <div className="nav__row" key={p.href}><Link className="nav__item nav__item--recent" to={pageUrl(p.href)} data-label={p.label}><Icon d={ICONS.clock ?? ICONS.default} />{p.label}</Link></div>
              ))}
            </div>
          </div>
        )}
        {pins.length > 0 && (
          <div className="nav__section nav__pinned" data-section="pinned" data-group="Pinned">
            <div className="nav__group-title nav__pinned-title" id="nav-pinned-title">Pinned</div>
            <div className="nav__items nav__pins" role="group" aria-labelledby="nav-pinned-title">
              {pins.map((h) => {
                const item = byHref.get(h), count = item.countWaiting && waiting > 0 ? String(waiting) : null, label = oneOf(h) ?? item.label;
                return (
                  <div className="nav__row" key={h}>
                    <Link className={`nav__item nav__pin${h === activeHref ? " is-active" : ""}${count ? " has-count" : ""}`} to={pageUrl(h)} data-label={label} data-pin={h}
                      aria-label={count ? `${label} ${count}` : undefined} data-count-waiting={item.countWaiting ? "" : undefined}>
                      <Icon d={item.href === "@landing" ? HOUSE : item.iconPath ?? ICONS[item.icon] ?? ICONS.default} /><span className="nav__label">{label}</span>
                      {count && <span className="nav__count">{count}</span>}
                    </Link>
                    {pinStar(h, label)}
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {sections.map(({ group, index, items }) => {
          const current = items.some((i) => navItemHref(i, role) === activeHref);
          const single = onePage(items);   // POLISH-2 F: one link row, no heading, no chevron
          const shut = single ? false : phone ? !current && folded.includes(group.group) : !railOnly && (group.fixed ? folded.includes(group.group) : group.group !== acc);   // RD2-fix: the accordion off the phone
          return (
          <div key={index} data-section={index} data-group={group.group} className={`nav__section${current ? " is-current" : ""}${group.fixed ? " nav__section--fixed" : ""}${single ? " nav__section--one" : ""}`} data-folded={shut ? "" : undefined}>{/* RD2-fix: RT3's fixed mark again */}
            {single ? null : (
              <button type="button" className="nav__group-title nav__fold" id={`nav-title-${index}`} aria-expanded={String(!shut)} aria-controls={`nav-items-${index}`}
                title={current ? "The page you are on is in this group" : undefined} onClick={() => (phone || group.fixed ? setFolded(userId, group.group, !shut) : unfold(group.group, !shut))}>{group.group}
                {shut && items.some((i) => countOf(i)) && <span className="nav__count nav__count--group" aria-label={`${items.reduce((n, i) => n + (Number(countOf(i)) || 0), 0)} waiting`}>{items.reduce((n, i) => n + (Number(countOf(i)) || 0), 0)}</span>}{/* POLISH-1: a folded group's count */}
                <Icon d={CHEVRON_DOWN} /></button>
            )}
            <div className="nav__items" id={`nav-items-${index}`} role={single ? undefined : "group"} aria-labelledby={single ? undefined : `nav-title-${index}`} inert={(shut && !phone) || undefined}>{/* RD2-fix: RT3's folded links out of the Tab order */}
              {items.map((item) => {
                const href = navItemHref(item, role), active = href === activeHref;
                const count = item.countWaiting && waiting > 0 ? String(waiting) : null;
                const icon = item.href === "@landing" ? HOUSE : item.iconPath ?? ICONS[item.icon] ?? ICONS.default;
                const label = single ? group.group : item.label;
                return (
                  <div className="nav__row" key={href}>
                    <Link className={`nav__item${active ? " is-active" : ""}${count ? " has-count" : ""}`} to={pageUrl(href)}
                      aria-current={active ? "page" : undefined} data-label={label} aria-label={count ? `${label} ${count}` : undefined}
                      data-count-waiting={item.countWaiting ? "" : undefined}>
                      <Icon d={icon} /><span className="nav__label">{label}</span>
                      {count && <span className="nav__count">{count}</span>}
                    </Link>
                    {pinStar(href, label)}
                  </div>
                );
              })}
            </div>
          </div>
          );
        })}
      </nav>
      )}
      {user && <UserCard user={user} userId={userId} role={role} onSignOut={() => { signOutNow(); navigate(pageUrl("auth/login.html")); }} />}
      <p className="sidebar__copy" id="sidebar-copyright">{COPYRIGHT}</p>
    </aside>
  );
}
