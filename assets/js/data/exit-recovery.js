// data/exit-recovery.js (FT1, 2026-12-19): asset recovery on an exit plan (docs/onboarding-exit-documents.md, "Asset recovery"). The rows are read
// LIVE from the fixed-asset register (data/asset-register.js recoveryRowsOf): what the leaver holds now, and what they gave back since the day they
// resigned. This store keeps only what people decided about them:
//   "officeos:exit-asset-recovery"  { version: 1, marks: [{ planId, assetId, state "lost" | "damaged" | "returned" | "cleared", on, by, at, amount | null, note, itemId | null }],
//                                     waivers: [{ planId, assetId, by, at, reason, cancelled: false | { by, at } }] }
// A row reads: Returned (the register shows it back; Damaged when it came back marked damaged), Lost (still issued in the register, marked lost)
// or Not returned. Returned and Damaged go through the register's own return (assets:issue, IT); Lost is a mark only. Who marks: whoever runs
// the plan (exit:manage) or owns its asset task (IT), never the leaver. Waiving (exit:manage only, never on one's own exit, a reason of 5 to 300
// characters, audited) lets the exit go on without that asset. THE GATE: Complete exit needs every row Returned or waived (exits.js
// completeExitProblem); the asset task ignores waived assets. A recovery amount for Damaged or Lost is a note for the final settlement: it is
// never taken by itself. "Add as a one-time deduction" reuses PY2's one-time item (data/exit-recovery-pay.js -> data/pay-items.js addPayItem: HR or
// Finance adds it, Finance decides it). This module never imports exits.js (exits.js imports it), nor pay-items.js (which reaches exits.js through
// recruitment): plans and requests are read from their stores.
import { load, save, remove } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { recoveryRowsOf, returnAsset } from "./asset-register.js";
import { runsPlan, ownersOf } from "./checklists.js";
import { todayLocal } from "./approvers.js";
import { logEvent } from "./audit-trail.js";

const KEY = "exit-asset-recovery", KIND = "exit";
export const RECOVERY_STATE = { returned: "Returned", "not-returned": "Not returned", damaged: "Damaged", lost: "Lost" };
export const REASON_MIN = 5, REASON_MAX = 300, NOTE_MAX = 300, AMOUNT_MAX = 10000000;
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const iso = () => new Date().toISOString();
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.marks) && Array.isArray(b.waivers) ? b : { version: 1, marks: [], waivers: [] }; };
const planOf = (planId) => (load("exit-plans")?.list ?? []).find((p) => p.id === planId) ?? null;
const requestOf = (plan) => (load("exit-requests")?.list ?? []).find((r) => r.id === plan?.requestId) ?? null;
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
const nameOf = (id) => getUser(id)?.name ?? id ?? "";
// HR who runs the plan (exit:manage), never on their own exit
const mayWaive = (actorId, plan) => Boolean(plan && active(actorId) && actorId !== plan.userId && hasPermission(getUser(actorId), "exit:manage") && runsPlan(actorId, KIND, plan));
// HR who runs the plan, or an owner of its asset task (IT); never the leaver
function mayMark(actorId, plan) {
  if (!plan || !active(actorId) || actorId === plan.userId) return false;
  if (runsPlan(actorId, KIND, plan)) return true;
  return plan.tasks.some((t) => t.kind === "asset" && ownersOf(KIND, plan, t).includes(actorId));
}
const liveWaiver = (b, planId, assetId) => b.waivers.find((w) => w.planId === planId && w.assetId === assetId && !w.cancelled) ?? null;
const markOf = (b, planId, assetId) => b.marks.filter((m) => m.planId === planId && m.assetId === assetId).at(-1) ?? null;

// The rows of a plan as the register and the marks say now (no permission check: the gate and the screens' own checks use it).
function rowsOf(plan, b = box()) {
  const r = requestOf(plan);
  const { held, back } = recoveryRowsOf(plan.userId, r?.appliedOn ?? null);
  const out = [];
  for (const a of held) {
    const m = markOf(b, plan.id, a.assetId);
    const lost = m?.state === "lost";
    out.push({ assetId: a.assetId, tag: a.tag, name: a.name, category: a.category, issuedOn: a.since, inRegister: "issued", state: lost ? "lost" : "not-returned",
      on: lost ? m.on : null, by: lost ? m.by : null, amount: lost ? m.amount : null, note: lost ? m.note : "", itemId: lost ? m.itemId ?? null : null });
  }
  for (const a of back) {
    const m = markOf(b, plan.id, a.assetId);
    const damaged = m?.state === "damaged";
    out.push({ assetId: a.assetId, tag: a.tag, name: a.name, category: a.category, issuedOn: null, inRegister: "returned", state: damaged ? "damaged" : "returned",
      on: a.date, by: a.byId, amount: damaged ? m.amount : null, note: damaged ? m.note : "", condition: a.condition, itemId: damaged ? m.itemId ?? null : null });
  }
  return out.map((x) => {
    const w = liveWaiver(b, plan.id, x.assetId);
    return { ...x, byName: x.by ? nameOf(x.by) : "", waived: w ? { by: w.by, byName: nameOf(w.by), at: w.at, reason: w.reason } : null, settled: x.state === "returned" || Boolean(w) };
  }).sort((a, b2) => Number(a.settled) - Number(b2.settled) || a.tag.localeCompare(b2.tag, "en", { numeric: true }));
}

// For the plan's page: the rows and what this viewer may do; null when they may not see the plan's recovery.
export function recoveryFor(viewerId, planId) {
  const plan = planOf(planId);
  if (!plan || !(mayMark(viewerId, plan) || mayWaive(viewerId, plan))) return null;
  const rows = rowsOf(plan);
  const viewer = getUser(viewerId);
  return { planId, userId: plan.userId, open: plan.status === "open", rows, pending: rows.filter((r) => !r.settled).length,
    mayMark: mayMark(viewerId, plan), mayWaive: mayWaive(viewerId, plan), mayReturn: Boolean(viewer && hasPermission(viewer, "assets:issue")),
    toRecover: rows.reduce((s, r) => s + (["damaged", "lost"].includes(r.state) && r.amount ? r.amount : 0), 0) };
}
// THE GATE (exits.js completeExitProblem): null, or the words saying which assets are neither returned nor waived.
export function recoveryProblem(planId) {
  const plan = planOf(planId);
  if (!plan) return null;
  const open = rowsOf(plan).filter((r) => !r.settled);
  if (!open.length) return null;
  return `${open.length} ${open.length === 1 ? "asset isn't" : "assets aren't"} returned or waived: ${open.map((r) => `${r.tag} (${RECOVERY_STATE[r.state]})`).join(", ")}.`;
}
// For the asset task (exits.js setExitTask): how many of the assets the leaver still holds HR has waived.
export const waivedHeld = (planId) => { const plan = planOf(planId); return plan ? rowsOf(plan).filter((r) => r.inRegister === "issued" && r.waived).length : 0; };
// For the reports: every open or scheduled plan's rows.
export function recoveryRowsAll() {
  return (load("exit-plans")?.list ?? []).filter((p) => ["open", "scheduled"].includes(p.status)).flatMap((p) => rowsOf(p).map((r) => ({ planId: p.id, userId: p.userId, lastDay: p.baseDate, ...r })));
}

function checkAmount(v) {
  if (v === "" || v === null || v === undefined) return { ok: true, value: null };
  const n = Number(v);
  return Number.isSafeInteger(n) && n >= 0 && n <= AMOUNT_MAX ? { ok: true, value: n } : fail("The amount to recover is whole rupees, 0 or more.", "amount");
}
// state "returned" | "damaged" (both record the return in the register: assets:issue), "lost" (a mark; the register keeps it issued),
// "not-returned" (takes a Lost mark back). f { date, condition, notes, amount, note }
export function markAsset(actorId, planId, assetId, state, f = {}, today = todayLocal()) {
  const plan = planOf(planId);
  if (!plan || plan.status !== "open") return fail("That exit plan isn't open.");
  if (!mayMark(actorId, plan)) return fail(actorId === plan.userId ? "You can't record your own assets." : "Only HR running the exit or the IT owner of its asset task can record this.");
  if (!Object.hasOwn(RECOVERY_STATE, state)) return fail("Choose Returned, Damaged, Lost or Not returned.", "state");
  const row = rowsOf(plan).find((r) => r.assetId === assetId);
  if (!row) return fail("That asset isn't one of theirs.");
  const amount = checkAmount(f.amount), note = clean(f.note);
  if (!amount.ok) return amount;
  if (note.length > NOTE_MAX || /[<>]/.test(note)) return fail(`Keep the note to ${NOTE_MAX} characters, without < or >.`, "note");
  if (["returned", "damaged"].includes(state) && row.inRegister === "issued") {
    const r = returnAsset(actorId, assetId, { date: f.date || today, condition: state === "damaged" ? "poor" : f.condition || "good", notes: f.notes ?? (state === "damaged" ? "Damaged on return (exit)" : "Returned on exit") });
    if (!r.ok) return fail(r.error === "You can't take back assets." ? "Only someone who issues assets (IT) records a return in the register." : r.error, r.field);
  } else if (state === "returned" && row.state === "damaged") {
    // a Damaged mark taken back: the register already shows it returned
  } else if (state === "not-returned" && row.inRegister === "returned") {
    return fail("The register shows it returned. Issue it again there if that was a mistake.");
  } else if (state === "lost" && row.inRegister === "returned") {
    return fail("The register shows it returned, so it can't be lost.");
  } else if (state === row.state && !["lost", "damaged"].includes(state)) {
    return fail(`It is already ${RECOVERY_STATE[state].toLowerCase()}.`);
  }
  const b = box();
  b.marks.push({ planId, assetId, state: state === "not-returned" ? "cleared" : state, on: today, by: actorId, at: iso(),
    amount: ["damaged", "lost"].includes(state) ? amount.value : null, note: ["damaged", "lost"].includes(state) ? note : "", itemId: null });
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: plan.userId, kind: "exit-asset-marked", detail: `${planId}: ${row.tag} ${RECOVERY_STATE[state].toLowerCase()}` });
  return { ok: true, record: recoveryFor(actorId, planId) };
}
// HR waives one asset (on = true, a reason) or takes the waiver back (on = false).
export function waiveAsset(actorId, planId, assetId, on, reasonText = "") {
  const plan = planOf(planId);
  if (!plan || plan.status !== "open") return fail("That exit plan isn't open.");
  if (!mayWaive(actorId, plan)) return fail(actorId === plan?.userId ? "You can't waive your own assets." : "Only HR running the exit can waive an asset.");
  const row = rowsOf(plan).find((r) => r.assetId === assetId);
  if (!row) return fail("That asset isn't one of theirs.");
  const b = box(), live = liveWaiver(b, planId, assetId);
  if (on) {
    const reason = clean(reasonText);
    if (live) return fail("It is already waived.");
    if (row.state === "returned") return fail("It is returned: nothing to waive.");
    if (reason.length < REASON_MIN || reason.length > REASON_MAX || /[<>]/.test(reason)) return fail(`Say why (${REASON_MIN} to ${REASON_MAX} characters, without < or >).`, "reason");
    b.waivers.push({ planId, assetId, by: actorId, at: iso(), reason, cancelled: false });
  } else {
    if (!live) return fail("It isn't waived.");
    live.cancelled = { by: actorId, at: iso() };
  }
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: plan.userId, kind: "exit-asset-waived", detail: `${planId}: ${row.tag} ${on ? "waived, reason recorded" : "waiver taken back"}` });
  return { ok: true, record: recoveryFor(actorId, planId) };
}
// For data/exit-recovery-pay.js: the Damaged or Lost row that may become a one-time deduction (null when it may not), and linking the item to it.
export function deductibleRow(actorId, planId, assetId) {
  const plan = planOf(planId);
  if (!plan || !mayMark(actorId, plan)) return fail("You can't do that for this exit.");
  const row = rowsOf(plan).find((r) => r.assetId === assetId);
  if (!row || !["damaged", "lost"].includes(row.state) || !row.amount) return fail("Record an amount on a damaged or lost asset first.");
  if (row.itemId) return fail("It is already a one-time deduction.");
  return { ok: true, plan: copy(plan), row };
}
export function linkItem(actorId, planId, assetId, itemId) {
  const plan = planOf(planId);
  if (!plan || !mayMark(actorId, plan)) return fail("You can't do that for this exit.");
  const b = box(), m = markOf(b, planId, assetId);
  if (!m || !["damaged", "lost"].includes(m.state)) return fail("Record an amount on a damaged or lost asset first.");
  m.itemId = itemId;
  return save(KEY, b) ? { ok: true } : fail(SAVE_FAILED);
}
export const recoveryMarks = () => copy(box());
export function resetRecovery() { remove(KEY); }