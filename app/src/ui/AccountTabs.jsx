// The account pages' sections (Profile, Password, Appearance, and from AD2 Notifications), one list for every page that shows them.
import { Link } from "react-router-dom";
import { pageUrl, APPEARANCE, MY_NOTIFICATIONS } from "../routes.js";

const TABS = [["account/my-profile.html", "Profile"], ["account/change-password.html", "Password"], [APPEARANCE, "Appearance"], [MY_NOTIFICATIONS, "Notifications"]];
export default function AccountTabs({ current }) {
  return (
    <nav className="tabs acct-tabs" aria-label="Account sections">
      {TABS.flatMap(([page, label], i) => [i ? " " : null, <Link key={page} to={pageUrl(page)} className={`tabs__tab${page === current ? " is-active" : ""}`}>{label}</Link>])}
    </nav>
  );
}