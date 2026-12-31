// data/policies.js (PL1, 2026-12-20): the Policy Library, one central module used everywhere (docs/policies.md). Two stores:
//   "officeos:policies"     { version: 1, next, list: [policy] }, read through places.js pureBox: a read never writes, so until the first write
//                           the ten starter templates (data/policy-templates.js) are what everyone reads
//     policy { id "POL-n", key, title, area, body, version, effectiveFrom, appliesTo, status "draft" | "published" | "retired", template,
//              history [{ version, title, area, body, effectiveFrom, appliesTo, publishedBy, publishedAt, replacedAt }], nextDraft | null,
//              createdBy, createdAt, updatedBy, updatedAt, publishedBy, publishedAt, retiredBy, retiredAt }
//     appliesTo { kind: "all" } | { kind: "roles", roles: [role key] } | { kind: "departments", departments: [department code] }
//   "officeos:policy-acks"  { version: 1, list: [{ policyId, version, employeeId, at }] }   one row per person, policy and VERSION
// A published version is never edited in place. Changing a published policy saves a pending next version (nextDraft) while the published one
// stays what everyone reads; publishing it moves the published version into history and raises the version number, so an acknowledgement of
// the old version no longer counts ("New version"). A draft that was never published is edited in place. Retire keeps the policy and its history,
// and nobody reads it any more. One published policy per key: the key is what the pages' policy links (ui/PolicyLink.jsx) look up.
// Who (config/permissions.js): policies:read (everyone) reads the published policies meant for them and acknowledges them; policies:manage (HR;
// the Admin through every permission) drafts, publishes, retires, sets who a policy applies to and sees who has not acknowledged. Not overridable.
// Every publish, retire, acknowledgement and draft is one audit row: ids and version numbers, never a policy's words.
//   reads   mayReadPolicies(id)  mayManagePolicies(id)  policiesFor(viewerId)  allPolicies(viewerId)  getPolicy(viewerId, id)
//           publishedPolicyFor(viewerId, key)  pendingFor(viewerId, id)  ackRowsFor(viewerId)  versionRowsFor(viewerId)  appliesWords(appliesTo)
//   writes  createPolicy(actorId, fields)  savePolicy(actorId, id, fields)  publishPolicy(actorId, id)  retirePolicy(actorId, id)
//           acknowledgePolicy(employeeId, id)  resetPolicies()
import { save, remove } from "../core/storage.js";
import { getAllUsers, getUser, getAllDepartments } from "./store.js";
import { hasPermission, ROLES, ROLE_KEYS } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";
import { pureBox } from "./places.js";
import { isValidDate } from "./holidays.js";
import { todayLocal } from "./approvers.js";
import { POLICY_TEMPLATES, TEMPLATE_NOTE } from "./policy-templates.js";

export { TEMPLATE_NOTE };
const KEY = "policies", AKEY = "policy-acks";
export const POLICY_AREAS = ["Conduct", "Time", "People", "Pay", "Assets and IT", "Help", "Privacy"];
export const POLICY_STATUS = { draft: "Draft", published: "Published", retired: "Retired" };
export const ACK_STATUS = { acknowledged: "Acknowledged", pending: "Pending", "new-version": "New version" };
// the keys the pages link by (ui/PolicyLink.jsx); a policy may also have a key of its own
export const POLICY_KEYS = Object.fromEntries(POLICY_TEMPLATES.map((t) => [t.key, t.title]));
export const POLICY_LIMITS = Object.freeze({ title: 120, body: 12000 });
const PRIYA = "EMP-1003";
const SEED_AT = "2026-12-01T04:30:00.000Z", SEED_DAY = "2026-12-01";
const SEED = () => ({
  next: POLICY_TEMPLATES.length + 1,
  list: POLICY_TEMPLATES.map((t, i) => ({ id: `POL-${i + 1}`, key: t.key, title: t.title, area: t.area, body: t.body, version: 1, effectiveFrom: SEED_DAY,
    appliesTo: { kind: "all" }, status: t.status, template: true, history: [], nextDraft: null, createdBy: PRIYA, createdAt: SEED_AT, updatedBy: PRIYA, updatedAt: SEED_AT,
    publishedBy: t.status === "published" ? PRIYA : null, publishedAt: t.status === "published" ? SEED_AT : null, retiredBy: null, retiredAt: null })),
});
const store = pureBox(KEY, 1, SEED, (b) => Array.isArray(b.list) && Number.isInteger(b.next));
const acks = pureBox(AKEY, 1, () => ({ list: [] }), (b) => Array.isArray(b.list));
const copy = (v) => JSON.parse(JSON.stringify(v));
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const clean = (s) => String(s ?? "").replace(/[ \t]+/g, " ").trim();
const body = (s) => String(s ?? "").replace(/\r\n?/g, "\n").replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
const iso = (now) => new Date(now ?? Date.now()).toISOString();
const active = (id) => { const u = id ? getUser(String(id)) : null; return u && u.status !== "inactive" ? u : null; };
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
const write = (b) => (save(KEY, b) ? null : fail(SAVE_FAILED));

export const mayReadPolicies = (id) => { const u = active(id); return Boolean(u) && hasPermission(u, "policies:read"); };
export const mayManagePolicies = (id) => { const u = active(id); return Boolean(u) && hasPermission(u, "policies:manage"); };

// ---------- who a policy applies to ----------
export function appliesTo(user, a) {
  if (!user || user.status === "inactive" || !a) return false;
  if (a.kind === "all") return true;
  if (a.kind === "roles") return (a.roles ?? []).includes(user.role);
  if (a.kind === "departments") return (a.departments ?? []).includes(user.department);
  return false;
}
export function appliesWords(a) {
  if (!a || a.kind === "all") return "Everyone";
  if (a.kind === "roles") return (a.roles ?? []).map((k) => ROLES[k]?.label ?? k).join(", ") || "Nobody";
  const names = new Map(getAllDepartments().map((d) => [d.code, d.name]));
  return (a.departments ?? []).map((c) => names.get(c) ?? c).join(", ") || "Nobody";
}
function checkAppliesTo(a) {
  if (!a || a.kind === "all") return { kind: "all" };
  if (a.kind === "roles") { const roles = [...new Set((a.roles ?? []).filter((k) => ROLE_KEYS.includes(k)))]; return roles.length ? { kind: "roles", roles } : null; }
  if (a.kind === "departments") { const codes = new Set(getAllDepartments().map((d) => d.code)); const departments = [...new Set((a.departments ?? []).filter((c) => codes.has(c)))]; return departments.length ? { kind: "departments", departments } : null; }
  return null;
}
const audienceOf = (p) => getAllUsers().filter((u) => appliesTo(u, p.appliesTo)).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));

// ---------- acknowledgements ----------
// the person's state for the policy's CURRENT version: acknowledged it, acknowledged only an older one ("new-version"), or never ("pending")
function ackState(list, p, userId) {
  const mine = list.filter((a) => a.policyId === p.id && a.employeeId === userId);
  const now = mine.find((a) => a.version === p.version);
  if (now) return { ackStatus: "acknowledged", ackAt: now.at, ackVersion: now.version };
  const last = mine.sort((a, b) => b.version - a.version)[0];
  return last ? { ackStatus: "new-version", ackAt: last.at, ackVersion: last.version } : { ackStatus: "pending", ackAt: null, ackVersion: null };
}
const published = (p) => p.status === "published";
const forReader = (p, ackList, userId) => ({ ...copy({ ...p, history: undefined, nextDraft: undefined }), versions: p.history.length + 1, ...ackState(ackList, p, userId) });

// The published policies that apply to the viewer, by area then title, each with the viewer's acknowledgement state. [] without policies:read.
export function policiesFor(viewerId) {
  const v = active(viewerId);
  if (!v || !hasPermission(v, "policies:read")) return [];
  const a = acks.read().list;
  return store.read().list.filter((p) => published(p) && appliesTo(v, p.appliesTo)).map((p) => forReader(p, a, v.id))
    .sort((x, y) => POLICY_AREAS.indexOf(x.area) - POLICY_AREAS.indexOf(y.area) || x.title.localeCompare(y.title));
}
// Every policy (drafts and retired too) with its history, its pending next version and its acknowledgement counts: policies:manage only, else null.
export function allPolicies(viewerId) {
  if (!mayManagePolicies(viewerId)) return null;
  const a = acks.read().list;
  return store.read().list.map((p) => {
    const people = published(p) ? audienceOf(p) : [];
    const done = people.filter((u) => a.some((x) => x.policyId === p.id && x.employeeId === u.id && x.version === p.version)).length;
    return { ...copy(p), audience: people.length, acknowledged: done, ...ackState(a, p, viewerId) };
  }).sort((x, y) => x.id.localeCompare(y.id, "en", { numeric: true }));
}
// One policy: a manager sees any; a reader only a published one that applies to them. null otherwise.
export function getPolicy(viewerId, id) {
  if (mayManagePolicies(viewerId)) return allPolicies(viewerId).find((p) => p.id === id) ?? null;
  return policiesFor(viewerId).find((p) => p.id === id) ?? null;
}
// The published policy with this key that applies to the viewer, for a page's policy link; null when there is none.
export function publishedPolicyFor(viewerId, key) {
  const p = policiesFor(viewerId).find((x) => x.key === key);
  return p ? { id: p.id, key: p.key, title: p.title, version: p.version, ackStatus: p.ackStatus } : null;
}
// Who in the policy's audience has not acknowledged its current version (manage only): [{ id, name, department, status }]
export function pendingFor(viewerId, id) {
  if (!mayManagePolicies(viewerId)) return null;
  const p = store.read().list.find((x) => x.id === id);
  if (!p || !published(p)) return [];
  const a = acks.read().list;
  return audienceOf(p).map((u) => ({ id: u.id, name: u.name, department: u.department, status: ackState(a, p, u.id).ackStatus })).filter((r) => r.status !== "acknowledged");
}

// ---------- writes (policies:manage) ----------
// a policy no page links to gets a key from its title (travel-and-expenses), never one a policy in use already has
const slugOf = (t) => { const s = t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 36); return s.length >= 2 ? s : "policy"; };
function freeKey(title, list, selfId) {
  const base = slugOf(title);
  let k = base;
  for (let i = 2; list.some((p) => p.id !== selfId && p.key === k && p.status !== "retired"); i++) k = `${base}-${i}`;
  return k;
}
function checkFields(f, list, selfId) {
  const title = clean(f.title), key = clean(f.key).toLowerCase() || freeKey(title, list, selfId), area = clean(f.area), text = body(f.body), effectiveFrom = clean(f.effectiveFrom);
  if (title.length < 3 || title.length > POLICY_LIMITS.title) return fail(`Give a title of 3 to ${POLICY_LIMITS.title} characters.`, "title");
  if (!/^[a-z0-9][a-z0-9-]{1,39}$/.test(key)) return fail("Give a key of 2 to 40 small letters, digits or dashes, like leave.", "key");
  if (list.some((p) => p.id !== selfId && p.key === key && p.status !== "retired")) return fail("Another policy in use has this key. Retire it first, or choose another key.", "key");
  if (!POLICY_AREAS.includes(area)) return fail("Choose an area.", "area");
  if (text.length < 20 || text.length > POLICY_LIMITS.body) return fail(`Write the policy: 20 to ${POLICY_LIMITS.body.toLocaleString("en-IN")} characters.`, "body");
  if (!isValidDate(effectiveFrom)) return fail("Give the date it takes effect.", "effectiveFrom");
  const applies = checkAppliesTo(f.appliesTo);
  if (!applies) return fail("Choose who it applies to: everyone, at least one role or at least one department.", "appliesTo");
  return { ok: true, value: { title, key, area, body: text, effectiveFrom, appliesTo: applies } };
}
// A new policy, saved as a draft (version 1). -> { ok, policy }
export function createPolicy(actorId, fields = {}, now) {
  if (!mayManagePolicies(actorId)) return fail("Only HR or the Admin can add policies.");
  const b = store.read();
  const c = checkFields(fields, b.list, null);
  if (!c.ok) return c;
  const at = iso(now);
  const p = { id: `POL-${b.next}`, ...c.value, version: 1, status: "draft", template: false, history: [], nextDraft: null, createdBy: actorId, createdAt: at, updatedBy: actorId, updatedAt: at,
    publishedBy: null, publishedAt: null, retiredBy: null, retiredAt: null };
  const out = { ...b, next: b.next + 1, list: [...b.list, p] };
  const bad = write(out); if (bad) return bad;
  logEvent({ actorId, kind: "policy-drafted", detail: `${p.id} (${p.key}), version 1` }, now);
  return { ok: true, policy: copy(p) };
}
// Change a policy. A draft is changed in place. A PUBLISHED policy is never changed in place: the change is kept as its next version (nextDraft),
// published later with publishPolicy(); until then everyone reads the published version. A retired policy can't be changed.
export function savePolicy(actorId, id, fields = {}, now) {
  if (!mayManagePolicies(actorId)) return fail("Only HR or the Admin can change policies.");
  const b = store.read(), p = b.list.find((x) => x.id === id);
  if (!p) return fail("That policy doesn't exist.");
  if (p.status === "retired") return fail("A retired policy can't be changed.");
  const c = checkFields(fields, b.list, p.id);
  if (!c.ok) return c;
  const at = iso(now);
  const changed = p.status === "draft" ? { ...p, ...c.value, updatedBy: actorId, updatedAt: at }
    : { ...p, nextDraft: { ...c.value, savedBy: actorId, savedAt: at }, updatedBy: actorId, updatedAt: at };
  const bad = write({ ...b, list: b.list.map((x) => (x.id === id ? changed : x)) }); if (bad) return bad;
  logEvent({ actorId, kind: "policy-drafted", detail: `${p.id} (${p.key}), ${p.status === "draft" ? `version ${p.version}` : `next version ${p.version + 1}`}` }, now);
  return { ok: true, policy: copy(changed), asNextVersion: p.status === "published" };
}
// Publish a draft (version 1 goes live) or a published policy's next version (the old version goes into history, the number goes up by one).
export function publishPolicy(actorId, id, now) {
  if (!mayManagePolicies(actorId)) return fail("Only HR or the Admin can publish policies.");
  const b = store.read(), p = b.list.find((x) => x.id === id);
  if (!p) return fail("That policy doesn't exist.");
  if (p.status === "retired") return fail("A retired policy can't be published again. Add a new policy instead.");
  if (p.status === "published" && !p.nextDraft) return fail("Nothing new to publish: change the policy first.");
  const next = p.status === "draft" ? p : p.nextDraft;
  if (b.list.some((x) => x.id !== p.id && x.key === next.key && x.status === "published")) return fail("Another published policy has this key. Retire it first.");
  const at = iso(now);
  const live = p.status === "draft" ? { ...p, status: "published", publishedBy: actorId, publishedAt: at, updatedBy: actorId, updatedAt: at }
    : { ...p, title: next.title, key: next.key, area: next.area, body: next.body, effectiveFrom: next.effectiveFrom, appliesTo: next.appliesTo, version: p.version + 1,
      template: false, nextDraft: null, publishedBy: actorId, publishedAt: at, updatedBy: actorId, updatedAt: at,
      history: [...p.history, { version: p.version, title: p.title, area: p.area, body: p.body, effectiveFrom: p.effectiveFrom, appliesTo: p.appliesTo, publishedBy: p.publishedBy, publishedAt: p.publishedAt, replacedAt: at }] };
  const bad = write({ ...b, list: b.list.map((x) => (x.id === id ? live : x)) }); if (bad) return bad;
  logEvent({ actorId, kind: "policy-published", detail: `${p.id} (${live.key}), version ${live.version}` }, now);
  return { ok: true, policy: copy(live) };
}
// Retire: nobody reads it any more; the policy, its versions and the acknowledgements are kept.
export function retirePolicy(actorId, id, now) {
  if (!mayManagePolicies(actorId)) return fail("Only HR or the Admin can retire policies.");
  const b = store.read(), p = b.list.find((x) => x.id === id);
  if (!p) return fail("That policy doesn't exist.");
  if (p.status === "retired") return fail("It is already retired.");
  const at = iso(now);
  const done = { ...p, status: "retired", nextDraft: null, retiredBy: actorId, retiredAt: at, updatedBy: actorId, updatedAt: at };
  const bad = write({ ...b, list: b.list.map((x) => (x.id === id ? done : x)) }); if (bad) return bad;
  logEvent({ actorId, kind: "policy-retired", detail: `${p.id} (${p.key}), version ${p.version}` }, now);
  return { ok: true, policy: copy(done) };
}

// ---------- acknowledging (policies:read) ----------
// "I have read and agree": one row for this person and the policy's CURRENT version.
export function acknowledgePolicy(employeeId, id, now) {
  const u = active(employeeId);
  if (!u || !hasPermission(u, "policies:read")) return fail("You can't read policies.");
  const p = store.read().list.find((x) => x.id === id);
  if (!p || !published(p) || !appliesTo(u, p.appliesTo)) return fail("This policy isn't one for you to acknowledge.");
  const a = acks.read();
  if (a.list.some((x) => x.policyId === p.id && x.employeeId === u.id && x.version === p.version)) return fail("You have already acknowledged this version.");
  const row = { policyId: p.id, version: p.version, employeeId: u.id, at: iso(now) };
  if (!save(AKEY, { ...a, list: [...a.list, row] })) return fail(SAVE_FAILED);
  logEvent({ actorId: u.id, userId: u.id, kind: "policy-acknowledged", detail: `${p.id} (${p.key}), version ${p.version}` }, now);
  return { ok: true, ack: copy(row) };
}

// ---------- the two reports (data/reports-pl1.js) ----------
// one row per published policy: its audience, how many acknowledged this version, how many only an older one, how many never
export function ackRowsFor(viewerId) {
  if (!mayManagePolicies(viewerId)) return [];
  const a = acks.read().list;
  return store.read().list.filter(published).map((p) => {
    const people = audienceOf(p), states = people.map((u) => ackState(a, p, u.id).ackStatus);
    const n = (s) => states.filter((x) => x === s).length;
    return { id: p.id, title: p.title, area: p.area, version: p.version, effectiveFrom: p.effectiveFrom, audience: people.length, acknowledged: n("acknowledged"), newVersion: n("new-version"), pending: n("pending") };
  });
}
// one row per version of every policy: the published versions in history, the current one, and a pending next version
export function versionRowsFor(viewerId) {
  if (!mayManagePolicies(viewerId)) return [];
  const rows = [];
  for (const p of store.read().list) {
    for (const h of p.history) rows.push({ id: p.id, title: h.title, area: h.area, version: h.version, state: "Replaced", effectiveFrom: h.effectiveFrom, publishedBy: h.publishedBy, publishedAt: h.publishedAt });
    rows.push({ id: p.id, title: p.title, area: p.area, version: p.version, state: POLICY_STATUS[p.status], effectiveFrom: p.effectiveFrom, publishedBy: p.publishedBy, publishedAt: p.publishedAt });
    if (p.nextDraft) rows.push({ id: p.id, title: p.nextDraft.title, area: p.nextDraft.area, version: p.version + 1, state: "Next version (draft)", effectiveFrom: p.nextDraft.effectiveFrom, publishedBy: null, publishedAt: null });
  }
  return rows;
}

// Back to the ten templates and no acknowledgements (the demo reset; tests).
export function resetPolicies() { remove(KEY); remove(AKEY); }
export const policyToday = () => todayLocal();