// HD1: learning's shared pieces (data/learning.js decides everything): a state's colour, the certificate download, the finish dialog and
// the training record card (a profile's, for HR and the manager; My learning for the person).
import { useState } from "react";
import { certificateFile, submitCompletion, trainingRecords, LEARNING_STATE } from "../../../assets/js/data/learning.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { Card, Pill } from "../components/Layout.jsx";
import Modal from "../components/Modal.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { FilePicker } from "./files.jsx";
import { downloadFile } from "./impex.jsx";
import "../design/hd1.css";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

export const STATE_TONE = { assigned: "info", "in-progress": "warning", submitted: "info", done: "success", lapsed: "danger" };
export const statePill = (i) => (i.overdue ? <Pill tone="danger">Overdue</Pill> : <Pill tone={STATE_TONE[i.state]}>{LEARNING_STATE[i.state]}</Pill>);
const bytesOf = (data) => Uint8Array.from(atob(String(data).split(",")[1] ?? ""), (c) => c.charCodeAt(0));

export function useCertificate() {
  const { userId } = useSession();
  const toast = useToast();
  return (recordId) => { const r = certificateFile(userId, recordId); if (!r.ok) { toast(r.error, "danger"); return; } downloadFile({ name: r.file.name, mime: r.file.mime, bytes: bytesOf(r.file.data) }); };
}

export function FinishDialog({ item, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [file, setFile] = useState(null), [error, setError] = useState(null);
  const send = (e) => {
    e.preventDefault();
    const r = submitCompletion(userId, item.courseId, file);
    if (!r.ok) { setError(r); return; }
    bump(); toast("Sent to HR to confirm.", "success"); onClose();
  };
  return (
    <Modal open onClose={onClose} id="finish-modal" title={`Finished: ${item.title}`} desc="HR confirms it before it counts."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="finish-form" className="ds-btn ds-btn--primary">Send to HR</button></>}>
      <form id="finish-form" className="ds-stack" noValidate onSubmit={send}>
        {error && error.field !== "file" && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <FilePicker id="finish-file" kind="training-certificate" label={item.certificate ? "Certificate" : "Certificate (optional)"} required={item.certificate} value={file} onChange={(f) => { setFile(f); setError(null); }} error={error?.field === "file" ? error.error : null} />
      </form>
    </Modal>
  );
}

// The courses finished: what, when, until when, and the certificate (to the person and HR).
export function TrainingRecord({ userId, id = "training-record", title = "Training record" }) {
  const { userId: me } = useSession();
  const get = useCertificate();
  const list = useData(() => trainingRecords(me, userId), [me, userId]);
  if (!list) return null;
  return (
    <Card id={id} title={title} meta={list.length ? `${list.length}` : "Nothing yet"}>
      {list.length ? <ul className="ox-list">{list.map((r) => (
        <li className="ox-row" key={r.id} data-record={r.id}>
          <span className="ox-row__text"><strong>{r.title}</strong><small>{`Finished ${formatDay(r.completedOn, true)}${r.validUntil ? `, valid until ${formatDay(r.validUntil, true)}` : ""}`}</small></span>
          <span className="ox-row__actions">{r.lapsed && <Pill tone="danger">Lapsed</Pill>}{r.certificate && <button type="button" className="ds-btn ds-btn--sm" aria-label={`Certificate for ${r.title}`} onClick={() => get(r.id)}>Certificate</button>}</span>
        </li>
      ))}</ul> : <EmptyLine className="ds-hint">No finished course yet.</EmptyLine>}
    </Card>
  );
}