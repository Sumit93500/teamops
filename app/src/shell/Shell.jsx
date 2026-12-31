// The page shell: .app > aside.sidebar + .main > header.topbar + main.content. The <html> marks the old scripts set are set
// before the first paint (useLayoutEffect): data-nav-drawn (the rail's width, rail.css) and data-phone-ready (phone.css's
// hold: the shell is drawn whole, so there is nothing to wait for). The drawer (820px and below) opens from the menu button,
// as ui/menu-toggle.js: focus moves into it; a link in it, a click outside (which only closes) or Esc closes it.
import { useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import { HostContext } from "./hostContext.js";   // CI1
import { useBlocker, useNavigate } from "react-router-dom";
import { useConfirm } from "../components/Confirm.jsx";   // RT2
import { isTopLevel } from "./backNav.js";
import { pageLook } from "./pageLook.js";
import Tour from "../ui/Tour.jsx";   // POLISH-2 (H8)
import { useMedia } from "./media.js";
import Sidebar from "./Sidebar.jsx";
import { useSession } from "../data/hooks.js";
import { refreshPrefs } from "../data/prefs.js";

import { CardHost, closeBellPanel, closeApprovalCard } from "../ui/ApprovalCard.jsx";

// Closes the bell's list and the card (round 13b: ui/ApprovalCard.jsx, mounted below).
const closeCards = () => { closeBellPanel(false); closeApprovalCard(); };
import Topbar from "./Topbar.jsx";
import { PoweredBy } from "./Brand.jsx";
import "./solid-header.css";
import Nova from "../nova/Nova.jsx";   // NOVA: the assistant
import { FallbackBack } from "./BackLink.jsx";   // RT2
import OpenTabs from "./OpenTabs.jsx";   // Round B
import IdleGuard from "./IdleGuard.jsx";   // QA-FIX2 (#58): sign out after the Settings idle time
import { setDirty as shareDirty, onDiscard } from "./dirtyState.js";   // RD1 (F9): the tabs' amber dot and "Discard changes?"
import BottomBar from "./BottomBar.jsx";   // RD1: the phone's tab bar and More sheet

// The pages that are a step inside another page (ui/phone.js DETAIL_PAGES): at 560px and under the back arrow takes the
// menu button's place and goes to the breadcrumb's parent (from the page's HTML, at build time).
const DETAIL_PAGES = ["requests/claim-expense.html", "users/user-form.html", "users/user-profile.html", "access/role-editor.html", "leave/apply-leave.html", "payroll/payslip-view.html"];

// RT2: leaving a child page's form with unsaved changes asks first ("Leave without saving?", Stay / Leave), as UserForm always did (it keeps
// its own guard: a router has one blocker). Only what the person typed into a <form> counts: search and filter fields don't, nor what Back
// restores; a submit (or the form's primary button) clears it. No prompt when nothing was changed.
const OWN_GUARD = ["users/user-form.html"];
// the blocker is mounted only where the guard is active: a router honours one blocker at a time (the last), so an idle one here
// would silence UserForm's own
function DirtyGuard({ page }) {
  const active = Boolean(page) && !OWN_GUARD.includes(page) && !isTopLevel(page);
  return active ? <ActiveGuard key={page} page={page} /> : null;
}
function ActiveGuard({ page }) {
  const [dirty, setDirty] = useState(false);
  const confirm = useConfirm();
  const active = true;
  const discarded = useRef(false);   // RD1: Discard on a tab lets the next navigation through without asking again
  useEffect(() => { setDirty(false); discarded.current = false; }, [page]);
  useEffect(() => { shareDirty(dirty); }, [dirty]);
  useEffect(() => onDiscard(() => { discarded.current = true; setDirty(false); }), []);
  useEffect(() => () => shareDirty(false), []);
  useEffect(() => {
    if (!active) return undefined;
    const onInput = (e) => {
      const el = e.target;
      if (!e.isTrusted || !el?.closest?.("#main form") || el.closest('[role="search"], .ds-filterbar, .modal') || el.type === "search") return;
      setDirty(true);
    };
    const clear = (e) => { if (e.type === "submit" ? e.target.closest?.("#main") : e.target.closest?.("#main form .btn--primary, #main form .ds-btn--primary, #main form [type=submit]")) setDirty(false); };
    document.addEventListener("input", onInput, true); document.addEventListener("change", onInput, true);
    document.addEventListener("submit", clear, true); document.addEventListener("click", clear, true);
    return () => { document.removeEventListener("input", onInput, true); document.removeEventListener("change", onInput, true); document.removeEventListener("submit", clear, true); document.removeEventListener("click", clear, true); };
  }, [active, page]);
  const blocker = useBlocker(({ currentLocation, nextLocation }) => active && dirty && !discarded.current && (currentLocation.pathname !== nextLocation.pathname || currentLocation.search !== nextLocation.search));
  useEffect(() => {
    if (blocker.state !== "blocked") return;
    confirm({ message: "Leave without saving?\nWhat you've entered will be lost.", confirmLabel: "Leave", cancelLabel: "Stay", danger: true })
      .then((leave) => { if (leave) { setDirty(false); blocker.proceed(); } else blocker.reset(); });
  }, [blocker.state]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!active || !dirty) return undefined;
    const warn = (e) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [active, dirty]);
  return null;
}

export function ShellFrame({ page, title, back, children }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const toggleRef = useRef(null);
  const navigate = useNavigate();
  const phone = useMedia("(max-width: 560px)");
  const backTo = phone && DETAIL_PAGES.includes(page) ? back : null;
  const { userId } = useSession();
  useLayoutEffect(() => { refreshPrefs(); }, [userId]);   // A1: whoever is signed in sees their own appearance

  useLayoutEffect(() => {
    const html = document.documentElement;
    html.removeAttribute("data-nav-pending");
    html.setAttribute("data-nav-drawn", "");
    html.setAttribute("data-phone-ready", "");
  }, []);
  useLayoutEffect(() => { document.documentElement.toggleAttribute("data-has-back", Boolean(backTo)); }, [backTo]);
  // RT2: the page's area colour, for its header band, row hover and section dots (design/rt2.css)
  // POLISH-2 (H6): and its icon, for the headers of the older pages (design/pagehead.css draws the same tile as PageHeader's)
  useLayoutEffect(() => {
    const look = pageLook(page), html = document.documentElement;
    html.setAttribute("data-page-dom", look.dom);
    html.style.setProperty("--page-icon", `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${look.icon}"/></svg>`)}")`);
  }, [page]);

  // The bell's list and card (old ui/approval-card.js, drawn on <body>): their inbox links go through the router, and a
  // new page closes them.
  useEffect(() => {
    const onClick = (e) => {
      const a = e.target.closest("#bell-panel a[href], #approval-card a[href]");
      if (!a || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      closeCards();
      const to = new URL(a.href, window.location.href);
      navigate(to.pathname + to.search);   // IT2: a bell link to one request keeps its ?id=
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [navigate]);
  useEffect(() => () => closeCards(), [page]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    // the first page link (D2a: the brand link before it is hidden in the drawer); SD1: the current page when its group is open,
    // else the first stop that can be seen (Dashboard is inside the folded Main group now)
    const stops = [...document.querySelectorAll("#sidebar .sidebar__nav a, #sidebar .sidebar__nav button")].filter((e) => e.getClientRects().length > 0);
    (stops.find((e) => e.matches(".nav__item.is-active")) ?? stops[0])?.focus();
    const onClick = (e) => {
      if (document.getElementById("sidebar").contains(e.target) || toggleRef.current.contains(e.target) || e.target.closest?.("#bottom-more")) return;   // RD1: More toggles it itself
      setDrawerOpen(false);
      if (window.getComputedStyle(toggleRef.current).display === "none" && !document.getElementById("bottom-more")) return;
      e.preventDefault(); e.stopPropagation();
    };
    // RD1: under 640 px the menu opens from the bottom bar's More, which then takes the focus back
    const opener = () => (window.getComputedStyle(toggleRef.current).display === "none" ? document.getElementById("bottom-more") ?? toggleRef.current : toggleRef.current);
    const onKey = (e) => { if (e.key === "Escape") { setDrawerOpen(false); opener().focus(); } };
    document.addEventListener("click", onClick, true);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onClick, true); document.removeEventListener("keydown", onKey); };
  }, [drawerOpen]);

  return (
    <div className="app">
      <a className="skip-link" href="#main" onClick={(e) => { e.preventDefault(); const m = document.getElementById("main"); m.tabIndex = -1; m.focus(); m.scrollIntoView({ block: "start" }); }}>Skip to main content</a>{/* POLISH-2 (H7) */}
      <Tour page={page} />
      <Sidebar page={page} drawerOpen={drawerOpen} closeDrawer={() => setDrawerOpen(false)} />
      <div className="main">
        <Topbar title={title} back={backTo} drawerOpen={drawerOpen} toggleDrawer={() => setDrawerOpen((o) => !o)} toggleRef={toggleRef} />
        <OpenTabs page={page} title={title} />{/* Round B (RT4c): the open-page tabs, 900 px and wider */}
        <main className="content" id="main" data-page={page}><FallbackBack />{children}</main>
        <PoweredBy />
      </div>
      <BottomBar page={page} openMore={() => setDrawerOpen((o) => !o)} moreOpen={drawerOpen} />{/* RD1: under 640 px */}
      <CardHost />
      <Nova />
      <DirtyGuard page={page} />
      <IdleGuard />
    </div>
  );
}

// CI1: a page's <Shell>. Inside the router's ShellHost (shell/ShellHost.jsx) the shell is already drawn and stays mounted: the page only tells
// the host which page it is (title, back target) and draws its content. On its own (no host) it draws the whole shell, as it always did.
export default function Shell({ page, title, back, children }) {
  const host = useContext(HostContext);
  useLayoutEffect(() => { if (host?.active) host.register({ page, title, back }); }, [host, page, title, back]);
  if (host?.active) return children;
  return <ShellFrame page={page} title={title} back={back}>{children}</ShellFrame>;
}
