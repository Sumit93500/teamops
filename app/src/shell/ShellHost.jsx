// CI1: keeps the shell (the sidebar, the top bar) MOUNTED while the person moves between pages. Before, every page drew its own <Shell>, so a
// click on a sidebar item threw the whole sidebar away and built it again: its scroll position went back to the top and the item you meant
// was somewhere below the fold. Now the router's layout (AccountGate) draws one ShellHost, which holds the shell and the current page inside it.
//   Which pages have the shell is decided from the address, before anything draws: a page under /pages/ has it unless it is a public or an
//   auth page, or its own HTML never had one (virtual:page-meta). Pages still say "I am a page of the shell" the way they always did, with
//   <Shell> (ui/Frame.jsx, ui/OwnPage.jsx and the app's own pages): inside the host, Shell (shell/Shell.jsx) tells the host the page, title and
//   back target and draws only the page's content; on its own (no host: a test mounting one page) it draws the whole thing as before.
import { useEffect, useMemo, useState } from "react";
import { Outlet, useLocation, useNavigationType } from "react-router-dom";
import { recordVisit, setTitle, restoreIfDue, watchView } from "./backNav.js";   // RT2: the history-aware Back
import META from "virtual:page-meta";
import { ShellFrame } from "./Shell.jsx";
import { HostContext } from "./hostContext.js";
import { pageOfPath } from "./backLinks.js";
import { PUBLIC_PAGES, ALL_PAGES } from "../routes.js";
import { useSession } from "../data/hooks.js";
import { routeAccess } from "../RequireRoute.jsx";
import ErrorBoundary from "../components/ErrorBoundary.jsx";   // POLISH-1 (E18)
// POLISH-1 (D8): the 8 densest pages by text (measured as Admin, notes/polish1/p8.mjs; the homes and Settings have their own changes):
// html[data-dense] gives their tables sticky headers and roomier rows (design/polish1.css section 9)
const DENSE = ["reports/reports.html", "finance/tax-deductions.html", "payroll/payroll-run.html", "attendance/shifts.html", "access/approval-workflows.html",
  "payroll/salary-structure.html", "requests/approvals-inbox.html", "payroll/payslips.html"];

// does this page have the shell? (a page the HTML never gave one, a public page and the auth pages don't)
export function hasShell(page) {
  if (!page || PUBLIC_PAGES.includes(page) || page.startsWith("auth/")) return false;
  return META[page] ? Boolean(META[page].shell) : true;
}

export function ShellHost() {
  const location = useLocation(), navType = useNavigationType();
  const { pathname } = location;
  // RT2: each history entry remembers the page before it (recorded while drawing, so the page's Back knows its origin on its first draw)
  useMemo(() => recordVisit(location, navType), [location.key]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { watchView(); }, []);
  useEffect(() => { const on = DENSE.includes(pageOfPath(pathname)); if (on) document.documentElement.dataset.dense = ""; else delete document.documentElement.dataset.dense; }, [pathname]);
  useEffect(() => { restoreIfDue(location.key); }, [location.key]);
  const page = pageOfPath(pathname);
  const [cur, setCur] = useState(null);   // the last page that registered: its title and back target
  const m = page ? META[page] : null;
  const { session, user } = useSession();
  // the shell is drawn only where the page will open: nobody signed in, or a page the guard refuses, goes to sign-in / the 403 page with no shell
  const open = hasShell(page) && Boolean(session && user) && (!ALL_PAGES.includes(page) || routeAccess(page, session, user) === "ok");
  const shown = open ? (cur && cur.page === page ? cur : { page, title: m?.title ?? cur?.title ?? "", back: m?.back ?? null }) : null;
  const value = useMemo(() => ({ active: Boolean(shown), register: (next) => setCur((prev) => (prev && prev.page === next.page && prev.title === next.title && prev.back === next.back ? prev : next)) }), [Boolean(shown)]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (shown?.title) setTitle(location.key, shown.title); else setTitle(location.key, document.title); });
  return (
    <HostContext.Provider value={value}>
      {/* POLISH-1 (E18): one error boundary per page, keyed by the path, inside the shell so the sidebar stays */}
      {shown ? <ShellFrame page={shown.page} title={shown.title} back={shown.back}><ErrorBoundary key={pathname} path={pathname}><Outlet /></ErrorBoundary></ShellFrame> : <ErrorBoundary key={pathname} path={pathname}><Outlet /></ErrorBoundary>}
    </HostContext.Provider>
  );
}