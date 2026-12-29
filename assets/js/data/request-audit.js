// data/request-audit.js (QA-FIX 41, 2026-12-29): the one helper that puts a request's steps on the audit trail (data/audit-trail.js):
// who (actorId), about whom (the request's person), what (the kind) and when (the event's time). Every request store calls it from its
// own action handler, after the save:
//   leave (leave-store.js)                leave-sent, leave-approved (each step), leave-rejected, leave-withdrawn
//   expense claims (expenses-store.js)    claim-sent, claim-approved (each step), claim-rejected, claim-paid, claim-cancelled
//   corrections (attendance-store.js)     correction-requested, correction-approved (each step), correction-rejected, correction-cancelled
//   shifts (shift-assignments.js)         shift-assigned, shift-assignment-ended, shift-assignment-cancelled
// Assets issued and taken back (asset-register.js), delegations (approvers.js), resignations (exits.js) and the attendance day fixes
// (attendance-requests.js) already write their own rows; the cancellation of an approved leave or claim writes cancel-*.
// The detail says the request's id and the step ("LV-12: manager step approved; now with HR"), never a reason's words or an amount.
//   auditRequest(res, { kind, actorId, step }) -> res, untouched. Only a successful result (res.ok with res.record) is logged; the
//   audit never refuses or undoes the action it records.
//   stepWords(stageBefore, record) -> "manager step approved; now with HR" | "HR step approved; final"
import { logEvent } from "./audit-trail.js";

const STAGE = { manager: "manager", hr: "HR", finance: "Finance", admin: "Admin", payment: "payment" };
export const stageWord = (s) => STAGE[s] ?? s;
export function stepWords(stageBefore, record) {
  const at = `${stageWord(stageBefore)} step approved`;
  return record.status === "pending" ? `${at}; now with ${stageWord(record.stage)}` : `${at}; final`;
}
export function auditRequest(res, { kind, actorId, step = "" }) {
  const r = res?.ok ? res.record : null;
  if (!r) return res;
  try { logEvent({ actorId, userId: r.userId ?? null, kind, detail: step ? `${r.id}: ${step}` : r.id }); } catch { /* never blocks the action */ }
  return res;
}