// Notifications (AD2): the Admin's page at /pages/system/notifications.html (settings:edit): which events may raise an item in the bell, for the
// whole company. The mandatory ones have no switch. Data: data/notification-settings.js, which checks again.
import { eventsFor, setEventBell, mayManageNotifications } from "../../../assets/js/data/notification-settings.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card } from "../components/Layout.jsx";
import { Switch } from "../components/Form.jsx";
import { useToast } from "../ui/Toast.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { NOTIFICATIONS_ADMIN } from "../routes.js";
import { EventRow } from "../ui/ad2.jsx";

function Content() {
  const { userId } = useSession();
  const toast = useToast();
  const list = useData(() => eventsFor(userId) ?? [], [userId]);
  const change = (e, on) => {
    const r = setEventBell(userId, e.id, on);
    if (!r.ok) { toast(r.error, "danger"); return; }
    bump();
    toast(on ? `${e.label} show in the bell again.` : `${e.label} no longer show in anyone's bell.`, "success");
  };
  const fixed = list.filter((e) => e.locked), free = list.filter((e) => !e.locked);
  return (
    <div className="a2-page">
      <PageHeader title="Notifications" subtitle="What the bell shows, for everyone" back={null} />
      <p className="ds-note" id="nt-note">Turning one off only takes it out of the bell. The Approvals inbox, the pages and the records stay as they are. E-mail comes with the server.</p>
      <Card id="nt-optional" title="Can be turned off" meta="People can also mute these for themselves">
        <ul className="a2-events">
          {free.map((e) => (
            <EventRow key={e.id} {...e} locked={null}>
              <Switch id={`nt-${e.id}`} label={<><span className="a2-sr">{`${e.label}: `}</span>{e.bell ? "On" : "Off"}</>} checked={e.bell} onChange={(v) => change(e, v)} />
            </EventRow>
          ))}
        </ul>
      </Card>
      <Card id="nt-mandatory" title="Always on" meta="Nobody can turn these off">
        <ul className="a2-events">{fixed.map((e) => <EventRow key={e.id} {...e} />)}</ul>
      </Card>
    </div>
  );
}

export default function NotificationSettings() {
  const { userId } = useSession();
  return <OwnPage page={NOTIFICATIONS_ADMIN} title="Notifications" allowed={mayManageNotifications(userId)}><Content /></OwnPage>;
}