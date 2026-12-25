// data/tally-export.js (TL1, 2026-12-25): the Tally-compatible export, worked out (docs/tally.md). Pure functions only: nothing here reads a store,
// saves, downloads or touches the page. data/tally-store.js reads the records, the settings and what was exported before, and calls these.
//   money     every amount is whole paise inside (an entry's `paise`: a debit above 0, a credit below 0) and two decimals in a file. A voucher's
//             entries always add up to 0: a leftover of up to ₹1 a source row goes to the Round Off ledger; a bigger one is a `problem` and blocks.
//   voucher   { kind, ref, number, guid, type "Journal" | "Payment", date "YYYY-MM-DD", narration, entries: [{ item, name, group, paise, costs? }],
//               total (paise), fromTotals?, problem? }
//   number    from the record's id (PAY/2026-12, SALPAY/..., STAT/PF/2026-12, ADV/AD-1, FNF/FS-1, FNFPAY/FS-1, CLM/EXP-1, CLMPAY/EXP-1, PROV/2026-12);
//   guid      from the number, so the same record always has the same two and an altered or cancelled voucher names the one it replaces.
//   files     vouchersXml (Create), changesXml (Alter and Cancel), ledgersXml (ledger masters): the envelope Tally documents for "Import Data".

// ---------- the ledgers ----------
export const TALLY_GROUPS = ["Indirect Expenses", "Direct Expenses", "Duties & Taxes", "Current Liabilities", "Sundry Creditors", "Loans & Advances (Asset)", "Provisions", "Bank Accounts", "Cash-in-Hand", "Indirect Incomes"];
const EXPENSE = "Indirect Expenses", DUTY = "Duties & Taxes", OWED = "Current Liabilities";
const item = (key, label, name, group, more = {}) => ({ key, label, name, group, ...more });
// What we post, the ledger it goes to unless the settings say otherwise, and the ledger's parent. cost: takes a cost centre. provision: only with provisions on.
export const TALLY_ITEMS = [
  item("salary", "Salary and wages", "Salary and Wages", EXPENSE, { cost: true }),
  item("allowances", "Allowances (HRA, conveyance and others)", "Salary Allowances", EXPENSE, { cost: true }),
  item("overtime", "Overtime", "Overtime", EXPENSE, { cost: true }),
  item("bonus", "Bonus and referral bonus", "Bonus and Incentives", EXPENSE, { cost: true }),
  item("otherEarnings", "Other one-time pay", "Other Employee Pay", EXPENSE, { cost: true }),
  item("reimbursement", "Reimbursements paid with salary", "Staff Reimbursements", EXPENSE, { cost: true }),
  item("employerPf", "Employer PF, with EDLI and PF admin charges", "Employer PF Contribution", EXPENSE, { cost: true }),
  item("employerEsi", "Employer ESI", "Employer ESI Contribution", EXPENSE, { cost: true }),
  item("employerLwf", "Employer labour welfare fund", "Employer LWF Contribution", EXPENSE, { cost: true }),
  item("leaveEncashment", "Leave paid out on leaving", "Leave Encashment", EXPENSE, { cost: true }),
  item("gratuity", "Gratuity", "Gratuity", EXPENSE, { cost: true }),
  item("salaryPayable", "Salary payable (net pay)", "Salary Payable", OWED),
  item("pfPayable", "PF payable", "PF Payable", DUTY),
  item("esiPayable", "ESI payable", "ESI Payable", DUTY),
  item("tdsPayable", "TDS on salary payable", "TDS on Salary Payable", DUTY),
  item("ptPayable", "Professional tax payable", "Professional Tax Payable", DUTY),
  item("lwfPayable", "Labour welfare fund payable", "LWF Payable", DUTY),
  item("otherDeductions", "Other deductions", "Other Deductions Payable", OWED),
  item("employeeAdvances", "Employee advances", "Employee Advances", "Loans & Advances (Asset)"),
  item("fnfPayable", "Full and final settlement payable", "Full and Final Payable", OWED),
  item("noticeRecovery", "Notice pay recovered", "Notice Pay Recovery", "Indirect Incomes"),
  item("employeePayable", "Expense claims payable to employees", "Employee Reimbursements Payable", OWED),
  item("gratuityProvision", "Gratuity provision", "Gratuity Provision", "Provisions", { provision: true }),
  item("bank", "Bank", "Bank Account", "Bank Accounts"),
  item("cash", "Cash (advances paid in cash)", "Cash", "Cash-in-Hand"),
  item("roundOff", "Round off", "Round Off", EXPENSE),
];
const CLAIM_LEDGERS = { travel: "Travel Expenses", meals: "Meals and Refreshments", fuel: "Fuel Expenses", software: "Software Subscriptions", other: "Other Staff Expenses" };
export const claimItem = (category) => `expense:${category}`;
// The fixed items and one per claim category ({ key: label }). A category nobody has given a ledger yet has no name, so it stops a download.
export function tallyItems(categories = {}) {
  const claims = Object.entries(categories).map(([k, label]) => item(claimItem(k), `Expense claims: ${label}`, CLAIM_LEDGERS[k] ?? "", EXPENSE, { cost: true }));
  const at = TALLY_ITEMS.findIndex((i) => i.key === "salaryPayable");
  return [...TALLY_ITEMS.slice(0, at), ...claims, ...TALLY_ITEMS.slice(at)];
}

// ---------- the settings ----------
export const TALLY_STYLES = { consolidated: "One voucher for each run", employee: "One voucher for each person" };
export const NAME_MAX = 100;
const isObj = (v) => Boolean(v) && typeof v === "object" && !Array.isArray(v);
export const cleanName = (v) => cleanText(v).slice(0, NAME_MAX).trim();
// what is stored, read safely: anything missing or broken is the default. company null = the app's own company name (data/tally-store.js)
export function readConfig(raw) {
  const b = isObj(raw) && raw.version === 1 ? raw : {};
  const ledgers = {};
  for (const [k, l] of Object.entries(isObj(b.ledgers) ? b.ledgers : {})) if (isObj(l)) ledgers[k] = { name: cleanName(l.name), group: TALLY_GROUPS.includes(l.group) ? l.group : null };
  return { version: 1, company: typeof b.company === "string" ? cleanName(b.company) : null, style: Object.hasOwn(TALLY_STYLES, b.style ?? "") ? b.style : "consolidated", costCentres: b.costCentres === true, provisions: b.provisions === true, ledgers };
}
// every item with the ledger it goes to now; fresh: the settings were saved before this item existed, so it is on its default
export function ledgerRows(config, items) {
  const saved = Object.keys(config.ledgers).length > 0;
  return items.map((i) => { const l = config.ledgers[i.key]; return { key: i.key, label: i.label, cost: Boolean(i.cost), provision: Boolean(i.provision), name: l ? l.name : i.name, group: l?.group ?? i.group, fresh: saved && !l }; });
}
// what the "Check" button lists: { unmapped: [rows], duplicates: [{ name, rows }], fresh: [rows] }
export function checkLedgers(rows) {
  const byName = new Map();
  for (const r of rows) if (r.name) { const k = r.name.toLowerCase(); byName.set(k, [...(byName.get(k) ?? []), r]); }
  return { unmapped: rows.filter((r) => !r.name), duplicates: [...byName.values()].filter((l) => l.length > 1).map((l) => ({ name: l[0].name, rows: l })), fresh: rows.filter((r) => r.fresh) };
}

// ---------- money and dates ----------
export const paiseOf = (rupees) => { const n = Number(rupees ?? 0); return Math.round(Math.abs(n) * 100 + 1e-6) * (n < 0 ? -1 : 1) + 0; };
export const amountText = (paise) => `${paise < 0 ? "-" : ""}${Math.floor(Math.abs(paise) / 100)}.${String(Math.abs(paise) % 100).padStart(2, "0")}`;
export const tallyDate = (day) => day.replace(/-/g, "");
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const two = (n) => String(n).padStart(2, "0");
export const tagDate = (day) => `${day.slice(8, 10)}-${MONTHS[Number(day.slice(5, 7)) - 1]}-${day.slice(0, 4)}`;
export const monthName = (month) => `${LONG[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}`;
export const lastDayOf = (month) => `${month}-${two(new Date(Date.UTC(Number(month.slice(0, 4)), Number(month.slice(5, 7)), 0)).getUTCDate())}`;
// the Indian financial year (April to March) a day falls in, by the year it starts in: 31 Mar 2027 is 2026, 1 Apr 2027 is 2027
export const fyStartOf = (day) => Number(day.slice(0, 4)) - (Number(day.slice(5, 7)) < 4 ? 1 : 0);
export const fyName = (start) => `${start}-${two((start + 1) % 100)}`;
export const PERIODS = { month: "Month", quarter: "Quarter", year: "Financial year" };
// a period by its first month: { from, to, name }. kind month | quarter (Apr-Jun, Jul-Sep, Oct-Dec, Jan-Mar) | year (April to March)
export function periodRange(kind, key) {
  if (kind === "year") { const y = Number(key); return { from: `${y}-04-01`, to: `${y + 1}-03-31`, name: `FY ${fyName(y)}` }; }
  if (kind === "quarter") { const y = Number(key.slice(0, 4)), m = Number(key.slice(5, 7)); return { from: `${key}-01`, to: lastDayOf(`${y}-${two(m + 2)}`), name: `${MONTHS[m - 1]} to ${MONTHS[m + 1]} ${y}` }; }
  return { from: `${key}-01`, to: lastDayOf(key), name: monthName(key) };
}
// the period a day is in, by its key
export function periodOf(kind, day) {
  if (kind === "year") return String(fyStartOf(day));
  const m = Number(day.slice(5, 7));
  return kind === "quarter" ? `${day.slice(0, 4)}-${two(m - ((m - 1) % 3))}` : day.slice(0, 7);
}
// the periods to choose from, newest first: from the one `last` is in back to the one `first` is in
export function periodChoices(kind, first, last) {
  const out = [];
  let key = periodOf(kind, last < first ? first : last);
  const end = periodOf(kind, first);
  while (key >= end && out.length < 120) {
    out.push({ key, ...periodRange(kind, key) });
    if (kind === "year") key = String(Number(key) - 1);
    else { const n = Number(key.slice(0, 4)) * 12 + Number(key.slice(5, 7)) - 1 - (kind === "quarter" ? 3 : 1); key = `${Math.floor(n / 12)}-${two((n % 12) + 1)}`; }
  }
  return out;
}

// ---------- one voucher ----------
export const guidOf = (number) => `officeos-${number.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
const ROUND_LIMIT = 100;   // paise a source row
// lines: [{ item, paise (a debit above 0, a credit below 0), cost? (a department) }] -> a voucher, or null when nothing is left to post.
export function makeVoucher({ kind, ref, number, type, date, narration, lines, sources = 1, ledgers, costCentres = false, ...more }) {
  const sums = new Map(), costs = new Map();
  for (const l of lines) {
    sums.set(l.item, (sums.get(l.item) ?? 0) + l.paise);
    if (!costs.has(l.item)) costs.set(l.item, new Map());
    const c = costs.get(l.item), name = l.cost || "Not in a department";
    c.set(name, (c.get(name) ?? 0) + l.paise);
  }
  const bad = [...sums.values()].some((v) => !Number.isFinite(v));
  const off = bad ? 0 : [...sums.values()].reduce((s, v) => s + v, 0);
  let problem = bad ? "One of the figures isn't a number." : null;
  if (off && Math.abs(off) <= ROUND_LIMIT * sources) sums.set("roundOff", (sums.get("roundOff") ?? 0) - off);
  else if (off) problem = `The figures are off by ₹${amountText(Math.abs(off))}, too much for rounding.`;
  const entries = [...sums].filter(([, paise]) => paise !== 0).map(([key, paise]) => {
    const l = ledgers.get(key) ?? { name: "", group: EXPENSE, label: key };
    const split = costCentres && l.cost ? [...costs.get(key)].filter(([, p]) => p !== 0).map(([name, p]) => ({ name, paise: p })) : [];
    return { item: key, label: l.label, name: l.name, group: l.group, paise, ...(split.length ? { costs: split } : {}) };
  });
  if (!entries.length) return null;
  const order = [...ledgers.keys()], place = (e) => (e.item === "roundOff" ? 9999 : order.indexOf(e.item));
  entries.sort((a, b) => (a.paise > 0 ? 0 : 1) - (b.paise > 0 ? 0 : 1) || place(a) - place(b));
  return { kind, ref, number, guid: guidOf(number), type, date, narration: cleanText(narration), entries, total: entries.reduce((s, e) => s + (e.paise > 0 ? e.paise : 0), 0), ...more, ...(problem ? { problem } : {}) };
}
export const isBalanced = (v) => !v.problem && v.entries.reduce((s, e) => s + e.paise, 0) === 0 && v.entries.every((e) => !e.costs || e.costs.reduce((s, c) => s + c.paise, 0) === e.paise);

// ---------- the records into vouchers ----------
const EARNING = { bonus: "bonus", referral: "bonus", arrears: "salary", reimbursement: "reimbursement" };
const PAYABLE = { pf: "pfPayable", esi: "esiPayable", tds: "tdsPayable", pt: "ptPayable", lwf: "lwfPayable" };
// what an earning or a deduction goes to, from where the store says it came from; itemKind(id) is the one-time item's kind
function earningItem(e, itemKind) {
  if (e.source === "overtime" || e.key === "overtime") return "overtime";
  if (e.source?.startsWith("referral:")) return "bonus";
  return EARNING[itemKind(e.key)] ?? "otherEarnings";
}
const deductionItem = (source) => (source?.startsWith("advance:") ? "employeeAdvances" : "otherDeductions");

// One person's row of an approved run (the frozen new-rules row, or the older one) -> its journal lines, the net to pay last
export function payLines(row, { cost = null, itemKind = () => null } = {}) {
  const lines = [], add = (key, rupees, sign) => { const paise = paiseOf(rupees) * sign; if (paise) lines.push({ item: key, paise, cost }); };
  if (Array.isArray(row.components)) {
    for (const c of row.components) add(["basic", "stipend"].includes(c.key) ? "salary" : "allowances", c.amount, 1);
    for (const e of row.earnings ?? []) add(earningItem(e, itemKind), e.amount, 1);
    for (const [k, v] of Object.entries(row.deductions ?? {})) add(PAYABLE[k] ?? "otherDeductions", v, -1);
    for (const d of row.otherDeductions ?? []) add(deductionItem(d.source), d.amount, -1);
    const e = row.employer ?? {};
    for (const [key, owed, sum] of [["employerPf", "pfPayable", ["pf", "edli", "pfAdmin"]], ["employerEsi", "esiPayable", ["esi"]], ["employerLwf", "lwfPayable", ["lwf"]]])
      for (const k of sum) { add(key, e[k], 1); add(owed, e[k], -1); }
  } else {
    for (const [k, v] of Object.entries(row.earnings ?? {})) add(k === "basic" ? "salary" : "allowances", v, 1);
    for (const [k, v] of Object.entries(row.deductionLines ?? {})) add(PAYABLE[k] ?? "otherDeductions", v, -1);
    add("employerPf", row.employerPf, 1); add("pfPayable", row.employerPf, -1);
  }
  add("salaryPayable", row.net, -1);
  return lines;
}
// people: [{ userId, name, lines }]. The month's journal, one for the run or one for each person.
export function payrollVouchers({ month, people, style, ...shared }) {
  const base = { kind: "payroll", ref: month, type: "Journal", date: lastDayOf(month), ...shared };
  if (style === "employee") return people.map((p) => makeVoucher({ ...base, number: `PAY/${month}/${p.userId}`, narration: `Salary for ${monthName(month)}: ${p.name} (${p.userId})`, lines: p.lines })).filter(Boolean);
  return [makeVoucher({ ...base, number: `PAY/${month}`, narration: `Salary for ${monthName(month)}, ${people.length} ${people.length === 1 ? "person" : "people"}`, lines: people.flatMap((p) => p.lines), sources: Math.max(1, people.length) })].filter(Boolean);
}
// payments: [{ userId, name, amount (rupees), paidOn, fileId }]. One voucher for each bank file and day (what the bank statement shows), or for each person.
export function salaryPaymentVouchers({ month, payments, style, ...shared }) {
  const base = { kind: "salary-payment", ref: month, type: "Payment", ...shared }, both = (rupees) => [{ item: "salaryPayable", paise: paiseOf(rupees) }, { item: "bank", paise: -paiseOf(rupees) }];
  if (style === "employee") return payments.map((p) => makeVoucher({ ...base, number: `SALPAY/${month}/${p.userId}`, date: p.paidOn, narration: `Salary paid for ${monthName(month)}: ${p.name} (${p.userId})`, lines: both(p.amount) })).filter(Boolean);
  const groups = new Map();
  for (const p of payments) { const k = `${p.fileId || "DIRECT"}/${tallyDate(p.paidOn)}`; groups.set(k, [...(groups.get(k) ?? []), p]); }
  return [...groups].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([k, l]) => makeVoucher({ ...base, number: `SALPAY/${month}/${k}`, date: l[0].paidOn, narration: `Salary paid for ${monthName(month)}, ${l.length} ${l.length === 1 ? "person" : "people"}${l[0].fileId ? `, bank file ${l[0].fileId}` : ""}`, lines: l.flatMap((p) => both(p.amount)), sources: l.length })).filter(Boolean);
}
export const STATUTORY = [["PF", "pfPayable", "PF"], ["ESI", "esiPayable", "ESI"], ["TDS", "tdsPayable", "TDS on salary"], ["PT", "ptPayable", "Professional tax"]];
// The app keeps no record of a statutory payment, so each is built from what the month's journals say is payable, on its due date once that has come.
// journals: the month's payroll and settlement journals; due: { PF, ESI, TDS, PT } days
export function statutoryVouchers({ month, journals, due, today, ...shared }) {
  return STATUTORY.map(([code, key, name]) => {
    const owed = -journals.reduce((s, v) => s + v.entries.filter((e) => e.item === key).reduce((x, e) => x + e.paise, 0), 0);
    if (owed <= 0 || !due[code] || due[code] > today) return null;
    return makeVoucher({ kind: "statutory", ref: month, number: `STAT/${code}/${month}`, type: "Payment", date: due[code], narration: `${name} for ${monthName(month)}, built from the month's payable total`, lines: [{ item: key, paise: owed }, { item: "bank", paise: -owed }], fromTotals: true, ...shared });
  }).filter(Boolean);
}
export function advanceVoucher({ advance, name, ...shared }) {
  const paise = paiseOf(advance.amount);
  return makeVoucher({ kind: "advance", ref: advance.id, number: `ADV/${advance.id}`, type: "Payment", date: advance.payout.date, narration: `Advance ${advance.id} given to ${name} (${advance.userId})`, lines: [{ item: "employeeAdvances", paise }, { item: advance.payout.mode === "cash" ? "cash" : "bank", paise: -paise }], ...shared });
}
// An approved settlement's statement -> its journal, and the payment once paid. date: the day it was approved
export function settlementVouchers({ settlement: s, name, date, paidOn, cost = null, itemKind = () => null, ...shared }) {
  const lines = [], base = { kind: "settlement", ref: s.id, ...shared };
  for (const l of s.statement.lines) {
    let key;
    if (l.side === "earning") key = l.key === "pay" ? "salary" : l.key.startsWith("encashment:") ? "leaveEncashment" : l.key === "gratuity" ? "gratuity" : earningItem(l, itemKind);
    else key = PAYABLE[l.key] ?? (l.source === "notice" ? "noticeRecovery" : deductionItem(l.source));
    lines.push({ item: key, paise: paiseOf(l.amount) * (l.side === "earning" ? 1 : -1), cost });
  }
  const net = paiseOf(s.statement.net), who = `${name} (${s.userId})`;
  lines.push({ item: "fnfPayable", paise: -net });
  return [makeVoucher({ ...base, number: `FNF/${s.id}`, type: "Journal", date, narration: `Full and final settlement ${s.id}: ${who}`, lines }),
    paidOn && net ? makeVoucher({ ...base, number: `FNFPAY/${s.id}`, type: "Payment", date: paidOn, narration: `Full and final settlement ${s.id} paid: ${who}`, lines: [{ item: "fnfPayable", paise: net }, { item: "bank", paise: -net }] }) : null].filter(Boolean);
}
// An approved claim -> its journal, and the payment once paid. advanceUsed (rupees): the part set against an advance already given
export function claimVouchers({ claim: c, name, category, advanceUsed = 0, approvedOn, paidOn, cost = null, ...shared }) {
  const all = paiseOf(c.amount), used = Math.min(all, paiseOf(advanceUsed)), rest = all - used, base = { kind: "claim", ref: c.id, ...shared }, who = `${name} (${c.userId})`;
  return [makeVoucher({ ...base, number: `CLM/${c.id}`, type: "Journal", date: approvedOn, narration: `Expense claim ${c.id}, ${category}: ${who}`, lines: [{ item: claimItem(c.category), paise: all, cost }, { item: "employeeAdvances", paise: -used }, { item: "employeePayable", paise: -rest }] }),
    paidOn && rest ? makeVoucher({ ...base, number: `CLMPAY/${c.id}`, type: "Payment", date: paidOn, narration: `Expense claim ${c.id} paid: ${who}`, lines: [{ item: "employeePayable", paise: rest }, { item: "bank", paise: -rest }] }) : null].filter(Boolean);
}
// people: [{ amount (rupees), cost }], the gratuity set aside in the month. The store keeps no monthly bonus figure, so there is no bonus provision.
export const provisionVoucher = ({ month, people, ...shared }) => makeVoucher({ kind: "provision", ref: month, number: `PROV/${month}`, type: "Journal", date: lastDayOf(month), narration: `Gratuity set aside for ${monthName(month)}`,
  lines: people.flatMap((p) => [{ item: "gratuity", paise: paiseOf(p.amount), cost: p.cost }, { item: "gratuityProvision", paise: -paiseOf(p.amount) }]), sources: Math.max(1, people.length), ...shared });

// ---------- the files ----------
// Text XML 1.0 can carry: control characters, half surrogate pairs and U+FFFE/U+FFFF left out, line breaks and tabs as one space
export function cleanText(v) {
  let out = "";
  for (const ch of String(v ?? "")) {
    const c = ch.codePointAt(0);
    if (c === 9 || c === 10 || c === 13) out += " ";
    else if (c >= 32 && !(c >= 0x7f && c <= 0x9f) && !(c >= 0xd800 && c <= 0xdfff) && (c & 0xfffe) !== 0xfffe) out += ch;
  }
  return out.replace(/ {2,}/g, " ").trim();
}
export const xmlText = (v) => cleanText(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
const tag = (name, value, pad) => `${pad}<${name}>${xmlText(value)}</${name}>`;
const flag = (paise) => (paise > 0 ? "Yes" : "No");
// Tally's samples: a debit is ISDEEMEDPOSITIVE Yes with a minus amount, a credit is No with a plain amount
const signed = (paise) => amountText(-paise);
function entryXml(e) {
  const p = "       ", out = [`      <ALLLEDGERENTRIES.LIST>`, tag("LEDGERNAME", e.name, p), tag("ISDEEMEDPOSITIVE", flag(e.paise), p), tag("AMOUNT", signed(e.paise), p)];
  if (e.costs) {
    out.push(`${p}<CATEGORYALLOCATIONS.LIST>`, tag("CATEGORY", "Primary Cost Category", `${p} `), tag("ISDEEMEDPOSITIVE", flag(e.paise), `${p} `));
    for (const c of e.costs) out.push(`${p} <COSTCENTREALLOCATIONS.LIST>`, tag("NAME", c.name, `${p}  `), tag("AMOUNT", signed(c.paise), `${p}  `), `${p} </COSTCENTREALLOCATIONS.LIST>`);
    out.push(`${p}</CATEGORYALLOCATIONS.LIST>`);
  }
  out.push(`      </ALLLEDGERENTRIES.LIST>`);
  return out;
}
// was: the day it was exported with, for Alter and Cancel (Tally finds the voucher by that day, its number and its type)
function voucherXml(v, action = "Create", was = v.date) {
  const p = "      ", find = action === "Create" ? "" : ` DATE="${tagDate(was)}" TAGNAME="Voucher Number" TAGVALUE="${xmlText(v.number)}"`;
  const head = [`     <VOUCHER REMOTEID="${xmlText(v.guid)}" VCHTYPE="${xmlText(v.type)}" ACTION="${action}"${find} OBJVIEW="Accounting Voucher View">`];
  const body = action === "Cancel" ? [tag("GUID", v.guid, p), tag("VOUCHERTYPENAME", v.type, p), tag("VOUCHERNUMBER", v.number, p), tag("NARRATION", "Cancelled in the HRMS", p)]
    : [tag("DATE", tallyDate(v.date), p), tag("GUID", v.guid, p), tag("NARRATION", v.narration, p), tag("VOUCHERTYPENAME", v.type, p), tag("VOUCHERNUMBER", v.number, p), tag("PERSISTEDVIEW", "Accounting Voucher View", p), tag("EFFECTIVEDATE", tallyDate(v.date), p), ...v.entries.flatMap(entryXml)];
  return [...head, ...body, "     </VOUCHER>"].join("\r\n");
}
function envelope(report, company, messages) {
  return ['<?xml version="1.0" encoding="UTF-8"?>', "<ENVELOPE>", " <HEADER>", "  <TALLYREQUEST>Import Data</TALLYREQUEST>", " </HEADER>", " <BODY>", "  <IMPORTDATA>", "   <REQUESTDESC>", `    <REPORTNAME>${report}</REPORTNAME>`,
    ...(company ? ["    <STATICVARIABLES>", tag("SVCURRENTCOMPANY", company, "     "), "    </STATICVARIABLES>"] : []), "   </REQUESTDESC>", "   <REQUESTDATA>",
    ...messages.flatMap((m) => ['    <TALLYMESSAGE xmlns:UDF="TallyUDF">', m, "    </TALLYMESSAGE>"]), "   </REQUESTDATA>", "  </IMPORTDATA>", " </BODY>", "</ENVELOPE>", ""].join("\r\n");
}
export const vouchersXml = (vouchers, company) => envelope("Vouchers", company, vouchers.map((v) => voucherXml(v)));
// changes: [{ voucher, was }] for Alter; cancels: [{ number, guid, type, was }]
export const changesXml = (changes, cancels, company) => envelope("Vouchers", company, [...changes.map((c) => voucherXml(c.voucher, "Alter", c.was)), ...cancels.map((c) => voucherXml(c, "Cancel", c.was))]);
// each ledger once, however many of our items go to it
export function ledgersXml(rows, company) {
  const seen = new Set(), p = "      ";
  const list = rows.filter((r) => { const k = r.name.toLowerCase(); if (!k || seen.has(k)) return false; seen.add(k); return true; });
  return envelope("All Masters", company, list.map((r) => [`     <LEDGER NAME="${xmlText(r.name)}" ACTION="Create">`, tag("NAME", r.name, p), tag("PARENT", r.group, p), "     </LEDGER>"].join("\r\n")));
}

// ---------- exported before, and changed since ----------
// A short fingerprint of what a voucher's file says (cyrb53): the same record gives the same one, any change gives another
export function fingerprint(v) {
  const s = voucherXml(v);
  let a = 0xdeadbeef, b = 0x41c6ce57;
  for (let i = 0; i < s.length; i += 1) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}
export const VOUCHER_STATE = { new: "New", same: "Exported before", changed: "Changed since export" };
// marks: { <guid>: { n number, t type, d day, h fingerprint, k kind, r ref, s "exported" | "cancelled" } }
export function stateOf(v, marks) {
  const m = marks[v.guid];
  return !m || m.s === "cancelled" ? "new" : m.h === fingerprint(v) ? "same" : "changed";
}
// what was exported and has no voucher any more: { number, guid, type, was, kind, ref }
export function cancelsOf(marks, liveGuids) {
  return Object.entries(marks).filter(([guid, m]) => m.s !== "cancelled" && !liveGuids.has(guid)).map(([guid, m]) => ({ guid, number: m.n, type: m.t, was: m.d, kind: m.k, ref: m.r })).sort((a, b) => (a.was + a.number < b.was + b.number ? -1 : 1));
}

// ---------- the reconciliation ----------
// per ledger, in paise: [{ name, group, debit, credit }] by name, to hold against Tally's trial balance
export function reconcile(vouchers) {
  const by = new Map();
  for (const v of vouchers) for (const e of v.entries) {
    const k = e.name.toLowerCase(), r = by.get(k) ?? { name: e.name, group: e.group, debit: 0, credit: 0 };
    if (e.paise > 0) r.debit += e.paise; else r.credit -= e.paise;
    by.set(k, r);
  }
  return [...by.values()].sort((a, b) => a.name.localeCompare(b.name));
}
export const reconcileRows = (rows) => [["Ledger", "Parent group", "Debit", "Credit"], ...rows.map((r) => [r.name, r.group, amountText(r.debit), amountText(r.credit)]),
  ["Total", "", amountText(rows.reduce((s, r) => s + r.debit, 0)), amountText(rows.reduce((s, r) => s + r.credit, 0))]];