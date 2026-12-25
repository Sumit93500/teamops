// TL2's harness (bundled Chromium, headless): import from Tally by file (docs/tally.md). Letters: P the pure reader (assets/js/data/tally-import.js), R our vouchers beside
// Tally's, D the store (assets/js/data/tally-store.js), U the masters sheet and the mapping, C the comparison sheet, W who may, S screens, Z page errors.
// usage: node tl2.mjs <app dist> <repo root> <shots dir>   [ONLY=PRDUCWSZ] [PORT=9941] [SAMPLES=1 writes docs/samples] [WIDTHS=1280,412]
// The data is TL1's own fixture (tl1.mjs --fixture, in a child process); the store checks run in another child (--store). Now is Wednesday 30 December 2026, 15:00 (IST).
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-30", FY = { from: "2026-04-01", to: "2027-03-31" };
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ARJUN = "EMP-1105";
const url = (root, p) => new URL("file:///" + path.resolve(root, "assets", "js", p).replace(/\\/g, "/")).href;
const enc = (s) => new TextEncoder().encode(s), utf16 = (s, { mark = true, big = false } = {}) => { const b = Buffer.from((mark ? "\ufeff" : "") + s, "utf16le"); return new Uint8Array(big ? b.swap16() : b); };

if (process.argv[2] === "--store") {
  const [ROOT, FIX, OUTFILE] = process.argv.slice(3), out = [], ok = (n, label, cond, detail = "") => out.push([n, label, Boolean(cond), typeof detail === "string" ? detail : JSON.stringify(detail)]);
  process.on("uncaughtException", (e) => { ok("D0", "the store checks ran to the end", false, String(e.stack).slice(0, 700)); fs.writeFileSync(OUTFILE, JSON.stringify({ out, samples: null })); process.exit(0); });
  const now = Date.UTC(2026, 11, 30, 9, 30), RealDate = Date, mem = new Map();
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } static UTC(...a) { return RealDate.UTC(...a); } };
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const seed = JSON.parse(fs.readFileSync(FIX, "utf8")).paid, fill = () => { mem.clear(); for (const [k, v] of Object.entries(seed)) mem.set(k, v); }, box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
  fill();
  const T = await import(url(ROOT, "data/tally-store.js")), I = await import(url(ROOT, "data/tally-import.js")), E = await import(url(ROOT, "data/tally-export.js")), A = await import(url(ROOT, "data/audit-trail.js")), L = await import(url(ROOT, "data/audit-log.js")), { toCsv } = await import(url(ROOT, "data/csv.js")), { ALL_PERMISSIONS } = await import(url(ROOT, "config/permissions.js"));
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), read = (s) => I.parseTally(typeof s === "string" ? enc(s) : s);
  // ---------- the samples: what Tally would hand back after the demo's vouchers were imported, with four things to find ----------
  const COMPANY = "Northwind Technologies Pvt. Ltd.", ours = T.tallyPreview(KABIR, { kind: "range", ...FY }).vouchers, bare = (x) => x.replace(/ ACTION="Create">/g, " RESERVEDNAME=\"\">");
  const more = [["Sales Accounts", "Sales Accounts"], ["Electricity Expenses", "Indirect Expenses"], ["Office Rent", "Indirect Expenses"], ["Output CGST", "Duties & Taxes"], ["Output SGST", "Duties & Taxes"], ["Mehta & Sons <Printers>", "Sundry Creditors"]].map(([name, group]) => ({ name, group }));
  const masters = bare(E.ledgersXml([...T.tallyRows().filter((r) => r.key !== "overtime"), ...more], COMPANY));
  const other = (number, type, date, name, against, paise, narration) => ({ number, guid: `4f1c2a9e-77b0-4c1d-9a55-0d6a1b7e2f10-${number.replace(/\D/g, "").padStart(8, "0")}`, type, date, narration, entries: [{ name, paise }, { name: against, paise: -paise }] });
  const daybook = E.vouchersXml([...ours.filter((v) => v.number !== "ADV/AD-1").map((v) => (v.number === "ADV/AD-2" ? { ...v, number: "38" } : v.number === "STAT/PF/2026-11" ? { ...v, entries: v.entries.map((e) => ({ ...e, paise: e.paise + Math.sign(e.paise) * 15000 })) } : v)),
    other("212", "Payment", "2026-11-09", "Electricity Expenses", "Bank Account", 1864200, "Electricity for October"), other("INV-0481", "Sales", "2026-11-21", "Sundry Debtors", "Sales Accounts", 35400000, "Invoice INV-0481")].sort((a, b) => (a.date < b.date ? -1 : 1)), COMPANY);
  const centres = toCsv([["Cost centre"], ...[...T.tallyDepartments().slice(1), "Head Office"].map((d) => [d])]);
  const wide = (x) => Buffer.from(utf16(x.replace('encoding="UTF-8"', 'encoding="UTF-16"'))).toString("base64"), samples = { masters, daybook, centres, masters16: wide(masters), daybook16: wide(daybook) };
  // ---------- before Apply ----------
  fill();
  const M = read(masters), DB = read(daybook), C = read(centres), clean = JSON.stringify([...mem]);
  ok("D1", "reading a file stores nothing; before Apply there is no list", M.ok && DB.ok && C.ok && JSON.stringify([...mem]) === clean && T.tallyMasters(AARAV) === null);
  ok("D2", "a person without the settings permission can't apply, and sees no list: Finance, HR, an employee", [KABIR, PRIYA, ARJUN, null].every((id) => !T.applyTallyMasters(id, M).ok && T.tallyMasters(id) === null) && !mem.has("officeos:tally-masters"));
  // ---------- Apply ----------
  const big = read(`<ENVELOPE><BODY><IMPORTDATA><REQUESTDATA><TALLYMESSAGE><LEDGER NAME="Bank Account"><PARENT>Bank Accounts</PARENT><OPENINGBALANCE>-998877.66</OPENINGBALANCE><BANKDETAILS>50100012345678</BANKDETAILS><INCOMETAXNUMBER>ABCDE1234F</INCOMETAXNUMBER></LEDGER></TALLYMESSAGE><TALLYMESSAGE><VOUCHER VCHTYPE="Payment"><DATE>20261109</DATE><VOUCHERNUMBER>SECRETNO</VOUCHERNUMBER><NARRATION>Secretwords</NARRATION></VOUCHER></TALLYMESSAGE></REQUESTDATA></IMPORTDATA></BODY></ENVELOPE>`);
  const keysBefore = Object.fromEntries(mem), r0 = T.applyTallyMasters(AARAV, big), k0 = box("tally-masters"), all = JSON.stringify([...mem]);
  ok("D3", "Apply stores { version, at, by, company, ledgers: [{ name, parent }], costCentres } and nothing more: no file, no voucher, no balance, no bank or tax number", r0.ok && same(Object.keys(k0), ["version", "at", "by", "company", "ledgers", "costCentres"]) && k0.version === 1 && k0.by === AARAV && same(k0.ledgers, [{ name: "Bank Account", parent: "Bank Accounts" }]) && !/ENVELOPE|TALLYMESSAGE|998877|50100012345678|ABCDE1234F|SECRETNO|Secretwords/.test(all), k0);
  ok("D4", "no other stored record moved: only tally-masters and the audit log", [...mem].every(([k, v]) => /tally-masters|audit/.test(k) || keysBefore[k] === v) && Object.keys(keysBefore).every((k) => mem.has(k)), [...mem].filter(([k, v]) => keysBefore[k] !== v).map(([k]) => k));
  fill();
  const r1 = T.applyTallyMasters(AARAV, M), r2 = T.applyTallyMasters(AARAV, C), both = T.tallyMasters(AARAV);
  ok("D5", "ledgers and cost centres may come in two files: the second leaves the first's list; a newer list replaces the old one whole", r1.ok && r2.ok && both.ledgers.length === M.ledgers.length && both.costCentres.length === C.costCentres.length && both.company === COMPANY && both.byName === "Aarav Mehta" && (T.applyTallyMasters(AARAV, big), T.tallyMasters(AARAV).ledgers.length === 1 && T.tallyMasters(AARAV).costCentres.length === C.costCentres.length));
  const listOf = (n) => read(`<ENVELOPE><BODY>${Array.from({ length: n }, (_, i) => `<TALLYMESSAGE><LEDGER NAME="Ledger ${i}"><PARENT>Sundry Debtors</PARENT></LEDGER></TALLYMESSAGE>`).join("")}</BODY></ENVELOPE>`);
  const many = listOf(5000), over = listOf(5001);
  ok("D6", "5,000 ledgers are kept; 5,001 are refused in words", many.ok && T.applyTallyMasters(AARAV, many).ok && T.tallyMasters(AARAV).ledgers.length === 5000 && !over.ok && /5,001 ledgers/.test(over.error) && !T.applyTallyMasters(AARAV, { ...many, ledgers: [...many.ledgers, { name: "x", parent: "" }] }).ok);
  ok("D7", "Apply refuses a file with only vouchers, or one that couldn't be read", !T.applyTallyMasters(AARAV, DB).ok && !T.applyTallyMasters(AARAV, read("nonsense")).ok && !T.applyTallyMasters(AARAV, null).ok);
  mem.set("officeos:tally-masters", JSON.stringify({ version: 1, ledgers: [7, { name: "Kept" }, { parent: "x" }], costCentres: "no" })); const odd = T.tallyMasters(AARAV);
  mem.set("officeos:tally-masters", JSON.stringify({ version: 9 }));
  ok("D8", "a broken stored list reads as what is sound in it, or none", same(odd.ledgers, [{ name: "Kept", parent: "" }]) && same(odd.costCentres, []) && T.tallyMasters(AARAV) === null);
  // ---------- departments ----------
  const dep = T.tallyDepartments(), m1 = I.matchDepartments(dep, C.costCentres), m2 = I.matchDepartments(dep, dep.map((d) => d.toUpperCase()));
  ok("D9", "departments matched with cost centres in any case, the rest listed", m1.total === dep.length && m1.matched.length === dep.length - 1 && same(m1.unmatched, [dep[0]]) && m2.unmatched.length === 0 && I.matchDepartments(dep, []).matched.length === 0, m1);
  // ---------- the comparison ----------
  fill();
  const c1 = T.compareWithTally(KABIR, DB, FY), of = (s) => c1.rows.filter((r) => r.status === s), hist = box("tally-exports").list;
  ok("D10", "the sample Day Book: one amount differs, one is missing, two are only in Tally, the rest match", c1.ok && same(c1.counts, { differs: 1, missing: 1, matched: ours.length - 2, only: 2 }) && of("differs")[0].number === "STAT/PF/2026-11" && of("differs")[0].theirs - of("differs")[0].ours === 15000 && of("missing")[0].number === "ADV/AD-1" && same(of("only").map((r) => r.number).sort(), ["212", "INV-0481"]), c1.counts);
  ok("D11", "the renumbered one is found by its GUID", of("matched").filter((r) => r.by === "guid").map((r) => r.number).join() === "ADV/AD-2" && of("matched").every((r) => r.by), of("matched").map((r) => [r.number, r.by]));
  ok("D12", "one line in the history: { id, at, by, kind reconcile, ref, vouchers, total, counts }, no voucher, no file, nothing else stored", hist.length === 1 && same(Object.keys(hist[0]), ["id", "at", "by", "kind", "ref", "vouchers", "total", "counts"]) && hist[0].kind === "reconcile" && hist[0].vouchers === ours.length && same(hist[0].counts, c1.counts) && !/STAT\/|ADV\/|INV-0481|ENVELOPE|Electricity/.test(JSON.stringify(hist)) && !mem.has("officeos:tally-marks") && !mem.has("officeos:tally-masters"), hist);
  const c2 = T.compareWithTally(AARAV, DB, FY);
  ok("D13", "the Admin, who can't export claims, doesn't see Tally's claim vouchers: left out and counted, never 'only in Tally'", c2.ok && c2.hidden === ours.filter((v) => v.kind === "claim").length && c2.hidden > 0 && !c2.rows.some((r) => /^CLM/.test(r.number)) && c2.counts.only === 2, [c2.hidden, c2.counts]);
  const c2b = T.compareWithTally(AARAV, read(daybook.replaceAll("<VOUCHERNUMBER>CLM/EXP-3107<", "<VOUCHERNUMBER>39<")), FY);
  ok("D13b", "a claim Tally renumbered is known by its GUID and left out too", c2b.hidden === c2.hidden && !c2b.rows.some((r) => r.number === "39"), c2b.counts);
  const size = JSON.stringify(box("tally-exports"));
  ok("D14", "without an export permission: no comparison, nothing stored (HR, an employee, nobody)", [PRIYA, ARJUN, null].every((id) => !T.compareWithTally(id, DB, FY).ok) && JSON.stringify(box("tally-exports")) === size && !T.compareWithTally(KABIR, M, FY).ok);
  T.makeTallyFile(KABIR, { kind: "advances", ...FY }, "vouchers");
  const c3 = T.compareWithTally(KABIR, read(daybook.replace(/ADV\/AD-2|officeos-adv-ad-2/g, "zz")), FY);
  ok("D15", "a missing voucher says whether it was ever exported from here", c3.rows.find((r) => r.number === "ADV/AD-1").note === "" && T.compareWithTally(KABIR, read(daybook.replaceAll("CLM/EXP-3107", "zz").replaceAll("officeos-clm-exp-3107", "zz")), FY).rows.find((r) => r.number === "CLM/EXP-3107").note === "Not exported from here yet.");
  for (let i = 0; i < 205; i += 1) { if (i % 2) T.compareWithTally(KABIR, DB, FY); else T.makeTallyFile(KABIR, { kind: "advances", ...FY }, "vouchers"); }
  const list = box("tally-exports").list;
  ok("D16", "exports and comparisons share one history of 200 lines", list.length === 200 && list.some((r) => r.kind === "reconcile") && list.some((r) => r.kind === "advances") && !/ENVELOPE|LEDGERNAME/.test(JSON.stringify(list)) && T.tallyHistory(KABIR).length === 200);
  // ---------- audit ----------
  fill(); T.applyTallyMasters(AARAV, M); T.applyTallyMasters(AARAV, C); T.compareWithTally(KABIR, DB, FY);
  const rows = A.allEvents().filter((e) => /^tally-/.test(e.kind));
  ok("D17", "audit rows: the two kinds, counts only, area Money", same(rows.map((e) => e.kind).sort(), ["tally-masters-imported", "tally-masters-imported", "tally-reconciled"]) && rows.every((e) => A.AUDIT_LABEL[e.kind] && L.areaOf(e.kind) === "Money" && e.userId === null) && rows.some((e) => e.detail === `${M.ledgers.length} ledgers`) && rows.some((e) => e.detail === `${ours.length - 2} matched, 1 with another amount, 1 missing in Tally, 2 only in Tally`) && !/₹|\d{4,}/.test(rows.map((e) => e.detail).join()), rows.map((e) => [e.kind, e.detail]));
  ok("D18", "no new permission: 173", ALL_PERMISSIONS.length === 173, String(ALL_PERMISSIONS.length));
  fs.writeFileSync(OUTFILE, JSON.stringify({ out, samples, departments: dep, ours: ours.length, claims: ours.filter((v) => v.kind === "claim").length }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"), HERE = path.dirname(SELF);
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2), ONLY = process.env.ONLY ?? "PRDUCWSZ", PORT = process.env.PORT ?? "9941", on = (l) => ONLY.includes(l);
fs.mkdirSync(SHOTS, { recursive: true });
let passed = 0, failed = 0;
const j = JSON.stringify, check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 1200)}` : ""}`); };
const fxFile = path.join(SHOTS, "fixture-tl2.json"), stFile = path.join(SHOTS, "store-tl2.json");
execFileSync(process.execPath, [path.join(HERE, "tl1.mjs"), "--fixture", ROOT, fxFile], { stdio: "inherit" });
const FX = JSON.parse(fs.readFileSync(fxFile, "utf8"));
execFileSync(process.execPath, [SELF, "--store", ROOT, fxFile, stFile], { stdio: "inherit" });
const ST = JSON.parse(fs.readFileSync(stFile, "utf8"));
if (on("D") || !ST.samples) for (const [n, label, ok, detail] of ST.out) check(n, label, ok, detail);
if (!ST.samples) { console.log(`\npassed ${passed}, failed ${failed}`); process.exit(1); }

// the sample files are made from the demo records (SAMPLES=1 writes them)
const DOCS = path.join(ROOT, "docs", "samples"), SAMPLE = { "tally-masters-utf8.xml": Buffer.from(ST.samples.masters), "tally-masters-utf16.xml": Buffer.from(ST.samples.masters16, "base64"), "tally-daybook-utf8.xml": Buffer.from(ST.samples.daybook), "tally-daybook-utf16.xml": Buffer.from(ST.samples.daybook16, "base64"), "tally-cost-centres.csv": Buffer.from(ST.samples.centres) };
if (process.env.SAMPLES === "1") for (const [f, x] of Object.entries(SAMPLE)) fs.writeFileSync(path.join(DOCS, f), x);
const lf = (b) => (b.includes(0) ? b.toString("base64") : b.toString("utf8").replace(/\r\n/g, "\n"));
if (on("D")) for (const [f, x] of Object.entries(SAMPLE)) check("D19", `docs/samples/${f} is made from the demo records`, fs.existsSync(path.join(DOCS, f)) && lf(fs.readFileSync(path.join(DOCS, f))) === lf(x));

const I = await import(url(ROOT, "data/tally-import.js")), read = (s) => I.parseTally(typeof s === "string" ? enc(s) : s);
const EVIL = `<?xml version="1.0"?><!DOCTYPE ENVELOPE [<!ENTITY xxe SYSTEM "http://127.0.0.1:${PORT}/evil.txt">]><ENVELOPE><BODY><TALLYMESSAGE><LEDGER NAME="&xxe;"><NAME>&xxe;</NAME><PARENT>Bank Accounts</PARENT></LEDGER></TALLYMESSAGE></BODY></ENVELOPE>`;
const vouch = (n) => `<ENVELOPE><BODY>${'<TALLYMESSAGE><VOUCHER VCHTYPE="Journal"><DATE>20261130</DATE><VOUCHERNUMBER>1</VOUCHERNUMBER><AMOUNT>1.00</AMOUNT></VOUCHER></TALLYMESSAGE>'.repeat(n)}</BODY></ENVELOPE>`;

// ---------- P: the reader ----------
if (on("P")) {
  const file = (f) => read(new Uint8Array(fs.readFileSync(path.join(DOCS, f)))), strip = ({ encoding, ...r }) => j(r);
  const m8 = file("tally-masters-utf8.xml"), m16 = file("tally-masters-utf16.xml"), d8 = file("tally-daybook-utf8.xml"), d16 = file("tally-daybook-utf16.xml");
  check("P1", "the masters samples: UTF-8 and UTF-16 read the same ledgers, parents and company", m8.ok && m8.encoding === "UTF-8" && m16.encoding === "UTF-16" && strip(m8) === strip(m16) && m8.ledgers.length > 30 && m8.company === "Northwind Technologies Pvt. Ltd." && m8.ledgers.some((l) => l.name === "Mehta & Sons <Printers>" && l.parent === "Sundry Creditors") && !m8.vouchers.length, j(m8).slice(0, 300));
  check("P2", "the Day Book samples: UTF-8 and UTF-16 read the same vouchers: date, number, type, GUID, total in paise, narration", d8.ok && strip(d8) === strip(d16) && d8.vouchers.length === ST.ours + 1 && d8.vouchers.every((v) => /^\d{4}-\d\d-\d\d$/.test(v.date) && v.number && v.type && v.guid && Number.isInteger(v.total) && v.total > 0) && d8.vouchers.find((v) => v.number === "INV-0481").total === 35400000 && d8.vouchers.find((v) => v.number === "INV-0481").narration === "Invoice INV-0481", j(d8).slice(0, 300));
  const x = ST.samples.daybook, plain = strip(read(x));
  check("P3", "UTF-16 of either byte order, with or without its mark; UTF-8 with a mark", [utf16(x), utf16(x, { big: true }), utf16(x, { mark: false }), utf16(x, { mark: false, big: true })].every((b) => { const r = read(b); return r.encoding === "UTF-16" && strip(r) === plain; }) && strip(read(enc("\ufeff" + x))) === plain);
  const wrong = { html: "<!doctype html><html><body>hi</body></html>", page: "<html><body></body></html>", text: "hello there", json: '{"a":1}', csv: "Name,Amount\r\nA,1\r\n", xml: "<note><to>A</to></note>", other: "<ENVELOPE><BODY><X>1</X></BODY></ENVELOPE>", xlsx: new Uint8Array([0x50, 0x4b, 3, 4, 9, 9]), pdf: enc("%PDF-1.7 x"), png: new Uint8Array([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10, 0, 0]), nul: new Uint8Array([65, 66, 0, 67, 0, 0, 68]) };
  const said = Object.entries(wrong).map(([k, v]) => [k, read(v)]);
  check("P4", "a wrong file is refused in a sentence: a web page, text, JSON, another CSV, other XML, Excel, a PDF, a picture, binary", said.every(([, r]) => !r.ok && /^[A-Z].{15,}[.]$/.test(r.error)) && new Set(said.map(([, r]) => r.error)).size >= 6, j(said.map(([k, r]) => [k, r.ok, r.error])));
  check("P5", "an empty file, or only spaces", ["", "  \r\n ", "\ufeff"].every((s) => read(s).error === "This file is empty.") && read(new Uint8Array([0xff, 0xfe])).error === "This file is empty.", j(["", "  \r\n ", "\ufeff"].map((s) => read(s).error)));
  const cuts = []; for (let i = 60; i < x.length - 14; i += 211) { cuts.push(read(x.slice(0, i))); cuts.push(read(utf16(x.slice(0, i)))); }
  check("P6", `a file cut short anywhere (${cuts.length} cuts) says so, never half a list`, cuts.length > 100 && cuts.every((r) => !r.ok && /cut short/.test(r.error)) && /cut short/.test(read(utf16(x).slice(0, 2001)).error), j(cuts.find((r) => r.ok || !/cut short/.test(r.error)) ?? "").slice(0, 300));
  const pad = (n) => { const b = new Uint8Array(n).fill(32), s = enc(ST.samples.masters); b.set(s); return b; };
  check("P7", "5 MB is read; a byte more is refused", pad(I.FILE_MAX).length === 5 * 1024 * 1024 && read(pad(I.FILE_MAX)).ok && /over 5 MB/.test(read(pad(I.FILE_MAX + 1)).error));
  const csvRows = (n) => `Date,Voucher number,Voucher type,Amount\r\n${"2026-11-30,A,Journal,1\r\n".repeat(n)}`;
  check("P8", "20,000 vouchers are read; 20,001 are refused, in XML and in CSV", read(vouch(20000)).vouchers?.length === 20000 && /more than 20,000/.test(read(vouch(20001)).error) && read(csvRows(20000)).vouchers?.length === 20000 && /more than 20,000/.test(read(csvRows(20001)).error));
  const bad = [EVIL, EVIL.replace("SYSTEM", 'PUBLIC "x"'), '<!DOCTYPE ENVELOPE SYSTEM "http://127.0.0.1/x.dtd"><ENVELOPE></ENVELOPE>', '<!DOCTYPE a [<!ENTITY % p SYSTEM "file:///c:/windows/win.ini"> %p;]><ENVELOPE/>', '<!DOCTYPE l [<!ENTITY a "aaaa"><!ENTITY b "&a;&a;&a;">]><ENVELOPE>&b;</ENVELOPE>', '<ENVELOPE><!ENTITY a "b"></ENVELOPE>', "<ENVELOPE><BODY>&xxe;</BODY></ENVELOPE>", '<ENVELOPE><LEDGER NAME="&file;"/></ENVELOPE>'].map(read);
  check("P9", "a DOCTYPE, an entity of the file's own or an outside reference: the whole file is refused, in words", bad.every((r) => !r.ok && /isn't allowed. Nothing was read/.test(r.error) && !r.ledgers), j(bad.map((r) => r.error ?? r)));
  check("P10", "Windows-1252 bytes aren't guessed at: refused as neither UTF-8 nor UTF-16", /isn't UTF-8 or UTF-16/.test(read(new Uint8Array([...enc('<ENVELOPE><LEDGER NAME="Caf'), 0xe9, ...enc('"/></ENVELOPE>')])).error));
  check("P11", "amounts to the paisa, or nothing: no guess, no rounding", j(["-1,23,456.70", "0.01", "100", "1.500", "1.005", "abc", "", "1e5", "-0.5"].map(I.readPaise)) === j([-12345670, 1, 10000, 150, null, null, null, null, -50]) && j(["20261130", "2026-11-30", "30-11-2026", "5/4/2026", "20260230", "31-Nov-2026", ""].map(I.readDay)) === j(["2026-11-30", "2026-11-30", "2026-11-30", "2026-04-05", null, null, null]), j(["-1,23,456.70", "0.01", "100", "1.500", "1.005", "abc", "", "1e5", "-0.5"].map(I.readPaise)));
  const v1 = read('<ENVELOPE><TALLYMESSAGE><VOUCHER REMOTEID="R-1" VCHTYPE="Payment"><DATE>20269999</DATE><LEDGERENTRIES.LIST><LEDGERNAME>A</LEDGERNAME><AMOUNT>-10.25</AMOUNT><BANKALLOCATIONS.LIST><AMOUNT>-99.00</AMOUNT></BANKALLOCATIONS.LIST></LEDGERENTRIES.LIST><ALLLEDGERENTRIES.LIST><AMOUNT>10.25</AMOUNT></ALLLEDGERENTRIES.LIST></VOUCHER></TALLYMESSAGE><TALLYMESSAGE><VOUCHER><LEDGERENTRIES.LIST><AMOUNT>$5 @ 80</AMOUNT></LEDGERENTRIES.LIST></VOUCHER></TALLYMESSAGE></ENVELOPE>');
  check("P12", "a voucher's total is its own ledger entries, not the amounts inside them; an unreadable date or amount is empty and warned about", v1.ok && v1.vouchers[0].total === 1025 && v1.vouchers[0].guid === "R-1" && v1.vouchers[0].type === "Payment" && v1.vouchers[0].date === null && v1.vouchers[1].total === null && v1.warnings.some((w) => /1 voucher with an amount/.test(w)) && v1.warnings.some((w) => /2 vouchers with a date/.test(w)), j(v1));
  const l1 = read('<ENVELOPE><HEADER><VERSION>1</VERSION><STATUS>1</STATUS></HEADER><BODY><DATA><TALLYMESSAGE><LEDGER NAME="ABC India Pvt. Ltd." RESERVEDNAME=""><NAME.LIST TYPE="String"><NAME TYPE="String">ABC India Pvt. Ltd.</NAME></NAME.LIST></LEDGER></TALLYMESSAGE><TALLYMESSAGE><LEDGER><LANGUAGENAME.LIST><NAME.LIST TYPE="String"><NAME>Rent &amp; Rates</NAME><NAME>Alias</NAME></NAME.LIST></LANGUAGENAME.LIST><PARENT><![CDATA[Indirect Expenses]]></PARENT></LEDGER></TALLYMESSAGE><TALLYMESSAGE><LEDGER NAME="abc india pvt. ltd."/></TALLYMESSAGE><TALLYMESSAGE><GROUP NAME="X"/></TALLYMESSAGE></DATA></BODY></ENVELOPE>');
  check("P13", "a ledger's name from its attribute or its NAME.LIST, once in any case; other masters are counted, not read", l1.ok && j(l1.ledgers) === j([{ name: "ABC India Pvt. Ltd.", parent: "" }, { name: "Rent & Rates", parent: "Indirect Expenses" }]) && l1.warnings.some((w) => /1 row/.test(w)) && l1.warnings.some((w) => /1 group/.test(w)) && l1.warnings.some((w) => /doesn't name its company/.test(w)), j(l1));
  const cc = read('<ENVELOPE><TALLYMESSAGE><LEDGER NAME="A"/></TALLYMESSAGE><TALLYMESSAGE><COSTCENTRE NAME="Sales"/></TALLYMESSAGE></ENVELOPE>'), c2 = read("\ufeffCost centre\r\nSales\r\nsales\r\n\"Research, India\"\r\n"), c3 = read("ledger name,Parent group,Other\r\nBank,Bank Accounts,1\r\n");
  check("P14", "cost centres in XML aren't documented by Tally, so they aren't read, and the warning says so; a CSV with our headings is", cc.ok && !cc.costCentres.length && cc.warnings.some((w) => /1 cost centre not read: Tally's documentation/.test(w)) && j(c2.costCentres) === j(["Sales", "Research, India"]) && j(c3.ledgers) === j([{ name: "Bank", parent: "Bank Accounts" }]), j([cc, c2, c3]));
  let seed = 7, threw = 0; const rnd = (n) => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; }, base = enc(x.slice(0, 6000) + "</VOUCHER>");
  for (let i = 0; i < 400; i += 1) { const b = base.slice(); for (let k = 0; k < 6; k += 1) b[rnd(b.length)] = rnd(256); try { const r = I.parseTally(b); if (r.ok === undefined) threw += 1; } catch { threw += 1; } }
  check("P15", "400 damaged files: an answer each time, never a crash", threw === 0, threw);
  const src = fs.readFileSync(path.resolve(ROOT, "assets/js/data/tally-import.js"), "utf8");
  check("P16", "the reader is pure: no page, no storage, no network, no clock, no other parser", !/document\.|window\.|localStorage|fetch\(|XMLHttpRequest|DOMParser|innerHTML|Math\.random|Date\.now|new Date\(\)|import\(/.test(src) && j([...src.matchAll(/^import .* from "([^"]+)"/gm)].map((m) => m[1])) === j(["./tally-export.js", "./csv.js"]));
}

// ---------- R: the comparison ----------
if (on("R")) {
  const our = (number, total, f = {}) => ({ number, guid: `g-${number.toLowerCase()}`, type: "Journal", date: "2026-11-30", total, state: "same", ...f }), their = (number, total, f = {}) => ({ number, guid: "", remoteId: "", type: "Journal", date: "2026-11-30", total, narration: "", ...f });
  const go = (a, b) => I.compareVouchers(a, b, FY), st = (r) => r.rows.map((x) => `${x.number}:${x.status}:${x.by}`).sort().join();
  check("R1", "matched, amount differs, missing in Tally, only in Tally", st(go([our("A", 100), our("B", 200), our("C", 300)], [their("A", 100), their("B", 250), their("Z", 5)])) === "A:matched:number,B:differs:number,C:missing:null,Z:only:null");
  check("R2", "one paisa apart is a difference, either way", ["differs", "differs", "matched"].join() === [100001, 99999, 100000].map((t) => go([our("A", 100000)], [their("A", t)]).rows[0].status).join());
  const swap = go([our("A", 100), our("B", 200)], [their("B", 200, { guid: "g-a" }), their("77", 100, { guid: "g-a" })]);
  check("R3", "by number first, then by GUID: a number wins over another voucher's GUID", st(swap) === "A:matched:guid,B:matched:number", st(swap));
  check("R4", "by the REMOTEID too, in any case, and the new number is told", (() => { const r = go([our("A", 100)], [their("9", 100, { guid: "tally-own", remoteId: "G-A" })]).rows[0]; return r.status === "matched" && r.by === "guid" && r.note === "Its number in Tally is 9."; })());
  const twice = go([our("A", 100)], [their("A", 100), their("A", 100)]);
  check("R5", "the same number twice in Tally: one matches, the other is shown as a possible second import", twice.counts.matched === 1 && twice.counts.only === 1 && /imported twice/.test(twice.rows.find((r) => r.status === "only").note));
  check("R6", "the same number under two types: ours takes its own type", (() => { const r = go([our("1", 100)], [their("1", 999, { type: "Sales" }), their("1", 100)]); return r.counts.matched === 1 && r.counts.only === 1; })());
  const out = go([our("A", 100)], [their("A", 100, { date: "2025-01-01" }), their("X", 5, { date: "2025-01-01" }), their("Y", 5, { date: null })]);
  check("R7", "Tally's vouchers outside the dates are left out and counted; ours found under another date says the date", out.outside === 1 && out.rows.length === 2 && /Dated 01-01-2025 in Tally/.test(out.rows.find((r) => r.number === "A").note), j(out));
  const un = go([our("A", 100)], [their("A", null)]).rows[0];
  check("R8", "an amount that couldn't be read is never a match", un.status === "differs" && /can't be read/.test(un.note));
  const sum = go([our("A", 100), our("B", 250)], [their("A", 101), their("Z", 900)]), csv = I.compareRows(sum);
  check("R9", "the totals: ours, Tally's copies of them, and the rest of Tally apart; the CSV has a row each and the total", sum.ours === 350 && sum.theirs === 101 && sum.only === 900 && csv.length === sum.rows.length + 2 && j(csv[1]) === j(["Amount differs", "A", "Journal", "2026-11-30", "1.00", "1.01", "0.01", "Tally", ""]) && j(csv.at(-1).slice(0, 8)) === j(["Total", "3 vouchers", "", "", "3.50", "1.01", "2.49", "HRMS"]) && !csv.flat().some((c) => /^[-=+@]/.test(c)), j(csv));
  check("R10", "what needs a look comes first", sum.rows.map((r) => r.status).join() === "differs,missing,only" && Object.keys(sum.counts).length === 4);
  const t0 = Date.now(), lots = go(Array.from({ length: 5000 }, (_, i) => our(`N${i}`, i)), Array.from({ length: 20000 }, (_, i) => their(`N${i}`, i)));
  check("R11", "5,000 of ours beside 20,000 of Tally's: right, and within 3 seconds", lots.counts.matched === 5000 && lots.counts.only === 15000 && Date.now() - t0 < 3000, Date.now() - t0);
}

// ---------- the browser ----------
if (![..."UCWS"].some(on)) { console.log(`\npassed ${passed}, failed ${failed}`); process.exit(0); }
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" }), stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], emp: ["Arjun Kapoor", ARJUN] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] }), errs = [];
const sleep = (t, ms = 350) => t.waitForTimeout(ms), RUN_PAGE = "payroll/payroll-run.html", SETTINGS = "system/settings.html";
async function make(who, { width = 1280, theme = "light", seed = FX.paid, motion = false } = {}) {
  const ctx = await browser.newContext({ ...(width === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width, height: 900 } }), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion }); await ctx.clock.setFixedTime(new Date(`${VIEW}T15:00:00+05:30`));
  const [label, id] = WHO[who];
  await ctx.addInitScript(([th, st, l, id]) => {
    if (localStorage.getItem("tl2:seeded")) return;
    localStorage.clear(); for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("tl2:seeded", "1"); localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th })); localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 }));
  }, [theme, seed, label, id]);
  const t = await ctx.newPage(), asked = [];
  t.on("request", (r) => asked.push(r.url())); t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`)); t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: ${m.text()} ${t.url()}`); });
  return { ctx, t, who, asked };
}
const go = async (n, page, query = "") => { await n.t.goto(`${N}/pages/${page}${query}`); await n.t.waitForLoadState("load"); await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 450); };
const has = async (t, sel) => (await t.locator(sel).count()) > 0, words = (t, sel) => t.evaluate((s) => document.querySelector(s)?.innerText ?? "", sel), store = (t, k) => t.evaluate((x) => JSON.parse(localStorage.getItem(`officeos:${x}`) ?? "null"), k), whole = (t) => t.evaluate(() => JSON.stringify(localStorage));
const clip = async (t, sel) => { await t.locator(sel).first().click({ timeout: 8000 }); await sleep(t, 400); };
const give = async (t, sel, name, body) => { await t.locator(sel).setInputFiles({ name, mimeType: "text/xml", buffer: Buffer.isBuffer(body) ? body : Buffer.from(body) }); await sleep(t, 500); };
const grab = async (t, sel) => { const [d] = await Promise.all([t.waitForEvent("download", { timeout: 15000 }), t.locator(sel).click()]); await sleep(t, 300); return { name: d.suggestedFilename(), text: fs.readFileSync(await d.path(), "utf8") }; };
const F = { masters: SAMPLE["tally-masters-utf16.xml"], daybook: SAMPLE["tally-daybook-utf16.xml"], centres: SAMPLE["tally-cost-centres.csv"] };
const NOTE = "Import is by file. Live sync arrives with the Tally connector in the backend phase.";

if (on("U")) {
  const n = await make("admin"), { t } = n; await go(n, SETTINGS, "?section=tally");
  check("U1", "the Import block on the Tally card, with the honest sentence; no list, so no warning, no department line", (await words(t, "#tally-import-note")) === NOTE && await has(t, "#tally-settings #tally-import") && !(await has(t, ".ti-absent")) && !(await has(t, "#tally-departments")) && !(await has(t, "#tally-known")));
  const before = await whole(t); await clip(t, "#tally-masters-open");
  check("U2", "the sheet: Apply is off until a file is read; how to export it from Tally", await t.locator("#tally-masters-apply").isDisabled() && /List of Accounts/.test(await t.evaluate(() => document.querySelector("#tally-masters-sheet .ti-how").textContent)));
  const said = [];
  for (const [name, body, rx] of [["evil.xml", EVIL, /DOCTYPE/], ["empty.xml", "", /empty/], ["cut.xml", ST.samples.masters.slice(0, 900), /cut short/], ["page.html", "<html></html>", /isn't a Tally XML file/], ["big.xml", Buffer.alloc(I.FILE_MAX + 1, 32), /over 5 MB/], ["many.xml", vouch(20001), /more than 20,000/], ["day.xml", F.daybook, /vouchers and no ledgers/]]) { await give(t, "#tally-masters-file", name, body); const e = await words(t, "#tally-masters-error"); if (!rx.test(e) || !(await t.locator("#tally-masters-apply").isDisabled())) said.push([name, e]); }
  check("U3", "a bad file says what is wrong and Apply stays off: DOCTYPE, empty, cut short, a web page, too big, 20,001 vouchers, a Day Book", said.length === 0, j(said));
  check("U4", "nothing the file names was fetched, and nothing left this page", !n.asked.some((u) => /evil/.test(u)) && n.asked.every((u) => u.startsWith(N) || u.startsWith("blob:") || u.startsWith("data:") || /fonts\.(googleapis|gstatic)\.com/.test(u)), j(n.asked.filter((u) => !u.startsWith(N)).slice(0, 5)));
  await give(t, "#tally-masters-file", "Master.xml", F.masters); const sheet = await words(t, "#tally-masters-read"), total = I.parseTally(new Uint8Array(F.masters)).ledgers.length;
  check("U5", "the Preview: how many, the company, UTF-16, the first ten rows, 'Not stored yet'", (await words(t, "#tally-masters-ledgers")) === String(total) && /Northwind Technologies/.test(sheet) && /XML, UTF-16/.test(sheet) && /Not stored yet/.test(sheet) && (await t.locator("#tally-masters-first tbody tr").count()) === 10 && new RegExp(`first 10 of ${total} ledgers`).test(sheet), sheet.slice(0, 400));
  check("U6", "nothing is stored before Apply", (await whole(t)) === before && !(await store(t, "tally-masters")));
  await t.keyboard.press("Escape"); await sleep(t); check("U7", "closing without Apply stores nothing", (await whole(t)) === before && !(await has(t, "#tally-masters-sheet")));
  await clip(t, "#tally-masters-open"); await give(t, "#tally-masters-file", "Master.xml", F.masters); await clip(t, "#tally-masters-apply");
  const kept = await store(t, "tally-masters"), raw = await whole(t);
  check("U8", "Apply keeps names and parents only: no file, no voucher", kept.version === 1 && j(Object.keys(kept)) === j(["version", "at", "by", "company", "ledgers", "costCentres"]) && kept.ledgers.length === total && kept.ledgers.every((l) => j(Object.keys(l)) === j(["name", "parent"])) && !/ENVELOPE|TALLYMESSAGE|RESERVEDNAME/.test(raw) && new RegExp(`${total} ledgers and 0 cost centres from Northwind`).test(await words(t, "#tally-masters-now")), await words(t, "#tally-masters-now"));
  const list = await t.evaluate(() => { const i = document.querySelector("#tally-l-salary"); return { list: i.getAttribute("list"), n: document.querySelectorAll("#tally-known option").length, has: [...document.querySelectorAll("#tally-known option")].some((o) => o.value === "Electricity Expenses"), warned: [...document.querySelectorAll(".ti-absent")].map((e) => e.closest("tr").dataset.item) }; });
  check("U9", "the mapping offers Tally's ledgers; the one default that isn't among them is warned about, and only that one", list.list === "tally-known" && list.n === total && list.has && j(list.warned) === j(["overtime"]), j(list));
  await t.locator("#tally-l-allowances").fill("No such ledger"); await sleep(t, 150);
  const w1 = await t.evaluate(() => { const i = document.querySelector("#tally-l-allowances"), m = document.getElementById(i.getAttribute("aria-describedby")); return m?.innerText; });
  const summed = await words(t, "#tally-absent"); await t.locator("#tally-l-overtime").fill("salary AND wages"); await sleep(t, 150);
  check("U10", "a typed name not in the list: 'Not found in your Tally list', tied to its field; a name in the list in any case isn't warned about", w1 === "Not found in your Tally list" && !(await has(t, "#tally-a-overtime")));
  check("U10b", "one line above the paged table names every ledger that isn't in the list", /^2 ledgers not found in your Tally list: No such ledger, Overtime\./.test(summed) && /^1 ledger not found in your Tally list: No such ledger\./.test(await words(t, "#tally-absent")), summed);
  await clip(t, "#tally-save"); check("U11", "it is a warning, not a block: the settings are saved", (await store(t, "tally-config")).ledgers.allowances.name === "No such ledger");
  await clip(t, "#tally-masters-open"); await give(t, "#tally-masters-file", "cc.csv", F.centres); const names = await words(t, "#tally-masters-names"); await clip(t, "#tally-masters-apply");
  const dep = ST.departments, said2 = await words(t, "#tally-departments");
  check("U12", "cost centres from a CSV: the ledgers stay, and the switch says how many departments matched and which didn't", /Head Office/.test(names) && (await store(t, "tally-masters")).ledgers.length === total && said2.startsWith(`${dep.length - 1} of ${dep.length} departments matched`) && said2.includes(dep[0]), said2);
  await clip(t, "#tally-masters-open"); await give(t, "#tally-masters-file", "Master.xml", F.masters); check("U13", "a newer file says what it replaces before Apply", new RegExp(`replaces the ${total} ledgers`).test(await words(t, "#tally-masters-replaces"))); await t.keyboard.press("Escape");
  await n.ctx.close();
}

if (on("C")) {
  const n = await make("fin"), { t } = n; await go(n, RUN_PAGE, "?month=2026-11"); await clip(t, "#tally-range"); await t.locator("#tally-sheet .ds-segmented__option").nth(1).click(); await sleep(t); await clip(t, "#tally-compare-from");
  check("C1", "Finance opens it from the Export range's Reconciliation, on the same dates", await has(t, "#tally-compare-sheet") && !(await has(t, "#tally-sheet")) && await t.locator("#tally-period").inputValue() === "2026" && await t.locator("#tally-compare").isDisabled());
  await give(t, "#tally-daybook-file", "Master.xml", F.masters); check("C2", "a masters file is refused in words", /ledgers and no vouchers/.test(await words(t, "#tally-compare-error")) && await t.locator("#tally-compare").isDisabled());
  const before = await whole(t); await give(t, "#tally-daybook-file", "DayBook.xml", F.daybook);
  check("C3", "the file is read and counted; nothing is stored until Compare", new RegExp(`${ST.ours + 1} vouchers read \\(XML, UTF-16\\)`).test(await words(t, "#tally-compare-read")) && (await whole(t)) === before, await words(t, "#tally-compare-read"));
  await clip(t, "#tally-compare");
  const tiles = await t.evaluate(() => Object.fromEntries([...document.querySelectorAll(".ti-tile")].map((b) => [b.dataset.tile, Number(b.querySelector("strong").innerText)]))), rows = () => t.evaluate(() => [...document.querySelectorAll("#tally-compare-table tr[data-result]")].map((r) => [r.dataset.result, r.dataset.number, r.innerText.replace(/\s+/g, " ")]));
  const first = await rows();
  check("C4", "the four counts, and a row a voucher with both amounts, what needs a look first", j(tiles) === j({ matched: ST.ours - 2, differs: 1, missing: 1, only: 2 }) && first[0][1] === "STAT/PF/2026-11" && /₹50,000\.00/.test(first[0][2]) && /₹50,150\.00/.test(first[0][2]) && first[1][1] === "ADV/AD-1" && /Missing in Tally/.test(first[1][2]), j([tiles, first.slice(0, 2)]));
  await clip(t, '[data-tile="only"]'); const greys = await rows(), grey = await t.evaluate(() => { const a = document.querySelector('tr[data-result="only"] td'), b = getComputedStyle(a); return b.color !== getComputedStyle(document.querySelector("#tally-compare-sheet .modal__title, #tally-compare-sheet h2")).color; });
  check("C5", "a count filters the table; what is only in Tally is greyed", j(greys.map((r) => r[1])) === j(["212", "INV-0481"]) && grey && await t.locator('[data-tile="only"]').getAttribute("aria-pressed") === "true", j(greys)); await clip(t, '[data-tile="only"]');
  const total = await words(t, "#tally-compare-total"); check("C6", "the summary: both totals, the difference, and what is only in Tally apart", /HRMS ₹[\d,]+\.\d\d, Tally ₹[\d,]+\.\d\d, a difference of ₹29,850\.00/.test(total) && /2 vouchers only in Tally \(₹3,72,642\.00\) aren't counted/.test(total), total);
  const csv = await grab(t, "#tally-compare-csv"), lines = csv.text.trim().split(/\r?\n/);
  check("C7", "Download CSV: a row a voucher and the total, exact paise", csv.name === "tally-compared-2026-04-01-to-2027-03-31.csv" && lines.length === ST.ours + 2 + 2 && lines.some((l) => l.startsWith("Amount differs,STAT/PF/2026-11,Payment,") && l.includes(",50000.00,50150.00,150.00,Tally")), csv.text.slice(0, 400));
  const ex = await store(t, "tally-exports"), all = await whole(t);
  check("C8", "stored: one line of counts, and no voucher of Tally's", ex.list.length === 1 && ex.list[0].kind === "reconcile" && ex.list[0].counts.differs === 1 && !/INV-0481|Electricity|ENVELOPE/.test(all));
  await t.locator("#tally-period-kind").selectOption("month"); await sleep(t); await t.locator("#tally-period").selectOption("2026-10"); await sleep(t); const gone = !(await has(t, "#tally-compare-result")); await clip(t, "#tally-compare");
  check("C9", "other dates clear the result until Compare is pressed again; the rest of the Day Book is left out", gone && j((await rows()).map((r) => r.slice(0, 2))) === j([["missing", "ADV/AD-1"]]) && /dated outside October 2026 left out/.test(await words(t, "#tally-compare-total")), await words(t, "#tally-compare-total"));
  await t.keyboard.press("Escape"); await sleep(t); check("C10", "Esc closes it", !(await has(t, "#tally-compare-sheet"))); await n.ctx.close();
  const a = await make("admin"); await go(a, SETTINGS, "?section=tally"); await clip(a.t, "#tally-compare-open"); await give(a.t, "#tally-daybook-file", "DayBook.xml", SAMPLE["tally-daybook-utf8.xml"]); await clip(a.t, "#tally-compare");
  check("C11", "the Admin compares from the Settings card; claims, which they can't export, are left out and counted", new RegExp(`${ST.claims} vouchers of a kind you can't export left out`).test(await words(a.t, "#tally-compare-total")) && !/CLM\//.test(await words(a.t, "#tally-compare-result")), await words(a.t, "#tally-compare-total"));
  await a.t.keyboard.press("Escape"); await sleep(a.t); const h = await words(a.t, "#tally-history"); check("C12", "the history shows it: Compared with Tally, the dates, the counts", /Compared with Tally/.test(h) && /2026-04-01 to 2027-03-31/.test(h) && /1 differ, 1 missing/.test(h), h); await a.ctx.close();
}

if (on("W")) {
  for (const who of ["emp", "hr", "fin"]) {
    const n = await make(who, { seed: { ...FX.paid, "officeos:tally-masters": j({ version: 1, at: "2026-12-30T05:00:00.000Z", by: AARAV, company: "Northwind", ledgers: [{ name: "Hidden ledger", parent: "" }], costCentres: [] }) } }), seen = [];
    for (const [p, q] of [[SETTINGS, "?section=tally"], [RUN_PAGE, "?month=2026-11"]]) { await go(n, p, q); if (await n.t.evaluate(() => Boolean(document.querySelector("#tally-import, #tally-known, #tally-compare-from")) || /Hidden ledger|Import from Tally/.test(document.documentElement.innerHTML))) seen.push(p); }
    check("W1", `${who === "emp" ? "an employee" : who === "hr" ? "HR" : "Finance"}: no Import block and none of its data on Settings or the payroll run`, seen.length === 0, j(seen));
    if (who !== "fin") check("W2", `${who === "emp" ? "an employee" : "HR"} has no way into the comparison`, !(await has(n.t, "[id^=tally-]")));
    await n.ctx.close();
  }
}

if (on("S")) {
  let done = 0, want = 0; const sizes = (process.env.WIDTHS ?? "1280,412").split(",").map(Number);
  const shot = async (n, name) => { want += 1; const f = path.join(SHOTS, `${name}.png`); await n.t.screenshot({ path: f }); if (fs.statSync(f).size > 5000) done += 1; };
  for (const width of sizes) for (const theme of ["light", "dark"]) {
    const n = await make("admin", { width, theme }), { t } = n, k = `${width}-${theme}`; await go(n, SETTINGS, "?section=tally");
    const fits = async (what, sel) => check("S1", `${k} ${what}: nothing runs off the side`, await t.evaluate((s) => { const d = document.querySelector(s); return document.scrollingElement.scrollWidth <= window.innerWidth + 1 && (!d || d.scrollWidth <= d.clientWidth + 1); }, sel));
    const bottom = async (what, sel) => { if (width === 412) check("S2", `${k} ${what}: a bottom sheet, full width`, await t.evaluate((s) => { const r = document.querySelector(`${s} .modal__dialog`).getBoundingClientRect(); return Math.abs(r.bottom - window.innerHeight) < 2 && r.left === 0 && Math.abs(r.width - window.innerWidth) < 2; }, sel)); };
    const middle = async (sel) => { await t.evaluate((s) => { document.documentElement.style.scrollBehavior = "auto"; document.querySelector(s).scrollIntoView({ block: "center", behavior: "instant" }); }, sel); await sleep(t, 300); };
    await middle("#tally-import"); await fits("Import block", "#tally-settings"); await shot(n, `block-${k}`);
    await clip(t, "#tally-masters-open"); await give(t, "#tally-masters-file", "Master.xml", F.masters); await fits("masters sheet", "#tally-masters-sheet .modal__body"); await bottom("masters sheet", "#tally-masters-sheet"); await shot(n, `masters-${k}`);
    await clip(t, "#tally-masters-apply"); await clip(t, "#tally-masters-open"); await give(t, "#tally-masters-file", "cc.csv", F.centres); await clip(t, "#tally-masters-apply"); await middle("#tally-l-overtime"); await fits("mapping with a list", "#tally-settings"); await shot(n, `mapping-${k}`);
    await middle("#tally-departments"); await shot(n, `departments-${k}`);
    await clip(t, "#tally-compare-open"); await give(t, "#tally-daybook-file", "DayBook.xml", F.daybook); await clip(t, "#tally-compare"); await fits("comparison sheet", "#tally-compare-sheet .modal__body"); await bottom("comparison sheet", "#tally-compare-sheet"); await shot(n, `compare-${k}`);
    await t.evaluate(() => document.querySelector("#tally-compare-table").scrollIntoView({ block: "start", behavior: "instant" })); await sleep(t); await shot(n, `result-${k}`);
    if (width === 412) check("S5", `${k}: a card shows both amounts, with nothing hidden under Details`, await t.evaluate(() => { const r = document.querySelector('tr[data-result="differs"]'), seen = [...r.querySelectorAll("td")].filter((d) => d.getClientRects().length).map((d) => d.innerText).join(" "); return /50,000\.00/.test(seen) && /50,150\.00/.test(seen) && !r.querySelector(".table__more"); }));
    await n.ctx.close();
  }
  console.log(`   screens: ${done} of ${want}`); check("S3", `every screen drawn: ${done} of ${want}`, done === want && want === 12 * sizes.length);
  const m = await make("admin"); await m.t.emulateMedia({ reducedMotion: "reduce" }); await go(m, SETTINGS, "?section=tally"); await clip(m.t, "#tally-masters-open"); await give(m.t, "#tally-masters-file", "Master.xml", F.masters);
  check("S4", "reduced motion: nothing in the sheet moves", await m.t.evaluate(() => { const c = getComputedStyle(document.querySelector(".ti-read")); return c.animationName === "none" || Number.parseFloat(c.animationDuration) < 0.01; })); await m.ctx.close();
}
if (on("Z")) check("Z1", "no page errors", errs.length === 0, j([...new Set(errs)].slice(0, 5)));
await browser.close(); stop();
console.log(`\npassed ${passed}, failed ${failed}`);