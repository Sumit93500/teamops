// Report views (AD1): the dialog of the report page for choosing columns (which and in what order) and saving them, with the filters, as a view
// that can be shared with a role. A view holds settings only; running it runs the report for the viewer. Data: data/report-views.js.
import { useState } from "react";
import Modal from "../components/Modal.jsx";
import { Field, Input } from "../components/Form.jsx";
import { FilterSelect } from "../components/Controls.jsx";
import { saveView, deleteView, shareOptions, MAX_NAME } from "../../../assets/js/data/report-views.js";
import { useToast } from "./Toast.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { bump } from "../data/bus.js";

// mounted only while open. columns: the report's own; chosen: the keys shown now; view: the own view chosen now, or null
export default function ViewsDialog({ userId, reportId, columns, chosen, filters, view, onClose, onUse, onSaved, onDeleted }) {
  const toast = useToast();
  const confirm = useConfirm();
  const startOrder = () => { const first = (chosen ?? columns.map((c) => c.key)).filter((k) => columns.some((c) => c.key === k)); return [...first, ...columns.map((c) => c.key).filter((k) => !first.includes(k))]; };
  const [order, setOrder] = useState(startOrder);
  const [on, setOn] = useState(() => new Set(chosen ?? columns.map((c) => c.key)));
  const [name, setName] = useState(view?.name ?? "");
  const [share, setShare] = useState(view?.shareWith ?? "");
  const [error, setError] = useState("");
  const label = (k) => columns.find((c) => c.key === k).label;
  const keys = order.filter((k) => on.has(k));
  const move = (i, by) => { const next = [...order]; [next[i], next[i + by]] = [next[i + by], next[i]]; setOrder(next); };
  const save = (asNew) => {
    const r = saveView(userId, { id: asNew ? null : view?.id, reportId, name, columns: keys, filters, shareWith: share || null });
    if (!r.ok) { setError(r.error); return; }
    bump(); toast("View saved.", "success"); onSaved(r.view);
  };
  const remove = async () => {
    if (!(await confirm({ message: `Delete this view?\n"${view.name}" will be removed for everyone it is shared with.`, confirmLabel: "Delete view", danger: true }))) return;
    const r = deleteView(userId, view.id);
    if (!r.ok) { setError(r.error); return; }
    bump(); toast("View deleted.", "success"); onDeleted();
  };
  return (
    <Modal open onClose={onClose} title="Columns and views" desc="Choose the columns and their order. A saved view keeps them with the filters, never any data." size="lg" id="rv-dialog"
      footer={<>
        {view && <button type="button" className="ds-btn" id="rv-delete" onClick={remove}>Delete view</button>}
        <button type="button" className="ds-btn" id="rv-use" disabled={!keys.length} onClick={() => onUse(keys)}>Use these columns</button>
        {view && <button type="button" className="ds-btn" id="rv-save-new" onClick={() => save(true)}>Save as a new view</button>}
        <button type="button" className="ds-btn ds-btn--primary" id="rv-save" onClick={() => save(false)}>{view ? "Save changes" : "Save view"}</button>
      </>}>
      <ul className="al-cols" id="rv-columns">
        {order.map((k, i) => (
          <li key={k} data-col={k}>
            <label className="al-cols__pick"><input type="checkbox" checked={on.has(k)} onChange={(e) => setOn((s) => { const next = new Set(s); e.target.checked ? next.add(k) : next.delete(k); return next; })} />{label(k)}</label>
            <span className="al-cols__move">
              <button type="button" className="ds-btn al-move" aria-label={`Move ${label(k)} up`} disabled={i === 0} onClick={() => move(i, -1)}><span aria-hidden="true">↑</span></button>
              <button type="button" className="ds-btn al-move" aria-label={`Move ${label(k)} down`} disabled={i === order.length - 1} onClick={() => move(i, 1)}><span aria-hidden="true">↓</span></button>
            </span>
          </li>
        ))}
      </ul>
      <div className="al-save">
        <Field id="rv-name" label="View name"><Input id="rv-name" value={name} maxLength={MAX_NAME} onChange={(e) => { setName(e.target.value); setError(""); }} /></Field>
        <FilterSelect label="Share with" value={share} onChange={setShare} options={shareOptions()} allLabel="Only me" />
      </div>
      {error && <p className="al-error" role="alert" id="rv-error">{error}</p>}
    </Modal>
  );
}