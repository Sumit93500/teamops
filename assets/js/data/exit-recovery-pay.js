// data/exit-recovery-pay.js (FT1, 2026-12-19): "Add as a one-time deduction" for a damaged or lost asset on an exit. It reuses PY2's one-time
// item (data/pay-items.js addPayItem, kind "other", side "deduction", the first open month): HR or Finance adds it, Finance decides it, the final
// settlement takes it like any other. Nothing is taken by itself. Kept apart from data/exit-recovery.js so exits.js never reaches pay-items.js.
import { deductibleRow, linkItem, recoveryFor, RECOVERY_STATE } from "./exit-recovery.js";
import { addPayItem, mayAddItems } from "./pay-items.js";
import { firstOpenMonth } from "./pay-inputs-store.js";

export const mayDeduct = (actorId) => mayAddItems(actorId);
export function deductRecovery(actorId, planId, assetId) {
  const d = deductibleRow(actorId, planId, assetId);
  if (!d.ok) return d;
  const r = addPayItem(actorId, { userId: d.plan.userId, month: firstOpenMonth(), kind: "other", side: "deduction", amount: d.row.amount,
    reason: `Asset recovery: ${d.row.tag} ${RECOVERY_STATE[d.row.state].toLowerCase()}` });
  if (!r.ok) return r;
  const itemId = r.id ?? r.record?.id ?? null;
  const l = linkItem(actorId, planId, assetId, itemId);
  if (!l.ok) return l;
  return { ok: true, itemId, record: recoveryFor(actorId, planId) };
}