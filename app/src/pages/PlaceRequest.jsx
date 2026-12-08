// CI2: Check-in place requests (account/place-request.html), the app's own page, for anyone signed in; a child of My locations (its back link).
//   Ask for a temporary place   a name, the first and last day, a reason: the manager approves (HR for someone nobody manages); it is offered in
//                               the check-in picker only on those days, and its location is saved at the first check-in there
//   Ask to change a location    a saved place (Home, or a temporary place) and a reason: the manager approves, then IT sets the new location
//                               (or asks for a capture at the next check-in, 7 days); one open request per place
//   Your requests               each one's state in plain words; a change opens on its own (?id=PC-n: ui/places.jsx PlaceChangePanel)
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { requestTemporaryPlace, cancelTemporaryPlace, requestPlaceChange, homePlaceOf, temporaryPlacesOf, placeChangesOf, CHANGE_WORDS, TEMP_MAX_DAYS } from "../../../assets/js/data/saved-places.js";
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

const TEMP_WORDS = { pending: "Waiting for your manager", approved: "Approved: saved at your first check-in there", saved: "Approved and saved", voided: "Location rejected by HR: ask for a change", declined: "Not approved", cancelled: "Cancelled" };
const dates = (p) => (p.from === p.to ? formatDay(p.from) : `${formatDay(p.from)} to ${formatDay(p.to)}`);

function TemporaryForm() {
  const { userId } = useSession();
  const toast = useToast();
  const today = officeNow().date;
  const blank = { name: "", from: today, to: today, reason: "" };
  const [f, setF] = useState(blank);
  const [error, setError] = useState(null);
  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); setError(null); };
  const send = (e) => {
    e.preventDefault();
    const r = requestTemporaryPlace(userId, f);
    if (!r.ok) { setError(r); document.getElementById(`tp-${r.field ?? "name"}`)?.focus(); return; }
    bump(); setF(blank); toast("Sent to your manager. You can check in there once it is approved.", "success");
  };
  const err = (k) => (error?.field === k ? <span className="form-error" id={`tp-${k}-error`}>{error.error}</span> : null);
  const by = (k) => (error?.field === k ? `tp-${k}-error` : undefined);
  return (
    <Card id="temp-request" title="Ask for a temporary place" meta={`Up to ${TEMP_MAX_DAYS} days`}>
      <form noValidate onSubmit={send} className="form">
        <div className="form-field"><label className="form-label form-label--required" htmlFor="tp-name">Name of the place</label>
          <input className="input" id="tp-name" maxLength={60} placeholder="e.g. Client site, Pune" value={f.name} onChange={set("name")} aria-describedby={by("name")} />{err("name")}</div>
        <div className="form-grid">
          <div className="form-field"><label className="form-label form-label--required" htmlFor="tp-from">First day</label>
            <input className="input" id="tp-from" type="date" min={today} value={f.from} onChange={set("from")} aria-describedby={by("from")} />{err("from")}</div>
          <div className="form-field"><label className="form-label form-label--required" htmlFor="tp-to">Last day</label>
            <input className="input" id="tp-to" type="date" min={f.from || today} value={f.to} onChange={set("to")} aria-describedby={by("to")} />{err("to")}</div>
        </div>
        <div className="form-field"><label className="form-label form-label--required" htmlFor="tp-reason">Reason</label>
          <textarea className="textarea" id="tp-reason" maxLength={300} value={f.reason} onChange={set("reason")} aria-describedby={by("reason") ?? "tp-reason-hint"} />
          <span className="form-hint" id="tp-reason-hint">Your manager decides. Its location is saved the first time you check in there.</span>{err("reason")}</div>
        {error && !error.field && <p className="form-error" role="alert">{error.error}</p>}
        <div><button className="btn btn--primary" type="submit" id="tp-send">Send request</button></div>
      </form>
    </Card>
  );
}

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
    return { temps: temporaryPlacesOf(userId).slice().reverse(), changes: placeChangesOf(userId, today).slice().reverse() };
  }, [userId]);
  const cancel = (id) => { const r = cancelTemporaryPlace(userId, id); if (r.ok) { bump(); toast("Request cancelled.", "success"); } else toast(r.error, "danger"); };
  if (!d.temps.length && !d.changes.length) return <Card id="place-requests" title="Your requests"><p className="text-muted" id="place-requests-none">You haven't asked for a place or a change yet.</p></Card>;
  return (
    <Card id="place-requests" title="Your requests">
      <div className="table-wrap"><table className="table pl-requests">
        <thead><tr><th scope="col">Request</th><th scope="col">Place</th><th scope="col">Where it stands</th><th scope="col"><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {d.temps.map((p) => (
            <tr key={p.id} data-temp-request={p.id}>
              <td>{`${p.id}: temporary place`}<small>{dates(p)}</small></td><td>{p.name}</td><td>{tempWaitWords(p) ?? TEMP_WORDS[p.state] ?? p.state}</td>
              <td>{p.state === "pending" && <button className="btn btn--sm" type="button" onClick={() => cancel(p.id)}>Cancel</button>}</td>
            </tr>
          ))}
          {d.changes.map((c) => (
            <tr key={c.id} data-change-request={c.id}>
              <td><Link className="link" to={`${pageUrl(PLACE_REQUEST)}?id=${c.id}`}>{`${c.id}: location change`}</Link><small>{formatDay(officeNow(Date.parse(c.createdAt)).date)}</small></td>
              <td>{c.placeName}</td><td>{CHANGE_WORDS[c.status] ?? c.status}</td><td />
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
    <PageHeader title="Check-in place requests" subtitle="Ask for a temporary place, or a change to a saved location" />
    <div className="ds-stack">
      <div className="pl-forms">
        <TemporaryForm />
        <ChangeForm places={places} />
      </div>
      <Requests />
    </div>
  </>);
}

export default function PlaceRequest() {
  return <OwnPage page={PLACE_REQUEST} title="Check-in place requests"><Content /></OwnPage>;
}