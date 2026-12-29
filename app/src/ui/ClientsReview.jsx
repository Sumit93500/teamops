// CI1: the clients people typed in on a client visit (data/clients.js: provisional, flagged for review). The manager of the person who added one,
// HR and the Admin (visits:view-all) see them here on Team visits and confirm each (the name is then a client like the others).
import { localDayOf } from "../../../assets/js/data/day-text.js";   // QA-FIX 45: the local day, not the UTC one
import { clientsToReview, confirmClient } from "../../../assets/js/data/clients.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { Card } from "../components/Layout.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";

export default function ClientsReview() {
  const { userId } = useSession();
  const toast = useToast();
  const list = useData(() => clientsToReview(userId), [userId]);
  if (!list.length) return null;
  const confirm = (c) => { const r = confirmClient(userId, c.id); if (r.ok) { bump(); toast(`${c.name} is now a client on the list.`, "success"); } else toast(r.error, "danger"); };
  return (
    <Card id="clients-review" title="New clients to review" meta={`${list.length} ${list.length === 1 ? "client" : "clients"}`}>
      <ul className="visit-onsite" aria-label="Clients added on a visit">
        {list.map((c) => (
          <li className="visit-onsite__item" key={c.id}>
            <strong>{c.name}</strong><small>Added by {c.addedByName} on {formatDay(localDayOf(c.addedAt))}</small>
            <button type="button" className="ds-btn ds-btn--sm" data-confirm-client={c.id} onClick={() => confirm(c)}>Confirm</button>
          </li>
        ))}
      </ul>
    </Card>
  );
}