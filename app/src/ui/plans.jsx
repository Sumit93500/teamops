// PM2: improvement plans (data/improvement-plans.js decides who finds one at all): the person's Plan section, the card on one person's page for their manager
// and HR, HR's Plans tab, the form and one plan's dialog. A plan is drawn for the person, their manager and performance:manage, and nowhere else.
import { useState } from "react";
import { getPlan, plansOf, allPlans, planPeople, proposePlan, decidePlan, withdrawPlan, acknowledgePlan, notePlan, recordCheckpoint, closePlan, PLAN_STATUS, PLAN_DAYS, OUTCOMES, CHECK_RESULT, PLAN_TEXT_MAX, PLAN_LINE_MAX, PLAN_GOALS_MAX, PLAN_CHECKS_MAX } from "../../../assets/js/data/improvement-plans.js";
import { mayManagePerformance } from "../../../assets/js/data/perf-cycles.js";
import { getAllUsers } from "../../../assets/js/data/store.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { addDays, dayNumber } from "../../../assets/js/data/holidays.js";
import { Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import { Segmented } from "../components/Controls.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { day, dayOf, nameOf, plural } from "./performance.jsx";
import "../design/perf.css";
import "../design/perf2.css";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const TONE = { proposed: "warning", active: "info", closed: "", declined: "danger", withdrawn: "" };
const DOM = { proposed: "leave", active: "approvals", closed: "neutral", declined: "alert", withdrawn: "neutral" };
const stateWords = (p) => (p.status === "closed" ? `Closed, ${OUTCOMES[p.outcome.result].toLowerCase()}` : PLAN_STATUS[p.status]);
const whenWords = (p) => (p.status === "active" ? (p.daysLeft >= 0 ? `${day(p.startOn)} to ${day(p.endOn)}, ${p.daysLeft ? `${plural(p.daysLeft, "day")} left` : "today is the last day"}` : `Ended on ${day(p.endOn)}: HR records how it went`) : `${day(p.startOn)} to ${day(p.endOn)}`);

// ---------- the form ----------
const goalRow = (due) => ({ title: "", measure: "", due });
const spread = (start, days) => [1, 2, 3].map((i) => addDays(start, Math.round((days * i) / 4)));
export function PlanForm({ personId = "", onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const hr = mayManagePerformance(userId), people = useData(() => planPeople(userId, hr ? getAllUsers() : []), [userId, hr]);
  const [v, setV] = useState(() => { const startOn = addDays(todayLocal(), 1); return { userId: personId, reason: "", support: "", days: 30, startOn, goals: [goalRow(addDays(startOn, 29))], checkpoints: spread(startOn, 30) }; }), [error, setError] = useState(null);
  const change = (f) => { setV((s) => f(structuredClone(s))); setError(null); };
  const set = (k) => (e) => { const x = e.target.value; change((s) => ({ ...s, [k]: x })); };
  const span = (startOn, days) => change((s) => ({ ...s, startOn, days, goals: s.goals.map((g) => ({ ...g, due: addDays(startOn, days - 1) })), checkpoints: spread(startOn, days) }));
  const err = (k) => (error?.field === k ? error.error : null);
  const send = (e) => { e.preventDefault(); const r = v.userId ? proposePlan(userId, v.userId, v) : { ok: false, field: "userId", error: "Choose who it is for." }; if (!r.ok) { setError(r); document.getElementById(`plan-${r.field}`)?.focus(); return; } bump(); toast(hr ? "The plan has started. They can read it now." : "Sent to HR. The person isn't told until HR approves it.", "success"); onClose(r.id); };
  return (
    <Modal open onClose={() => onClose()} id="plan-modal" size="lg" title={hr ? "Start an improvement plan" : "Propose an improvement plan"} desc={hr ? "It starts at once. Only the person, their manager and HR can see it." : "HR approves it before it starts. Only the person, you and HR can ever see it."}
      footer={<><button type="button" className="ds-btn" onClick={() => onClose()}>Cancel</button><button type="submit" form="plan-form" className="ds-btn ds-btn--primary">{hr ? "Start it" : "Send to HR"}</button></>}>
      <form id="plan-form" className="ds-stack" noValidate onSubmit={send}>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        {!personId && <Field id="plan-userId" label="For" required error={err("userId")}><Select id="plan-userId" value={v.userId} placeholder="Choose a person" options={people} onChange={set("userId")} error={err("userId")} /></Field>}
        <Field id="plan-reason" label="Why" required hint="The person reads this." error={err("reason")}><TextArea id="plan-reason" rows={3} maxLength={PLAN_TEXT_MAX} value={v.reason} onChange={set("reason")} hint="The person reads this." error={err("reason")} /></Field>
        <div className="ds-form-grid"><div className="ds-field"><span className="ds-field__label">How long</span><Segmented label="How long" options={PLAN_DAYS.map((d) => ({ value: d, label: `${d} days` }))} value={v.days} onChange={(d) => span(v.startOn, d)} /></div>
          <Field id="plan-startOn" label="First day" required error={err("startOn")}><Input id="plan-startOn" type="date" value={v.startOn} onChange={(e) => { const x = e.target.value; if (dayNumber(x) !== null) span(x, v.days); else change((s) => ({ ...s, startOn: x })); }} error={err("startOn")} /></Field></div>
        <fieldset className="perf-set" id="plan-goals" tabIndex={-1}><legend>Goals</legend><div className="ds-stack">{v.goals.map((g, i) => (
          <div className="pf2-goal" key={i}>
            <Field id={`plan-goal-${i}-title`} label="What" error={err(`goal-${i}-title`)}><Input id={`plan-goal-${i}-title`} maxLength={PLAN_LINE_MAX} value={g.title} onChange={(e) => { const x = e.target.value; change((s) => { s.goals[i].title = x; return s; }); }} error={err(`goal-${i}-title`)} /></Field>
            <Field id={`plan-goal-${i}-measure`} label="How it is measured" error={err(`goal-${i}-measure`)}><Input id={`plan-goal-${i}-measure`} maxLength={PLAN_LINE_MAX} value={g.measure} onChange={(e) => { const x = e.target.value; change((s) => { s.goals[i].measure = x; return s; }); }} error={err(`goal-${i}-measure`)} /></Field>
            <Field id={`plan-goal-${i}-due`} label="Due" error={err(`goal-${i}-due`)}><Input id={`plan-goal-${i}-due`} type="date" value={g.due} onChange={(e) => { const x = e.target.value; change((s) => { s.goals[i].due = x; return s; }); }} error={err(`goal-${i}-due`)} /></Field>
            {v.goals.length > 1 && <button type="button" className="ds-btn ds-btn--sm" aria-label={`Remove goal ${i + 1}`} onClick={() => change((s) => { s.goals.splice(i, 1); return s; })}>Remove</button>}
          </div>))}
          {v.goals.length < PLAN_GOALS_MAX && <button type="button" className="ds-btn ds-btn--sm perf-left" id="plan-goal-add" onClick={() => change((s) => { s.goals.push(goalRow(addDays(s.startOn, s.days - 1))); return s; })}>Add a goal</button>}</div></fieldset>
        <fieldset className="perf-set" id="plan-checkpoints" tabIndex={-1}><legend>Checkpoints</legend>{err("checkpoints") && <p className="ds-hint perf-error" role="alert">{err("checkpoints")}</p>}<div className="pf2-dates">{v.checkpoints.map((c, i) => (
          <span key={i}><Field id={`plan-check-${i}`} label={`Checkpoint ${i + 1}`}><Input id={`plan-check-${i}`} type="date" value={c} onChange={(e) => { const x = e.target.value; change((s) => { s.checkpoints[i] = x; return s; }); }} /></Field>{v.checkpoints.length > 1 && <button type="button" className="ds-btn ds-btn--sm" aria-label={`Remove checkpoint ${i + 1}`} onClick={() => change((s) => { s.checkpoints.splice(i, 1); return s; })}>Remove</button>}</span>))}</div>
          {v.checkpoints.length < PLAN_CHECKS_MAX && <button type="button" className="ds-btn ds-btn--sm pf2-gap" id="plan-check-add" onClick={() => change((s) => { s.checkpoints.push(addDays(s.startOn, s.days - 1)); return s; })}>Add a checkpoint</button>}</fieldset>
        <Field id="plan-support" label="Support offered" required error={err("support")}><TextArea id="plan-support" rows={2} maxLength={PLAN_TEXT_MAX} value={v.support} onChange={set("support")} error={err("support")} /></Field>
      </form>
    </Modal>
  );
}

// ---------- one plan ----------
function MiniForm({ id, label, rows = 2, choices, choiceLabel, submitLabel, run, done, hint }) {
  const toast = useToast();
  const [v, setV] = useState({ text: "", choice: "" }), [error, setError] = useState(null);
  const send = (e) => { e.preventDefault(); const r = run(v); if (!r.ok) { setError(r); document.getElementById(r.field === "result" ? `${id}-choice` : `${id}-text`)?.focus(); return; } bump(); toast(done, "success"); setV({ text: "", choice: "" }); };
  return (
    <form className="pf2-mini" id={id} noValidate onSubmit={send}>
      {choices && <Field id={`${id}-choice`} label={choiceLabel} required error={error?.field === "result" ? error.error : null}><Select id={`${id}-choice`} value={v.choice} placeholder="Choose" options={Object.entries(choices)} onChange={(e) => { const x = e.target.value; setV((s) => ({ ...s, choice: x })); setError(null); }} /></Field>}
      <Field id={`${id}-text`} label={label} required hint={hint} error={error && error.field !== "result" ? error.error : null}><TextArea id={`${id}-text`} rows={rows} maxLength={PLAN_TEXT_MAX} value={v.text} onChange={(e) => { const x = e.target.value; setV((s) => ({ ...s, text: x })); setError(null); }} hint={hint} /></Field>
      <button type="submit" className="ds-btn ds-btn--sm ds-btn--primary">{submitLabel}</button>
    </form>
  );
}
export function PlanBody({ p }) {
  const { userId } = useSession();
  const [checking, setChecking] = useState(null);
  const sure = (r) => (r.field ? r : { ...r, field: "text" });
  return (
    <div className="ds-stack" data-plan={p.id}>
      <section><h3 className="perf-h3">Why</h3><p className="perf-body">{p.reason}</p></section>
      <section><h3 className="perf-h3">Goals</h3><ul className="perf-log">{p.goals.map((g) => <li key={g.id}><strong>{g.title}</strong><span className="perf-says">{`Due ${day(g.due)}`}</span><p className="perf-body">{g.measure}</p></li>)}</ul></section>
      <section><h3 className="perf-h3">Checkpoints</h3><ol className="pf2-checks">{p.checkpoints.map((c) => (
        <li key={c.id} data-state={c.at ? c.result : c.due ? "due" : "next"}><strong>{day(c.on)}</strong><span>{c.at ? CHECK_RESULT[c.result] : c.due ? "Due now" : "To come"}</span>{c.note && <p className="perf-body">{c.note}</p>}
          {p.can.check && c.due && (checking === c.id ? <MiniForm id={`check-${c.id}`} label="What you talked about" hint="The person reads this." choices={CHECK_RESULT} choiceLabel="How it is going" submitLabel="Save the checkpoint" done="Checkpoint saved." run={(v) => { const r = recordCheckpoint(userId, p.id, c.id, { note: v.text, result: v.choice }); if (r.ok) setChecking(null); return sure(r); }} /> : <button type="button" className="ds-btn ds-btn--sm" data-check={c.id} onClick={() => setChecking(c.id)}>Record it</button>)}</li>))}</ol></section>
      <section><h3 className="perf-h3">Support offered</h3><p className="perf-body">{p.support}</p></section>
      {p.personNote && <section><h3 className="perf-h3">{p.own ? "Your note" : `${p.name}'s note`}</h3><p className="perf-body">{p.personNote}</p></section>}
      {p.decision && <section><h3 className="perf-h3">HR's words</h3><p className="perf-body">{p.decision}</p></section>}
      {p.outcome && <section><h3 className="perf-h3">{`How it ended: ${OUTCOMES[p.outcome.result].toLowerCase()}`}</h3><p className="perf-body">{p.outcome.reason}</p></section>}
      {p.can.note && <details className="perf-history"><summary>{p.personNote ? "Change your note" : "Add a note"}</summary><MiniForm id="plan-note" label="Your note" hint="Your manager and HR read this." submitLabel="Save the note" done="Note saved." run={(v) => notePlan(userId, p.id, v.text)} /></details>}
      {p.can.close && <details className="perf-history"><summary>Record how it ended</summary><MiniForm id="plan-close" label="Why" hint="The person reads this. The plan closes." choices={OUTCOMES} choiceLabel="It ended" submitLabel="Close the plan" done="The plan is closed." run={(v) => sure(closePlan(userId, p.id, { result: v.choice, reason: v.text }))} /></details>}
    </div>
  );
}
export function PlanDialog({ id, onClose }) {
  const { userId } = useSession();
  const toast = useToast(), confirm = useConfirm();
  const p = useData(() => getPlan(userId, id), [userId, id]);
  const [why, setWhy] = useState(null), [error, setError] = useState(null);
  if (!p) return <Modal open onClose={onClose} id="plan-view" title="Plan" footer={<button type="button" className="ds-btn" onClick={onClose}>Close</button>}><EmptyLine className="ds-hint">Nothing here for you.</EmptyLine></Modal>;
  const run = (r, words) => { if (!r.ok) { if (r.field) setError(r.error); else toast(r.error, "danger"); return false; } bump(); toast(words, "success"); setWhy(null); return true; };
  const approve = async () => { if (await confirm({ message: `Start this plan for ${p.name}?\nThey can read it from now on.`, confirmLabel: "Start it" })) run(decidePlan(userId, id, "approve"), "The plan has started."); };
  const back = async () => { if (await confirm({ message: "Take this proposal back?", confirmLabel: "Take it back" }) && run(withdrawPlan(userId, id), "Taken back.")) onClose(); };
  return (
    <Modal open onClose={onClose} id="plan-view" size="lg" title={p.own ? "Your improvement plan" : `Improvement plan, ${p.name}`} desc={`${stateWords(p)}${p.late ? ", late" : ""}. ${whenWords(p)}. Proposed by ${p.proposedByName}`}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Close</button>{p.can.withdraw && <button type="button" className="ds-btn" id="plan-withdraw" onClick={back}>Take it back</button>}{p.can.decide && why === null && <><button type="button" className="ds-btn ds-btn--danger" id="plan-decline" onClick={() => setWhy("")}>Decline</button><button type="button" className="ds-btn ds-btn--primary" id="plan-approve" onClick={approve}>Approve the start</button></>}
        {p.can.acknowledge && <button type="button" className="ds-btn ds-btn--primary" id="plan-ack" onClick={() => run(acknowledgePlan(userId, id), "Acknowledged.")}>Acknowledge</button>}</>}>
      {why !== null && p.can.decide && <form id="plan-decline-form" className="pf2-mini pf2-top" noValidate onSubmit={(e) => { e.preventDefault(); run(decidePlan(userId, id, "decline", why), "Declined. Their manager reads why."); }}><Field id="plan-why" label="Why doesn't it start?" required hint="Their manager reads this. The person is never told of the proposal." error={error}><TextArea id="plan-why" rows={2} maxLength={PLAN_TEXT_MAX} value={why} onChange={(e) => { setWhy(e.target.value); setError(null); }} error={error} /></Field><span className="perf-actions"><button type="button" className="ds-btn ds-btn--sm" onClick={() => setWhy(null)}>Back</button><button type="submit" className="ds-btn ds-btn--sm ds-btn--danger">Decline the plan</button></span></form>}
      <PlanBody p={p} />
    </Modal>
  );
}
function PlanRows({ list, onOpen, withName }) {
  return <ul className="perf-rows">{list.map((p, i) => (
    <li className="perf-row" key={p.id} data-plan-row={p.id} data-dom={p.late ? "alert" : DOM[p.status]} style={{ "--i": i }}><div className="perf-goal__main"><button type="button" className="perf-goal__open" onClick={() => onOpen(p.id)}>{withName ? p.name : p.status === "proposed" ? "Proposed plan" : `${p.days}-day plan`}</button><span className="perf-goal__meta">{whenWords(p)}</span></div>{p.checkpoints.some((c) => c.due) && <Pill tone="warning">Checkpoint due</Pill>}<Pill tone={TONE[p.status]}>{stateWords(p)}</Pill></li>))}</ul>;
}
// My performance, Plan: drawn only for a person who has one
export function MyPlans({ onOpen }) {
  const { userId } = useSession();
  const list = useData(() => plansOf(userId, userId), [userId]);
  if (!list.length) return <EmptyState title="Nothing here." />;
  const now = list.find((p) => p.status === "active"), rest = list.filter((p) => p !== now);
  return (
    <div className="ds-stack" id="my-plans">
      {now && <Card id="my-plan" title="Your improvement plan" meta={`${whenWords(now)}. Only you, your manager and HR can see it`} actions={now.ackAt ? <Pill tone="success">{`Acknowledged on ${dayOf(now.ackAt)}`}</Pill> : <AckButton id={now.id} />}><PlanBody p={now} /></Card>}
      {rest.length > 0 && <Card id="my-old-plans" title="Earlier plans"><PlanRows list={rest} onOpen={onOpen} /></Card>}
    </div>
  );
}
function AckButton({ id }) {
  const { userId } = useSession();
  const toast = useToast();
  return <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="my-plan-ack" onClick={() => { const r = acknowledgePlan(userId, id); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast("Acknowledged.", "success"); }}>Acknowledge</button>;
}
// on one person's page, for their manager and HR
export function PersonPlans({ personId, onOpen }) {
  const { userId } = useSession();
  const [adding, setAdding] = useState(false);
  const list = useData(() => plansOf(userId, personId), [userId, personId]), live = list.some((p) => ["proposed", "active"].includes(p.status)), hr = mayManagePerformance(userId);
  return (
    <Card id="person-plans" title="Improvement plan" meta="Only the person, their manager and HR can see one" actions={!live && <button type="button" className="ds-btn ds-btn--sm" id="plan-propose" onClick={() => setAdding(true)}>{hr ? "Start a plan" : "Propose a plan"}</button>}>
      {list.length ? <PlanRows list={list} onOpen={onOpen} /> : <EmptyLine className="ds-hint">None.</EmptyLine>}
      {adding && <PlanForm personId={personId} onClose={() => setAdding(false)} />}
    </Card>
  );
}
export default function PlansTab({ onOpen }) {
  const { userId } = useSession();
  const [adding, setAdding] = useState(false);
  const list = useData(() => allPlans(userId) ?? [], [userId]), waiting = list.filter((p) => p.status === "proposed"), active = list.filter((p) => p.status === "active"), rest = list.filter((p) => !["proposed", "active"].includes(p.status));
  return (
    <div className="ds-stack" id="plans">
      <div className="perf-bar"><p className="ds-hint">Only the person, their manager and HR can see a plan.</p><button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="plan-new" onClick={() => setAdding(true)}>Start a plan</button></div>
      {!list.length && <EmptyState title="No improvement plans." text="A manager proposes one for a direct report and HR approves the start, or HR starts one here." />}
      {waiting.length > 0 && <Card id="plans-waiting" title="Waiting for HR" meta={`${nameOf(waiting[0].proposedBy)}${waiting.length > 1 ? " and others" : ""} proposed ${waiting.length > 1 ? "these" : "this"}`}><PlanRows list={waiting} withName onOpen={onOpen} /></Card>}
      {active.length > 0 && <Card id="plans-active" title="In progress" meta={plural(active.length, "plan")}><PlanRows list={active} withName onOpen={onOpen} /></Card>}
      {rest.length > 0 && <details className="perf-history" id="plans-rest"><summary>{plural(rest.length, "finished plan")}</summary><PlanRows list={rest} withName onOpen={onOpen} /></details>}
      {adding && <PlanForm onClose={() => setAdding(false)} />}
    </div>
  );
}