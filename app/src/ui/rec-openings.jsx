// RC1: asking for an opening (the dialog a hiring manager fills in) and an opening's row in a list. data/rec-requisitions.js checks and decides.
import { useState } from "react";
import { Link } from "react-router-dom";
import { saveRequisition, sendRequisition, designationChoices, leaverChoices, REASONS, REQUISITION_STATUS, MAX_HEADCOUNT } from "../../../assets/js/data/rec-requisitions.js";
import { LEVELS, STAGES, stageLabel } from "../../../assets/js/data/rec-settings.js";
import { EMPLOYMENT_TYPES } from "../../../assets/js/data/checklists.js";
import { getAllDepartments } from "../../../assets/js/data/store.js";
import { getOffices } from "../../../assets/js/data/offices-store.js";
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useData, useSession } from "../data/hooks.js";
import { STAGE_DOM, STATE_DOM, Tag, openingUrl, plural, useDo } from "./rec-parts.jsx";

const start = (r, u) => ({ designation: r?.designation ?? "", department: r?.department ?? u?.department ?? "", officeId: r?.officeId ?? "", headcount: String(r?.headcount ?? 1), employmentType: r?.employmentType ?? "Full-time", reason: r?.reason ?? "", replacesUserId: r?.replacesUserId ?? "", level: r?.level ?? "",
  startDate: r?.startDate ?? "", description: r?.description ?? "", skills: (r?.skills ?? []).join(", "), budgetMin: String(r?.budget?.min ?? ""), budgetMax: String(r?.budget?.max ?? "") });

export function OpeningDialog({ draft = null, onClose, onSaved }) {
  const { userId, user } = useSession();
  const run = useDo();
  const d = useData(() => ({ departments: getAllDepartments(), offices: getOffices(), leavers: leaverChoices(userId) }), [userId]);
  const [f, setF] = useState(() => start(draft, user)), [error, setError] = useState(null);
  const set = (k) => (e) => { setF((s) => ({ ...s, [k]: e.target.value })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (send) => (e) => {
    e.preventDefault();
    const bad = (r) => { setError(r); document.getElementById(`op-${r.field ?? "designation"}`)?.focus(); };
    const r = saveRequisition(userId, f, draft?.id ?? null);
    if (!r.ok) { bad(r); return; }
    if (send) { const s = sendRequisition(userId, r.record.id); if (!s.ok) { bad(s); return; } }
    run(r, send ? "Sent for approval." : "Draft saved."); onClose(); onSaved?.(r.record.id);
  };
  const pick = (k, label, options, more = {}) => <Field id={`op-${k}`} label={label} required={!more.optional} error={err(k)} hint={more.hint}><Select id={`op-${k}`} value={f[k]} placeholder={more.optional ? "Not set" : "Choose"} options={options} onChange={set(k)} error={err(k)} hint={more.hint} /></Field>;
  return (
    <Modal open onClose={onClose} id="opening-modal" size="lg" title={draft ? "Change the draft" : "Ask for an opening"} desc="Your manager approves it, then HR, then Finance. It opens after that."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="button" className="ds-btn" id="op-draft" onClick={save(false)}>Save draft</button><button type="submit" form="opening-form" className="ds-btn ds-btn--primary" id="op-send">Send</button></>}>
      <form id="opening-form" className="ds-stack" noValidate onSubmit={save(true)}>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <div className="ds-form-grid">
          {pick("designation", "Designation", designationChoices())}
          {pick("department", "Department", d.departments.map((x) => [x.code, x.name]))}
          {pick("officeId", "Office", d.offices.map((o) => [o.id, o.name]))}
          <Field id="op-headcount" label="How many people" required error={err("headcount")}><Input id="op-headcount" type="number" min={1} max={MAX_HEADCOUNT} inputMode="numeric" value={f.headcount} onChange={set("headcount")} error={err("headcount")} /></Field>
          {pick("employmentType", "Employment type", EMPLOYMENT_TYPES)}
          <Field id="op-startDate" label="Start by" required error={err("startDate")}><Input id="op-startDate" type="date" value={f.startDate} onChange={set("startDate")} error={err("startDate")} /></Field>
          {pick("reason", "Reason", Object.entries(REASONS))}
          {f.reason === "replacement" && pick("replacesUserId", "Who is being replaced", d.leavers.map((u) => [u.id, `${u.name}${u.designation ? `, ${u.designation}` : ""}`]), { hint: d.leavers.length ? undefined : "Nobody on your team has left or is leaving." })}
          {pick("level", "Level", LEVELS, { optional: true })}
        </div>
        <Field id="op-description" label="Job description" required error={err("description")}><TextArea id="op-description" rows={5} maxLength={4000} value={f.description} onChange={set("description")} error={err("description")} /></Field>
        <Field id="op-skills" label="Skills" hint="Separate them with commas." error={err("skills")}><Input id="op-skills" value={f.skills} onChange={set("skills")} hint="1" error={err("skills")} /></Field>
        <fieldset className="rc-budget"><legend>Budget for the yearly pay (optional)</legend>
          <div className="ds-form-grid">
            <Field id="op-budgetMin" label="From (₹)" error={err("budgetMin")}><Input id="op-budgetMin" type="number" min={1} inputMode="numeric" value={f.budgetMin} onChange={set("budgetMin")} error={err("budgetMin")} /></Field>
            <Field id="op-budgetMax" label="To (₹)" error={err("budgetMax")}><Input id="op-budgetMax" type="number" min={1} inputMode="numeric" value={f.budgetMax} onChange={set("budgetMax")} error={err("budgetMax")} /></Field>
          </div>
          <p className="ds-hint">Only you, HR, Finance and whoever approves it see the budget. Interviewers never do.</p>
        </fieldset>
      </form>
    </Modal>
  );
}

// how an opening's candidates stand: a thin bar in the stages' colours, and the same counts in words
export function StageBar({ counts }) {
  const total = STAGES.reduce((n, s) => n + counts[s], 0);
  if (!total) return <span className="ds-hint">No candidates yet</span>;
  return (
    <span className="rc-bar">
      <span className="rc-bar__track" aria-hidden="true">{STAGES.filter((s) => counts[s]).map((s) => <i key={s} data-dom={STAGE_DOM[s]} style={{ flexGrow: counts[s] }} />)}</span>
      <span className="rc-bar__words">{STAGES.filter((s) => counts[s]).map((s) => `${stageLabel(s)} ${counts[s]}`).join(", ")}</span>
    </span>
  );
}
export const ageDom = (days) => (days > 60 ? "alert" : days > 30 ? "leave" : "money");
export function OpeningRow({ r, counts, i = 0, children }) {
  return (
    <li className="rc-row" data-opening={r.id} data-state={r.state} data-dom={STATE_DOM[r.state]} style={{ "--i": i }}>
      <div className="rc-row__main">
        <Link className="rc-link" to={openingUrl(r.id)}>{r.designation}</Link>
        <small>{[r.id, r.departmentName, r.office, r.state === "draft" ? "" : `asked by ${r.hiringManager}`].filter(Boolean).join(", ")}</small>
      </div>
      {counts && r.approvedOn && <StageBar counts={counts} />}
      <span className="rc-row__tags">
        {r.approvedOn && <span className="rc-count">{`${r.hires} of ${r.headcount} hired`}</span>}
        {r.state === "approved" && <Tag dom={ageDom(r.ageDays)} data-age={r.ageDays}>{r.ageDays ? `Open ${plural(r.ageDays, "day")}` : "Opened today"}</Tag>}
        <Tag dom={STATE_DOM[r.state]}>{r.withWhom ? `With ${r.withWhom}` : REQUISITION_STATUS[r.state]}</Tag>
        {children}
      </span>
    </li>
  );
}
export const countsOf = (candidates, requisitionId) => Object.fromEntries(STAGES.map((s) => [s, candidates.filter((c) => c.applications?.some((a) => a.requisitionId === requisitionId && a.stage === s)).length]));