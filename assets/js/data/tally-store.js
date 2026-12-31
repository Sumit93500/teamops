// data/tally-store.js (TL1, 2026-12-25): the Tally-compatible export over the app's records (docs/tally.md). data/tally-export.js works everything out;
// this file reads the approved records, keeps the settings and what was exported, and says who may do it.
//   "officeos:tally-config"   { version: 1, company, style "consolidated" | "employee", costCentres, provisions, ledgers: { <item>: { name, group } } }   missing = the defaults
//   "officeos:tally-exports"  { version: 1, next, list: [{ id "TX-n", at, by, kind, ref, vouchers, total }] }       the last 200, newest last; never the file
//   "officeos:tally-marks"    { version: 1, vouchers: { "<guid>": { n number, t type, d day, h fingerprint, k kind, r ref, s "exported" | "cancelled", at } } }
//   "officeos:tally-masters"  { version: 1, at, by, company, ledgers: [{ name, parent }], costCentres: [name] }   TL2: Tally's own names, as a person applied them
//        (up to 5,000 ledgers); never the file, a balance or a voucher. A comparison with the Day Book is a "reconcile" line of tally-exports: counts only.
//        tally-marks: how "Changed since export" is known for every voucher ever exported (the history keeps 200 lines); no amount, no name, no file
// WHO: payroll:export (payroll, salary and statutory payments, provisions, settlements, advances) and export:expenses (expense claims); no new permission.
// The settings are the Settings page's own (settings:edit). Only approved or paid records are ever read. Nothing is sent anywhere: a file is
// downloaded and imported in Tally by hand. One audit row an export: the kind and the counts, never a person's amount.
//   reads   tallyConfig  tallyRows  tallyCheck  tallyHistory  mayTally  mayExportTally  tallyPreview  tallySpan
//           tallyMasters
//   writes  saveTallyConfig  makeTallyFile  applyTallyMasters  compareWithTally
import { load, save, remove } from "../core/storage.js";
import { hasPermission } from "../config/roles.js";
import { getUser, getAllUsers, getDepartment } from "./store.js";
import { logEvent } from "./audit-trail.js";
import { todayLocal, localDay } from "./approvers.js";
import { companyName } from "./company-store.js";
import { filingDates } from "./payroll.js";
import { storedRun } from "./payroll-store.js";
import { usesNewRules } from "./pay-settings.js";
import { approvedSnapshot } from "./pay-snapshots.js";
import { linkedItems } from "./pay-items.js";
import { payBox, peopleOf, coveredBy } from "./pay-payment-store.js";
import { allAdvances, getAdvance, netOfClaim } from "./advances.js";
import { linkOf } from "./claim-links.js";
import { allExpenses } from "./expenses-store.js";
import { CATEGORIES } from "./expenses.js";
import { tallyItems, readConfig, ledgerRows, checkLedgers, cleanName, TALLY_GROUPS, TALLY_STYLES, NAME_MAX, payLines, payrollVouchers, salaryPaymentVouchers, statutoryVouchers, advanceVoucher, settlementVouchers,
  claimVouchers, provisionVoucher, vouchersXml, changesXml, ledgersXml, stateOf, cancelsOf, fingerprint, reconcile, isBalanced, monthName } from "./tally-export.js";
import { compareVouchers, LEDGER_MAX } from "./tally-import.js";   // TL2

const CONFIG = "tally-config", EXPORTS = "tally-exports", MARKS = "tally-marks", MASTERS = "tally-masters";
export const HISTORY_MAX = 200;
export const TALLY_KIND = { payroll: "Payroll run", settlement: "Settlement", advances: "Advances", claims: "Expense claims", range: "Date range", reconcile: "Compared with Tally" };
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
const isObj = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const holds = (id, permission) => { const u = id ? getUser(id) : null; return Boolean(u && u.status !== "inactive" && hasPermission(u, permission)); };
const nameOf = (id) => getUser(id)?.name ?? id;
const deptOf = (code) => (code ? getDepartment(code)?.name ?? code : null);

// ---------- who ----------
export const TALLY_PERMISSION = { payroll: "payroll:export", settlement: "payroll:export", advances: "payroll:export", claims: "export:expenses" };
export const mayTally = (id, kind) => (kind === "range" ? holds(id, "payroll:export") || holds(id, "export:expenses") : Object.hasOwn(TALLY_PERMISSION, kind) && holds(id, TALLY_PERMISSION[kind]));
export const mayExportTally = (id) => mayTally(id, "range");
export const maySetTally = (id) => holds(id, "settings:edit");

// ---------- the settings ----------
const categories = () => { const out = Object.fromEntries(Object.entries(CATEGORIES).map(([k, c]) => [k, c.label])); for (const c of allExpenses()) if (c.category && !Object.hasOwn(out, c.category)) out[c.category] = c.category; return out; };
export function tallyConfig() { const c = readConfig(load(CONFIG)); return { ...c, company: c.company ?? cleanName(companyName()) }; }
export const tallyRows = (config = tallyConfig()) => ledgerRows(config, tallyItems(categories()));
export const tallyCheck = (config = tallyConfig()) => checkLedgers(tallyRows(config));
// changes: { company, style, costCentres, provisions, ledgers: { <item>: { name, group } } }, each optional. Every item is written, so one added later shows as new.
export function saveTallyConfig(actorId, changes = {}, now = Date.now()) {
  if (!maySetTally(actorId)) return fail("Only an Admin can change these settings.");
  const before = tallyConfig(), next = copy(before);
  if (changes.company !== undefined) { const name = String(changes.company ?? "").trim(); if (name.length > NAME_MAX) return fail(`The company name can have up to ${NAME_MAX} characters.`, "company"); next.company = cleanName(name); }
  if (changes.style !== undefined) { if (!Object.hasOwn(TALLY_STYLES, changes.style)) return fail("Choose a voucher style.", "style"); next.style = changes.style; }
  for (const k of ["costCentres", "provisions"]) if (changes[k] !== undefined) { if (typeof changes[k] !== "boolean") return fail("Choose on or off.", k); next[k] = changes[k]; }
  const rows = tallyRows(before), known = new Set(rows.map((r) => r.key));
  next.ledgers = Object.fromEntries(rows.map((r) => [r.key, { name: r.name, group: r.group }]));
  for (const [k, l] of Object.entries(changes.ledgers ?? {})) {
    if (!known.has(k)) return fail("That ledger isn't one of ours.", k);
    const name = String(l?.name ?? "").trim(), group = l?.group ?? next.ledgers[k].group;
    if (name.length > NAME_MAX) return fail(`A ledger name can have up to ${NAME_MAX} characters.`, k);
    if (!TALLY_GROUPS.includes(group)) return fail("Choose a parent group from the list.", k);
    next.ledgers[k] = { name: cleanName(name), group };
  }
  const changed = ["company", "style", "costCentres", "provisions"].filter((k) => next[k] !== before[k]);
  const moved = rows.filter((r) => next.ledgers[r.key].name !== r.name || next.ledgers[r.key].group !== r.group).length;
  if (load(CONFIG) && !changed.length && !moved && !rows.some((r) => r.fresh)) return { ok: true, changed: false };
  if (!save(CONFIG, next)) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: "company-settings-changed", detail: `tally: ${[...changed, ...(moved ? [`${moved} ${moved === 1 ? "ledger" : "ledgers"}`] : [])].join(", ") || "saved"}` }, now);
  return { ok: true, changed: true };
}

// ---------- the records into vouchers ----------
const approvedMonths = () => (load("payroll-runs")?.records ?? []).filter((r) => r.status === "approved").map((r) => r.month).sort();
const itemKind = (id) => linkedItems([id])[0]?.kind ?? null;
const liveSettlements = () => payBox("settlements").list.filter((s) => ["approved", "paid"].includes(s.status) && s.statement);
// Every voucher this person may export, as the records are now, by day and number
function allVouchers(viewerId, config, today = todayLocal()) {
  const ledgers = new Map(tallyRows(config).map((r) => [r.key, r])), shared = { ledgers, costCentres: config.costCentres }, out = [];
  if (holds(viewerId, "payroll:export")) {
    const journals = new Map(), journal = (month, v) => { journals.set(month, [...(journals.get(month) ?? []), ...v]); out.push(...v); };
    for (const month of approvedMonths()) {
      const run = storedRun(Number(month.slice(0, 4)), Number(month.slice(5, 7))), frozen = usesNewRules(month) ? approvedSnapshot(month)?.rows ?? null : null, paid = peopleOf(month);
      // someone whose final settlement pays this month instead is in the settlement's voucher, not here
      const rows = run.rows.filter((r) => paid[r.userId]?.state === "paid" || !coveredBy(r.userId, month));
      const people = rows.map((r) => ({ userId: r.userId, name: r.name ?? nameOf(r.userId), cost: deptOf(r.department), row: frozen?.[r.userId] ?? r }));
      journal(month, payrollVouchers({ month, style: config.style, people: people.map((p) => ({ ...p, lines: payLines(p.row, { cost: p.cost, itemKind }) })), ...shared }));
      out.push(...salaryPaymentVouchers({ month, style: config.style, payments: people.filter((p) => paid[p.userId]?.state === "paid" && p.row.net > 0).map((p) => ({ userId: p.userId, name: p.name, amount: p.row.net, paidOn: paid[p.userId].paidOn, fileId: paid[p.userId].fileId })), ...shared }));
      if (config.provisions) { const v = provisionVoucher({ month, people: people.map((p) => ({ amount: p.row.employer?.gratuity ?? 0, cost: p.cost })), ...shared }); if (v) out.push(v); }
    }
    for (const s of liveSettlements()) {
      const [first, ...rest] = settlementVouchers({ settlement: s, name: nameOf(s.userId), date: localDay(s.decidedAt), paidOn: peopleOf(s.month)[s.id]?.state === "paid" ? peopleOf(s.month)[s.id].paidOn : null, cost: deptOf(getUser(s.userId)?.department), itemKind, ...shared });
      if (first) journal(s.month, [first]);
      out.push(...rest);
    }
    for (const [month, list] of journals) {
      const d = filingDates(Number(month.slice(0, 4)), Number(month.slice(5, 7)));
      out.push(...statutoryVouchers({ month, journals: list, due: { PF: d.pf, ESI: d.pf, TDS: d.tds, PT: d.pt }, today, ...shared }));   // ESI is due with PF, on the 15th
    }
    for (const a of allAdvances()) if (a.status === "paid" && a.payout?.date) { const v = advanceVoucher({ advance: a, name: nameOf(a.userId), ...shared }); if (v) out.push(v); }
  }
  if (holds(viewerId, "export:expenses")) {
    const words = categories();
    for (const c of allExpenses()) {
      if (!["approved", "paid"].includes(c.status)) continue;
      const last = (...what) => localDay([...c.history].reverse().find((h) => what.includes(h.decision))?.at), advance = linkOf(c.id)?.advanceId;
      out.push(...claimVouchers({ claim: c, name: nameOf(c.userId), category: words[c.category] ?? c.category, advanceUsed: (advance && netOfClaim(c, getAdvance(advance))?.advanceUsed) || 0,
        approvedOn: last("approved", "auto-approved") ?? c.date, paidOn: c.status === "paid" ? last("paid") ?? c.date : null, cost: deptOf(getUser(c.userId)?.department), ...shared }));
    }
  }
  return out.sort((a, b) => (a.date + a.number < b.date + b.number ? -1 : 1));
}

// ---------- what is asked for ----------
// scope: { kind "payroll", ref "YYYY-MM" } | { kind "settlement", ref "FS-n" } | { kind "advances" | "claims" | "range", from, to, name }
const PART = { payroll: ["payroll", "salary-payment", "statutory", "provision"], settlement: ["settlement"], advances: ["advance"], claims: ["claim"] };
function inScope(scope, x, day) {
  if (scope.kind !== "range" && !PART[scope.kind].includes(x.kind)) return false;
  return scope.kind === "payroll" || scope.kind === "settlement" ? x.ref === scope.ref : day >= scope.from && day <= scope.to;
}
const marksNow = () => { const b = load(MARKS); return isObj(b) && b.version === 1 && isObj(b.vouchers) ? b : { version: 1, vouchers: {} }; };
const mayKind = (id, kind) => holds(id, kind === "claim" ? "export:expenses" : "payroll:export");
const whyNot = (scope) => {
  if (scope.kind === "payroll" && !approvedMonths().includes(scope.ref)) return `The ${monthName(scope.ref)} run isn't approved yet. Only an approved run can be exported.`;
  if (scope.kind === "settlement" && !liveSettlements().some((s) => s.id === scope.ref)) return "Only an approved settlement can be exported.";
  return null;
};
// The first and the last day there is something to export, for the period lists: { first, last }, or null
export function tallySpan(viewerId, kind) {
  if (!mayTally(viewerId, kind)) return null;
  const days = [...allVouchers(viewerId, tallyConfig()).filter((v) => kind === "range" || PART[kind].includes(v.kind)).map((v) => v.date), ...Object.values(marksNow().vouchers).filter((m) => m.s !== "cancelled" && mayKind(viewerId, m.k) && (kind === "range" || PART[kind].includes(m.k))).map((m) => m.d)].sort();
  return days.length ? { first: days[0], last: days.at(-1) } : null;
}
// Everything the Preview shows, or null for someone who may not export this. Amounts are paise.
//   { scope, company, why, vouchers: [{ ...voucher, state, balanced }], changes, cancels, exportedBefore, count, total, ledgers, unmapped, duplicates, broken, ready, notes }
export function tallyPreview(viewerId, scope, today = todayLocal()) {
  if (!mayTally(viewerId, scope.kind)) return null;
  const config = tallyConfig(), marks = marksNow().vouchers, everything = allVouchers(viewerId, config, today), why = whyNot(scope);
  const vouchers = why ? [] : everything.filter((v) => inScope(scope, v, v.date)).map((v) => ({ ...v, state: stateOf(v, marks), balanced: isBalanced(v) }));
  const cancels = cancelsOf(marks, new Set(everything.map((v) => v.guid))).filter((c) => mayKind(viewerId, c.kind) && inScope(scope, c, c.was));
  const used = new Set(vouchers.flatMap((v) => v.entries.map((e) => e.item))), unmapped = tallyRows(config).filter((r) => used.has(r.key) && !r.name);
  const broken = vouchers.filter((v) => !v.balanced), ready = !unmapped.length && !broken.length;
  const n = (state) => vouchers.filter((v) => v.state === state).length, notes = [];
  if (vouchers.some((v) => v.fromTotals)) notes.push("The app keeps no record of statutory payments. Each PF, ESI, TDS and professional tax payment here is built from the month's payable total and dated its due date: check it against the challan.");
  if (config.costCentres) notes.push("Cost centres are on. Create each department as a cost centre in Tally first, and import one voucher to check before the rest.");
  if (config.provisions && vouchers.some((v) => v.kind === "provision")) notes.push("Provisions hold gratuity only: the app has no monthly bonus figure.");
  return { scope, company: config.company, style: config.style, why, vouchers, cancels, changes: n("changed"), fresh: n("new"), exportedBefore: n("same"), count: vouchers.length, total: vouchers.reduce((s, v) => s + v.total, 0), ledgers: reconcile(vouchers), unmapped, broken, ready, notes };
}

// ---------- the files ----------
const fileRef = (scope) => (scope.ref ?? `${scope.from}-to-${scope.to}`).toLowerCase();
export function tallyHistory(viewerId) {
  if (!mayExportTally(viewerId) && !maySetTally(viewerId)) return null;
  return historyNow().list.map((r) => ({ ...r, byName: nameOf(r.by), total: r.kind === "claims" && !mayTally(viewerId, "claims") ? null : r.total })).reverse();
}
const historyNow = () => { const b = load(EXPORTS); return isObj(b) && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
// what: "vouchers" (new and unchanged ones, ACTION Create) | "changes" (Alter and Cancel) | "ledgers" (the masters). -> { ok, name, text, count } for the page to download.
// The same records always make the same bytes. A changed voucher is never put in the vouchers file, so nothing is added twice.
export function makeTallyFile(actorId, scope, what, now = Date.now()) {
  const p = tallyPreview(actorId, scope);
  if (!p) return fail("You can't export this to Tally.");
  const config = tallyConfig();
  if (p.why) return fail(p.why);
  if (p.unmapped.length) return fail(`These have no ledger yet: ${p.unmapped.map((r) => r.label).join(", ")}.`);
  if (what === "ledgers") {
    const rows = tallyRows(config).filter((r) => r.name && (!r.provision || config.provisions));
    return { ok: true, name: "tally-ledgers.xml", text: ledgersXml(rows, config.company), count: new Set(rows.map((r) => r.name.toLowerCase())).size };
  }
  if (p.broken.length) return fail(`${p.broken[0].number}: ${p.broken[0].problem ?? "it doesn't balance."}`);
  const marks = marksNow(), changes = p.vouchers.filter((v) => v.state === "changed"), list = what === "changes" ? changes : p.vouchers.filter((v) => v.state !== "changed"), cancels = what === "changes" ? p.cancels : [];
  if (!list.length && !cancels.length) return fail(what === "changes" ? "Nothing has changed since it was exported." : "There is nothing to export here.");
  const text = what === "changes" ? changesXml(changes.map((voucher) => ({ voucher, was: marks.vouchers[voucher.guid].d })), cancels, config.company) : vouchersXml(list, config.company);
  const at = new Date(now).toISOString(), history = historyNow(), count = list.length + cancels.length;
  for (const v of list) marks.vouchers[v.guid] = { n: v.number, t: v.type, d: v.date, h: fingerprint(v), k: v.kind, r: v.ref, s: "exported", at };
  for (const c of cancels) marks.vouchers[c.guid] = { ...marks.vouchers[c.guid], s: "cancelled", at };
  history.list = [...history.list, { id: `TX-${history.next}`, at, by: actorId, kind: scope.kind, ref: `${scope.ref ?? `${scope.from} to ${scope.to}`}${what === "changes" ? ", changes" : ""}`, vouchers: count, total: list.reduce((s, v) => s + v.total, 0) / 100 }].slice(-HISTORY_MAX);
  history.next += 1;
  const before = load(MARKS);
  if (!save(MARKS, marks)) return fail(SAVE_FAILED);
  if (!save(EXPORTS, history)) { if (before) save(MARKS, before); else remove(MARKS); return fail(SAVE_FAILED); }
  logEvent({ actorId, kind: "tally-export-created", detail: `${scope.kind}: ${count} ${count === 1 ? "voucher" : "vouchers"}${what === "changes" ? ` (${changes.length} changed, ${cancels.length} cancelled)` : ""}` }, now);
  return { ok: true, name: `tally-${scope.kind}-${fileRef(scope)}${what === "changes" ? "-changes" : ""}.xml`, text, count };
}
// ---------- TL2: from Tally, by file (data/tally-import.js reads it) ----------
const text = (v) => (typeof v === "string" ? v : "");
// what was applied last, or null: nothing yet, or someone who may not set Tally up
export function tallyMasters(viewerId) {
  const b = maySetTally(viewerId) ? load(MASTERS) : null;
  if (!isObj(b) || b.version !== 1) return null;
  return { at: b.at, by: b.by, byName: nameOf(b.by), company: text(b.company), ledgers: (Array.isArray(b.ledgers) ? b.ledgers : []).filter((l) => isObj(l) && text(l.name)).map((l) => ({ name: l.name, parent: text(l.parent) })), costCentres: (Array.isArray(b.costCentres) ? b.costCentres : []).filter((c) => text(c)) };
}
const plural = (n, one) => `${n} ${n === 1 ? one : `${one}s`}`;
// read: parseTally()'s answer. Names only are kept; a list the file doesn't hold stays as it was, so ledgers and cost centres can come in two files.
export function applyTallyMasters(actorId, read, now = Date.now()) {
  if (!maySetTally(actorId)) return fail("Only an Admin can change these settings.");
  const ledgers = read?.ok ? read.ledgers : [], costCentres = read?.ok ? read.costCentres : [];
  if (!ledgers.length && !costCentres.length) return fail("There are no ledgers and no cost centres in this file.");
  if (ledgers.length > LEDGER_MAX || costCentres.length > LEDGER_MAX) return fail("This list is too long to keep.");
  const before = tallyMasters(actorId);
  const next = { version: 1, at: new Date(now).toISOString(), by: actorId, company: read.company || before?.company || "", ledgers: ledgers.length ? ledgers.map((l) => ({ name: l.name, parent: l.parent })) : before?.ledgers ?? [], costCentres: costCentres.length ? [...costCentres] : before?.costCentres ?? [] };
  if (!save(MASTERS, next)) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: "tally-masters-imported", detail: [ledgers.length && plural(ledgers.length, "ledger"), costCentres.length && plural(costCentres.length, "cost centre")].filter(Boolean).join(", ") }, now);
  return { ok: true, ledgers: ledgers.length, costCentres: costCentres.length };
}
// one of our own claims, or of our other vouchers, by its number or (renumbered in Tally) its GUID
const CLAIM = /^(CLM(PAY)?\/|officeos-clm)/i, PAY = /^((PAY|SALPAY|STAT|ADV|FNF|FNFPAY|PROV)\/|officeos-(pay|salpay|stat|adv|fnf|fnfpay|prov)-)/i;
const isOne = (v, kind) => [v.number, v.guid, v.remoteId].some((x) => kind.test(x ?? ""));
// Our vouchers of the range beside Tally's. The result goes back to the page and isn't stored: the history gets one line with the counts.
// Someone who may not export one kind doesn't see it here either: Tally's copies of those are left out and counted (hidden), never called "only in Tally".
export function compareWithTally(actorId, read, { from, to }, now = Date.now()) {
  if (!mayExportTally(actorId)) return fail("You can't compare with Tally.");
  if (!read?.ok || !read.vouchers.length) return fail("There are no vouchers in this file.");
  const claims = mayTally(actorId, "claims"), money = mayTally(actorId, "payroll"), theirs = read.vouchers.filter((v) => (claims || !isOne(v, CLAIM)) && (money || !isOne(v, PAY)));
  const r = compareVouchers(tallyPreview(actorId, { kind: "range", from, to }).vouchers, theirs, { from, to }), history = historyNow(), ours = r.rows.length - r.counts.only;
  history.list = [...history.list, { id: `TX-${history.next}`, at: new Date(now).toISOString(), by: actorId, kind: "reconcile", ref: `${from} to ${to}`, vouchers: ours, total: r.ours / 100, counts: r.counts }].slice(-HISTORY_MAX);
  history.next += 1;
  if (!save(EXPORTS, history)) return fail(SAVE_FAILED);
  logEvent({ actorId, kind: "tally-reconciled", detail: `${r.counts.matched} matched, ${r.counts.differs} with another amount, ${r.counts.missing} missing in Tally, ${r.counts.only} only in Tally` }, now);
  return { ok: true, ...r, hidden: read.vouchers.length - theirs.length };
}
// the departments a cost centre is needed for
export const tallyDepartments = () => [...new Set(getAllUsers().map((u) => deptOf(u.department)).filter(Boolean))].sort();