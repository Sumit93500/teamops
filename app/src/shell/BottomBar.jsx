// RD1: the phone's tab bar (under 640 px; design-ref/phone-home-*.png): Home, up to three of the role's most used pages and More. The
// three are the role's first Do next pages (ui/dashConfig.js defaultPins: the same list RT2's Pinned started from) that are in this
// person's menu, so a page they can't open is never offered. More opens the whole menu as a bottom sheet (the drawer, with the recent
// pages first). The page shown is marked (aria-current); Approvals keeps its waiting count. Each target is 44 px or more.
import { Link } from "react-router-dom";
import { APP_NAV as NAV } from "./appNav.js";
import { ICONS } from "../../../assets/js/ui/icons.js";
import { isManager as hasReports } from "../../../assets/js/data/reporting.js";
import { navItemHref, navItemVisible } from "./Sidebar.jsx";
import { defaultPins } from "../ui/dashConfig.js";
import { waitingCount } from "../data/waiting.js";
import { useData, useSession } from "../data/hooks.js";
import { useMedia } from "./media.js";
import { pageUrl } from "../routes.js";

export const PHONE = "(max-width: 639px)";
const HOUSE = "M3 10.5 12 3l9 7.5M5 9.5V20h5v-6h4v6h5V9.5";
const MORE = "M4 6h16M4 12h16M4 18h16";
const Icon = ({ d }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const SHORT = { "requests/approvals-inbox.html": "Approvals", "attendance/my-attendance.html": "Time", "attendance/team-attendance.html": "Team", "leave/my-leave.html": "Leave", "payroll/payslips.html": "Payslips", "users/users-list.html": "People" };

export default function BottomBar({ page, openMore, moreOpen }) {
  const phone = useMedia(PHONE);
  const { userId, role } = useSession();
  const items = useData(() => {
    if (!userId || !role) return [];
    const mine = NAV.flatMap((g) => g.items).filter((i) => navItemVisible(i, userId, role.key));
    const byHref = new Map(mine.map((i) => [navItemHref(i, role), i]));
    return defaultPins(role.key, hasReports(userId)).filter((h) => h !== role.landing && byHref.has(h)).filter((h, i, a) => a.indexOf(h) === i).slice(0, 3)
      .map((h) => ({ href: h, label: SHORT[h] ?? byHref.get(h).label, icon: byHref.get(h).iconPath ?? ICONS[byHref.get(h).icon] ?? ICONS.default, counts: Boolean(byHref.get(h).countWaiting) }));
  }, [userId, role?.key]);
  const waiting = useData(() => (userId ? waitingCount(userId, role?.key) : 0), [userId, role?.key]);
  if (!phone || !userId || !role) return null;
  const tab = (href, label, icon, count) => (
    <li key={href}>
      <Link className={`bbar__tab${page === href ? " is-active" : ""}`} to={pageUrl(href)} aria-current={page === href ? "page" : undefined} aria-label={count ? `${label} ${count}` : undefined}>
        <span className="bbar__icon"><Icon d={icon} />{count ? <span className="bbar__count" aria-hidden="true">{count}</span> : null}</span>
        <span className="bbar__label">{label}</span>
      </Link>
    </li>
  );
  return (
    <nav className="bbar" id="bottom-bar" aria-label="Quick menu">
      <ul className="bbar__list">
        {tab(role.landing, "Home", HOUSE, 0)}
        {items.map((i) => tab(i.href, i.label, i.icon, i.counts && waiting > 0 ? waiting : 0))}
        <li>
          <button type="button" className={`bbar__tab${moreOpen ? " is-active" : ""}`} id="bottom-more" aria-haspopup="dialog" aria-expanded={String(Boolean(moreOpen))} aria-controls="sidebar" onClick={(e) => { e.stopPropagation(); openMore(); }}>
            <span className="bbar__icon"><Icon d={MORE} /></span><span className="bbar__label">More</span>
          </button>
        </li>
      </ul>
    </nav>
  );
}