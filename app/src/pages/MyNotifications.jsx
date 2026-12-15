// My notifications (AD2): a person's own choices at the old route /pages/account/notifications.html, for everyone signed in, beside Profile,
// Password and Appearance. Muting takes an optional event out of their bell and nobody else's; the records, pages and inbox stay.
// Data: data/notification-settings.js.
import { myNotifications, setMuted, setBellMode } from "../../../assets/js/data/notification-settings.js";
import OwnPage from "../ui/OwnPage.jsx";
import { Card, Pill } from "../components/Layout.jsx";
import { Switch } from "../components/Form.jsx";
import { Segmented } from "../components/Controls.jsx";
import { useToast } from "../ui/Toast.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { MY_NOTIFICATIONS } from "../routes.js";
import { EventRow } from "../ui/ad2.jsx";
import AccountTabs from "../ui/AccountTabs.jsx";

function Content() {
  const { userId } = useSession();
  const toast = useToast();
  const mine = useData(() => myNotifications(userId), [userId]);
  const done = (r, words) => { if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(words, "success"); };
  if (!mine) return null;
  return (
    <div className="a2-page">
      <div className="page-header">
        <div>
          <h1>My account</h1>
          <p className="page-header__subtitle">What shows in your bell</p>
        </div>
      </div>
      <AccountTabs current={MY_NOTIFICATIONS} />
      <Card id="mn-look" title="How the bell shows updates">
        <div className="a2-look">
          <p className="a2-help" id="mn-look-help">A list names each update. Counts show one line for each kind. Approvals waiting for you are always listed.</p>
          <Segmented label="How the bell shows updates" options={[{ value: "list", label: "List" }, { value: "count", label: "Counts only" }]} value={mine.bellMode} onChange={(v) => done(setBellMode(userId, v), v === "count" ? "Your bell shows counts." : "Your bell lists each update.")} />
        </div>
      </Card>
      <Card id="mn-events" title="What shows in your bell" meta="For you only">
        <ul className="a2-events">
          {mine.events.map((e) => (
            <EventRow key={e.id} {...e}>
              {e.off ? <Pill>Off for everyone</Pill>
                : <Switch id={`mn-${e.id}`} label={<><span className="a2-sr">{`${e.label}: `}</span>{e.muted ? "Muted" : "On"}</>} checked={!e.muted} onChange={(v) => done(setMuted(userId, e.id, !v), v ? `${e.label} show in your bell again.` : `${e.label} muted for you.`)} />}
            </EventRow>
          ))}
        </ul>
        <p className="a2-help a2-foot">Muting only changes your bell: nothing is lost, and the pages still show everything. E-mail comes with the server.</p>
      </Card>
    </div>
  );
}

export default function MyNotifications() {
  return <OwnPage page={MY_NOTIFICATIONS} title="My notifications"><Content /></OwnPage>;
}