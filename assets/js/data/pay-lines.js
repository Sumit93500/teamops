// data/pay-lines.js (PY1, 2026-12-16): the payslip lines the payroll inputs make, from numbers alone (no storage, no clock; docs/payroll-inputs.md).
// Every line is { key, name, amount, source, how }: source names the record it came from ("overtime", "item:PI-n", "referral:RF-n", "advance:AD-n") and how is one plain
// sentence, shown on the payslip and in the run. Amounts are whole rupees. A deduction the limit cut also has `short`, what it could not take.
//   earningLines(inputs)            -> { lines, taxable, untaxed }
//   otherDeductionLines(inputs, net) -> lines: one-time deductions first, then advances, at most limitPct of `net` together and never more than it
import { overtimeHow } from "./pay-overtime.js";
import { monthWords } from "./pay-inputs-store.js";

const inr = (n) => `₹${n.toLocaleString("en-IN")}`;
const because = (reason) => (reason ? `: ${reason}` : "");
export function earningLines(inputs) {
  const lines = [], o = inputs?.overtime;
  let taxable = 0, untaxed = 0;
  if (o) {
    lines.push({ key: "overtime", name: "Overtime", amount: o.amount, source: "overtime", how: `${overtimeHow(o.gross, o.scheduledMin, o.lines)}${o.capHours ? `. The limit is ${o.capHours} hours a month` : ""}` });
    taxable += o.amount;
  }
  for (const i of inputs?.items ?? []) {
    if (i.side !== "earning") continue;
    if (i.taxable) taxable += i.amount; else untaxed += i.amount;
    lines.push({ key: i.id, name: i.name, amount: i.amount, source: i.source, how: i.kind === "referral" ? `One-time, for referral ${i.source.slice(9)}` : `One-time${i.taxable ? "" : ", not taxed"}${because(i.reason)}` });
  }
  return { lines, taxable, untaxed };
}
export function otherDeductionLines(inputs, net) {
  let left = Math.floor((Math.max(0, net) * (inputs?.limitPct ?? 0)) / 100);
  const lines = [], cut = `cut by the limit of ${inputs?.limitPct}% of the pay left after tax`;
  const add = (line, asked, how, after = () => "") => {
    const amount = Math.min(asked, left), short = asked - amount;
    left -= amount;
    lines.push({ ...line, amount, how: `${how}${short ? `. ${inr(asked)} was due, ${cut}` : ""}${after(amount)}`, ...(short ? { short } : {}) });
  };
  for (const i of inputs?.items ?? []) if (i.side === "deduction") add({ key: i.id, name: i.name, source: i.source }, i.amount, `One-time${because(i.reason)}`);
  for (const a of inputs?.advances ?? []) add({ key: a.advanceId, name: `Advance ${a.advanceId}`, source: `advance:${a.advanceId}` }, a.amount, a.plan.mode === "months" ? `Instalment ${a.done + 1}, paid back over ${a.plan.months} ${a.plan.months === 1 ? "month" : "months"}` : `Instalment ${a.done + 1}, ${inr(a.plan.amount)} a month`,
    (amount) => (a.balance - amount > 0 ? `. ${inr(a.balance - amount)} is still out${a.next ? `, next in ${monthWords(a.next)}` : ""}` : ". Nothing is left to pay back"));
  return lines;
}