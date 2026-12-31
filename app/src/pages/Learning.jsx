// Learning (HD1): /pages/learning/learning.html, People group, for everyone signed in. Catalogue (search; enrol yourself), My learning
// (assigned, in progress, done; the training record), Team (a manager: their direct reports' mandatory training, read only) and Manage
// (learning:manage: courses, assignments, confirmations, mark done). Data: data/learning.js.
import { useState } from "react";
import { ListCats } from "../ui/requestCats.jsx";   // FIN 6: the category tabs
import { catalogue, myLearning, enrol, saveCourse, assignCourse, cancelAssignment, assignmentsFor, waitingConfirmation, confirmCompletion, markDone, teamTraining, mayManageLearning,
  COURSE_KINDS, COURSE_CATEGORIES, LEARNING_STATE } from "../../../assets/js/data/learning.js";
import { audienceChoices } from "../../../assets/js/data/audience.js";
import { getAllUsers } from "../../../assets/js/data/store.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { directReportsOf } from "../../../assets/js/data/reporting.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { can } from "../../../assets/js/core/rbac.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { Tabs, EmptyState } from "../components/Basics.jsx";
import { Field, Input, Select, TextArea, Switch } from "../components/Form.jsx";
import { FilterBar, FilterSearch, FilterSelect } from "../components/Controls.jsx";
import Table from "../components/Table.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { FilePicker } from "../ui/files.jsx";
import { statePill, FinishDialog, TrainingRecord } from "../ui/learning.jsx";
import { LEARNING } from "../routes.js";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const opts = (pairs) => pairs.map(([value, label]) => ({ value, label }));
const CAT_DOM = { Compliance: "approvals", Safety: "leave", Security: "it", Skills: "tasks", Product: "money", Other: "neutral" };
const meta = (c) => [c.category, COURSE_KINDS[c.kind], `${c.hours} ${c.hours === 1 ? "hour" : "hours"}`, c.validMonths && `valid ${c.validMonths} months`, c.certificate && "certificate needed"].filter(Boolean).join(", ");

function Catalogue() {
  const { userId } = useSession();
  const toast = useToast();
  const [q, setQ] = useState(""), [cat, setCat] = useState("");
  const d = useData(() => ({ courses: catalogue(userId).filter((c) => c.active), mine: new Map(myLearning(userId).map((i) => [i.courseId, i])) }), [userId]);
  const shown = d.courses.filter((c) => (!cat || c.category === cat) && `${c.title} ${c.description}`.toLowerCase().includes(q.trim().toLowerCase()));
  const start = (c) => { const r = enrol(userId, c.id); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(`You're on "${c.title}".`, "success"); };
  if (!d.courses.length) return <EmptyState title="No courses yet." text="Courses show here once HR adds them." />;
  return (
    <div className="ds-stack">
      <FilterBar label="Course filters" active={Boolean(q || cat)} onClearAll={() => { setQ(""); setCat(""); }}>
        <FilterSearch label="Search" value={q} onChange={setQ} placeholder="Course title" />
        <FilterSelect label="Category" value={cat} onChange={setCat} options={COURSE_CATEGORIES} allLabel="All categories" />
      </FilterBar>
      <ListCats id="courses" rows={d.courses.filter((c) => `${c.title} ${c.description}`.toLowerCase().includes(q.trim().toLowerCase()))} catOf={(c) => c.category} value={cat} onChange={setCat} />{/* FIN 6 */}
      {!shown.length ? <EmptyLine className="ds-hint">No course matches.</EmptyLine> : (
        <ul className="hd-courses" id="courses">{shown.map((c) => {
          const mine = d.mine.get(c.id);
          return (
            <li className="hd-course" key={c.id} data-course={c.id} data-dom={CAT_DOM[c.category]}>
              <h3 className="hd-course__title">{c.title}</h3>
              <p className="hd-meta">{meta(c)}</p>
              {c.description && <p className="hd-body">{c.description}</p>}
              <div className="hd-actions">
                {c.link && <a className="ds-btn ds-btn--sm" href={c.link} target="_blank" rel="noopener noreferrer" aria-label={`Open ${c.title}`}>Open</a>}
                {mine ? statePill(mine) : null}
                {(!mine || mine.state === "lapsed" || (mine.assigned && !mine.recordId)) && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" data-enrol={c.id} onClick={() => start(c)}>Start</button>}
              </div>
            </li>
          );
        })}</ul>
      )}
    </div>
  );
}

function Mine() {
  const { userId } = useSession();
  const toast = useToast();
  const [finishing, setFinishing] = useState(null);
  const list = useData(() => myLearning(userId), [userId]);
  const groups = [["To do", list.filter((i) => ["assigned", "lapsed"].includes(i.state))], ["In progress", list.filter((i) => ["in-progress", "submitted"].includes(i.state))], ["Done", list.filter((i) => i.state === "done")]];
  const start = (i) => { const r = enrol(userId, i.courseId); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(`Started "${i.title}".`, "success"); };
  return (
    <div className="ds-stack" id="my-learning">
      {!list.length && <EmptyState title="Nothing assigned or started." text="Pick a course in the catalogue, or wait for HR to assign one." />}
      {groups.filter(([, items]) => items.length).map(([name, items]) => (
        <Card key={name} title={name} meta={String(items.length)}>
          <ul className="ox-list">{items.map((i) => (
            <li className="ox-row hd-learn" key={i.courseId} data-learn={i.courseId} data-state={i.overdue ? "overdue" : i.state}>
              <span className="ox-row__text"><strong>{i.title}</strong><small>{[i.mandatory && "Mandatory", i.dueOn && `due ${formatDay(i.dueOn, true)}`, i.completedOn && `finished ${formatDay(i.completedOn, true)}`, i.validUntil && `valid until ${formatDay(i.validUntil, true)}`, `${i.hours} ${i.hours === 1 ? "hour" : "hours"}`].filter(Boolean).join(", ")}</small></span>
              <span className="ox-row__actions">
                {statePill(i)}
                {i.link && i.state !== "done" && <a className="ds-btn ds-btn--sm" href={i.link} target="_blank" rel="noopener noreferrer" aria-label={`Open ${i.title}`}>Open</a>}
                {["assigned", "lapsed"].includes(i.state) && <button type="button" className="ds-btn ds-btn--sm" data-enrol={i.courseId} onClick={() => start(i)}>Start</button>}
                {i.state === "in-progress" && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" data-finish={i.courseId} onClick={() => setFinishing(i)}>Mark finished</button>}
              </span>
            </li>
          ))}</ul>
        </Card>
      ))}
      <TrainingRecord userId={userId} />
      {finishing && <FinishDialog item={finishing} onClose={() => setFinishing(null)} />}
    </div>
  );
}

function Team() {
  const { userId } = useSession();
  const rows = useData(() => teamTraining(userId), [userId]);
  const columns = [
    { key: "name", label: "Person", render: (r) => r.name },
    { key: "title", label: "Course", render: (r) => r.title },
    { key: "dueOn", label: "Due", sort: (r) => r.dueOn ?? "", render: (r) => (r.dueOn ? formatDay(r.dueOn, true) : "No date") },
    { key: "status", label: "Status", render: (r) => statePill(r) },
  ];
  return (
    <Card id="team-training" title="Mandatory training" meta={rows.length ? `${rows.filter((r) => r.overdue).length} overdue` : "Nothing assigned"}>
      <Table bare tableClass="table table--fit" columns={columns} rows={rows} rowKey={(r) => `${r.userId}-${r.courseId}`} empty="No mandatory training for your team." />
    </Card>
  );
}

const BLANK_COURSE = { title: "", category: "", kind: "self", hours: "", link: "", description: "", validMonths: "", certificate: false, active: true };
function CourseDialog({ course, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState(course ? { ...course, hours: String(course.hours), validMonths: course.validMonths ? String(course.validMonths) : "" } : BLANK_COURSE);
  const [error, setError] = useState(null);
  const set = (k) => (e) => { setV((s) => ({ ...s, [k]: e?.target ? e.target.value : e })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (e) => {
    e.preventDefault();
    const r = saveCourse(userId, v);
    if (!r.ok) { setError(r); document.getElementById(`course-${r.field}`)?.focus(); return; }
    bump(); toast("Course saved.", "success"); onClose();
  };
  const f = (k, label, extra = {}) => <Field id={`course-${k}`} label={label} error={err(k)} {...extra.field}><Input id={`course-${k}`} value={v[k]} onChange={set(k)} error={err(k)} {...extra.input} /></Field>;
  return (
    <Modal open onClose={onClose} id="course-modal" title={course ? "Change the course" : "New course"}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="course-form" className="ds-btn ds-btn--primary">Save</button></>}>
      <form id="course-form" className="ds-stack" noValidate onSubmit={save}>
        {error && !error.field && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <div className="ds-form-grid">
          {f("title", "Title", { field: { required: true, full: true }, input: { maxLength: 120 } })}
          <Field id="course-category" label="Category" required error={err("category")}><Select id="course-category" value={v.category} onChange={set("category")} options={COURSE_CATEGORIES} placeholder="Choose" error={err("category")} /></Field>
          <Field id="course-kind" label="Kind" error={err("kind")}><Select id="course-kind" value={v.kind} onChange={set("kind")} options={Object.entries(COURSE_KINDS)} /></Field>
          {f("hours", "Duration (hours)", { field: { required: true }, input: { type: "number", min: 0.5, step: 0.5, inputMode: "decimal" } })}
          {f("validMonths", "Valid for (months)", { field: { hint: "Empty: it never lapses" }, input: { type: "number", min: 1, inputMode: "numeric" } })}
          {f("link", "Link", { field: { full: true }, input: { type: "url", placeholder: "https://" } })}
          <Field id="course-description" label="Description" full error={err("description")}><TextArea id="course-description" rows={3} maxLength={1000} value={v.description} onChange={set("description")} error={err("description")} /></Field>
        </div>
        <Switch id="course-certificate" label="A certificate is required" checked={v.certificate} onChange={set("certificate")} />
        <Switch id="course-active" label="Active (in the catalogue)" checked={v.active} onChange={set("active")} />
      </form>
    </Modal>
  );
}

function AssignDialog({ course, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState({ target: "", dueOn: "", mandatory: true });
  const [error, setError] = useState(null);
  const people = useData(() => getAllUsers().filter((u) => u.status !== "inactive").map((u) => [`user:${u.id}`, u.name]).sort((a, b) => a[1].localeCompare(b[1])), []);
  const save = (e) => {
    e.preventDefault();
    const r = assignCourse(userId, { courseId: course.id, ...v });
    if (!r.ok) { setError(r); document.getElementById(`assign-${r.field}`)?.focus(); return; }
    bump(); toast("Assigned.", "success"); onClose();
  };
  const err = (k) => (error?.field === k ? error.error : null);
  return (
    <Modal open onClose={onClose} id="assign-modal" title={`Assign: ${course.title}`}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="assign-form" className="ds-btn ds-btn--primary">Assign</button></>}>
      <form id="assign-form" className="ds-stack" noValidate onSubmit={save}>
        {error && !["target", "dueOn"].includes(error.field) && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <Field id="assign-target" label="Who" required error={err("target")}><Select id="assign-target" value={v.target} onChange={(e) => { setV({ ...v, target: e.target.value }); setError(null); }} options={[...audienceChoices(), ...people]} placeholder="Choose" error={err("target")} /></Field>
        <Field id="assign-dueOn" label="Due date" required error={err("dueOn")}><Input id="assign-dueOn" type="date" min={todayLocal()} value={v.dueOn} onChange={(e) => { setV({ ...v, dueOn: e.target.value }); setError(null); }} error={err("dueOn")} /></Field>
        <Switch id="assign-mandatory" label="Mandatory" checked={v.mandatory} onChange={(on) => setV({ ...v, mandatory: on?.target ? on.target.checked : on })} />
      </form>
    </Modal>
  );
}

function DoneDialog({ onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const [v, setV] = useState({ userId: "", courseId: "", completedOn: todayLocal() });
  const [file, setFile] = useState(null), [error, setError] = useState(null);
  const d = useData(() => ({ people: getAllUsers().filter((u) => u.status !== "inactive" && u.id !== userId).map((u) => [u.id, u.name]).sort((a, b) => a[1].localeCompare(b[1])), courses: catalogue(userId).map((c) => [c.id, c.title]) }), [userId]);
  const set = (k) => (e) => { setV((s) => ({ ...s, [k]: e.target.value })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (e) => {
    e.preventDefault();
    const r = markDone(userId, v.userId, v.courseId, v.completedOn, file);
    if (!r.ok) { setError(r); return; }
    bump(); toast("Recorded as done.", "success"); onClose();
  };
  return (
    <Modal open onClose={onClose} id="done-modal" title="Record a finished course"
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="done-form" className="ds-btn ds-btn--primary">Mark done</button></>}>
      <form id="done-form" className="ds-stack" noValidate onSubmit={save}>
        {error && !["userId", "courseId", "completedOn", "file"].includes(error.field) && <p className="ds-note ds-note--danger" role="alert">{error.error}</p>}
        <Field id="done-userId" label="Person" required error={err("userId")}><Select id="done-userId" value={v.userId} onChange={set("userId")} options={d.people} placeholder="Choose" error={err("userId")} /></Field>
        <Field id="done-courseId" label="Course" required error={err("courseId")}><Select id="done-courseId" value={v.courseId} onChange={set("courseId")} options={d.courses} placeholder="Choose" error={err("courseId")} /></Field>
        <Field id="done-completedOn" label="Finished on" required error={err("completedOn")}><Input id="done-completedOn" type="date" max={todayLocal()} value={v.completedOn} onChange={set("completedOn")} error={err("completedOn")} /></Field>
        <FilePicker id="done-file" kind="training-certificate" label="Certificate" value={file} onChange={(x) => { setFile(x); setError(null); }} error={err("file")} />
      </form>
    </Modal>
  );
}

function Manage() {
  const { userId } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState(null), [assigning, setAssigning] = useState(null), [recording, setRecording] = useState(false);
  const d = useData(() => ({ courses: catalogue(userId), assignments: assignmentsFor(userId) ?? [], waiting: waitingConfirmation(userId) ?? [] }), [userId]);
  const run = (r, words) => { if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(words, "success"); };
  const cancel = async (a) => { if (await confirm({ message: `Take "${a.title}" off ${a.to}?`, confirmLabel: "Cancel assignment", cancelLabel: "Keep it", danger: true })) run(cancelAssignment(userId, a.id), "Assignment cancelled."); };
  return (
    <div className="ds-stack" id="manage-learning">
      {d.waiting.length > 0 && (
        <Card id="to-confirm" title="Waiting for confirmation" meta={String(d.waiting.length)}>
          <ul className="ox-list">{d.waiting.map((w) => (
            <li className="ox-row" key={w.id} data-confirm={w.id}>
              <span className="ox-row__text"><strong>{`${w.name}: ${w.title}`}</strong><small>{`Sent ${formatDay(w.submittedOn, true)}${w.certificateName ? `, ${w.certificateName}` : ""}`}</small></span>
              <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" aria-label={`Confirm ${w.title} for ${w.name}`} onClick={() => run(confirmCompletion(userId, w.id), "Confirmed.")}>Confirm</button>
            </li>
          ))}</ul>
        </Card>
      )}
      <Card id="course-list" title="Courses" meta={String(d.courses.length)} actions={<span className="ox-row__actions"><button type="button" className="ds-btn ds-btn--sm" id="record-done" onClick={() => setRecording(true)}>Record a finished course</button><button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="course-new" onClick={() => setEditing({})}>New course</button></span>}>
        {d.courses.length ? <ul className="ox-list">{d.courses.map((c) => (
          <li className="ox-row" key={c.id} data-manage={c.id}>
            <span className="ox-row__text"><strong>{c.title}</strong><small>{meta(c)}{!c.active && ", not active"}</small></span>
            <span className="ox-row__actions">
              <button type="button" className="ds-btn ds-btn--sm" aria-label={`Edit ${c.title}`} onClick={() => setEditing(c)}>Edit</button>
              {c.active && <button type="button" className="ds-btn ds-btn--sm" data-assign={c.id} aria-label={`Assign ${c.title}`} onClick={() => setAssigning(c)}>Assign</button>}
            </span>
          </li>
        ))}</ul> : <p className="ds-hint">Add a course, then assign it to a person, a department, an office or everyone.</p>}
      </Card>
      <Card id="assignments" title="Assignments" meta={String(d.assignments.length)}>
        {d.assignments.length ? <ul className="ox-list">{d.assignments.map((a) => (
          <li className="ox-row" key={a.id} data-assignment={a.id}>
            <span className="ox-row__text"><strong>{a.title}</strong><small>{`${a.to} (${a.people}), due ${formatDay(a.dueOn, true)}${a.mandatory ? ", mandatory" : ""}`}</small></span>
            <button type="button" className="ds-btn ds-btn--sm" aria-label={`Cancel the assignment of ${a.title} to ${a.to}`} onClick={() => cancel(a)}>Cancel</button>
          </li>
        ))}</ul> : <EmptyLine className="ds-hint">Nothing assigned yet.</EmptyLine>}
      </Card>
      {editing && <CourseDialog course={editing.id ? editing : null} onClose={() => setEditing(null)} />}
      {assigning && <AssignDialog course={assigning} onClose={() => setAssigning(null)} />}
      {recording && <DoneDialog onClose={() => setRecording(false)} />}
    </div>
  );
}

function Content() {
  const { userId } = useSession();
  const [tab, setTab] = useState(0);
  const manage = can("learning:manage");
  const hasTeam = useData(() => directReportsOf(userId).length > 0, [userId]);
  const tabs = [["Catalogue", Catalogue], ["My learning", Mine], ...(hasTeam || manage ? [["Team", Team]] : []), ...(manage ? [["Manage", Manage]] : [])];
  const Panel = tabs[tab]?.[1] ?? Catalogue;
  return (
    <>
      <PageHeader title="Learning" subtitle="Courses, what you've been asked to do, and your training record." />
      <div className="hd-tabs"><Tabs pill active={tab} onChange={setTab} tabs={tabs.map(([label]) => ({ label }))} /></div>
      <Panel />
    </>
  );
}

export default function Learning() {
  return <OwnPage page={LEARNING} title="Learning" allowed><Content /></OwnPage>;
}