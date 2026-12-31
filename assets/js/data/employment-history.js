// data/employment-history.js (CH1, 2026-12-09): a person's job changes, effective-dated (docs/core-hr.md).
//   "officeos:employment-history"  { version: 1, next, list: [change], backDays? }
//   change: { id "EH-n", userId, field, from, to, effective "YYYY-MM-DD", reason, status "pending" | "applied" | "cancelled",
//             recordedBy, recordedAt, appliedAt | null, history: [{ at, by, what, note }] }
//   backDays: how far back a change may be dated (HR's setting, users:edit), written only when HR changes it; 60 when unset.
// The fields (each one the user record already has; nothing is added to a user and no stored user is rewritten here):
//   designation (user.designation), department (user.department, a code), reportingManager (user.reportingManagerId),
//   office (user.location, the Work location), employmentType (user.employmentType).
// HR or an Admin (users:edit) records a change with its effective date and a reason. Dated today or earlier it applies at once
// through the store's own edit (data/store.js updateUser, as the recorder); dated later it waits ("pending") and applyDueChanges(today)
// applies it when the app loads on or after its day: in date order, each once, through updateUser as the person who recorded it. A
// person who left, a new manager who is no longer active, or a recorder who can no longer edit people: the change stays pending with one
// note saying why (HR may cancel it and record another). A pending change can be cancelled before its day. A change may be dated at most
// backDays back and never before the joining date, nor before a later change to the same field that already took effect; one change per
// field waits at a time. `from` is the value the change replaced (set again when it applies). Reads never write.
// employmentOn(userId, date) works out the five values on a date from the current ones and the applied changes, walked back (no clock).
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers, getAllDepartments, updateUser, joiningDate } from "./store.js";
import { DESIGNATIONS } from "./users.js";
import { getOffices } from "./offices-store.js";
import { hasPermission } from "../config/roles.js";
import { managerOf } from "./reporting.js";
import { isValidDate, addDays } from "./holidays.js";
import { logEvent } from "./audit-trail.js";

const KEY = "employment-history";
export const BACK_DAYS = 60, BACK_DAYS_MAX = 365, REASON_MIN = 3, REASON_MAX = 200;
// field -> the user record's key and the words
export const JOB_FIELDS = {
  designation: { key: "designation", label: "Designation" },
  department: { key: "department", label: "Department" },
  reportingManager: { key: "reportingManagerId", label: "Reporting manager" },
  office: { key: "location", label: "Work location" },
  employmentType: { key: "employmentType", label: "Employment type" },
};
// OX1: written as history rows too, but never part of employmentOn() (the five above) nor of the effective-dated form: the employee form
// changes these (recordFormEdit), and an exit writes "status" (recordLeaving).
export const EXTRA_JOB_FIELDS = {
  probationEnd: { key: "probationEnd", label: "Probation ends", date: true },
  confirmationDate: { key: "confirmationDate", label: "Confirmation date", date: true },
  contractEnd: { key: "contractEnd", label: "Contract ends", date: true },
  workPhone: { key: "workPhone", label: "Work phone" },
};
const ROW_FIELDS = { ...JOB_FIELDS, ...EXTRA_JOB_FIELDS, status: { key: "status", label: "Status" } };
export const jobFieldLabel = (field) => ROW_FIELDS[field]?.label ?? field;
export const extrasNow = (user) => Object.fromEntries(Object.keys(EXTRA_JOB_FIELDS).map((f) => [f, user?.[f] ?? ""]));
export const EMPLOYMENT_TYPES = ["Full-time", "Contract", "Intern"];   // the employee form's list
export const JOB_STATUS = { pending: "Takes effect later", applied: "Applied", cancelled: "Cancelled" };
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const iso = () => new Date().toISOString();
const pad = (n) => String(n).padStart(2, "0");
export const todayLocal = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const box = () => {
  const b = load(KEY);
  return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] };
};
const note = (row, by, what, text = "") => row.history.push({ at: iso(), by, what, note: text });
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const dayWords = (d) => (isValidDate(d) ? `${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : String(d ?? ""));

// ---------- reading ----------
export const backDays = () => { const n = box().backDays; return Number.isInteger(n) && n >= 0 && n <= BACK_DAYS_MAX ? n : BACK_DAYS; };
export const allJobChanges = () => copy(box().list);
export const getJobChange = (id) => { const c = box().list.find((x) => x.id === id); return c ? copy(c) : null; };
const byDate = (a, b) => a.effective.localeCompare(b.effective) || a.id.localeCompare(b.id, "en", { numeric: true });
// A field's value on a user record (the manager by id).
export const currentValue = (user, field) => (user ? user[ROW_FIELDS[field].key] ?? "" : "");
// A value in words: a department's name, a manager's name; the rest as stored.
export function valueWords(field, value) {
  if (value === "" || value == null) return "None";
  if (field === "department") return getAllDepartments().find((d) => d.code === value)?.name ?? String(value);
  if (EXTRA_JOB_FIELDS[field]?.date) return dayWords(String(value));   // OX1
  if (field === "status") return value === "inactive" ? "Left" : "Active";
  if (field === "reportingManager") return getUser(value)?.name ?? String(value);
  return String(value);
}
export const changeWords = (c) => `${ROW_FIELDS[c.field]?.label ?? c.field}: ${valueWords(c.field, c.from)} to ${valueWords(c.field, c.to)}`;

// Who may see a person's job history (employment:history): the person, their manager, HR and the Admin (users:view).
export function mayViewJobHistory(viewerId, userId) {
  const v = active(viewerId), u = getUser(userId);
  if (!v || !u || !hasPermission(v, "employment:history")) return false;
  return v.id === u.id || hasPermission(v, "users:view") || managerOf(u.id) === v.id;
}
export const mayRecordJobChange = (actorId) => { const a = active(actorId); return Boolean(a) && hasPermission(a, "users:edit"); };
// The person's changes, newest effective date first (pending ones too); null when the viewer may not see them.
export function jobHistoryFor(viewerId, userId) {
  if (!mayViewJobHistory(viewerId, userId)) return null;
  return copy(box().list.filter((c) => c.userId === userId).sort(byDate).reverse());
}

// ---------- the five values on a date (pure: no clock, no storage) ----------
// current: { designation, department, reportingManager, office, employmentType } as they are now; changes: the person's changes
// (any status: only the applied ones count). Walked back from now: every applied change effective after `date` is undone (its `from`).
export function employmentAt(current, changes, date) {
  const out = { ...current };
  const applied = (changes ?? []).filter((c) => c.status === "applied" && JOB_FIELDS[c.field])
    .sort((a, b) => b.effective.localeCompare(a.effective) || String(b.appliedAt ?? "").localeCompare(String(a.appliedAt ?? "")) || b.id.localeCompare(a.id, "en", { numeric: true }));
  for (const c of applied) if (c.effective > date) out[c.field] = c.from;
  return out;
}
export const employmentNow = (user) => Object.fromEntries(Object.keys(JOB_FIELDS).map((f) => [f, currentValue(user, f)]));
// The person's designation, department, manager (id), office and employment type on a date ("YYYY-MM-DD"); null for nobody.
export function employmentOn(userId, date) {
  const user = getUser(userId);
  if (!user || !isValidDate(date)) return null;
  return employmentAt(employmentNow(user), box().list.filter((c) => c.userId === userId), date);
}

// ---------- the choices and their checks ----------
export function jobChoices(field, actorId = null) {
  const actor = actorId ? getUser(actorId) : null;
  if (field === "designation") return DESIGNATIONS.filter((d) => d.defaultRole !== "admin" || actor?.role === "admin").map((d) => [d.title, d.title]);
  if (field === "department") return getAllDepartments().map((d) => [d.code, d.name]);
  if (field === "reportingManager") return getAllUsers().filter((u) => u.status !== "inactive").sort((a, b) => a.name.localeCompare(b.name)).map((u) => [u.id, `${u.name} (${u.id})`]);
  if (field === "office") return [...getOffices().map((o) => [o.name, o.name]), ["Remote", "Remote"]];
  if (field === "employmentType") return EMPLOYMENT_TYPES.map((t) => [t, t]);
  return [];
}
function valueProblem(field, to, user, actorId) {
  if (field === "reportingManager") {
    const m = getUser(to);
    if (!m) return "Choose the new reporting manager.";
    if (m.id === user.id) return "Someone can't be their own reporting manager.";
    if (m.status === "inactive") return `${m.name} is no longer active, so can't be a reporting manager.`;
    return null;
  }
  if (!jobChoices(field, actorId).some(([v]) => v === to)) return `Choose a ${JOB_FIELDS[field].label.toLowerCase()} from the list.`;
  return null;
}

// What stops recording this change, or null. fields: { field, to, effective, reason }.
export function jobChangeProblem(actorId, userId, fields = {}, today = todayLocal()) {
  if (!mayRecordJobChange(actorId)) return fail("You can't record job changes.");
  const user = getUser(userId);
  if (!user) return fail("That person wasn't found.");
  if (user.status === "inactive") return fail(`${user.name} has left, so their job can't change.`);
  const field = fields.field;
  if (!JOB_FIELDS[field]) return fail("Choose what changes.", "field");
  const to = field === "reportingManager" ? clean(fields.to) || null : clean(fields.to);
  const v = valueProblem(field, to, user, actorId);
  if (v) return fail(v, "to");
  const effective = String(fields.effective ?? "");
  if (!isValidDate(effective)) return fail("Enter the date it takes effect.", "effective");
  const joined = joiningDate(user.dateOfJoining);
  if (joined && effective < joined) return fail(`It can't take effect before ${user.name} joined (${dayWords(joined)}).`, "effective");
  const earliest = addDays(today, -backDays());
  if (effective < earliest) return fail(`A change can be dated at most ${backDays()} days back (${dayWords(earliest)}).`, "effective");
  const reason = clean(fields.reason);
  if (reason.length < REASON_MIN) return fail(`Give a reason (${REASON_MIN} characters or more).`, "reason");
  if (reason.length > REASON_MAX) return fail(`Keep the reason to ${REASON_MAX} characters.`, "reason");
  const mine = box().list.filter((c) => c.userId === userId && c.field === field);
  if (mine.some((c) => c.status === "pending")) return fail(`A change to ${JOB_FIELDS[field].label.toLowerCase()} is already waiting. Cancel it first.`, "field");
  const later = mine.filter((c) => c.status === "applied" && c.effective > effective).sort(byDate).at(-1);
  if (later) return fail(`A later change to ${JOB_FIELDS[field].label.toLowerCase()} already took effect on ${dayWords(later.effective)}.`, "effective");
  if (effective <= today && String(currentValue(user, field) ?? "") === String(to ?? "")) return fail(`That is already their ${JOB_FIELDS[field].label.toLowerCase()}.`, "to");
  return null;
}

// Puts one change on the user record through the store's own edit, as `actorId`. -> { ok } or { ok: false, error }
function applyToUser(actorId, change) {
  const key = JOB_FIELDS[change.field].key;
  return updateUser(actorId, change.userId, { [key]: change.to });
}

// ---------- writes ----------
// HR or an Admin records a change. -> { ok, record } (record.status "applied" when dated today or earlier, else "pending")
export function recordJobChange(actorId, userId, fields = {}, today = todayLocal()) {
  const problem = jobChangeProblem(actorId, userId, fields, today);
  if (problem) return problem;
  const field = fields.field;
  const to = field === "reportingManager" ? clean(fields.to) || null : clean(fields.to);
  const user = getUser(userId);
  const b = box();
  const row = { id: `EH-${b.next}`, userId, field, from: currentValue(user, field), to, effective: fields.effective, reason: clean(fields.reason), status: "pending",
    recordedBy: actorId, recordedAt: iso(), appliedAt: null, history: [] };
  note(row, actorId, "recorded", row.reason);
  if (row.effective <= today) {
    const r = applyToUser(actorId, row);
    if (!r.ok) return fail(r.error ?? "The change couldn't be applied.");
    row.status = "applied";
    row.appliedAt = iso();
    note(row, actorId, "applied");
  }
  const fresh = box();   // updateUser wrote the user store only; this box is unchanged since it was read
  fresh.list.push(row);
  fresh.next = b.next + 1;
  if (!save(KEY, fresh)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId, kind: row.status === "applied" ? "job-change-applied" : "job-change-recorded", detail: `${row.id}: ${changeWords(row)}, from ${dayText(row.effective)}${row.status === "pending" ? " (waiting for its day)" : ""}. ${row.reason}` });
  return { ok: true, record: copy(row) };
}

export const mayCancelJobChange = (actorId, c, today = todayLocal()) => mayRecordJobChange(actorId) && Boolean(c) && c.status === "pending" && c.effective > today;
export function cancelJobChange(actorId, id, reasonText = "", today = todayLocal()) {
  const b = box();
  const row = b.list.find((c) => c.id === id);
  if (!row) return fail("That change wasn't found.");
  if (!mayRecordJobChange(actorId)) return fail("You can't cancel job changes.");
  if (row.status !== "pending") return fail(row.status === "applied" ? "It has already taken effect." : "It was already cancelled.");
  if (row.effective <= today) return fail("It takes effect today, so it can't be cancelled now.");
  row.status = "cancelled";
  note(row, actorId, "cancelled", clean(reasonText));
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: row.userId, kind: "job-change-cancelled", detail: `${row.id}: ${changeWords(row)}, from ${dayText(row.effective)}` });
  return { ok: true, record: copy(row) };
}

// Why a due change can't be applied now, or null.
function dueProblem(row) {
  const user = getUser(row.userId);
  if (!user) return "the person is no longer on record";
  if (user.status === "inactive") return `${user.name} has left`;
  if (row.field === "reportingManager") {
    const m = getUser(row.to);
    if (!m || m.status === "inactive") return `${m?.name ?? row.to} is no longer active, so can't be the reporting manager`;
  }
  if (!mayRecordJobChange(row.recordedBy)) return `${getUser(row.recordedBy)?.name ?? row.recordedBy}, who recorded it, can no longer edit people`;
  return null;
}
// Applies every pending change whose day has come (effective <= today), in date order, each once. Called when the app loads; a read never
// does it. A change that can't be applied keeps waiting with one note (never a second for the same reason). -> { applied, refused }
export function applyDueChanges(today = todayLocal()) {
  const due = box().list.filter((c) => c.status === "pending" && c.effective <= today).sort(byDate);
  let applied = 0, refused = 0;
  for (const d of due) {
    const b = box();
    const row = b.list.find((c) => c.id === d.id);
    if (!row || row.status !== "pending") continue;
    let why = dueProblem(row);
    const user = getUser(row.userId);
    const before = currentValue(user, row.field);
    if (!why) {
      const r = applyToUser(row.recordedBy, row);
      if (!r.ok) why = r.error ?? "the store refused it";
    }
    const fresh = box();
    const target = fresh.list.find((c) => c.id === row.id);
    if (why) {
      const text = `Couldn't take effect: ${why}.`;
      const last = target.history.at(-1);
      if (last?.what === "refused" && last.note === text) continue;
      note(target, null, "refused", text);
      refused += 1;
      if (save(KEY, fresh)) logEvent({ actorId: null, userId: target.userId, kind: "job-change-refused", detail: `${target.id}: ${changeWords(target)}. ${text}` });
      continue;
    }
    Object.assign(target, { status: "applied", appliedAt: iso(), from: before });
    note(target, null, "applied", `Took effect on ${dayWords(target.effective)}.`);
    if (!save(KEY, fresh)) continue;
    applied += 1;
    logEvent({ actorId: target.recordedBy, userId: target.userId, kind: "job-change-applied", detail: `${target.id}: ${changeWords(target)}, from ${dayText(target.effective)} (on its day)` });
  }
  return { applied, refused };
}

// FX1: the employee form edits these five fields straight on the user record (it never goes through recordJobChange), so on its own
// the history would miss them and employmentOn() would be wrong for a person whose designation was changed on the form. After the
// form's own save succeeds, recordFormEdit writes ONE applied entry per field that really changed: dated today, reason "Edited on
// the employee form", recordedBy the editor. It writes this history only (no pending entry, no audit event of its own: the form's save
// and its audit stay exactly as they were), and a field that did not change writes nothing. `before` is employmentNow(user) taken
// just before the save; `only` (optional) names the fields the editor really touched on the form (the form shows a default for an empty
// Work location and Employment type, and saving that default is not an edit). A person created on the form has nothing "before", so
// nothing is recorded. -> { ok, recorded: [id] }
export const FORM_EDIT_REASON = "Edited on the employee form";
export function recordFormEdit(actorId, userId, before, only = null, today = todayLocal()) {
  const user = getUser(userId);
  if (!user || !before) return { ok: true, recorded: [] };
  const b = box();
  const stamp = iso();
  const rows = [];
  let next = b.next;
  for (const field of [...Object.keys(JOB_FIELDS), ...Object.keys(EXTRA_JOB_FIELDS).filter((f) => f in before)]) {   // OX1: the extras when the caller read them
    if (only && !only.includes(field)) continue;
    const from = before[field] ?? "";
    const to = field === "reportingManager" ? clean(currentValue(user, field)) || null : currentValue(user, field);
    if (String(from ?? "") === String(to ?? "")) continue;
    const row = { id: `EH-${next}`, userId, field, from, to, effective: today, reason: FORM_EDIT_REASON, status: "applied",
      recordedBy: actorId, recordedAt: stamp, appliedAt: stamp, history: [] };
    note(row, actorId, "recorded", FORM_EDIT_REASON);
    note(row, actorId, "applied");
    rows.push(row);
    next += 1;
  }
  if (!rows.length) return { ok: true, recorded: [] };
  const fresh = box();
  fresh.list.push(...rows);
  fresh.next = next;
  if (!save(KEY, fresh)) return fail(SAVE_FAILED);
  return { ok: true, recorded: rows.map((r) => r.id) };
}

// OX1: an exit's own row: the person's status from active to left, on their last working day (data/exits.js, right after deactivateUser).
export function recordLeaving(actorId, userId, lastDay, reason) {
  const b = box(), stamp = iso();
  const row = { id: `EH-${b.next}`, userId, field: "status", from: "active", to: "inactive", effective: lastDay, reason, status: "applied", recordedBy: actorId, recordedAt: stamp, appliedAt: stamp, history: [] };
  note(row, actorId, "recorded", reason);
  note(row, actorId, "applied");
  b.list.push(row);
  b.next += 1;
  return save(KEY, b) ? { ok: true, record: copy(row) } : fail(SAVE_FAILED);
}

// HR's back-dating limit (users:edit): 0 to 365 days.
export function setBackDays(actorId, days) {
  if (!mayRecordJobChange(actorId)) return fail("You can't change this setting.");
  const n = Number(days);
  if (!Number.isInteger(n) || n < 0 || n > BACK_DAYS_MAX) return fail(`Enter a whole number of days from 0 to ${BACK_DAYS_MAX}.`, "backDays");
  const b = box();
  if (b.backDays === n || (b.backDays === undefined && n === BACK_DAYS)) return { ok: true, backDays: n };
  b.backDays = n;
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "job-rules-changed", detail: `Job changes may be dated up to ${n} days back.` });
  return { ok: true, backDays: n };
}