// PM2: the Calibration tab (performance:manage): where a cycle stands after the manager reviews, in four steps with one action each, who reviews whom, the
// board with the ratings (from calibration on), one person's sheet (the review, a rating change with its reason, the history, the recommendation), the 360's
// window and numbers, and the appeals. data/perf-stages.js, calibration.js, peer-360.js and review-results.js decide everything; before calibration only
// counts are drawn here, and somebody in HR never finds their own review on the board.
import { useState } from "react";
import { allCycles, getCycle } from "../../../assets/js/data/perf-cycles.js";
import { stageOf, setCalibrationDates, setReleaseDay, releaseNow } from "../../../assets/js/data/perf-stages.js";
import { calibrationBoard, distributionOf, adjustRating, lockCalibration, unlockCalibration, calibrationHistory, REASON_MAX } from "../../../assets/js/data/calibration.js";
import { completionOf, reviewersFor, reviewerChoices, assignReviewer, openSelfReview, ratingSteps, ratingWords, READY_FOR } from "../../../assets/js/data/manager-reviews.js";
import { appealsIn, APPEAL_STATUS } from "../../../assets/js/data/review-results.js";
import { recommendationsIn } from "../../../assets/js/data/pay-recommendations.js";
import { selfReviewStatus } from "../../../assets/js/data/self-reviews.js";
import { goalTitles } from "../../../assets/js/data/perf-goals.js";
import { getAllDepartments } from "../../../assets/js/data/store.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { addDays } from "../../../assets/js/data/holidays.js";
import { Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { day, dayOf, nameOf, plural } from "./performance.jsx";
import { ReviewAnswers } from "./selfreview.jsx";
import { ManagerAnswers } from "./managerreview.jsx";
import { Recommendation, REC_TONE, recWords } from "./recommend.jsx";
import { Admin360, Results360 } from "./peer360.jsx";
import "../design/perf.css";
import "../design/perf2.css";

// ---------- the dialogs ----------
// one small form: fields [{ id, label, type, value }] or a reason; run(values) -> { ok, error, field }
function AskForm({ id, title, desc, fields, submitLabel, run, done, onClose }) {
  const toast = useToast();
  const [v, setV] = useState(() => Object.fromEntries(fields.map((f) => [f.name, f.value ?? ""]))), [error, setError] = useState(null);
  const send = (e) => { e.preventDefault(); const r = run(v); if (!r.ok) { setError(r); document.getElementById(`${id}-${r.field}`)?.focus(); return; } bump(); toast(done, "success"); onClose(); };
  const err = (k) => (error?.field === k ? error.error : null);
  return (
    <Modal open onClose={onClose} id={`${id}-modal`} title={title} desc={desc} footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form={`${id}-form`} className="ds-btn ds-btn--primary">{submitLabel}</button></>}>
      <form id={`${id}-form`} className="ds-stack" noValidate onSubmit={send}>
        {error && !fields.some((f) => f.name === error.field) && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <div className={fields.length > 1 ? "ds-form-grid" : undefined}>{fields.map((f) => { const p = { id: `${id}-${f.name}`, value: v[f.name], error: err(f.name), onChange: (e) => { const x = e.target.value; setV((s) => ({ ...s, [f.name]: x })); setError(null); } };
          return <Field key={f.name} id={p.id} label={f.label} required error={p.error}>{f.kind === "text" ? <TextArea rows={2} maxLength={REASON_MAX} {...p} /> : <Input type="date" {...p} />}</Field>; })}</div>
      </form>
    </Modal>
  );
}

// ---------- the steps ----------
function Steps({ cycle, stage, today }) {
  const { userId } = useSession();
  const toast = useToast(), confirm = useConfirm();
  const [dialog, setDialog] = useState(null);
  const open = cycle.status === "open", counts = useData(() => completionOf(cycle.id), [cycle.id]), history = useData(() => calibrationHistory(userId, cycle.id) ?? [], [userId, cycle.id]);
  const act = async (ask, run, words) => { if (ask && !(await confirm(ask))) return; const r = run(); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(words, "success"); };
  const at = cycle.phases.manager, over = today > at.to;
  const steps = [
    { k: "reviews", label: "Manager reviews", state: over ? "past" : today >= at.from ? "now" : "next", text: `${counts.submitted} of ${counts.people} submitted`, sub: `${day(at.from)} to ${day(at.to)}` },
    { k: "calibration", label: "Calibration", state: stage.locked ? "past" : stage.reached ? "now" : "next", text: !stage.from ? "No dates yet" : `${day(stage.from)} to ${day(stage.to)}`, sub: stage.locked ? "Done" : stage.reached ? "Ratings can be adjusted" : "Opens on its first day, after the reviews",
      action: open && !stage.locked && <button type="button" className={`ds-btn ds-btn--sm${stage.from ? "" : " ds-btn--primary"}`} id="cal-dates" onClick={() => setDialog("dates")}>{stage.from ? "Change dates" : "Set dates"}</button> },
    { k: "lock", label: "Locked", state: stage.released ? "past" : stage.locked ? "now" : "next", text: stage.locked ? `Locked on ${dayOf(stage.lockedAt)}` : "Ratings are still open", sub: stage.locked ? "Everything is read only" : "Nothing is released before this",
      action: open && (stage.open ? <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="cal-lock" onClick={() => act({ message: `Lock the calibration of "${cycle.name}"?\nEvery rating is read only then, and managers see the final ratings of their own team.${stage.releaseOn && stage.releaseOn <= today ? " The release day has come, so people see their results at once." : ""}`, confirmLabel: "Lock it" }, () => lockCalibration(userId, cycle.id), "Locked.")}>Lock</button>
        : stage.locked && !stage.released && <button type="button" className="ds-btn ds-btn--sm" id="cal-unlock" onClick={() => setDialog("unlock")}>Unlock</button>) },
    { k: "release", label: "Results", state: stage.released ? "now" : "next", text: stage.released ? "People see their results" : stage.releaseOn ? `Opens on ${day(stage.releaseOn)}` : "No release day yet", sub: stage.released ? "A rating changes only through an appeal" : "The day they open by themselves",
      action: open && !stage.released && <><button type="button" className="ds-btn ds-btn--sm" id="cal-release-day" onClick={() => setDialog("release")}>{stage.releaseOn ? "Change the day" : "Set the day"}</button>{stage.locked && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="cal-release" onClick={() => act({ message: `Release the results of "${cycle.name}" now?\nEveryone with a review sees their result. This can't be undone.`, confirmLabel: "Release them" }, () => releaseNow(userId, cycle.id), "Released.")}>Release now</button>}</> },
  ];
  return (
    <Card id="cal-steps" title={cycle.name} meta={open ? "Open" : "Closed: it can only be read"}>
      <ol className="pf2-steps">{steps.map((s, i) => <li key={s.k} data-step={s.k} data-state={s.state} aria-current={s.state === "now" ? "step" : undefined} style={{ "--i": i }}><strong>{s.label}</strong><span>{s.text}</span><small>{s.sub}</small>{s.action && <span className="perf-actions">{s.action}</span>}</li>)}</ol>
      {history.length > 0 && <details className="perf-history pf2-gap"><summary>Calibration history</summary><ul className="perf-log">{history.map((h, i) => <li key={i}><strong>{{ dates: "Dates set", locked: "Locked", unlocked: "Unlocked" }[h.what] ?? h.what}</strong><span className="perf-says">{`${nameOf(h.by)}, ${dayOf(h.at)}`}</span>{h.note && h.what === "unlocked" && <p className="perf-body">{h.note}</p>}</li>)}</ul></details>}
      {dialog === "dates" && <AskForm id="cal" title="Calibration dates" desc={`The manager review ends on ${day(at.to)}.`} fields={[{ name: "from", label: "First day", value: stage.from ?? addDays(at.to, 1) }, { name: "to", label: "Last day", value: stage.to ?? addDays(at.to, 5) }]} submitLabel="Save the dates" run={(v) => setCalibrationDates(userId, cycle.id, v)} done="Dates saved." onClose={() => setDialog(null)} />}
      {dialog === "release" && <AskForm id="release" title="Release day" desc="People see their results from this day on, once the calibration is locked." fields={[{ name: "releaseOn", label: "Day", value: stage.releaseOn ?? (cycle.phases.results.from > today ? cycle.phases.results.from : today) }]} submitLabel="Save the day" run={(v) => setReleaseDay(userId, cycle.id, v.releaseOn)} done="Release day saved." onClose={() => setDialog(null)} />}
      {dialog === "unlock" && <AskForm id="unlock" title="Unlock the calibration" desc="Ratings can change again. The reason is kept in the calibration history." fields={[{ name: "reason", label: "Why?", kind: "text" }]} submitLabel="Unlock" run={(v) => unlockCalibration(userId, cycle.id, v.reason)} done="Unlocked." onClose={() => setDialog(null)} />}
    </Card>
  );
}

// ---------- who reviews whom ----------
function ReviewerDialog({ cycle, row, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const choices = useData(() => reviewerChoices(row.userId), [row.userId]);
  const [to, setTo] = useState(row.reviewerId ?? ""), [error, setError] = useState(null);
  const send = (e) => { e.preventDefault(); const r = assignReviewer(userId, cycle.id, row.userId, to); if (!r.ok) { setError(r.error); document.getElementById("reviewer-to")?.focus(); return; } bump(); toast("Reviewer set.", "success"); onClose(); };
  return (
    <Modal open onClose={onClose} id="reviewer-modal" title={`Who reviews ${row.name}?`} desc="By itself it is the manager they had when the manager review began. A change is written in the audit trail."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="reviewer-form" className="ds-btn ds-btn--primary">Save</button></>}>
      <form id="reviewer-form" noValidate onSubmit={send}><Field id="reviewer-to" label="Reviewer" required error={error}><Select id="reviewer-to" value={to} placeholder="Choose a manager or HR" options={choices} onChange={(e) => { setTo(e.target.value); setError(null); }} error={error} /></Field></form>
    </Modal>
  );
}
function Reviewers({ cycle, today }) {
  const { userId } = useSession();
  const [editing, setEditing] = useState(null);
  const rows = useData(() => (reviewersFor(userId, cycle.id) ?? []).map((r) => ({ ...r, id: r.userId, reviewer: r.reviewerId ? nameOf(r.reviewerId) : "" })), [userId, cycle.id]);
  const open = cycle.status === "open" && today <= cycle.phases.manager.to, none = rows.filter((r) => !r.reviewerId).length;
  const columns = [{ key: "name", label: "Person", sort: (r) => r.name }, { key: "reviewer", label: "Reviewer", sort: (r) => r.reviewer, render: (r) => (r.reviewer ? <>{r.reviewer}{r.set && <span className="perf-says"> (set by HR)</span>}</> : <Pill tone="warning">Nobody yet</Pill>) },
    ...(open ? [{ key: "set-one", label: "", actions: true, render: (r) => <button type="button" className="ds-btn ds-btn--sm" aria-label={`Set who reviews ${r.name}`} onClick={() => setEditing(r)}>{r.reviewerId ? "Change" : "Set"}</button> }] : [])];
  return <Card id="cal-reviewers" title="Who reviews whom" meta={none ? `${plural(none, "person", "people")} without a reviewer` : "Their manager when the phase began, unless HR sets someone"}><Table bare tableClass="table table--fit" columns={columns} rows={rows} rowKey={(r) => r.id} empty="Nobody is in this cycle." />{editing && <ReviewerDialog cycle={cycle} row={editing} onClose={() => setEditing(null)} />}</Card>;
}

// ---------- the board ----------
// one hue, the count on each bar, the same numbers in the table beside it
export function Distribution({ cycle, ratings }) {
  const list = distributionOf(cycle, ratings), max = Math.max(1, ...list.map((d) => d.count)), total = ratings.length, share = (n) => (total ? `${Math.round((n / total) * 100)}%` : "0%");
  return (
    <div className="pf2-dist" id="distribution">
      <div className="pf2-bars" role="img" aria-label={`Ratings of ${plural(total, "person", "people")}. ${list.map((d) => `${d.value}: ${d.count}`).join(", ")}`}>{list.map((d, i) => (
        <span className="pf2-bar" key={d.value} title={`${d.value}, ${d.label}: ${d.count} (${share(d.count)})`}><b>{d.count}</b><i style={{ height: `${(d.count / max) * 100}%`, "--i": i }} data-count={d.count} /><span>{d.value}</span></span>
      ))}</div>
      <table className="pf2-dist__table" data-export-exempt="a five-row summary beside a chart" data-filter-exempt="a five-row summary beside a chart"><caption className="visually-hidden">People per rating</caption><thead><tr><th scope="col">Rating</th><th scope="col">People</th><th scope="col">Share</th></tr></thead><tbody>{list.map((d) => <tr key={d.value}><th scope="row">{`${d.value}, ${d.label}`}</th><td>{d.count}</td><td>{share(d.count)}</td></tr>)}</tbody></table>
    </div>
  );
}
const uniq = (rows, id, name) => [...new Map(rows.map((r) => [r[id], r[name]])).entries()].filter(([k]) => k).sort((a, b) => a[1].localeCompare(b[1]));
function Board({ board, onOpen }) {
  const { userId } = useSession();
  const [f, setF] = useState({ department: "", managerId: "", officeId: "" });
  const { cycle, rows, missing, own } = board;
  const recs = useData(() => new Map((recommendationsIn(userId, cycle.id) ?? []).map((r) => [r.userId, r])), [userId, cycle.id]);
  const names = Object.fromEntries(getAllDepartments().map((d) => [d.code, d.name]));
  const list = rows.filter((r) => Object.entries(f).every(([k, v]) => !v || r[k] === v)).map((r) => ({ ...r, id: r.userId, dept: names[r.department] ?? r.department, rec: recs.get(r.userId) }));
  const pick = (k, label, options) => options.length > 1 && <Field id={`cal-${k}`} label={label}><Select id={`cal-${k}`} value={f[k]} options={[["", "All"], ...options]} onChange={(e) => { const x = e.target.value; setF((s) => ({ ...s, [k]: x })); }} /></Field>;
  const columns = [
    { key: "name", label: "Person", sort: (r) => r.name, render: (r) => <button type="button" className="perf-goal__open" data-calibrate={r.userId} onClick={() => onOpen(r.userId)}>{r.name}</button> },
    { key: "dept", label: "Department", sort: (r) => r.dept }, { key: "managerName", label: "Reviewer", sort: (r) => r.managerName },
    { key: "managerRating", label: "Manager", num: true, sort: (r) => r.managerRating },
    { key: "rating", label: "Final", num: true, sort: (r) => r.rating, render: (r) => <span className="pf2-final" data-move={r.rating > r.managerRating ? "up" : r.rating < r.managerRating ? "down" : undefined}>{r.rating !== r.managerRating && <span className="visually-hidden">{r.rating > r.managerRating ? "raised to " : "lowered to "}</span>}{r.rating}</span> },
    { key: "ready", label: "Ready for", sort: (r) => READY_FOR[r.review.readyFor], render: (r) => READY_FOR[r.review.readyFor] },
    ...(recs.size ? [{ key: "rec", label: "Recommendation", sort: (r) => r.rec?.status ?? "", render: (r) => (r.rec ? <Pill tone={REC_TONE[r.rec.status]}>{r.rec.status === "sent" ? `To decide: ${recWords(r.rec)}` : recWords(r.rec.final ?? r.rec)}</Pill> : "None") }] : []),
  ];
  return (
    <>
      <Card id="cal-distribution" title="Rating distribution" meta={plural(list.length, "review")}>
        {rows.length > 0 && <div className="pf2-filters">{pick("department", "Department", uniq(rows.map((r) => ({ ...r, dept: names[r.department] ?? r.department })), "department", "dept"))}{pick("managerId", "Reviewer", uniq(rows, "managerId", "managerName"))}{pick("officeId", "Office", uniq(rows, "officeId", "officeName"))}</div>}
        {!rows.length ? <EmptyState title="No reviews to calibrate." text="No manager submitted one in this cycle." /> : <Distribution cycle={cycle} ratings={list.map((r) => r.rating)} />}
      </Card>
      {rows.length > 0 && <Card id="cal-people" title="Reviews" meta={own ? "Your own review is with somebody else in HR" : undefined}><Table bare tableClass="table table--fit" columns={columns} rows={list} rowKey={(r) => r.id} empty="Nobody matches." /></Card>}
      {missing.length > 0 && <details className="perf-history"><summary>{`${plural(missing.length, "person", "people")} without a submitted review`}</summary><ul className="perf-log">{missing.map((m) => <li key={m.userId}><strong>{m.name}</strong><span className="perf-says">{m.reviewerName ? `Reviewer: ${m.reviewerName}` : "Nobody reviewed them"}</span></li>)}</ul></details>}
    </>
  );
}
function Adjust({ row, cycle }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState({ rating: "", reason: "" }), [error, setError] = useState(null);
  const set = (k) => (e) => { const x = e.target.value; setV((s) => ({ ...s, [k]: x })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const send = (e) => { e.preventDefault(); const r = adjustRating(userId, cycle.id, row.userId, v.rating, v.reason); if (!r.ok) { setError(r); document.getElementById(`adjust-${r.field}`)?.focus(); return; } bump(); setV({ rating: "", reason: "" }); toast("Rating changed.", "success"); };
  return (
    <form id="adjust-form" className="pf2-adjust" noValidate onSubmit={send}>
      <Field id="adjust-rating" label="Change the rating to" required error={err("rating")}><Select id="adjust-rating" value={v.rating} placeholder="Choose a rating" options={ratingSteps(cycle).filter((s) => s !== row.rating).map((s) => [String(s), ratingWords(cycle, s)])} onChange={set("rating")} error={err("rating")} /></Field>
      <Field id="adjust-reason" label="Why" required hint="Their manager reads this after the lock. The person never does." error={err("reason")}><TextArea id="adjust-reason" rows={2} maxLength={REASON_MAX} value={v.reason} onChange={set("reason")} hint="Their manager reads this after the lock. The person never does." error={err("reason")} /></Field>
      <button type="submit" className="ds-btn ds-btn--primary" id="adjust-save">Change the rating</button>
      {error && !error.field && <p className="ds-hint perf-error" role="alert">{error.error}</p>}
    </form>
  );
}
function SelfDoor({ personId, cycle }) {
  const { userId } = useSession();
  const toast = useToast();
  const [answers, setAnswers] = useState(null);
  const status = useData(() => selfReviewStatus(userId, personId, cycle.id)?.status, [userId, personId, cycle.id]);
  const open = () => { const r = openSelfReview(userId, personId, cycle.id); if (!r.ok) { toast(r.error, "danger"); return; } bump(); setAnswers(r.answers); };
  return (
    <Card id="cal-self" title="Self-review" meta={answers ? `Submitted on ${day(answers.submittedOn)}` : undefined}>
      {answers ? <ReviewAnswers review={answers} viewerId={userId} /> : status === "submitted" ? <div className="perf-bar"><p className="ds-hint">Opening it is written in the audit trail.</p><button type="button" className="ds-btn ds-btn--sm" id="cal-self-open" onClick={open}>Read the self-review</button></div> : <p className="ds-hint">They didn't submit one.</p>}
    </Card>
  );
}
function Sheet({ board, row, onBack }) {
  const { cycle, stage } = board, titles = useData(() => goalTitles(row.userId, cycle.id), [row.userId, cycle.id]);
  return (
    <div className="ds-stack" id="cal-sheet" data-person={row.userId}>
      <div className="perf-bar"><div><h2 className="perf-h2">{row.name}</h2><p className="ds-hint">{`${row.designation}, reviewed by ${row.managerName}`}</p></div><button type="button" className="ds-btn ds-btn--sm" id="cal-back" onClick={onBack}>All reviews</button></div>
      <div className="perf-split">
        <div className="ds-stack">
          <Card id="cal-rating" title="Overall rating">
            <dl className="pf2-two"><div><dt>{`${row.managerName} gave`}</dt><dd>{ratingWords(cycle, row.managerRating)}</dd></div><div><dt>Final</dt><dd id="cal-final">{ratingWords(cycle, row.rating)}</dd></div></dl>
            {row.changes.length > 0 && <ul className="perf-log pf2-gap" id="cal-changes">{[...row.changes].reverse().map((c) => <li key={c.id}><strong>{`${c.from} to ${c.to}`}</strong><span className="perf-says">{`${nameOf(c.by)}, ${dayOf(c.at)}`}</span><p className="perf-body">{c.reason}</p></li>)}</ul>}
            {stage.open ? <Adjust key={row.rating} row={row} cycle={cycle} /> : <p className="ds-hint pf2-gap">{stage.released ? "Released. It changes only through an appeal." : stage.locked ? "Locked. Unlock the calibration to change it." : "This cycle can only be read."}</p>}
          </Card>
          <Recommendation personId={row.userId} cycleId={cycle.id} />
          <Card id="cal-review" title="Manager review" meta={`Submitted on ${day(row.review.submittedOn)}`}><ManagerAnswers review={row.review} cycle={cycle} goalTitles={titles} /></Card>
        </div>
        <div className="ds-stack"><SelfDoor personId={row.userId} cycle={cycle} /><Results360 personId={row.userId} cycleId={cycle.id} /></div>
      </div>
    </div>
  );
}

function Appeals({ cycleId, onAppeal }) {
  const { userId } = useSession();
  const list = useData(() => appealsIn(userId, cycleId), [userId, cycleId]);
  if (!list.length) return null;
  return <Card id="cal-appeals" title="Appeals" meta={plural(list.length, "appeal")}><ul className="perf-rows">{list.map((a) => (
    <li className="perf-row" key={a.id} data-appeal={a.id} data-dom={a.status === "waiting" ? (a.late ? "alert" : "leave") : "neutral"}><div className="perf-goal__main"><button type="button" className="perf-goal__open" onClick={() => onAppeal(a.id)}>{nameOf(a.userId)}</button><span className="perf-goal__meta">{`Sent on ${day(a.on)}${a.late ? ", late" : ""}`}</span></div><Pill tone={{ waiting: "warning", changed: "success" }[a.status] ?? ""}>{APPEAL_STATUS[a.status]}</Pill></li>
  ))}</ul></Card>;
}

export default function Calibration({ params, go }) {
  const { userId } = useSession(), today = todayLocal();
  const cycles = useData(() => (allCycles(userId) ?? []).filter((c) => c.status !== "draft"), [userId]);
  const asked = params.get("cycle"), cycle = cycles.find((c) => c.id === asked) ?? cycles.find((c) => c.status === "open" && c.phases.manager.from <= today) ?? cycles.find((c) => c.status === "open") ?? cycles[0] ?? null;
  const d = useData(() => ({ stage: cycle ? stageOf(getCycle(cycle.id)) : null, board: cycle ? calibrationBoard(userId, cycle.id) : null }), [userId, cycle?.id]);
  if (!cycle) return <EmptyState title="No review cycle to calibrate." text="It starts once a cycle is open and its manager reviews are in." />;
  const row = d.board?.rows.find((r) => r.userId === params.get("person"));
  if (row) return <Sheet board={d.board} row={row} onBack={() => go({ person: null })} />;
  return (
    <div className="ds-stack" id="calibration">
      {cycles.length > 1 && <div className="pf2-filters"><Field id="cal-cycle" label="Cycle"><Select id="cal-cycle" value={cycle.id} options={cycles.map((c) => [c.id, c.name])} onChange={(e) => go({ cycle: e.target.value, person: null })} /></Field></div>}
      <Steps key={cycle.id} cycle={cycle} stage={d.stage} today={today} />
      {d.board ? <Board board={d.board} onOpen={(person) => go({ person })} /> : <p className="ds-hint" id="cal-counts-only">Names and ratings show here once calibration begins. Until then HR sees only how many reviews are in.</p>}
      <Appeals cycleId={cycle.id} onAppeal={(appeal) => go({ appeal })} />
      {!d.board && <Reviewers cycle={cycle} today={today} />}
      <Admin360 cycle={cycle} today={today} />
    </div>
  );
}