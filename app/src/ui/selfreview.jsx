// PM1: the self-review (data/self-reviews.js decides): the person's form in the phase, the same answers read only once submitted, and what the
// manager sees. A draft is never drawn for anyone but its owner: readSelfReview gives the manager nothing until it is submitted.
import { useState } from "react";
import { mySelfReview, readSelfReview, selfReviewStatus, reopenAsk, saveSelfReview, submitSelfReview, askReopen, answerReopen, REVIEW_STATUS, COMMENT_MAX, LONG_MAX } from "../../../assets/js/data/self-reviews.js";
import { getCycle, scaleLabel } from "../../../assets/js/data/perf-cycles.js";
import { getGoal } from "../../../assets/js/data/perf-goals.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, TextArea } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { nameOf, day, dayOf } from "./performance.jsx";
import "../design/perf.css";

export const REVIEW_TONE = { none: "", draft: "warning", submitted: "success" };

// one rating: five choices as a row of buttons (radio), the chosen label in words under it
export function Rating({ id, label, hint, cycle, value, onChange, comment, onComment, error, max = COMMENT_MAX }) {
  return (
    <fieldset className="perf-rate" id={id} data-rated={value || undefined} tabIndex={-1}>
      <legend>{label}</legend>
      {hint && <p className="ds-hint">{hint}</p>}
      <div className="perf-rate__row">{cycle.scale.map((s) => (
        <label key={s.value} title={s.label}><input type="radio" name={id} value={s.value} checked={value === s.value} onChange={() => onChange(s.value)} /><span aria-hidden="true">{s.value}</span><span className="visually-hidden">{`${s.value}, ${s.label}`}</span></label>
      ))}<span className="perf-rate__words">{value ? scaleLabel(cycle, value) : "Not rated yet"}</span></div>
      {error && <p className="ds-hint perf-error" role="alert">{error}</p>}
      <Field id={`${id}-comment`} label="Comment (optional)"><TextArea id={`${id}-comment`} rows={2} maxLength={max} value={comment} onChange={(e) => onComment(e.target.value)} /></Field>
    </fieldset>
  );
}

// the answers, read only (the person after submitting, and their manager)
export function ReviewAnswers({ review, viewerId }) {
  const cycle = getCycle(review.cycleId);
  const line = (key, name, a) => <li key={key}><strong>{name}</strong><span className="perf-says">{a?.rating ? `${a.rating}, ${scaleLabel(cycle, a.rating)}` : "Not rated"}</span>{a?.comment && <p className="perf-body">{a.comment}</p>}</li>;
  return (
    <div className="ds-stack" id="review-answers">
      <section><h3 className="perf-h3">Competencies</h3><ul className="perf-log">{cycle.competencies.map((c) => line(c.id, c.name, review.competencies[c.id]))}</ul></section>
      {Object.keys(review.goals).length > 0 && <section><h3 className="perf-h3">Goals</h3><ul className="perf-log">{Object.entries(review.goals).map(([id, a]) => line(id, getGoal(viewerId, id)?.title ?? id, a))}</ul></section>}
      <section><h3 className="perf-h3">Overall</h3><p className="perf-body">{review.overall}</p></section>
      <section><h3 className="perf-h3">What I want to grow in</h3><p className="perf-body">{review.grow}</p></section>
    </div>
  );
}

function AskDialog({ cycleId, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [text, setText] = useState(""), [error, setError] = useState(null);
  const send = (e) => { e.preventDefault(); const r = askReopen(userId, cycleId, text); if (!r.ok) { setError(r.error); document.getElementById("reopen-reason")?.focus(); return; } bump(); toast("Asked. You can change it once it is reopened.", "success"); onClose(); };
  return (
    <Modal open onClose={onClose} id="reopen-modal" title="Ask to reopen it" desc="Your manager or HR can allow it."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="reopen-form" className="ds-btn ds-btn--primary">Ask</button></>}>
      <form id="reopen-form" noValidate onSubmit={send}><Field id="reopen-reason" label="Why?" required error={error}><TextArea id="reopen-reason" rows={2} maxLength={300} value={text} onChange={(e) => { setText(e.target.value); setError(null); }} error={error} /></Field></form>
    </Modal>
  );
}

function Form({ d }) {
  const { userId } = useSession();
  const toast = useToast(), confirm = useConfirm();
  const { cycle, goals } = d;
  const [v, setV] = useState(() => ({ competencies: d.review?.competencies ?? {}, goals: d.review?.goals ?? {}, overall: d.review?.overall ?? "", grow: d.review?.grow ?? "" }));
  const [error, setError] = useState(null), [dirty, setDirty] = useState(false);
  const put = (group, id, k) => (x) => { setV((s) => ({ ...s, [group]: { ...s[group], [id]: { rating: null, comment: "", ...s[group][id], [k]: x } } })); setDirty(true); setError(null); };
  const text = (k) => (e) => { const x = e.target.value; setV((s) => ({ ...s, [k]: x })); setDirty(true); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const finish = (r, words) => { if (!r.ok) { setError(r); document.getElementById(`review-${r.field}`)?.focus(); if (!r.field) toast(r.error, "danger"); return; } setDirty(false); bump(); toast(words, "success"); };
  const send = async () => {
    if (!(await confirm({ message: "Submit your self-review?\nIt is locked then, and your manager can read it. HR sees this at calibration.", confirmLabel: "Submit", cancelLabel: "Keep writing" }))) return;
    finish(submitSelfReview(userId, v), "Submitted. Your manager can read it now.");
  };
  const total = cycle.competencies.length + goals.length + 2, filled = cycle.competencies.filter((c) => v.competencies[c.id]?.rating).length + goals.filter((g) => v.goals[g.id]?.rating).length + (v.overall.trim().length > 2) + (v.grow.trim().length > 2);
  const rate = (group, id, label, hint) => <Rating key={id} id={`review-${group}-${id}`} label={label} hint={hint} cycle={cycle} value={v[group][id]?.rating ?? null} comment={v[group][id]?.comment ?? ""} onChange={put(group, id, "rating")} onComment={put(group, id, "comment")} error={err(`${group}-${id}`)} />;
  return (
    <form className="ds-stack" id="review-form" noValidate onSubmit={(e) => { e.preventDefault(); finish(saveSelfReview(userId, v), "Draft saved. Only you can read it."); }}>
      <div className="perf-weight" data-dom={filled === total ? "money" : "approvals"}><div className="perf-weight__head"><strong>{`${filled} of ${total} parts done`}</strong><span>{d.review?.reopened ? "Reopened for you: submit it again when you're done." : `Open until ${day(cycle.phases.self.to)}. Only you read it until you submit.`}</span><span id="review-who-reads">Then your manager reads it. HR sees this at calibration.</span></div><div className="perf-meter__track" aria-hidden="true"><span className="perf-meter__bar" style={{ width: `${(filled / total) * 100}%` }} /></div></div>
      <Card id="review-competencies" title="Competencies"><div className="perf-rates">{cycle.competencies.map((c) => rate("competencies", c.id, c.name, c.description))}</div></Card>
      {goals.length > 0 && <Card id="review-goals" title="Your goals"><div className="perf-rates">{goals.map((g) => rate("goals", g.id, g.title, `${g.percent}% done`))}</div></Card>}
      <Card id="review-words" title="In your words"><div className="ds-stack">
        <Field id="review-overall" label="Overall" required error={err("overall")}><TextArea id="review-overall" rows={4} maxLength={LONG_MAX} value={v.overall} onChange={text("overall")} error={err("overall")} /></Field>
        <Field id="review-grow" label="What I want to grow in" required error={err("grow")}><TextArea id="review-grow" rows={3} maxLength={LONG_MAX} value={v.grow} onChange={text("grow")} error={err("grow")} /></Field>
      </div></Card>
      <div className="perf-sticky"><span className="ds-hint" role="status">{dirty ? "You have changes that aren't saved." : d.review?.savedAt ? `Draft saved on ${dayOf(d.review.savedAt)}.` : ""}</span><span className="perf-actions"><button type="submit" className="ds-btn" id="review-save">Save draft</button><button type="button" className="ds-btn ds-btn--primary" id="review-submit" onClick={send}>Submit</button></span></div>
    </form>
  );
}

export default function SelfReview() {
  const { userId } = useSession();
  const [asking, setAsking] = useState(false);
  const d = useData(() => mySelfReview(userId), [userId]);
  if (!d) return <EmptyState title="No self-review now." text="It opens with a review cycle. Your reminders tell you when it's time." />;
  const { cycle, review } = d, today = todayLocal();
  if (d.canWrite) return <Form key={review?.reopened ? "again" : "first"} d={d} />;
  if (review?.status === "submitted") {
    return (
      <Card id="review-done" title="Your self-review" meta={`Submitted on ${day(review.submittedOn)}`} actions={review.reopen ? <Pill tone="warning">Asked to reopen</Pill> : d.canAsk && <button type="button" className="ds-btn ds-btn--sm" id="review-ask" onClick={() => setAsking(true)}>Ask to reopen</button>}>
        <ReviewAnswers review={review} viewerId={userId} />
        {asking && <AskDialog cycleId={cycle.id} onClose={() => setAsking(false)} />}
      </Card>
    );
  }
  return <EmptyState title={today < cycle.phases.self.from ? "It isn't time yet." : "The self-review has closed."} text={today < cycle.phases.self.from ? `You can write it from ${day(cycle.phases.self.from)} to ${day(cycle.phases.self.to)}.` : `It was open until ${day(cycle.phases.self.to)}.${review ? " Your draft stays yours: nobody else read it." : ""}`} />;
}

// For the manager and HR: the status; the answers for the manager once submitted; the ask to reopen with its two answers
export function PersonReview({ personId, cycle }) {
  const { userId } = useSession();
  const toast = useToast();
  const d = useData(() => ({ status: selfReviewStatus(userId, personId, cycle.id), review: readSelfReview(userId, personId, cycle.id), ask: reopenAsk(userId, personId, cycle.id) }), [userId, personId, cycle.id]);
  if (!d.status) return null;
  const answer = (yes) => { const r = answerReopen(userId, d.ask.id, yes); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(yes ? `Reopened for ${nameOf(personId)}.` : "Declined. It stays submitted.", "success"); };
  return (
    <Card id="person-review" title="Self-review" meta={d.status.submittedOn ? `Submitted on ${day(d.status.submittedOn)}` : undefined} actions={<Pill tone={REVIEW_TONE[d.status.status]}>{REVIEW_STATUS[d.status.status]}</Pill>}>
      {d.ask && <div className="perf-proposal" id="reopen-ask"><h3>{`${nameOf(personId)} asks to reopen it`}</h3><p>{d.ask.reason}</p><div className="perf-actions"><button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="reopen-allow" onClick={() => answer(true)}>Allow</button><button type="button" className="ds-btn ds-btn--sm" id="reopen-decline" onClick={() => answer(false)}>Decline</button></div></div>}
      {d.review ? <ReviewAnswers review={d.review} viewerId={userId} /> : <p className="ds-hint">{d.status.status === "submitted" ? "Their manager reads it. HR can read it on the Calibration tab once calibration begins." : "You can read it once they submit it."}</p>}
    </Card>
  );
}