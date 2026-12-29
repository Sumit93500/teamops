// data/pay-notices.js (PY2, 2026-12-16): payroll's lines in the bell (docs/payroll-payment-settlement.md). Worked out from the records when read; only what a person opened is kept, in
// "officeos:payroll-notices". The event ids are the ones in Settings; settlements waiting for a decision come with the approvals.
//   payment-failed       a bank payment failed, for Finance: until it is in another file, held, or read
//   settlement-approved  a final settlement was approved: for the person it is for and whoever built it, for 30 days
// payNotices(userId, now) -> [{ key, event, text, about, target: { type "payment" | "settlement", id } }]
import { payBox, keepPay } from "./pay-payment-store.js";
import { active, isPayFinance, nameOf, monthWords } from "./pay-inputs-store.js";

const KEY = "payroll-notices", KEPT = 200, DAYS = 30;
export function payNotices(userId, now = Date.now()) {
  if (!active(userId)) return [];
  const read = new Set(payBox(KEY).read[userId] ?? []), out = [];
  if (isPayFinance(userId)) {
    for (const [month, run] of Object.entries(payBox("payroll-payments").runs)) for (const [id, p] of Object.entries(run.people)) {
      const key = `${p.fileId}:${id}`;
      if (p.state === "failed" && p.by !== userId && p.userId !== userId && !read.has(key)) out.push({ key, event: "payment-failed", text: `Payment failed: ${nameOf(p.userId)}`, about: monthWords(month), target: { type: "payment", id: month } });
    }
  }
  for (const s of payBox("settlements").list) {
    const own = s.userId === userId;
    if (!["approved", "paid"].includes(s.status) || (!own && s.preparedBy !== userId) || s.decidedBy === userId || read.has(s.id) || now - Date.parse(s.decidedAt) > DAYS * 86400000) continue;
    out.push({ key: s.id, event: "settlement-approved", text: own ? "Your final settlement is approved" : `Settlement approved: ${nameOf(s.userId)}`, about: s.id, target: { type: "settlement", id: s.id }, own, by: s.decidedBy ?? null });   // FIN 28: own, by (the bell names who approved)
  }
  return out;
}
export function markPayNoticeRead(userId, key) {
  if (!active(userId) || !key) return false;
  const b = payBox(KEY), list = b.read[userId] ?? [];
  if (list.includes(key)) return true;
  b.read[userId] = [...list, key].slice(-KEPT);
  return keepPay(KEY, b);
}