// data/md-quality.js (MD1): the Data quality report on the Master data page (docs/master-data.md). READ ONLY: it works out, when it is read,
// which active employees are missing something HR needs, and says where to fix it. It writes nothing (no store, no audit row, no "last run" time).
// Who: users:edit (HR, the Admin). People are named because HR already sees every employee. Bank details are a count only, never a number.
//   dataQuality(actorId) -> { activePeople, total, sections: [{ id, label, count, people: [{ id, name }] | null, fix, href }] } | null
import { load } from "../core/storage.js";
import { getUser, getAllUsers } from "./store.js";
import { hasPermission, permissionsOf } from "../config/roles.js";
import { employmentOf } from "./employment.js";
import { getOffices } from "./offices-store.js";

const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
export const mayOpenQualityReport = (actorId) => { const a = actorId ? getUser(actorId) : null; return Boolean(a) && a.status !== "inactive" && hasPermission(a, "users:edit"); };

const SECTIONS = [
  ["no-manager", "No reporting manager", "Open the person on the Users page and choose a reporting manager.", "users/users-list.html"],
  ["no-department", "No department", "Open the person on the Users page and choose a department.", "users/users-list.html"],
  ["no-designation", "No designation", "Open the person on the Users page and choose a designation.", "users/users-list.html"],
  ["no-joining-date", "No joining date", "Open the person on the Users page and fill in the joining date.", "users/users-list.html"],
  ["no-work-email", "No work email", "Open the person on the Users page and fill in the work email.", "users/users-list.html"],
  ["no-work-phone", "No work phone", "Open the person on the Users page and fill in the work phone.", "users/users-list.html"],
  ["no-probation-date", "Full-time with no probation or confirmation date", "Fill in the probation end or the confirmation date on the person's record.", "users/users-list.html"],
  ["no-contract-end", "Contract with no contract end date", "Fill in the contract end date on the person's record.", "users/users-list.html"],
  ["no-bank", "No bank details (a count only)", "Ask the person to add their bank details on My profile; Finance confirms them.", "users/users-list.html"],
  ["manager-inactive", "Reporting manager has left or is inactive", "Choose a new reporting manager for the person on the Users page.", "users/users-list.html"],
  ["manager-cycle", "Reporting managers go round in a circle", "Change one manager in the circle on the Users page.", "users/users-list.html"],
  ["duplicate-email", "Work email used by more than one person", "Correct the work email of one person on the Users page.", "users/users-list.html"],
  ["office-inactive", "Works from an office that is switched off", "Move the person to an active office on the Offices page, or switch the office on.", "company/offices.html"],
  ["no-permissions", "A role with no permissions", "Check the person's role and permission changes on the Roles page.", "access/roles-list.html"],
];

export function dataQuality(actorId) {
  if (!mayOpenQualityReport(actorId)) return null;
  const all = getAllUsers(), live = all.filter((u) => u.status !== "inactive"), byId = new Map(all.map((u) => [u.id, u]));
  const assigned = load("offices")?.assignments ?? {}, offices = new Map(getOffices({ includeInactive: true }).map((o) => [o.id, o]));
  const inCycle = (u) => { const seen = new Set([u.id]); for (let at = byId.get(u.reportingManagerId); at; at = byId.get(at.reportingManagerId)) { if (at.id === u.id) return true; if (seen.has(at.id)) return false; seen.add(at.id); } return false; };
  const emails = new Map();
  live.forEach((u) => { const e = clean(u.email).toLowerCase(); if (e) emails.set(e, [...(emails.get(e) ?? []), u.id]); });
  const test = {
    "no-manager": (u) => !u.reportingManagerId,
    "no-department": (u) => !u.department,
    "no-designation": (u) => !u.designation,
    "no-joining-date": (u) => !employmentOf(u.id)?.joiningDate,
    "no-work-email": (u) => !clean(u.email),
    "no-work-phone": (u) => !clean(u.workPhone),
    "no-probation-date": (u) => employmentOf(u.id)?.employmentType === "Full-time" && !u.probationEnd && !u.confirmationDate,
    "no-contract-end": (u) => employmentOf(u.id)?.employmentType === "Contract" && !u.contractEnd,
    "no-bank": (u) => !u.bankAccount,
    "manager-inactive": (u) => Boolean(u.reportingManagerId) && byId.get(u.reportingManagerId)?.status === "inactive",
    "manager-cycle": inCycle,
    "duplicate-email": (u) => (emails.get(clean(u.email).toLowerCase())?.length ?? 0) > 1,
    "office-inactive": (u) => offices.get(assigned[u.id])?.active === false,
    "no-permissions": (u) => Boolean(u.role) && permissionsOf(u).length === 0,
  };
  const sections = SECTIONS.map(([id, label, fix, href]) => {
    const hit = live.filter(test[id]);
    return { id, label, count: hit.length, people: id === "no-bank" ? null : hit.map((u) => ({ id: u.id, name: u.name })), fix, href };
  });
  return { activePeople: live.length, total: sections.reduce((n, s) => n + s.count, 0), sections };
}