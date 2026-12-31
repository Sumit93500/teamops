// CI1: the shared "Back to <parent>" link. RT2: history-aware (shell/backNav.js). BackLink draws one; AutoBackLink is what PageHeader (and the
// shell, for a page that draws no PageHeader) renders: on a child page it goes back to where the person came from ("Back to <that page's
// title>", the page returning as it was left), else up to the route's parent; on a top-level page it draws nothing.
// A 44 px target, the arrow nudges 3 px left on hover, aria-label "Back to <title>", first in the content's keyboard order.
import { useLayoutEffect, useSyncExternalStore } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useSession } from "../data/hooks.js";
import { canOpenPage } from "../../../assets/js/core/guard.js";
import { openable } from "./appNav.js";
import { pageOfPath } from "./backLinks.js";
import { isTopLevel, parentOf, originOf, goBack } from "./backNav.js";
import { pageUrl } from "../routes.js";
import "../design/backlink.css";

const ARROW = "M19 12H5M12 19l-7-7 7-7";

// how many Back controls are drawn now (the shell draws its own only when the page drew none)
let drawn = 0, version = 0;
const subs = new Set();
const bump = () => { version++; subs.forEach((f) => f()); };
export const useBackDrawn = () => { useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f); }, () => version); return drawn; };

export function BackLink({ to, label, onBack, fallback = false, text: own }) {   // RD2-fix: text, a page's own words ("All masters")
  useLayoutEffect(() => { if (fallback) return undefined; drawn++; bump(); return () => { drawn--; bump(); }; }, [fallback]);
  const text = own ?? `Back to ${label}`;
  return (
    <Link className="ds-backlink" to={to} id="back-link" data-back-link aria-label={text}
      onClick={(e) => { if (onBack && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey && onBack()) e.preventDefault(); }}>
      <svg className="icon ds-backlink__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d={ARROW} /></svg><span>{text}</span>
    </Link>
  );
}

const may = (p) => { const page = p.split("?")[0]; try { return openable(page) || canOpenPage(page); } catch { return false; } };

// -> { to, label, onBack } or null
export function useBack() {
  const location = useLocation();
  const navigate = useNavigate();
  const { userId, role } = useSession();
  const page = pageOfPath(location.pathname);
  if (!page || isTopLevel(page)) return null;
  const o = originOf(location.key);
  if (o) return { to: o.path, label: o.title || "the last page", onBack: () => goBack(navigate) };
  const parent = parentOf(page, { userId, search: location.search });
  if (parent && may(parent.page)) return { to: pageUrl(parent.page), label: parent.label };
  const home = role?.landing ?? "dashboard/employee.html";
  return { to: pageUrl(home), label: "Dashboard" };
}

export function AutoBackLink() {
  const back = useBack();
  return back ? <BackLink to={back.to} label={back.label} onBack={back.onBack} /> : null;
}
// the shell's own, at the top of the content, only while the page has drawn none (a page with no PageHeader, a "not found" state)
export function FallbackBack() {
  const back = useBack(), n = useBackDrawn();
  return back && n === 0 ? <div className="ds-backlink-row"><BackLink to={back.to} label={back.label} onBack={back.onBack} fallback /></div> : null;
}