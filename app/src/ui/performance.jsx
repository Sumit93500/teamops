// PM1: the goal pieces of the Performance page (data/perf-goals.js and perf-cycles.js decide everything): the state and colour chips, the
// meters, the cycle's line of phases, the goal rows and tree, and one goal's dialog (read, change, send, decide, suggest, update, comment).
// The colour of a goal is worked out when read (healthOf); nothing here stores it. A screen reader gets every meter in words.
import { useState } from "react";
import { Link } from "react-router-dom";
import { getGoal, goalsOf, alignChoices, createGoal, changeGoal, sendGoal, recallGoal, decideGoal, suggestChange, answerSuggestion, changeAfterClose, addProgress, addGoalComment, completeGoal, dropGoal, goalAttachment,
  weightOf, GOAL_TYPES, GOAL_STATUS, MEASURES, HEALTH, TITLE_MAX, DESC_MAX, UNIT_MAX, NOTE_MAX } from "../../../assets/js/data/perf-goals.js";
import { getCycle, cycleFor, periodFor, phaseOn, PHASES } from "../../../assets/js/data/perf-cycles.js";
import { getUser } from "../../../assets/js/data/store.js";
import { managerOf } from "../../../assets/js/data/reporting.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { formatDay, localDateOf } from "../../../assets/js/ui/leave-view.js";
import { formatSize } from "../../../assets/js/data/file-rules.js";
import { Card, Pill } from "../components/Layout.jsx";
import { Field, Input, Select, TextArea, Kv } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { FilePicker } from "./files.jsx";
import { downloadFile } from "./impex.jsx";
import { PERFORMANCE, pageUrl } from "../routes.js";
import { needsRejectNote } from "../../../assets/js/data/workflow-settings.js";   // AD2
import "../design/perf.css";

export const nameOf = (id) => getUser(id)?.name ?? id;
export const day = (iso) => formatDay(iso, true);
export const dayOf = (at) => formatDay(localDateOf(at), true);
export const goalUrl = (id) => `${pageUrl(PERFORMANCE)}?goal=${encodeURIComponent(id)}`;
export const personUrl = (id, tab = "team") => `${pageUrl(PERFORMANCE)}?tab=${tab}&person=${encodeURIComponent(id)}`;
// PM2: where HR answers an appeal, and decides a plan
export const appealUrl = (id) => `${pageUrl(PERFORMANCE)}?tab=calibration&appeal=${encodeURIComponent(id)}`;
export const planUrl = (id) => `${pageUrl(PERFORMANCE)}?tab=plans&plan=${encodeURIComponent(id)}`;
// where this person answers an ask to reopen: their manager on My team, HR on Cycles
export const reviewUrl = (me, id) => personUrl(id, managerOf(id) === me ? "team" : "cycles");
const HEALTH_DOM = { "on-track": "money", "at-risk": "leave", behind: "alert" };
const STATUS_TONE = { draft: "", waiting: "warning", approved: "info", completed: "success", dropped: "" };
const TYPE_DOM = { company: "approvals", team: "tasks", individual: "attendance" };
const bytesOf = (data) => Uint8Array.from(atob(String(data).split(",")[1] ?? ""), (c) => c.charCodeAt(0));
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// ---------- chips and meters ----------
export const Health = ({ health }) => (health ? <span className="perf-health" data-dom={HEALTH_DOM[health]} data-health={health}><span className="perf-dot" aria-hidden="true" />{HEALTH[health]}</span> : null);
export const GoalStatus = ({ goal }) => <Pill tone={STATUS_TONE[goal.status]}>{goal.proposal ? "Change suggested" : GOAL_STATUS[goal.status]}</Pill>;
export const measureWords = (g) => (g.measure.kind === "number" ? `${(g.current ?? 0).toLocaleString("en-IN")} of ${g.measure.target.toLocaleString("en-IN")} ${g.measure.unit}` : g.measure.kind === "milestone" ? (g.percent >= 100 ? "Done" : "Not done yet") : `${g.percent}% by judgement`);
// the bar is the progress; the thin mark is how much of the time has gone
export function Meter({ goal }) {
  return (
    <div className="perf-meter" data-dom={HEALTH_DOM[goal.health] ?? "neutral"}>
      <div className="perf-meter__track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={goal.percent} aria-label={`${goal.title}: ${goal.percent}% done, ${goal.elapsed}% of the time gone`}>
        <span className="perf-meter__bar" style={{ width: `${goal.percent}%` }} />
        {goal.status === "approved" && <span className="perf-meter__mark" style={{ left: `${goal.elapsed}%` }} />}
      </div>
      <span className="perf-meter__words">{measureWords(goal)}</span>
    </div>
  );
}
export function WeightMeter({ weight, own = true }) {
  const { total, left, state } = weight;
  const words = state === "exact" ? "The weights make 100. That's it." : state === "over" ? `${-left} over 100. Lower a weight before goal setting closes.` : `${left} left to give${own ? "" : ", to make 100"}.`;
  return (
    <div className="perf-weight" id="weight-meter" data-state={state} data-dom={state === "exact" ? "money" : state === "over" ? "alert" : "leave"}>
      <div className="perf-weight__head"><strong>Weight {total} of 100</strong><span>{words}</span></div>
      <div className="perf-meter__track" aria-hidden="true"><span className="perf-meter__bar" style={{ width: `${Math.min(100, total)}%` }} /></div>
    </div>
  );
}
// the cycle and its four phases; the one that is on now is marked
export function CycleLine({ cycle, today = todayLocal() }) {
  const on = phaseOn(cycle, today);
  return (
    <section className="perf-cycle" id="cycle-line" aria-labelledby="cycle-line-title">
      <div className="perf-cycle__head"><h2 id="cycle-line-title">{cycle.name}</h2><span>{`${day(cycle.start)} to ${day(cycle.end)}`}</span></div>
      <ol className="perf-phases">{PHASES.map(([k, label]) => {
        const p = cycle.phases[k], state = on === k ? "now" : p.to < today ? "past" : "next";
        return <li key={k} data-phase={k} data-state={state} aria-current={state === "now" ? "step" : undefined}><strong>{label}</strong><span>{p.from === p.to ? day(p.from) : `${formatDay(p.from)} to ${day(p.to)}`}</span>{state === "now" && <em>Now</em>}</li>;
      })}</ol>
    </section>
  );
}

// ---------- rows and the tree ----------
export function GoalRow({ goal, onOpen, note }) {
  return (
    <div className="perf-goal" data-goal={goal.id} data-status={goal.status} data-dom={TYPE_DOM[goal.type]}>
      <div className="perf-goal__main">
        <button type="button" className="perf-goal__open" onClick={() => onOpen(goal.id)}>{goal.title}</button>
        <span className="perf-goal__meta">{[goal.type !== "individual" && `${GOAL_TYPES[goal.type]} goal${goal.type === "team" ? `, ${goal.ownerName}` : ""}`, goal.weight && `Weight ${goal.weight}`, `due ${day(goal.dueOn)}`, note].filter(Boolean).join(", ")}</span>
      </div>
      {["approved", "completed"].includes(goal.status) && <Meter goal={goal} />}
      <span className="perf-goal__chips"><Health health={goal.status === "approved" ? goal.health : null} />{(goal.type === "individual" || goal.status !== "approved") && <GoalStatus goal={goal} />}</span>
    </div>
  );
}
export function GoalTree({ nodes, onOpen, label = "Goals" }) {
  const draw = (list, depth) => (
    <ul className="perf-tree" aria-label={depth ? undefined : label}>{list.map((n, i) => (
      <li key={n.goal.id} style={{ "--i": i + depth }}><GoalRow goal={n.goal} onOpen={onOpen} note={n.goal.type === "individual" && !n.goal.own ? n.goal.ownerName : undefined} />{n.children.length > 0 && draw(n.children, depth + 1)}</li>
    ))}</ul>
  );
  return draw(nodes, 0);
}

// ---------- the form ----------
const EMPTY = { title: "", description: "", weight: "", kind: "number", target: "", unit: "", startOn: "", dueOn: "", alignedTo: "" };
const fromGoal = (g) => ({ title: g.title, description: g.description, weight: g.weight ?? "", kind: g.measure.kind, target: g.measure.target ?? "", unit: g.measure.unit ?? "", startOn: g.startOn, dueOn: g.dueOn, alignedTo: g.alignedTo ?? "" });
const toFields = (v) => ({ title: v.title, description: v.description, weight: v.weight, measure: v.kind === "number" ? { kind: "number", target: v.target, unit: v.unit } : { kind: v.kind }, startOn: v.startOn, dueOn: v.dueOn, alignedTo: v.alignedTo || null });
// mode: "new" | "edit" | "suggest" (the approver, while it waits) | "change" (the manager, after goal setting closed)
const FORM = {
  new: { title: (t) => (t === "individual" ? "New goal" : `New ${GOAL_TYPES[t].toLowerCase()} goal`), button: "Save" },
  edit: { title: () => "Change the goal", button: "Save" },
  suggest: { title: () => "Suggest a change", button: "Send the suggestion", desc: "They agree or decline. Once they agree, the goal is approved as you changed it.", why: "Why?" },
  change: { title: () => "Change the goal", button: "Save the change", desc: "Goal setting has closed. Your reason stays in the goal's history.", why: "Why does it change?" },
};
export function GoalForm({ mode = "new", type = "individual", cycleId, goal, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const cycle = getCycle(goal?.cycleId ?? cycleId), kind = goal?.type ?? type, owner = goal?.ownerId ?? userId;
  const [v, setV] = useState(() => {
    if (goal) return fromGoal(goal.proposal ? { ...goal, ...goal.proposal.values } : goal);
    const p = kind === "individual" ? periodFor(cycle, getUser(userId)) : { from: cycle.start, to: cycle.end }, today = todayLocal();
    return { ...EMPTY, startOn: today > p.from && today < p.to ? today : p.from, dueOn: p.to };
  });
  const [why, setWhy] = useState("");
  const [error, setError] = useState(null);
  const words = FORM[mode], aligned = useData(() => alignChoices(kind, owner, cycle.id), [kind, owner, cycle.id]);
  const set = (k) => (e) => { const x = e.target.value; setV((s) => ({ ...s, [k]: x })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const run = (send) => {
    const f = toFields(v);
    const r = mode === "new" ? createGoal(userId, { ...f, type: kind, cycleId: cycle.id }) : mode === "edit" ? changeGoal(userId, goal.id, f) : mode === "suggest" ? suggestChange(userId, goal.id, f, why) : changeAfterClose(userId, goal.id, f, why);
    if (!r.ok) { setError(r); document.getElementById(`goal-${r.field === "note" ? "why" : r.field}`)?.focus(); return; }
    const sent = send && kind === "individual" ? sendGoal(userId, r.id) : null;
    bump();
    toast(sent?.ok ? "Sent for approval." : mode === "suggest" ? "Suggestion sent." : kind !== "individual" && mode === "new" ? "Published." : mode === "edit" && goal.status === "approved" && kind === "individual" ? "Saved. It waits for approval again." : "Saved.", "success");
    onClose(r.id);
  };
  const f = (k, label, extra = {}, field = {}) => <Field id={`goal-${k}`} label={label} error={err(k)} {...field}><Input id={`goal-${k}`} value={v[k]} onChange={set(k)} error={err(k)} {...extra} /></Field>;
  const sendable = kind === "individual" && (mode === "new" || (mode === "edit" && goal.status === "draft"));
  return (
    <Modal open onClose={() => onClose(null)} id="goal-form-modal" title={words.title(kind)} desc={words.desc}
      footer={<><button type="button" className="ds-btn" onClick={() => onClose(null)}>Cancel</button>
        <button type="submit" form="goal-form" className={`ds-btn${sendable ? "" : " ds-btn--primary"}`}>{sendable ? "Save as draft" : kind !== "individual" && mode === "new" ? "Publish" : words.button}</button>
        {sendable && <button type="button" className="ds-btn ds-btn--primary" id="goal-save-send" onClick={() => run(true)}>Save and send</button>}</>}>
      <form id="goal-form" className="ds-stack" noValidate onSubmit={(e) => { e.preventDefault(); run(false); }}>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        {f("title", "Goal", { maxLength: TITLE_MAX }, { required: true, full: true })}
        <Field id="goal-description" label="Description" error={err("description")}><TextArea id="goal-description" rows={3} maxLength={DESC_MAX} value={v.description} onChange={set("description")} error={err("description")} /></Field>
        <div className="ds-form-grid">
          <Field id="goal-measure" label="Measured by" required error={err("measure")}><Select id="goal-measure" value={v.kind} onChange={set("kind")} options={Object.entries(MEASURES)} /></Field>
          {v.kind === "number" && f("target", "Number to reach", { inputMode: "decimal" }, { required: true })}
          {v.kind === "number" && f("unit", "What is counted", { maxLength: UNIT_MAX, placeholder: "tickets" }, { required: true })}
          {kind === "individual" && f("weight", "Weight (percent)", { inputMode: "numeric" }, { required: true })}
          {f("startOn", "Starts", { type: "date", min: cycle.start, max: cycle.end }, { required: true })}
          {f("dueOn", "Due", { type: "date", min: cycle.start, max: cycle.end }, { required: true })}
          {kind !== "company" && <Field id="goal-alignedTo" label="Aligned to" error={err("alignedTo")}><Select id="goal-alignedTo" value={v.alignedTo} onChange={set("alignedTo")} options={[["", "Nothing"], ...aligned]} /></Field>}
        </div>
        {words.why && <Field id="goal-why" label={words.why} required error={err("note")}><TextArea id="goal-why" rows={2} maxLength={NOTE_MAX} value={why} onChange={(e) => { setWhy(e.target.value); setError(null); }} error={err("note")} /></Field>}
      </form>
    </Modal>
  );
}

// ---------- a progress update ----------
function UpdateForm({ goal, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState({ on: todayLocal(), value: goal.measure.kind === "milestone" ? (goal.percent >= 100 ? "yes" : "no") : String(goal.current ?? ""), note: "", says: "" });
  const [file, setFile] = useState(null), [error, setError] = useState(null);
  const set = (k) => (e) => { const x = e.target.value; setV((s) => ({ ...s, [k]: x })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (e) => {
    e.preventDefault();
    const r = addProgress(userId, goal.id, { ...v, value: goal.measure.kind === "milestone" ? v.value === "yes" : v.value, file });
    if (!r.ok) { setError(r); document.getElementById(`update-${r.field}`)?.focus(); return; }
    bump(); toast("Progress saved.", "success"); onClose();
  };
  return (
    <Modal open onClose={onClose} id="update-modal" title="Update progress" desc={goal.title}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="update-form" className="ds-btn ds-btn--primary">Save</button></>}>
      <form id="update-form" className="ds-stack" noValidate onSubmit={save}>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <div className="ds-form-grid">
          {goal.measure.kind === "milestone" ? <Field id="update-value" label="Is it done?" error={err("value")}><Select id="update-value" value={v.value} onChange={set("value")} options={[["no", "Not yet"], ["yes", "Yes, it's done"]]} /></Field>
            : <Field id="update-value" label={goal.measure.kind === "number" ? `So far, of ${goal.measure.target} ${goal.measure.unit}` : "Percent done"} required error={err("value")}><Input id="update-value" inputMode="decimal" value={v.value} onChange={set("value")} error={err("value")} /></Field>}
          <Field id="update-on" label="On" error={err("on")}><Input id="update-on" type="date" min={goal.startOn} max={todayLocal()} value={v.on} onChange={set("on")} error={err("on")} /></Field>
          <Field id="update-says" label="How does it feel? (optional)" error={err("says")}><Select id="update-says" value={v.says} onChange={set("says")} options={[["", "Not said"], ...Object.entries(HEALTH)]} /></Field>
        </div>
        <Field id="update-note" label="Note (optional)" error={err("note")}><TextArea id="update-note" rows={2} maxLength={NOTE_MAX} value={v.note} onChange={set("note")} error={err("note")} /></Field>
        <FilePicker id="update-file" kind="goal-attachment" label="Attachment (optional)" value={file} onChange={(x) => { setFile(x); setError(null); }} error={err("file")} />
      </form>
    </Modal>
  );
}

// a decision that needs words: ask for changes, drop
function WordsDialog({ title, label, button, danger = false, required = true, onSend, onClose }) {
  const [text, setText] = useState(""), [error, setError] = useState(null);
  const send = (e) => { e.preventDefault(); const r = onSend(text); if (!r.ok) { setError(r.error); document.getElementById("goal-words")?.focus(); } };
  return (
    <Modal open onClose={onClose} id="goal-words-modal" title={title}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="goal-words-form" className={`ds-btn ${danger ? "ds-btn--danger" : "ds-btn--primary"}`}>{button}</button></>}>
      <form id="goal-words-form" noValidate onSubmit={send}><Field id="goal-words" label={label} required={required} error={error}><TextArea id="goal-words" rows={3} maxLength={NOTE_MAX} value={text} onChange={(e) => { setText(e.target.value); setError(null); }} error={error} /></Field></form>
    </Modal>
  );
}

// ---------- one goal ----------
const WHAT = { created: "wrote it", changed: "changed it", "changed-sent-again": "changed it; it waits for approval again", sent: "sent it for approval", recalled: "took it back", approved: "approved it", "changes-asked": "asked for changes",
  "change-suggested": "suggested a change", "change-agreed": "agreed to the change; it is approved", "change-declined": "declined the change", "changed-after-close": "changed it after goal setting closed", completed: "marked it complete", dropped: "dropped it" };
const measureText = (m) => (m.kind === "number" ? `Reach ${m.target.toLocaleString("en-IN")} ${m.unit}` : MEASURES[m.kind]);
function Proposal({ goal, onAnswer }) {
  const p = goal.proposal, rows = [["Goal", goal.title, p.values.title], ["Description", goal.description || "None", p.values.description || "None"], ["Weight", goal.weight, p.values.weight], ["Measured by", measureText(goal.measure), measureText(p.values.measure)], ["Starts", day(goal.startOn), day(p.values.startOn)], ["Due", day(goal.dueOn), day(p.values.dueOn)]].filter(([, a, b]) => a !== b);
  return (
    <section className="perf-proposal" id="goal-proposal" aria-labelledby="goal-proposal-title">
      <h3 id="goal-proposal-title">{`${nameOf(p.by)} suggests a change`}</h3>
      <p>{p.note}</p>
      <dl className="perf-diff">{rows.map(([k, a, b]) => <div key={k}><dt>{k}</dt><dd><del>{a}</del> <ins>{b}</ins></dd></div>)}</dl>
      {goal.can.answer && <div className="perf-actions"><button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="goal-agree" onClick={() => onAnswer(true)}>Agree</button><button type="button" className="ds-btn ds-btn--sm" id="goal-decline" onClick={() => onAnswer(false)}>Keep mine</button></div>}
    </section>
  );
}
export function GoalDialog({ id, onClose }) {
  const { userId } = useSession();
  const toast = useToast(), confirm = useConfirm();
  const g = useData(() => getGoal(userId, id), [userId, id]);
  const [mode, setMode] = useState("read"), [comment, setComment] = useState(""), [error, setError] = useState(null);
  const back = () => setMode("read");
  if (!g) {
    return <Modal open onClose={onClose} id="goal-modal" title="Goal" footer={<button type="button" className="ds-btn" onClick={onClose}>Close</button>}><p className="ds-hint">This goal isn't there, or it isn't shared with you.</p></Modal>;
  }
  const done = (r, words) => { if (!r.ok) { toast(r.error, "danger"); return r; } bump(); if (words) toast(words, "success"); return r; };
  if (["edit", "suggest", "change"].includes(mode)) return <GoalForm mode={mode} goal={g} onClose={back} />;
  if (mode === "update") return <UpdateForm goal={g} onClose={back} />;
  if (mode === "ask") return <WordsDialog title="Ask for changes" label="What should change?" button="Send back" required={needsRejectNote(g)} onClose={back} onSend={(t) => { const r = decideGoal(userId, id, "changes", t); if (r.ok) { bump(); toast("Sent back with your comment.", "success"); back(); } return r; }} />;
  if (mode === "drop") return <WordsDialog title="Drop the goal" label="Why is it dropped?" button="Drop it" danger onClose={back} onSend={(t) => { const r = dropGoal(userId, id, t); if (r.ok) { bump(); toast("Goal dropped.", "success"); back(); } return r; }} />;
  const drop = async () => { if (g.can.dropNeedsReason) { setMode("drop"); return; } if (await confirm({ message: `Drop "${g.title}"?`, confirmLabel: "Drop it", danger: true })) done(dropGoal(userId, id), "Goal dropped."); };
  const addComment = (e) => { e.preventDefault(); const r = addGoalComment(userId, id, comment); if (!r.ok) { setError(r.error); document.getElementById("goal-comment")?.focus(); return; } setComment(""); bump(); toast("Comment added.", "success"); };
  const file = (u) => { const r = goalAttachment(userId, id, u.id); if (!r.ok) { toast(r.error, "danger"); return; } downloadFile({ name: r.file.name, mime: r.file.mime, bytes: bytesOf(r.file.data) }); };
  const btn = (show, key, label, onClick, cls = "") => show && <button type="button" className={`ds-btn ds-btn--sm${cls}`} id={`goal-${key}`} onClick={onClick}>{label}</button>;
  const actions = [
    btn(g.can.decide, "approve", "Approve", () => done(decideGoal(userId, id, "approve"), "Goal approved."), " ds-btn--primary"),
    btn(g.can.ask, "ask", "Ask for changes", () => setMode("ask")), btn(g.can.suggest, "suggest", "Suggest a change", () => setMode("suggest")),
    btn(g.can.send, "send", "Send for approval", () => done(sendGoal(userId, id), "Sent for approval."), " ds-btn--primary"),
    btn(g.can.update, "update", "Update progress", () => setMode("update"), " ds-btn--primary"),
    btn(g.can.complete, "complete", "Mark complete", () => done(completeGoal(userId, id), "Well done. Goal complete.")),
    btn(g.can.edit, "edit", "Change", () => setMode("edit")), btn(g.can.change && !g.can.edit, "change", "Change the goal", () => setMode("change")),
    btn(g.can.recall, "recall", "Take back", () => done(recallGoal(userId, id), "Back to your drafts.")), btn(g.can.drop, "drop", "Drop", drop, " ds-btn--danger"),
  ].filter(Boolean);
  return (
    <Modal open onClose={onClose} id="goal-modal" title={g.title} guard={comment.trim() !== ""}
      footer={actions.length > 0 ? <div className="perf-actions" id="goal-actions">{actions}</div> : null}>{/* FIN 25b: the actions in the fixed footer */}
      <div className="perf-dialog">
        <div className="perf-chips"><Pill>{`${GOAL_TYPES[g.type]} goal`}</Pill><GoalStatus goal={g} /><Health health={g.status === "approved" ? g.health : null} /></div>
        {["approved", "completed"].includes(g.status) && <Meter goal={g} />}
        {g.description && <p className="perf-body">{g.description}</p>}
        {g.proposal && <Proposal goal={g} onAnswer={(yes) => done(answerSuggestion(userId, id, yes), yes ? "Agreed. The goal is approved." : "Declined. Your goal waits as it was.")} />}
        <Kv id="goal-facts" rows={[!g.own && ["Owner", g.ownerName], ["Measured by", measureText(g.measure)], g.weight && ["Weight", `${g.weight} of 100`], ["Starts", day(g.startOn)], ["Due", day(g.dueOn)], g.aligned && ["Aligned to", `${GOAL_TYPES[g.aligned.type]}: ${g.aligned.title}`], g.decidedBy && ["Approved by", nameOf(g.decidedBy)], ["Cycle", g.cycleName]]} />
        {g.updates.length > 0 && <section><h3 className="perf-h3">Progress</h3><ul className="perf-log" id="goal-updates">{g.updates.map((u) => (
          <li key={u.id}><strong>{`${day(u.on)}: ${g.measure.kind === "number" ? `${u.value.toLocaleString("en-IN")} ${g.measure.unit}` : g.measure.kind === "milestone" ? (u.value ? "done" : "not done yet") : `${u.value}%`}`}</strong>
            {u.says && <span className="perf-says">{`${u.by === userId ? "You" : nameOf(u.by)} said: ${HEALTH[u.says].toLowerCase()}`}</span>}
            {u.note && <p className="perf-body">{u.note}</p>}
            {u.attachment && <button type="button" className="perf-file" onClick={() => file(u)}>{`${u.attachment.name} (${formatSize(u.attachment.size)})`}</button>}</li>
        ))}</ul></section>}
        {(g.comments.length > 0 || g.can.comment) && <section><h3 className="perf-h3">Comments</h3>
          {g.comments.length > 0 && <ul className="perf-log" id="goal-comments">{g.comments.map((c) => <li key={c.id} data-mine={c.by === userId || undefined}><strong>{`${nameOf(c.by)}, ${dayOf(c.at)}`}</strong><p className="perf-body">{c.text}</p></li>)}</ul>}
          {g.can.comment && <form className="perf-say" noValidate onSubmit={addComment}><Field id="goal-comment" label="Add a comment" error={error}><TextArea id="goal-comment" rows={2} maxLength={NOTE_MAX} value={comment} onChange={(e) => { setComment(e.target.value); setError(null); }} error={error} /></Field><button type="submit" className="ds-btn ds-btn--sm">Add</button></form>}
        </section>}
        <details className="perf-history" id="goal-history"><summary>History</summary><ul className="perf-log">{[...g.history].reverse().map((h, i) => <li key={i}><strong>{`${h.by === userId ? "You" : nameOf(h.by)} ${WHAT[h.what] ?? h.what}`}</strong><span className="perf-says">{dayOf(h.at)}</span>{h.note && <p className="perf-body">{h.note}</p>}</li>)}</ul></details>
      </div>
    </Modal>
  );
}

// ---------- on a person's profile: only when there is something this viewer may see ----------
export function ProfileGoals({ userId }) {
  const me = useSession().userId;
  const d = useData(() => { const c = cycleFor(userId), goals = c ? goalsOf(me, userId, c.id).filter((g) => g.status !== "dropped") : []; return { c, goals, weight: c ? weightOf(me, userId, c.id).total : 0 }; }, [me, userId]);
  if (!d.goals.length) return null;
  const n = (h) => d.goals.filter((g) => g.status === "approved" && g.health === h).length;
  return (
    <Card id="profile-goals" title="Goals" meta={d.c.name} actions={<Link className="ds-btn ds-btn--sm" to={me === userId ? pageUrl(PERFORMANCE) : personUrl(userId)} aria-label="Open the goals">Open</Link>}>
      <p className="perf-chips"><span>{`${plural(d.goals.length, "goal")}, weight ${d.weight} of 100`}</span>{["on-track", "at-risk", "behind"].filter((h) => n(h)).map((h) => <span key={h} className="perf-health" data-dom={HEALTH_DOM[h]}><span className="perf-dot" aria-hidden="true" />{`${n(h)} ${HEALTH[h].toLowerCase()}`}</span>)}</p>
    </Card>
  );
}