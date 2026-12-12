// PM1: 1:1s on the Performance page (data/one-on-ones.js decides). Both people see the agenda, the shared notes and the actions; "Only you"
// is each person's own box, read through privateNote(me, id): the other person, HR and the Admin never get it.
import { useState } from "react";
import { oneOnOnesOf, getOneOnOne, partnersOf, rhythmOf, privateNote, savePrivateNote, planOneOnOne, setCadence, addAgenda, removeAgenda, saveNotes, addAction, setActionDone, markHeld, cancelOneOnOne, CADENCES, ONE_STATUS, ITEM_MAX, NOTES_MAX } from "../../../assets/js/data/one-on-ones.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { addDays } from "../../../assets/js/data/holidays.js";
import { Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { nameOf, day, plural } from "./performance.jsx";
import "../design/perf.css";

const CADENCE_OPTIONS = [["", "No reminder"], ...Object.entries(CADENCES)];
const TONE = { planned: "info", held: "success", cancelled: "" };
const NEXT_DAYS = { weekly: 7, fortnightly: 14, monthly: 30 };

function PlanDialog({ partners, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState({ withId: partners.length === 1 ? partners[0].id : "", on: todayLocal(), cadence: "" }), [error, setError] = useState(null);
  const set = (k) => (e) => { const x = e.target.value; setV((s) => ({ ...s, [k]: x })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (e) => {
    e.preventDefault();
    const r = planOneOnOne(userId, v);
    if (!r.ok) { setError(r); document.getElementById(`one-${r.field}`)?.focus(); return; }
    bump(); toast("1:1 planned. You can both add to the agenda.", "success"); onClose(r.id);
  };
  return (
    <Modal open onClose={() => onClose(null)} id="one-plan-modal" title="Plan a 1:1" desc="Only the two of you see it."
      footer={<><button type="button" className="ds-btn" onClick={() => onClose(null)}>Cancel</button><button type="submit" form="one-plan-form" className="ds-btn ds-btn--primary">Plan it</button></>}>
      <form id="one-plan-form" className="ds-form-grid" noValidate onSubmit={save}>
        <Field id="one-withId" label="With" required error={err("withId")}><Select id="one-withId" value={v.withId} onChange={set("withId")} placeholder="Choose" options={partners.map((p) => [p.id, p.iLead ? p.name : `${p.name} (your manager)`])} error={err("withId")} /></Field>
        <Field id="one-on" label="On" required error={err("on")}><Input id="one-on" type="date" value={v.on} onChange={set("on")} error={err("on")} /></Field>
        <Field id="one-cadence" label="How often" hint="The manager is reminded when the next one is due." error={err("cadence")}><Select id="one-cadence" value={v.cadence} onChange={set("cadence")} options={CADENCE_OPTIONS} /></Field>
      </form>
    </Modal>
  );
}

// One line that adds something: the agenda
function AddLine({ id, label, button, onAdd }) {
  const [text, setText] = useState(""), [error, setError] = useState(null);
  const add = (e) => { e.preventDefault(); const r = onAdd(text); if (!r.ok) { setError(r.error); document.getElementById(id)?.focus(); return; } setText(""); bump(); document.getElementById(id)?.focus(); };
  return (
    <form className="perf-say" noValidate onSubmit={add}><Field id={id} label={label} error={error}><Input id={id} maxLength={ITEM_MAX} value={text} onChange={(e) => { setText(e.target.value); setError(null); }} error={error} /></Field><button type="submit" className="ds-btn ds-btn--sm">{button}</button></form>
  );
}
// A box of notes with its own Save; the button shows only while there is something to save
function Notes({ id, label, stored, onSave, hint }) {
  const [text, setText] = useState(stored), [error, setError] = useState(null);
  const save = () => { const r = onSave(text); if (!r.ok) { setError(r.error); return; } bump(); };
  return (
    <div className="perf-notes"><Field id={id} label={label} hint={hint} error={error}><TextArea id={id} rows={4} maxLength={NOTES_MAX} value={text} onChange={(e) => { setText(e.target.value); setError(null); }} error={error} /></Field>
      {text.trim() !== stored.trim() && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id={`${id}-save`} onClick={save}>Save</button>}</div>
  );
}
function NewAction({ x }) {
  const { userId } = useSession();
  const [v, setV] = useState({ title: "", ownerId: x.reportId, due: "" }), [error, setError] = useState(null);
  const set = (k) => (e) => { const y = e.target.value; setV((s) => ({ ...s, [k]: y })); setError(null); };
  const add = (e) => { e.preventDefault(); const r = addAction(userId, x.id, v); if (!r.ok) { setError(r); document.getElementById(`action-${r.field}`)?.focus(); return; } setV((s) => ({ ...s, title: "", due: "" })); bump(); };
  return (
    <form className="perf-action-form" noValidate onSubmit={add}>
      <Field id="action-title" label="New action" error={error?.field === "title" ? error.error : null}><Input id="action-title" maxLength={ITEM_MAX} value={v.title} onChange={set("title")} /></Field>
      <Field id="action-ownerId" label="Who"><Select id="action-ownerId" value={v.ownerId} onChange={set("ownerId")} options={[[userId, "Me"], [x.withId, x.withName]]} /></Field>
      <Field id="action-due" label="Due (optional)"><Input id="action-due" type="date" value={v.due} onChange={set("due")} /></Field>
      <button type="submit" className="ds-btn ds-btn--sm">Add</button>
    </form>
  );
}

export function OneOnOneView({ id, onBack }) {
  const { userId } = useSession();
  const toast = useToast(), confirm = useConfirm();
  const x = useData(() => getOneOnOne(userId, id), [userId, id]);
  const mine = useData(() => privateNote(userId, id), [userId, id]);
  const [next, setNext] = useState(null);
  if (!x) return <EmptyState title="This 1:1 isn't yours." text="Only the two people in it can open it." />;
  const planned = x.status === "planned", today = todayLocal(), nextDay = next ?? (x.cadence ? addDays(x.on, NEXT_DAYS[x.cadence]) : "");   // the day shown is the day that is planned; emptied: none
  const done = (r, words) => { if (!r.ok) { toast(r.error, "danger"); return; } bump(); if (words) toast(words, "success"); };
  const hold = () => done(markHeld(userId, id, { nextOn: nextDay }), nextDay ? "Marked as held, and the next one is planned." : "Marked as held.");
  const cancel = async () => { if (await confirm({ message: `Cancel the 1:1 on ${day(x.on)}?`, confirmLabel: "Cancel the 1:1", cancelLabel: "Keep it", danger: true })) { done(cancelOneOnOne(userId, id), "1:1 cancelled."); onBack(); } };
  return (
    <div className="ds-stack" id="one-view" data-one={x.id}>
      <div className="perf-bar">
        <div><h2 className="perf-h2" tabIndex={-1} id="one-title">{`1:1 with ${x.withName}`}</h2><p className="ds-hint">{day(x.on)}</p></div>
        <span className="perf-chips"><Pill tone={TONE[x.status]}>{ONE_STATUS[x.status]}</Pill><button type="button" className="ds-btn ds-btn--sm" id="one-back" onClick={onBack}>All 1:1s</button></span>
      </div>
      <div className="perf-split">
        <div className="ds-stack">
          <Card id="one-agenda" title="Agenda" meta={plural(x.agenda.length, "item")}>
            {x.agenda.length > 0 && <ul className="perf-log">{x.agenda.map((a) => <li key={a.id} data-mine={a.by === userId || undefined}><strong>{a.text}</strong><span className="perf-says">{a.by === userId ? "You added this" : nameOf(a.by)}</span>{planned && a.by === userId && <button type="button" className="perf-file" aria-label={`Take off: ${a.text}`} onClick={() => done(removeAgenda(userId, id, a.id))}>Take off</button>}</li>)}</ul>}
            {planned ? <AddLine id="one-agenda-text" label="Add to the agenda" button="Add" onAdd={(t) => addAgenda(userId, id, t)} /> : !x.agenda.length && <p className="ds-hint">There was no agenda.</p>}
          </Card>
          <Card id="one-notes-card" title="Shared notes" meta="You both read these">
            {x.status === "cancelled" ? <p className="ds-hint">{x.notes || "No notes."}</p> : <Notes key={x.notesAt ?? "none"} id="one-notes" label="Notes" stored={x.notes} onSave={(t) => saveNotes(userId, id, t)} hint={x.notesBy ? `Last changed by ${x.notesBy === userId ? "you" : nameOf(x.notesBy)}.` : undefined} />}
          </Card>
          <Card id="one-actions" title="Actions" meta={plural(x.actions.filter((a) => !a.done).length, "open action")}>
            {x.actions.length > 0 && <ul className="perf-log">{x.actions.map((a) => (
              <li key={a.id} data-done={a.done || undefined}><label className="perf-check"><input type="checkbox" checked={a.done} onChange={(e) => done(setActionDone(userId, id, a.id, e.target.checked))} /><span>{a.title}</span></label>
                <span className={`perf-says${a.overdue ? " perf-says--late" : ""}`}>{[a.ownerId === userId ? "You" : a.ownerName, a.due && `due ${day(a.due)}`, a.overdue && "overdue"].filter(Boolean).join(", ")}</span></li>
            ))}</ul>}
            {x.status !== "cancelled" && <NewAction x={x} />}
          </Card>
        </div>
        <div className="ds-stack">
          <Card id="one-private" title="Only you" className="perf-private" meta="Private">
            <Notes key={id} id="one-private-text" label="Your private notes" stored={mine ?? ""} onSave={(t) => { const r = savePrivateNote(userId, id, t); if (r.ok) toast("Saved. Only you can read it.", "success"); return r; }} hint={`${x.withName} and HR can't read these.`} />
          </Card>
          {x.status !== "cancelled" && <Card id="one-rhythm" title="Rhythm">
            <div className="ds-stack">
              <Field id="one-cadence-now" label="How often" hint={x.iLead ? "You are reminded when the next one is due." : "Your manager is reminded when the next one is due."}><Select id="one-cadence-now" value={x.cadence ?? ""} onChange={(e) => done(setCadence(userId, id, e.target.value))} options={CADENCE_OPTIONS} /></Field>
              {planned && x.on <= today && <Field id="one-next" label="Next 1:1 (optional)"><Input id="one-next" type="date" min={addDays(x.on, 1)} value={nextDay} onChange={(e) => setNext(e.target.value)} /></Field>}
              {planned && <div className="perf-actions">{x.on <= today ? <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="one-held" onClick={hold}>Mark as held</button> : <p className="ds-hint">You can mark it as held on the day.</p>}<button type="button" className="ds-btn ds-btn--danger ds-btn--sm" id="one-cancel" onClick={cancel}>Cancel it</button></div>}
              {x.nextOn && <p className="ds-hint">{`Next one: ${day(x.nextOn)}.`}</p>}
            </div>
          </Card>}
        </div>
      </div>
    </div>
  );
}

export default function OneOnOnes({ openId, onOpen }) {
  const { userId } = useSession();
  const [planning, setPlanning] = useState(false);
  const d = useData(() => { const today = todayLocal(); return { list: oneOnOnesOf(userId), partners: partnersOf(userId).map((p) => ({ ...p, rhythm: rhythmOf(userId, p.iLead ? userId : p.id, p.iLead ? p.id : userId) })), today }; }, [userId]);
  if (openId) return <OneOnOneView key={openId} id={openId} onBack={() => onOpen(null)} />;
  const late = d.partners.filter((p) => p.iLead && p.rhythm?.dueOn && p.rhythm.dueOn < d.today);
  const groups = [["Coming up", d.list.filter((x) => x.status === "planned").reverse()], ["Earlier", d.list.filter((x) => x.status !== "planned")]].filter(([, l]) => l.length);
  return (
    <div className="ds-stack" id="one-list">
      <div className="perf-bar"><p className="ds-hint">A 1:1 is seen by the two of you and nobody else.</p>{d.partners.length > 0 && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="one-new" onClick={() => setPlanning(true)}>Plan a 1:1</button>}</div>
      {late.length > 0 && <p className="ds-note ds-note--warning" id="one-due">{`Due: ${late.map((p) => `${p.name} (last on ${day(p.rhythm.last)})`).join(", ")}.`}</p>}
      {!d.partners.length ? <EmptyState title="Nobody to have a 1:1 with yet." text="1:1s are between you and your manager, or someone who reports to you." />
        : !d.list.length ? <EmptyState title="No 1:1s yet." text="Plan the first one. You both add what you want to talk about." /> : null}
      {groups.map(([name, list]) => (
        <section key={name} aria-labelledby={`one-group-${name === "Earlier" ? "past" : "next"}`}><h3 className="perf-h3" id={`one-group-${name === "Earlier" ? "past" : "next"}`}>{name}</h3>
          <ul className="perf-rows">{list.map((x) => (
            <li className="perf-row" key={x.id} data-one={x.id} data-dom={x.status === "held" ? "money" : x.status === "planned" ? "approvals" : "neutral"}>
              <div className="perf-goal__main"><button type="button" className="perf-goal__open" onClick={() => onOpen(x.id)}>{`${day(x.on)} with ${x.withName}`}</button>
                <span className="perf-goal__meta">{[x.agenda.length > 0 && plural(x.agenda.length, "agenda item"), x.actions.some((a) => !a.done) && plural(x.actions.filter((a) => !a.done).length, "open action"), x.cadence && CADENCES[x.cadence].toLowerCase()].filter(Boolean).join(", ")}</span></div>
              <Pill tone={TONE[x.status]}>{ONE_STATUS[x.status]}</Pill>
            </li>
          ))}</ul></section>
      ))}
      {planning && <PlanDialog partners={d.partners} onClose={(id) => { setPlanning(false); if (id) onOpen(id); }} />}
    </div>
  );
}