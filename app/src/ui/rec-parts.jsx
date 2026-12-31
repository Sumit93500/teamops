// RC1: recruitment's small shared pieces (docs/recruitment.md): the stage colours, always with the stage's word, the resume button, a dialog that asks
// for a reason, the steps of an approval, the history list. The data modules (data/rec-*.js) decide what may be read and done; nothing here filters.
import { rupees } from "./number.js";   // POLISH-2 (H6)
import { useState } from "react";
import { stageLabel } from "../../../assets/js/data/rec-settings.js";
import { resumeFor } from "../../../assets/js/data/rec-candidates.js";
import { formatSize } from "../../../assets/js/data/file-rules.js";
import { formatDay, localDateOf } from "../../../assets/js/ui/leave-view.js";
import { Field, TextArea } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { pageUrl, CANDIDATE, OPENING, OFFER } from "../routes.js";
import "../design/ox1.css";
import "../design/perf.css";
import "../design/rc1.css";

export const STAGE_DOM = { applied: "neutral", screening: "leave", interview: "approvals", offer: "tasks", hired: "money", rejected: "alert", withdrawn: "neutral" };
export const STATE_DOM = { draft: "neutral", "waiting-manager": "leave", "waiting-hr": "leave", "waiting-finance": "leave", approved: "money", "on-hold": "tasks", filled: "approvals", closed: "neutral", rejected: "alert", ready: "approvals", sent: "tasks", accepted: "money", declined: "alert", expired: "neutral", cancelled: "neutral" };
export const candidateUrl = (id, requisitionId) => `${pageUrl(CANDIDATE)}?id=${id}${requisitionId ? `&opening=${requisitionId}` : ""}`;
export const openingUrl = (id) => `${pageUrl(OPENING)}?id=${id}`;
export const offerUrl = (id) => `${pageUrl(OFFER)}?id=${id}`;
export { rupees };
export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
export const dayOf = (at) => formatDay(localDateOf(at), true);
export const dayTime = (at) => `${dayOf(at)}, ${new Date(at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}`;
export const years = (n) => (n === null || n === undefined ? "" : `${n} ${n === 1 ? "year" : "years"}`);

export const Tag = ({ dom = "neutral", children, ...props }) => <span {...props} className="rc-tag" data-dom={dom}>{children}</span>;
export const StageTag = ({ stage }) => <Tag dom={STAGE_DOM[stage]} data-stage={stage}>{stageLabel(stage)}</Tag>;

// runs a write: the error as a toast (or handed back), the good news as a toast, every reader re-reads
export function useDo() {
  const toast = useToast();
  return (r, words) => { if (!r.ok) { toast(r.error, "danger"); return false; } bump(); if (words) toast(words, "success"); return true; };
}

export function Resume({ id, meta }) {
  const { userId } = useSession();
  const toast = useToast();
  if (!meta) return <span className="ds-hint">No resume.</span>;
  const open = () => {
    const f = resumeFor(userId, id);
    if (!f) { toast("The resume can't be opened.", "danger"); return; }
    const url = URL.createObjectURL(new Blob([Uint8Array.from(atob(f.data.split(",")[1] ?? ""), (c) => c.charCodeAt(0))], { type: f.mime }));
    window.open(url, "_blank", "noopener");
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  return <button type="button" className="ds-btn ds-btn--sm" id="resume-open" onClick={open}>Open the resume<span className="visually-hidden">{`, ${meta.name}, ${formatSize(meta.size)}, in a new tab`}</span></button>;
}

// A question that needs words: act(text) -> a store's answer. children: more fields above the words.
export function ReasonDialog({ id, title, desc, label, submit, danger = false, optional = false, act, done, onClose, children }) {
  const run = useDo();
  const [text, setText] = useState(""), [error, setError] = useState(null);
  const send = (e) => {
    e.preventDefault();
    const r = act(text);
    if (!r.ok) { setError(r.error); document.getElementById(`${id}-text`)?.focus(); return; }
    run(r, done); onClose();
  };
  return (
    <Modal open onClose={onClose} id={id} title={title} desc={desc} size="sm"
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form={`${id}-form`} className={`ds-btn ${danger ? "ds-btn--danger" : "ds-btn--primary"}`}>{submit}</button></>}>
      <form id={`${id}-form`} className="ds-stack" noValidate onSubmit={send}>
        {children}
        <Field id={`${id}-text`} label={label} required={!optional} error={error}><TextArea id={`${id}-text`} rows={3} maxLength={1000} value={text} error={error} onChange={(e) => { setText(e.target.value); setError(null); }} /></Field>
      </form>
    </Modal>
  );
}

// Approve and Reject, each asking for a comment (act(decision, text))
export function Decide({ id, what, act }) {
  const [ask, setAsk] = useState(null);
  return (
    <div className="rc-actions" id={`${id}-decide`}>
      <button type="button" className="ds-btn" id={`${id}-reject`} onClick={() => setAsk("reject")}>Reject</button>
      <button type="button" className="ds-btn ds-btn--primary" id={`${id}-approve`} onClick={() => setAsk("approve")}>Approve</button>
      {ask && <ReasonDialog id={`${id}-note`} title={`${ask === "approve" ? "Approve" : "Reject"} ${what}`} label={ask === "approve" ? "Comment" : "Why"} optional={ask === "approve"} danger={ask === "reject"} submit={ask === "approve" ? "Approve" : "Reject"}
        act={(text) => act(ask, text)} done={ask === "approve" ? "Approved." : "Rejected."} onClose={() => setAsk(null)} />}
    </div>
  );
}

// steps: [{ label, who, state "done" | "now" | "next" | "stopped" }]
export const Steps = ({ id, label, steps }) => (
  <ol className="rc-steps" id={id} aria-label={label}>
    {steps.map((s) => <li key={s.label} data-state={s.state} aria-current={s.state === "now" ? "step" : undefined}><strong>{s.label}</strong><span>{s.who}</span></li>)}
  </ol>
);

// rows: [{ key, words, meta, text }]
export const History = ({ id, rows }) => (
  <ol className="rc-history" id={id}>
    {rows.map((r) => <li key={r.key}><strong>{r.words}</strong><small>{r.meta}</small>{r.text && <p>{r.text}</p>}</li>)}
  </ol>
);