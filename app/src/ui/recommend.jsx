// PM2: the recommendation attached to a review after the calibration is locked (data/pay-recommendations.js decides): the manager's form and HR's decision.
// A record only: nothing here reads or changes a salary or a job. recommendationFor gives null to the person themself, so nothing is drawn for them.
import { grouped } from "./number.js";   // POLISH-2 (H6)
import { useState } from "react";
import { recommendationFor, saveRecommendation, decideRecommendation, RECOMMEND, RECOMMEND_STATUS, RECOMMEND_NOTE_MAX } from "../../../assets/js/data/pay-recommendations.js";
import { Card, Pill } from "../components/Layout.jsx";
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { nameOf } from "./performance.jsx";
import "../design/perf2.css";
import { StatusPill } from "../components/StatusPill.jsx";

export const REC_TONE = { sent: "warning", approved: "success", changed: "info", rejected: "danger" };
const n = (x) => grouped(x);
// "Increment, 8 to 12%", "Bonus, 25,000", "Promotion", "No change"
export const recWords = (r) => [RECOMMEND[r.kind], r.percentFrom != null ? (r.percentFrom === r.percentTo ? `${n(r.percentFrom)}%` : `${n(r.percentFrom)} to ${n(r.percentTo)}%`) : r.amount != null ? n(r.amount) : ""].filter(Boolean).join(", ");
const blank = (r) => ({ kind: r?.kind ?? "increment", percentFrom: r?.percentFrom ?? "", percentTo: r?.percentTo ?? "", amount: r?.amount ?? "" });

function Numbers({ v, set, err }) {
  return (
    <>
      <Field id="rec-kind" label="Recommendation" required error={err("kind")}><Select id="rec-kind" value={v.kind} options={Object.entries(RECOMMEND)} onChange={set("kind")} error={err("kind")} /></Field>
      {v.kind !== "none" && <div className="ds-form-grid pf2-numbers">
        <Field id="rec-percentFrom" label="Percent, from" error={err("percentFrom")}><Input id="rec-percentFrom" type="number" inputMode="decimal" min="0" step="0.1" value={v.percentFrom} onChange={set("percentFrom")} error={err("percentFrom")} /></Field>
        <Field id="rec-percentTo" label="Percent, to"><Input id="rec-percentTo" type="number" inputMode="decimal" min="0" step="0.1" value={v.percentTo} onChange={set("percentTo")} /></Field>
        <Field id="rec-amount" label="Or an amount" error={err("amount")}><Input id="rec-amount" type="number" inputMode="numeric" min="0" value={v.amount} onChange={set("amount")} error={err("amount")} /></Field>
      </div>}
    </>
  );
}
function useForm(start) {
  const [v, setV] = useState(start), [error, setError] = useState(null);
  const set = (k) => (e) => { const x = e.target.value; setV((s) => ({ ...s, [k]: x, ...(k === "kind" && x === "none" ? { percentFrom: "", percentTo: "", amount: "" } : {}) })); setError(null); };
  const bad = (r) => { setError(r); document.getElementById(`rec-${r.field}`)?.focus(); };
  return { v, set, error, bad, err: (k) => (error?.field === k ? error.error : null) };
}
function WriteDialog({ personId, cycleId, record, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const f = useForm({ ...blank(record), note: record?.note ?? "" });
  const send = (e) => { e.preventDefault(); const r = saveRecommendation(userId, personId, cycleId, f.v); if (!r.ok) { f.bad(r); return; } bump(); toast("Sent to HR.", "success"); onClose(); };
  return (
    <Modal open onClose={onClose} id="rec-modal" title={`Recommend for ${nameOf(personId)}`} desc="A suggestion for HR. It changes no salary and no job, and the person never sees it."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="rec-form" className="ds-btn ds-btn--primary">Send to HR</button></>}>
      <form id="rec-form" className="ds-stack" noValidate onSubmit={send}>
        {f.error && !f.error.field && <p className="ds-note ds-note--danger" role="alert">{f.error.error}</p>}
        <Numbers v={f.v} set={f.set} err={f.err} />
        <Field id="rec-note" label={f.v.kind === "none" ? "Note (optional)" : "Why"} required={f.v.kind !== "none"} error={f.err("note")}><TextArea id="rec-note" rows={3} maxLength={RECOMMEND_NOTE_MAX} value={f.v.note} onChange={f.set("note")} error={f.err("note")} /></Field>
      </form>
    </Modal>
  );
}
function DecideDialog({ record, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const f = useForm({ ...blank(record), decision: "approve", reason: "" });
  const send = (e) => { e.preventDefault(); const r = decideRecommendation(userId, record.id, f.v); if (!r.ok) { f.bad(r); return; } bump(); toast("Recorded.", "success"); onClose(); };
  return (
    <Modal open onClose={onClose} id="rec-decide-modal" title={`Decide for ${nameOf(record.userId)}`} desc={`${nameOf(record.by)} recommends: ${recWords(record)}`}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="rec-decide-form" className="ds-btn ds-btn--primary">Save the decision</button></>}>
      <form id="rec-decide-form" className="ds-stack" noValidate onSubmit={send}>
        {f.error && !f.error.field && <p className="ds-note ds-note--danger" role="alert">{f.error.error}</p>}
        <Field id="rec-decision" label="Decision" required error={f.err("decision")}><Select id="rec-decision" value={f.v.decision} options={[["approve", "Approve it as it is"], ["change", "Approve with changes"], ["reject", "Reject it"]]} onChange={f.set("decision")} /></Field>
        {f.v.decision === "change" && <Numbers v={f.v} set={f.set} err={f.err} />}
        <Field id="rec-reason" label={f.v.decision === "approve" ? "Note (optional)" : "Why"} required={f.v.decision !== "approve"} error={f.err("reason")}><TextArea id="rec-reason" rows={2} maxLength={RECOMMEND_NOTE_MAX} value={f.v.reason} onChange={f.set("reason")} error={f.err("reason")} /></Field>
      </form>
    </Modal>
  );
}
// drawn for the reviewer and for HR once the calibration is locked; for anyone else nothing
export function Recommendation({ personId, cycleId }) {
  const { userId } = useSession();
  const [dialog, setDialog] = useState(null);
  const d = useData(() => recommendationFor(userId, personId, cycleId), [userId, personId, cycleId]);
  if (!d || (!d.record && !d.canWrite)) return null;
  const r = d.record;
  return (
    <Card id="recommendation" title="Recommendation" meta="The person never sees this" actions={<span className="perf-actions">{r && <StatusPill value={r.status} quiet><Pill tone={REC_TONE[r.status]}>{RECOMMEND_STATUS[r.status]}</Pill></StatusPill>}
      {d.canWrite && <button type="button" className={`ds-btn ds-btn--sm${r ? "" : " ds-btn--primary"}`} id="rec-write" onClick={() => setDialog("write")}>{r ? "Change it" : "Recommend"}</button>}{d.canDecide && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="rec-decide" onClick={() => setDialog("decide")}>Decide</button>}</span>}>
      {!r ? <p className="ds-hint">Suggest an increment, a promotion, a bonus or no change. It is a record for HR and changes nothing by itself.</p> : (
        <dl className="pf2-two"><div><dt>{`${nameOf(r.by)} recommends`}</dt><dd>{recWords(r)}</dd>{r.note && <dd className="perf-body">{r.note}</dd>}</div>
          {r.status !== "sent" && <div><dt>HR decided</dt><dd>{r.status === "rejected" ? "Denied" : recWords(r.final ?? r)}</dd>{r.reason && <dd className="perf-body">{r.reason}</dd>}</div>}</dl>)}
      {dialog === "write" && <WriteDialog personId={personId} cycleId={cycleId} record={r} onClose={() => setDialog(null)} />}
      {dialog === "decide" && <DecideDialog record={r} onClose={() => setDialog(null)} />}
    </Card>
  );
}