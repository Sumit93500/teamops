// OX1: the pieces the onboarding and exit pages share (docs/onboarding-exit-documents.md). data/checklists.js, onboarding.js and exits.js decide
// who sees and does what; these only draw it.
//   Progress       a plan's bar: "5 of 7 settled", red while something is overdue
//   TaskGroups     a plan's tasks grouped by who does them, each coloured by its state (open, overdue, done, skipped), with Done, Skip and
//                  Open again for whoever may, and a link to where the work is (Documents, Asset assignment)
//   TemplatesCard  HR's templates of one kind: add, edit, turn on or off
import { useState } from "react";
import { Link } from "react-router-dom";
import { checklistTemplates, saveChecklist, setChecklistActive, ownersFor, taskKindsFor, progressOf, overdueIn, OWNER_WORDS, TASK_KINDS, EMPLOYMENT_TYPES, TASKS_MAX } from "../../../assets/js/data/checklists.js";
import { getAllDepartments } from "../../../assets/js/data/store.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { formatDay, nameOf, localDateOf } from "../../../assets/js/ui/leave-view.js";
import { Card, Pill } from "../components/Layout.jsx";
import { Icon } from "../components/icons.jsx";
import { Field, Input, Select, Switch } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { openable } from "../shell/appNav.js";
import { pageUrl, DOCUMENTS } from "../routes.js";
import { useToast } from "./Toast.jsx";
import { AskDialog } from "./it.jsx";
import "../design/ox1.css";

const ASSIGN = "inventory/asset-assignment.html";
const STATE_ICON = { open: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18", overdue: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v6M12 16h.01", done: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8 12l3 3 5-6", skipped: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8 12h8" };
const STATE_WORDS = { open: "Open", overdue: "Overdue", done: "Done", skipped: "Skipped" };
export const stateOf = (t, today = todayLocal()) => (t.state === "open" && t.due < today ? "overdue" : t.state);

export function Progress({ plan, id }) {
  const p = progressOf(plan), late = plan.status === "open" ? overdueIn(plan, todayLocal()) : 0;
  const words = `${p.settled} of ${p.total} tasks settled${late ? `, ${late} overdue` : ""}`;
  return (
    <div className="ox-progress" data-tone={late ? "late" : p.percent === 100 ? "done" : "going"}>
      <span className="ox-progress__track" role="progressbar" aria-label={words} aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.percent} id={id}><span className="ox-progress__bar" style={{ width: `${p.percent}%` }} /></span>
      <span className="ox-progress__text">{words}</span>
    </div>
  );
}

// act(task, what, note) -> the data layer's result; extra(task): what a task of a special kind offers instead of Done (the interview, the settlement)
export function TaskGroups({ plan, kind, act, extra = null, readOnly = false }) {
  const toast = useToast();
  const { userId } = useSession();
  // FIN (D19): on an onboarding plan, the joiner's own tasks are theirs to complete; anyone else sees them view only
  const joinerOnly = (t) => kind === "onboarding" && t.ownerRole === "employee" && userId !== plan.userId;
  const [skip, setSkip] = useState(null);
  const today = todayLocal();
  const run = (t, what, note = "") => {
    const r = act(t, what, note);
    if (!r.ok) { toast(r.error, "danger"); return r; }
    bump();
    toast(what === "open" ? "Open again." : r.completed ? "Done. Every required task is settled: the onboarding is complete." : what === "done" ? "Marked done." : "Skipped.", "success");
    return r;
  };
  const groups = ownersFor(kind).map((role) => ({ role, tasks: plan.tasks.filter((t) => t.ownerRole === role).sort((a, b) => a.due.localeCompare(b.due)) })).filter((g) => g.tasks.length);
  const where = (t) => (t.kind === "document" ? [DOCUMENTS, "Documents"] : t.kind === "asset" ? [ASSIGN, "Asset assignment"] : null);
  return (
    <div className="ox-groups">
      {groups.map((g) => (
        <section className="ox-group" key={g.role} data-owner={g.role} aria-labelledby={`tasks-${g.role}`}>
          <header className="ox-group__head"><h3 className="ox-group__title" id={`tasks-${g.role}`}>{g.role === "employee" ? nameOf(plan.userId) : OWNER_WORDS[g.role]}</h3>
            <span className="ox-group__count">{`${g.tasks.filter((t) => t.state !== "open").length} of ${g.tasks.length}`}</span></header>
          <ul className="ox-tasks">
            {g.tasks.map((t) => {
              const s = stateOf(t, today), link = where(t), other = extra?.(t) ?? null;
              return (
                <li className="ox-task" key={t.id} data-task={t.id} data-state={s}>
                  <span className="ox-task__dot"><Icon d={STATE_ICON[s]} /></span>
                  <div className="ox-task__text">
                    <span className="ox-task__title">{t.title}</span>
                    <span className="ox-task__meta"><span className="ox-task__state">{STATE_WORDS[s]}</span>{`, ${t.state === "open" ? `due ${formatDay(t.due, true)}` : `${nameOf(t.by)}, ${formatDay(localDateOf(t.at), true)}`}${t.required ? "" : ", optional"}`}</span>
                    {t.note && <span className="ox-task__note">{t.note}</span>}
                  </div>
                  <span className="ox-task__actions">
                    {t.state === "open" && link && openable(link[0]) && <Link className="ds-btn ds-btn--ghost ds-btn--sm" to={pageUrl(link[0])}>{link[1]}</Link>}
                    {joinerOnly(t) ? (t.state === "open" && <span className="ox-task__viewonly" data-view-only={t.id}>{`${nameOf(plan.userId)} completes this`}</span>) : <>
                    {other ?? (!readOnly && t.state === "open" && <button type="button" className="ds-btn ds-btn--sm" data-done={t.id} aria-label={`Done: ${t.title}`} onClick={() => run(t, "done")}>Done</button>)}
                    {!readOnly && plan.runs && t.state === "open" && !t.required && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-skip={t.id} aria-label={`Skip: ${t.title}`} onClick={() => setSkip(t)}>Skip</button>}
                    {!readOnly && plan.runs && t.state !== "open" && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-reopen={t.id} aria-label={`Open again: ${t.title}`} onClick={() => run(t, "open")}>Open again</button>}
                    </>}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {skip && <AskDialog id="task-skip" title="Skip this task" desc={skip.title} submitLabel="Skip" fields={[{ name: "note", label: "Why it isn't needed", kind: "textarea", required: true, maxLength: 300 }]}
        run={(v) => act(skip, "skipped", v.note)} onDone={() => toast("Skipped.", "success")} onClose={() => setSkip(null)} />}
    </div>
  );
}

// ---------- templates ----------
const BLANK = { title: "", ownerRole: "hr", dueOffsetDays: "0", required: true, kind: "task" };
function TemplateForm({ kind, template, onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const departments = useData(() => getAllDepartments(), []);
  const [f, setF] = useState(() => (template ? { name: template.name, department: template.appliesTo.department ?? "", employmentType: template.appliesTo.employmentType ?? "", tasks: template.tasks.map((t) => ({ ...t, dueOffsetDays: String(t.dueOffsetDays) })) }
    : { name: "", department: "", employmentType: "", tasks: [{ ...BLANK }] }));
  const [error, setError] = useState(null);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setError(null); };
  const setTask = (i, k, v) => { setF({ ...f, tasks: f.tasks.map((t, j) => (j === i ? { ...t, [k]: v } : t)) }); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (e) => {
    e.preventDefault();
    const r = saveChecklist(userId, { ...(template ? { id: template.id } : {}), kind, name: f.name, appliesTo: { department: f.department || null, employmentType: f.employmentType || null }, tasks: f.tasks });
    if (!r.ok) { setError(r); const at = /^task-(\d+)$/.exec(r.field ?? ""); document.getElementById(at ? `chk-task-${at[1]}-title` : `chk-${r.field}`)?.focus(); return; }
    bump();
    toast(template ? "Template saved." : "Template added.", "success");
    onDone();
  };
  return (
    <form id="chk-form" className="ds-stack" noValidate onSubmit={save}>
      <div className="ds-form-grid">
        <Field id="chk-name" label="Name" required full error={err("name")}><Input id="chk-name" value={f.name} maxLength={80} onChange={set("name")} error={err("name")} /></Field>
        <Field id="chk-department" label="For department" error={err("department")}><Select id="chk-department" value={f.department} onChange={set("department")} options={[["", "Any department"], ...departments.map((d) => [d.code, d.name])]} /></Field>
        <Field id="chk-employmentType" label="For employment type" error={err("employmentType")}><Select id="chk-employmentType" value={f.employmentType} onChange={set("employmentType")} options={[["", "Any type"], ...EMPLOYMENT_TYPES.map((t) => [t, t])]} /></Field>
      </div>
      <h3 className="ds-form-section__title">Tasks</h3>
      <p className="ds-hint">{kind === "exit" ? "Days count from the last working day: -2 is two days before it." : "Days count from the joining date: -2 is two days before it."}</p>
      <ol className="ox-edit" id="chk-tasks" tabIndex={-1}>
        {f.tasks.map((t, i) => (
          <li className="ox-edit__row" key={i}>
            <Field id={`chk-task-${i}-title`} label={`Task ${i + 1}`} required error={err(`task-${i}`)}><Input id={`chk-task-${i}-title`} value={t.title} maxLength={120} error={err(`task-${i}`)} onChange={(e) => setTask(i, "title", e.target.value)} /></Field>
            <Field id={`chk-task-${i}-owner`} label="Who does it"><Select id={`chk-task-${i}-owner`} value={t.ownerRole} options={ownersFor(kind).map((k) => [k, OWNER_WORDS[k]])} onChange={(e) => setTask(i, "ownerRole", e.target.value)} /></Field>
            <Field id={`chk-task-${i}-kind`} label="Kind"><Select id={`chk-task-${i}-kind`} value={t.kind} options={taskKindsFor(kind).map((k) => [k, TASK_KINDS[k]])} onChange={(e) => setTask(i, "kind", e.target.value)} /></Field>
            <Field id={`chk-task-${i}-days`} label="Days"><Input id={`chk-task-${i}-days`} type="number" value={t.dueOffsetDays} onChange={(e) => setTask(i, "dueOffsetDays", e.target.value)} /></Field>
            <div className="ox-edit__end">
              <Switch id={`chk-task-${i}-required`} label="Required" checked={t.required} onChange={(v) => setTask(i, "required", v)} />
              <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" aria-label={`Remove task ${i + 1}`} disabled={f.tasks.length === 1} onClick={() => setF({ ...f, tasks: f.tasks.filter((_, j) => j !== i) })}>Remove</button>
            </div>
          </li>
        ))}
      </ol>
      <div><button type="button" className="ds-btn ds-btn--sm" id="chk-add" disabled={f.tasks.length >= TASKS_MAX} onClick={() => setF({ ...f, tasks: [...f.tasks, { ...BLANK }] })}>Add a task</button></div>
      {error && !["name", "department", "employmentType"].includes(error.field) && !/^task-/.test(error.field ?? "") && <p className="form-error" role="alert" id="chk-error">{error.error}</p>}
    </form>
  );
}
export function TemplatesCard({ kind }) {
  const { userId } = useSession();
  const toast = useToast();
  const list = useData(() => checklistTemplates(kind), [kind]);
  const [open, setOpen] = useState(null);   // null | "new" | a template
  const toggle = (t) => { const r = setChecklistActive(userId, t.id, !t.active); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(`${t.name} turned ${t.active ? "off" : "on"}.`, "success"); };
  const departments = useData(() => getAllDepartments(), []);
  const forWhom = (t) => [t.appliesTo.department && (departments.find((d) => d.code === t.appliesTo.department)?.name ?? t.appliesTo.department), t.appliesTo.employmentType].filter(Boolean).join(", ") || "Anyone";
  const close = () => setOpen(null);
  return (
    <Card id="checklist-templates" title="Templates" meta={`${list.filter((t) => t.active).length} on`} actions={<button type="button" className="ds-btn ds-btn--sm" id="chk-new" onClick={() => setOpen("new")}>New template</button>}>
      <ul className="ox-list">
        {list.map((t) => (
          <li className="ox-row" key={t.id} data-template={t.id}>
            <div className="ox-row__text"><strong>{t.name}</strong><small>{`${forWhom(t)}, ${t.tasks.length} tasks`}</small></div>
            {!t.active && <Pill>Off</Pill>}
            <span className="ox-row__actions">
              <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" aria-label={`Edit ${t.name}`} onClick={() => setOpen(t)}>Edit</button>
              <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" aria-label={`${t.active ? "Turn off" : "Turn on"} ${t.name}`} onClick={() => toggle(t)}>{t.active ? "Turn off" : "Turn on"}</button>
            </span>
          </li>
        ))}
      </ul>
      <p className="ds-hint">A plan already started keeps its own tasks.</p>
      {open && (
        <Modal open onClose={close} id="chk-modal" size="lg" title={open === "new" ? "New template" : `Edit ${open.name}`}
          footer={<><button type="button" className="ds-btn" onClick={close}>Cancel</button><button type="submit" form="chk-form" className="ds-btn ds-btn--primary" id="chk-save">Save template</button></>}>
          <TemplateForm kind={kind} template={open === "new" ? null : open} onDone={close} />
        </Modal>
      )}
    </Card>
  );
}