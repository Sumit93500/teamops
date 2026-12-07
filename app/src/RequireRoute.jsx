// The guard, as core/guard.js guardPage() decides it, without leaving the app: a public page opens for
// anyone; otherwise nobody signed in goes to sign-in, a session whose person no longer exists is signed out,
// and a page the person may not open shows the 403 page. canOpenPage() is the old guard's own rule
// (the route's permission, or a manager on a manager page).
import { useEffect, useLayoutEffect } from "react";
import META from "virtual:page-meta";
import { Navigate } from "react-router-dom";
import { canOpenPage } from "../../assets/js/core/guard.js";
import { useSession, signOutNow } from "./data/hooks.js";
import { PUBLIC_PAGES, pageUrl } from "./routes.js";
import { tabTitle, COMPANY } from "./data/company.js";
import { can } from "../../assets/js/core/rbac.js";
import { isManager } from "../../assets/js/data/reporting.js";
import { isAssetPage, mayOpenAssetPage } from "./shell/assetAccess.js";   // AS2

// E1: pages the app also opens to people the old guard doesn't (the old site keeps its own rule): the employee profile for
// a manager (their direct reports' team fields) and for Finance (team and pay fields). What each sees is the page's to
// decide (data/employee-record.js); anyone else's profile says they can't see it.
const APP_ALSO = { "users/user-profile.html": (user) => can("salary:edit") || isManager(user.id) };

// CI1: what the guard says about a page for this session: "ok", "login" (nobody signed in) or "forbidden" (the 403 page). The shell host asks it
// first, so the shell is never drawn on a page the person is about to be sent away from.
export function routeAccess(page, session, user) {
  if (PUBLIC_PAGES.includes(page)) return "ok";
  if (!session || !user) return "login";
  const allowed = isAssetPage(page) ? mayOpenAssetPage(page) : canOpenPage(page) || APP_ALSO[page]?.(user);
  return allowed ? "ok" : "forbidden";
}

export default function RequireRoute({ page, children }) {
  const { session, user, role } = useSession();
  const isPublic = PUBLIC_PAGES.includes(page);
  const stale = !isPublic && session && !user;
  useEffect(() => { if (stale) signOutNow(); }, [stale]);
  // The role's colours (tokens.css keys on <html data-role>): the signed-in person's role, else the page's own static one
  // (a public page's colours when nobody is signed in). Set before the first paint, so no other role's colour ever shows.
  useLayoutEffect(() => { document.documentElement.dataset.role = role?.key ?? META[page]?.role ?? "admin"; }, [role, page]);
  // A new page starts at the top with its own tab title, as a full load of the old page did.
  // D2a: "<page> | <company>" (data/company.js) in place of "<page> | OfficeOS".
  // L1: and again when the company's name changes (Settings' Company profile), so the tab follows at once.
  const companyName = COMPANY.name;
  useLayoutEffect(() => { document.title = tabTitle(META[page]?.docTitle); }, [page, companyName]);
  useLayoutEffect(() => { window.scrollTo(0, 0); }, [page]);

  if (isPublic) return children;
  // AS2: the inventory pages follow the AS1 / IT1 permissions (shell/assetAccess.js), not config/routes.js's old Admin-only ones
  const access = routeAccess(page, session, user);
  if (access === "login") return <Navigate to={pageUrl("auth/login.html")} replace />;
  if (access === "forbidden") return <Navigate to={pageUrl("errors/403.html")} replace />;
  return children;
}
