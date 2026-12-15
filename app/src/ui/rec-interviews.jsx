// RC1: interviews and blind scorecards on screen: scheduling one, an interview with its actions, the scorecard form and the scorecards. Who reads whose
// scorecard is decided by data/rec-interviews.js scorecardsOf: while it says blind, nothing of the others' is here to draw.
import { useState } from "react";
import { Link } from "react-router-dom";
import { scheduleInterview, rescheduleInterview, cancelInterview, submitScorecard, reviseScorecard, recordOutcome, scorecardsOf, panelChoices, MODES, MINUTES, RECOMMENDATIONS, OUTCOMES, PANEL_MAX } from "../../../assets/js/data/rec-interviews.js";
import { recSettings } from "../../../assets/js/data/rec-settings.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useData, useSession } from "../data/hooks.js";
import { ReasonDialog, Tag, candidateUrl, dayTime, useDo } from "./rec-parts.jsx";

const REC_DOM = { "strong-hire": "money", hire: "money", hold: "leave", "no-hire": "alert" };
const OUTCOME_DOM = { advance: "money", hold: "leave", reject: "alert" };

// interview: to move one, else a new one for candidateId + requisitionId
export function InterviewDialog({ interview = null, candidateId, requisitionId, onClose }) {
  const { userId } = useSession();
  const run = useDo();
  const people = useData(() => panelChoices(interview?.candidateId ?? candidateId), [candidateId]);
  const [f, setF] = useState(() => ({ name: interview?.name ?? "", mode: interview?.mode ?? "video", date: interview?.date ?? "", time: interview?.time ?? "", minutes: String(interview?.minutes ?? 60), place: interview?.place ?? "", panel: interview?.panel.map((p) => p.id) ?? [], reason: "" }));
  const [error, setError] = useState(null);
  const set = (k) => (e) => { const v = e.target.value; setF((s) => ({ ...s, [k]: v })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const name = (id) => people.find((p) => p.id === id)?.name ?? id;
  const save = (e) => {
    e.preventDefault();
    const { reason, ...fields } = f;
    const r = interview ? rescheduleInterview(userId, interview.id, { ...fields, minutes: Number(fields.minutes) }, reason) : scheduleInterview(userId, { ...fields, candidateId, requisitionId });
    if (!r.ok) { setError(r); document.getElementById(`iv-${r.field ?? "name"}`)?.focus(); return; }
    run(r, interview ? "Interview moved. The panel is told." : "Interview scheduled. The panel is told."); onClose();
  };
  return (
    <Modal open onClose={onClose} id="iv-modal" title={interview ? `Move ${interview.name}` : "Schedule an interview"}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="iv-form" className="ds-btn ds-btn--primary" id="iv-save">{interview ? "Save the change" : "Schedule"}</button></>}>
      <form id="iv-form" className="ds-stack" noValidate onSubmit={save}>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <div className="ds-form-grid">
          <Field id="iv-name" label="Round" required error={err("name")}><Input id="iv-name" value={f.name} maxLength={60} placeholder="Technical round" onChange={set("name")} error={err("name")} /></Field>
          <Field id="iv-mode" label="How" required error={err("mode")}><Select id="iv-mode" value={f.mode} options={Object.entries(MODES)} onChange={set("mode")} error={err("mode")} /></Field>
          <Field id="iv-date" label="Day" required error={err("date")}><Input id="iv-date" type="date" min={todayLocal()} value={f.date} onChange={set("date")} error={err("date")} /></Field>
          <Field id="iv-time" label="Time" required error={err("time")}><Input id="iv-time" type="time" value={f.time} onChange={set("time")} error={err("time")} /></Field>
          <Field id="iv-minutes" label="How long" required error={err("minutes")}><Select id="iv-minutes" value={f.minutes} options={MINUTES.map((m) => [String(m), `${m} minutes`])} onChange={set("minutes")} error={err("minutes")} /></Field>
          <Field id="iv-place" label="Place or link" error={err("place")}><Input id="iv-place" value={f.place} maxLength={200} onChange={set("place")} error={err("place")} /></Field>
        </div>
        <Field id="iv-panel" label={`Interviewers (1 to ${PANEL_MAX})`} required error={err("panel")} hint="They see the candidate's card and resume, and this interview on their calendar.">
          {f.panel.length > 0 && <ul className="rc-chips" id="iv-panel-list">{f.panel.map((id) => <li key={id}>{name(id)}<button type="button" aria-label={`Take ${name(id)} off`} onClick={() => setF((s) => ({ ...s, panel: s.panel.filter((x) => x !== id) }))}>×</button></li>)}</ul>}
          <Select id="iv-panel" value="" placeholder={f.panel.length >= PANEL_MAX ? "The panel is full" : "Add a person"} disabled={f.panel.length >= PANEL_MAX} options={people.filter((p) => !f.panel.includes(p.id)).map((p) => [p.id, `${p.name}${p.designation ? `, ${p.designation}` : ""}`])}
            onChange={(e) => { const id = e.target.value; if (id) setF((s) => ({ ...s, panel: [...s.panel, id] })); setError(null); }} error={err("panel")} hint="1" />
        </Field>
        {interview && <Field id="iv-reason" label="Why it moves" required error={err("reason")}><TextArea id="iv-reason" rows={2} maxLength={500} value={f.reason} onChange={set("reason")} error={err("reason")} /></Field>}
      </form>
    </Modal>
  );
}

function Scale({ c, value, onChange, error }) {
  return (
    <fieldset className="ox-rating rc-scale" id={`sc-rating-${c.id}`} tabIndex={-1}>
      <legend>{c.label}</legend>
      <div className="ox-rating__row">
        {[1, 2, 3, 4, 5].map((n) => <label className="ox-rating__opt" key={n}><input type="radio" name={`rate-${c.id}`} value={n} checked={value === n} onChange={() => onChange(n)} /><span>{n}</span></label>)}
      </div>
      {error && <span className="ds-field__error" role="alert">{error}</span>}
    </fieldset>
  );
}
// mine: the last submitted one, for a correction
export function ScoreDialog({ interview, mine = null, onClose }) {
  const { userId } = useSession();
  const run = useDo();
  const criteria = useData(() => recSettings().criteria);
  const [f, setF] = useState({ ratings: mine ? { ...mine.ratings } : {}, recommendation: mine?.recommendation ?? "", comment: mine?.comment ?? "", why: "" }), [error, setError] = useState(null);
  const put = (patch) => { setF((s) => ({ ...s, ...patch })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (e) => {
    e.preventDefault();
    const r = mine ? reviseScorecard(userId, interview.id, f, f.why) : submitScorecard(userId, interview.id, f);
    if (!r.ok) { setError(r); document.getElementById(`sc-${r.field ?? "comment"}`)?.focus(); return; }
    run(r, mine ? "Correction added. The first version stays on record." : "Scorecard submitted."); onClose();
  };
  return (
    <Modal open onClose={onClose} id="score-modal" title={mine ? "Correct your scorecard" : `Scorecard: ${interview.candidate}`} desc={mine ? "Your earlier version is kept." : "1 is weak, 5 is excellent. It locks once you submit it, and you can then read the others'."}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="score-form" className="ds-btn ds-btn--primary" id="score-save">{mine ? "Add the correction" : "Submit"}</button></>}>
      <form id="score-form" className="ds-stack" noValidate onSubmit={save}>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        {criteria.map((c) => <Scale key={c.id} c={c} value={f.ratings[c.id]} onChange={(n) => put({ ratings: { ...f.ratings, [c.id]: n } })} error={err(`rating-${c.id}`)} />)}
        <Field id="sc-recommendation" label="You recommend" required error={err("recommendation")}><Select id="sc-recommendation" value={f.recommendation} placeholder="Choose" options={Object.entries(RECOMMENDATIONS)} onChange={(e) => put({ recommendation: e.target.value })} error={err("recommendation")} /></Field>
        <Field id="sc-comment" label="Comment" required error={err("comment")}><TextArea id="sc-comment" rows={4} maxLength={2000} value={f.comment} onChange={(e) => put({ comment: e.target.value })} error={err("comment")} /></Field>
        {mine && <Field id="sc-why" label="Why you are correcting it" required error={err("why")}><Input id="sc-why" maxLength={500} value={f.why} onChange={(e) => put({ why: e.target.value })} error={err("why")} /></Field>}
      </form>
    </Modal>
  );
}

const average = (r) => { const v = Object.values(r); return v.length ? (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1) : "0"; };
function Scorecard({ s, own }) {
  return (
    <li className="rc-score" data-scorecard={s.id} data-dom={REC_DOM[s.recommendation]}>
      <div className="rc-score__head"><strong>{own ? "Your scorecard" : s.panelist}</strong><Tag dom={REC_DOM[s.recommendation]}>{RECOMMENDATIONS[s.recommendation]}</Tag><span className="rc-count">{`${average(s.ratings)} of 5 on average`}</span></div>
      <dl className="rc-ratings">
        {Object.entries(s.ratings).map(([id, n]) => <div key={id}><dt>{s.labels[id] ?? id}</dt><dd><span className="rc-dots" aria-hidden="true">{[1, 2, 3, 4, 5].map((k) => <i key={k} data-on={k <= n || undefined} />)}</span>{`${n} of 5`}</dd></div>)}
      </dl>
      <p className="rc-words">{s.comment}</p>
      {s.revised > 0 && (
        <details className="rc-earlier"><summary>{`Corrected ${s.revised === 1 ? "once" : `${s.revised} times`}`}</summary>
          <ol className="rc-history">{s.history.map((h, i) => <li key={i}><strong>{i ? `Correction: ${h.why}` : "First version"}</strong><small>{`${dayTime(h.at)}, ${RECOMMENDATIONS[h.recommendation]}, ${average(h.ratings)} of 5`}</small><p>{h.comment}</p></li>)}</ol>
        </details>
      )}
    </li>
  );
}
export function Scorecards({ interview }) {
  const { userId } = useSession();
  const s = useData(() => scorecardsOf(userId, interview.id), [userId, interview.id]);
  if (!s || (!s.submitted && !interview.begun)) return null;
  return (
    <div className="rc-scores" data-scores={interview.id} data-blind={s.blind ? "" : undefined}>
      <p className="rc-count">{`${s.submitted} of ${s.of} scorecards in`}{s.waiting.length > 0 && interview.begun ? `. Waiting for ${s.waiting.join(", ")}` : ""}</p>
      {s.blind && s.submitted > 0 && <p className="ds-hint">You can read the others' once yours is in.</p>}
      {(s.mine || s.cards.length > 0) && <ul className="rc-scorelist">{s.mine && <Scorecard s={s.mine} own />}{s.cards.map((c) => <Scorecard key={c.id} s={c} />)}</ul>}
    </div>
  );
}

// the record of a round's outcome (hiring manager or recruiter)
function OutcomeDialog({ interview, onClose }) {
  const { userId } = useSession();
  const [decision, setDecision] = useState("");
  return (
    <ReasonDialog id="outcome" title={`Outcome of ${interview.name}`} desc="It is recorded here. Moving the candidate on the board is a separate step." label="Why" submit="Record it" act={(text) => recordOutcome(userId, interview.id, decision, text)} done="Outcome recorded." onClose={onClose}>
      <Field id="outcome-decision" label="Outcome" required><Select id="outcome-decision" value={decision} placeholder="Choose" options={Object.entries(OUTCOMES)} onChange={(e) => setDecision(e.target.value)} /></Field>
    </ReasonDialog>
  );
}

// i: a view of data/rec-interviews.js. named: show (and link) the candidate, for a list across candidates
export function InterviewItem({ i, recruiter = false, named = false, scores = true, n = 0 }) {
  const { userId } = useSession();
  const [ask, setAsk] = useState(null);
  const mine = useData(() => scorecardsOf(userId, i.id)?.mine ?? null, [userId, i.id]);
  const off = i.status === "cancelled", locked = i.submitted > 0 || Boolean(i.outcome), why = i.history?.filter((h) => h.reason && ["rescheduled", "cancelled"].includes(h.what)).at(-1);
  return (
    <li className="rc-interview" data-interview={i.id} data-dom={off ? "neutral" : i.begun ? "approvals" : "leave"} style={{ "--i": n }}>
      <div className="rc-interview__when"><strong>{formatDay(i.date, true)}</strong><span>{`${i.time} to ${i.end}`}</span></div>
      <div className="rc-interview__what">
        {named && <Link className="rc-link" to={candidateUrl(i.candidateId, i.requisitionId)}>{i.candidate}</Link>}
        <strong className={named ? "rc-sub" : undefined}>{`Round ${i.round}: ${i.name}`}</strong>
        <small>{[MODES[i.mode], i.place, named ? i.opening : null].filter(Boolean).join(", ")}</small>
        <small>{`With ${i.panel.map((p) => (p.id === userId ? "you" : p.name)).join(", ")}`}</small>
        {why && <small className="rc-why">{`${off ? "Cancelled" : "Moved"}: ${why.reason}`}</small>}
        {i.outcome && <small className="rc-why">{`Outcome: ${i.outcome.reason}`}</small>}
      </div>
      <div className="rc-interview__state">
        {off ? <Tag>Cancelled</Tag> : i.outcome ? <Tag dom={OUTCOME_DOM[i.outcome.decision]}>{OUTCOMES[i.outcome.decision]}</Tag> : <Tag dom={i.begun ? "approvals" : "leave"}>{i.begun ? "Took place" : "To come"}</Tag>}
        {!off && (
          <span className="rc-actions">
            {i.onPanel && i.begun && !mine && <button type="button" className="ds-btn ds-btn--sm ds-btn--primary" data-score={i.id} onClick={() => setAsk("score")}>Fill in the scorecard</button>}
            {mine && <button type="button" className="ds-btn ds-btn--sm" data-correct={i.id} onClick={() => setAsk("correct")}>Correct yours</button>}
            {i.runs && i.begun && <button type="button" className="ds-btn ds-btn--sm" data-outcome={i.id} onClick={() => setAsk("outcome")}>{i.outcome ? "Change the outcome" : "Record the outcome"}</button>}
            {recruiter && !locked && <><button type="button" className="ds-btn ds-btn--sm" data-reschedule={i.id} onClick={() => setAsk("move")}>Reschedule</button><button type="button" className="ds-btn ds-btn--sm" data-cancel={i.id} onClick={() => setAsk("cancel")}>Cancel it</button></>}
          </span>
        )}
      </div>
      {scores && !off && <Scorecards interview={i} />}
      {(ask === "score" || (ask === "correct" && mine)) && <ScoreDialog interview={i} mine={ask === "correct" ? mine : null} onClose={() => setAsk(null)} />}
      {ask === "outcome" && <OutcomeDialog interview={i} onClose={() => setAsk(null)} />}
      {ask === "move" && <InterviewDialog interview={i} onClose={() => setAsk(null)} />}
      {ask === "cancel" && <ReasonDialog id="iv-cancel" title={`Cancel ${i.name}`} label="Why" submit="Cancel the interview" danger act={(text) => cancelInterview(userId, i.id, text)} done="Interview cancelled. The panel is told." onClose={() => setAsk(null)} />}
    </li>
  );
}