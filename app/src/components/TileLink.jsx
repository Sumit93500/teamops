// QA-FIX2: a stat tile that opens the records behind its number. StatCard (Basics.jsx) and KpiCard (Layout.jsx) take `to`, a
// /pages/... address with its filter (e.g. `${pageUrl(TEAM_ATTENDANCE)}?tab=late`). The tile is a link only when the signed-in
// person may open that page (tileTarget: shell/appNav.js openable, the sidebar's own rule); otherwise it stays the plain tile, with
// no hover, no arrow and never a way to a 403.
// The link is one <a> stretched over the whole tile by its ::after (tiles.css), so a number that opens its rows (FIN F26, a button)
// stays its own control above it. Enter opens it as any link does; Space too. Its name: "Open <the tile's label>".
// useUrlFollow: a page's tab or filter that follows a query parameter, on arrival and whenever a link (a tile) asks again.
import { useLayoutEffect } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { openable } from "../shell/appNav.js";

const ARROW = "M5 12h14M13 6l6 6-6 6";
const pageOf = (to) => String(to).replace(/^\/pages\//, "").split(/[?#]/)[0];

// -> to when this person may open its page, else null
export function tileTarget(to) {
  if (!to) return null;
  try { return openable(pageOf(to)) ? to : null; } catch { return null; }
}

export function TileLink({ to, label }) {
  return (
    <Link className="tile-link" to={to} aria-label={`Open ${label}`} data-tile-to={to}
      onKeyDown={(e) => { if (e.key === " " || e.key === "Spacebar") { e.preventDefault(); e.currentTarget.click(); } }}>
      <svg className="icon tile-link__arrow" viewBox="0 0 24 24" aria-hidden="true"><path d={ARROW} /></svg>
    </Link>
  );
}

// apply(value, params) runs before paint when ?<name>= is present: on arrival and on each new visit to the address (a tile clicked again)
export function useUrlFollow(name, apply) {
  const [params] = useSearchParams();
  const { key } = useLocation();
  const value = params.get(name);
  useLayoutEffect(() => { if (value != null) apply(value, params); }, [value, key]);   // eslint-disable-line react-hooks/exhaustive-deps
}