// CI1: the shared "Back to <parent>" link. BackLink draws one; AutoBackLink is what PageHeader renders: it asks shell/backLinks.js whether
// the page we are on is a child page (and what its real parent is), and draws nothing for any other page.
import { Link, useLocation } from "react-router-dom";
import { useSession } from "../data/hooks.js";
import { backLinkFor } from "./backLinks.js";
import "../design/backlink.css";

const ARROW = "M19 12H5M12 19l-7-7 7-7";

export function BackLink({ to, label }) {
  return (
    <Link className="ds-backlink" to={to} id="back-link" data-back-link>
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={ARROW} /></svg>{`Back to ${label}`}
    </Link>
  );
}

export function AutoBackLink() {
  const { pathname, search } = useLocation();
  const { userId } = useSession();
  const back = backLinkFor(pathname, search, { userId });
  return back ? <BackLink to={back.to} label={back.label} /> : null;
}