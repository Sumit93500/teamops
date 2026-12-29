// ui/cancelRequest.jsx (FIN, C15): after an approval the person can no longer cancel a leave or a claim; they ask for its cancellation with
// a reason, and the one who approved it (or HR for leave, Finance for a claim) decides. Leave and claims only (the other modules: the parking lot).
//   CancelAskDialog({ ask: { kind: "leave" | "claim", id, title } | null, onClose })   the reason (required), then Send
//   CancelWaitNote({ record })     "Cancellation asked: waiting for <name>" / its decision, under the request
//   CancellationsCard()            the approver's list on the Approvals page: Approve / Keep it (a note), never their own
import { useState } from "react";
import Modal from "../components/Modal.jsx";
import { useToast } from "./Toast.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { requestLeaveCancellation, decideLeaveCancellation, leaveCancellationsFor } from "../../../assets/js/data/leave-store.js";
import { requestClaimCancellation, decideClaimCancellation, claimCancellationsFor } from "../../../assets/js/data/expenses-store.js";
import { requestTitle, nameOf } from "../../../assets/js/ui/leave-view.js";
import { categoryLabel } from "../../../assets/js/ui/expense-view.js";
import { rupees } from "./payroll.jsx";

const ASK = { leave: requestLeaveCancellation, claim: requestClaimCancellation };
const DECIDE = { leave: decideLeaveCancellation, claim: decideClaimCancellation };

export function CancelAskDialog({ ask, onClose }) {
  const { userId } = useSession();
  const showToast = useToast();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const send = () => {
    const res = ASK[ask.kind](ask.id, userId, reason);
    if (!res.ok) { setError(res.error); return; }
    showToast(`Cancellation asked. Waiting for ${res.record.cancelRequest.approverName}.`, "success");
    setReason(""); setError(""); bump(); onClose();
  };
  return (
    <Modal open={Boolean(ask)} onClose={() => { setReason(""); setError(""); onClose(); }} title="Request cancellation" id="cancel-ask"
      desc={ask ? `${ask.title} is approved, so it can't simply be cancelled. Say why; the approver decides.` : ""}
      footer={<><button type="button" className="btn" onClick={() => { setReason(""); setError(""); onClose(); }}>Keep it</button>
        <button type="button" className="btn btn--primary" id="cancel-ask-send" onClick={send}>Send request</button></>}>
      <div className="form-field">
        <label className="form-label form-label--required" htmlFor="cancel-reason">Reason</label>
        <textarea className="textarea" id="cancel-reason" value={reason} onChange={(e) => { setReason(e.target.value); setError(""); }}
          aria-invalid={error ? "true" : undefined} aria-describedby={error ? "cancel-reason-error" : "cancel-reason-hint"} />
        <span className="form-hint" id="cancel-reason-hint">At least 10 characters.</span>
        {error && <span className="form-error" id="cancel-reason-error">{error}</span>}
      </div>
    </Modal>
  );
}

// Under an approved request: where its cancellation stands
export function CancelWaitNote({ record }) {
  const c = record?.cancelRequest;
  if (!c) return null;
  const text = c.status === "pending" ? `Cancellation asked: waiting for ${c.approverName}` : c.status === "approved" ? "Cancellation approved" : `Cancellation refused${c.note ? `: ${c.note}` : ""}`;
  return <span className={`fin-cancel-note fin-cancel-note--${c.status}`} data-cancel-status={c.status}>{text}</span>;
}

export function CancellationsCard() {
  const { userId } = useSession();
  const showToast = useToast();
  const [keep, setKeep] = useState(null);   // { kind, id, title }
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const rows = useData(() => [
    ...leaveCancellationsFor(userId).map((r) => ({ kind: "leave", id: r.id, title: `Leave: ${nameOf(r.userId)}, ${requestTitle(r)}`, reason: r.cancelRequest.reason })),
    ...claimCancellationsFor(userId).map((c) => ({ kind: "claim", id: c.id, title: `Expense: ${nameOf(c.userId)}, ${categoryLabel(c.category)}, ${rupees(c.amount)}`, reason: c.cancelRequest.reason })),
  ], [userId]);
  if (!rows.length) return null;
  const decide = (row, decision, text = "") => {
    const res = DECIDE[row.kind](row.id, userId, decision, text);
    if (!res.ok) { if (decision === "reject") setError(res.error); else showToast(res.error, "danger"); return false; }
    showToast(decision === "approve" ? "Cancelled. The person can see it in their requests." : "Kept. The person can see why.", "success");
    bump();
    return true;
  };
  return (
    <section className="card" id="cancellations-card">
      <div className="card__header"><h3 className="card__title">Cancellation requests</h3><span className="card__meta">{`${rows.length} waiting for you`}</span></div>
      <ul className="fin-cancel-list">
        {rows.map((row) => (
          <li key={`${row.kind}-${row.id}`} data-cancel-id={row.id}>
            <div><strong>{row.title}</strong><span className="text-sm text-muted">{`Reason: ${row.reason}`}</span></div>
            <div className="btn-group">
              <button type="button" className="btn btn--sm" onClick={() => { setKeep(row); setNote(""); setError(""); }}>Keep it</button>
              <button type="button" className="btn btn--sm btn--primary" data-cancel-approve="" onClick={() => decide(row, "approve")}>Approve cancellation</button>
            </div>
          </li>
        ))}
      </ul>
      <Modal open={Boolean(keep)} onClose={() => setKeep(null)} title="Keep the approval" id="cancel-keep" desc={keep ? keep.title : ""}
        footer={<><button type="button" className="btn" onClick={() => setKeep(null)}>Back</button>
          <button type="button" className="btn btn--primary" onClick={() => { if (decide(keep, "reject", note)) setKeep(null); }}>Keep it</button></>}>
        <div className="form-field">
          <label className="form-label form-label--required" htmlFor="cancel-keep-note">Why it stays</label>
          <textarea className="textarea" id="cancel-keep-note" value={note} onChange={(e) => { setNote(e.target.value); setError(""); }} aria-invalid={error ? "true" : undefined} />
          {error && <span className="form-error">{error}</span>}
        </div>
      </Modal>
    </section>
  );
}