// data/learning.js (HD1, 2026-12-12): light learning (docs/helpdesk-learning.md): courses, assignments and each person's training record.
//   "officeos:courses"             { version: 1, next, list: [{ id "CO-n", title, category, description, hours, kind self | classroom | external, link,
//                                    certificate, validMonths | null, active }] }
//   "officeos:course-assignments"  { version: 1, next, list: [{ id "CA-n", courseId, target "user:<id>" | audience, dueOn, mandatory, by, at, cancelled }] }
//   "officeos:training-records"    { version: 1, next, list: [{ id "TR-n", userId, courseId, status in-progress | submitted | done, startedOn, submittedOn,
//                                    completedOn, validUntil, certificate file | null, confirmedBy }] }
// An assignment to everyone, a department or an office follows who is in it when read. Lapsed and overdue are worked out when read.
// learning:manage (HR, the Admin) writes courses and assignments and confirms; nobody confirms their own. A manager reads their direct
// reports' mandatory training. A certificate is seen by its owner and learning:manage only.
//   reads  catalogue(viewerId)  myLearning(userId)  assignmentsFor(viewerId)  waitingConfirmation(viewerId)  teamTraining(viewerId)
//          trainingRecords(viewerId, userId)  certificateFile(viewerId, recordId)  expiringTraining(ids, today)  assignmentRows(scope)
//   writes saveCourse  assignCourse  cancelAssignment  enrol  submitCompletion  confirmCompletion  markDone
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { directReportsOf } from "./reporting.js";
import { isValidDate, dayNumber, isoFromDayNumber } from "./holidays.js";
import { todayLocal } from "./approvers.js";
import { inAudience, audienceProblem, audienceWords } from "./audience.js";
import { toStored, fileMeta, FULL } from "./stored-file.js";
import { logEvent } from "./audit-trail.js";

const CKEY = "courses", AKEY = "course-assignments", RKEY = "training-records";
export const COURSE_KINDS = { self: "Self-study link", classroom: "Classroom", external: "External" };
export const COURSE_CATEGORIES = ["Compliance", "Safety", "Security", "Skills", "Product", "Other"];
export const RENEWAL_DAYS = 30, HOURS_MAX = 500, VALID_MAX = 60;
export const LEARNING_STATE = { assigned: "To do", "in-progress": "In progress", submitted: "Waiting for HR", done: "Done", lapsed: "Lapsed" };

/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const line = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const store = (key) => () => { const b = load(key); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const cBox = store(CKEY), aBox = store(AKEY), rBox = store(RKEY);
export const mayManageLearning = (id) => { const u = active(id); return Boolean(u) && hasPermission(u, "learning:manage"); };
const nameOf = (id) => getUser(id)?.name ?? id;
const courseById = (id) => cBox().list.find((c) => c.id === id) ?? null;

// ---------- courses ----------
export const catalogue = (viewerId) => copy(cBox().list.filter((c) => c.active || mayManageLearning(viewerId)).sort((a, b) => a.title.localeCompare(b.title)));
export function saveCourse(actorId, f = {}) {
  if (!mayManageLearning(actorId)) return fail("You can't change the courses.");
  const title = line(f.title), description = String(f.description ?? "").trim(), link = line(f.link), hours = Number(f.hours), valid = String(f.validMonths ?? "").trim();
  if (title.length < 3 || title.length > 120 || /[<>]/.test(title)) return fail("Give it a title (3 to 120 characters, no < or >).", "title");
  if (!COURSE_CATEGORIES.includes(f.category)) return fail("Choose a category.", "category");
  if (description.length > 1000 || /<[a-z!/]/i.test(description)) return fail("Keep the description to 1,000 characters of plain text.", "description");
  if (!Object.hasOwn(COURSE_KINDS, f.kind)) return fail("Choose the kind of course.", "kind");
  if (!(hours > 0 && hours <= HOURS_MAX)) return fail(`Enter the hours (up to ${HOURS_MAX}).`, "hours");
  if (link && !/^https?:\/\/[^\s<>"]+$/i.test(link)) return fail("The link must start with http:// or https://.", "link");
  if (valid && !(Number.isInteger(Number(valid)) && Number(valid) >= 1 && Number(valid) <= VALID_MAX)) return fail(`Valid for is a whole number of months, 1 to ${VALID_MAX}, or empty.`, "validMonths");
  const b = cBox(), values = { title, category: f.category, description, hours, kind: f.kind, link, certificate: Boolean(f.certificate), validMonths: valid ? Number(valid) : null, active: f.active === undefined ? true : Boolean(f.active) };
  let c;
  if (f.id) {
    c = b.list.find((x) => x.id === f.id);
    if (!c) return fail("That course wasn't found.");
    Object.assign(c, values);
  } else {
    c = { id: `CO-${b.next}`, ...values };
    b.list.push(c);
    b.next += 1;
  }
  if (!save(CKEY, b)) return fail(FULL);
  logEvent({ actorId, userId: null, kind: "course-saved", detail: `${c.id}${c.active ? "" : " (not active)"}` });
  return { ok: true, id: c.id };
}

// ---------- assignments ----------
const personTarget = (t) => (String(t ?? "").startsWith("user:") ? t.slice(5) : null);
const covers = (a, user) => (personTarget(a.target) ? user.status !== "inactive" && user.id === personTarget(a.target) : inAudience(user, a.target));
export const targetWords = (target) => (personTarget(target) ? nameOf(personTarget(target)) : audienceWords(target));
const live = () => aBox().list.filter((a) => !a.cancelled && courseById(a.courseId)?.active);
export function assignCourse(actorId, { courseId, target, dueOn, mandatory = false } = {}, today = todayLocal()) {
  if (!mayManageLearning(actorId)) return fail("You can't assign courses.");
  const c = courseById(courseId);
  if (!c || !c.active) return fail("Choose an active course.", "courseId");
  const person = personTarget(target);
  if (person ? !active(person) : audienceProblem(target)) return fail("Choose a person, a department, an office or everyone.", "target");
  if (!isValidDate(String(dueOn ?? "")) || dueOn < today) return fail("Pick a due date from today on.", "dueOn");
  const b = aBox();
  if (b.list.some((a) => !a.cancelled && a.courseId === courseId && a.target === target)) return fail("That course is already assigned to them.", "target");
  const a = { id: `CA-${b.next}`, courseId, target, dueOn, mandatory: Boolean(mandatory), by: actorId, at: iso(), cancelled: false };
  b.list.push(a);
  b.next += 1;
  if (!save(AKEY, b)) return fail(FULL);
  logEvent({ actorId, userId: person, kind: "course-assigned", detail: `${a.id}: ${courseId} to ${target}` });
  return { ok: true, id: a.id };
}
export function cancelAssignment(actorId, id) {
  if (!mayManageLearning(actorId)) return fail("You can't change assignments.");
  const b = aBox(), a = b.list.find((x) => x.id === id);
  if (!a || a.cancelled) return fail("That assignment wasn't found.");
  a.cancelled = true;
  if (!save(AKEY, b)) return fail(FULL);
  logEvent({ actorId, userId: personTarget(a.target), kind: "course-assignment-cancelled", detail: id });
  return { ok: true };
}
export const assignmentsFor = (viewerId) => (mayManageLearning(viewerId)
  ? live().map((a) => ({ ...a, title: courseById(a.courseId).title, to: targetWords(a.target), people: getAllUsers().filter((u) => covers(a, u)).length })).reverse() : null);

// ---------- a person's learning ----------
// the latest record of each course
const latest = (userId, list) => list.filter((r) => r.userId === userId).reduce((m, r) => m.set(r.courseId, r), new Map());
const stateOf = (r, today) => (!r ? "assigned" : r.status === "done" && r.validUntil && r.validUntil < today ? "lapsed" : r.status);
function itemsFor(user, today, assignments, records) {
  const mine = latest(user.id, records);
  const byCourse = new Map();
  for (const a of assignments) {
    if (!covers(a, user)) continue;
    const prev = byCourse.get(a.courseId);
    byCourse.set(a.courseId, { dueOn: !prev || a.dueOn < prev.dueOn ? a.dueOn : prev.dueOn, mandatory: Boolean(prev?.mandatory || a.mandatory), assignmentId: prev?.assignmentId ?? a.id });
  }
  return [...new Set([...byCourse.keys(), ...mine.keys()])].map((courseId) => {
    const c = courseById(courseId), r = mine.get(courseId) ?? null, a = byCourse.get(courseId) ?? null;
    if (!c) return null;
    const state = stateOf(r, today);
    return { courseId, title: c.title, category: c.category, kind: c.kind, hours: c.hours, link: c.link, certificate: c.certificate, validMonths: c.validMonths, assigned: Boolean(a), mandatory: Boolean(a?.mandatory),
      dueOn: a?.dueOn ?? null, state, overdue: Boolean(a) && a.dueOn < today && ["assigned", "in-progress", "lapsed"].includes(state), recordId: r?.id ?? null,
      completedOn: r?.completedOn ?? null, validUntil: r?.validUntil ?? null, certificateName: r?.certificate?.name ?? null };
  }).filter(Boolean).sort((x, y) => Number(y.overdue) - Number(x.overdue) || String(x.dueOn ?? "9").localeCompare(String(y.dueOn ?? "9")) || x.title.localeCompare(y.title));
}
export function myLearning(userId, today = todayLocal()) {
  const u = active(userId);
  return u ? itemsFor(u, today, live(), rBox().list) : [];
}
// Managers: their direct reports' mandatory training, read only. learning:manage: everybody's.
export function teamTraining(viewerId, today = todayLocal()) {
  if (!active(viewerId)) return [];
  const all = mayManageLearning(viewerId), team = new Set(directReportsOf(viewerId).map((u) => (typeof u === "string" ? u : u.id)));
  const assignments = live(), records = rBox().list;
  return getAllUsers().filter((u) => u.status !== "inactive" && u.id !== viewerId && (all || team.has(u.id))).sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((u) => itemsFor(u, today, assignments, records).filter((i) => i.mandatory).map((i) => ({ ...i, userId: u.id, name: u.name, department: u.department })));
}
// Every (person, assigned course) the report counts; scope: null for everyone, else a Set of user ids.
export function assignmentRows(scope = null, today = todayLocal()) {
  const assignments = live(), records = rBox().list;
  return getAllUsers().filter((u) => u.status !== "inactive" && (!scope || scope.has(u.id)))
    .flatMap((u) => itemsFor(u, today, assignments, records).filter((i) => i.assigned).map((i) => ({ ...i, userId: u.id, department: u.department })));
}

// ---------- doing and finishing a course ----------
const current = (b, userId, courseId) => b.list.filter((r) => r.userId === userId && r.courseId === courseId).at(-1) ?? null;
const fresh = (b, userId, courseId, today) => {
  const r = { id: `TR-${b.next}`, userId, courseId, status: "in-progress", startedOn: today, submittedOn: null, completedOn: null, validUntil: null, certificate: null, confirmedBy: null };
  b.list.push(r);
  b.next += 1;
  return r;
};
const addMonths = (day, months) => {
  const [y, m, d] = day.split("-").map(Number), t = m - 1 + months, last = new Date(Date.UTC(y, t + 1, 0)).getUTCDate();
  return isoFromDayNumber(Math.floor(Date.UTC(y, t, Math.min(d, last)) / 86400000));
};
export function enrol(userId, courseId, today = todayLocal()) {
  const c = courseById(courseId);
  if (!active(userId) || !c || !c.active) return fail("That course isn't open.");
  const b = rBox(), r = current(b, userId, courseId);
  if (r && stateOf(r, today) !== "lapsed") return fail(r.status === "done" ? "You've already done this course." : "You're already on this course.");
  const next = fresh(b, userId, courseId, today);
  if (!save(RKEY, b)) return fail(FULL);
  logEvent({ actorId: userId, userId, kind: "training-started", detail: `${next.id}: ${courseId}` });
  return { ok: true, id: next.id };
}
// The person says they have finished (with the certificate where the course asks for one); HR then confirms.
export function submitCompletion(userId, courseId, file = null, today = todayLocal()) {
  const c = courseById(courseId);
  if (!active(userId) || !c || !c.active) return fail("That course isn't open.");
  const b = rBox();
  let r = current(b, userId, courseId);
  if (r && ["submitted", "done"].includes(r.status) && stateOf(r, today) !== "lapsed") return fail(r.status === "done" ? "You've already done this course." : "It is waiting for HR already.");
  if (!r || stateOf(r, today) === "lapsed") r = fresh(b, userId, courseId, today);
  if (file) {
    const s = toStored("training-certificate", file);
    if (!s.ok) return s;
    r.certificate = s.file;
  }
  if (c.certificate && !r.certificate) return fail("Attach the certificate.", "file");
  Object.assign(r, { status: "submitted", submittedOn: today });
  if (!save(RKEY, b)) return fail(FULL);
  logEvent({ actorId: userId, userId, kind: "training-submitted", detail: `${r.id}: ${courseId}` });
  return { ok: true, id: r.id };
}
function finish(actorId, b, r, c, completedOn) {
  Object.assign(r, { status: "done", completedOn, validUntil: c.validMonths ? addMonths(completedOn, c.validMonths) : null, confirmedBy: actorId });
  if (!save(RKEY, b)) return fail(FULL);
  logEvent({ actorId, userId: r.userId, kind: "training-completed", detail: `${r.id}: ${r.courseId}` });
  return { ok: true, id: r.id };
}
export const waitingConfirmation = (viewerId) => (mayManageLearning(viewerId)
  ? rBox().list.filter((r) => r.status === "submitted" && r.userId !== viewerId).map((r) => ({ id: r.id, userId: r.userId, name: nameOf(r.userId), courseId: r.courseId, title: courseById(r.courseId)?.title ?? r.courseId, submittedOn: r.submittedOn, certificateName: r.certificate?.name ?? null })) : null);
export function confirmCompletion(actorId, recordId, today = todayLocal()) {
  if (!mayManageLearning(actorId)) return fail("You can't confirm courses.");
  const b = rBox(), r = b.list.find((x) => x.id === recordId);
  if (!r || r.status !== "submitted") return fail("That isn't waiting for confirmation.");
  if (r.userId === actorId) return fail("Someone else confirms your own course.");
  const c = courseById(r.courseId);
  if (c.certificate && !r.certificate) return fail("This course needs a certificate.", "file");
  return finish(actorId, b, r, c, today);
}
export function markDone(actorId, userId, courseId, completedOn, file = null, today = todayLocal()) {
  if (!mayManageLearning(actorId)) return fail("You can't mark courses done.");
  if (userId === actorId) return fail("Someone else records your own course.");
  const c = courseById(courseId);
  if (!active(userId)) return fail("Choose a person.", "userId");
  if (!c) return fail("Choose a course.", "courseId");
  if (!isValidDate(String(completedOn ?? "")) || completedOn > today) return fail("Pick the day it was finished, today or before.", "completedOn");
  const b = rBox();
  let r = current(b, userId, courseId);
  if (!r || r.status === "done") r = fresh(b, userId, courseId, completedOn);
  if (file) {
    const s = toStored("training-certificate", file);
    if (!s.ok) return s;
    r.certificate = s.file;
  }
  if (c.certificate && !r.certificate) return fail("This course needs a certificate.", "file");
  return finish(actorId, b, r, c, completedOn);
}

// ---------- the training record ----------
// The person, learning:manage, their manager and users:view: the courses done, newest first; else null.
export function trainingRecords(viewerId, userId, today = todayLocal()) {
  const v = active(viewerId);
  if (!v) return null;
  const manages = mayManageLearning(viewerId);
  if (!(viewerId === userId || manages || hasPermission(v, "users:view") || directReportsOf(viewerId).some((u) => (typeof u === "string" ? u : u.id) === userId))) return null;
  return rBox().list.filter((r) => r.userId === userId && r.status === "done").map((r) => ({ id: r.id, courseId: r.courseId, title: courseById(r.courseId)?.title ?? r.courseId, completedOn: r.completedOn,
    validUntil: r.validUntil, lapsed: Boolean(r.validUntil && r.validUntil < today), certificate: r.certificate && (manages || viewerId === userId) ? fileMeta(r.certificate) : null }))
    .sort((a, b) => b.completedOn.localeCompare(a.completedOn) || b.id.localeCompare(a.id));
}
export function certificateFile(viewerId, recordId) {
  const r = rBox().list.find((x) => x.id === recordId);
  if (!r?.certificate || !(r.userId === viewerId || mayManageLearning(viewerId))) return fail("You don't have access to this certificate.");
  return { ok: true, file: copy(r.certificate) };
}
// For the reminders: done records that lapse within RENEWAL_DAYS, only the latest of each course.
export function expiringTraining(userIds, today = todayLocal()) {
  const ids = new Set(userIds), records = rBox().list.filter((r) => ids.has(r.userId));
  const out = [];
  for (const userId of ids) {
    for (const r of latest(userId, records).values()) {
      if (r.status !== "done" || !r.validUntil) continue;
      const days = dayNumber(r.validUntil) - dayNumber(today);
      if (days < 0 || days > RENEWAL_DAYS) continue;
      out.push({ userId, date: r.validUntil, days, id: r.id, title: courseById(r.courseId)?.title ?? r.courseId });
    }
  }
  return out;
}