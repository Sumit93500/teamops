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
import Table from "../components/Table.jsx";   // Round B: Your requests on the shared Table
import { Select } from "../components/Kit.jsx";   // RD2 (addendum 3): the one field select
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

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
      {places.length === 0 ? <EmptyLine className="text-muted" id="pc-none">No saved place to change yet. A place is saved the first time you check in there.</EmptyLine> : (
        <form noValidate onSubmit={send} className="form">
          <div className="form-field"><label className="form-label form-label--required" htmlFor="pc-place">Place</label>
            <Select className="select" id="pc-place" value={chosen} onChange={(e) => { setPlaceId(e.target.value); setError(null); }} aria-describedby={error?.field === "placeId" ? "pc-place-error" : undefined}>
              {places.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </Select>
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
  // Round B: the requests on the shared Table (Filters, Columns, Export; cards on a phone), the same cells as the hand-drawn table
  const rows = [...d.temps.map((p) => ({ ...p, rk: "temp" })), ...d.changes.map((c) => ({ ...c, rk: "change" }))];
  const words = (r) => (r.rk === "temp" ? tempWaitWords(r) ?? TEMP_WORDS[r.state] ?? r.state : CHANGE_WORDS[r.status] ?? r.status);
  const columns = [
    { key: "request", label: "Request", csv: (r) => (r.rk === "temp" ? `${r.id}: temporary place` : `${r.id}: location change`), filter: "text",
      render: (r) => (r.rk === "temp" ? <>{`${r.id}: temporary place`}<small>{dates(r)}</small></>
        : <><Link className="link" to={`${pageUrl(PLACE_REQUEST)}?id=${r.id}`}>{`${r.id}: location change`}</Link><small>{formatDay(officeNow(Date.parse(r.createdAt)).date)}</small></>) },
    { key: "place", label: "Place", csv: (r) => (r.rk === "temp" ? r.name : r.placeName), render: (r) => (r.rk === "temp" ? r.name : r.placeName) },
    { key: "status", label: "Where it stands", csv: words,
      render: (r) => (r.rk === "temp" ? <><StatusPill value={r.state} quiet />{words(r)}</> : <><StatusPill value={r.status} module="place" quiet />{words(r)}</>) },
    { key: "actions", label: <span className="sr-only">Actions</span>, actions: true,
      render: (r) => (r.rk === "temp" && r.state === "pending" ? <button className="btn btn--sm" type="button" onClick={() => cancel(r.id)}>Cancel</button> : null) },
  ];
  return (
    <Card id="place-requests" title="Your requests">
      <Table bare tableClass="table pl-requests" filterKey="place-requests" exportName="place-requests" exportTitle="Your check-in place requests" columns={columns} rows={rows}
        rowKey={(r) => r.id} rowProps={(r) => (r.rk === "temp" ? { "data-temp-request": r.id } : { "data-change-request": r.id })} pager={false} />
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