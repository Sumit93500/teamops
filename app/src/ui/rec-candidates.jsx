// RC1: adding a candidate, changing their details, and the candidates' table. data/rec-candidates.js checks, warns about the same e-mail and saves.
import { useState } from "react";
import { Link } from "react-router-dom";
import { saveCandidate, linkOpening, SOURCES } from "../../../assets/js/data/rec-candidates.js";
import { openOpenings } from "../../../assets/js/data/rec-requisitions.js";
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import Table from "../components/Table.jsx";
import { useData, useSession } from "../data/hooks.js";
import { FilePicker } from "./files.jsx";
import { StageTag, Tag, candidateUrl, dayOf, useDo, years } from "./rec-parts.jsx";

export const openingOptions = (list) => list.map((o) => [o.id, `${o.designation}, ${o.departmentName} (${o.id})`]);

export function CandidateDialog({ candidate = null, requisitionId = "", onClose, onSaved }) {
  const { userId } = useSession();
  const run = useDo();
  const openings = useData(() => openOpenings(userId), [userId]);
  const [f, setF] = useState(() => ({ name: candidate?.name ?? "", email: candidate?.email ?? "", phone: candidate?.phone ?? "", company: candidate?.company ?? "", currentRole: candidate?.currentRole ?? "", experience: String(candidate?.experience ?? ""), source: candidate?.source ?? "", notes: candidate?.notes ?? "", tags: (candidate?.tags ?? []).join(", "), requisitionId }));
  const [file, setFile] = useState(null), [error, setError] = useState(null), [same, setSame] = useState(null), [mergeNote, setMergeNote] = useState("");
  const set = (k) => (e) => { const v = e.target.value; setF((s) => ({ ...s, [k]: v })); setError(null); if (k === "email") setSame(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (e) => {
    e.preventDefault();
    const r = saveCandidate(userId, f, { id: candidate?.id ?? null, requisitionId: f.requisitionId || null, file: file ? { name: file.name, bytes: file.bytes } : null, allowDuplicate: Boolean(same), mergeNote });
    if (!r.ok) { if (r.duplicates) setSame(r.duplicates); setError(r); document.getElementById(`cand-${r.field ?? "name"}`)?.focus(); return; }
    run(r, candidate ? "Details saved." : `${r.record.name} added.`); onClose(); onSaved?.(r.record.id);
  };
  const text = (k, label, more = {}) => <Field id={`cand-${k}`} label={label} required={more.required} error={err(k)} hint={more.hint}><Input id={`cand-${k}`} type={more.type ?? "text"} inputMode={more.inputMode} step={more.step} min={more.min} maxLength={more.max ?? 80} autoComplete="off" value={f[k]} onChange={set(k)} error={err(k)} hint={more.hint} /></Field>;
  const referred = candidate?.source === "referral";
  return (
    <Modal open onClose={onClose} id="cand-modal" size="lg" title={candidate ? `Change ${candidate.name}'s details` : "Add a candidate"}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="cand-form" className="ds-btn ds-btn--primary" id="cand-save">{same ? "Save anyway" : candidate ? "Save" : "Add candidate"}</button></>}>
      <form id="cand-form" className="ds-stack" noValidate onSubmit={save}>
        {same && (
          <div className="rc-warn" id="cand-same" role="alert" data-dom="leave">
            <p><strong>This e-mail is already on record</strong>{": "}{same.map((s, i) => <span key={s.id}>{i > 0 && ", "}<Link to={candidateUrl(s.id)}>{`${s.name} (${s.id})`}</Link></span>)}. The records stay separate if you save.</p>
            <Field id="cand-merge" label="Note about it (optional)"><Input id="cand-merge" value={mergeNote} maxLength={500} onChange={(e) => setMergeNote(e.target.value)} /></Field>
          </div>
        )}
        <div className="ds-form-grid">
          {text("name", "Full name", { required: true })}
          {text("email", "E-mail", { required: true, type: "email", max: 120 })}
          {text("phone", "Phone", { type: "tel", max: 20 })}
          {text("company", "Company now")}
          {text("currentRole", "Role now")}
          {text("experience", "Years of experience", { type: "number", step: "0.5", min: 0, inputMode: "decimal" })}
          {referred ? <Field id="cand-source" label="Where they came from"><Input id="cand-source" value="Referral" readOnly /></Field>
            : <Field id="cand-source" label="Where they came from" required error={err("source")}><Select id="cand-source" value={f.source} placeholder="Choose" options={Object.entries(SOURCES)} onChange={set("source")} error={err("source")} /></Field>}
          {!candidate && <Field id="cand-requisitionId" label="Opening" error={err("requisitionId")}><Select id="cand-requisitionId" value={f.requisitionId} placeholder="None yet" options={openingOptions(openings)} onChange={set("requisitionId")} error={err("requisitionId")} /></Field>}
        </div>
        {text("tags", "Tags", { max: 200, hint: "Separate them with commas." })}
        <Field id="cand-notes" label="Notes" hint="Recruiters and the hiring manager read them. Interviewers don't." error={err("notes")}><TextArea id="cand-notes" rows={3} maxLength={4000} value={f.notes} onChange={set("notes")} hint="1" error={err("notes")} /></Field>
        <FilePicker id="cand-resume" kind="candidate-resume" label={candidate?.resume ? "Replace the resume" : "Resume"} value={file} onChange={(x) => { setFile(x); setError(null); }} error={err("resume")} />
      </form>
    </Modal>
  );
}

export function LinkDialog({ candidate, onClose }) {
  const { userId } = useSession();
  const run = useDo();
  const list = useData(() => openOpenings(userId).filter((o) => !candidate.applications.some((a) => a.requisitionId === o.id)), [userId, candidate.id]);
  const [id, setId] = useState(""), [error, setError] = useState(null);
  const save = (e) => { e.preventDefault(); const r = id ? linkOpening(userId, candidate.id, id) : { ok: false, error: "Choose an opening." }; if (!r.ok) { setError(r.error); return; } run(r, "Added to the opening."); onClose(); };
  return (
    <Modal open onClose={onClose} id="link-modal" size="sm" title="Add to another opening" desc="They start at the first stage there."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="link-form" className="ds-btn ds-btn--primary" disabled={!list.length}>Add</button></>}>
      <form id="link-form" noValidate onSubmit={save}>
        {list.length ? <Field id="link-opening" label="Opening" required error={error}><Select id="link-opening" value={id} placeholder="Choose an opening" options={openingOptions(list)} onChange={(e) => { setId(e.target.value); setError(null); }} error={error} /></Field> : <p className="ds-hint">There is no other open opening.</p>}
      </form>
    </Modal>
  );
}

// rows: candidates' views (candidatesFor); requisitionId: one opening's stage only
export function CandidateTable({ rows, requisitionId = null, empty }) {
  const apps = (c) => c.applications.filter((a) => !requisitionId || a.requisitionId === requisitionId);
  const columns = [
    { key: "name", label: "Candidate", sort: (c) => c.name, render: (c) => <span className="te-cell"><Link className="rc-link" to={candidateUrl(c.id, requisitionId)}>{c.name}</Link><small>{[c.currentRole, c.company].filter(Boolean).join(", ") || c.id}</small></span> },
    { key: "stage", label: "Stage", render: (c) => (apps(c).length ? <span className="rc-stack">{apps(c).map((a) => <span key={a.requisitionId}><StageTag stage={a.stage} />{!requisitionId && <small>{a.opening}</small>}</span>)}</span> : <span className="ds-hint">No opening yet</span>) },
    { key: "experience", label: "Experience", sort: (c) => c.experience ?? -1, render: (c) => years(c.experience) || "Not set" },
    { key: "source", label: "Source", sort: (c) => SOURCES[c.source], render: (c) => SOURCES[c.source] },
    { key: "added", label: "Added", sort: (c) => c.addedAt, render: (c) => <span className="te-cell"><span>{dayOf(c.addedAt)}</span>{c.retention?.toPurge && <Tag dom="alert" data-purge={c.id}>To purge</Tag>}</span> },
  ];
  return <Table bare tableId="candidates-table" columns={columns} rows={rows} rowProps={(c) => ({ "data-candidate": c.id })} empty={empty} />;
}