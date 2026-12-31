// data/letters.js (CH1, 2026-12-09): letter templates and the letters issued from them (docs/core-hr.md).
//   "officeos:letter-templates"  { version: 1, next, list: [{ id "LT-n", name, kind, body, active, setBy, setAt }] }
//   "officeos:letters-issued"    { version: 1, next, list: [{ id "LTR-n", number "LTR-2026-0001", userId, templateId, templateName, kind,
//                                  text (the filled text as issued), issuedBy, issuedAt, note, voidedBy?, voidedAt?, voidReason? }] }
// kind: offer | appointment | confirmation | experience | relieving | other. A body is plain text with placeholders {{name}},
// {{employeeId}}, {{designation}}, {{department}}, {{office}}, {{manager}}, {{joiningDate}}, {{lastWorkingDay}}, {{today}}, {{company}};
// any other placeholder (pay ones included: none this round) is an error that blocks saving, and so is HTML (a page shows the text as
// text). Until HR first opens the Letters page the five defaults are read from here, unsaved; that first visit writes them
// (ensureDefaultTemplates), never over anything stored. A letter is a record: issued once with its text filled in, never edited
// (a later template change doesn't touch it); a wrong one is voided with a reason, never deleted. Every write is audited.
// RC1: an offer letter to a candidate has userId null, candidateId "CN-n" and personName (docs/recruitment.md); only recruitment:manage reads, prints or
// voids one, whoever else may issue letters. letterPerson(letter) gives the name to show for either kind.
// Who: letters:manage the templates; letters:issue issue and void (HR, Admin); letters:view-own a person's own letters (everyone).
import { load, save } from "../core/storage.js";
import { getUser, getAllDepartments, joiningDate, reportingManagerName } from "./store.js";
import { companyName } from "./company-store.js";
import { hasPermission } from "../config/roles.js";
import { isValidDate } from "./holidays.js";
import { logEvent } from "./audit-trail.js";

const TKEY = "letter-templates", LKEY = "letters-issued";
export const LETTER_KINDS = { offer: "Offer", appointment: "Appointment", confirmation: "Confirmation", experience: "Experience", relieving: "Relieving", other: "Other" };
export const PLACEHOLDERS = {
  name: "Full name", employeeId: "Employee ID", designation: "Designation", department: "Department", office: "Work location", manager: "Reporting manager",
  joiningDate: "Date of joining", lastWorkingDay: "Last working day", today: "Today's date", company: "Company name",
};
// Words that would name pay: refused with their own reason (pay placeholders wait for payroll's access rules).
const PAY_WORDS = /salary|ctc|gross|net|pay|basic|hra|bonus|allowance|wage|stipend|amount/i;
export const NAME_MIN = 3, NAME_MAX = 80, BODY_MIN = 20, BODY_MAX = 10000, REASON_MIN = 3;
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field, extra = {}) => ({ ok: false, error, ...(field ? { field } : {}), ...extra });
const copy = (v) => JSON.parse(JSON.stringify(v));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const iso = () => new Date().toISOString();
const pad = (n) => String(n).padStart(2, "0");
export const todayLocal = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const longDate = (d) => (isValidDate(d) ? `${Number(d.slice(8))} ${MONTHS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : "");

// ---------- the five defaults ----------
const SIGN = "\n\nFor {{company}}\n\nHuman Resources";
export const DEFAULT_TEMPLATES = [
  { name: "Offer letter", kind: "offer", body: "{{today}}\n\nDear {{name}},\n\nWe are pleased to offer you the position of {{designation}} in our {{department}} team at {{company}}, based at {{office}}. You will report to {{manager}}. We would like you to join us on {{joiningDate}}.\n\nPlease sign and return a copy of this letter to accept the offer." + SIGN },
  { name: "Appointment letter", kind: "appointment", body: "{{today}}\n\nDear {{name}} ({{employeeId}}),\n\nFurther to your acceptance of our offer, we confirm your appointment as {{designation}} in the {{department}} department of {{company}} from {{joiningDate}}. Your place of work is {{office}} and you will report to {{manager}}.\n\nWe look forward to working with you." + SIGN },
  { name: "Confirmation letter", kind: "confirmation", body: "{{today}}\n\nDear {{name}} ({{employeeId}}),\n\nWe are pleased to confirm your employment as {{designation}} in the {{department}} department of {{company}}, with effect from today.\n\nThank you for your work so far." + SIGN },
  { name: "Experience letter", kind: "experience", body: "{{today}}\n\nTO WHOM IT MAY CONCERN\n\nThis is to certify that {{name}} ({{employeeId}}) worked with {{company}} from {{joiningDate}} to {{lastWorkingDay}}. At the time of leaving, they were a {{designation}} in the {{department}} department.\n\nWe wish them every success." + SIGN },
  { name: "Relieving letter", kind: "relieving", body: "{{today}}\n\nDear {{name}} ({{employeeId}}),\n\nThis is to confirm that you have been relieved of your duties as {{designation}} at {{company}} at the close of business on {{lastWorkingDay}}.\n\nWe thank you for your contribution and wish you well." + SIGN },
];
const defaultsBox = () => ({ version: 1, next: DEFAULT_TEMPLATES.length + 1, list: DEFAULT_TEMPLATES.map((t, i) => ({ id: `LT-${i + 1}`, ...t, active: true, setBy: null, setAt: null })) });
const tStored = () => { const b = load(TKEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : null; };
const tBox = () => tStored() ?? defaultsBox();
const lBox = () => { const b = load(LKEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };

// ---------- who ----------
export const mayManageLetters = (actorId) => { const a = active(actorId); return Boolean(a) && hasPermission(a, "letters:manage"); };
export const mayIssueLetters = (actorId) => { const a = active(actorId); return Boolean(a) && hasPermission(a, "letters:issue"); };
export const mayOpenLetters = (actorId) => mayManageLetters(actorId) || mayIssueLetters(actorId);

// ---------- templates ----------
export const letterTemplates = ({ activeOnly = false } = {}) => copy(tBox().list.filter((t) => !activeOnly || t.active));
export const getTemplate = (id) => { const t = tBox().list.find((x) => x.id === id); return t ? copy(t) : null; };
// HR's first visit to the Letters page writes the defaults (letters:manage), only when nothing is stored yet. -> true when it wrote
export function ensureDefaultTemplates(actorId) {
  if (tStored() || !mayManageLetters(actorId)) return false;
  return save(TKEY, defaultsBox());
}
// The placeholders a body uses: { used: [names], unknown: [names], pay: [names] }
export function placeholdersIn(body) {
  const used = [], unknown = [], pay = [];
  for (const m of String(body ?? "").matchAll(/\{\{\s*([^{}]*?)\s*\}\}/g)) {
    const name = m[1];
    if (Object.hasOwn(PLACEHOLDERS, name)) { if (!used.includes(name)) used.push(name); }
    else if (PAY_WORDS.test(name)) { if (!pay.includes(name)) pay.push(name); }
    else if (!unknown.includes(name)) unknown.push(name);
  }
  return { used, unknown, pay };
}
export const hasHtml = (text) => /<\s*\/?\s*[a-z!][^>]*>/i.test(String(text ?? ""));
// What stops saving this template, or null. fields: { name, kind, body }
export function templateProblem(fields = {}) {
  const name = clean(fields.name);
  if (name.length < NAME_MIN || name.length > NAME_MAX) return fail(`Name it (${NAME_MIN} to ${NAME_MAX} characters).`, "name");
  if (!Object.hasOwn(LETTER_KINDS, fields.kind)) return fail("Choose the kind of letter.", "kind");
  const body = String(fields.body ?? "").replace(/\r\n/g, "\n");
  if (body.trim().length < BODY_MIN) return fail(`Write the letter (${BODY_MIN} characters or more).`, "body");
  if (body.length > BODY_MAX) return fail(`Keep the letter to ${BODY_MAX.toLocaleString("en-IN")} characters.`, "body");
  if (hasHtml(body)) return fail("No HTML in a letter: write plain text. Line breaks are kept.", "body");
  const p = placeholdersIn(body);
  if (p.pay.length) return fail(`Pay can't go in a letter yet: ${p.pay.map((x) => `{{${x}}}`).join(", ")}. Pay placeholders wait for payroll's access rules.`, "body", { unknown: p.pay });
  if (p.unknown.length) return fail(`Unknown ${p.unknown.length === 1 ? "placeholder" : "placeholders"}: ${p.unknown.map((x) => `{{${x}}}`).join(", ")}.`, "body", { unknown: p.unknown });
  return null;
}
// Adds a template (no id) or changes one (id). Letters already issued keep their own text.
export function saveTemplate(actorId, fields = {}) {
  if (!mayManageLetters(actorId)) return fail("You can't change letter templates.");
  const problem = templateProblem(fields);
  if (problem) return problem;
  const b = tBox();
  const values = { name: clean(fields.name), kind: fields.kind, body: String(fields.body).replace(/\r\n/g, "\n").trim(), setBy: actorId, setAt: iso() };
  let row;
  if (fields.id) {
    row = b.list.find((t) => t.id === fields.id);
    if (!row) return fail("That template wasn't found.");
    Object.assign(row, values);
  } else {
    row = { id: `LT-${b.next}`, ...values, active: true };
    b.list.push(row);
    b.next += 1;
  }
  if (!save(TKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "letter-template-set", detail: `${row.id} ${row.name} (${LETTER_KINDS[row.kind]})${fields.id ? " changed" : " added"}.` });
  return { ok: true, record: copy(row) };
}
export function setTemplateActive(actorId, id, on) {
  if (!mayManageLetters(actorId)) return fail("You can't change letter templates.");
  const b = tBox();
  const row = b.list.find((t) => t.id === id);
  if (!row) return fail("That template wasn't found.");
  row.active = Boolean(on);
  row.setBy = actorId;
  row.setAt = iso();
  if (!save(TKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "letter-template-set", detail: `${row.id} ${row.name} ${row.active ? "turned back on" : "turned off"}.` });
  return { ok: true, record: copy(row) };
}

// ---------- filling ----------
// The values a person's letter is filled with ("" when there is none: listed as missing, never left blank).
export function letterValues(userId, today = todayLocal()) {
  const u = getUser(userId);
  if (!u) return null;
  const joined = joiningDate(u.dateOfJoining);
  const left = u.status === "inactive" ? joiningDate(u.dateOfLeaving) : null;
  return {
    name: u.name ?? "", employeeId: u.id, designation: u.designation ?? "",
    department: getAllDepartments().find((d) => d.code === u.department)?.name ?? u.department ?? "",
    office: u.location ?? "", manager: reportingManagerName(u) ?? "",
    joiningDate: joined ? longDate(joined) : "", lastWorkingDay: left ? longDate(left) : "",
    today: longDate(today), company: companyName() ?? "",
  };
}
// -> { text, missing: [placeholder names with no value] }
export function fillLetter(body, values) {
  const missing = [];
  const text = String(body ?? "").replace(/\{\{\s*([^{}]*?)\s*\}\}/g, (all, name) => {
    if (!Object.hasOwn(PLACEHOLDERS, name)) return all;
    const v = String(values?.[name] ?? "").trim();
    if (!v) { if (!missing.includes(name)) missing.push(name); return all; }
    return v;
  });
  return { text, missing };
}
// The letter as it would be issued: { ok, text, missing, template } or a refusal.
export function previewLetter(actorId, userId, templateId, today = todayLocal()) {
  if (!mayIssueLetters(actorId)) return fail("You can't issue letters.");
  const t = getTemplate(templateId);
  if (!t) return fail("Choose a template.", "template");
  if (!t.active) return fail("That template is turned off.", "template");
  const values = letterValues(userId, today);
  if (!values) return fail("Choose the person.", "person");
  const problem = templateProblem(t);
  if (problem) return fail(`The template can't be used: ${problem.error}`, "template");
  return { ok: true, template: t, ...fillLetter(t.body, values) };
}

// ---------- issued letters ----------
// RC1
const mayCandidates = (actorId) => { const a = active(actorId); return Boolean(a) && hasPermission(a, "recruitment:manage"); };
export const letterPerson = (l) => l.personName ?? getUser(l.userId)?.name ?? l.userId;
// values: { name, designation, department, office, manager, joiningDate (a date), company }; no placeholder carries pay, and none is added
export function issueCandidateLetter(actorId, candidateId, templateId, values, noteText = "", today = todayLocal()) {
  if (!mayIssueLetters(actorId) || !mayCandidates(actorId)) return fail("You can't issue this letter.");
  const t = getTemplate(templateId);
  if (!t || !t.active || t.kind !== "offer") return fail("Choose an offer letter template that is on.", "template");
  const problem = templateProblem(t);
  if (problem) return fail(`The template can't be used: ${problem.error}`, "template");
  const p = fillLetter(t.body, { ...values, employeeId: "", lastWorkingDay: "", joiningDate: longDate(values.joiningDate), today: longDate(today) });
  if (p.missing.length) return fail(`This letter needs something a candidate doesn't have: ${p.missing.map((m) => PLACEHOLDERS[m]).join(", ")}.`, "missing", { missing: p.missing });
  return addLetter(actorId, { userId: null, candidateId, personName: values.name }, t, p.text, noteText, today);
}
function addLetter(actorId, who, t, text, noteText, today) {
  const b = lBox(), year = today.slice(0, 4);
  const seq = b.list.filter((l) => l.number.startsWith(`LTR-${year}-`)).length + 1;
  const { userId, ...more } = who;
  const row = { id: `LTR-${b.next}`, number: `LTR-${year}-${String(seq).padStart(4, "0")}`, userId, templateId: t.id, templateName: t.name, kind: t.kind,
    text, issuedBy: actorId, issuedAt: iso(), note: clean(noteText), ...more };
  b.list.push(row);
  b.next += 1;
  if (!save(LKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId, kind: "letter-issued", detail: `${row.number}: ${row.templateName}.` });
  return { ok: true, record: copy(row) };
}
export const allLetters = () => copy(lBox().list);
export const getLetter = (id) => { const l = lBox().list.find((x) => x.id === id); return l ? copy(l) : null; };
export function issueLetter(actorId, userId, templateId, noteText = "", today = todayLocal()) {
  const p = previewLetter(actorId, userId, templateId, today);
  if (!p.ok) return p;
  if (p.missing.length) return fail(`Fill these in first: ${p.missing.map((m) => PLACEHOLDERS[m]).join(", ")}.`, "missing", { missing: p.missing });
  return addLetter(actorId, { userId }, p.template, p.text, noteText, today);   // RC1: one writer for both kinds
}
export function voidLetter(actorId, id, reasonText = "") {
  if (!mayIssueLetters(actorId)) return fail("You can't void letters.");
  const b = lBox();
  const row = b.list.find((l) => l.id === id);
  if (!row || (row.candidateId && !mayCandidates(actorId))) return fail("That letter wasn't found.");
  if (row.voidedAt) return fail("It was already voided.");
  const reason = clean(reasonText);
  if (reason.length < REASON_MIN) return fail(`Say why it is voided (${REASON_MIN} characters or more).`, "reason");
  Object.assign(row, { voidedBy: actorId, voidedAt: iso(), voidReason: reason });
  if (!save(LKEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: row.userId, kind: "letter-voided", detail: row.candidateId ? row.number : `${row.number}: ${reason}` });   // RC1: ids only for a candidate
  return { ok: true, record: copy(row) };
}
// The letters this viewer may see of a person, newest first: their own (letters:view-own), or anyone's for letters:issue; else null.
export function lettersFor(viewerId, userId) {
  const v = active(viewerId);
  if (!v) return null;
  const own = v.id === userId && hasPermission(v, "letters:view-own");
  if (!own && !hasPermission(v, "letters:issue")) return null;
  return copy(lBox().list.filter((l) => l.userId === userId).reverse());
}
// Every letter issued, newest first (letters:issue); else null.
export const issuedLetters = (viewerId) => (mayIssueLetters(viewerId) ? copy(lBox().list.filter((l) => !l.candidateId || mayCandidates(viewerId))).reverse() : null);