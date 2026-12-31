// data/master-data.js (MD1, 2026-12-17): the Master data hub (docs/master-data.md). One place that shows the company's shared lists, how many records use
// each entry, and lets the right people add, rename and switch entries off. It EXTENDS what exists; it is not a second copy.
//   stored and id-based, edited through their own stores:  departments (store.js, the code is the id), offices (offices-store.js, OFF-n)
//   NEW additive stores (nothing stored them before):       "officeos:md-grades", "officeos:md-cost-centres", "officeos:md-designation-grades"
//   fixed in the app (a code constant that records store BY NAME): designations, employment types, document types, company document categories,
//   exit reasons, rejection reasons, expense categories, leave types, holiday regions (region packs), helpdesk categories, competencies, course
//   categories, announcement importance. Read only here: shown with usage counts and the note "Fixed in the app". A rename would have to rewrite
//   stored records, so it is never offered.
// An entry (as read): { id, code, label, description, status "active" | "inactive", fixed, fields {...}, used, usedBy [{ where, count, href }],
//   canDelete, history }. The code is set when the entry is made and never changes; an id is never used twice; an entry that was ever used is never
//   deleted (switch it off: it stays on old records and leaves new choices). Counts are worked out when read and never stored.
// New stores:  "officeos:md-grades" / "md-cost-centres"  { version 1, next, list: [{ id "GR-n" | "CC-n", code, label, description, status, ...fields,
//   createdAt, createdBy, usedEver, history [{ at, by, what, fields? }] }], retired [codes of deleted entries: never given out again] }
//   "officeos:md-designation-grades" { version 1, map { "<designation title>": "<grade id>" }, history [{ at, by, title, what }] }
//   grade fields: level (1 to 30), bandMin, bandMax (rupees a month; seen and changed only by payroll:settings or payroll:create holders)
// Department extras are additive fields on the stored department record: description, parentCode, headId (head stays the name), costCentreId, history.
// Who: opening the hub needs settings:edit (Admin) or departments:edit (HR). Editing: departments departments:edit; designation grade and grades
//   designations:edit; offices offices:manage; cost centres settings:edit. Data quality users:edit. Seed pack settings:edit.
//   listCards(actor)  entriesOf(actor, list)  addEntry / changeEntry / setStatus / deleteEntry (actor, list, ...)  exportList(actor, list)
//   previewImport(actor, list, text)  applyImport(actor, list, text, token)  mayOpenHub / mayEditList / mayImport / mayOpenQuality / maySeedPack
import { load, save } from "../core/storage.js";
import { getUser, getAllUsers, getAllDepartments, addDepartment, updateDepartment } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";
import { getOffices, officeIdOf, updateOffice, deactivateOffice, reactivateOffice } from "./offices-store.js";
import { DESIGNATIONS } from "./users.js";
import { EMPLOYMENT_TYPES, employmentOf } from "./employment.js";
import { MY_DOC_TYPES } from "./my-documents.js";
import { DOC_CATEGORIES, allCompanyDocuments } from "./company-documents.js";
import { EXIT_REASONS } from "./exits.js";
import { REJECT_REASONS } from "./rec-candidates.js";
import { rowsOf } from "./rec-store.js";
import { CATEGORIES as EXPENSE_CATEGORIES } from "./expenses.js";
import { allExpenses } from "./expenses-store.js";
import { LEAVE_POLICY, allRequests } from "./leave-store.js";
import { PACK_IDS, BUILT_IN_PACKS, DEFAULT_PACK } from "./region-settings.js";
import { HELPDESK_CATEGORIES } from "./helpdesk.js";
import { DEFAULT_COMPETENCIES, allCycles } from "./perf-cycles.js";
import { COURSE_CATEGORIES } from "./learning.js";
import { IMPORTANCE, allAnnouncements } from "./announcements.js";
import { parseCsv, toCsv } from "./csv.js";
import { seedGrades, seedDesignationGrades } from "./grade-seed.js";

const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });
const copy = (v) => JSON.parse(JSON.stringify(v));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const can = (actorId, permission) => { const a = active(actorId); return Boolean(a) && hasPermission(a, permission); };
const slug = (s) => String(s).toUpperCase().replace(/[^A-Z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const PEOPLE = "users/users-list.html";

export const CODE_RULE = /^[A-Z0-9][A-Z0-9-]{1,11}$/;
export const LABEL_MAX = 60, DESC_MAX = 200, LEVEL = { min: 1, max: 30 }, BAND_MAX = 100000000;
export const FIXED_NOTE = "This list comes with the app, so its names can't be changed here.";
export const NEW_LISTS = { grades: { key: "md-grades", prefix: "GR-", word: "grade" }, "cost-centres": { key: "md-cost-centres", prefix: "CC-", word: "cost centre" } };
const DG_KEY = "md-designation-grades";

// ---------- who ----------
export const mayOpenHub = (actorId) => can(actorId, "settings:edit") || can(actorId, "departments:edit");
export const mayOpenQuality = (actorId) => can(actorId, "users:edit");
export const maySeedPack = (actorId) => can(actorId, "settings:edit");
export const maySeeBands = (actorId) => can(actorId, "payroll:settings") || can(actorId, "payroll:create");
const EDIT_PERMISSION = { departments: "departments:edit", designations: "designations:edit", grades: "designations:edit", offices: "offices:manage", "cost-centres": "settings:edit" };
export const mayEditList = (actorId, list) => Boolean(EDIT_PERMISSION[list]) && mayOpenHub(actorId) && can(actorId, EDIT_PERMISSION[list]);
export const IMPORTABLE = ["departments", "grades", "cost-centres"];
export const mayImport = (actorId, list) => IMPORTABLE.includes(list) && mayEditList(actorId, list);
const NOT_ALLOWED = "You can't change this list.";

// ---------- the new stores ----------
const nbox = (list) => { const b = load(NEW_LISTS[list].key); return b && b.version === 1 && Number.isInteger(b.next) && Array.isArray(b.list) ? b : list === "grades" ? seedGrades() : { version: 1, next: 1, list: [], retired: [] }; };
const nsave = (list, b) => (save(NEW_LISTS[list].key, b) ? true : false);
const dgbox = () => { const b = load(DG_KEY); return b && b.version === 1 && b.map && typeof b.map === "object" ? b : seedDesignationGrades(); };
const gradeOf = (title) => dgbox().map[title] ?? null;
const stamp = (actorId, what, fields) => ({ at: new Date().toISOString(), by: actorId, what, ...(fields?.length ? { fields } : {}) });
const audit = (actorId, kind, detail) => logEvent({ actorId, kind, detail });

// ---------- the lists ----------
const FIXED = {
  "employment-types": { label: "Employment types", group: "people", values: () => EMPLOYMENT_TYPES.map((v) => ({ value: v })),
    usage: (v) => [{ where: "People", count: getAllUsers().filter((u) => employmentOf(u.id)?.employmentType === v).length, href: PEOPLE }] },
  "document-types": { label: "Document types (My documents)", group: "people", values: () => MY_DOC_TYPES.map((v) => ({ value: v })),
    usage: (v) => [{ where: "People's own documents", count: getAllUsers().reduce((n, u) => n + (load(`my-documents:${u.id}`)?.list ?? []).filter((d) => d.type === v).length, 0), href: "documents/documents.html" }] },
  "company-document-categories": { label: "Company document categories", group: "people", values: () => DOC_CATEGORIES.map((v) => ({ value: v })),
    usage: (v, actorId) => [{ where: "Company documents", count: (allCompanyDocuments(actorId) ?? []).filter((d) => d.category === v).length, href: "documents/documents.html" }] },
  "exit-reasons": { label: "Exit reasons", group: "people", values: () => EXIT_REASONS.map((v) => ({ value: v })),
    usage: (v) => [{ where: "Resignations", count: (load("exit-requests")?.list ?? []).filter((r) => r.reason === v).length, href: "people/exits.html" },
      { where: "Exit interviews", count: (load("exit-interviews")?.list ?? []).filter((r) => r.reason === v).length, href: "people/exits.html" }] },
  "rejection-reasons": { label: "Rejection reasons", group: "people", values: () => REJECT_REASONS.map((v) => ({ value: v })),
    usage: (v) => [{ where: "Candidates' applications", count: rowsOf("candidates").reduce((n, c) => n + (c.applications ?? []).filter((a) => a.reason === v).length, 0), href: "recruitment/job-openings.html" }] },
  "expense-categories": { label: "Expense categories", group: "company", values: () => Object.entries(EXPENSE_CATEGORIES).map(([k, c]) => ({ value: k, label: c.label })),
    usage: (v) => [{ where: "Expense claims", count: allExpenses().filter((c) => c.category === v).length, href: "finance/expenses.html" }] },
  "leave-types": { label: "Leave types", group: "company", values: () => Object.entries(LEAVE_POLICY).map(([k, c]) => ({ value: k, label: c.label })),
    usage: (v) => [{ where: "Leave requests", count: allRequests().filter((r) => r.type === v).length, href: "leave/leave-approvals.html" }] },
  "holiday-regions": { label: "Holiday regions (region packs)", group: "company", values: () => PACK_IDS.map((v) => ({ value: v, label: BUILT_IN_PACKS[v].name })),
    usage: (v) => { const m = load("region-settings")?.offices ?? {}; return [{ where: "Offices", count: getOffices({ includeInactive: true }).filter((o) => (m[o.id] ?? DEFAULT_PACK) === v).length, href: "company/offices.html" }]; } },
  "helpdesk-categories": { label: "Helpdesk categories", group: "company", values: () => HELPDESK_CATEGORIES.map((v) => ({ value: v })),
    usage: (v) => [{ where: "Helpdesk tickets", count: (load("helpdesk-tickets")?.list ?? []).filter((t) => t.category === v).length, href: "helpdesk/queue.html" }] },
  competencies: { label: "Competencies", group: "company", values: () => DEFAULT_COMPETENCIES.map((c) => ({ value: c.id, label: c.name, description: c.description })),
    usage: (v, actorId) => [{ where: "Review cycles", count: (allCycles(actorId) ?? []).filter((c) => (c.competencies ?? []).some((x) => x.id === v)).length, href: "performance/performance.html" }] },
  "course-categories": { label: "Course categories", group: "company", values: () => COURSE_CATEGORIES.map((v) => ({ value: v })),
    usage: (v) => [{ where: "Courses", count: (load("courses")?.list ?? []).filter((c) => c.category === v).length, href: "learning/learning.html" }] },
  "announcement-importance": { label: "Announcement categories (importance)", group: "company", values: () => Object.entries(IMPORTANCE).map(([k, l]) => ({ value: k, label: l })),
    usage: (v, actorId) => [{ where: "Announcements", count: (allAnnouncements(actorId) ?? []).filter((p) => (p.importance ?? "normal") === v).length, href: "announcements/announcements.html" }] },
};
const STORED = { departments: "Departments", designations: "Designations", grades: "Grades", offices: "Offices", "cost-centres": "Cost centres" };
// FT1: the one line each card says about its list
const ABOUT = {
  departments: "The teams people belong to, with their head and parent.", designations: "Job titles, each with its department and grade.",
  grades: "Levels that set salary bands and the notice period.", offices: "Where people work and check in.", "cost-centres": "Where costs are booked in the accounts.",
  "employment-types": "Full-time, contract or intern: sets the default notice.", "document-types": "The kinds of document people add to My documents.",
  "company-document-categories": "How company documents are grouped.", "exit-reasons": "Why people leave, as resignations and exit interviews say.",
  "rejection-reasons": "Why a candidate's application did not go on.", "expense-categories": "What an expense claim is for.",
  "leave-types": "The kinds of leave people can take.", "holiday-regions": "Holiday packs an office follows.", "helpdesk-categories": "What a helpdesk ticket is about.",
  competencies: "Skills a review cycle rates.", "course-categories": "How courses are grouped.", "announcement-importance": "How urgent an announcement is.",
};
export const LIST_KEYS = ["departments", "designations", "grades", "offices", "cost-centres", ...Object.keys(FIXED)];
export const listLabel = (list) => STORED[list] ?? FIXED[list]?.label ?? null;
const GROUPS = { departments: "people", designations: "people", grades: "people", offices: "company", "cost-centres": "company" };
const groupOf = (list) => GROUPS[list] ?? FIXED[list]?.group ?? "company";
const HOW = {
  departments: "Add a department, or change its name, head, parent and cost centre. Its code stays the same.", designations: "The job titles are built in. Choose the grade each one belongs to.",
  grades: "Add the levels you use, then link each designation to one.", offices: "The same offices as on the Offices page: a change in either place shows in both.", "cost-centres": "Add the cost centres your accounts use, then choose one for each department.",
};
const howOf = (list) => HOW[list] ?? FIXED_NOTE;

// ---------- reads ----------
const deptName = (code) => getAllDepartments().find((d) => d.code === code)?.name ?? code;
function usedBy(actorId, list, id, raw) {
  if (list === "departments") {
    return [{ where: "People", count: getAllUsers().filter((u) => u.department === id).length, href: `${PEOPLE}?dept=${id}` },
      { where: "Departments below it", count: getAllDepartments().filter((d) => d.parentCode === id).length, href: "users/departments.html" }];
  }
  if (list === "designations") return [{ where: "People", count: getAllUsers().filter((u) => u.designation === TITLES.get(id)).length, href: PEOPLE }];
  if (list === "grades") return [{ where: "Designations", count: DESIGNATIONS.filter((d) => gradeOf(d.title) === id).length, href: "access/designations.html" }];
  if (list === "cost-centres") return [{ where: "Departments", count: getAllDepartments().filter((d) => d.costCentreId === id).length, href: "users/departments.html" }];
  if (list === "offices") return [{ where: "People", count: getAllUsers().filter((u) => officeIdOf(u.id) === id).length, href: PEOPLE }];
  return FIXED[list].usage(raw.value, actorId);
}
const TITLES = new Map(DESIGNATIONS.map((d) => [slug(d.title), d.title]));
const total = (by) => by.reduce((n, x) => n + x.count, 0);
const everUsed = (list, id) => Boolean((NEW_LISTS[list] ? nbox(list).list.find((e) => e.id === id)?.usedEver : false));

function entryOf(actorId, list, raw) {
  const bands = maySeeBands(actorId);
  let e;
  if (list === "departments") {
    e = { id: raw.code, code: raw.code, label: raw.name, description: raw.description ?? "", status: raw.active === false ? "inactive" : "active",
      fields: { parentCode: raw.parentCode ?? null, parent: raw.parentCode ? deptName(raw.parentCode) : null, headId: raw.headId ?? null, head: raw.head ?? "", costCentreId: raw.costCentreId ?? null,
        costCentre: raw.costCentreId ? nbox("cost-centres").list.find((c) => c.id === raw.costCentreId)?.label ?? raw.costCentreId : null }, history: raw.history ?? [] };
  } else if (list === "offices") {
    e = { id: raw.id, code: raw.id, label: raw.name, description: raw.note ?? "", status: raw.active === false ? "inactive" : "active",
      fields: { type: raw.type, state: raw.state ?? null, region: (load("region-settings")?.offices ?? {})[raw.id] ?? DEFAULT_PACK }, history: [] };
  } else if (list === "designations") {
    const g = gradeOf(raw.title);
    e = { id: slug(raw.title), code: slug(raw.title), label: raw.title, description: "", status: "active", fixed: true,
      fields: { department: raw.department, gradeId: g, grade: g ? nbox("grades").list.find((x) => x.id === g)?.label ?? g : null }, history: [] };
  } else if (NEW_LISTS[list]) {
    const { usedEver, ...rest } = raw;
    e = { ...copy(rest), fields: {} };
    if (list === "grades") {
      e.fields = { level: raw.level ?? null, ...(bands ? { bandMin: raw.bandMin ?? null, bandMax: raw.bandMax ?? null } : {}) };
      delete e.level; delete e.bandMin; delete e.bandMax;
    }
  } else {
    e = { id: slug(raw.value), code: slug(raw.value), label: raw.label ?? raw.value, description: raw.description ?? "", status: "active", fixed: true, fields: { value: raw.value }, history: [] };
  }
  const by = usedBy(actorId, list, e.id, raw);
  e.usedBy = by; e.used = total(by);
  e.canDelete = Boolean(NEW_LISTS[list]) && e.used === 0 && !everUsed(list, e.id);
  e.fixed = Boolean(e.fixed);
  return e;
}

function rawEntries(list) {
  if (list === "departments") return getAllDepartments();
  if (list === "offices") return getOffices({ includeInactive: true });
  if (list === "designations") return copy(DESIGNATIONS);
  if (NEW_LISTS[list]) return nbox(list).list;
  return FIXED[list]?.values() ?? null;
}

export function entriesOf(actorId, list) {
  if (!mayOpenHub(actorId) || !LIST_KEYS.includes(list)) return null;
  return rawEntries(list).map((r) => entryOf(actorId, list, r));
}
export const entryFor = (actorId, list, id) => entriesOf(actorId, list)?.find((e) => e.id === id) ?? null;

export function listCards(actorId) {
  if (!mayOpenHub(actorId)) return null;
  return LIST_KEYS.map((list) => {
    const rows = entriesOf(actorId, list);
    // QA-FIX2 (D4/D5): the latest history stamp with who made it, and how many records use the list's entries
    const lastH = rows.flatMap((e) => e.history ?? []).filter((h) => h?.at).sort((a, b) => String(a.at).localeCompare(String(b.at))).at(-1) ?? null;
    const last = lastH?.at ?? null, lastBy = lastH?.by ? getUser(lastH.by)?.name ?? null : null;
    return { key: list, label: listLabel(list), about: ABOUT[list] ?? "", group: groupOf(list), how: howOf(list), editable: mayEditList(actorId, list), fixed: !STORED[list] || list === "designations",
      count: rows.length, inUse: rows.filter((e) => e.used > 0).length, uses: rows.reduce((n, e) => n + (Number(e.used) || 0), 0), lastChange: last, lastBy, importable: mayImport(actorId, list) };
  });
}

// ---------- checks ----------
const numberOf = (v) => (v === "" || v === null || v === undefined ? null : Number(v));
function textProblems(f, existing) {
  if ("label" in f || !existing) { const l = clean(f.label); if (l.length < 2 || l.length > LABEL_MAX) return fail(`The name needs 2 to ${LABEL_MAX} characters.`, "label"); }
  if ("description" in f && clean(f.description).length > DESC_MAX) return fail(`The description can be at most ${DESC_MAX} characters.`, "description");
  return null;
}
function gradeProblems(actorId, f, existing) {
  const touched = ["level", "bandMin", "bandMax"].filter((k) => k in f);
  if (touched.some((k) => k !== "level") && !maySeeBands(actorId)) return fail("Only HR and Finance can see or change salary bands.", "bandMin");
  const level = "level" in f ? numberOf(f.level) : existing?.level ?? null;
  if (!existing || "level" in f) if (!Number.isInteger(level) || level < LEVEL.min || level > LEVEL.max) return fail(`The level is a whole number from ${LEVEL.min} to ${LEVEL.max}.`, "level");
  const lo = "bandMin" in f ? numberOf(f.bandMin) : existing?.bandMin ?? null, hi = "bandMax" in f ? numberOf(f.bandMax) : existing?.bandMax ?? null;
  for (const [k, v] of [["bandMin", lo], ["bandMax", hi]]) if (v !== null && (!Number.isFinite(v) || v < 0 || v > BAND_MAX || !Number.isInteger(v))) return fail("A band is a whole number of rupees, 0 or more.", k);
  if ((lo === null) !== (hi === null)) return fail("Give both ends of the band, or neither.", lo === null ? "bandMin" : "bandMax");
  if (lo !== null && lo > hi) return fail("The band's lowest figure can't be above its highest.", "bandMin");
  return null;
}
// a department's parent must exist and not lead back to the department itself
export function cycleProblem(code, parentCode, depts = getAllDepartments()) {
  if (!parentCode) return null;
  if (parentCode === code) return "A department can't be its own parent.";
  if (!depts.some((d) => d.code === parentCode)) return "That parent department doesn't exist.";
  const up = new Map(depts.map((d) => [d.code, d.parentCode ?? null]));
  const seen = new Set([code]);
  for (let at = parentCode; at; at = up.get(at) ?? null) { if (seen.has(at)) return "That would make a loop: the parent is already below this department."; seen.add(at); }
  return null;
}
function deptProblems(actorId, f, existing) {
  if ("parentCode" in f && f.parentCode) { const p = cycleProblem(existing?.code ?? "", f.parentCode); if (p) return fail(p, "parentCode"); }
  if ("headId" in f && f.headId) { const h = active(f.headId); if (!h) return fail("The head of department must be an active person.", "headId"); }
  if ("costCentreId" in f && f.costCentreId && f.costCentreId !== existing?.costCentreId) {
    const c = nbox("cost-centres").list.find((x) => x.id === f.costCentreId);
    if (!c || c.status !== "active") return fail("Choose an active cost centre.", "costCentreId");
  }
  return null;
}
const markUsed = (list, id) => { const b = nbox(list), e = b.list.find((x) => x.id === id); if (e && !e.usedEver) { e.usedEver = true; nsave(list, b); } };

// ---------- writes ----------
export function addEntry(actorId, list, f = {}, { quiet = false } = {}) {
  if (!mayEditList(actorId, list)) return fail(NOT_ALLOWED);
  if (!(list === "departments" || NEW_LISTS[list])) return fail(list === "offices" ? "Add an office on the Offices page: it needs its place on the map." : "This list is fixed in the app.");
  const code = clean(f.code).toUpperCase();
  const bad = textProblems(f, null);
  if (list === "departments") {
    if (bad) return bad;
    const p = deptProblems(actorId, f, null); if (p) return p;
    const r = addDepartment(actorId, { code, name: clean(f.label), head: f.headId ? (active(f.headId)?.name ?? "") : "", description: clean(f.description),
      ...(f.parentCode ? { parentCode: f.parentCode } : {}), ...(f.headId ? { headId: f.headId } : {}), ...(f.costCentreId ? { costCentreId: f.costCentreId } : {}), history: [stamp(actorId, "added")] });
    if (!r.ok) return r;
    if (f.costCentreId) markUsed("cost-centres", f.costCentreId);
    if (!quiet) audit(actorId, "md-entry-added", `departments ${code}`);
    return { ok: true, entry: entryFor(actorId, list, code) };
  }
  if (!CODE_RULE.test(code)) return fail("The code is 2 to 12 capital letters, digits or dashes, e.g. GR-A.", "code");
  const b = nbox(list);
  if (b.list.some((e) => e.code === code) || b.retired.includes(code)) return fail(`The code ${code} is already used (a code is never used twice).`, "code");
  if (bad) return bad;
  if (list === "grades") { const g = gradeProblems(actorId, f, null); if (g) return g; }
  const id = `${NEW_LISTS[list].prefix}${b.next}`;
  const e = { id, code, label: clean(f.label), description: clean(f.description), status: "active",
    ...(list === "grades" ? { level: numberOf(f.level), bandMin: numberOf(f.bandMin), bandMax: numberOf(f.bandMax) } : {}),
    createdAt: new Date().toISOString(), createdBy: actorId, usedEver: false, history: [stamp(actorId, "added")] };
  b.list.push(e); b.next += 1;
  if (!nsave(list, b)) return fail(SAVE_FAILED);
  if (!quiet) audit(actorId, "md-entry-added", `${list} ${id}`);
  return { ok: true, entry: entryFor(actorId, list, id) };
}

export function changeEntry(actorId, list, id, f = {}, { quiet = false } = {}) {
  if (!mayEditList(actorId, list)) return fail(NOT_ALLOWED);
  const cur = entryFor(actorId, list, id);
  if (!cur) return fail("That entry wasn't found.");
  if ("code" in f && clean(f.code).toUpperCase() !== cur.code) return fail("A code is set when the entry is made and never changes.", "code");
  if (list === "designations") {
    if (!("gradeId" in f)) return fail("Only the grade can be set on a designation.");
    const gid = f.gradeId || null;
    if (gid) { const g = nbox("grades").list.find((x) => x.id === gid); if (!g) return fail("That grade doesn't exist.", "gradeId"); if (g.status !== "active" && gid !== cur.fields.gradeId) return fail("Choose an active grade.", "gradeId"); }
    if (gid === cur.fields.gradeId) return { ok: true, entry: cur, changed: false };
    const d = dgbox(); const title = TITLES.get(id);
    if (gid) d.map[title] = gid; else delete d.map[title];
    d.history.push({ at: new Date().toISOString(), by: actorId, title, what: gid ? "grade set" : "grade cleared" });
    if (!save(DG_KEY, d)) return fail(SAVE_FAILED);
    if (gid) markUsed("grades", gid);
    if (!quiet) audit(actorId, "md-entry-changed", `designations ${id} fields: grade`);
    return { ok: true, entry: entryFor(actorId, list, id), changed: true };
  }
  if (!(list === "departments" || list === "offices" || NEW_LISTS[list])) return fail("This list is fixed in the app.");
  const bad = textProblems(f, cur); if (bad) return bad;
  const names = [];
  const touched = (k, now) => { if (k in f && JSON.stringify(now) !== JSON.stringify(cur[k] ?? cur.fields[k] ?? null)) names.push(k); };
  if ("label" in f && clean(f.label) !== cur.label) names.push("label");
  if ("description" in f && clean(f.description) !== cur.description) names.push("description");
  if (list === "offices") {
    if (names.some((n) => n !== "label")) return fail("Only the name of an office is changed here; use the Offices page for the rest.");
    if (!names.length) return { ok: true, entry: cur, changed: false };
    const r = updateOffice(actorId, id, { name: clean(f.label) }); if (!r.ok) return r;
    if (!quiet) audit(actorId, "md-entry-changed", `offices ${id} fields: label`);
    return { ok: true, entry: entryFor(actorId, list, id), changed: true };
  }
  if (list === "departments") {
    const p = deptProblems(actorId, f, getAllDepartments().find((d) => d.code === id)); if (p) return p;
    for (const k of ["parentCode", "headId", "costCentreId"]) if (k in f) touched(k, f[k] || null);
    if (!names.length) return { ok: true, entry: cur, changed: false };
    const raw = getAllDepartments().find((d) => d.code === id);
    const changes = {
      ...(names.includes("label") ? { name: clean(f.label) } : {}), ...(names.includes("description") ? { description: clean(f.description) } : {}),
      ...(names.includes("parentCode") ? { parentCode: f.parentCode || null } : {}),
      ...(names.includes("headId") ? { headId: f.headId || null, head: f.headId ? (active(f.headId)?.name ?? "") : "" } : {}),
      ...(names.includes("costCentreId") ? { costCentreId: f.costCentreId || null } : {}),
      history: [...(raw.history ?? []), stamp(actorId, "changed", names)],
    };
    const r = updateDepartment(actorId, id, changes); if (!r.ok) return r;
    if (names.includes("costCentreId") && f.costCentreId) markUsed("cost-centres", f.costCentreId);
    if (!quiet) audit(actorId, "md-entry-changed", `departments ${id} fields: ${names.join(", ")}`);
    return { ok: true, entry: entryFor(actorId, list, id), changed: true };
  }
  // grades, cost centres
  if (list === "grades") {
    const g = gradeProblems(actorId, f, { level: cur.fields.level, bandMin: cur.fields.bandMin ?? null, bandMax: cur.fields.bandMax ?? null }); if (g) return g;
    for (const k of ["level", "bandMin", "bandMax"]) if (k in f && numberOf(f[k]) !== (cur.fields[k] ?? null)) names.push(k);
  }
  if (!names.length) return { ok: true, entry: cur, changed: false };
  const b = nbox(list), e = b.list.find((x) => x.id === id);
  if (names.includes("label")) e.label = clean(f.label);
  if (names.includes("description")) e.description = clean(f.description);
  for (const k of ["level", "bandMin", "bandMax"]) if (names.includes(k)) e[k] = numberOf(f[k]);
  e.history.push(stamp(actorId, "changed", names));
  if (!nsave(list, b)) return fail(SAVE_FAILED);
  if (!quiet) audit(actorId, "md-entry-changed", `${list} ${id} fields: ${names.map((n) => (n === "bandMin" || n === "bandMax" ? "band" : n)).filter((n, i, a) => a.indexOf(n) === i).join(", ")}`);
  return { ok: true, entry: entryFor(actorId, list, id), changed: true };
}

export function setStatus(actorId, list, id, on) {
  if (!mayEditList(actorId, list)) return fail(NOT_ALLOWED);
  if (list === "designations" || !(list === "departments" || list === "offices" || NEW_LISTS[list])) return fail("This list is fixed in the app.");
  const cur = entryFor(actorId, list, id);
  if (!cur) return fail("That entry wasn't found.");
  const want = on ? "active" : "inactive";
  if (cur.status === want) return { ok: true, entry: cur, changed: false };
  if (list === "departments") {
    const raw = getAllDepartments().find((d) => d.code === id);
    const r = updateDepartment(actorId, id, { active: Boolean(on), history: [...(raw.history ?? []), stamp(actorId, want === "active" ? "switched on" : "switched off")] }); if (!r.ok) return r;
  } else if (list === "offices") {
    const r = on ? reactivateOffice(actorId, id) : deactivateOffice(actorId, id); if (!r.ok) return r;
  } else {
    const b = nbox(list), e = b.list.find((x) => x.id === id);
    e.status = want; e.history.push(stamp(actorId, want === "active" ? "switched on" : "switched off"));
    if (!nsave(list, b)) return fail(SAVE_FAILED);
  }
  audit(actorId, "md-entry-status", `${list} ${id} ${want}`);
  return { ok: true, entry: entryFor(actorId, list, id), changed: true };
}

export function deleteEntry(actorId, list, id) {
  if (!mayEditList(actorId, list)) return fail(NOT_ALLOWED);
  if (!NEW_LISTS[list]) return fail("This entry can't be deleted: switch it off instead.");
  const b = nbox(list), e = b.list.find((x) => x.id === id);
  if (!e) return fail("That entry wasn't found.");
  const cur = entryFor(actorId, list, id);
  if (cur.used > 0 || e.usedEver) return fail("This entry has been used, so it is never deleted. Switch it off instead.");
  b.list = b.list.filter((x) => x.id !== id); b.retired.push(e.code);
  if (!nsave(list, b)) return fail(SAVE_FAILED);
  audit(actorId, "md-entry-deleted", `${list} ${id}`);
  return { ok: true };
}

// ---------- the choices a picker may offer (wired pickers) ----------
// New choices: active entries only, plus the one a record already has (kept on old records).
export function choicesFor(list, keep = null) {
  if (list === "departments") return getAllDepartments().filter((d) => d.active !== false || d.code === keep).map((d) => [d.code, d.name]);
  if (list === "offices") return getOffices({ includeInactive: true }).filter((o) => o.active !== false || o.id === keep).map((o) => [o.id, o.name]);
  if (NEW_LISTS[list]) return nbox(list).list.filter((e) => e.status === "active" || e.id === keep).map((e) => [e.id, e.label]);
  return null;
}

// ---------- CSV export ----------
const COLUMNS = { departments: ["id", "code", "label", "description", "status", "parent", "costCentre"], grades: ["id", "code", "label", "description", "status", "level", "bandMin", "bandMax"],
  "cost-centres": ["id", "code", "label", "description", "status"], offices: ["id", "code", "label", "status", "type", "state"], designations: ["id", "code", "label", "department", "grade"] };
export function exportList(actorId, list) {
  const rows = entriesOf(actorId, list);
  if (!rows) return fail("You can't export this list.");
  const cols = COLUMNS[list] ?? ["id", "code", "label", "description", "status"];
  const cell = (e, c) => (c in e ? e[c] : c === "parent" ? e.fields.parentCode : c === "costCentre" ? e.fields.costCentreId : c === "grade" ? e.fields.gradeId : e.fields[c]);
  const shown = (list === "grades" && !maySeeBands(actorId)) ? cols.filter((c) => c !== "bandMin" && c !== "bandMax") : cols;
  const text = toCsv([shown, ...rows.map((e) => shown.map((c) => cell(e, c) ?? ""))]);
  audit(actorId, "md-exported", `${list} ${rows.length}`);
  return { ok: true, name: `master-data-${list}.csv`, text, count: rows.length };
}

// ---------- CSV import: a check first (writes nothing), then the same rows applied ----------
const hashOf = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); };
const signature = (actorId, list) => JSON.stringify(entriesOf(actorId, list).map((e) => [e.id, e.code, e.label, e.description, e.status, e.fields]));
export function previewImport(actorId, list, text) {
  if (!mayImport(actorId, list)) return fail("You can't import into this list.");
  const parsed = parseCsv(text);
  if (!parsed.ok) return fail(parsed.error);
  const [head, ...body] = parsed.records;
  if (!head) return fail("The file is empty.");
  const cols = head.cells.map((c) => clean(c).toLowerCase());
  if (!cols.includes("code") || !cols.includes("label")) return fail("The first row needs the columns code and label.");
  const at = (cells, name) => (cols.includes(name) ? clean(cells[cols.indexOf(name)]) : null);
  const have = new Map(entriesOf(actorId, list).map((e) => [e.code, e]));
  const retired = NEW_LISTS[list] ? nbox(list).retired : [];
  const seen = new Set(), rows = [];
  for (const rec of body) {
    const code = String(at(rec.cells, "code") ?? "").toUpperCase(), label = at(rec.cells, "label"), description = at(rec.cells, "description");
    const row = { row: rec.row, code, label, result: "", reason: "" };
    const refuse = (reason) => { row.result = "refused"; row.reason = reason; rows.push(row); };
    const idCol = at(rec.cells, "id");
    if (seen.has(code) && code) { refuse("The code appears twice in the file."); continue; }
    seen.add(code);
    const cur = have.get(code);
    if (idCol && !cur && [...have.values()].some((e) => e.id === idCol)) { refuse("A code never changes."); continue; }
    if (idCol && cur && cur.id !== idCol) { refuse("The id and the code don't match."); continue; }
    const f = { label, ...(description !== null ? { description } : {}) };
    if (list === "grades") for (const [k, c] of [["level", "level"], ["bandMin", "bandmin"], ["bandMax", "bandmax"]]) { const v = at(rec.cells, c); if (v !== null && v !== "") f[k] = v; }
    if (list === "departments") { const p = at(rec.cells, "parent"); if (p !== null && p !== "") f.parentCode = p.toUpperCase(); }
    if (cur) {
      const diffs = [];
      if (label !== cur.label) diffs.push("label");
      if (description !== null && description !== cur.description) diffs.push("description");
      for (const k of ["level", "bandMin", "bandMax"]) if (k in f && numberOf(f[k]) !== (cur.fields[k] ?? null)) diffs.push(k);
      if (f.parentCode !== undefined && f.parentCode !== (cur.fields.parentCode ?? null)) diffs.push("parentCode");
      const test = diffs.length ? checkChange(actorId, list, cur, f) : null;
      if (test) { refuse(test); continue; }
      row.result = diffs.length ? (diffs.includes("label") ? "changed label" : "changed") : "unchanged"; row.fields = diffs; rows.push(row); continue;
    }
    if (retired.includes(code)) { refuse("This code was used before and is never used twice."); continue; }
    const test = checkNew(actorId, list, { code, ...f });
    if (test) { refuse(test); continue; }
    row.result = "new"; rows.push(row);
  }
  const count = (r) => rows.filter((x) => x.result === r).length;
  const counts = { new: count("new"), changed: rows.filter((x) => x.result.startsWith("changed")).length, unchanged: count("unchanged"), refused: count("refused") };
  return { ok: true, list, rows, counts, token: hashOf(`${list}|${text}|${signature(actorId, list)}`), text };
}
function checkNew(actorId, list, f) {
  if (list === "departments") { if (!/^[A-Z]{2,4}$/.test(f.code)) return "A department code is 2 to 4 capital letters."; }
  else if (!CODE_RULE.test(f.code)) return "The code is 2 to 12 capital letters, digits or dashes.";
  const t = textProblems(f, null); if (t) return t.error;
  if (list === "grades") { const g = gradeProblems(actorId, f, null); if (g) return g.error; }
  if (list === "departments" && f.parentCode) { const p = cycleProblem(f.code, f.parentCode); if (p) return p; }
  return null;
}
function checkChange(actorId, list, cur, f) {
  const t = textProblems(f, cur); if (t) return t.error;
  if (list === "grades") { const g = gradeProblems(actorId, f, { level: cur.fields.level, bandMin: cur.fields.bandMin ?? null, bandMax: cur.fields.bandMax ?? null }); if (g) return g.error; }
  if (list === "departments" && f.parentCode) { const p = cycleProblem(cur.code, f.parentCode); if (p) return p; }
  return null;
}
export function applyImport(actorId, list, text, token) {
  const pre = previewImport(actorId, list, text);
  if (!pre.ok) return pre;
  if (token !== pre.token) return fail("The file or the list changed since the check. Check the file again.");
  const done = { new: 0, changed: 0, unchanged: 0, refused: 0 }, rows = [];
  const entries = new Map(entriesOf(actorId, list).map((e) => [e.code, e]));
  const parsed = parseCsv(text).records, cols = parsed[0].cells.map((c) => clean(c).toLowerCase());
  const at = (cells, name) => (cols.includes(name) ? clean(cells[cols.indexOf(name)]) : null);
  for (const r of pre.rows) {
    if (r.result === "refused") { done.refused += 1; rows.push(r); continue; }
    if (r.result === "unchanged") { done.unchanged += 1; rows.push(r); continue; }
    const rec = parsed.find((p) => p.row === r.row);
    const f = { label: r.label, ...(at(rec.cells, "description") !== null ? { description: at(rec.cells, "description") } : {}) };
    if (list === "grades") for (const [k, c] of [["level", "level"], ["bandMin", "bandmin"], ["bandMax", "bandmax"]]) { const v = at(rec.cells, c); if (v !== null && v !== "") f[k] = v; }
    if (list === "departments") { const p = at(rec.cells, "parent"); if (p) f.parentCode = p.toUpperCase(); }
    const res = r.result === "new" ? addEntry(actorId, list, { code: r.code, ...f }, { quiet: true }) : changeEntry(actorId, list, entries.get(r.code).id, f, { quiet: true });
    if (!res.ok) { done.refused += 1; rows.push({ ...r, result: "refused", reason: res.error }); continue; }
    if (r.result === "new") done.new += 1; else done.changed += 1;
    rows.push(r);
  }
  audit(actorId, "md-imported", `${list} new ${done.new}, changed ${done.changed}, unchanged ${done.unchanged}, refused ${done.refused}`);
  return { ok: true, list, rows, counts: done };
}

// the CSV a person can start from
export const IMPORT_TEMPLATES = {
  departments: "code,label,description,parent\r\nMKT,Marketing,Campaigns and brand,\r\n",
  grades: "code,label,description,level,bandMin,bandMax\r\nG1,Grade 1,Entry,1,,\r\n",
  "cost-centres": "code,label,description\r\nCC-100,Head office,\r\n",
};

// resets (tests and the demo reset)
export function resetMasterData() { for (const k of ["md-grades", "md-cost-centres", DG_KEY]) { try { localStorage.removeItem(`officeos:${k}`); } catch { /* none */ } } }