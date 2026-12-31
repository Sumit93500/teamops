// data/report-views.js (AD1, 2026-12-15): saved report views (docs/admin-reports-audit.md). A view is settings only: which of the report's own
// columns, in which order, and the filter values; never a row. Running a view runs the report for the viewer, so their scope and permission
// apply as always.
//   "officeos:report-views" { version: 1, next, list: [{ id "RV-n", reportId, name, columns [keys], filters, shareWith (a role key | null),
//                             ownerId, savedAt }] }
// Who sees a view: its owner, and (when shared) people with that role, in both cases only while they can run the report. Only the owner changes
// or deletes it (an Admin included).
//   viewsFor(userId, reportId) -> [{ ...view, mine, ownerName }]     saveView(userId, { id?, reportId, name, columns, filters, shareWith })
//   deleteView(userId, id)
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { ROLES, ROLE_KEYS } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";
import { reportsFor } from "./reports.js";

export const MAX_NAME = 40;
const KEY = "report-views";
/** @returns {import("./types.js").Fail} */
const fail = (error) => ({ ok: false, error });
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
export const shareOptions = () => ROLE_KEYS.map((k) => ({ value: k, label: ROLES[k].label }));

function read() {
  const b = load(KEY);
  return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] };
}
const copy = (v) => ({ ...v, columns: [...v.columns], filters: { ...v.filters } });
// the report as this person may run it (null when they can't, or it is turned off)
const reportOf = (userId, reportId) => reportsFor(userId).find((r) => r.id === reportId) ?? null;

export function viewsFor(userId, reportId) {
  const u = active(userId);
  if (!u || !reportOf(userId, reportId)) return [];
  return read().list.filter((v) => v.reportId === reportId && (v.ownerId === u.id || v.shareWith === u.role))
    .map((v) => ({ ...copy(v), mine: v.ownerId === u.id, ownerName: getUser(v.ownerId)?.name ?? "" }))
    .sort((a, b) => Number(b.mine) - Number(a.mine) || a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

export function saveView(userId, { id = null, reportId, name, columns, filters = {}, shareWith = null } = {}, now = Date.now()) {
  const u = active(userId), def = u ? reportOf(userId, reportId) : null;
  if (!def) return fail("You can't save a view of this report.");
  const box = read();
  const old = id ? box.list.find((v) => v.id === id) : null;
  if (id && (!old || old.ownerId !== u.id || old.reportId !== reportId)) return fail("Only the person who saved a view can change it.");
  const title = String(name ?? "").trim().replace(/\s+/g, " ");
  if (!title) return fail("Give the view a name.");
  if (title.length > MAX_NAME) return fail(`A view's name can be at most ${MAX_NAME} characters.`);
  if (box.list.some((v) => v.ownerId === u.id && v.reportId === reportId && v.id !== id && v.name.toLowerCase() === title.toLowerCase())) return fail("You already have a view with that name.");
  if (!Array.isArray(columns) || columns.length === 0) return fail("Choose at least one column.");
  const keys = def.columns.map((c) => c.key);
  if (columns.some((k) => !keys.includes(k)) || new Set(columns).size !== columns.length) return fail("A view can only use this report's own columns, once each.");
  const share = shareWith || null;
  if (share !== null && !ROLE_KEYS.includes(share)) return fail("That role wasn't found.");
  const clean = Object.fromEntries(def.filters.map((x) => [x.key, String(filters?.[x.key] ?? "").trim()]));
  const view = { id: old?.id ?? `RV-${box.next}`, reportId, name: title, columns: [...columns], filters: clean, shareWith: share, ownerId: u.id, savedAt: new Date(now).toISOString() };
  if (old) box.list[box.list.indexOf(old)] = view; else { box.list.push(view); box.next += 1; }
  if (!save(KEY, box)) return fail("Couldn't save. Browser storage may be full or disabled.");
  logEvent({ actorId: u.id, kind: "report-view-saved", detail: `view ${view.id} of report ${reportId}` }, now);
  if (share && share !== old?.shareWith) logEvent({ actorId: u.id, kind: "report-view-shared", detail: `view ${view.id} of report ${reportId} shared with ${share}` }, now);
  return { ok: true, view: copy(view) };
}

export function deleteView(userId, id, now = Date.now()) {
  const u = active(userId);
  const box = read();
  const old = box.list.find((v) => v.id === id);
  if (!u || !old || old.ownerId !== u.id) return fail("Only the person who saved a view can delete it.");
  box.list.splice(box.list.indexOf(old), 1);
  if (!save(KEY, box)) return fail("Couldn't save. Browser storage may be full or disabled.");
  logEvent({ actorId: u.id, kind: "report-view-deleted", detail: `view ${old.id} of report ${old.reportId}` }, now);
  return { ok: true };
}