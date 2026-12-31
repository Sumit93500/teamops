// data/report-catalog.js (AD1, 2026-12-15): the Admin's report catalog (docs/admin-reports-audit.md). Lists every definition in data/reports.js
// (new ones appear by themselves), says who can run each today and when its catalog settings last changed, and switches three things: enabled,
// recommended and the label a group is shown with. It can't change a report's permission or scope.
// Every change writes an audit row with the report id or group and the new state only. "Last changed" is read from those rows.
// For holders of settings:edit (the Admin); everyone else gets null or a refusal.
import { getUser } from "./store.js";
import { hasPermission, ROLES, ROLE_KEYS } from "../config/roles.js";
import { logEvent, allEvents } from "./audit-trail.js";
import { reportDefinitions, reportAccess, REPORT_GROUPS } from "./reports.js";
import { catalogSettings, writeCatalog } from "./report-settings.js";

export const MAX_LABEL = 40;
/** @returns {import("./types.js").Fail} */
const fail = (error) => ({ ok: false, error });
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
export const mayManageCatalog = (actorId) => { const u = active(actorId); return Boolean(u && hasPermission(u, "settings:edit")); };

const CATALOG_KINDS = ["report-disabled", "report-enabled", "report-recommended", "report-unrecommended", "report-group-renamed"];
// the newest catalog row about this report, or about its group's name: { at, by (name) } or null
function lastChanged(events, def) {
  const e = events.find((x) => CATALOG_KINDS.includes(x.kind) && (x.detail === `report ${def.id}` || x.detail === `group ${def.group}`));
  return e ? { at: e.at, by: getUser(e.actorId)?.name ?? "" } : null;
}

// who can run it today: { everyone: people with the permission, roles: their role names, team: managers who may run it over their direct reports only }
function whoCanRun(id) {
  const { everyone, team } = reportAccess(id);
  const has = new Set(everyone.map((u) => getUser(u)?.role));
  return { everyone: everyone.length, team: team.length, people: everyone.length + team.length, roles: ROLE_KEYS.filter((k) => has.has(k)).map((k) => ROLES[k].label) };
}

export function catalogFor(actorId) {
  if (!mayManageCatalog(actorId)) return null;
  const s = catalogSettings(), events = allEvents();
  return reportDefinitions().map((d) => ({
    id: d.id, title: d.title, about: d.about, group: d.group, groupLabel: s.groupNames[d.group] ?? d.group,
    permission: d.permission, alsoForReports: Boolean(d.alsoForReports), ...(d.alsoForOpenings ? { alsoForOpenings: true } : {}),
    enabled: !s.disabled.includes(d.id), recommended: s.recommended.includes(d.id),
    who: whoCanRun(d.id), lastChanged: lastChanged(events, d),
  }));
}
export function catalogGroups(actorId) {
  if (!mayManageCatalog(actorId)) return null;
  const s = catalogSettings();
  return REPORT_GROUPS.map((g) => ({ group: g, label: s.groupNames[g] ?? g, renamed: Boolean(s.groupNames[g]) }));
}

function change(actorId, apply, kind, detail, now) {
  const s = catalogSettings();
  if (!apply(s)) return { ok: true, changed: false };
  if (!writeCatalog(s, actorId, now)) return fail("Couldn't save. Browser storage may be full or disabled.");
  logEvent({ actorId, kind, detail }, now);
  return { ok: true, changed: true };
}
function check(actorId, id) {
  if (!mayManageCatalog(actorId)) return fail("Only an Admin can change the report catalog.");
  return reportDefinitions().some((d) => d.id === id) ? null : fail("That report wasn't found.");
}
const toggle = (list, id, on) => { const has = list.includes(id); if (has === on) return false; if (on) list.push(id); else list.splice(list.indexOf(id), 1); return true; };

export function setReportEnabled(actorId, id, enabled, now = Date.now()) {
  return check(actorId, id) ?? change(actorId, (s) => toggle(s.disabled, id, !enabled), enabled ? "report-enabled" : "report-disabled", `report ${id}`, now);
}
export function setReportRecommended(actorId, id, recommended, now = Date.now()) {
  return check(actorId, id) ?? change(actorId, (s) => toggle(s.recommended, id, Boolean(recommended)), recommended ? "report-recommended" : "report-unrecommended", `report ${id}`, now);
}
// the label a group is shown with; empty (or its own name) goes back to the built-in one
export function renameGroup(actorId, group, label, now = Date.now()) {
  if (!mayManageCatalog(actorId)) return fail("Only an Admin can change the report catalog.");
  if (!REPORT_GROUPS.includes(group)) return fail("That group wasn't found.");
  const text = String(label ?? "").trim().replace(/\s+/g, " ");
  const next = text === group ? "" : text;
  if (next.length > MAX_LABEL) return fail(`A group name can be at most ${MAX_LABEL} characters.`);
  const s = catalogSettings();
  if (next && REPORT_GROUPS.some((g) => g !== group && (s.groupNames[g] ?? g).toLowerCase() === next.toLowerCase())) return fail("Another group already has that name.");
  return change(actorId, (x) => {
    if ((x.groupNames[group] ?? "") === next) return false;
    if (next) x.groupNames[group] = next; else delete x.groupNames[group];
    return true;
  }, "report-group-renamed", `group ${group}`, now);
}