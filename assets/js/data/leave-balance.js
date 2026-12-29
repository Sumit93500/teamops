// data/leave-balance.js (QA-FIX 35, 2026-12-29): ONE answer to "how much of each leave type is left" for every screen that shows it
// (My leave, the employee dashboard's balance card, Apply for leave, Nova). Before this, My leave and Nova read the leave policy's account
// (data/leave-policy.js leaveAccount) and the dashboard and Apply for leave read the flat allowance (leave-store.js balanceFor), so Earned
// leave read 12 in two places and 10 in two others.
// The rule (the same one My leave already used): a person is under the leave policy from its start date (pay-settings.js
// leavePolicyActive) or, for someone created in the app, from their first day (employment-period.js isAppCreated). Otherwise the flat
// allowance applies. Read only: nothing here writes.
//   underLeavePolicy(userId, day) -> boolean
//   leaveBalances(userId, day) -> { policy, day, types: { <type>: { left, pending, approved, allowance, per } } }
//     left and allowance are null for a type with no limit (unpaid); left never counts pending requests (as before, on both sides);
//     per is "month" for an allowance that resets each month (work from home), else "year".
//   leaveBalanceChartFor(userId, day) -> the employee dashboard's balance chart (the same shape as chart-data.js leaveBalanceChart)
import { LEAVE_POLICY, LEAVE_TYPES, balanceFor } from "./leave-store.js";
import { leaveAccount } from "./leave-policy.js";
import { leavePolicyActive } from "./pay-settings.js";
import { isAppCreated } from "./employment-period.js";

export const underLeavePolicy = (userId, day) => leavePolicyActive(day) || isAppCreated(userId);

function flat(userId, day) {
  const b = balanceFor(userId, Number(day.slice(0, 4)), Number(day.slice(5, 7)));
  return Object.fromEntries(LEAVE_TYPES.map((t) => [t, { left: b[t].left, pending: b[t].pending, approved: b[t].approved, allowance: b[t].allowance, per: LEAVE_POLICY[t].per }]));
}

export function leaveBalances(userId, day) {
  if (underLeavePolicy(userId, day)) {
    const a = leaveAccount(userId, day);
    if (a) {
      const fallback = flat(userId, day);
      const types = Object.fromEntries(LEAVE_TYPES.map((t) => {
        const x = a.types[t];
        if (!x) return [t, fallback[t]];
        const none = x.usable === null;
        return [t, { left: none ? null : x.left, pending: x.pending, approved: x.taken, allowance: none ? null : x.available, per: x.accrual === "perMonthReset" ? "month" : "year" }];
      }));
      return { policy: true, day, types };
    }
  }
  return { policy: false, day, types: flat(userId, day) };
}

export function leaveBalanceChartFor(userId, day) {
  const { types } = leaveBalances(userId, day);
  const of = (field) => LEAVE_TYPES.map((t) => types[t][field]);
  return { empty: false, emptyReason: null, title: "Leave balance", unit: "days", labels: [...LEAVE_TYPES],
    series: [{ name: "Allowance", values: of("allowance") }, { name: "Approved", values: of("approved") }, { name: "Pending", values: of("pending") }, { name: "Left", values: of("left") }],
    marks: LEAVE_TYPES.map((t) => ({ per: types[t].per })) };
}