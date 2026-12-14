// EN1: quick polls (data/polls.js): one card each with the choices, then the counts. Never a name. PollCard is the dashboard's one card.
import { useState } from "react";
import { Link } from "react-router-dom";
import { pollsFor, votePoll, createPoll, closePoll, dashboardPoll, mayCreatePoll, MIN_VOTES, POLL_OPTIONS_MAX } from "../../../assets/js/data/polls.js";
import { mayManageEngagement } from "../../../assets/js/data/engagement-common.js";
import { audienceChoices } from "../../../assets/js/data/audience.js";
import { directReportsOf } from "../../../assets/js/data/reporting.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { addDays } from "../../../assets/js/data/holidays.js";
import { Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, Input, Select, Switch } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { Bars } from "./surveys.jsx";
import { day, plural } from "./performance.jsx";
import { ENGAGEMENT, pageUrl } from "../routes.js";
import "../design/en1.css";

function Vote({ poll, onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const [chosen, setChosen] = useState(poll.mine ?? []);
  const send = (e) => { e.preventDefault(); const r = votePoll(userId, poll.id, chosen); if (!r.ok) return toast(r.error, "danger"); bump(); toast(poll.mine ? "Your vote is changed." : "Your vote is in.", "success"); onDone?.(); };
  return (
    <form className="ds-stack" data-vote={poll.id} noValidate onSubmit={send}>
      <fieldset className="en-q"><legend>{poll.multiple ? "Choose one or more" : "Choose one"}</legend><div className="en-opts">{poll.options.map((o) => (
        <label className="en-opt" key={o.id}><input type={poll.multiple ? "checkbox" : "radio"} name={`poll-${poll.id}`} checked={chosen.includes(o.id)} onChange={() => setChosen(poll.multiple ? (chosen.includes(o.id) ? chosen.filter((x) => x !== o.id) : [...chosen, o.id]) : [o.id])} />{o.text}</label>))}</div></fieldset>
      <button type="submit" className="ds-btn ds-btn--sm ds-btn--primary perf-left" disabled={!chosen.length}>{poll.mine ? "Change my vote" : "Vote"}</button>
    </form>
  );
}
function Results({ poll }) {
  if (poll.total === null) return poll.waitingFor ? <p className="ds-hint" data-wait={poll.id}>{`Counts show once ${MIN_VOTES} people have answered, or after it closes.`}</p> : null;
  return <><Bars wide label={poll.question} counts={poll.options.map((o) => ({ label: o.text, count: o.count }))} /><p className="en-meta" data-total={poll.id}>{plural(poll.total, "answer")}</p></>;
}
function PollForm({ onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const hr = mayManageEngagement(userId), team = useData(() => directReportsOf(userId).some((u) => u.status !== "inactive"), [userId]);
  const choices = [...(team ? [["team", "My team"]] : []), ...(hr ? audienceChoices() : [])];
  const [v, setV] = useState({ question: "", options: ["", ""], multiple: false, closeOn: addDays(todayLocal(), 3), audience: hr ? "everyone" : "team" }), [error, setError] = useState(null);
  const change = (f) => { setV((s) => f(structuredClone(s))); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const send = (e) => { e.preventDefault(); const r = createPoll(userId, v); if (!r.ok) { setError(r); document.getElementById(`poll-${r.field}`)?.focus(); return; } bump(); toast("The poll is open.", "success"); onClose(); };
  return (
    <Modal open onClose={onClose} id="poll-modal" title="New poll" footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="poll-form" className="ds-btn ds-btn--primary">Start poll</button></>}>
      <form id="poll-form" className="ds-stack" noValidate onSubmit={send}>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <Field id="poll-question" label="Question" required error={err("question")}><Input id="poll-question" maxLength={200} value={v.question} onChange={(e) => { const x = e.target.value; change((s) => ({ ...s, question: x })); }} error={err("question")} /></Field>
        <div className="ds-stack" id="poll-options" tabIndex={-1}>{v.options.map((o, i) => <Field key={i} id={`poll-o${i}`} label={`Choice ${i + 1}`}><Input id={`poll-o${i}`} maxLength={80} value={o} onChange={(e) => { const x = e.target.value; change((s) => { s.options[i] = x; return s; }); }} /></Field>)}
          {err("options") && <p className="ds-hint perf-error" role="alert">{err("options")}</p>}
          {v.options.length < POLL_OPTIONS_MAX && <button type="button" className="ds-btn ds-btn--sm perf-left" id="poll-add" onClick={() => change((s) => { s.options.push(""); return s; })}>Add a choice</button>}</div>
        <Switch id="poll-multiple" label="Allow more than one choice" checked={v.multiple} onChange={(x) => change((s) => ({ ...s, multiple: x }))} />
        <div className="ds-form-grid">
          <Field id="poll-audience" label="Who it is for" error={err("audience")}><Select id="poll-audience" value={v.audience} options={choices} onChange={(e) => { const x = e.target.value; change((s) => ({ ...s, audience: x })); }} /></Field>
          <Field id="poll-closeOn" label="Closes" error={err("closeOn")}><Input id="poll-closeOn" type="date" value={v.closeOn} onChange={(e) => { const x = e.target.value; change((s) => ({ ...s, closeOn: x })); }} /></Field>
        </div>
      </form>
    </Modal>
  );
}
export function Polls() {
  const { userId } = useSession();
  const toast = useToast();
  const [adding, setAdding] = useState(false);
  const d = useData(() => ({ list: pollsFor(userId), may: mayCreatePoll(userId) }), [userId]);
  return (
    <Card id="polls" title="Polls" actions={d.may && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="poll-new" onClick={() => setAdding(true)}>New poll</button>}>
      {!d.list.length ? <EmptyState title="No poll right now." text="A quick question for everyone shows up here." /> : <ul className="en-grid">{d.list.map((p, i) => (
        <li className="en-item" key={p.id} data-poll={p.id} data-dom={p.open ? "approvals" : "neutral"} style={{ "--i": i }}>
          <h3>{p.question}</h3>
          <p className="en-meta">{`${p.audienceName}, ${p.open ? `closes ${day(p.closeOn)}` : "closed"}`}</p>
          {p.canVote && <Vote poll={p} />}
          {!p.canVote && p.open && <Pill>Open</Pill>}
          <div style={{ width: "100%" }}><Results poll={p} /></div>
          {p.mayClose && <button type="button" className="ds-btn ds-btn--sm" data-closepoll={p.id} onClick={() => { const r = closePoll(userId, p.id); if (!r.ok) return toast(r.error, "danger"); bump(); toast("The poll is closed.", "success"); }}>Close poll</button>}
        </li>))}</ul>}
      {adding && <PollForm onClose={() => setAdding(false)} />}
    </Card>
  );
}
// the dashboard's one poll: the latest open one not answered yet
export function PollCard() {
  const { userId } = useSession();
  const poll = useData(() => dashboardPoll(userId), [userId]);
  if (!poll) return null;
  return (
    <section className="dh-panel" id="dash-poll" aria-labelledby="dash-poll-title">
      <header className="dh-panel__head"><h2 className="dh-h2" id="dash-poll-title">Poll</h2><Link className="dh-panel__link" to={`${pageUrl(ENGAGEMENT)}?tab=polls`}>All polls</Link></header>
      <p className="perf-praise__who"><strong>{poll.question}</strong></p>
      <Vote poll={poll} key={poll.id} />
    </section>
  );
}