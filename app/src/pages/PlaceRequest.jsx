// CI2: Check-in place requests (account/place-request.html), the app's own page, for anyone signed in; a child of My locations (its back link).
//   TE1 (CI3): asking for a temporary place is gone: a temporary home is set on My locations, with no approval. Requests made before stay
//   listed here (one still waiting can be cancelled) and are decided as before.
//   Ask to change a location    a saved place (Home, or a temporary place) and a reason: the manager approves, then IT sets the new location
//                               (or asks for a capture at the next check-in, 7 days); one open request per place
//   Your requests               each one's state in plain words; a change opens on its own (?id=PC-n: ui/places.jsx PlaceChangePanel)
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { cancelTemporaryPlace, requestPlaceChange, homePlaceOf, temporaryPlacesOf, placeChangesOf, CHANGE_WORDS } from "../../../assets/js/data/saved-places.js";
import { isHomeEligible } from "../../../assets/js/data/locations-store.js";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card } from "../components/Layout.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { pageUrl, PLACE_REQUEST } from "../routes.js";
import { useToast } from "../ui/Toast.jsx";
import { PlaceChangePanel, tempWaitWords } from "../ui/places.jsx";   // MG1: tempWaitWords
import { Link } from "react-router-dom";
import "../design/places.css";
import { StatusPill } from "../components/StatusPill.jsx";

const TEMP_WORDS = { pending: "Waiting for your manager", approved: "Approved: saved at your first check-in there", saved: "Approved and saved", voided: "Location rejected by HR: ask for a change", declined: "Not approved", cancelled: "Cancelled" };
const dates = (p) => (p.from === p.to ? formatDay(p.from) : `${formatDay(p.from)} to ${formatDay(p.to)}`);

function ChangeForm({ places }) {
  const { userId } = useSession();
  const toast = useToast();
  const [placeId, setPlaceId] = useState("");
  const [reason, setReason] = useState("");
  const [error, setError] = useState(null);
  const chosen = placeId || places[0]?.id || "";
  const send = (e) => {
    e.preventDefault();
    const r = requestPlaceChange(userId, chosen, reason);
    if (!r.ok) { setError(r); document.getElementById(r.field === "reason" ? "pc-reason" : "pc-place")?.focus(); return; }
    bump(); setReason(""); toast("Sent to your manager. Then IT sets the new location.", "success");
  };
  return (
    <Card id="change-request" title="Ask to change a saved location">
      {places.length === 0 ? <p className="text-muted" id="pc-none">No saved place to change yet. A place is saved the first time you check in there.</p> : (
        <form noValidate onSubmit={send} className="form">
          <div className="form-field"><label className="form-label form-label--required" htmlFor="pc-place">Place</label>
            <select className="select" id="pc-place" value={chosen} onChange={(e) => { setPlaceId(e.target.value); setError(null); }} aria-describedby={error?.field === "placeId" ? "pc-place-error" : undefined}>
              {places.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
            {error?.field === "placeId" && <span className="form-error" id="pc-place-error">{error.error}</span>}</div>
          <div className="form-field"><label className="form-label form-label--required" htmlFor="pc-reason">Reason</label>
            <textarea className="textarea" id="pc-reason" maxLength={300} placeholder="e.g. I moved house" value={reason} onChange={(e) => { setReason(e.target.value); setError(null); }} aria-describedby={error?.field === "reason" ? "pc-reason-error" : "pc-reason-hint"} />
            <span className="form-hint" id="pc-reason-hint">Your manager approves; then IT sets the new location or asks for it at your next check-in there.</span>
            {error?.field === "reason" && <span className="form-error" id="pc-reason-error">{error.error}</span>}</div>
          {error && error.field !== "placeId" && error.field !== "reason" && <p className="form-error" role="alert">{error.error}</p>}
          <div><button className="btn btn--primary" type="submit" id="pc-send">Send request</button></div>
        </form>
      )}
    </Card>
  );
}

function Requests() {
  const { userId } = useSession();
  const toast = useToast();
  const d = useData(() => {
    const today = officeNow().date;
    return { temps: temporaryPlacesOf(userId).filter((p) => p.origin !== "self").reverse(), changes: placeChangesOf(userId, today).slice().reverse() };   // TE1: requests only
  }, [userId]);
  const cancel = (id) => { const r = cancelTemporaryPlace(userId, id); if (r.ok) { bump(); toast("Request cancelled.", "success"); } else toast(r.error, "danger"); };
  if (!d.temps.length && !d.changes.length) return <Card id="place-requests" title="Your requests"><p className="text-muted" id="place-requests-none">You haven't asked for a place or a change yet.</p></Card>;
  return (
    <Card id="place-requests" title="Your requests">
      <div className="table-wrap"><table className="table pl-requests" data-export-exempt="the person's own place requests, drawn by hand (parked: move to the shared Table)" data-filter-exempt="the person's own place requests, drawn by hand (parked: move to the shared Table)">
        <thead><tr><th scope="col">Request</th><th scope="col">Place</th><th scope="col">Where it stands</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {d.temps.map((p) => (
            <tr key={p.id} data-temp-request={p.id}>
              <td>{`${p.id}: temporary place`}<small>{dates(p)}</small></td><td>{p.name}</td><td><StatusPill value={p.state} quiet />{tempWaitWords(p) ?? TEMP_WORDS[p.state] ?? p.state}</td>
              <td>{p.state === "pending" && <button className="btn btn--sm" type="button" onClick={() => cancel(p.id)}>Cancel</button>}</td>
            </tr>
          ))}
          {d.changes.map((c) => (
            <tr key={c.id} data-change-request={c.id}>
              <td><Link className="link" to={`${pageUrl(PLACE_REQUEST)}?id=${c.id}`}>{`${c.id}: location change`}</Link><small>{formatDay(officeNow(Date.parse(c.createdAt)).date)}</small></td>
              <td>{c.placeName}</td><td><StatusPill value={c.status} module="place" quiet />{CHANGE_WORDS[c.status] ?? c.status}</td><td />
            </tr>
          ))}
        </tbody>
      </table></div>
    </Card>
  );
}

function Content() {
  const { userId } = useSession();
  const [params] = useSearchParams();
  const id = params.get("id");
  const places = useData(() => {
    const out = [];
    const h = homePlaceOf(userId);
    if (isHomeEligible(userId) && h && ["saved", "voided"].includes(h.state)) out.push({ id: h.id, label: "Home" });
    for (const p of temporaryPlacesOf(userId)) if (["saved", "voided"].includes(p.state) && p.to >= officeNow().date) out.push({ id: p.id, label: `${p.name} (${dates(p)})` });
    return out;
  }, [userId]);
  if (id) {
    return (<>
      <PageHeader title="Location change" subtitle="Where this request stands, in plain words" />
      <PlaceChangePanel changeId={id} />
    </>);
  }
  return (<>
    <PageHeader title="Check-in place requests" subtitle="Ask for a change to a saved location" />
    <div className="ds-stack">
      <div className="pl-forms">
        <ChangeForm places={places} />
      </div>
      <Requests />
    </div>
  </>);
}

export default function PlaceRequest() {
  return <OwnPage page={PLACE_REQUEST} title="Check-in place requests"><Content /></OwnPage>;
}