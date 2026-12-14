// PM2: anonymous 360 feedback (data/peer-360.js decides). My performance: the person's list and the forms colleagues ask them to fill in. My team: the lists to
// approve. Calibration: the window, its numbers and the lists HR may add to. Results360: the average and the comments, only once the window has closed
// and enough people answered. No screen names who answered, says when, or counts answers person by person.
import { useState } from "react";
import { my360, choicesFor, listFor, listsWaitingFor, asksFor, sendList, approveList, addToList, openWindow, windowOf, status360, answer360, results360, PEERS_MAX, MIN_ANSWERS, ANSWER_COMMENT_MAX, LIST_STATUS } from "../../../assets/js/data/peer-360.js";
import { participantsOf } from "../../../assets/js/data/perf-cycles.js";
import { addDays } from "../../../assets/js/data/holidays.js";
import { Card, Pill } from "../components/Layout.jsx";
import { Field, Input, Select } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { day, plural } from "./performance.jsx";
import { Rating } from "./selfreview.jsx";
import "../design/perf.css";
import "../design/perf2.css";

const AS = { peer: "Colleague", report: "Reports to them", manager: "Manager" };
const asWords = (p, own) => (p.as === "report" && own ? "Reports to you" : p.as === "manager" ? (own ? "Your manager, rated by name" : "Manager, rated by name") : AS[p.as]);

// the person's list, or the manager's changes to it: a searchable list of ticks
function PeopleDialog({ title, desc, personId, start, submitLabel, run, done, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const all = useData(() => choicesFor(personId), [personId]);
  const [picked, setPicked] = useState(new Set(start)), [q, setQ] = useState(""), [error, setError] = useState(null);
  const own = userId === personId, text = q.trim().toLowerCase(), shown = all.filter((p) => picked.has(p.id) || !text || `${p.name} ${p.designation}`.toLowerCase().includes(text));
  const peers = all.filter((p) => picked.has(p.id) && p.as === "peer").length, anon = all.filter((p) => picked.has(p.id) && p.as !== "manager").length;
  const flip = (id) => { setPicked((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; }); setError(null); };
  const send = (e) => { e.preventDefault(); const r = run([...picked]); if (!r.ok) { setError(r.error); document.getElementById("p360-find")?.focus(); return; } bump(); toast(done, "success"); onClose(); };
  return (
    <Modal open onClose={onClose} id="p360-modal" title={title} desc={desc} footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="p360-form" className="ds-btn ds-btn--primary">{submitLabel}</button></>}>
      <form id="p360-form" className="ds-stack" noValidate onSubmit={send}>
        <Field id="p360-find" label="Find a colleague" error={error}><Input id="p360-find" type="search" value={q} onChange={(e) => setQ(e.target.value)} error={error} /></Field>
        <p className="ds-hint" role="status">{`${peers} of ${PEERS_MAX} colleagues. ${anon < MIN_ANSWERS ? `Choose at least ${MIN_ANSWERS} people besides the manager.` : "That's enough for anonymous results."}`}</p>
        <ul className="pf2-pick">{shown.map((p) => <li key={p.id}><label className="perf-check"><input type="checkbox" checked={picked.has(p.id)} onChange={() => flip(p.id)} data-pick={p.id} /><span><strong>{p.name}</strong><small>{p.as === "peer" ? p.designation : asWords(p, own)}</small></span></label></li>)}</ul>
      </form>
    </Modal>
  );
}
const PeopleChips = ({ list, own }) => <ul className="pf2-chips">{list.people.map((p) => <li key={p.id}><Pill tone={p.as === "manager" ? "info" : ""}>{p.as === "peer" ? p.name : `${p.name} (${asWords(p, own).toLowerCase()})`}</Pill></li>)}</ul>;

function AnswerDialog({ ask, onClose }) {
  const { userId } = useSession();
  const toast = useToast(), confirm = useConfirm();
  const [v, setV] = useState({}), [error, setError] = useState(null);
  const put = (id, k) => (x) => { setV((s) => ({ ...s, [id]: { rating: null, comment: "", ...s[id], [k]: x } })); setError(null); };
  const send = async (e) => {
    e.preventDefault();
    if (!(await confirm({ message: `Send your answer about ${ask.name}?\nIt is anonymous and can't be changed afterwards.`, confirmLabel: "Send it", cancelLabel: "Keep writing" }))) return;
    const r = answer360(userId, ask.listId, { competencies: v });
    if (!r.ok) { setError(r); document.getElementById(`a360-${r.field}`)?.focus(); return; }
    bump(); toast("Sent. Thank you.", "success"); onClose();
  };
  return (
    <Modal open onClose={onClose} id="a360-modal" size="lg" title={`Feedback for ${ask.name}`} desc="Anonymous: nobody is shown who wrote what, HR included. Answer only what you can speak to, and leave out details that give you away."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="a360-form" className="ds-btn ds-btn--primary">Send</button></>}>
      <form id="a360-form" className="perf-rates" noValidate onSubmit={send}>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        {ask.competencies.map((c) => <Rating key={c.id} id={`a360-${c.id}`} label={c.name} hint={c.description} cycle={ask} value={v[c.id]?.rating ?? null} comment={v[c.id]?.comment ?? ""} onChange={put(c.id, "rating")} onComment={put(c.id, "comment")} error={error?.field === c.id ? error.error : null} max={ANSWER_COMMENT_MAX} />)}
      </form>
    </Modal>
  );
}
// My performance, Feedback: who asks me, and my own list
export function My360() {
  const { userId } = useSession();
  const [picking, setPicking] = useState(false), [answering, setAnswering] = useState(null);
  const d = useData(() => ({ mine: my360(userId), asks: asksFor(userId) }), [userId]), m = d.mine;
  if (!m && !d.asks.length) return null;
  return (
    <Card id="my-360" title="360 feedback" meta={m ? (m.over ? `Closed on ${day(m.window.to)}` : `${day(m.window.from)} to ${day(m.window.to)}`) : undefined} actions={m?.canSend && <button type="button" className={`ds-btn ds-btn--sm${m.list ? "" : " ds-btn--primary"}`} id="p360-pick" onClick={() => setPicking(true)}>{m.list ? "Change the list" : "Choose people"}</button>}>
      <div className="ds-stack">
        {d.asks.length > 0 && <section aria-labelledby="asks-360-title"><h3 className="perf-h3" id="asks-360-title">They ask you</h3><ul className="perf-rows" id="asks-360">{d.asks.map((a) => (
          <li className="perf-row" key={a.listId} data-ask={a.listId} data-dom="approvals"><div className="perf-goal__main"><strong>{a.name}</strong><span className="perf-goal__meta">{`Anonymous, until ${day(a.until)}`}</span></div><button type="button" className="ds-btn ds-btn--primary ds-btn--sm" aria-label={`Answer for ${a.name}`} onClick={() => setAnswering(a)}>Answer</button></li>))}</ul></section>}
        {m && (m.list ? <section><h3 className="perf-h3">About you <Pill tone={m.list.status === "approved" ? "success" : "warning"}>{LIST_STATUS[m.list.status]}</Pill></h3><PeopleChips list={m.list} own /><p className="ds-hint pf2-gap">{`Results show with your review's results, once ${MIN_ANSWERS} people have answered. Nobody sees who wrote what.`}</p></section>
          : <p className="ds-hint">{m.canSend ? `Choose up to ${PEERS_MAX} colleagues who know your work. Your manager approves the list, and their answers are anonymous.` : "You didn't choose anyone this time."}</p>)}
      </div>
      {picking && <PeopleDialog title="Who should give you feedback?" desc="Colleagues, people who report to you, and your manager if you like. Your manager approves the list." personId={userId} start={m.list?.people.map((p) => p.id) ?? []} submitLabel="Send to your manager" run={(ids) => sendList(userId, ids)} done="Sent to your manager." onClose={() => setPicking(false)} />}
      {answering && <AnswerDialog ask={answering} onClose={() => setAnswering(null)} />}
    </Card>
  );
}
// My team (and HR for somebody nobody manages): the lists to approve
export function ListsToApprove() {
  const { userId } = useSession();
  const toast = useToast();
  const [editing, setEditing] = useState(null);
  const lists = useData(() => listsWaitingFor(userId), [userId]);
  if (!lists.length) return null;
  const ok = (l) => { const r = approveList(userId, l.userId, l.cycleId); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast("Approved. They are asked now.", "success"); };
  return (
    <Card id="lists-360" title="360 lists to approve" meta="Only the people on the approved list are asked"><ul className="perf-rows">{lists.map((l) => (
      <li className="perf-row pf2-list" key={l.id} data-list={l.userId} data-dom="approvals"><div className="perf-goal__main"><strong>{l.name}</strong><PeopleChips list={l} /></div><span className="perf-actions"><button type="button" className="ds-btn ds-btn--sm" aria-label={`Change ${l.name}'s list`} onClick={() => setEditing(l)}>Change</button><button type="button" className="ds-btn ds-btn--primary ds-btn--sm" aria-label={`Approve ${l.name}'s list`} onClick={() => ok(l)}>Approve</button></span></li>))}</ul>
      {editing && <PeopleDialog title={`Who gives ${editing.name} feedback?`} desc="Your list is the one that counts." personId={editing.userId} start={editing.people.map((p) => p.id)} submitLabel="Approve this list" run={(ids) => approveList(userId, editing.userId, editing.cycleId, ids)} done="Approved. They are asked now." onClose={() => setEditing(null)} />}
    </Card>
  );
}

// the manager and HR, about one person
export function Results360({ personId, cycleId }) {
  const { userId } = useSession();
  const r = useData(() => results360(userId, personId, cycleId), [userId, personId, cycleId]);
  if (!r) return null;
  return (
    <Card id="results-360" title="360 feedback" meta={r.state === "ready" ? `${plural(r.answers, "response")}, anonymous` : undefined}>
      {r.state === "open" ? <p className="ds-hint">It is still open. Results show once it has closed, so nobody can tell an answer by the moment it came.</p>
        : r.state === "few" ? <div className="pf2-few"><strong>Not enough responses yet</strong><p className="ds-hint">{`${MIN_ANSWERS} people have to answer before anything shows. It keeps everybody anonymous.`}</p></div>
        : <ul className="perf-log">{r.competencies.map((c) => <li key={c.id}><strong>{c.name}</strong><span className="perf-says">{c.average == null ? "Not enough ratings" : `${c.average} on average`}</span>{c.comments.map((t, i) => <p className="perf-body pf2-quote" key={i}>{t}</p>)}</li>)}</ul>}
    </Card>
  );
}

// ---------- HR, in the Calibration tab ----------
function WindowDialog({ cycle, was, today, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const first = was?.from ?? today;
  const [v, setV] = useState({ from: first, to: was?.to ?? addDays(first, 14) }), [error, setError] = useState(null);
  const err = (k) => (error?.field === k ? error.error : null), set = (k) => (e) => { const x = e.target.value; setV((s) => ({ ...s, [k]: x })); setError(null); };
  const send = (e) => { e.preventDefault(); const r = openWindow(userId, cycle.id, v); if (!r.ok) { setError(r); document.getElementById(`w360-${r.field}`)?.focus(); return; } bump(); toast("360 feedback is set.", "success"); onClose(); };
  return (
    <Modal open onClose={onClose} id="w360-modal" title="360 feedback" desc="People choose colleagues, their manager approves the list, and the answers are anonymous. Once it has closed it can't open again."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="w360-form" className="ds-btn ds-btn--primary">Save</button></>}>
      <form id="w360-form" className="ds-stack" noValidate onSubmit={send}>{error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <div className="ds-form-grid"><Field id="w360-from" label="First day" required error={err("from")}><Input id="w360-from" type="date" value={v.from} onChange={set("from")} error={err("from")} /></Field><Field id="w360-to" label="Last day" required error={err("to")}><Input id="w360-to" type="date" value={v.to} onChange={set("to")} error={err("to")} /></Field></div></form>
    </Modal>
  );
}
function AddDialog({ lists, cycleId, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState({ person: "", add: "" }), [error, setError] = useState(null);
  const list = lists.find((l) => l.userId === v.person), choices = useData(() => (v.person ? choicesFor(v.person).filter((c) => !list?.people.some((p) => p.id === c.id)).map((c) => [c.id, c.name]) : []), [v.person]);
  const send = (e) => { e.preventDefault(); const r = addToList(userId, v.person, cycleId, v.add); if (!r.ok) { setError(v.person ? r.error : "Choose whose list."); document.getElementById("add360-who")?.focus(); return; } bump(); toast("Added. They are asked now.", "success"); onClose(); };
  return (
    <Modal open onClose={onClose} id="add360-modal" title="Add someone to a list" footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="add360-form" className="ds-btn ds-btn--primary">Add</button></>}>
      <form id="add360-form" className="ds-stack" noValidate onSubmit={send}>
        <Field id="add360-person" label="Whose list" required><Select id="add360-person" value={v.person} placeholder="Choose a person" options={lists.map((l) => [l.userId, l.name])} onChange={(e) => { setV({ person: e.target.value, add: "" }); setError(null); }} /></Field>
        <Field id="add360-who" label="Who gives feedback" required error={error}><Select id="add360-who" value={v.add} placeholder="Choose a colleague" options={choices} disabled={!v.person} onChange={(e) => { const x = e.target.value; setV((s) => ({ ...s, add: x })); setError(null); }} error={error} /></Field>
      </form>
    </Modal>
  );
}
export function Admin360({ cycle, today }) {
  const { userId } = useSession();
  const [dialog, setDialog] = useState(null);
  const d = useData(() => ({ w: windowOf(cycle.id), s: status360(userId).find((x) => x.cycleId === cycle.id), lists: participantsOf(cycle).filter((u) => u.id !== userId).map((u) => listFor(userId, u.id, cycle.id)).filter((l) => l?.status === "approved") }), [userId, cycle.id]);
  const open = cycle.status === "open", over = d.w && today > d.w.to, live = open && d.w && !over;
  if (!d.w && !open) return null;
  return (
    <Card id="admin-360" title="360 feedback" meta={d.w ? `${day(d.w.from)} to ${day(d.w.to)}${over ? ", closed" : ""}` : "Off for this cycle"} actions={<span className="perf-actions">{live && d.lists.length > 0 && <button type="button" className="ds-btn ds-btn--sm" id="a360-add" onClick={() => setDialog("add")}>Add someone</button>}{open && !over && <button type="button" className="ds-btn ds-btn--sm" id="a360-window" onClick={() => setDialog("window")}>{d.w ? "Change dates" : "Turn on"}</button>}</span>}>
      {!d.w ? <p className="ds-hint">Colleagues rate the competencies anonymously. Each person picks them and their manager approves the list.</p>
        : <dl className="perf-facts pf2-facts">{[["Lists sent", `${d.s.lists} of ${d.s.people}`], ["Approved", d.s.approved], ["Answers", `${d.s.answers} of ${d.s.asked}`]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
      {dialog === "window" && <WindowDialog cycle={cycle} was={d.w} today={today} onClose={() => setDialog(null)} />}
      {dialog === "add" && <AddDialog lists={d.lists} cycleId={cycle.id} onClose={() => setDialog(null)} />}
    </Card>
  );
}