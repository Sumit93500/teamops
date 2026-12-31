// data/workflow-settings.js (AD2, 2026-12-15): the Admin's rules for each approval kind (docs/admin-settings.md). The kinds, their words, routes
// and code defaults are data/approvers.js's: this file holds no list of its own.
//   "officeos:workflow-settings" { version: 1, list: [{ kind, slaDays, escalateTo, reminderPct, delegation, rejectNeedsComment,
//                                  history: [{ at, by, from, to, reset? }] }] }       a kind is in the list from its first change on
// A CHANGE COUNTS FOR REQUESTS SENT AFTERWARDS. From a kind's first change on, the store that makes a request keeps the rules in force then
// on it (workflowStamp: the field `workflow`), and data/approvers.js routeFor reads them from there. A request without that field, older or sent
// before the first change, keeps the old rule (approval-rules, or the code default). Nothing already stored is ever rewritten.
// LOCKED: the kinds HR alone decides (approvers.js HR_KINDS), offers and one-time pay items (RC1, PY1: FIXED_KINDS). The data rules fix them, so an edit or a reset is refused.
//   workflowTable(actorId) -> [{ kind, name, about, route, locked, rules, defaults, isDefault, targets, history }] | null
//   saveWorkflow(actorId, kind, fields, now?)   resetWorkflow(actorId, kind, now?)   currentRules(kind)   targetsFor(kind)
//   workflowStamp(kind) -> {} | { workflow: {...} }   needsRejectNote(record)
// Writes need settings:edit (the Admin). Audited: workflow-changed, workflow-reset (the kind and the changed values, no names).
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";
import { APPROVAL_KINDS, HR_KINDS, FIXED_KINDS, KIND_WORDS, KIND_INFO, SLA_DEFAULTS, approvalRules } from "./approvers.js";

const KEY = "workflow-settings";
export const WORKFLOW_LIMITS = { slaDays: [1, 15], reminderPct: [25, 90] };
export const RULE_FIELDS = ["slaDays", "escalateTo", "reminderPct", "delegation", "rejectNeedsComment"];
export const RULE_WORDS = { slaDays: "Working days to answer", escalateTo: "Then it goes to", reminderPct: "Reminder", delegation: "Can be delegated", rejectNeedsComment: "Comment when rejecting" };
export const TARGET_WORDS = { manager: "Next manager up, then HR", hr: "HR", finance: "Finance", admin: "An Admin" };
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });
const copy = (v) => JSON.parse(JSON.stringify(v));
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
export const mayManageWorkflows = (actorId) => { const a = active(actorId); return Boolean(a && hasPermission(a, "settings:edit")); };

// where a late request may go: an expense claim's own fallback is Finance, everyone else's is HR
export const targetsFor = (kind) => ["manager", kind === "expenses" ? "finance" : "hr", "admin"];
export const lockReason = (kind) => (HR_KINDS.includes(kind) ? "HR alone decides these. They can't be handed on and don't move up: past their days they are marked late." : kind === "payitem" ? "Finance decides these, never the person who added it or the one it is for. They can't be handed on and don't move up: past their days they are marked late." : kind === "settlement" ? "HR and then Finance decide these, never the person who built it or the one it is for. They can't be handed on and don't move up: past their days they are marked late." : FIXED_KINDS.includes(kind) ? "HR and then Finance decide these, so that nobody approves pay alone. They can't be handed on and don't move up: past their days they are marked late." : null);
export const defaultRules = (kind) => ({ slaDays: SLA_DEFAULTS[kind], escalateTo: "manager", reminderPct: 50, delegation: !FIXED_KINDS.includes(kind), rejectNeedsComment: true });

function read() {
  const b = load(KEY);
  return b && b.version === 1 && Array.isArray(b.list) ? b : { version: 1, list: [] };
}
const rowOf = (kind) => read().list.find((r) => r.kind === kind) ?? null;
const pick = (r) => Object.fromEntries(RULE_FIELDS.map((f) => [f, r[f]]));
// the rules a request sent now would get (before a first change: the old rule's days)
export function currentRules(kind) {
  const row = lockReason(kind) ? null : rowOf(kind);
  return row ? pick(row) : { ...defaultRules(kind), slaDays: approvalRules().sla[kind] };
}

export function workflowStamp(kind) {
  const row = lockReason(kind) ? null : rowOf(kind);
  return row ? { workflow: pick(row) } : {};
}
export const needsRejectNote = (record) => record?.workflow?.rejectNeedsComment !== false;

export function workflowTable(actorId) {
  if (!mayManageWorkflows(actorId)) return null;
  return APPROVAL_KINDS.map((kind) => {
    const rules = currentRules(kind), defaults = defaultRules(kind);
    return { kind, name: KIND_WORDS[kind] ?? kind, about: KIND_INFO[kind]?.about ?? "", route: [...(KIND_INFO[kind]?.route ?? [])], locked: lockReason(kind), rules, defaults,
      isDefault: RULE_FIELDS.every((f) => rules[f] === defaults[f]), targets: targetsFor(kind), history: copy(rowOf(kind)?.history ?? []).reverse() };
  });
}

function problem(kind, r) {
  for (const f of ["slaDays", "reminderPct"]) {
    const [min, max] = WORKFLOW_LIMITS[f];
    if (!Number.isInteger(r[f]) || r[f] < min || r[f] > max) return fail(f === "slaDays" ? `Enter a whole number of working days from ${min} to ${max}.` : `Enter a whole percent from ${min} to ${max}.`, f);
  }
  if (!targetsFor(kind).includes(r.escalateTo)) return fail("Choose who gets it next.", "escalateTo");
  for (const f of ["delegation", "rejectNeedsComment"]) if (typeof r[f] !== "boolean") return fail("Choose yes or no.", f);
  return null;
}
const say = (v) => (v === true ? "yes" : v === false ? "no" : v);
function write(actorId, kind, next, now, reset) {
  const was = currentRules(kind);
  const changed = RULE_FIELDS.filter((f) => was[f] !== next[f]);
  if (!changed.length) return { ok: true, changed: false };
  const box = read();
  let row = box.list.find((r) => r.kind === kind);
  if (!row) { row = { kind, ...was, history: [] }; box.list.push(row); }
  const only = (r) => Object.fromEntries(changed.map((f) => [f, r[f]]));
  Object.assign(row, next);
  row.history.push({ at: new Date(now).toISOString(), by: actorId, from: only(was), to: only(next), ...(reset ? { reset: true } : {}) });
  if (!save(KEY, box)) return fail("Couldn't save. Browser storage may be full or disabled.");
  logEvent({ actorId, kind: reset ? "workflow-reset" : "workflow-changed", detail: `${kind}: ${changed.map((f) => `${f} ${say(was[f])} to ${say(next[f])}`).join(", ")}` }, now);
  return { ok: true, changed: true };
}
function refusal(actorId, kind) {
  if (!mayManageWorkflows(actorId)) return fail("Only an Admin can change the approval workflows.");
  if (!APPROVAL_KINDS.includes(kind)) return fail("That request type wasn't found.");
  const why = lockReason(kind);
  return why ? fail(`This one is fixed. ${why}`) : null;
}
// fields: any of RULE_FIELDS
export function saveWorkflow(actorId, kind, fields = {}, now = Date.now()) {
  const no = refusal(actorId, kind);
  if (no) return no;
  const unknown = Object.keys(fields).find((f) => !RULE_FIELDS.includes(f));
  if (unknown) return fail(`"${unknown}" can't be set here.`, unknown);
  const next = { ...currentRules(kind), ...fields };
  return problem(kind, next) ?? write(actorId, kind, next, now, false);
}
export function resetWorkflow(actorId, kind, now = Date.now()) {
  return refusal(actorId, kind) ?? write(actorId, kind, defaultRules(kind), now, true);
}