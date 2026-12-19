// Connected apps (FT1): the Admin's catalog of outside apps at /pages/system/connected-apps.html (shell/ft1Access.js; docs/connected-apps.md). A card per app:
// what it is for, its state (Connected, Not connected, Needs attention), when it last synced, and the way to set it up on its own page. DEMO MODE honesty:
// Connect records the intent only; no connection is made until the live backend is on. Data: data/integrations.js, which checks everything again.
import { Link } from "react-router-dom";
import { connectedApps, appCounts, mayManageIntegrations, APP_STATE, DEMO_NOTE, SECRET_NOTE } from "../../../assets/js/data/integrations.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Pill } from "../components/Layout.jsx";
import { useData, useSession } from "../data/hooks.js";
import { CONNECTED_APPS, CONNECTED_APP, pageUrl } from "../routes.js";
import "../design/ft1.css";

export const STATE_TONE = { connected: "success", "needs-attention": "warning", "not-connected": "" };
export const dayOf = (iso) => (iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }) : "");
const AREAS = ["Accounts", "Messages", "Money", "Attendance", "Documents"];

function Content() {
  const { userId } = useSession();
  const apps = useData(() => connectedApps(userId) ?? [], [userId]);
  const n = useData(() => appCounts(userId), [userId]);
  return (
    <div className="ft1-page" id="ft1-apps">
      <PageHeader title="Connected apps" subtitle="Outside services the company can link to" back={null} />
      <div className="ds-note ds-note--warning ft1-demo" role="note" id="ft1-demo-note"><strong>{DEMO_NOTE}</strong><span>{SECRET_NOTE}</span></div>
      {n && <p className="ft1-counts" id="ft1-counts"><span><b>{n.connected}</b> connected</span><span><b>{n.attention}</b> need attention</span><span><b>{n.off}</b> not connected</span></p>}
      {AREAS.filter((a) => apps.some((x) => x.area === a)).map((area) => (
        <section key={area} aria-label={area} className="ft1-area">
          <h2 className="ft1-area__title">{area}</h2>
          <ul className="ft1-cards">
            {apps.filter((a) => a.area === area).map((a) => (
              <li key={a.key} className="ft1-card" data-app={a.key} data-state={a.state}>
                <div className="ft1-card__top"><strong className="ft1-card__name">{a.name}</strong><Pill tone={STATE_TONE[a.state]} data-app-state={a.state}>{APP_STATE[a.state]}</Pill></div>
                <p className="ft1-card__purpose">{a.purpose}</p>
                <p className="ft1-card__meta">{a.status === "connected" ? `Connected by ${a.byName}, ${dayOf(a.at)}` : "Not set up"}<span>{`Last sync: ${a.lastSync ? dayOf(a.lastSync) : "never (demo)"}`}</span></p>
                <Link className="ds-btn ft1-card__go" to={`${pageUrl(CONNECTED_APP)}?app=${a.key}`} aria-label={`${a.status === "connected" ? "Manage" : "Set up"} ${a.name}`}>{a.status === "connected" ? "Manage" : "Set up"}</Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export default function ConnectedApps() {
  const { userId } = useSession();
  return <OwnPage page={CONNECTED_APPS} title="Connected apps" allowed={mayManageIntegrations(userId)}><Content /></OwnPage>;
}