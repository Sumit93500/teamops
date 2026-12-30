// data/payroll-payments.js (PY2, 2026-12-16): paying an approved run, and the approved settlements of the same month, through bank files (docs/payroll-payment-settlement.md).
//   not-sent -> in-file -> paid | failed        failed -> in the next file        not-sent, failed -> held (a reason) -> not-sent        paid is final
// Worked out, not stored: "not-sent" (no entry), "nothing" (net 0: nothing to pay), "covered" (a final settlement pays this month instead).
// A RUN IS PAID when every one of its people is paid, held, has nothing to pay or is covered by a settlement. From then on none of its payment records changes.
// A BANK FILE is made for everyone still not sent or failed who has a whole account number and an IFSC and a net above 0. What is kept is its number, count, total, the SHA-256 of the
// exact bytes and who was in it with what amount: never an account number. The CSV itself is only downloaded; making the same one again compares the hash first.
// WHO: payroll:create (Finance, the Admin). Nobody marks, holds or releases their own pay. Whoever prepared the run, approved it and makes the file can't all be one person while two or
// more people could do it; with only one the audit row says "single-holder". Audit rows hold the run, the count and the total, never a name or an account number.
//   reads   paymentView(viewerId, month)  paymentMonths(viewerId)  filesOf(viewerId, month)  runPaid(month)  paymentCounts(month)
//   writes  makeBankFile  downloadBankFile (both async)  markPaid  markFilePaid  markFailed  holdPayment  releasePayment
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { logEvent } from "./audit-trail.js";
import { load } from "../core/storage.js";
import { seedRecordPeople } from "./employee-record-seed.js";   // QA-FIX2 (#54): the demo's IFSCs while nothing is stored
import { getAllUsers, getUser } from "./store.js";
import { isValidDate } from "./holidays.js";
import { todayLocal, localDay } from "./approvers.js";
import { storedRun } from "./payroll-store.js";
import { usesNewRules } from "./pay-settings.js";
import { approvedSnapshot } from "./pay-snapshots.js";
import { toCsv } from "./csv.js";
import { sha256Hex } from "./import-engine.js";
import { isPayFinance, nameOf, badReason, clean, copy, iso, fail, isMonth, monthWords, SAVE_FAILED } from "./pay-inputs-store.js";
import { payBox, keepPay, peopleOf, coveredBy } from "./pay-payment-store.js";

const KEY = "payroll-payments", FILES = "payroll-files";
export const PAY_STATE = { "not-sent": "Not sent", "in-file": "In a bank file", paid: "Paid", failed: "Failed", held: "Held", nothing: "Nothing to pay", covered: "In a settlement" };
export const FILE_COLUMNS = ["Serial", "Beneficiary name", "Account number", "IFSC", "Amount", "Narration", "Employee ID"];
export const REF_MIN = 3, REF_MAX = 60;
const NOT_YOU = "Only Finance can pay a run.", LOCKED = "This run is paid, so its payments can't change. Put a correction in a later month as a one-time item.";
const DONE = ["paid", "held", "nothing", "covered"];

// ---------- bank details (read here only, shown masked) ----------
function bankOf(userId) {
  const u = getUser(userId), record = (load("employee-records")?.people ?? seedRecordPeople())[userId] ?? {};
  const account = String(u?.bankAccount ?? "").replace(/\s/g, ""), ifsc = String(record.ifsc ?? "").trim().toUpperCase();
  const why = !account ? "No account number" : !/^\d{9,18}$/.test(account) ? "The account number isn't 9 to 18 digits" : !ifsc ? "No IFSC" : !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc) ? "The IFSC isn't valid" : null;
  return { account, ifsc, holder: clean(record.accountHolder) || u?.name || userId, why };
}
const maskOf = (account) => (account ? `•••• ${account.slice(-4)}` : null);

// ---------- the rows of a month ----------
const approvedRun = (month) => { const r = isMonth(month) ? storedRun(Number(month.slice(0, 4)), Number(month.slice(5, 7))) : null; return r?.status === "approved" ? r : null; };
// the net a person's payslip shows: the frozen snapshot from the start month, else the stored row
function salaryRows(month) {
  const run = approvedRun(month);
  if (!run) return [];
  const frozen = usesNewRules(month) ? approvedSnapshot(month)?.rows ?? null : null;
  return run.rows.map((r) => ({ key: r.userId, userId: r.userId, kind: "salary", amount: (frozen?.[r.userId] ?? r).net, since: localDay(run.approvedAt) ?? String(run.approvedAt).slice(0, 10) }));
}
const settlementRows = (month) => payBox("settlements").list.filter((s) => s.month === month && ["approved", "paid"].includes(s.status)).map((s) => ({ key: s.id, userId: s.userId, kind: "settlement", amount: s.statement.net, since: localDay(s.decidedAt) }));
function rowsOf(month) {
  const people = peopleOf(month);
  return [...salaryRows(month), ...settlementRows(month)].map((r) => {
    const p = people[r.key], by = r.kind === "salary" && p?.state !== "paid" ? coveredBy(r.userId, month) : null;
    const state = by ? "covered" : r.amount > 0 ? p?.state ?? "not-sent" : "nothing";
    return { ...r, state, coveredBy: by, fileId: null, paidOn: null, reference: "", failedReason: "", heldReason: "", by: null, at: null, ...(by || !p ? {} : copy(p)), amount: r.amount };
  });
}
const paidUp = (rows) => { const own = rows.filter((r) => r.kind === "salary"); return own.length > 0 && own.every((r) => DONE.includes(r.state)); };
export const runPaid = (month) => paidUp(rowsOf(month));
const sendable = (r) => ["not-sent", "failed"].includes(r.state) && r.amount > 0 && !bankOf(r.userId).why;

// ---------- reads ----------
// counts and totals only: { "<state>": { count, total } } for salaries and settlements apart
export function paymentCounts(month) {
  const out = { salary: {}, settlement: {} };
  for (const r of rowsOf(month)) { const c = (out[r.kind][r.state] ??= { count: 0, total: 0 }); c.count += 1; c.total += r.amount; }
  return out;
}
export const paymentMonths = () => [...new Set([...(load("payroll-runs")?.records ?? []).filter((r) => r.status === "approved").map((r) => r.month), ...payBox("settlements").list.filter((s) => ["approved", "paid"].includes(s.status)).map((s) => s.month)])].sort().reverse();
const fileView = (f) => ({ ...copy(f), byName: nameOf(f.by) });
export const filesOf = (viewerId, month = null) => (isPayFinance(viewerId) ? payBox(FILES).list.filter((f) => !month || f.run === month).map(fileView).reverse() : null);
export function paymentView(viewerId, month) {
  if (!isPayFinance(viewerId) || !isMonth(month)) return null;
  const run = approvedRun(month), all = rowsOf(month), locked = paidUp(all);
  const rows = all.map((r) => {
    const own = r.userId === viewerId, bank = bankOf(r.userId), open = !own && !(locked && r.kind === "salary");
    return { ...r, name: nameOf(r.userId), own, bank: { masked: maskOf(bank.account), ifsc: bank.ifsc ? `${bank.ifsc.slice(0, 4)}•••••••` : null, ok: !bank.why, why: bank.why }, byName: r.by ? nameOf(r.by) : null,
      mayMark: open && r.state === "in-file", mayHold: open && ["not-sent", "failed"].includes(r.state) && r.amount > 0, mayRelease: open && r.state === "held" };
  }).sort((a, b) => a.name.localeCompare(b.name) || a.kind.localeCompare(b.kind));
  const sum = (list) => ({ count: list.length, total: list.reduce((s, r) => s + r.amount, 0) }), ready = rows.filter(sendable);
  return { month, approved: Boolean(run), paid: locked, rows, ready: sum(ready), noBank: rows.filter((r) => ["not-sent", "failed"].includes(r.state) && r.bank.why).map((r) => ({ key: r.key, name: r.name, why: r.bank.why })),
    total: sum(rows.filter((r) => !["nothing", "covered"].includes(r.state))), paidSoFar: sum(rows.filter((r) => r.state === "paid")), files: filesOf(viewerId, month) };
}

// ---------- the bank file ----------
const narration = (kind, month) => `${kind === "settlement" ? "Settlement" : "Salary"} ${monthWords(month)}`;
// Rows in the file's order; every cell is protected and quoted as data/csv.js does, CRLF line ends, no byte order mark: the hash is of exactly these bytes
function csvOf(month, rows) {
  return toCsv([FILE_COLUMNS, ...rows.map((r, n) => { const b = bankOf(r.userId); return [String(n + 1), b.holder, b.account, b.ifsc, `${r.amount}.00`, narration(r.kind, month), r.userId]; })], { bom: false });
}
const hashOf = (text) => sha256Hex(new TextEncoder().encode(text));
const fileName = (f) => `bank-file-${f.run}-${f.id}.csv`;
const holders = () => getAllUsers().filter((u) => isPayFinance(u.id));
// "single-holder" when nobody else could make it, "" when the duties are apart, else the refusal
function duties(actorId, month) {
  const run = approvedRun(month), others = holders().length;
  if (others < 2) return { mark: "single-holder" };
  return run && run.preparedBy === actorId && run.approvedBy === actorId ? fail("You prepared this run and approved it, so someone else makes the bank file.") : { mark: "" };
}
const fileDetail = (f, mark = "") => `${f.id}, run ${f.run}: ${f.count} ${f.count === 1 ? "payment" : "payments"}, total ${f.total}${mark ? `, ${mark}` : ""}`;

export async function makeBankFile(actorId, month) {
  if (!isPayFinance(actorId)) return fail(NOT_YOU);
  if (!isMonth(month)) return fail("Choose a month.");
  const pick = () => rowsOf(month).filter(sendable).sort((a, b) => a.userId.localeCompare(b.userId, "en", { numeric: true }) || a.kind.localeCompare(b.kind)).map((r) => ({ key: r.key, userId: r.userId, amount: r.amount, kind: r.kind }));
  if (!rowsOf(month).length) return fail("Approve the run first.");
  const apart = duties(actorId, month), rows = pick();
  if (apart.error) return apart;
  if (!rows.length) return fail("Nobody is left to pay who has full bank details.");
  const text = csvOf(month, rows), hash = await hashOf(text);
  if (JSON.stringify(pick()) !== JSON.stringify(rows) || csvOf(month, rows) !== text) return fail("Something changed while the file was made. Try again.");   // the hash is worked out asynchronously
  const f = payBox(FILES), p = payBox(KEY), at = iso();
  const record = { id: `BF-${f.next}`, run: month, count: rows.length, total: rows.reduce((s, r) => s + r.amount, 0), hash, by: actorId, at, rows };
  f.list.push(record);
  f.next += 1;
  const people = ((p.runs[month] ??= { people: {} }).people);
  for (const r of rows) people[r.key] = { userId: r.userId, kind: r.kind, state: "in-file", fileId: record.id, paidOn: null, reference: "", failedReason: "", heldReason: "", by: actorId, at };
  if (!keepPay(FILES, f) || !keepPay(KEY, p)) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: "payroll-file-made", detail: fileDetail(record, apart.mark) });
  logEvent({ actorId, kind: "payroll-file-downloaded", detail: fileDetail(record) });
  return { ok: true, record: copy(record), name: fileName(record), text };
}
// the same file once more: only while it would come out byte for byte the same
export async function downloadBankFile(actorId, fileId) {
  if (!isPayFinance(actorId)) return fail(NOT_YOU);
  const f = payBox(FILES).list.find((x) => x.id === fileId);
  if (!f) return fail("That file wasn't found.");
  const text = csvOf(f.run, f.rows);
  if ((await hashOf(text)) !== f.hash) return fail("Someone's name or bank details changed since this file was made, so it can't be made again as it was.");
  logEvent({ actorId, kind: "payroll-file-downloaded", detail: fileDetail(f) });
  return { ok: true, record: copy(f), name: fileName(f), text };
}

// ---------- what happened to the money ----------
// f(entry, row) changes the entry or returns a fail(); keys: payment keys of the month
function change(actorId, month, keys, kind, f) {
  if (!isPayFinance(actorId)) return fail(NOT_YOU);
  const rows = rowsOf(month), locked = paidUp(rows), b = payBox(KEY), people = (b.runs[month] ??= { people: {} }).people, picked = keys.map((k) => rows.find((r) => r.key === k));
  if (!picked.length || picked.some((r) => !r)) return fail("That payment wasn't found.");
  if (picked.some((r) => r.userId === actorId)) return fail("Someone else in Finance or an Admin does this for your own pay.");
  if (locked && picked.some((r) => r.kind === "salary")) return fail(LOCKED);
  for (const r of picked) {
    const entry = people[r.key] ?? { userId: r.userId, kind: r.kind, state: "not-sent", fileId: null, paidOn: null, reference: "", failedReason: "", heldReason: "", by: null, at: null };
    const answer = f(entry, r);
    if (answer?.error) return answer;
    Object.assign(entry, { by: actorId, at: iso() });
    people[r.key] = entry;
  }
  if (!keepPay(KEY, b)) return fail(SAVE_FAILED);
  const settled = kind === "payroll-paid" ? picked.filter((r) => r.kind === "settlement") : [];
  if (settled.length) {
    const s = payBox("settlements");
    for (const r of settled) { const row = s.list.find((x) => x.id === r.key); row.status = "paid"; row.history.push({ at: iso(), by: actorId, what: "paid", note: "" }); }
    if (!keepPay("settlements", s)) return fail(SAVE_FAILED);
    for (const r of settled) logEvent({ actorId, userId: r.userId, kind: "settlement-paid", detail: `${r.key}: ${month}` });
  }
  logEvent({ actorId, kind, detail: `run ${month}: ${picked.length} ${picked.length === 1 ? "payment" : "payments"}, total ${picked.reduce((s, r) => s + r.amount, 0)}${paidUp(rowsOf(month)) && !locked && picked.some((r) => r.kind === "salary") ? ", the run is paid" : ""}` });
  return { ok: true, count: picked.length, paid: runPaid(month) };
}
export function markPaid(actorId, month, keys, f = {}) {
  const reference = clean(f.reference), paidOn = String(f.paidOn ?? "").trim(), today = todayLocal();
  return change(actorId, month, keys, "payroll-paid", (entry, r) => {
    if (entry.state !== "in-file") return fail("Only a payment in a bank file can be marked paid.");
    if (reference.length < REF_MIN || reference.length > REF_MAX || /[<>]/.test(reference)) return fail(`Give the bank reference (${REF_MIN} to ${REF_MAX} characters).`, "reference");
    if (!isValidDate(paidOn)) return fail("Pick the day it was paid.", "paidOn");
    if (paidOn < r.since) return fail(`It can't be before the approval on ${dayText(r.since)}.`, "paidOn");
    if (paidOn > today) return fail("It can't be in the future.", "paidOn");
    Object.assign(entry, { state: "paid", paidOn, reference, failedReason: "" });
    return null;
  });
}
// everyone the file holds who is still in it, except whoever marks it: their own pay waits for someone else
export function markFilePaid(actorId, fileId, f = {}) {
  if (!isPayFinance(actorId)) return fail(NOT_YOU);
  const file = payBox(FILES).list.find((x) => x.id === fileId), people = file ? peopleOf(file.run) : {};
  if (!file) return fail("That file wasn't found.");
  const open = file.rows.filter((r) => people[r.key]?.state === "in-file" && people[r.key].fileId === fileId), keys = open.filter((r) => r.userId !== actorId).map((r) => r.key);
  if (!open.length) return fail("Everyone in this file is settled already.");
  if (!keys.length) return fail("Only your own pay is left in this file. Someone else in Finance or an Admin marks it.");
  const r = markPaid(actorId, file.run, keys, f);
  return r.ok ? { ...r, own: open.length - keys.length } : r;
}
export const markFailed = (actorId, month, key, f = {}) => change(actorId, month, [key], "payroll-failed", (entry) => {
  const reason = clean(f.reason);
  if (entry.state !== "in-file") return fail("Only a payment in a bank file can fail.");
  if (badReason(reason)) return fail(badReason(reason), "reason");
  Object.assign(entry, { state: "failed", failedReason: reason });
  return null;
});
export const holdPayment = (actorId, month, key, f = {}) => change(actorId, month, [key], "payroll-held", (entry, r) => {
  const reason = clean(f.reason);
  if (!["not-sent", "failed"].includes(r.state)) return fail("It can't be held now.");
  if (badReason(reason)) return fail(badReason(reason), "reason");
  Object.assign(entry, { state: "held", heldReason: reason });
  return null;
});
export const releasePayment = (actorId, month, key) => change(actorId, month, [key], "payroll-released", (entry) => {
  if (entry.state !== "held") return fail("It isn't held.");
  Object.assign(entry, { state: "not-sent", heldReason: "" });
  return null;
});