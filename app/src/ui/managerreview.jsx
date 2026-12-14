// PM2: writing a manager review (data/manager-reviews.js decides): the list of the ones to write on My team, and the form with the person's submitted
// self-review beside it. A draft is drawn for its author only: reviewSheet gives nobody else one. Once submitted the same page shows it read only, with the
// rating that came out of calibration after the lock, and the recommendation (ui/calibration.jsx).
import { useState } from "react";
import { reviewsToWrite, reviewSheet, saveManagerReview, submitManagerReview, openSelfReview, ratingSteps, ratingWords, READY_FOR, REVIEW_TEXT_MAX } from "../../../assets/js/data/manager-reviews.js";
import { ratingFor } from "../../../assets/js/data/calibration.js";
import { Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, TextArea, Select, Person } from "../components/Form.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { day, dayOf, plural } from "./performance.jsx";
import { Rating, ReviewAnswers } from "./selfreview.jsx";
import { Recommendation } from "./recommend.jsx";
import "../design/perf.css";
import "../design/perf2.css";

const STATE = { none: ["Not started", ""], draft: ["Draft", "warning"], submitted: ["Submitted", "success"] };
const DOM = { none: "neutral", draft: "leave", submitted: "money" };

// My team: the reviews this person writes in the open cycles
export function ReviewsToWrite({ onOpen }) {
  const { userId } = useSession();
  const list = useData(() => reviewsToWrite(userId), [userId]);
  if (!list.length) return null;
  const left = list.filter((r) => r.canWrite).length;
  return (
    <Card id="reviews-to-write" title="Reviews you write" meta={left ? `${plural(left, "review")} to go, open until ${day(list.find((r) => r.canWrite).until)}` : list.every((r) => r.status === "submitted") ? "All submitted" : "The time to write them is over"}>
      <ul className="perf-rows">{list.map((r, i) => (
        <li className="perf-row" key={`${r.cycleId}-${r.userId}`} data-write={r.userId} data-dom={DOM[r.status]} style={{ "--i": i }}>
          <div className="perf-goal__main"><strong>{r.name}</strong><span className="perf-goal__meta">{r.designation}</span></div>
          <Pill tone={STATE[r.status][1]}>{STATE[r.status][0]}</Pill>
          {(r.canWrite || r.status === "submitted") && <button type="button" className={`ds-btn ds-btn--sm${r.canWrite ? " ds-btn--primary" : ""}`} aria-label={`${r.canWrite ? (r.status === "draft" ? "Continue" : "Write") : "Open"} the review of ${r.name}`} onClick={() => onOpen(r.userId, r.cycleId)}>{r.canWrite ? (r.status === "draft" ? "Continue" : "Write") : "Open"}</button>}
        </li>
      ))}</ul>
    </Card>
  );
}

function SelfSide({ personId, cycle, self }) {
  const { userId } = useSession();
  const toast = useToast();
  const [opened, setOpened] = useState(null);
  const answers = self.answers ?? opened;
  const open = () => { const r = openSelfReview(userId, personId, cycle.id); if (!r.ok) { toast(r.error, "danger"); return; } bump(); setOpened(r.answers); };
  return (
    <Card id="sheet-self" title="Their self-review" meta={answers ? `Submitted on ${day(answers.submittedOn)}` : undefined} className="pf2-side">
      {answers ? <ReviewAnswers review={answers} viewerId={userId} />
        : self.door ? <div className="ds-stack"><p className="ds-hint">You review them for HR. Opening it is written in the audit trail.</p><button type="button" className="ds-btn ds-btn--sm perf-left" id="sheet-self-open" onClick={open}>Read the self-review</button></div>
        : <p className="ds-hint">They haven't submitted one.</p>}
    </Card>
  );
}

// the overall rating: buttons for whole numbers and halves, a list when the cycle rates in tenths
function Overall({ cycle, value, onChange, error }) {
  const steps = ratingSteps(cycle);
  if (steps.length > 9) return <Field id="mr-overall" label="Overall rating" required error={error}><Select id="mr-overall" value={value ?? ""} placeholder="Choose a rating" options={steps.map((s) => [String(s), ratingWords(cycle, s)])} onChange={(e) => onChange(Number(e.target.value))} error={error} /></Field>;
  return (
    <fieldset className="perf-rate" id="mr-overall" tabIndex={-1} data-rated={value || undefined}><legend>Overall rating</legend>
      <div className="perf-rate__row">{steps.map((s) => <label key={s} title={ratingWords(cycle, s)}><input type="radio" name="mr-overall" value={s} checked={value === s} onChange={() => onChange(s)} /><span aria-hidden="true">{s}</span><span className="visually-hidden">{ratingWords(cycle, s)}</span></label>)}<span className="perf-rate__words">{value ? ratingWords(cycle, value) : "Not rated yet"}</span></div>
      {error && <p className="ds-hint perf-error" role="alert">{error}</p>}
    </fieldset>
  );
}

function Form({ d }) {
  const { userId } = useSession();
  const toast = useToast(), confirm = useConfirm();
  const { cycle, goals, user, review } = d;
  const [v, setV] = useState(() => ({ competencies: review?.competencies ?? {}, goals: review?.goals ?? {}, overall: review?.overall ?? null, strengths: review?.strengths ?? "", development: review?.development ?? "", readyFor: review?.readyFor ?? "none" }));
  const [error, setError] = useState(null), [dirty, setDirty] = useState(false);
  const touch = (next) => { setV(next); setDirty(true); setError(null); };
  const put = (group, id, k) => (x) => touch((s) => ({ ...s, [group]: { ...s[group], [id]: { rating: null, comment: "", ...s[group][id], [k]: x } } }));
  const text = (k) => (e) => { const x = e.target.value; touch((s) => ({ ...s, [k]: x })); };
  const err = (k) => (error?.field === k ? error.error : null);
  const finish = (r, words) => { if (!r.ok) { setError(r); document.getElementById(`mr-${r.field}`)?.focus(); if (!r.field) toast(r.error, "danger"); return; } setDirty(false); bump(); toast(words, "success"); };
  const send = async () => {
    if (!(await confirm({ message: `Submit your review of ${user.name}?\nIt is locked then and goes to calibration. ${user.name} doesn't see it until HR releases the results.`, confirmLabel: "Submit", cancelLabel: "Keep writing" }))) return;
    finish(submitManagerReview(userId, user.id, cycle.id, v), "Submitted for calibration.");
  };
  const parts = [...cycle.competencies.map((c) => v.competencies[c.id]?.rating), ...goals.map((g) => v.goals[g.id]?.rating), v.overall, v.strengths.trim().length > 2, v.development.trim().length > 2], filled = parts.filter(Boolean).length;
  const rate = (group, id, label, hint) => <Rating key={id} id={`mr-${group}-${id}`} label={label} hint={hint} cycle={cycle} value={v[group][id]?.rating ?? null} comment={v[group][id]?.comment ?? ""} onChange={put(group, id, "rating")} onComment={put(group, id, "comment")} error={err(`${group}-${id}`)} />;
  return (
    <form className="ds-stack" id="mr-form" noValidate onSubmit={(e) => { e.preventDefault(); finish(saveManagerReview(userId, user.id, cycle.id, v), "Draft saved. Only you can read it."); }}>
      <div className="perf-weight" data-dom={filled === parts.length ? "money" : "approvals"}><div className="perf-weight__head"><strong>{`${filled} of ${parts.length} parts done`}</strong><span>{`Open until ${day(cycle.phases.manager.to)}. Only you read it until you submit.`}</span></div><div className="perf-meter__track" aria-hidden="true"><span className="perf-meter__bar" style={{ width: `${(filled / parts.length) * 100}%` }} /></div></div>
      <Card id="mr-competencies" title="Competencies"><div className="perf-rates">{cycle.competencies.map((c) => rate("competencies", c.id, c.name, c.description))}</div></Card>
      {goals.length > 0 && <Card id="mr-goals" title="Goals"><div className="perf-rates">{goals.map((g) => rate("goals", g.id, g.title, `Weight ${g.weight}, ${g.percent}% done`))}</div></Card>}
      <Card id="mr-words" title="Overall"><div className="ds-stack">
        <Overall cycle={cycle} value={v.overall} onChange={(x) => touch((s) => ({ ...s, overall: x }))} error={err("overall")} />
        <Field id="mr-strengths" label="Strengths" required error={err("strengths")}><TextArea id="mr-strengths" rows={3} maxLength={REVIEW_TEXT_MAX} value={v.strengths} onChange={text("strengths")} error={err("strengths")} /></Field>
        <Field id="mr-development" label="Development areas" required error={err("development")}><TextArea id="mr-development" rows={3} maxLength={REVIEW_TEXT_MAX} value={v.development} onChange={text("development")} error={err("development")} /></Field>
        <Field id="mr-readyFor" label="Ready for" hint="For HR at calibration. The person isn't shown this." error={err("readyFor")}><Select id="mr-readyFor" value={v.readyFor} options={Object.entries(READY_FOR)} onChange={text("readyFor")} hint="For HR at calibration. The person isn't shown this." /></Field>
      </div></Card>
      <div className="perf-sticky"><span className="ds-hint" role="status">{dirty ? "You have changes that aren't saved." : review?.savedAt ? `Draft saved on ${dayOf(review.savedAt)}.` : ""}</span><span className="perf-actions"><button type="submit" className="ds-btn" id="mr-save">Save draft</button><button type="button" className="ds-btn ds-btn--primary" id="mr-submit" onClick={send}>Submit</button></span></div>
    </form>
  );
}

// a submitted manager review, whole (its author, HR in calibration)
export function ManagerAnswers({ review, cycle, goalTitles = {} }) {
  const line = (key, name, a) => <li key={key}><strong>{name}</strong><span className="perf-says">{ratingWords(cycle, a?.rating)}</span>{a?.comment && <p className="perf-body">{a.comment}</p>}</li>;
  return (
    <div className="ds-stack" id="manager-answers">
      <section><h3 className="perf-h3">Competencies</h3><ul className="perf-log">{cycle.competencies.map((c) => line(c.id, c.name, review.competencies[c.id]))}</ul></section>
      {Object.keys(review.goals).length > 0 && <section><h3 className="perf-h3">Goals</h3><ul className="perf-log">{Object.entries(review.goals).map(([id, a]) => line(id, goalTitles[id] ?? id, a))}</ul></section>}
      <section><h3 className="perf-h3">Strengths</h3><p className="perf-body">{review.strengths}</p></section>
      <section><h3 className="perf-h3">Development areas</h3><p className="perf-body">{review.development}</p></section>
      <section><h3 className="perf-h3">Ready for</h3><p className="perf-body">{READY_FOR[review.readyFor]}</p></section>
    </div>
  );
}

// ?review=<person>&cycle=<cycle>: the form, or what was submitted
export function ReviewPage({ personId, cycleId, onBack }) {
  const { userId } = useSession();
  const d = useData(() => { const s = reviewSheet(userId, personId, cycleId); return s && { ...s, rating: ratingFor(userId, personId, cycleId) }; }, [userId, personId, cycleId]);
  if (!d) return <EmptyState title="Nothing here for you." text="Only the person's reviewer opens this." />;
  const { review, cycle, rating } = d;
  return (
    <div className="ds-stack" id="review-sheet" data-person={personId}>
      <div className="perf-bar"><Person name={d.user.name} sub={`${d.user.designation}, ${cycle.name}`} /><button type="button" className="ds-btn ds-btn--sm" id="sheet-back" onClick={onBack}>My team</button></div>
      <div className="perf-split pf2-sheet">
        {d.canWrite ? <Form key={cycle.id} d={d} /> : review?.status === "submitted" ? (
          <div className="ds-stack">
            <Card id="sheet-rating" title="Overall rating" meta={`Submitted on ${day(review.submittedOn)}`}>
              <dl className="pf2-two"><div><dt>You gave</dt><dd>{ratingWords(cycle, rating?.given ?? review.overall)}</dd></div><div><dt>After calibration</dt><dd>{rating?.final == null ? "HR is still calibrating" : ratingWords(cycle, rating.final)}</dd></div></dl>
              {rating?.changed && <p className="pf2-why"><strong>Why it changed</strong>{rating.reason}</p>}
            </Card>
            <Recommendation personId={personId} cycleId={cycleId} />
            <Card id="sheet-review" title="Your review"><ManagerAnswers review={review} cycle={cycle} goalTitles={Object.fromEntries(d.goals.map((g) => [g.id, g.title]))} /></Card>
          </div>
        ) : <EmptyState title="The manager review isn't open." text={review ? "Your draft stays yours: nobody else read it." : `It was open from ${day(cycle.phases.manager.from)} to ${day(cycle.phases.manager.to)}.`} />}
        <SelfSide personId={personId} cycle={cycle} self={d.self} />
      </div>
    </div>
  );
}