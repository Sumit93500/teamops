// data/checklists.js (OX1, 2026-12-12): the checklist machine onboarding (data/onboarding.js) and exit (data/exits.js) share: the templates
// HR manages and the rules of a plan's tasks (docs/onboarding-exit-documents.md).
//   "officeos:onboarding-templates"  { version: 1, next, list: [template] }: templates of both kinds. Until HR first saves a change the
//                                    defaults below are read from here, unsaved (a read never writes).
//   template { id "OT-n", kind "onboarding" | "exit", name, appliesTo { department | null, employmentType | null }, tasks [taskDef], active, setBy, setAt }
//   taskDef  { title, ownerRole hr | it | finance | manager | employee, dueOffsetDays (from the joining date, or the last working day), required,
//              kind task | document | asset | interview | settlement }   (finance, interview and settlement: exit only)
//   A plan's task { id "T1", title, ownerRole, offset, due, required, kind, state open | done | skipped, by, at, note }
// Who owns a task is worked out when read: employee the person; manager their reporting manager now (HR when they have none); hr, it and finance
// whoever holds that team's permission, the Admins only when nobody else does. Nobody clears their own HR, IT or Finance task.
// Who may act: an owner marks their own task done; whoever runs the plans (onboarding:manage, exit:manage; never on their own plan) may mark
// any task done, skip an OPTIONAL one with a reason, and open one again. A required task is never skipped.
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers, getAllDepartments } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { managerOf } from "./reporting.js";
import { addDays } from "./holidays.js";
import { logEvent } from "./audit-trail.js";

const KEY = "onboarding-templates";
export const CHECKLIST_KINDS = { onboarding: "Onboarding", exit: "Exit" };
export const OWNER_WORDS = { hr: "HR", it: "IT", finance: "Finance", manager: "Manager", employee: "Employee" };
export const TASK_KINDS = { task: "Task", document: "Document", asset: "Asset", interview: "Exit interview", settlement: "Final settlement" };
export const ownersFor = (kind) => Object.keys(OWNER_WORDS).filter((k) => kind === "exit" || k !== "finance");
export const taskKindsFor = (kind) => Object.keys(TASK_KINDS).filter((k) => kind === "exit" || !["interview", "settlement"].includes(k));
export const EMPLOYMENT_TYPES = ["Full-time", "Contract", "Intern"];
export const MANAGE = { onboarding: "onboarding:manage", exit: "exit:manage" };
export const TASKS_MAX = 40, OFFSET_MIN = -90, OFFSET_MAX = 180, NOTE_MIN = 3, NOTE_MAX = 300;
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
export const activeUser = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
export const mayManage = (actorId, kind) => { const a = activeUser(actorId); return Boolean(a) && hasPermission(a, MANAGE[kind]); };

// ---------- the defaults ----------
const t = (title, ownerRole, dueOffsetDays, required = true, kind = "task") => ({ title, ownerRole, dueOffsetDays, required, kind });
export const DEFAULT_CHECKLISTS = [
  { kind: "onboarding", name: "General joiner", appliesTo: { department: null, employmentType: null }, tasks: [
    t("Send the welcome note and first-day details", "hr", -3), t("Prepare the laptop and accounts", "it", -2, true, "asset"), t("Meet the team and agree the first week's goals", "manager", 1),
    t("Upload ID proof and certificates", "employee", 2, true, "document"), t("Read the handbook and company policies", "employee", 5, true, "document"),
    t("Check the joiner's documents are complete", "hr", 5), t("First-month check-in", "manager", 30, false)] },
  { kind: "onboarding", name: "Intern joiner", appliesTo: { department: null, employmentType: "Intern" }, tasks: [
    t("Send the welcome note and first-day details", "hr", -3), t("Prepare a laptop on loan", "it", -1, true, "asset"), t("Name a mentor and agree the project", "manager", 1),
    t("Upload ID proof and college letter", "employee", 2, true, "document"), t("Read the handbook and company policies", "employee", 5, false, "document")] },
  { kind: "exit", name: "General exit", appliesTo: { department: null, employmentType: null }, tasks: [
    t("Hand over work and write handover notes", "employee", -5), t("Manager clearance: handover accepted", "manager", -2), t("Exit interview", "hr", -2, false, "interview"),
    t("Return the laptop and other assets", "it", 0, true, "asset"), t("IT clearance: files moved, licences noted", "it", 0), t("Finance clearance: advances and claims checked", "finance", 0),
    t("HR clearance: documents and leave checked", "hr", 0), t("Final settlement record", "hr", 0, true, "settlement")] },
];
const defaults = () => ({ version: 1, next: DEFAULT_CHECKLISTS.length + 1, list: DEFAULT_CHECKLISTS.map((x, i) => ({ id: `OT-${i + 1}`, ...copy(x), active: true, setBy: null, setAt: null })) });
const stored = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : null; };
const box = () => stored() ?? defaults();

// ---------- templates ----------
export const checklistTemplates = (kind, { activeOnly = false } = {}) => copy(box().list.filter((x) => x.kind === kind && (!activeOnly || x.active)));
export const getChecklist = (id) => { const x = box().list.find((y) => y.id === id); return x ? copy(x) : null; };
export function checklistProblem(f = {}) {
  if (!CHECKLIST_KINDS[f.kind]) return fail("Choose onboarding or exit.", "kind");
  const name = clean(f.name);
  if (name.length < 3 || name.length > 80) return fail("Name it (3 to 80 characters).", "name");
  if (/[<>]/.test(name)) return fail("The name can't contain < or >.", "name");
  const dept = f.appliesTo?.department || null, type = f.appliesTo?.employmentType || null;
  if (dept && !getAllDepartments().some((d) => d.code === dept)) return fail("Choose a department from the list.", "department");
  if (type && !EMPLOYMENT_TYPES.includes(type)) return fail("Choose an employment type from the list.", "employmentType");
  const tasks = Array.isArray(f.tasks) ? f.tasks : [];
  if (!tasks.length) return fail("Add at least one task.", "tasks");
  if (tasks.length > TASKS_MAX) return fail(`Keep it to ${TASKS_MAX} tasks.`, "tasks");
  for (const [i, x] of tasks.entries()) {
    const at = `Task ${i + 1}: `, title = clean(x.title), n = Number(x.dueOffsetDays);
    if (title.length < 3 || title.length > 120 || /[<>]/.test(title)) return fail(`${at}write what to do (3 to 120 characters, no < or >).`, `task-${i}`);
    if (!ownersFor(f.kind).includes(x.ownerRole)) return fail(`${at}choose who does it.`, `task-${i}`);
    if (!taskKindsFor(f.kind).includes(x.kind ?? "task")) return fail(`${at}choose the kind of task.`, `task-${i}`);
    if (x.dueOffsetDays === "" || !Number.isInteger(n) || n < OFFSET_MIN || n > OFFSET_MAX) return fail(`${at}days are a whole number from ${OFFSET_MIN} to ${OFFSET_MAX}.`, `task-${i}`);
  }
  if (!tasks.some((x) => x.required)) return fail("At least one task must be required: the plan is complete when the required ones are done.", "tasks");
  return null;
}
// Adds (no id) or changes a template. A plan already started keeps its own tasks.
export function saveChecklist(actorId, f = {}) {
  if (!mayManage(actorId, CHECKLIST_KINDS[f.kind] ? f.kind : "onboarding")) return fail("You can't change these templates.");
  const problem = checklistProblem(f);
  if (problem) return problem;
  const b = box();
  const values = { kind: f.kind, name: clean(f.name), appliesTo: { department: f.appliesTo?.department || null, employmentType: f.appliesTo?.employmentType || null },
    tasks: f.tasks.map((x) => ({ title: clean(x.title), ownerRole: x.ownerRole, dueOffsetDays: Number(x.dueOffsetDays), required: Boolean(x.required), kind: x.kind ?? "task" })), setBy: actorId, setAt: new Date().toISOString() };
  let row;
  if (f.id) {
    row = b.list.find((x) => x.id === f.id && x.kind === f.kind);
    if (!row) return fail("That template wasn't found.");
    Object.assign(row, values);
  } else { row = { id: `OT-${b.next}`, ...values, active: true }; b.list.push(row); b.next += 1; }
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "checklist-template-set", detail: `${row.id} ${row.name} (${CHECKLIST_KINDS[row.kind]}) ${f.id ? "changed" : "added"}, ${row.tasks.length} tasks.` });
  return { ok: true, record: copy(row) };
}
export function setChecklistActive(actorId, id, on) {
  const b = box(), row = b.list.find((x) => x.id === id);
  if (!row) return fail("That template wasn't found.");
  if (!mayManage(actorId, row.kind)) return fail("You can't change these templates.");
  Object.assign(row, { active: Boolean(on), setBy: actorId, setAt: new Date().toISOString() });
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "checklist-template-set", detail: `${row.id} ${row.name} turned ${row.active ? "on" : "off"}.` });
  return { ok: true, record: copy(row) };
}
// The template that fits a person best: their department and type, then either, then one for anybody; null when none is on.
export function suggestChecklist(kind, userId) {
  const u = getUser(userId);
  const fits = checklistTemplates(kind, { activeOnly: true }).filter((x) => (!x.appliesTo.department || x.appliesTo.department === u?.department) && (!x.appliesTo.employmentType || x.appliesTo.employmentType === u?.employmentType));
  const score = (x) => (x.appliesTo.department ? 2 : 0) + (x.appliesTo.employmentType ? 1 : 0);
  return fits.sort((a, b) => score(b) - score(a))[0] ?? null;
}

// ---------- a plan's tasks (pure: the caller stores the plan) ----------
export const tasksFrom = (template, baseDate) => template.tasks.map((x, i) => ({ id: `T${i + 1}`, title: x.title, ownerRole: x.ownerRole, offset: x.dueOffsetDays, due: addDays(baseDate, x.dueOffsetDays),
  required: x.required, kind: x.kind, state: "open", by: null, at: null, note: "" }));
const TEAM = { it: () => "it:requests-handle", finance: () => "advances:manage", hr: (kind) => MANAGE[kind] };
function teamIds(role, kind, notId) {
  const all = getAllUsers().filter((u) => u.status !== "inactive" && u.id !== notId && hasPermission(u, TEAM[role](kind)));
  const own = all.filter((u) => u.role !== "admin");
  return (own.length ? own : all).map((u) => u.id);
}
// the ids of the people who own this task now; kind: "onboarding" | "exit"
export function ownersOf(kind, plan, task) {
  if (task.ownerRole === "employee") return [plan.userId];
  if (task.ownerRole === "manager") { const m = managerOf(plan.userId); return m ? [m] : teamIds("hr", kind, plan.userId); }
  return teamIds(task.ownerRole, kind, plan.userId);
}
export const runsPlan = (viewerId, kind, plan) => mayManage(viewerId, kind) && viewerId !== plan.userId;
// the tasks of a plan this viewer may see: all for whoever runs the plans, else only the ones they own (never anybody else's)
export function visibleTasks(viewerId, kind, plan) {
  if (!activeUser(viewerId)) return [];
  return copy(runsPlan(viewerId, kind, plan) ? plan.tasks : plan.tasks.filter((x) => ownersOf(kind, plan, x).includes(viewerId)));
}
export const requiredOpen = (plan) => plan.tasks.filter((x) => x.required && x.state !== "done");
export const progressOf = (plan) => { const total = plan.tasks.length, settled = plan.tasks.filter((x) => x.state !== "open").length; return { total, settled, percent: total ? Math.round((settled / total) * 100) : 0 }; };
export const overdueIn = (plan, today) => plan.tasks.filter((x) => x.state === "open" && x.due < today).length;
// Changes one task on the plan given. what: "done" | "skipped" | "open". -> { ok, task } | a refusal (the plan is untouched)
export function changeTask(actorId, kind, plan, taskId, what, noteText = "") {
  const task = plan.tasks.find((x) => x.id === taskId), runs = runsPlan(actorId, kind, plan);
  if (!task || !(runs || (activeUser(actorId) && ownersOf(kind, plan, task).includes(actorId)))) return fail("That task isn't yours.");
  const text = clean(noteText);
  if (text.length > NOTE_MAX || /[<>]/.test(text)) return fail(`Keep the note to ${NOTE_MAX} characters, without < or >.`, "note");
  if (what === "open") {
    if (!runs) return fail("Only HR or an Admin can open a task again.");
    if (task.state === "open") return fail("That task is already open.");
  } else {
    if (task.state !== "open") return fail("That task is already settled.");
    if (what === "skipped") {
      if (!runs) return fail("Only HR or an Admin can skip a task.");
      if (task.required) return fail("A required task can't be skipped: it has to be done.");
      if (text.length < NOTE_MIN) return fail(`Say why it is skipped (${NOTE_MIN} characters or more).`, "note");
    } else if (what !== "done") return fail("Choose done or skip.");
  }
  Object.assign(task, what === "open" ? { state: "open", by: null, at: null, note: "" } : { state: what, by: actorId, at: new Date().toISOString(), note: text });
  return { ok: true, task };
}