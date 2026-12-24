// data/directory.js (CD1, 2026-12-11): the people directory (docs/calendar-directory-reports.md). Nothing is stored.
// Who it lists: every ACTIVE person, to every active person signed in (the page needs a profile, nothing else). HR and the Admin (users:view)
// may also include inactive people, filter by employment type and see it as a column; for everyone else those are ignored.
// What a row holds is fixed here, by construction: name, designation, department, office, reporting manager, work email, work phone (OX1; and, for HR only,
// employment type and status). A personal phone or email, an address, a date of birth, a bank detail, an ID, pay: never. The record's
// "phone" is the person's own contact (store.js OWN_CONTACT_FIELDS) and is never listed; only "workPhone", which HR sets on the form, is.
// "linkable" says whether the viewer may open that person's profile page (employee-record.js profileLinkable): a card links only then.
// CSV: HR and the Admin only (export:employees), the same columns in the same order as the table.
//
//   DIRECTORY_COLUMNS  directoryRows(viewerId, { q, department, office, designation, employmentType, includeInactive, sort, dir }) -> [row] | null
//   directoryChoices(viewerId) -> { departments, offices, designations, employmentTypes }   mayIncludeInactive(viewerId)   mayExportDirectory(viewerId)
//   directoryCsv(viewerId, opts) -> { ok, name, text } | { ok: false, error }
import { getAllUsers, getUser, getAllDepartments } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { managerOf } from "./reporting.js";
import { profileLinkable } from "./employee-record.js";
import { getOffices, officeOf } from "./offices-store.js";
import { EMPLOYMENT_TYPES } from "./employment.js";
import { toCsv } from "./csv.js";

export const DIRECTORY_COLUMNS = [
  { key: "name", label: "Name" }, { key: "designation", label: "Designation" }, { key: "department", label: "Department" }, { key: "office", label: "Office" },
  { key: "manager", label: "Reports to" }, { key: "email", label: "Work email" }, { key: "workPhone", label: "Work phone" },
];
const HR_COLUMNS = [{ key: "employmentType", label: "Employment type" }, { key: "status", label: "Status" }];
export const STATUS_WORDS = { active: "Active", "on-leave": "On leave", inactive: "Inactive" };
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const isPeople = (viewer) => Boolean(viewer) && hasPermission(viewer, "users:view");
export const mayIncludeInactive = (viewerId) => isPeople(active(viewerId));
export const mayExportDirectory = (viewerId) => { const v = active(viewerId); return Boolean(v) && hasPermission(v, "export:employees"); };
export const directoryColumns = (viewerId) => (mayIncludeInactive(viewerId) ? [...DIRECTORY_COLUMNS, ...HR_COLUMNS] : DIRECTORY_COLUMNS);

const officeName = (u) => officeOf(u.id)?.name ?? u.location ?? "";
export function directoryRows(viewerId, { q = "", department = "", office = "", designation = "", employmentType = "", includeInactive = false, sort = "name", dir = "asc" } = {}) {
  const v = active(viewerId);
  if (!v) return null;
  const hr = isPeople(v);
  const depts = new Map(getAllDepartments().map((d) => [d.code, d.name]));
  const byId = new Map(getAllUsers().map((u) => [u.id, u]));
  const needle = String(q ?? "").trim().toLowerCase();
  const rows = [];
  for (const u of byId.values()) {
    if (u.status === "inactive" && !(hr && includeInactive)) continue;
    const mid = managerOf(u.id);
    const row = { id: u.id, name: u.name, designation: u.designation ?? "", department: depts.get(u.department) ?? u.department ?? "", departmentCode: u.department ?? "",
      office: officeName(u), manager: mid ? byId.get(mid)?.name ?? "" : "", managerId: mid ?? null, email: u.email ?? "", workPhone: u.workPhone ?? "", linkable: profileLinkable(v.id, u.id) };
    if (hr) { row.employmentType = u.employmentType ?? ""; row.status = u.status ?? "active"; }
    if (department && row.departmentCode !== department) continue;
    if (office && row.office !== office) continue;
    if (designation && row.designation !== designation) continue;
    if (hr && employmentType && row.employmentType !== employmentType) continue;
    if (needle && !`${row.name} ${row.designation} ${row.department} ${row.office} ${row.manager} ${row.email} ${row.workPhone}`.toLowerCase().includes(needle)) continue;
    rows.push(row);
  }
  const key = DIRECTORY_COLUMNS.concat(HR_COLUMNS).some((c) => c.key === sort) ? sort : "name";
  const sign = dir === "desc" ? -1 : 1;
  return rows.sort((a, b) => sign * String(a[key] ?? "").localeCompare(String(b[key] ?? "")) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

export function directoryChoices(viewerId) {
  const v = active(viewerId);
  if (!v) return { departments: [], offices: [], designations: [], employmentTypes: [] };
  const rows = directoryRows(viewerId, { includeInactive: false }) ?? [];
  const seen = new Map(rows.map((r) => [r.departmentCode, r.department]));
  return {
    departments: [...seen].map(([code, name]) => ({ code, name })).sort((a, b) => a.name.localeCompare(b.name)),
    offices: [...new Set([...getOffices().map((o) => o.name), ...rows.map((r) => r.office)].filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    designations: [...new Set(rows.map((r) => r.designation).filter(Boolean))].sort((a, b) => a.localeCompare(b)),
    employmentTypes: isPeople(v) ? [...EMPLOYMENT_TYPES] : [],
  };
}

// Round B: the page's ONE Export menu feeds its CSV the rows its table shows (ids, in that order) and leaves out the columns hidden there
// (keys: the columns shown; a column the table never draws, such as Work phone, stays). Without them: every row, every column, as before.
export function directoryCsv(viewerId, opts = {}, { ids = null, hidden = [] } = {}) {
  if (!mayExportDirectory(viewerId)) return { ok: false, error: "Only HR or an Admin can export the directory." };
  const cols = directoryColumns(viewerId).filter((c) => !hidden.includes(c.key));
  const all = directoryRows(viewerId, opts) ?? [];
  const byId = new Map(all.map((r) => [r.id, r]));
  const rows = ids ? ids.map((id) => byId.get(id)).filter(Boolean) : all;
  return { ok: true, name: "directory.csv", count: rows.length, text: toCsv([cols.map((c) => c.label), ...rows.map((r) => cols.map((c) => r[c.key] ?? ""))]) };
}