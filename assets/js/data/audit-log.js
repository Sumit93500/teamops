// data/audit-log.js (AD1, 2026-12-15): the Audit log page's reading of the one audit store (data/audit-trail.js; docs/admin-reports-audit.md).
// Read only: nothing here changes or deletes a row, and there is no code path that does (the only writes are the two new rows below).
// WHO: a holder of audit:view. The whole log needs settings:edit too (the Admin). Anyone else with audit:view (HR, or a person granted it)
// sees only rows about a person whose kind is not in the Admin area (kinds this code doesn't know are hidden from them).
//   mayOpenAuditLog(actorId)   mayExportAudit(actorId) (audit:view + users:view + reports:export: HR and the Admin)
//   auditRows(actorId, filters) -> { ok, rows (newest first), total (rows the viewer may see), full, options: { actors, people, kinds } }
//   logCheck(actorId) -> { rows, first, last, gaps: [days with no rows between the first and last day] }   information only
//   recordAuditView(actorId, filters)        writes "audit-viewed" (the filters used, never a result)
//   auditCsv(actorId, filters) -> { ok, name, count, text }   writes "audit-exported"
// Filters: { from, to (YYYY-MM-DD, local days; "" = no bound), actorId ("" any, "system" nobody signed in), userId (the person concerned),
// kind ("" any, a kind, or "area:<name>"), q (in the action's words or the detail) }. With from and to undefined: the last 7 days.
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { AUDIT_LABEL, AUDIT_KINDS, allEvents, logEvent } from "./audit-trail.js";
import { localDay, todayLocal } from "./approvers.js";
import { dayNumber, isoFromDayNumber } from "./holidays.js";
import { toCsv } from "./csv.js";

export const AREAS = ["People", "Sign-in", "Attendance", "Leave", "Money", "Documents", "Performance", "Engagement", "Helpdesk and learning", "Assets and IT", "Tasks and news", "Admin", "Other"];
// the first rule that matches a kind gives its area
const RULES = [
  ["Admin", /^(integration-|workflow-|notification-|company-settings-changed|attendance-source-|rec-settings-changed|approval-rules-changed|job-rules-changed|reminder-rules-changed|travel-policy-changed|region-settings-changed|calendar-setting-changed|nova-voice-changed|festival-themes-changed|helpdesk-settings-changed|exit-settings-changed|place-settings-changed|it-sla-changed|depreciation-changed|letter-template-set|checklist-template-set|import-|export-|inventory-imported|it-override|report-|audit-|md-)/],
  ["Sign-in", /^(account-created|link-used|password-|reset-|temp-issued|signin|locked|unlocked|disabled|enabled)/],
  ["People", /^(field-|change-|job-change|onboarding-|exit-|delegation-|people-manager-set|approval-escalated|letter-|my-document-|rec-)/],   // RC1: rec-
  ["Attendance", /^(day-fix-|shift-|attendance-|place-|visit-)/],
  ["Money", /^(travel-|advance-|mileage-|petty-|budget-|payroll-|payitem-|settlement-|tally-)/],
  ["Documents", /^(file-|company-document-|document-|policy-)/],   // PL1: policy-
  ["Performance", /^(perf-|goal-|oneonone-|feedback-|self-review-)/],
  ["Engagement", /^(engagement-|wish-)/],   // Round B (CE1): wish-sent
  ["Helpdesk and learning", /^(helpdesk-|kb-|course-|training-)/],
  ["Assets and IT", /^(stock-|asset-|vendor-|it-|licence-|seat-)/],
  ["Tasks and news", /^(task-|announcement-|nova-action$)/],   // NV2: an action confirmed in Nova
  ["Admin", /^leave-rules-changed$/],   // FIN: the leave rules are a setting
  ["Leave", /^(short-leave-|cancel-|leave-)/],   // QA-FIX 41: leave-sent ... (leave-rules-changed is matched above, as Admin)
  ["Money", /^claim-/],   // QA-FIX 41
  ["Attendance", /^correction-/],   // QA-FIX 41 (shift-assigned ... are Attendance by the rule above)   // FIN: short leave; cancel-* is an approved leave or claim being cancelled (the row says which)
];
export const areaOf = (kind) => (AUDIT_KINDS.includes(kind) ? RULES.find(([, re]) => re.test(kind))?.[0] ?? "Other" : "Other");
export const labelOf = (kind) => AUDIT_LABEL[kind] ?? kind;

/** @returns {import("./types.js").Fail} */
const fail = (error) => ({ ok: false, error });
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
export const mayOpenAuditLog = (actorId) => { const u = active(actorId); return Boolean(u && hasPermission(u, "audit:view")); };
export const seesWholeLog = (actorId) => mayOpenAuditLog(actorId) && hasPermission(active(actorId), "settings:edit");
export const mayExportAudit = (actorId) => { const u = active(actorId); return Boolean(u && ["audit:view", "users:view", "reports:export"].every((p) => hasPermission(u, p))); };

const nameOf = (id) => (id ? getUser(id)?.name ?? id : "");
const actorName = (id) => (id ? nameOf(id) : "Not signed in");
// every row the viewer may see, newest first
function visible(actorId) {
  const all = allEvents();
  return seesWholeLog(actorId) ? all : all.filter((e) => e.userId && AUDIT_KINDS.includes(e.kind) && areaOf(e.kind) !== "Admin");
}
const toRow = (e) => ({ id: e.id, at: e.at, date: localDay(e.at), actorId: e.actorId, actor: actorName(e.actorId), userId: e.userId, person: nameOf(e.userId), kind: e.kind, label: labelOf(e.kind), area: areaOf(e.kind), detail: e.detail });

export function cleanAuditFilters(given = {}) {
  const today = todayLocal();
  const text = (k) => String(given[k] ?? "").trim();
  const open = given.from === undefined && given.to === undefined;
  return { from: open ? isoFromDayNumber(dayNumber(today) - 6) : text("from"), to: open ? today : text("to"), actorId: text("actorId"), userId: text("userId"), kind: text("kind"), q: text("q") };
}
function matches(row, f) {
  if (f.from && row.date < f.from) return false;
  if (f.to && row.date > f.to) return false;
  if (f.actorId && (f.actorId === "system" ? row.actorId : row.actorId !== f.actorId)) return false;
  if (f.userId && row.userId !== f.userId) return false;
  if (f.kind && (f.kind.startsWith("area:") ? row.area !== f.kind.slice(5) : row.kind !== f.kind)) return false;
  if (f.q) { const q = f.q.toLowerCase(); if (!row.label.toLowerCase().includes(q) && !row.detail.toLowerCase().includes(q)) return false; }
  return true;
}
const byName = (a, b) => a.label.localeCompare(b.label);
const newestFirst = (a, b) => b.at.localeCompare(a.at) || Number(b.id.slice(3)) - Number(a.id.slice(3));

export function auditRows(actorId, filters = {}) {
  if (!mayOpenAuditLog(actorId)) return fail("You can't open the audit log.");
  const all = visible(actorId).map(toRow).sort(newestFirst);
  const f = cleanAuditFilters(filters);
  const ids = (k) => [...new Set(all.map((r) => r[k]).filter(Boolean))].map((v) => ({ value: v, label: nameOf(v) })).sort(byName);
  const kinds = [...new Set(all.map((r) => r.kind))].map((k) => ({ value: k, label: labelOf(k), area: areaOf(k) })).sort(byName);
  return {
    ok: true, rows: all.filter((r) => matches(r, f)), total: all.length, full: seesWholeLog(actorId), filters: f,
    options: { actors: [...ids("actorId"), ...(all.some((r) => !r.actorId) ? [{ value: "system", label: "Not signed in" }] : [])], people: ids("userId"), kinds },
  };
}

export function logCheck(actorId) {
  if (!mayOpenAuditLog(actorId)) return null;
  const events = visible(actorId);
  if (!events.length) return { rows: 0, first: null, last: null, gaps: [] };
  const times = events.map((e) => e.at).sort();
  const days = new Set(events.map((e) => localDay(e.at)));
  const first = dayNumber(localDay(times[0])), last = dayNumber(localDay(times[times.length - 1]));
  const gaps = [];
  for (let d = first + 1; d < last; d += 1) { const iso = isoFromDayNumber(d); if (!days.has(iso)) gaps.push(iso); }
  return { rows: events.length, first: times[0], last: times[times.length - 1], gaps };
}

// the filters in words for the audit detail: ids and dates; the words searched for are not kept
const filterWords = (f) => [f.from || f.to ? `from ${f.from || "the start"} to ${f.to || "today"}` : "all dates", f.actorId && `actor ${f.actorId}`, f.userId && `person ${f.userId}`,
  f.kind && `kind ${f.kind}`, f.q && "a text search"].filter(Boolean).join("; ");

export function recordAuditView(actorId, filters = {}, now = Date.now()) {
  if (!mayOpenAuditLog(actorId)) return fail("You can't open the audit log.");
  logEvent({ actorId, kind: "audit-viewed", detail: filterWords(cleanAuditFilters(filters)) }, now);
  return { ok: true };
}

const stamp = (iso) => { const d = new Date(iso), p = (n) => String(n).padStart(2, "0"); return `${localDay(iso)} ${p(d.getHours())}:${p(d.getMinutes())}`; };
// Round B: the page's ONE Export menu feeds its CSV the rows its table shows (ids, in that order) and the table's columns it hid (hidden: the
// table's keys at, actor, person, label (Action and Area), detail). Without them: every row the filters leave, every column, as before.
const CSV_COLS = [["at", "When", (x) => stamp(x.at)], ["actor", "Who", (x) => x.actor], ["person", "Whom it concerns", (x) => x.person], ["label", "Action", (x) => x.label],
  ["label", "Area", (x) => x.area], ["detail", "Detail", (x) => x.detail]];
export function auditCsv(actorId, filters = {}, now = Date.now(), { ids = null, hidden = [] } = {}) {
  if (!mayExportAudit(actorId) || !mayOpenAuditLog(actorId)) return fail("You can't export the audit log.");
  const r = auditRows(actorId, filters);
  const byId = new Map(r.rows.map((x) => [x.id, x]));
  const rows = ids ? ids.map((id) => byId.get(id)).filter(Boolean) : r.rows;
  const cols = CSV_COLS.filter(([k]) => !hidden.includes(k));
  const text = toCsv([cols.map((c) => c[1]), ...rows.map((x) => cols.map((c) => c[2](x)))]);
  logEvent({ actorId, kind: "audit-exported", detail: `${rows.length} rows; ${filterWords(r.filters)}` }, now);
  return { ok: true, name: "audit-log.csv", count: rows.length, text };
}