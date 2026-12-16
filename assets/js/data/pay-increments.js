// data/pay-increments.js (PY1, 2026-12-16): from an approved performance recommendation to a salary proposal (docs/payroll-inputs.md, docs/performance-2.md).
// RULING: whoever may propose a salary (salary:edit) reads a recommendation only after HR approved it: the kind (increment, promotion), the percent range and who it is for.
// Never the manager's note, HR's reason, a waiting or rejected one, or their own. The employee never reads one.
// Finance makes a proposal from it: a gross inside the range, from a month, through data/payroll-store.js proposeSalary, and an Admin decides it as always. An Admin can't
// make one here: proposeSalary applies an Admin's own change at once, and nothing from a recommendation is ever applied without a second person.
//   "officeos:payroll-rec-links" { version: 1, links: { [RC-n]: "SP-n" } }: one proposal per recommendation; another only when that one was rejected or withdrawn
//   incrementsFor(viewerId)   rangeOf(gross, from, to)   proposeFromRecommendation(actorId, recId, { gross, effectiveFrom })
import { approvedIncrements } from "./pay-recommendations.js";
import { proposeSalary, salaryFor, salaryProposals } from "./payroll-store.js";
import { logEvent } from "./audit-trail.js";
import { boxOf, keep, holds, nameOf, active, firstOpenMonth, monthProblem, fail, SAVE_FAILED } from "./pay-inputs-store.js";

const KEY = "payroll-rec-links";
const linkOf = (recId) => boxOf(KEY).links[recId] ?? null;
const proposalOf = (r) => { const id = linkOf(r.id); return id ? salaryProposals(r.userId).find((p) => p.id === id) ?? null : null; };
// whole rupees: the lowest and the highest gross the percents allow
export const rangeOf = (gross, from, to) => ({ low: Math.ceil((gross * (10000 + Math.round(from * 100))) / 10000), high: Math.floor((gross * (10000 + Math.round(to * 100))) / 10000) });
const proposes = (id) => holds(id, "salary:edit") && !holds(id, "payroll:approve");
const grossNow = (userId, month = firstOpenMonth()) => salaryFor(userId, Number(month.slice(0, 4)), Number(month.slice(5, 7)))?.gross ?? null;

export function incrementsFor(viewerId) {
  const list = approvedIncrements(viewerId);
  return list && list.map((r) => {
    const gross = grossNow(r.userId), p = proposalOf(r), open = !p || ["rejected", "withdrawn"].includes(p.status), ranged = r.percentFrom !== null && gross !== null;
    return { ...r, name: nameOf(r.userId), gross, ...(ranged ? rangeOf(gross, r.percentFrom, r.percentTo) : { low: null, high: null }), proposal: p ? { id: p.id, status: p.status } : null, canPropose: open && ranged && proposes(viewerId) && Boolean(active(r.userId)) };
  });
}
export function proposeFromRecommendation(actorId, recId, f = {}) {
  const r = incrementsFor(actorId)?.find((x) => x.id === recId);
  if (!r) return fail("That recommendation wasn't found.");
  if (!proposes(actorId)) return fail("Finance makes the proposal, and an Admin decides it.");
  if (!r.canPropose) return fail(r.proposal && !["rejected", "withdrawn"].includes(r.proposal.status) ? `A salary proposal was made from it already (${r.proposal.id}).` : "It has no percent range to apply.");
  const bad = monthProblem(String(f.effectiveFrom ?? "").slice(0, 7), "effectiveFrom");
  if (bad) return bad;
  const base = grossNow(r.userId, String(f.effectiveFrom ?? "").slice(0, 7)) ?? r.gross, { low, high } = rangeOf(base, r.percentFrom, r.percentTo);
  if (!Number.isSafeInteger(f.gross) || f.gross < low || f.gross > high) return fail(`Stay inside what HR approved: ₹${low.toLocaleString("en-IN")} to ₹${high.toLocaleString("en-IN")}.`, "gross");
  const made = proposeSalary(actorId, r.userId, { gross: f.gross, effectiveFrom: f.effectiveFrom });
  if (!made.ok) return made;
  const b = boxOf(KEY);
  b.links[recId] = made.record.id;
  if (!keep(KEY, b)) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: "payroll-rec-proposed", detail: `${recId}: ${made.record.id}` });
  return made;
}