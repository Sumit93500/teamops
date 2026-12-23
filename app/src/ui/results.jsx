// PM2: the released results (data/review-results.js decides): the person's own (acknowledge, disagree once, compare with their self-review and the 360), the
// same result read by their manager of that time or HR, the list of past reviews, and an appeal (read by the person, HR and the manager; decided by HR).
// Nothing is drawn before the release, and nothing says that something is being prepared.
import { useEffect, useState } from "react";
import { myResult, readResult, pastReviews, getAppeal, acknowledgeResult, disagree, decideAppeal, seeAnswer, APPEAL_STATUS, APPEAL_MAX, ANSWER_MAX } from "../../../assets/js/data/review-results.js";
import { ratingSteps, ratingWords } from "../../../assets/js/data/manager-reviews.js";
import { compare360 } from "../../../assets/js/data/peer-360.js";
import { getCycle } from "../../../assets/js/data/perf-cycles.js";
import { approvalRules } from "../../../assets/js/data/approvers.js";
import { Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, TextArea, Select } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { day, dayOf, nameOf, plural } from "./performance.jsx";
import "../design/perf.css";
import "../design/perf2.css";

const APPEAL_TONE = { waiting: "warning", kept: "", changed: "success" };
// the rating as a number in a ring that fills, with its words: the number is always in the text
export function RatingMark({ cycle, rating }) {
  const max = Math.max(...cycle.scale.map((s) => s.value)), part = Math.max(0, Math.min(1, rating / max));
  return (
    <p className="pf2-mark"><span className="pf2-ring" aria-hidden="true"><svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="27" /><circle className="pf2-ring__on" cx="32" cy="32" r="27" pathLength="100" style={{ strokeDasharray: `${part * 100} 100` }} /></svg><b>{rating}</b></span>
      <span><strong>{ratingWords(cycle, rating).replace(/^[\d.]+, /, "")}</strong><small>{`${rating} of ${max}`}</small></span></p>
  );
}
export function ResultBody({ r }) {
  const cycle = getCycle(r.cycleId);
  const line = (x) => <li key={x.id}><strong>{x.name ?? x.title}</strong><span className="perf-says">{ratingWords(cycle, x.rating)}</span>{x.comment && <p className="perf-body">{x.comment}</p>}</li>;
  return (
    <div className="ds-stack" data-result={r.cycleId}>
      <RatingMark cycle={cycle} rating={r.rating} />
      <div className="perf-split"><section><h3 className="perf-h3">Strengths</h3><p className="perf-body">{r.strengths}</p></section><section><h3 className="perf-h3">Development areas</h3><p className="perf-body">{r.development}</p></section></div>
      {r.goals.length > 0 && <section><h3 className="perf-h3">Goals</h3><ul className="perf-log">{r.goals.map(line)}</ul></section>}
      <section><h3 className="perf-h3">Competencies</h3><ul className="perf-log">{r.competencies.map(line)}</ul></section>
    </div>
  );
}
export const AppealState = ({ a, own }) => (
  <div className="perf-proposal" id="appeal-state"><h3>{own ? "You disagreed" : "They disagreed"} <Pill tone={APPEAL_TONE[a.status]}>{APPEAL_STATUS[a.status]}</Pill></h3><p>{a.note}</p>
    {a.reason && <p><strong>HR's answer: </strong>{a.reason}</p>}</div>
);

// Self, the 360 and the manager on one line per competency: the marks differ in shape and colour, and the table carries the numbers
const SIDES = [["self", "You", "approvals"], ["others", "360", "leave"], ["manager", "Manager", "tasks"]];
export function Compare({ cycleId }) {
  const { userId } = useSession();
  const d = useData(() => ({ c: compare360(userId, cycleId), cycle: getCycle(cycleId) }), [userId, cycleId]);
  if (!d.c) return null;
  const values = d.cycle.scale.map((s) => s.value), low = Math.min(...values), high = Math.max(...values), at = (v) => `${((v - low) / (high - low)) * 100}%`, sides = d.c.state === "none" ? SIDES.filter(([k]) => k !== "others") : SIDES;
  // two marks on the same value stand side by side, never one on the other
  const marks = (r) => { const shown = sides.filter(([k]) => r[k] != null); return shown.map(([k, label, dom]) => { const same = shown.filter(([o]) => r[o] === r[k]); return { k, label, dom, left: `calc(${at(r[k])} + ${(same.findIndex(([o]) => o === k) - (same.length - 1) / 2) * 14}px)` }; }); };
  const words = (k, v) => (v != null ? v : k === "others" && d.c.state !== "ready" ? "Not enough" : "None");
  return (
    <Card id="compare" title="Side by side" meta={`Your self-review${d.c.state === "none" ? "" : ", the 360"} and ${d.c.managerName || "your manager"}`}>
      <table className="pf2-compare" data-export-exempt="a comparison card in one review" data-filter-exempt="a comparison card in one review"><thead><tr><th scope="col">Competency</th><th scope="col" className="pf2-track-cell"><span className="visually-hidden">On the scale</span><span className="pf2-scale" aria-hidden="true"><span>{low}</span><span>{high}</span></span></th>{sides.map(([k, label, dom]) => <th scope="col" key={k}><span className="pf2-key" data-dom={dom} data-side={k}><i aria-hidden="true" />{label}</span></th>)}</tr></thead>
        <tbody>{d.c.rows.map((r) => <tr key={r.id} data-compare={r.id}><th scope="row">{r.name}</th><td className="pf2-track-cell"><span className="pf2-track" aria-hidden="true">{marks(r).map(({ k, label, dom, left }) => <i key={k} data-dom={dom} data-side={k} title={`${label}: ${r[k]}`} style={{ left }} />)}</span></td>{sides.map(([k, label]) => <td key={k} data-label={label}>{words(k, r[k])}</td>)}</tr>)}</tbody></table>
      {d.c.state === "few" && <p className="ds-hint" id="compare-few">Not enough 360 responses yet to show them without giving anybody away.</p>}
    </Card>
  );
}

function DisagreeDialog({ cycleId, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [text, setText] = useState(""), [error, setError] = useState(null);
  const send = (e) => { e.preventDefault(); const r = disagree(userId, cycleId, text); if (!r.ok) { setError(r.error); document.getElementById("disagree-note")?.focus(); return; } bump(); toast("Sent to HR.", "success"); onClose(); };
  return (
    <Modal open onClose={onClose} id="disagree-modal" title="I disagree with the result" desc={`HR reads it and answers within ${plural(approvalRules().sla.appeal, "working day")}. Your manager can read it too. You can do this once in a cycle.`}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="disagree-form" className="ds-btn ds-btn--primary">Send to HR</button></>}>
      <form id="disagree-form" noValidate onSubmit={send}><Field id="disagree-note" label="What do you disagree with?" required error={error}><TextArea id="disagree-note" rows={4} maxLength={APPEAL_MAX} value={text} onChange={(e) => { setText(e.target.value); setError(null); }} error={error} /></Field></form>
    </Modal>
  );
}

// My performance, Results: the newest one open, the earlier ones under it
export function MyResults() {
  const { userId } = useSession();
  const toast = useToast();
  const [asked, setAsked] = useState(null), [dialog, setDialog] = useState(false);
  const past = useData(() => pastReviews(userId, userId), [userId]);
  const cycleId = past.some((p) => p.cycleId === asked) ? asked : past[0]?.cycleId ?? null;
  const r = useData(() => (cycleId ? myResult(userId, cycleId) : null), [userId, cycleId]);
  const fresh = Boolean(r?.appeal && r.appeal.status !== "waiting" && !r.appeal.seen);
  useEffect(() => { if (fresh && seeAnswer(userId, cycleId)) bump(); }, [fresh, userId, cycleId]);
  if (!r) return <EmptyState title="No results yet." text="When HR releases a review cycle's results, yours shows here." />;
  const ack = () => { const x = acknowledgeResult(userId, cycleId); if (!x.ok) { toast(x.error, "danger"); return; } bump(); toast("Acknowledged.", "success"); };
  return (
    <div className="ds-stack" id="my-results">
      <Card id="my-result" title={r.cycleName} meta={`Released on ${day(r.releasedOn)}. Reviewed by ${r.reviewerName}`} actions={r.ackAt ? <Pill tone="success">{`Acknowledged on ${dayOf(r.ackAt)}`}</Pill> : r.canAck && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="result-ack" onClick={ack}>Acknowledge</button>}
        footer={r.canDisagree ? <span className="perf-bar"><span>Acknowledging says you have read it, not that you agree.</span><button type="button" className="ds-btn ds-btn--sm" id="result-disagree" onClick={() => setDialog(true)}>I disagree</button></span> : undefined}>
        <div className="ds-stack">{r.appeal && <AppealState a={r.appeal} own />}<ResultBody r={r} /></div>
      </Card>
      <Compare cycleId={cycleId} />
      {past.length > 1 && <Card id="my-past" title="Past reviews" meta={plural(past.length, "cycle")}><PastRows list={past} current={cycleId} onOpen={setAsked} /></Card>}
      {dialog && <DisagreeDialog cycleId={cycleId} onClose={() => setDialog(false)} />}
    </div>
  );
}
function PastRows({ list, current, onOpen, withName }) {
  return <ul className="perf-rows">{list.map((p) => (
    <li className="perf-row" key={`${p.cycleId}-${p.userId ?? ""}`} data-past={p.cycleId} data-dom="money" aria-current={current === p.cycleId ? "true" : undefined}><div className="perf-goal__main"><button type="button" className="perf-goal__open" onClick={() => onOpen(p.cycleId, p.userId)}>{withName ? p.name : p.cycleName}</button><span className="perf-goal__meta">{`${withName ? `${p.cycleName}, released` : "Released"} on ${day(p.releasedOn)}`}</span></div><Pill>{ratingWords(getCycle(p.cycleId), p.rating)}</Pill></li>
  ))}</ul>;
}
function ResultDialog({ personId, cycleId, onClose }) {
  const { userId } = useSession();
  const r = useData(() => readResult(userId, personId, cycleId), [userId, personId, cycleId]);
  return <Modal open onClose={onClose} id="result-modal" size="lg" title={`${nameOf(personId)}'s review`} desc={r ? `${r.cycleName}, released on ${day(r.releasedOn)}` : undefined} footer={<button type="button" className="ds-btn" onClick={onClose}>Close</button>}>
    {r ? <div className="ds-stack">{r.appeal && <AppealState a={r.appeal} />}<ResultBody r={r} /></div> : <p className="ds-hint">This isn't yours to read.</p>}</Modal>;
}
// One person's released reviews, for themself (their profile), their manager of each time and HR; drawn only when there is one
export function PastReviews({ personId, id = "past-reviews" }) {
  const { userId } = useSession();
  const [open, setOpen] = useState(null);
  const list = useData(() => pastReviews(userId, personId), [userId, personId]);
  if (!list.length) return null;
  return <Card id={id} title="Past reviews" meta={plural(list.length, "cycle")}><PastRows list={list} onOpen={setOpen} />{open && <ResultDialog personId={personId} cycleId={open} onClose={() => setOpen(null)} />}</Card>;
}
// My team: the released reviews of people this manager reviewed, whoever leads them now. list: [{ userId, name, cycleId, cycleName, rating, releasedOn }]
export function ReviewsGiven({ list }) {
  const [open, setOpen] = useState(null);
  if (!list.length) return null;
  return <Card id="reviews-given" title="Released reviews" meta="People you reviewed"><PastRows list={list} withName onOpen={(cycleId, personId) => setOpen({ cycleId, personId })} />{open && <ResultDialog {...open} onClose={() => setOpen(null)} />}</Card>;
}

// ?appeal=AP-n: HR reads it and decides; the manager reads it
export function AppealDialog({ id, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const a = useData(() => getAppeal(userId, id), [userId, id]), cycle = a && getCycle(a.cycleId);
  const [v, setV] = useState({ decision: "keep", rating: "", reason: "" }), [error, setError] = useState(null);
  const set = (k) => (e) => { const x = e.target.value; setV((s) => ({ ...s, [k]: x })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const send = (e) => { e.preventDefault(); const r = decideAppeal(userId, id, v); if (!r.ok) { setError(r); document.getElementById(`appeal-${r.field}`)?.focus(); return; } bump(); toast(`Answered. ${nameOf(a.userId)} is told.`, "success"); onClose(); };
  if (!a) return <Modal open onClose={onClose} id="appeal-modal" title="Appeal" footer={<button type="button" className="ds-btn" onClick={onClose}>Close</button>}><p className="ds-hint">This appeal isn't yours to read.</p></Modal>;
  return (
    <Modal open onClose={onClose} id="appeal-modal" title={`${nameOf(a.userId)}'s appeal`} desc={`${a.cycleName}, sent on ${day(a.on)}. Rating now: ${ratingWords(cycle, a.rating)}`}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>{a.canDecide ? "Cancel" : "Close"}</button>{a.canDecide && <button type="submit" form="appeal-form" className="ds-btn ds-btn--primary">Send the answer</button>}</>}>
      <div className="ds-stack"><section><h3 className="perf-h3">What they say</h3><p className="perf-body" id="appeal-note">{a.note}</p></section>
        {a.status !== "waiting" && <section><h3 className="perf-h3">{APPEAL_STATUS[a.status]}</h3><p className="perf-body">{a.reason}</p></section>}
        {a.canDecide ? (
          <form id="appeal-form" className="ds-stack" noValidate onSubmit={send}>
            <Field id="appeal-decision" label="Decision" required error={err("decision")}><Select id="appeal-decision" value={v.decision} options={[["keep", "Keep the rating"], ["change", "Change the rating"]]} onChange={set("decision")} /></Field>
            {v.decision === "change" && <Field id="appeal-rating" label="New rating" required error={err("rating")}><Select id="appeal-rating" value={v.rating} placeholder="Choose a rating" options={ratingSteps(cycle).filter((s) => s !== a.rating).map((s) => [String(s), ratingWords(cycle, s)])} onChange={set("rating")} error={err("rating")} /></Field>}
            <Field id="appeal-reason" label="Why" required error={err("reason")} hint="They read this."><TextArea id="appeal-reason" rows={3} maxLength={ANSWER_MAX} value={v.reason} onChange={set("reason")} error={err("reason")} hint="They read this." /></Field>
          </form>
        ) : a.status === "waiting" && <p className="ds-hint">Somebody else in HR answers this one.</p>}
      </div>
    </Modal>
  );
}