// QA-FIX2: clickable stat tiles, ISO dates in messages (#50), the Waiting for approval tile's wording. Checks by meaning, in node and on the page.
// usage: node qafix2.mjs <app dist> <repo root> <shots dir>   [ONLY=DXBMI] [PORT=9952; the old pages on PORT+1]
//   I  the idle sign-out (#58) on a fake clock: the warning, the sign-out, activity, Stay signed in, two tabs, a sleeping tab, the setting, unsaved forms, an old page
//   X  parts D and E in node (see the block); M  Master data > Lists cards, Data quality, Seed pack; the export dialog; the employee form
//   D  data (node, the repo's own data layer on the seed, 30 Dec 2026 10:00 IST): the refusal and audit details named in #50 write their
//      days as dayText does (23 Dec 2026), no data-layer message prints a raw day variable; the wording rule of the tile (C)
//   B  the pages: each dashboard's tiles, their targets and names, the landing views (tab or filter applied), never a 403, a tile left
//      plain for a role that can't open its page, Enter and Space, hover and the keyboard ring (light, dark, reduced motion), 375 px pages
//      that never scroll sideways and a hover that moves nothing, the Waiting for approval line
import path from "node:path";
import fs from "node:fs";
import { createRequire, register } from "node:module";
import { spawn } from "node:child_process";

const ARJUN = "EMP-1105", SNEHA = "EMP-1029", PRIYA = "EMP-1003", KABIR = "EMP-1008", AARAV = "EMP-1001", ROHAN = "EMP-1042", KUNAL = "EMP-1106";
const NOW = Date.UTC(2026, 11, 30, 4, 30);   // 30 Dec 2026, 10:00 IST
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "DXBMI";
const PORT = process.env.PORT ?? "9952";
const urlOf = (root, p) => new URL("file:///" + path.resolve(root, p).replace(/\\/g, "/")).href;
const ISO = /\b\d{4}-\d{2}-\d{2}\b/;
const RealDate = Date;
const fakeClock = (now) => { globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } static UTC(...a) { return RealDate.UTC(...a); } static parse(s) { return RealDate.parse(s); } }; };
const mapStorage = () => { const mem = new Map(); return { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } }; };
const src = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const j = JSON.stringify;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });

// ---------------------------------------------------------------- D. data (node) ----------------------------------------------------------------
if (ONLY.includes("D")) {
  console.log("\n--- D. Data ---");
  fakeClock(NOW);
  const s = mapStorage();
  globalThis.localStorage = s; globalThis.sessionStorage = s; globalThis.window = globalThis;
  const im = (p) => import(urlOf(ROOT, p));
  const S = await im("assets/js/data/store.js"), L = await im("assets/js/data/leave-store.js"), AP = await im("assets/js/data/approvers.js");
  const OO = await im("assets/js/data/one-on-ones.js"), X = await im("assets/js/data/exits.js"), AT = await im("assets/js/data/audit-trail.js");
  S.getAllUsers();
  // #50, the Apply-leave refusal: 30 Dec less 7 days is 23 Dec 2026
  const early = L.applyLeave(ARJUN, { type: "casual", from: "2026-12-01", to: "2026-12-01", reason: "Dated too far back on purpose" });
  check("D50a", "Apply leave: \"…the earliest start date today is 23 Dec 2026.\", no ISO date", !early.ok && /earliest start date today is 23 Dec 2026\./.test(early.error) && !ISO.test(early.error), early.error);
  // #50, the audit details: a delegation (DG-n), a 1:1 planned (OO-n), a resignation's proposed last day
  const dg = AP.setDelegation(SNEHA, { toId: KABIR, from: "2027-01-04", to: "2027-01-15" });
  const oo = OO.planOneOnOne(SNEHA, { withId: ROHAN, on: "2027-01-06" });
  const ex = X.requestExit(AARAV, { reason: "Retirement", lastDay: "2027-03-01" }, "2026-12-30");
  const ev = AT.allEvents(), of = (kind) => ev.filter((e) => e.kind === kind).map((e) => e.detail);
  check("D50b", "audit: delegation-set reads \"4 Jan 2027 to 15 Jan 2027\", no ISO date", dg.ok && of("delegation-set").some((d) => /4 Jan 2027 to 15 Jan 2027/.test(d) && !ISO.test(d)), j({ dg: dg.ok ?? dg, d: of("delegation-set") }));
  check("D50c", "audit: oneonone-planned reads \"planned for 6 Jan 2027\", no ISO date", oo.ok && of("oneonone-planned").some((d) => /planned for 6 Jan 2027/.test(d) && !ISO.test(d)), j({ oo: oo.ok ?? oo, d: of("oneonone-planned") }));
  check("D50d", "audit: exit-requested reads \"proposed 1 Mar 2027\", no ISO date", ex.ok && of("exit-requested").some((d) => /proposed 1 Mar 2027/.test(d) && !ISO.test(d)), j({ ex: ex.ok ?? ex, d: of("exit-requested") }));
  // #50, the sweep: no message the data layer writes (an audit detail, a refusal, a note) prints a day variable raw
  const SINK = /logEvent\(|\blog\(|fail\(|note\(|error:|detail:/;
  const DAYVAR = /^(?:[\w.]+\.)?(date|lastDay|baseDate|effective|fromDate|toDate|since|earliest|latest|joining|start|end)$/;
  const leaks = [];
  for (const f of fs.readdirSync(path.join(ROOT, "assets/js/data")).filter((f) => f.endsWith(".js"))) {
    src(`assets/js/data/${f}`).split("\n").forEach((line, i) => {
      if (!SINK.test(line) || !line.includes("`")) return;
      for (const m of line.matchAll(/\$\{([\w.]+)\}/g)) if (DAYVAR.test(m[1]) && !/\b(time|hhmm|clock)\b/i.test(line.slice(m.index - 20, m.index))) leaks.push(`${f}:${i + 1} ${m[0]}`);
    });
  }
  const allowed = ["company-events.js", "night-fix.js"];   // times of day (HH:MM), not days
  const real = leaks.filter((l) => !allowed.some((a) => l.startsWith(a)));
  check("D50e", "the data layer's messages: no ${date}, ${lastDay}, ${effective}, ${start}… printed raw (dayText)", real.length === 0, j(real.slice(0, 8)));
  // C: the tile's line, every branch (AdminDashboard.jsx waitingNote, read from the source)
  const m = /export const waitingNote = (\(n\) => [^;]+);/.exec(src("app/src/pages/AdminDashboard.jsx"));
  const wn = m ? new Function("SHOWN_APPROVALS", `return ${m[1]}`)(4) : null;
  check("DC", "Waiting for approval's line: 0 Nothing waiting, 1-4 \"All N listed on this page\", 5+ \"4 of N listed on this page\" (POLISH-2 H11)",
    wn && [0, 1, 2, 3, 4, 9].map(wn).join("|") === "Nothing waiting|All 1 listed on this page|All 2 listed on this page|All 3 listed on this page|All 4 listed on this page|4 of 9 listed on this page", m ? [0, 1, 2, 3, 4].map(wn).join("|") : "waitingNote not found");
  globalThis.Date = RealDate;
}

// ---------------------------------------------------------------- X. Master data and export + form (node) ----------------------------------------------------------------
// QA-FIX2 parts D and E, on the repo's own data layer: the grades seed (D6) and what reads it, the list cards' facts (D3-D5), phones with no
// apostrophe in CSV and .xlsx (#51), hide-sensitive-details by role with its audit event (#52), each validation rule good and bad, the
// import's checks, Data quality's stored-value lists (#53), the seed's bank sets and Aadhaar, the manager fixed, no pay changed (#54)
if (ONLY.includes("X")) {
  console.log("\n--- X. Master data, export and form (node) ---");
  // xlsx.js imports "fflate" by name, which only app/ has: send that name to app/node_modules (as Vite does)
  const fflate = new URL("file:///" + createRequire(path.resolve(ROOT, "app", "package.json")).resolve("fflate").replace(/\\/g, "/")).href;
  register("data:text/javascript," + encodeURIComponent(`export async function resolve(s, c, n) { return n(s === "fflate" ? ${JSON.stringify(fflate)} : s, c); }`));
  fakeClock(NOW);
  const s = mapStorage();
  globalThis.localStorage = s; globalThis.sessionStorage = s; globalThis.window = globalThis;
  const im = (p) => import(urlOf(ROOT, p));
  const S = await im("assets/js/data/store.js"), MD = await im("assets/js/data/master-data.js"), EN = await im("assets/js/data/exit-notice.js"), XS = await im("assets/js/data/exits.js");
  const PS = await im("assets/js/data/payroll-store.js"), EX = await im("assets/js/data/export.js"), CSV = await im("assets/js/data/csv.js"), XL = await im("assets/js/data/xlsx.js");
  const CE = await im("assets/js/ui/csv-export.js"), AT = await im("assets/js/data/audit-trail.js"), F = await im("assets/js/config/employee-fields.js");
  const IE = await im("assets/js/data/import-engine.js"), IEM = await im("assets/js/data/import-employees.js"), Q = await im("assets/js/data/md-quality.js");
  const ER = await im("assets/js/data/employee-record.js"), PP = await im("assets/js/data/payroll-payments.js"), BK = await im("assets/js/config/ifsc-banks.js");
  const users = S.getAllUsers();
  // D6: the grades, their notice days, the designation links
  const grades = MD.entriesOf(PRIYA, "grades") ?? [];
  check("XD6a", "grades seeded: G1-G6 at levels 1-6, active, no pay band", grades.length === 6 && grades.map((g) => g.code).join() === "G1,G2,G3,G4,G5,G6"
    && grades.every((g, i) => g.fields?.level === i + 1 && g.status === "active" && g.fields?.bandMin == null && g.fields?.bandMax == null), j(grades.map((g) => [g.id, g.code, g.label, g.fields])));
  const notice = EN.gradeNoticeList(PRIYA) ?? [];
  check("XD6b", "notice period by grade: 15/30/30/45/60/60 days", notice.map((g) => g.days).join("/") === "15/30/30/45/60/60", j(notice));
  const desig = MD.entriesOf(PRIYA, "designations") ?? [];
  const linked = Object.fromEntries(desig.map((d) => [d.label, d.fields?.grade ?? null]));
  check("XD6c", "designations link to grades: Software Engineer G2, Team Lead G4, HR Manager G5, Administrator G6, every seed title has one",
    linked["Software Engineer"] === "G2 Associate" && linked["Team Lead"] === "G4 Lead" && linked["HR Manager"] === "G5 Manager" && linked.Administrator === "G6 Head" && desig.every((d) => d.fields?.grade), j(linked));
  const days = Object.fromEntries([ARJUN, SNEHA, PRIYA, KABIR, AARAV, ROHAN].map((id) => [id, XS.noticeDaysFor(id)]));
  check("XD6d", "the notice-period code reads them: Arjun 30, Sneha 45, Priya 60, Kabir 60, Aarav 60, Rohan 30",
    j(days) === j({ [ARJUN]: 30, [SNEHA]: 45, [PRIYA]: 60, [KABIR]: 60, [AARAV]: 60, [ROHAN]: 30 }), j(days));
  const pay = () => users.map((u) => j(PS.salaryFor(u.id, 2026, 12)));
  const withSeed = pay();
  s.setItem("officeos:md-grades", j({ version: 1, next: 1, list: [], retired: [] })); s.setItem("officeos:md-designation-grades", j({ version: 1, map: {}, history: [] }));
  const noGrades = pay();
  s.removeItem("officeos:md-grades"); s.removeItem("officeos:md-designation-grades");
  check("XD6e", "no one's pay changes: December's salary for all 10 is the same with and without the grades", j(withSeed) === j(noGrades) && withSeed.some((x) => x !== "null"), "");
  // D3-D5: the cards' facts
  const added = MD.addEntry(PRIYA, "grades", { code: "G7", label: "G7 Director", description: "", level: 7 });
  const cards = MD.listCards(AARAV) ?? [];
  const cc = cards.find((c) => c.key === "grades"), desc = cards.find((c) => c.key === "designations");
  check("XD4", "last change: the latest history stamp with who made it (Priya Nair adds a grade); a list never changed has none",
    added.ok && cc?.lastChange && cc.lastBy === "Priya Nair" && cards.some((c) => !c.lastChange && !c.lastBy), j({ added, cc }));
  check("XD5", "uses: the records using a list's entries, summed (Designations: the 10 people)", desc?.uses === users.filter((u) => u.designation).length && cards.every((c) => Number.isInteger(c.uses)), j(desc));
  check("XD3", "Built in is every list without its own store, Designations too", desc?.fixed === true && cards.filter((c) => c.fixed).length > 0 && cards.some((c) => !c.fixed), j(cards.map((c) => [c.key, c.fixed])));
  // #51: no apostrophe on a phone, CSV and .xlsx
  const csv = CSV.toCsv([["Phone"], ["+91 98100 11223"], ["=HYPERLINK(1)"], ["987654321012"]]);
  check("XE1a", "CSV: +91 98100 11223 is written =\"+91 98100 11223\" (no apostrophe); a formula is guarded the same way; a plain account number stays plain digits",
    !csv.includes("'") && csv.includes('"=""+91 98100 11223"""') && csv.includes('"=""=HYPERLINK(1)"""') && csv.includes("\r\n987654321012\r\n"), csv);
  check("XE1b", "the pages' CSV (csv-export.js): the same, a plain number in a number column stays a number", CE.csvCell("+91 98100 11223") === '"=""+91 98100 11223"""' && CE.csvCell("-6", true) === "-6" && CE.csvCell("EMP-1001") === "EMP-1001", "");
  const book = XL.writeXlsx([["Phone"], ["+91 98100 11223"], ["-6"]]);
  const back = XL.readXlsx(book);
  const cells = (back.records ?? []).map((r) => r.cells.join("|"));
  check("XE1c", ".xlsx: the phone is a text cell, exactly +91 98100 11223, no apostrophe, no formula", back.ok && cells.includes("+91 98100 11223") && cells.includes("-6") && !cells.some((c) => c.includes("'")) && (back.formulas ?? []).length === 0, j(back.records ?? back));
  const eCsv = await EX.exportFile(PRIYA, "employees", { format: "csv", now: NOW });
  check("XE1d", "Employees export (CSV): phones as =\"+91 …\", never '+91", eCsv.ok && /"=""\+91 98100 11223"""/.test(eCsv.text) && !/'\+91/.test(eCsv.text), (eCsv.text ?? j(eCsv)).slice(0, 300));
  const engine = src("assets/js/data/import-engine.js");
  check("XE1e", "import reads an exported =\"…\" cell (and an old '=…) back as the value", /replace\(\/\^="\(\(\?:\[\^"\]\|""\)\*\)"\$\//.test(engine) && /\^'\(\?=/.test(engine), "");
  // #52: hide sensitive details, by role
  const head = (r) => (r.text ?? "").split("\r\n")[0];
  const masked = eCsv.text ?? "";
  const h = head(eCsv);
  check("XE2a", "HR, hiding on (the default): no Date of birth, Personal email, Current address, IFSC, UAN or ESI number; Bank name kept; Aadhaar, account and PAN masked to the last 4",
    eCsv.ok && !/Date of birth|Personal email|Current address|IFSC|UAN|ESI number/.test(h) && /Bank name/.test(h) && /Aadhaar/.test(h) && /•••• •••• 2290/.test(masked) && /••••••528Q/.test(masked) && !/501734812290/.test(masked), h);
  const before = AT.allEvents().filter((e) => e.kind === "export-sensitive-full").length;
  const full = await EX.exportFile(PRIYA, "employees", { format: "csv", includeSensitive: true, now: NOW });
  const ev = AT.allEvents().filter((e) => e.kind === "export-sensitive-full");
  check("XE2b", "HR turns hiding off: every column, Aadhaar, account and PAN in full", full.ok && /Date of birth.*Personal email.*Current address.*Aadhaar.*Bank account.*IFSC.*PAN.*UAN.*ESI number/.test(head(full)) && /501734812290/.test(full.text) && /234567812346/.test(full.text), head(full));
  check("XE2c", "…and the audit log has \"Exported full sensitive details\" with who (Priya) and when", ev.length === before + 1 && ev.at(-1).actorId === PRIYA && Boolean(ev.at(-1).at) && /Exported full sensitive details/.test(ev.at(-1).detail), j(ev.at(-1)));
  const fin = await EX.exportFile(KABIR, "employees-pay", { format: "csv", includeSensitive: true, now: NOW });
  const finOn = await EX.exportFile(KABIR, "employees-pay", { format: "csv", now: NOW });
  check("XE2d", "Finance can't turn hiding off (refused); its file leaves out IFSC, UAN and ESI number, keeps Bank name, masks account and PAN",
    !fin.ok && finOn.ok && !/IFSC|UAN|ESI number/.test(head(finOn)) && /Bank name/.test(head(finOn)) && !/501734812290/.test(finOn.text), j({ fin: fin.error, h: head(finOn) }));
  const adm = await EX.exportFile(AARAV, "employees", { format: "xlsx", includeSensitive: true, now: NOW });
  check("XE2e", "an Admin may turn it off too (an .xlsx); the contents the dialog shows: on, the left-out list; off, nothing left out",
    adm.ok && EX.exportContents(PRIYA, "employees", false).left.join() === "Date of birth,Personal email,Current address,IFSC,UAN (PF),ESI number" && EX.exportContents(PRIYA, "employees", true).left.length === 0
    && EX.exportContents(KABIR, "employees-pay", false).left.join() === "IFSC,UAN (PF),ESI number" && EX.exportContents(KABIR, "employees-pay", true).left.length === 3, j({ adm: adm.ok ?? adm, p: EX.exportContents(PRIYA, "employees", false), k: EX.exportContents(KABIR, "employees-pay", true) }));
  // #53: each rule, a good and a bad value
  const R = F.RULES;
  const rules = {
    pan: R.pan[0]("ABCPE1234F") && !R.pan[0]("43"), account: R.account[0]("123456789") && !R.account[0]("34"), ifsc: R.ifsc[0]("HDFC0001234") && !R.ifsc[0]("HDFC1001234"),
    aadhaar: R.aadhaar[0]("234567812346") && !R.aadhaar[0]("12345"), phone: R.phone[0]("+91 98765 43210") && R.phone[0]("9876543210") && !R.phone[0]("98765432101") && !R.phone[0]("12345"),
    dob: !F.dobProblem("1995-06-14", "2020-01-01", "2026-12-30") && /at least 18/.test(F.dobProblem("2020-01-01", "2020-01-01", "2026-12-30")) && /future/.test(F.dobProblem("2027-01-01", "", "2026-12-30")),
    joining: !F.joiningProblem("1990-01-01") && /1990/.test(F.joiningProblem("1989-12-31")),
    bank: F.bankSetProblem({ account: "123456789", ifsc: "HDFC0001234", bankName: "HDFC Bank" }) === null && F.bankSetProblem({}) === null && F.bankSetProblem({ account: "123456789", ifsc: "", bankName: "" })?.key === "ifsc",
  };
  check("XE3a", "each rule: PAN, bank account, IFSC, Aadhaar, phone (10 digits, +91 and spaces), date of birth (18, not future), joining (1990), the bank set", Object.values(rules).every(Boolean), j(rules));
  const imp = (rows) => IE.checkTable(IEM.EMPLOYEES_FORM, { ok: true, kind: "csv", records: rows.map((r, i) => ({ row: i + 1, cells: r })), formulas: [] }, S.getUser(PRIYA), NOW);
  const cols = IE.columnsFor(IEM.EMPLOYEES_FORM, S.getUser(PRIYA));
  const ex = IEM.EMPLOYEES_FORM.example(IEM.EMPLOYEES_FORM.context(S.getUser(PRIYA), NOW));
  const row = (over) => cols.map((c) => String(over[c.key] ?? ex[c.key] ?? ""));
  const good = imp([cols.map((c) => c.header), row({ email: "asha.v@example.com", dob: "1995-06-14", bankAccount: "123456789", ifsc: "HDFC0001234", bankName: "HDFC Bank" })]);
  const badDob = imp([cols.map((c) => c.header), row({ email: "asha.w@example.com", dob: "2015-01-01" })]);   // 11 on the joining day
  const badSet = imp([cols.map((c) => c.header), row({ email: "asha.x@example.com", bankAccount: "123456789", ifsc: "ZZZZ0001234", bankName: "" })]);
  const badPhone = imp([cols.map((c) => c.header), row({ email: "asha.y@example.com", phone: "98765 432101" })]);
  const badJoin = imp([cols.map((c) => c.header), row({ email: "asha.z@example.com", joining: "1989-05-01" })]);
  const errs = (r) => (r.problems ?? []).map((p) => `${p.column}: ${p.message}`).join(" | ");
  check("XE3b", "the import: a good row is ready; a DOB 11 years before joining, a bank set with no bank name, an 11-digit phone, a 1989 joining are refused with plain words",
    good.ok && good.summary?.ready === 1 && /Date of birth: .*18/.test(errs(badDob)) && /Bank name: .*go together/.test(errs(badSet)) && /(Phone|Mobile): .*10-digit/.test(errs(badPhone)) && /Joining date: before 1 Jan 1990/.test(errs(badJoin)),
    j({ good: good.summary ?? good.error, dob: errs(badDob), set: errs(badSet), phone: errs(badPhone), join: errs(badJoin) }));
  // #54: the seed: a 12-digit Aadhaar, account + IFSC + bank name for the ten; the manager fixed
  const ten = users.map((u) => ({ id: u.id, rec: ER.storedRecordOf(u.id), u }));
  check("XE4a", "the ten seeded people: a 12-digit Aadhaar that passes its check, a valid IFSC, the bank's name for it, the account on file",
    ten.length === 10 && ten.every(({ rec, u }) => R.aadhaar[0](rec.aadhaar) && R.ifsc[0](rec.ifsc) && rec.bankName === BK.bankFromIfsc(rec.ifsc) && R.account[0](u.bankAccount)), j(ten.map(({ id, rec }) => [id, rec])));
  check("XE4b", "no \"Rahul Deshmukh\": Aarav reports to no one on file", S.getUser(AARAV).reportingManager !== "Rahul Deshmukh" && !users.some((u) => u.reportingManager === "Rahul Deshmukh"), S.getUser(AARAV).reportingManager);
  const q0 = Q.dataQuality(PRIYA), count0 = (id) => q0.sections.find((x) => x.id === id)?.count;
  check("XE4c", "Data quality on the seed: no stored PAN, account, IFSC, Aadhaar, phone, DOB or joining date fails, and every bank set is whole",
    ["bad-pan", "bad-account", "bad-ifsc", "bank-incomplete", "bad-aadhaar", "bad-phone", "bad-dob", "bad-joining"].every((id) => count0(id) === 0), j(q0.sections.filter((x) => x.id.startsWith("bad") || x.id === "bank-incomplete").map((x) => [x.id, x.count])));
  // the stored values of #53 (PAN "43", account "34", DOB on the joining day, an 11-digit phone): written as old data was, nothing rewrites them
  const box = JSON.parse(s.getItem("officeos:users"));
  const put = (id, f) => { const u = box.records.find((x) => x.id === id); Object.assign(u, f); };
  put("EMP-1017", { pan: "43" }); put("EMP-1023", { bankAccount: "34" }); put("EMP-1042", { dob: "2021-02-01", dateOfJoining: "1 Feb 2021" }); put("EMP-1088", { phone: "98765 432101" });
  s.setItem("officeos:users", j(box));
  const q = Q.dataQuality(PRIYA), who = (id) => (q.sections.find((x) => x.id === id)?.people ?? []).map((p) => p.name).join();
  check("XE3c", "Data quality lists them: PAN \"43\" Ananya, account \"34\" Meera, DOB on the joining day Rohan, an 11-digit phone Vikram; nothing rewritten",
    who("bad-pan") === "Ananya Iyer" && who("bad-account") === "Meera Joshi" && who("bad-dob") === "Rohan Gupta" && who("bad-phone") === "Vikram Singh" && S.getUser("EMP-1017").pan === "43",
    j(q.sections.filter((x) => x.count && (x.id.startsWith("bad") || x.id === "bank-incomplete")).map((x) => [x.id, x.people?.map((p) => p.name)])));
  globalThis.Date = RealDate;
}

// ---------------------------------------------------------------- B. the pages ----------------------------------------------------------------
if (!/[BMI]/.test(ONLY)) { console.log(`\npassed ${passed}, failed ${failed}`); process.exit(failed ? 1 : 0); }
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(urlOf(EDGE, "lib/local-fonts.mjs"));
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
process.on("exit", () => { try { srv.kill(); } catch {} });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
const errs = [];
const WHO = { emp: ["Arjun Kapoor", ARJUN], mgr: ["Sneha Rao", SNEHA], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], admin: ["Aarav Mehta", AARAV], it: ["Kunal Bhatia", KUNAL] };   // IT: not seeded; the sign-in page's IT shortcut adds Kunal and signs him in (nova.mjs L)
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
async function make(who, { width = 1280, theme = "light", reduced = false, motion = false } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, timezoneId: "Asia/Kolkata", colorScheme: theme, ...(reduced ? { reducedMotion: "reduce" } : {}) });
  await useLocalFonts(ctx, { motion });
  await ctx.clock.setFixedTime(new Date("2026-12-30T10:00:00+05:30"));
  await ctx.addInitScript(([label, id, th]) => {
    try { if (localStorage.getItem("qafix2:seeded")) return; } catch { return; }
    localStorage.clear();
    localStorage.setItem("qafix2:seeded", "1");
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    if (id !== "EMP-1106") localStorage.setItem("officeos:session", JSON.stringify({ userLabel: label, employeeId: id, signedInAt: 1790000000000 }));
  }, [...WHO[who], theme]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  if (who === "it") { await t.goto(N + "/pages/auth/login.html"); await t.waitForLoadState("load"); await t.click('[data-demo-role="it"]'); await t.waitForTimeout(800); }
  return { ctx, t, who, width };
}
async function go(n, page, ms = 800) { await n.t.goto(N + (page.startsWith("/") ? page : "/pages/" + page)); await n.t.waitForLoadState("load"); await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, ms); }
const tilesOf = (n) => n.t.evaluate(() => [...document.querySelectorAll("main [data-stat], main [data-kpi]")].filter((e) => !e.hidden).map((e) => {
  const a = e.querySelector(":scope > .tile-link");
  return { id: e.dataset.stat || e.dataset.kpi, link: e.classList.contains("is-link"), href: a?.getAttribute("href") ?? null, name: a?.getAttribute("aria-label") ?? null,
    label: (e.querySelector(".rd-stat__label")?.textContent ?? e.querySelector(".stat__label, .ds-kpi__label")?.innerText ?? "").trim() /* RD1: the Admin home's tiles (Kit StatTile; its words, not the uppercase CSS) */, arrow: Boolean(e.querySelector(".tile-link__arrow")), cursor: getComputedStyle(e).cursor };
}));
const forbidden = (n) => n.t.evaluate(() => location.pathname.includes("errors/403") || /You don't have access to this page|You can't see /.test(document.querySelector("main")?.innerText ?? ""));
const P = (p) => `/pages/${p}`;
if (ONLY.includes("B")) {   // B: the dashboards' tiles (parts A-C)
const DASH = {
  // RD1: the Admin home's own tiles come first (the rhythm chips, People, Attendance this week, Off today), then its StatStrip as before
  admin: ["dashboard/admin.html", { "chip-present": P("attendance/team-attendance.html?tab=present"), "chip-late": P("attendance/team-attendance.html?tab=late"), "chip-leave": P("attendance/team-attendance.html?tab=on-leave"),
    "chip-notin": P("attendance/team-attendance.html?tab=not-in"), "tile-people": P("users/users-list.html?status=current"), week: P("attendance/team-attendance.html?tab=all"), "tile-off": P("attendance/team-attendance.html?tab=on-leave"),
    approvals: P("requests/approvals-inbox.html?tab=pending"), total: P("users/users-list.html?status=current"), present: P("attendance/team-attendance.html?tab=present"), stock: P("inventory/stock-movements.html?stock=low") }],
  hr: ["dashboard/hr.html", { "on-leave": P("attendance/team-attendance.html?tab=on-leave"), pending: P("requests/approvals-inbox.html?tab=pending&type=leave"), joiners: P("users/users-list.html?status=current&joined=2026-12"),
    leaving: P("people/exits.html?view=leaving&month=2026-12"), exceptions: P("attendance/team-attendance.html?tab=exceptions") }],
  fin: ["dashboard/finance.html", { payroll: P("payroll/payroll-run.html"), reimbursements: P("finance/expenses.html?tab=approved"), tds: P("finance/tax-deductions.html"), "claims-waiting": P("requests/approvals-inbox.html?tab=pending&type=expense") }],
  emp: ["dashboard/employee.html", { requests: P("requests/my-requests.html?tab=pending"), balance: P("leave/my-leave.html"), present: P("attendance/my-attendance.html"), payslip: P("payroll/payslips.html") }],
  it: ["it/dashboard.html", { "kpi-open": P("it/requests.html?view=open"), "kpi-assign": P("it/requests.html?view=assets"), "kpi-awaiting": P("it/requests.html?view=awaiting"), "kpi-mine": P("it/requests.html?view=mine"),
    "kpi-expiring": P("it/licences.html"), "kpi-exits": P("it/offboarding.html") }],
};
DASH.mgr = DASH.emp;
// what each landing view shows (the filter applied), read on the page
const LANDING = {
  "tab=present": () => document.querySelector('.tabs__tab.is-active[data-tab="present"]') !== null,
  "tab=on-leave": () => document.querySelector('.tabs__tab.is-active[data-tab="on-leave"]') !== null,
  "tab=exceptions": () => /late arrivals and absences/.test(document.getElementById("team-view-note")?.innerText ?? "") && !document.querySelector(".tabs__tab.is-active[data-tab]"),
  "status=current": () => /not inactive/.test(document.getElementById("users-view-note")?.innerText ?? ""),
  "joined=2026-12": () => /joined in December 2026/.test(document.getElementById("users-view-note")?.innerText ?? ""),
  "stock=low": () => /low or out of stock/.test(document.getElementById("items-view-note")?.innerText ?? ""),
  "type=leave": () => document.querySelector('select[aria-label="Filter by type"]')?.value === "leave",
  "type=expense": () => document.querySelector('select[aria-label="Filter by type"]')?.value === "expense",
  "view=leaving": () => /approved resignations, last day in December 2026/.test(document.getElementById("ox-view-note")?.innerText ?? ""),
  "tab=approved": () => /^Approved/.test(document.querySelector('main [role="tab"][aria-selected="true"]')?.innerText ?? ""),
  "tab=pending": () => /^Pending/.test(document.querySelector('main [role="tab"][aria-selected="true"], main .tabs__tab.is-active')?.innerText?.trim() ?? ""),
};
console.log("\n--- B. Pages ---");
const values = {};
for (const who of ["admin", "hr", "fin", "emp", "mgr", "it"]) {
  const [page, want] = DASH[who];
  const n = await make(who);
  await go(n, page, 1200);
  const tiles = await tilesOf(n);
  values[who] = await n.t.evaluate(() => Object.fromEntries([...document.querySelectorAll("main [data-stat]")].map((e) => [e.dataset.stat, (e.querySelector(".stat__value")?.innerText ?? "").trim()])));
  const got = Object.fromEntries(tiles.map((x) => [x.id, x.href]));
  const exp = Object.fromEntries(Object.entries(want).filter(([id]) => id in got));
  const mine = Object.fromEntries(Object.entries(got).filter(([id]) => id in want));   // RD2: the role homes add tiles of their own (people movements, claims ...): QA-FIX2's tiles still exactly as they were, every added one a link too
  check(`B1-${who}`, `${page}: every tile is a link to its records (${Object.keys(exp).join(", ")})`, tiles.length >= 4 && j(Object.entries(mine).sort()) === j(Object.entries(exp).sort()) && tiles.every((x) => x.href), j({ got, exp }));
  check(`B2-${who}`, `${page}: each link is named "Open <the tile's label>", with its arrow and a pointer`, tiles.every((x) => x.name === `Open ${x.label}` && x.arrow && x.cursor === "pointer"), j(tiles.map((x) => [x.id, x.name, x.label, x.arrow, x.cursor])));
  // every link: opens its page (no 403), landing on its view
  const bad = [];
  for (const x of tiles) {
    await go(n, x.href, 900);
    const where = await n.t.evaluate(() => location.pathname + location.search);
    if (await forbidden(n)) { bad.push(`${x.id}: forbidden`); continue; }
    if (where !== x.href) bad.push(`${x.id}: at ${where}`);
    for (const [q, test] of Object.entries(LANDING)) if (x.href.includes(q) && !(await n.t.evaluate(test))) bad.push(`${x.id}: view ${q} not shown`);
  }
  check(`B3-${who}`, `${page}: each tile opens its page as ${who} (never a 403), on the filtered view`, bad.length === 0, j(bad));
  await n.ctx.close();
}
// the counts agree with what the view lists: Items to reorder = the items shown on Stock movements' low view
{
  const n = await make("admin");
  await go(n, "inventory/stock-movements.html?stock=low", 1000);
  const rows = await n.t.evaluate(() => document.querySelectorAll("#items-table tbody tr").length);
  check("B4", "Items to reorder (Admin) = the rows of Stock movements' low or out of stock view", String(rows) === values.admin.stock && rows > 0, j({ tile: values.admin.stock, rows }));
  await n.ctx.close();
}
// role gating: About's Departments tile is a link for the Admin (users/departments.html), plain for an employee (no arrow, no pointer, no hover)
{
  const a = await make("admin"), e = await make("emp");
  await go(a, "company/about.html"); await go(e, "company/about.html");
  const ta = (await tilesOf(a)).find((x) => x.id === "departments"), te = (await tilesOf(e)).find((x) => x.id === "departments");
  check("B5a", "About, Departments: the Admin gets a link to the departments page", ta?.link && ta.href === P("users/departments.html"), j(ta));
  check("B5b", "…an employee (no departments:create) gets the plain tile: no link, no arrow, no pointer", te && !te.link && !te.href && !te.arrow && te.cursor !== "pointer", j(te));
  const box = e.t.locator('main [data-stat="departments"], main [data-kpi="departments"]').first();
  const before = await box.evaluate((el) => [getComputedStyle(el).transform, getComputedStyle(el).boxShadow].join("|"));
  await box.hover(); await sleep(e.t, 300);
  const after = await box.evaluate((el) => [getComputedStyle(el).transform, getComputedStyle(el).boxShadow].join("|"));
  check("B5c", "…and no hover effect on it", before === after, j({ before, after }));
  // HR's dashboard has no tile to a page HR can't open; an employee's tiles likewise (B3 visits each); a plain tile never carries a link
  await a.ctx.close(); await e.ctx.close();
}
// keyboard: Tab reaches the tile's link, the ring is drawn on the tile, the arrow shows; Enter opens it; Space opens the next one
{
  const n = await make("admin");
  await go(n, "dashboard/admin.html", 1200);
  const tabTo = async (skip = 0) => {
    let seen = 0;
    for (let i = 0; i < 120; i++) {
      await n.t.keyboard.press("Tab");
      const on = await n.t.evaluate(() => (document.activeElement?.classList.contains("tile-link") ? document.activeElement.closest("[data-stat], [data-kpi]")?.dataset.stat ?? "?" : null));
      if (on && seen++ >= skip) return on;
    }
    return null;
  };
  const first = await tabTo();
  const ring = await n.t.evaluate(() => { const a = document.activeElement, tile = a.closest("[data-stat]"); const s = getComputedStyle(tile); return { style: s.outlineStyle, width: s.outlineWidth, arrow: getComputedStyle(a.querySelector(".tile-link__arrow")).opacity }; });
  check("B6a", "Tab reaches a tile's link; the tile draws the focus ring and its arrow shows (RD1: the first is the Present chip, was Approvals)", first === "chip-present" && ring.style === "solid" && parseFloat(ring.width) >= 2 && ring.arrow === "1", j({ first, ring }));
  await n.t.keyboard.press("Enter"); await sleep(n.t, 900);
  const afterEnter = await n.t.evaluate(() => location.pathname + location.search);
  check("B6b", "Enter opens it (RD1: Present, the team's present view; was Approvals, Pending)", afterEnter === DASH.admin[1]["chip-present"], afterEnter);
  await go(n, "dashboard/admin.html", 1200);
  const second = await tabTo(1);
  await n.t.keyboard.press(" "); await sleep(n.t, 900);
  const afterSpace = await n.t.evaluate(() => location.pathname + location.search);
  check("B6c", "Space opens the next one (RD1: Late, the team's late view; was Total employees)", second === "chip-late" && afterSpace === DASH.admin[1]["chip-late"], j({ second, afterSpace }));
  // a tile's own number that opens its rows (FIN F26) stays its own button, above the link
  await go(n, "dashboard/admin.html", 1200);
  const top = await n.t.evaluate(() => { const b = document.querySelector('[data-stat="approvals"] .stat__open'); if (!b) return "no button"; b.scrollIntoView({ block: "center", behavior: "instant" });   /* RD1: the StatStrip sits below the Admin home's cards */ const r = b.getBoundingClientRect(); return document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest(".stat__open") === b; });
  check("B6d", "Waiting for approval: its number still opens its rows (the button is on top of the tile's link)", top === true, String(top));
  await n.ctx.close();
}
// hover: a card lifts (transform, shadow) and shows its arrow; in a dashboard strip it tints instead; reduced motion: no lift; dark: the same
async function hoverRead(n, sel) {
  const box = n.t.locator(sel).first();
  await box.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
  const read = () => box.evaluate((e) => { const s = getComputedStyle(e); return { transform: s.transform, shadow: s.boxShadow, bg: s.backgroundColor, arrow: getComputedStyle(e.querySelector(".tile-link__arrow")).opacity, transition: s.transitionDuration }; });
  const before = await read();
  await box.hover(); await sleep(n.t, 400);
  const after = await read();
  await n.t.mouse.move(2, 2);
  return { before, after };
}
for (const [label, opts] of [["light", {}], ["dark", { theme: "dark" }], ["reduced motion", { reduced: true, motion: true }]]) {
  const n = await make("admin", opts);
  await go(n, "inventory/stock-movements.html", 1000);
  const card = await hoverRead(n, 'main [data-kpi="kpi-low"]');
  await go(n, "dashboard/admin.html", 1200);
  const strip = await hoverRead(n, 'main [data-stat="total"]');
  if (label === "reduced motion") {
    check("B7r", "reduced motion: no lift (transform none), no transition; the arrow and shadow still show", card.after.transform === "none" && card.after.transition.split(",").every((d) => parseFloat(d) === 0) && card.after.arrow === "1" && card.after.shadow !== card.before.shadow, j(card));
  } else {
    check(`B7-${label}`, `${label}: a KPI card lifts (translateY) with a shadow and its arrow; a dashboard strip cell tints, no lift`,
      /matrix\(1, 0, 0, 1, 0, -2\)/.test(card.after.transform) && card.after.shadow !== card.before.shadow && card.before.arrow === "0" && card.after.arrow === "1"
      && strip.after.transform === "none" && strip.after.bg !== strip.before.bg && strip.after.arrow === "1", j({ card, strip }));
  }
  if (SHOTS && label !== "reduced motion") { await n.t.locator('main [data-stat="total"]').first().hover(); await sleep(n.t, 300); await n.t.screenshot({ path: path.join(SHOTS, `admin-hover-${label}.png`) }); }
  await n.ctx.close();
}
// 375 px: no page scrolls sideways; hovering a tile moves nothing around it
{
  const res = [], moved = [];
  for (const who of ["admin", "hr", "fin", "emp", "mgr", "it"]) {
    const n = await make(who, { width: 375 });
    await go(n, DASH[who][0], 1200);
    res.push([who, await n.t.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)]);
    const tile = n.t.locator("main .is-link").first();
    if (await tile.count()) {
      const rects = () => n.t.evaluate(() => [...document.querySelectorAll("main .is-link")].map((e) => [e.offsetTop, e.offsetLeft, e.offsetWidth, e.offsetHeight].join(",")).join(";"));
      const before = await rects();
      await tile.hover(); await sleep(n.t, 300);
      if (before !== (await rects())) moved.push(who);
    }
    if (SHOTS && (who === "admin" || who === "it")) await n.t.screenshot({ path: path.join(SHOTS, `${who}-375.png`), fullPage: true });
    await n.ctx.close();
  }
  check("B8a", "375 px: the six dashboards never scroll sideways (scrollWidth == clientWidth)", res.every(([, d]) => d === 0), j(res));
  check("B8b", "375 px: a hovered tile shifts no tile's layout box", moved.length === 0, j(moved));
}
// C on the page: the Admin's Waiting for approval line counts what is shown
{
  const n = await make("admin");
  await go(n, "dashboard/admin.html", 1200);
  const s = await n.t.evaluate(() => ({ v: Number((document.querySelector('[data-stat="approvals"] .stat__value')?.innerText ?? "").replace(/\D/g, "")), note: document.querySelector('[data-stat="approvals"] .stat__delta')?.innerText.trim() }));
  const want = !s.v ? "Nothing waiting" : s.v <= 4 ? `All ${s.v} listed on this page` : `4 of ${s.v} listed on this page`;
  check("BC", `Admin dashboard: Waiting for approval says "${want}" for ${s.v}`, s.note === want, j(s));
  await n.ctx.close();
}
}

// ---------------------------------------------------------------- M. Master data, the export dialog, the employee form (pages) ----------------------------------------------------------------
if (ONLY.includes("M")) {
  console.log("\n--- M. Master data, export dialog, employee form ---");
  const HUB = "system/master-data.html";
  const OWN = (key) => `/pages/system/master-data/${key}.html`;   // RD2-fix (item 4): every list on its own page (was Departments and Designations their old pages, the rest ?list=)
  const cardsOf = (n) => n.t.evaluate(() => [...document.querySelectorAll(".md-card")].map((c) => {
    const a = c.querySelector(":scope > .tile-link"), use = c.querySelector(".md-card__use");
    return { key: c.dataset.list, link: c.classList.contains("is-link"), href: a?.getAttribute("href") ?? null, name: a?.getAttribute("aria-label") ?? null,
      label: c.querySelector(".md-card__top strong")?.innerText.trim(), badge: c.querySelector(".md-card__top .ds-pill, .md-card__top [class*='pill']")?.innerText.trim() ?? c.querySelector(".md-card__top > :last-child")?.innerText.trim(),
      last: c.querySelector(".md-card__last")?.innerText.trim(), hint: use?.dataset.hint ?? null, uses: use ? Number(use.dataset.uses) : null, cursor: getComputedStyle(c).cursor };
  }));
  // M1: every card is one link to its list, named "Open <list>"; departments and designations to their own pages, the rest to their view here
  const a = await make("admin", { width: 1494 });
  await go(a, HUB, 1200);
  const cards = await cardsOf(a);
  const wrongHref = cards.filter((c) => c.href !== OWN(c.key));
  check("MD1a", `Admin: all ${cards.length} list cards are one link each, "Open <list name>", to the list's own page or its view here`,
    cards.length >= 13 && cards.every((c) => c.link && c.name === `Open ${c.label}` && c.cursor === "pointer") && wrongHref.length === 0, j(wrongHref.length ? wrongHref : cards.filter((c) => !c.link || c.name !== `Open ${c.label}`)));
  check("MD3", "badges read only Editable or Built in (no Fixed in the app, no Fixed, grade link here); Designations says its grade link in the description",
    cards.every((c) => ["Editable", "Built in"].includes(c.badge)) && !(await a.t.evaluate(() => /Fixed in the app|grade link here/.test(document.querySelector("main").innerText)))
    && (await a.t.evaluate(() => document.querySelector('.md-card[data-list="designations"] .md-card__about')?.innerText ?? "")).includes("Link each designation to a grade here."), j(cards.map((c) => [c.key, c.badge])));
  const lastOk = (s) => /^Last change: \d{1,2} [A-Z][a-z]{2} \d{4}(, [A-Z][a-z]+( [A-Z][a-z]+)*)?$/.test(s) || s === "No changes yet";
  check("MD4", "last change: \"Last change: 30 Dec 2026, <name>\" or \"No changes yet\"; never Not changed here, never an ISO day", cards.every((c) => lastOk(c.last)), j(cards.map((c) => c.last)));
  check("MD5a", "in use: the hint reads \"Used by N records\" with N from the data", cards.every((c) => c.hint === `Used by ${c.uses} ${c.uses === 1 ? "record" : "records"}`) && cards.some((c) => c.uses > 0), j(cards.map((c) => [c.key, c.hint])));
  await a.t.hover('.md-card[data-list="designations"]'); await sleep(a.t, 300);
  const hov = await a.t.evaluate(() => { const c = document.querySelector('.md-card[data-list="designations"]'); return { arrow: getComputedStyle(c.querySelector(".tile-link__arrow")).opacity, hint: getComputedStyle(c.querySelector(".md-card__use"), "::after").opacity, hintText: getComputedStyle(c.querySelector(".md-card__use"), "::after").content }; });
  await a.t.mouse.move(2, 2); await a.t.focus('.md-card[data-list="grades"] .tile-link'); await a.t.keyboard.press("Shift+Tab"); await a.t.keyboard.press("Tab"); await sleep(a.t, 300);
  const foc = await a.t.evaluate(() => { const c = document.querySelector('.md-card[data-list="grades"]'); return { ring: getComputedStyle(c).outlineStyle, hint: getComputedStyle(c.querySelector(".md-card__use"), "::after").opacity }; });
  check("MD5b", "hover shows the arrow and the hint; keyboard focus shows the ring and the hint", Number(hov.arrow) === 1 && Number(hov.hint) === 1 && /Used by/.test(hov.hintText) && foc.ring === "solid" && Number(foc.hint) === 1, j({ hov, foc }));
  // M1: a built-in list opens a read-only view of its entries
  await a.t.click('.md-card[data-list="employment-types"]', { position: { x: 20, y: 20 } }); await sleep(a.t, 600);
  const panel = await a.t.evaluate(() => ({ url: location.pathname + location.search, panel: Boolean(document.getElementById("md-panel")), add: Boolean(document.getElementById("md-add")), rows: document.querySelectorAll("#md-panel tbody tr").length }));
  check("MD1b", "a built-in list (Employment types) opens its entries on its own page (RD2-fix), read only: no Add", panel.url === OWN("employment-types") && panel.panel && !panel.add && panel.rows > 0, j(panel));
  await go(a, `${HUB}?list=designations`, 1000);
  const dRows = await a.t.evaluate(() => document.querySelector("#md-panel")?.innerText ?? "");
  check("MD6", "Designations' entries show their grade (Team Lead: G4 Lead, Administrator: G6 Head)", /G4 Lead/.test(dRows) && /G6 Head/.test(dRows), dRows.slice(0, 300));
  // M2: role gating, never a 403: every card's target opens for HR and Finance
  const opened = [];
  for (const who of ["hr", "fin"]) {
    const n = await make(who, { width: 1280 });
    await go(n, HUB, 1000);
    const cs = await cardsOf(n);
    for (const href of [...new Set(cs.filter((c) => c.link).map((c) => c.href.split("?")[0]))]) { await go(n, href, 700); opened.push([who, href, await forbidden(n)]); }
    opened.push([who, "cards", cs.length, cs.filter((c) => c.link).length]);
    await n.ctx.close();
  }
  // Finance may not open the hub (master-data.js mayOpenHub), so it has no cards at all: nothing to lead to a 403
  check("MD1c", "HR: each card's target opens (no 403, no \"You can't see\"); Finance, who can't open Master data, gets no card", opened.filter((o) => o[1] !== "cards").every((o) => o[2] === false)
    && j(opened.filter((o) => o[1] === "cards")) === j([["hr", "cards", 17, 17], ["fin", "cards", 0, 0]]), j(opened));
  // M3: equal heights in a row, at 1494, 1024, 768 and 375; no sideways scroll at 375
  const ragged = [], wide = [];
  for (const w of [1494, 1024, 768, 375]) {
    await a.t.setViewportSize({ width: w, height: 900 }); await go(a, HUB, 900);
    const r = await a.t.evaluate(() => [...document.querySelectorAll(".md-cards")].map((g) => { const rows = {}; [...g.children].forEach((c) => { const b = c.getBoundingClientRect(); (rows[Math.round(b.top)] ??= []).push(Math.round(b.height)); }); return Object.values(rows).filter((h) => Math.max(...h) - Math.min(...h) > 1); }).flat());
    if (r.length) ragged.push([w, r]);
    const d = await a.t.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (d > 0) wide.push([w, d]);
  }
  check("MD2a", "cards in a row have one height at 1494, 1024, 768 and 375 px", ragged.length === 0, j(ragged));
  check("MD2b", "no sideways scroll on Master data at any of those widths (375 px included)", wide.length === 0, j(wide));
  await a.t.setViewportSize({ width: 1494, height: 900 });
  // M7: Data quality and Seed pack: no raw ids, no ISO days, no empty or "undefined" cells
  await go(a, HUB, 900);
  const bad = (s) => [s.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0], s.match(/\b(EMP|GR|CC|AU|EX|OO|DG)-\d+\b/)?.[0], s.match(/\b(undefined|null|NaN)\b/)?.[0]].filter(Boolean);
  await a.t.locator("#main").getByRole("tab", { name: "Data quality" }).click(); await sleep(a.t, 600);
  await a.t.evaluate(() => document.querySelectorAll("#md-quality details").forEach((d) => { d.open = true; }));
  const qText = await a.t.evaluate(() => document.getElementById("md-quality")?.innerText ?? "");
  const qEmpty = await a.t.evaluate(() => [...document.querySelectorAll("#md-quality li, #md-quality td")].filter((e) => !e.innerText.trim()).length);
  const qIds = await a.t.evaluate(() => [...document.querySelectorAll("#md-quality [data-q]")].map((e) => e.dataset.q));
  check("MD7a", "Data quality: no raw id, ISO day, undefined or empty cell; the new stored-value checks are listed", qText.length > 0 && bad(qText).length === 0 && qEmpty === 0
    && ["bad-pan", "bad-account", "bad-ifsc", "bank-incomplete", "bad-aadhaar", "bad-phone", "bad-dob", "bad-joining"].every((id) => qIds.includes(id)), j({ bad: bad(qText), qEmpty, qIds }));
  await a.t.locator("#main").getByRole("tab", { name: "Seed pack" }).click(); await sleep(a.t, 500);
  const [dl] = await Promise.all([a.t.waitForEvent("download", { timeout: 5000 }).catch(() => null), a.t.click("#md-seed-make")]); await sleep(a.t, 500);
  await a.t.click("#md-seed-check-last").catch(() => {}); await sleep(a.t, 400);
  const sText = await a.t.evaluate(() => document.getElementById("md-seed")?.innerText ?? "");
  check("MD7b", "Seed pack: after a download and a check, no raw id, ISO day or undefined in what it says", Boolean(dl) && /The seed pack of \d{1,2} [A-Z][a-z]{2} \d{4}:/.test(sText) && bad(sText).length === 0, j({ dl: Boolean(dl), bad: bad(sText), s: sText.slice(-300) }));
  await a.ctx.close();

  // E2 on the page: the export dialog, HR (may turn hiding off) and Finance (locked on)
  const h = await make("hr");
  await go(h, "users/users-list.html", 1000);
  await h.t.click("#export-open"); await sleep(h.t, 500);
  const on = await h.t.evaluate(() => ({ checked: document.getElementById("export-hide")?.checked, disabled: document.getElementById("export-hide")?.disabled, text: document.getElementById("export-contents")?.innerText ?? "" }));
  await h.t.uncheck("#export-hide"); await sleep(h.t, 300);
  const off = await h.t.evaluate(() => document.getElementById("export-contents")?.innerText ?? "");
  const [file] = await Promise.all([h.t.waitForEvent("download", { timeout: 5000 }).catch(() => null), h.t.click("#export-go")]); await sleep(h.t, 600);
  const audit = await h.t.evaluate(() => (JSON.parse(localStorage.getItem("officeos:audit-trail") ?? "{}").events ?? []).filter((e) => e.kind === "export-sensitive-full").map((e) => ({ by: e.actorId, at: e.at, d: e.detail })));
  check("ME2a", "HR: Hide sensitive details is on by default and may be turned off; the dialog says what the file holds (on: masked and left-out lists; off: in full)",
    on.checked === true && on.disabled === false && /^The file will contain: .*Masked \(the last 4 digits\): Aadhaar, Bank account and PAN\. Left out: Date of birth, Personal email, Current address, IFSC, UAN \(PF\) and ESI number\.$/.test(on.text)
    && /Every sensitive detail is in full\./.test(off) && !/Left out/.test(off), j({ on, off }));
  check("ME2b", "HR's file with hiding off: downloaded, and the audit log has Exported full sensitive details by Priya, with the time", Boolean(file) && audit.length === 1 && audit[0].by === PRIYA && Boolean(audit[0].at), j(audit));
  await h.ctx.close();
  const f = await make("fin");
  await go(f, "payroll/export-pay.html", 1000);
  await f.t.click("#pay-export-open"); await sleep(f.t, 500);
  const lock = await f.t.evaluate(() => ({ checked: document.getElementById("export-hide")?.checked, disabled: document.getElementById("export-hide")?.disabled, small: document.querySelector("#export-sensitive small")?.innerText ?? "", text: document.getElementById("export-contents")?.innerText ?? "" }));
  check("ME2c", "Finance: the option is locked on (checked, disabled, \"Locked on: only HR and Admins…\"); IFSC, UAN and ESI number left out", lock.checked === true && lock.disabled === true && /^Locked on: only HR and Admins/.test(lock.small) && /Left out: IFSC, UAN \(PF\) and ESI number\./.test(lock.text), j(lock));
  await f.ctx.close();

  // E3 on the page: the employee form, errors under the field, the summary names the first bad one
  const e = await make("hr");
  await go(e, `users/user-form.html?id=${ARJUN}`, 1200);
  const submit = async () => { await e.t.evaluate(() => document.querySelector("form button[type=submit]")?.scrollIntoView({ block: "center", behavior: "instant" })); await e.t.click("form button[type=submit]", { force: true }); await sleep(e.t, 500); };
  const state = (id) => e.t.evaluate((id) => ({ summary: document.getElementById("uf-errors")?.innerText.trim() ?? "", err: document.getElementById(`${id}-error`)?.innerText.trim() ?? "" }), id);
  const fill = async (sel, v) => { await e.t.evaluate((s) => document.querySelector(s)?.scrollIntoView({ block: "center", behavior: "instant" }), sel); await e.t.fill(sel, v, { force: true }); };
  const goTo = async (label) => { await e.t.locator("main").getByRole("button", { name: new RegExp(label) }).first().click({ force: true }) /* RD1: inside main (the sidebar's stars are named "Pin <page>") */.catch(() => {}); await sleep(e.t, 400); };
  const steps = [];
  await goTo("Contact"); await fill("#phone", "98765 432101"); await submit(); steps.push(["phone", await state("phone")]);
  await goTo("Contact"); await fill("#phone", "+91 98765 43210");
  await goTo("Personal"); const joinVal = await e.t.inputValue("#joining").catch(() => ""); await fill("#dob", "2015-01-01"); await submit(); steps.push(["dob", await state("dob"), joinVal]);
  await goTo("Personal"); await fill("#dob", "1995-06-14");
  await goTo("Pay"); await fill("#bank-name", ""); await submit(); steps.push(["bank-name", await state("bank-name")]);
  const ok = {
    phone: /first, Phone/.test(steps[0][1].summary) && /10-digit phone number/.test(steps[0][1].err),
    dob: /first, Date of birth/.test(steps[1][1].summary) && /at least 18 on the joining date/.test(steps[1][1].err),
    bank: /first, Bank name/.test(steps[2][1].summary) && /bank account, IFSC and bank name go together/.test(steps[2][1].err),
  };
  check("ME3", "the employee form: an 11-digit phone, a DOB 11 years before joining, a bank set with no bank name: each error under its field, the summary names it first", Object.values(ok).every(Boolean), j({ ok, steps }));
  await e.ctx.close();
}

// ---------------------------------------------------------------- I. idle sign-out (#58), on a fake clock: no real waiting ----------------------------------------------------------------
// The browser's clock is Playwright's: fastForward moves time and fires the timers once; setSystemTime moves it and fires none (a background
// tab whose timers the browser held back), so only a focus or visibility check can notice.
if (ONLY.includes("I")) {
  console.log("\n--- I. Idle sign-out ---");
  const T0 = new Date("2026-12-30T10:00:00+05:30").getTime(), MIN = 60 * 1000;
  async function idleCtx(who, { idle = null, root = N } = {}) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, timezoneId: "Asia/Kolkata" });
    await useLocalFonts(ctx, { motion: false });
    await ctx.clock.install({ time: T0 });
    await ctx.addInitScript(([label, id, idle]) => {
      try { if (localStorage.getItem("qafix2:seeded")) return; } catch { return; }
      localStorage.clear();
      localStorage.setItem("qafix2:seeded", "1");
      localStorage.setItem("officeos:session", JSON.stringify({ userLabel: label, employeeId: id, signedInAt: 1790000000000 }));
      if (idle) localStorage.setItem("officeos:security-settings", JSON.stringify({ version: 1, values: { idleMinutes: idle }, setBy: "EMP-1001", setAt: "2026-12-29T04:30:00.000Z" }));
    }, [...WHO[who], idle]);
    const t = await ctx.newPage();
    t.on("pageerror", (e) => errs.push(`idle ${who}: ${e.message}`));
    await t.goto(root + "/pages/dashboard/" + (who === "emp" ? "employee" : who) + ".html"); await t.waitForLoadState("load"); await t.waitForTimeout(600);
    return { ctx, t };
  }
  const dlg = (t) => t.evaluate(() => { const x = document.getElementById("idle-text"); return { open: Boolean(x && x.closest("[aria-hidden='true'], .is-closing, [data-closing]") === null), text: x?.textContent ?? "" }; });
  const where = (t) => t.evaluate(() => ({ path: location.pathname, session: localStorage.getItem("officeos:session"), notice: document.getElementById("idle-notice")?.textContent ?? null }));
  const ff = async (t, ms) => { await t.clock.fastForward(ms); await t.clock.runFor(300); await t.waitForTimeout(150); };
  const settle = async (t) => { await t.clock.runFor(600); await t.waitForTimeout(150); };   // the dialog's exit runs on the fake clock too
  const login = async (t) => { await t.waitForURL(/auth\/login\.html/, { timeout: 5000 }).catch(() => {}); await t.waitForLoadState("load"); await t.waitForTimeout(500); };

  // I1-I4: the default 15 minutes: no warning at 13:58, the warning at 14:00 (60 s left), activity resets it, Stay signed in resets it
  const a = await idleCtx("emp");
  await ff(a.t, 13 * MIN + 58 * 1000); const at1358 = await dlg(a.t);
  await ff(a.t, 2 * 1000); const at1400 = await dlg(a.t);
  check("I1", "15 minutes (nothing set): no warning at 13:58; at 14:00 the dialog \"You will be signed out in 60 s because of no activity\"",
    !at1358.open && at1400.open && /^You will be signed out in (60|59) s because of no activity\.$/.test(at1400.text) /* POLISH-2 D: the page clock also runs in real time, so the 1 s tick can be on 59 */, j({ at1358, at1400 }));
  await ff(a.t, 20 * 1000); const counting = await dlg(a.t);
  await a.t.mouse.move(400, 300); await a.t.mouse.move(420, 320); await settle(a.t); const moved = await dlg(a.t);
  await ff(a.t, 13 * MIN + 50 * 1000); const after = await dlg(a.t);
  check("I2", "the countdown runs (40 s); a mouse move closes it and starts the 15 minutes again (no warning 13:50 later)", /\b(39|40) s\b/.test(counting.text) && !moved.open && !after.open, j({ counting, moved, after }));
  await ff(a.t, 15 * 1000); const again = await dlg(a.t);
  // the button itself (a real click moves the mouse first, and that move alone already counts as activity)
  await a.t.evaluate(() => document.getElementById("idle-stay").click()); await settle(a.t); const stayed = await dlg(a.t);
  await ff(a.t, 13 * MIN); const stillIn = await where(a.t);
  check("I3", "Stay signed in closes it and resets the clock (still signed in 13 minutes later)", again.open && !stayed.open && stillIn.session !== null && !/login/.test(stillIn.path), j({ again, stayed, stillIn }));
  await ff(a.t, 2 * MIN + 1000); await login(a.t);
  const out = await where(a.t);
  check("I4", "at the limit: signed out, the session cleared, the sign-in page says \"You were signed out after 15 minutes without activity.\"",
    /\/pages\/auth\/login\.html$/.test(out.path) && out.session === null && out.notice === "You were signed out after 15 minutes without activity.", j(out));
  await a.t.reload(); await a.t.waitForLoadState("load"); await a.t.waitForTimeout(500);
  check("I5", "the message shows once: a reload of the sign-in page has none", (await where(a.t)).notice === null, j(await where(a.t)));
  await a.ctx.close();

  // I6: two tabs share activity; I7: a hidden tab (timers held back) signs out when it is shown or focused
  const b = await idleCtx("emp");
  const b2 = await b.ctx.newPage(); b2.on("pageerror", (e) => errs.push(`idle tab2: ${e.message}`));
  await b2.goto(N + "/pages/leave/my-leave.html"); await b2.waitForLoadState("load"); await b2.waitForTimeout(500);
  await ff(b.t, 10 * MIN);
  await b.t.mouse.move(300, 200); await b.t.mouse.move(330, 240); await settle(b.t);
  await ff(b.t, 4 * MIN + 30 * 1000); const tab2 = await dlg(b2);
  await ff(b.t, 10 * MIN); const tab2b = await dlg(b2), tab1b = await dlg(b.t);
  check("I6", "two tabs share activity: tab 1 is used at 10:00, so tab 2 isn't warned 4.5 minutes later; both are warned 14.5 minutes after it",
    !tab2.open && tab2b.open && tab1b.open, j({ tab2, tab2b, tab1b }));
  await b.t.mouse.move(100, 100); await b.t.mouse.move(120, 140); await settle(b.t);
  await b.ctx.clock.setSystemTime(T0 + 41 * MIN);   // 16+ minutes later, and no timer fired: a sleeping background tab
  const before = await where(b2);
  await b2.evaluate(() => { window.dispatchEvent(new Event("focus")); document.dispatchEvent(new Event("visibilitychange")); });
  await login(b2);
  const after2 = await where(b2);
  check("I7", "a hidden tab whose timers slept: still signed in until it is focused, then signed out at once", before.session !== null && /\/pages\/auth\/login\.html$/.test(after2.path) && after2.session === null, j({ before, after2 }));
  await b.ctx.close();

  // I8: the Settings value takes effect (30 minutes): no warning at 14:00, the warning at 29:00
  const c = await idleCtx("hr", { idle: 30 });
  await ff(c.t, 14 * MIN); const c14 = await dlg(c.t);
  await ff(c.t, 15 * MIN); const c29 = await dlg(c.t);
  check("I8", "Settings says 30 minutes: no warning at 14:00, the 60 s warning at 29:00", !c14.open && c29.open && /(60|59) s/.test(c29.text), j({ c14, c29 }));
  await c.ctx.close();

  // I9: unsaved form data is named in the dialog, and nothing typed is kept after the sign-out
  const d = await idleCtx("hr");
  await d.t.goto(N + `/pages/users/user-form.html?id=${ARJUN}`); await d.t.waitForLoadState("load"); await d.t.waitForTimeout(600);
  await d.t.fill("#first-name", "Typed but not saved"); await d.t.waitForTimeout(200);
  await ff(d.t, 14 * MIN); const unsaved = await d.t.evaluate(() => document.getElementById("idle-unsaved")?.innerText ?? "");
  await ff(d.t, MIN + 1000); await login(d.t);
  const kept = await d.t.evaluate(() => Object.values(localStorage).some((v) => v.includes("Typed but not saved")));
  check("I9", "a form with unsaved changes: the dialog says so; after the sign-out nothing typed is kept anywhere", /changes that aren't saved/.test(unsaved) && !kept && /login/.test(d.t.url()), j({ unsaved, kept, url: d.t.url() }));
  await d.ctx.close();

  // I10: an old page (the repo root, as the live site publishes it) warns and signs out the same way
  const OLDP = String(Number(PORT) + 1);
  const old = spawn("python", [path.join(HERE, "spa-serve.py"), OLDP, path.resolve(ROOT)], { stdio: "ignore" });
  process.on("exit", () => { try { old.kill(); } catch {} });
  const ON = `http://127.0.0.1:${OLDP}`;
  for (let i = 0; i < 60; i++) { try { if ((await fetch(ON + "/pages/auth/login.html")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
  const o = await idleCtx("emp", { root: ON });
  await ff(o.t, 14 * MIN); const od = await dlg(o.t);
  await ff(o.t, MIN + 1000); await login(o.t);
  const oo = await where(o.t);
  check("I10", "an old page: the same 60 s warning, then the old sign-in page with the message", od.open && /60 s/.test(od.text) && /auth\/login\.html$/.test(oo.path) && oo.session === null && oo.notice === "You were signed out after 15 minutes without activity.", j({ od, oo }));
  await o.ctx.close();
  try { old.kill(); } catch {}
}

check("B0", "no page error", errs.length === 0, j(errs.slice(0, 5)));
await browser.close();
console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);   // the server child would keep node alive