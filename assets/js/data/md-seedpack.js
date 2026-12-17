// data/md-seedpack.js (MD1): the Seed pack, one JSON file that describes the COMPANY (not its people) for the server that will replace this
// browser build (docs/master-data.md "Seed pack format"). Admin only (settings:edit). Each download writes one audit row with counts only.
//   buildSeedPack(actorId) -> { ok, text, pack, counts, name } | { ok: false, error }     checkSeedPack(text) -> { ok, problems, counts }
// It holds: schemaVersion, the date, the master data lists (grade bands included: the file says so), the settings that define the company (company,
// formats, regions, workflows, notifications, leave policy, holidays, shift templates, pay rules, pay structure templates) and the role-permission matrix.
// It holds NO employee, no record, no file, no bank detail, no password data: heads of departments, who changed what, a person's office or pay
// structure, and the company logo's file are left out. checkSeedPack() reads the text again, checks the version and the counts, and refuses a
// pack that carries a person's id or e-mail or a forbidden field name.
import { load } from "../core/storage.js";
import { ROLES, ROLE_KEYS } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";
import { getAllDepartments } from "./store.js";
import { getOffices } from "./offices-store.js";
import { getAllHolidays } from "./holidays.js";
import { getShifts } from "./shifts-store.js";
import { payTemplates } from "./pay-structure.js";
import { DESIGNATIONS } from "./users.js";
import { LIST_KEYS, entriesOf, maySeedPack, listLabel } from "./master-data.js";

export const SEED_SCHEMA = 1, SEED_KIND = "officeos-seed-pack";
export const SEED_WARNING = "This file holds salary bands (grades). Keep it confidential.";
// field names that identify a person or hold a secret: dropped everywhere while the pack is built, and refused by the check
const DROP = ["setBy", "by", "by_name", "createdBy", "recordedBy", "verifiedBy", "verifiedByName", "actorId", "userId", "head", "headId", "history", "audit", "assignments",
  "people", "regimes", "declarations", "data", "keyHash", "passwordHash", "password", "pan", "bankAccount", "bankAccountLast4", "salary", "email", "personalEmail", "phone"];
const FORBIDDEN = new Set(["password", "passwordHash", "keyHash", "bankAccount", "bankAccountLast4", "pan", "ifsc", "personalEmail", "salary", "users", "employees", "setBy", "createdBy", "userId", "headId", "assignments"]);
const PERSON = /\bEMP-\d+\b|[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/;

const bare = (v) => {
  if (Array.isArray(v)) return v.map(bare);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).filter(([k]) => !DROP.includes(k)).map(([k, x]) => [k, bare(x)]));
  return v;
};
const stored = (key) => { const b = load(key); return b ? bare(b) : null; };

export function buildSeedPack(actorId, now = Date.now()) {
  if (!maySeedPack(actorId)) return { ok: false, error: "Only an Admin can download the seed pack." };
  const rows = (list) => entriesOf(actorId, list);
  const masterData = {
    departments: getAllDepartments().map((d) => ({ id: d.code, code: d.code, label: d.name, description: d.description ?? "", status: d.active === false ? "inactive" : "active", parentCode: d.parentCode ?? null, costCentreId: d.costCentreId ?? null })),
    designations: DESIGNATIONS.map((d) => { const e = rows("designations").find((x) => x.label === d.title); return { id: e.id, code: e.code, label: d.title, department: d.department, gradeId: e.fields.gradeId }; }),
    grades: rows("grades").map((e) => ({ id: e.id, code: e.code, label: e.label, description: e.description, status: e.status, level: e.fields.level, bandMin: e.fields.bandMin ?? null, bandMax: e.fields.bandMax ?? null })),
    offices: getOffices({ includeInactive: true }).map((o) => ({ id: o.id, code: o.id, label: o.name, status: o.active === false ? "inactive" : "active", type: o.type, state: o.state ?? null, address: o.address, lat: o.lat, lng: o.lng, radiusM: o.radiusM, regionPack: load("region-settings")?.offices?.[o.id] ?? null })),
    costCentres: rows("cost-centres").map((e) => ({ id: e.id, code: e.code, label: e.label, description: e.description, status: e.status })),
    fixedLists: Object.fromEntries(LIST_KEYS.filter((l) => !["departments", "designations", "grades", "offices", "cost-centres"].includes(l)).map((l) => [l, { label: listLabel(l), entries: rows(l).map((e) => ({ code: e.code, label: e.label })) }])),
  };
  const company = stored("company-settings");
  if (company?.values) company.values.logo = null;
  const settings = {
    company, format: stored("format-settings"), region: stored("region-settings"), workflow: stored("workflow-settings"), notification: stored("notification-settings"),
    leavePolicy: stored("leave-policy"), holidays: bare(getAllHolidays()), shiftTemplates: bare(getShifts({ includeInactive: true })),
    payRules: (() => { const b = load("pay-rules"); return b ? bare({ added: b.added ?? [], settings: b.settings ?? {} }) : null; })(), payStructureTemplates: bare(payTemplates()),
  };
  const roles = { matrix: Object.fromEntries(ROLE_KEYS.map((k) => [k, [...ROLES[k].permissions]])) };
  const pack = { schemaVersion: SEED_SCHEMA, kind: SEED_KIND, createdOn: new Date(now + 330 * 60000).toISOString().slice(0, 10), warning: SEED_WARNING, masterData, settings, roles, counts: countsOf({ masterData, settings, roles }) };
  const text = JSON.stringify(pack, null, 2);
  logEvent({ actorId, kind: "md-seedpack-downloaded", detail: `lists ${pack.counts.lists}, entries ${pack.counts.entries}, settings ${pack.counts.settings}, roles ${pack.counts.roles}` }, now);
  return { ok: true, text, pack, counts: pack.counts, name: `seed-pack-${pack.createdOn}.json` };
}

function countsOf(p) {
  const md = p.masterData, fixed = Object.values(md.fixedLists ?? {});
  return { lists: 5 + fixed.length, entries: md.departments.length + md.designations.length + md.grades.length + md.offices.length + md.costCentres.length + fixed.reduce((n, l) => n + l.entries.length, 0),
    departments: md.departments.length, designations: md.designations.length, grades: md.grades.length, offices: md.offices.length, costCentres: md.costCentres.length,
    settings: Object.values(p.settings).filter((v) => v !== null).length, roles: Object.keys(p.roles.matrix).length, permissions: new Set(Object.values(p.roles.matrix).flat()).size };
}

// reads the text again; never writes
export function checkSeedPack(text) {
  let pack;
  try { pack = JSON.parse(text); } catch { return { ok: false, problems: ["The file is not valid JSON."], counts: null }; }
  const problems = [];
  if (pack?.kind !== SEED_KIND) problems.push("This is not a seed pack.");
  if (pack?.schemaVersion !== SEED_SCHEMA) problems.push(`The schema version is ${pack?.schemaVersion ?? "missing"}; this build writes ${SEED_SCHEMA}.`);
  if (!pack?.masterData || !pack?.settings || !pack?.roles?.matrix) problems.push("A part is missing: master data, settings or roles.");
  if (!problems.length) {
    const now = countsOf(pack);
    for (const k of Object.keys(now)) if (pack.counts?.[k] !== now[k]) problems.push(`The count "${k}" says ${pack.counts?.[k] ?? "nothing"} but the file holds ${now[k]}.`);
    const walk = (v, path) => {
      if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
      else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) { if (FORBIDDEN.has(k)) problems.push(`A forbidden field "${k}" is at ${path}.`); walk(x, `${path}.${k}`); }
      else if (typeof v === "string" && PERSON.test(v)) problems.push(`A person's id or e-mail is at ${path}.`);
    };
    walk({ masterData: pack.masterData, settings: pack.settings, roles: pack.roles }, "pack");
  }
  return { ok: problems.length === 0, problems: problems.slice(0, 20), counts: pack?.counts ?? null, schemaVersion: pack?.schemaVersion ?? null };
}