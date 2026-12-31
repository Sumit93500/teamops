// CI2: the saved check-in places in the app (data/saved-places.js, data/place-settings.js).
//   PLACE_FLOW            a temporary place or a location change waiting for the manager (the Approvals inbox, the card, the bell)
//   PlacesReview          the new locations waiting for HR's check (first captures and pinned changes): Team attendance. HR and the Admin
//                         confirm or reject; a manager sees their reports' (read only)
//   PlaceSettingsCard     HR's check-in settings: the most check-ins a day, the radius and mode of each kind of place, who completes a change
//   ExtraOffices          the offices HR adds for someone on the user form (besides their own)
//   MyPlacesCard          My locations: your Home and temporary places, what each one's state is, and your requests (to the request page)
//                         TE1 (CI3): "Set a temporary home" (only with HR's work-from-home switch; no approval) and End for one you set
//   PlaceChangePanel      one location change: who, what, its state in words; decide (the manager), set the new location (IT), cancel (you)
import { useState } from "react";
import { Link } from "react-router-dom";
import { placesToReview, decideReview, decidePlaceItem, placeChangeFor, completePlaceChange, cancelPlaceChange, homePlaceOf, temporaryPlacesOf,
  placeChangesOf, savedChoices, CHANGE_WORDS, ARM_DAYS } from "../../../assets/js/data/saved-places.js";
import { setTemporaryHome, endTemporaryHome, maySetTemporaryHome, currentTemporaryHome } from "../../../assets/js/data/saved-places.js";   // TE1 (CI3)
import { temporaryMaxDays, TEMP_DAYS_MIN, TEMP_DAYS_MAX } from "../../../assets/js/data/place-settings.js";
import { useEffect } from "react";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { Field, Input, TextArea } from "../components/Form.jsx";
import { placeSettings, savePlaceSettings, mayEditPlaceSettings, MODES_OF_PLACE, MODE_LABEL, MODE_WHAT, SESSIONS_MIN, SESSIONS_MAX, RADIUS_MIN, RADIUS_MAX,
  extraOfficesOf } from "../../../assets/js/data/place-settings.js";
import { isHomeEligible } from "../../../assets/js/data/locations-store.js";
import { placeRoute } from "../../../assets/js/data/saved-places.js";   // MG1
import { routeWords } from "../../../assets/js/data/approvers.js";
import { getOffices, officeIdOf } from "../../../assets/js/data/offices-store.js";
import { departmentChoices, getUser } from "../../../assets/js/data/store.js";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { formatDay, nameOf } from "../../../assets/js/ui/leave-view.js";
import { Card } from "../components/Layout.jsx";
import { Kv } from "../components/Form.jsx";
import { useDecision, DecisionButtons } from "../components/Decision.jsx";
import { useData, useSession, useCan } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { pageUrl, PLACE_REQUEST, IT_REQUEST } from "../routes.js";
import { useToast } from "./Toast.jsx";
import { lookOf, TYPE_WORDS } from "./placeLook.js";
import "../design/places.css";
import { StatusPill, DecisionLine } from "../components/StatusPill.jsx";
import { Select } from "../components/Kit.jsx";   // RD2 (addendum 3): the one field select

const localDay = (iso) => (iso ? officeNow(Date.parse(iso)).date : "");
const point = (p) => (p && p.lat !== null && p.lat !== undefined ? `${p.lat}, ${p.lng}` : "Not saved");
const datesOf = (p) => (p.from === p.to ? formatDay(p.from) : `${formatDay(p.from)} to ${formatDay(p.to)}`);

// ---------- the decisions ----------
export const PLACE_FLOW = {
  decide: (id, actorUserId, _role, action, note) => decidePlaceItem(actorUserId, id, action === "approve" ? "approve" : "reject", note ?? ""),
  describe: (p) => (p.kind === "temporary" ? `${nameOf(p.userId)}: temporary place "${p.name}", ${datesOf(p)} ("${p.reason}")` : `${nameOf(p.userId)}: change the location of ${p.name} ("${p.reason}")`),
  noteId: "place-note",
  labels: {
    title: "Reject the request",
    placeholder: "The employee sees this",
    question: "Approve this request?",
    approved: (r) => (String(r.record?.id).startsWith("PC-") ? "Approved. IT sets the new location next." : "Approved. They can check in there on those days."),
    rejected: "Request rejected.",
  },
};
export const placeTitle = (p) => (p.kind === "temporary" ? `Temporary place: ${nameOf(p.userId)}` : `Location change: ${nameOf(p.userId)}`);
export const placeDetails = (p) => (p.kind === "temporary" ? `${p.name}, ${datesOf(p)}: ${p.reason}` : `${p.name}: ${p.reason}`);
export const placeRows = (p) => (p.kind === "temporary" ? [["Place", p.name], ["Dates", datesOf(p)], ["Reason", p.reason], ["Then", "Saved at their first check-in there"]]
  : [["Place", p.name], ["Reason", p.reason], ["Then", "IT sets the new location, or asks for a capture at their next check-in"]]);

const REVIEW_FLOW = {
  decide: (id, actorUserId, _role, action, note) => decideReview(actorUserId, id, action === "approve" ? "confirm" : "reject", note ?? ""),
  describe: (p) => `${p.personName}: ${p.name} at ${point(p)}`,
  noteId: "place-review-note",
  labels: {
    title: "Reject the location",
    submit: "Reject",
    placeholder: "The employee sees this; they capture the place again after an approved change",
    question: "Confirm this location?",
    confirm: "Confirm",
    approved: "Location confirmed.",
    rejected: "Location rejected. The sessions that used it are flagged.",
  },
};

// ---------- the review card (Team attendance) ----------
export function PlacesReview() {
  const { userId } = useSession();
  const flow = useDecision(REVIEW_FLOW);
  const list = useData(() => placesToReview(userId), [userId]);
  if (!list.length) return null;
  return (
    <Card id="places-review" title="New locations to check" meta={`${list.length} ${list.length === 1 ? "place" : "places"}`}>
      <ul className="pl-review" aria-label="Locations waiting for a check">
        {list.map((p) => {
          const look = lookOf(p.type);
          return (
            <li className="pl-review__item" key={p.id} data-place-review={p.id} data-dom={look.dom}>
              <span className="pl-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={look.icon} /></svg></span>
              <span className="pl-review__text">
                <strong>{`${p.personName}: ${p.name}`}</strong>
                <small>{`${p.review.how === "pinned" ? "Set by IT" : "First check-in there"} on ${formatDay(localDay(p.capturedAt))}. ${point(p)}${p.accuracyM ? `, within ${p.accuracyM} m` : ""}`}</small>
              </span>
              {p.canDecide ? <DecisionButtons permission="users:edit" labels={["Reject", "Confirm"]} onReject={() => flow.reject(p)} onApprove={() => flow.approve(p)} />
                : <span className="pl-review__who">HR checks it</span>}
            </li>
          );
        })}
      </ul>
      {flow.modal}
    </Card>
  );
}

// ---------- HR's settings ----------
const TYPES3 = [["office", "Offices"], ["home", "Home"], ["temporary", "Temporary places"]];
export function PlaceSettingsCard() {
  const { userId } = useSession();
  const toast = useToast();
  const may = mayEditPlaceSettings(userId);
  const saved = useData(() => ({ ...placeSettings(), temporaryMaxDays: temporaryMaxDays() }), []);   // TE1: the longest temporary home beside them
  const [f, setF] = useState(null);
  const [error, setError] = useState(null);
  if (!may) return null;
  const v = f ?? { maxSessions: String(saved.maxSessions), radius: { office: saved.radius.office === null ? "" : String(saved.radius.office), home: String(saved.radius.home), temporary: String(saved.radius.temporary) },
    mode: { ...saved.mode }, manageDepartment: saved.manageDepartment ?? "", temporaryMaxDays: String(saved.temporaryMaxDays) };
  const set = (path, value) => { setError(null); setF(() => { const n = JSON.parse(JSON.stringify(v)); if (path.length === 1) n[path[0]] = value; else n[path[0]][path[1]] = value; return n; }); };
  const save = (e) => {
    e.preventDefault();
    const r = savePlaceSettings(userId, { maxSessions: v.maxSessions, radius: v.radius, mode: v.mode, manageDepartment: v.manageDepartment,
      ...(v.temporaryMaxDays !== String(saved.temporaryMaxDays) ? { temporaryMaxDays: v.temporaryMaxDays === "" ? NaN : Number(v.temporaryMaxDays) } : {}) });
    if (!r.ok) { setError(r); document.getElementById(`pls-${r.field ?? "max"}`)?.focus(); return; }
    setF(null); bump(); toast("Check-in settings saved.", "success");
  };
  const err = (field) => (error?.field === field ? <span className="form-error" id={`pls-${field}-error`}>{error.error}</span> : null);
  return (
    <Card id="place-settings" title="Check-in settings" meta="HR">
      <form className="pl-settings" noValidate onSubmit={save}>
        <div className="form-field">
          <label className="form-label" htmlFor="pls-maxSessions">Most check-ins a day</label>
          <input className="input" id="pls-maxSessions" type="number" min={SESSIONS_MIN} max={SESSIONS_MAX} value={v.maxSessions} onChange={(e) => set(["maxSessions"], e.target.value)} aria-describedby="pls-max-hint" />
          <span className="form-hint" id="pls-max-hint">Each check-out can be followed by another check-in, up to this many a day.</span>
          {err("maxSessions")}
        </div>
        <div className="form-field">
          <label className="form-label" htmlFor="pls-temporaryMaxDays">Longest temporary home (days)</label>
          <input className="input" id="pls-temporaryMaxDays" type="number" min={TEMP_DAYS_MIN} max={TEMP_DAYS_MAX} value={v.temporaryMaxDays} onChange={(e) => set(["temporaryMaxDays"], e.target.value)} aria-describedby="pls-temp-hint" />
          <span className="form-hint" id="pls-temp-hint">How long after its start a temporary home someone sets may last. They set it themselves, with no approval.</span>
          {err("temporaryMaxDays")}
        </div>
        <div className="table-wrap"><table className="table pl-settings__table" data-export-exempt="a settings form" data-filter-exempt="a settings form">
          <caption className="sr-only">Radius and mode of each kind of place</caption>
          <thead><tr><th scope="col">Place</th><th scope="col">Radius (m)</th><th scope="col">Outside the radius</th></tr></thead>
          <tbody>
            {TYPES3.map(([type, label]) => (
              <tr key={type}>
                <th scope="row">{label}{type === "office" && <small>Blank: each office's own</small>}</th>
                <td data-label="Radius (m)">
                  <input className="input input--sm" id={`pls-radius-${type}`} type="number" min={RADIUS_MIN} max={RADIUS_MAX} aria-label={`${label}: radius in metres`} placeholder={type === "office" ? "Own" : ""}
                    value={v.radius[type]} onChange={(e) => set(["radius", type], e.target.value)} />
                  {err(`radius-${type}`)}
                </td>
                <td data-label="Outside the radius">
                  <Select className="select select--sm" id={`pls-mode-${type}`} aria-label={`${label}: outside the radius`} value={v.mode[type]} onChange={(e) => set(["mode", type], e.target.value)}>
                    {MODES_OF_PLACE.map((m) => <option key={m} value={m}>{MODE_LABEL[m]}</option>)}
                  </Select>
                  <span className="form-hint pl-mode-what" id={`pls-mode-${type}-what`}>{MODE_WHAT[v.mode[type]] ?? ""}</span>{/* RT4a */}
                  {err(`mode-${type}`)}
                </td>
              </tr>
            ))}
          </tbody>
        </table></div>
        <ul className="form-hint pl-modes" id="pls-modes">{MODES_OF_PLACE.map((m) => <li key={m} data-mode={m}>{MODE_WHAT[m]}</li>)}</ul>{/* RT4a: one plain line a mode */}
        <div className="form-field">
          <label className="form-label" htmlFor="pls-manageDepartment">Who sets a new location after a change is approved</label>
          <Select className="select" id="pls-manageDepartment" value={v.manageDepartment} onChange={(e) => set(["manageDepartment"], e.target.value)}>
            <option value="">IT (on the IT desk)</option>
            {departmentChoices().filter((d) => d.code !== "IT" && d.active !== false).map((d) => <option key={d.code} value={d.code}>{`IT, and ${d.name}`}</option>)}
          </Select>
          {err("manageDepartment")}
        </div>
        <div className="btn-group"><button className="btn btn--primary" type="submit" id="pls-save">Save settings</button>{f && <button className="btn" type="button" onClick={() => { setF(null); setError(null); }}>Undo changes</button>}</div>
      </form>
    </Card>
  );
}

// ---------- the user form's extra offices ----------
// value: [officeId]; onChange(list). The person's own office isn't offered (it is theirs already).
export function ExtraOffices({ userId, ownOffice, value, onChange, disabled }) {
  const offices = getOffices().filter((o) => o.active !== false && o.id !== (ownOffice ?? officeIdOf(userId)));
  if (!offices.length) return null;
  const toggle = (id) => onChange(value.includes(id) ? value.filter((x) => x !== id) : [...value, id]);
  return (
    <fieldset className="pl-extra" id="extra-offices" disabled={disabled || undefined} aria-describedby="extra-offices-hint">
      <legend className="ds-field__label">Also checks in at</legend>
      <div className="pl-extra__list">
        {offices.map((o) => (
          <label key={o.id} className="pl-extra__chip" data-dom={lookOf(o.type === "head" ? "head" : "branch").dom}>
            <input type="checkbox" checked={value.includes(o.id)} onChange={() => toggle(o.id)} data-extra-office={o.id} />
            <span>{o.name}</span>
          </label>
        ))}
      </div>
      <span className="ds-field__helper" id="extra-offices-hint">{disabled ? "Only HR or an Admin can change this." : "Offices they may also check in from, besides their own."}</span>
    </fieldset>
  );
}
export const extraOfficesStart = (userId) => (userId ? extraOfficesOf(userId) : []);

// ---------- My locations ----------
// MG1: a pending request names who it waits for when that isn't simply the manager (a manager further up, a delegate, HR)
export const tempWaitWords = (p) => { if (p.state !== "pending") return null; const r = placeRoute(p); return r.approverId && r.via === "manager" && !r.escalated ? "Waiting for your manager" : `Waiting for ${routeWords(r, "HR")}`; };
const TEMP_WORDS = { pending: "Waiting for your manager", approved: "Approved: saved at your first check-in there", saved: "Saved", voided: "Location rejected: ask for a change", declined: "Not approved", cancelled: "Cancelled" };
// TE1 (CI3): a temporary home the person set (origin "self") is ready at once: nobody approves it
const SELF_WORDS = { approved: "Ready: saved at your first check-in there", saved: "Saved", voided: "Location rejected by HR: ask for a change", cancelled: "Ended before it started" };
const tempWords = (p) => (p.origin === "self" ? SELF_WORDS[p.state] ?? p.state : tempWaitWords(p) ?? TEMP_WORDS[p.state] ?? p.state);
const LIVE = ["approved", "saved", "voided"];

// TE1 (CI3): the form: a name (a PG, for example), the first and last day (at most HR's days after the start) and a short reason
function TempHomeForm({ onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const today = officeNow().date;
  const most = temporaryMaxDays();
  const [f, setF] = useState({ name: "", from: today, to: "", reason: "" });
  const [error, setError] = useState(null);
  const err = (field) => (error?.field === field ? error.error : null);
  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); setError(null); };
  const save = (e) => {
    e.preventDefault();
    const r = setTemporaryHome(userId, f, today);
    if (!r.ok) { setError(r); document.getElementById(`temp-home-${r.field ?? "name"}`)?.focus(); return; }
    bump();
    toast(`${r.record.name} is set. Pick it in Check in from on its days: your first check-in there saves its location, and HR checks it.`, "success");
    onDone();
  };
  return (
    <form id="temp-home-form" className="ds-stack" noValidate onSubmit={save}>
      <p className="ds-hint" id="temp-home-how">No approval is needed. It shows in Check in from between its dates; its location is saved at your first check-in there (50 m accuracy or better). You can end it early, but not change it.</p>
      <div className="ds-form-grid">
        <Field id="temp-home-name" label="Name" required full hint="For example PG, or the guest house's name" error={err("name")}>
          <Input id="temp-home-name" type="text" maxLength={60} value={f.name} error={err("name")} onChange={set("name")} />
        </Field>
        <Field id="temp-home-from" label="From" required error={err("from")}>
          <Input id="temp-home-from" type="date" min={today} value={f.from} error={err("from")} onChange={set("from")} />
        </Field>
        <Field id="temp-home-to" label="To" required hint={`At most ${most} days after the start`} error={err("to")}>
          <Input id="temp-home-to" type="date" min={f.from || today} value={f.to} error={err("to")} onChange={set("to")} />
        </Field>
        <Field id="temp-home-reason" label="Reason" required full hint="A short reason, up to 200 characters" error={err("reason")}>
          <TextArea id="temp-home-reason" rows={2} maxLength={200} value={f.reason} error={err("reason")} onChange={set("reason")} />
        </Field>
      </div>
    </form>
  );
}

export function MyPlacesCard() {
  const { userId } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const d = useData(() => {
    const today = officeNow().date;
    return { eligible: isHomeEligible(userId), home: homePlaceOf(userId), temps: temporaryPlacesOf(userId).filter((p) => p.to >= today || p.state === "pending"), changes: placeChangesOf(userId, today).slice().reverse().slice(0, 6),
      choices: savedChoices(userId, today), today, maySet: maySetTemporaryHome(userId), current: currentTemporaryHome(userId, today) };
  }, [userId]);
  const homeHint = d.choices.find((c) => c.ref === "home")?.hint;
  const [open, setOpen] = useState(false);
  // the check-in picker's link lands here (#set-temporary-home): it opens the form
  useEffect(() => { if (window.location.hash === "#set-temporary-home" && d.maySet && !d.current) setOpen(true); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  const end = async (p) => {
    const started = p.from <= d.today;
    if (!(await confirm({ message: started ? `End ${p.name}?\nToday is its last day: from tomorrow it isn't offered in Check in from.` : `End ${p.name}?\nIt hasn't started: it is cancelled.`, confirmLabel: "End it", danger: true }))) return;
    const r = endTemporaryHome(userId, p.id, d.today);
    if (!r.ok) { toast(r.error, "danger"); return; }
    bump();
    toast(started ? `${p.name} ends today.` : `${p.name} is cancelled.`, "success");
  };
  return (
    <Card id="my-places" title="Check-in places" meta="Home and temporary places" actions={<Link className="btn btn--sm" id="my-places-request" to={pageUrl(PLACE_REQUEST)}>Ask for a location change</Link>}>
      <ul className="pl-list">
        <li className="pl-list__item" data-dom={lookOf("home").dom} id="my-places-home">
          <span className="pl-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={lookOf("home").icon} /></svg></span>
          <span className="pl-list__text"><strong>Home</strong><small>{d.eligible ? homeHint ?? "Not saved yet, will be captured" : "Not on: HR turns on working from home"}</small></span>
          {d.eligible && d.home?.lat !== null && d.home?.lat !== undefined && <span className="pl-list__meta">{point(d.home)}</span>}
        </li>
        {d.temps.map((p) => (
          <li className="pl-list__item" key={p.id} data-dom={lookOf("temporary").dom} data-temp-place={p.id}>
            <span className="pl-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d={lookOf("temporary").icon} /></svg></span>
            <span className="pl-list__text"><strong>{p.name}</strong><small>{`${datesOf(p)}. ${tempWords(p)}`}</small></span>
            {p.origin === "self" && LIVE.includes(p.state) && !(p.from <= d.today && p.to === d.today) && (
              <button type="button" className="ds-btn ds-btn--sm" data-end-temp={p.id} onClick={() => end(p)} aria-label={`End ${p.name}`}>End</button>
            )}
          </li>
        ))}
      </ul>
      {d.maySet && (
        <div className="pl-ask" id="my-places-ask">
          <p className="pl-ask__how">Staying somewhere else for a while, like a PG? Set a temporary home: no approval needed, and it shows in Check in from between its dates.</p>
          <button type="button" className="ds-btn ds-btn--primary" id="set-temporary-home" disabled={Boolean(d.current)} aria-describedby={d.current ? "set-temporary-why" : undefined} onClick={() => setOpen(true)}>Set a temporary home</button>
          {d.current && <p className="ds-hint" id="set-temporary-why">{d.current.state === "pending" ? `Your request for ${d.current.name} is still waiting: one temporary place at a time.` : `You have ${d.current.name} until ${formatDay(d.current.to)}: end it to set another.`}</p>}
        </div>
      )}
      {d.changes.length > 0 && (
        <>
          <h3 className="pl-sub">Location changes you asked for</h3>
          <ul className="pl-list pl-list--plain">
            {d.changes.map((c) => (
              <li key={c.id} className="pl-list__item" data-place-change={c.id}>
                <span className="pl-list__text"><Link className="link" to={`${pageUrl(PLACE_REQUEST)}?id=${c.id}`}>{`${c.id}: ${c.placeName}`}</Link><small>{CHANGE_WORDS[c.status] ?? c.status}</small></span>
              </li>
            ))}
          </ul>
        </>
      )}
      <Modal open={open} onClose={() => setOpen(false)} id="temp-home-modal" title="Set a temporary home" desc="Where you stay for a while: a PG, a guest house, family."
        footer={<><button type="button" className="ds-btn" onClick={() => setOpen(false)}>Cancel</button><button type="submit" form="temp-home-form" className="ds-btn ds-btn--primary" id="temp-home-save">Set it</button></>}>
        {open && <TempHomeForm onDone={() => setOpen(false)} />}
      </Modal>
    </Card>
  );
}

// ---------- one location change ----------
export function PlaceChangePanel({ changeId }) {
  const { userId } = useSession();
  const toast = useToast();
  const flow = useDecision(PLACE_FLOW);
  const c = useData(() => placeChangeFor(userId, changeId), [userId, changeId]);
  const [how, setHow] = useState("capture");
  const [lat, setLat] = useState(""), [lng, setLng] = useState(""), [note, setNote] = useState("");
  const [error, setError] = useState(null);
  if (!c) return <Card id="place-change" title="Location change"><p className="text-muted" id="place-change-none">This request doesn't exist, or you can't see it.</p></Card>;
  const complete = (e) => {
    e.preventDefault();
    const r = completePlaceChange(userId, c.id, { how, lat, lng, note });
    if (!r.ok) { setError(r); document.getElementById(r.field === "lat" ? "pc-lat" : r.field === "how" ? "pc-how-pin" : "pc-note")?.focus(); return; }
    bump(); toast(how === "pin" ? "New location set. HR checks it." : `Done: the location is captured at their next check-in there (within ${ARM_DAYS} days).`, "success");
  };
  const cancel = () => { const r = cancelPlaceChange(userId, c.id); if (r.ok) { bump(); toast("Request cancelled.", "success"); } else toast(r.error, "danger"); };
  const rows = [["Request", c.id], ["Employee", c.personName], ["Place", `${c.placeName} (${TYPE_WORDS[c.placeType] ?? c.placeType})`], ["Reason", c.reason], ["Now", point(c.from)],
    ...(c.to ? [["New location", point(c.to)]] : []), ...(c.armedUntil ? [["Capture by", formatDay(c.armedUntil)]] : []), ["Asked", formatDay(localDay(c.createdAt))],
    ...(c.itRequestId ? [["IT request", <Link key="it" className="link" to={`${pageUrl(IT_REQUEST)}?id=${c.itRequestId}`}>{c.itRequestId}</Link>]] : [])];
  return (
    <Card id="place-change" title={`Location change: ${c.placeName}`} meta={c.words}>
      <p className="pl-status" data-status={c.status}><StatusPill value={c.status} module="place" quiet /><span id="place-change-status">{c.words}</span></p>
      <DecisionLine value={c.status} module="place" history={c.history} nameOf={(x) => getUser(x)?.name ?? x} dayOf={(x) => formatDay(localDay(x))} />
      <Kv id="place-change-kv" rows={rows} />
      {c.canDecide && <div className="pl-actions"><DecisionButtons permission="places:approve" onReject={() => flow.reject({ ...c, kind: "change", name: c.placeName })} onApprove={() => flow.approve({ ...c, kind: "change", name: c.placeName })} /></div>}
      {c.canComplete && (
        <form className="pl-complete" id="place-complete" noValidate onSubmit={complete}>
          <fieldset className="pl-complete__how">
            <legend className="form-label">Set the new location</legend>
            <label className="pl-radio"><input type="radio" name="pc-how" id="pc-how-capture" value="capture" checked={how === "capture"} onChange={() => setHow("capture")} /> {`Capture it at their next check-in there (within ${ARM_DAYS} days)`}</label>
            <label className="pl-radio"><input type="radio" name="pc-how" id="pc-how-pin" value="pin" checked={how === "pin"} onChange={() => setHow("pin")} /> Pin it now</label>
          </fieldset>
          {how === "pin" && (
            <div className="form-grid">
              <div className="form-field"><label className="form-label form-label--required" htmlFor="pc-lat">Latitude</label><input className="input" id="pc-lat" inputMode="decimal" value={lat} onChange={(e) => { setLat(e.target.value); setError(null); }} /></div>
              <div className="form-field"><label className="form-label form-label--required" htmlFor="pc-lng">Longitude</label><input className="input" id="pc-lng" inputMode="decimal" value={lng} onChange={(e) => { setLng(e.target.value); setError(null); }} /></div>
            </div>
          )}
          <div className="form-field">
            <label className="form-label form-label--required" htmlFor="pc-note">Note</label>
            <textarea className="textarea" id="pc-note" maxLength={200} value={note} onChange={(e) => { setNote(e.target.value); setError(null); }} placeholder="Kept with the request and the audit trail" />
          </div>
          {error && <p className="form-error" id="pc-error" role="alert">{error.error}</p>}
          <button className="btn btn--primary" type="submit" id="pc-save">Set location</button>
        </form>
      )}
      {c.canCancel && <div className="pl-actions"><button className="btn btn--sm" type="button" id="pc-cancel" onClick={cancel}>Cancel request</button></div>}
      {flow.modal}
    </Card>
  );
}
export const changeWords = (c) => CHANGE_WORDS[c.status] ?? c.status;
export const personName = (id) => getUser(id)?.name ?? id;