// EN1: company events (data/company-events.js): what is coming with your answer, and HR's list with its counts.
import { useState } from "react";
import { Link } from "react-router-dom";
import { eventsFor, rsvp, saveEvent, publishEvent, cancelEvent, deleteEvent, allEvents, RSVP_ANSWERS, EVENT_STATUS } from "../../../assets/js/data/company-events.js";
import { mayManageEngagement } from "../../../assets/js/data/engagement-common.js";
import { audienceChoices } from "../../../assets/js/data/audience.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { addDays } from "../../../assets/js/data/holidays.js";
import { Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, Input, Select, TextArea, Switch } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { day } from "./performance.jsx";
import { CALENDAR, pageUrl } from "../routes.js";
import "../design/perf.css";
import "../design/en1.css";

const when = (e) => `${day(e.date)}, ${e.start} to ${e.endDate === e.date ? "" : `${day(e.endDate)} `}${e.end}`;

export function Upcoming() {
  const { userId } = useSession();
  const toast = useToast();
  const list = useData(() => eventsFor(userId).filter((e) => e.endDate >= todayLocal()), [userId]);
  const answer = (id, a) => { const r = rsvp(userId, id, a); if (!r.ok) return toast(r.error, "danger"); bump(); toast("Your answer is saved.", "success"); };
  return (
    <Card id="events" title="Coming up" actions={<Link className="ds-btn ds-btn--sm" to={pageUrl(CALENDAR)}>Calendar</Link>}>
      {!list.length ? <EmptyState title="No event planned." text="Company events show here and on the calendar." /> : <ul className="en-grid">{list.map((e, i) => (
        <li className="en-item" key={e.id} data-event={e.id} data-dom={e.status === "cancelled" ? "neutral" : "money"} style={{ "--i": i }}>
          <h3>{e.title}</h3>
          <p className="en-meta">{when(e)}{e.location ? `, ${e.location}` : ""}</p>
          {e.description && <p>{e.description}</p>}
          {e.status === "cancelled" ? <Pill tone="danger">Cancelled</Pill> : <>
            {e.rsvp && <p className="en-meta" data-going={e.id}>{`${e.going} going${e.capacity !== null ? ` of ${e.capacity} places` : ""}`}</p>}
            {e.mayAnswer && <div className="perf-chips" role="group" aria-label={`Your answer for ${e.title}`}>{Object.entries(RSVP_ANSWERS).map(([k, w]) => (
              <button key={k} type="button" className={`ds-btn ds-btn--sm${e.mine === k ? " ds-btn--primary" : ""}`} aria-pressed={String(e.mine === k)} data-rsvp={k} disabled={k === "yes" && e.full && e.mine !== "yes"} onClick={() => answer(e.id, k)}>{w}</button>))}</div>}
            {e.full && e.mine !== "yes" && e.mayAnswer && <p className="en-meta">Every place is taken.</p>}
            {!e.mayAnswer && e.mine && <p className="en-meta">{`You answered: ${RSVP_ANSWERS[e.mine]}`}</p>}
          </>}
        </li>))}</ul>}
    </Card>
  );
}
function EventForm({ event, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState(() => (event ? { ...event, capacity: event.capacity ?? "" } : { title: "", description: "", date: addDays(todayLocal(), 7), start: "16:00", endDate: "", end: "18:00", location: "", audience: "everyone", rsvp: true, capacity: "" })), [error, setError] = useState(null);
  const set = (k) => (e) => { const x = e.target.value; setV((s) => ({ ...s, [k]: x })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const send = (e) => { e.preventDefault(); const r = saveEvent(userId, v, event?.id ?? null); if (!r.ok) { setError(r); document.getElementById(`ev-${r.field}`)?.focus(); return; } bump(); toast(event ? "Saved." : "Saved as a draft.", "success"); onClose(); };
  return (
    <Modal open onClose={onClose} id="event-modal" size="lg" title={event ? "Edit event" : "New event"} footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="event-form" className="ds-btn ds-btn--primary">Save</button></>}>
      <form id="event-form" className="ds-stack" noValidate onSubmit={send}>
        <Field id="ev-title" label="Title" required error={err("title")}><Input id="ev-title" maxLength={120} value={v.title} onChange={set("title")} error={err("title")} /></Field>
        <Field id="ev-description" label="About it" error={err("description")}><TextArea id="ev-description" rows={2} maxLength={1000} value={v.description} onChange={set("description")} /></Field>
        <div className="ds-form-grid">
          <Field id="ev-date" label="Day" required error={err("date")}><Input id="ev-date" type="date" value={v.date} onChange={set("date")} error={err("date")} /></Field>
          <Field id="ev-start" label="Starts" required><Input id="ev-start" type="time" value={v.start} onChange={set("start")} /></Field>
          <Field id="ev-endDate" label="Ends on (same day if empty)"><Input id="ev-endDate" type="date" value={v.endDate === v.date ? "" : v.endDate} onChange={set("endDate")} /></Field>
          <Field id="ev-end" label="Ends" required error={err("end")}><Input id="ev-end" type="time" value={v.end} onChange={set("end")} error={err("end")} /></Field>
        </div>
        <Field id="ev-location" label="Place" error={err("location")}><Input id="ev-location" maxLength={120} value={v.location} onChange={set("location")} /></Field>
        <div className="ds-form-grid">
          <Field id="ev-audience" label="Who it is for" error={err("audience")}><Select id="ev-audience" value={v.audience} options={audienceChoices()} onChange={set("audience")} /></Field>
          <Field id="ev-capacity" label="Places (empty for no limit)" error={err("capacity")}><Input id="ev-capacity" type="number" min="1" value={v.capacity} onChange={set("capacity")} error={err("capacity")} /></Field>
        </div>
        <Switch id="ev-rsvp" label="Ask people to answer (RSVP)" checked={v.rsvp} onChange={(x) => setV((s) => ({ ...s, rsvp: x }))} />
      </form>
    </Modal>
  );
}
export function ManageEvents() {
  const { userId } = useSession();
  const toast = useToast(), confirm = useConfirm();
  const [editing, setEditing] = useState(null);
  const list = useData(() => allEvents(userId) ?? [], [userId]);
  if (!mayManageEngagement(userId)) return null;
  const act = (r, words) => { if (!r.ok) return toast(r.error, "danger"); bump(); toast(words, "success"); };
  const ask = async (message, run, words) => { if (await confirm({ message, confirmLabel: "Yes" })) act(run(), words); };
  return (
    <Card id="manage-events" title="Run events" actions={<button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="event-new" onClick={() => setEditing({})}>New event</button>}>
      {!list.length ? <EmptyState title="No event yet." text="Plan a lunch, a town hall or an outing." /> : <ul className="perf-rows">{list.map((e, i) => (
        <li className="perf-row" key={e.id} data-eventrow={e.id} data-dom={e.status === "published" ? "money" : "neutral"} style={{ "--i": i }}>
          <div className="perf-goal__main"><strong>{e.title}</strong><span className="perf-goal__meta">{`${when(e)}, ${e.audienceName}, by ${e.organiser}`}</span>
            {e.rsvp && e.status !== "draft" && <span className="perf-goal__meta" data-counts={e.id}>{`${e.counts.yes} going, ${e.counts.maybe} maybe, ${e.counts.no} not going`}</span>}</div>
          <span className="perf-chips"><Pill tone={e.status === "published" ? "success" : e.status === "cancelled" ? "danger" : ""}>{EVENT_STATUS[e.status]}</Pill>
            {e.status !== "cancelled" && <button type="button" className="ds-btn ds-btn--sm" data-editevent={e.id} onClick={() => setEditing(e)}>Edit</button>}
            {e.status === "draft" && <><button type="button" className="ds-btn ds-btn--sm ds-btn--primary" data-publish={e.id} onClick={() => act(publishEvent(userId, e.id), "Published.")}>Publish</button><button type="button" className="ds-btn ds-btn--sm" data-deleteevent={e.id} onClick={() => ask("Delete this draft?", () => deleteEvent(userId, e.id), "Deleted.")}>Delete</button></>}
            {e.status === "published" && <button type="button" className="ds-btn ds-btn--sm" data-cancelevent={e.id} onClick={() => ask("Cancel this event? Those going will see it struck through.", () => cancelEvent(userId, e.id), "Cancelled.")}>Cancel event</button>}</span>
        </li>))}</ul>}
      {editing && <EventForm event={editing.id ? editing : null} onClose={() => setEditing(null)} />}
    </Card>
  );
}