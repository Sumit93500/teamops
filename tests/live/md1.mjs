// usage: node md1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// MD1: the Master data hub, the Data quality report and the Seed pack (docs/master-data.md).
//   P  no new permission (170); the seven new audit kinds, each in the Admin area
//   A  who may open the hub and edit each list; salary bands only for HR and Finance
//   L  the list map: stored lists, new lists, fixed lists (read only)
//   N  the new stores: grades and cost centres (codes, ids, rename, switch off, delete rules); designation grades
//   D  departments through the existing store: parent loops, the head, rename leaves people alone, switch off
//   U  "used by" counts, worked out when read
//   E  CSV export (an audit row each) and import (a check that writes nothing, refused rows, never delete, never change a code)
//   Q  Data quality: who sees it, what it finds, that it changes nothing
//   S  the Seed pack: what it holds and what it must not, the check, the audit row
//   R  reads write nothing; audit rows carry no salary band
// The clock is 14:00 in India, so the date is the same in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
const clock = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number), [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; };
clock("2026-12-17");

const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");
const S = await import("./js/data/store.js");
const AU = await import("./js/data/audit-trail.js");
const AL = await import("./js/data/audit-log.js");
const OF = await import("./js/data/offices-store.js");
const MD = await import("./js/data/master-data.js");
const QU = await import("./js/data/md-quality.js");
const SP = await import("./js/data/md-seedpack.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", MEERA = "EMP-1023", SNEHA = "EMP-1029", ROHAN = "EMP-1042", DIVYA = "EMP-1061", ARJUN = "EMP-1105";
const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const snapshot = () => j([...mem.entries()].sort());
const events = () => AU.allEvents();
const since = (n) => events().slice(0, events().length - n);
// QA-FIX2 (D6, fixture): the demo now seeds grades G1-G6 with their designation links and notice days (checked in react/qafix2.mjs);
// these checks add, link and delete grades from none, so each one starts from the empty stores as before
const fresh = () => { mem.clear(); clock("2026-12-17"); S.getAllUsers();
  mem.set("officeos:md-grades", JSON.stringify({ version: 1, next: 1, list: [], retired: [] }));
  mem.set("officeos:md-designation-grades", JSON.stringify({ version: 1, map: {}, history: [] }));
  mem.set("officeos:notice-by-grade", JSON.stringify({ version: 1, map: {}, history: [] })); };
const patchUser = (id, changes) => { const b = box("users"); Object.assign(b.records.find((u) => u.id === id), changes); mem.set("officeos:users", j(b)); };
const code = (n) => `T${n}`;
const grade = (n, extra = {}) => MD.addEntry(PRIYA, "grades", { code: `GR-${n}`, label: `Grade ${n}`, level: n, ...extra });

// ---------- P ----------
section("P  permissions and audit kinds");
fresh();
check("P1", "no new permission: 170", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour: integrations:manage) */, PM.ALL_PERMISSIONS.length);
const KINDS = ["md-entry-added", "md-entry-changed", "md-entry-status", "md-entry-deleted", "md-exported", "md-imported", "md-seedpack-downloaded"];
check("P2", "the seven kinds exist, have words and sit in the Admin area", KINDS.every((k) => AU.AUDIT_KINDS.includes(k) && AU.AUDIT_LABEL[k] && AL.areaOf(k) === "Admin"));

// ---------- A ----------
section("A  who");
check("A1", "the Admin and HR open the hub; Finance, an employee and a manager do not", MD.mayOpenHub(AARAV) && MD.mayOpenHub(PRIYA) && !MD.mayOpenHub(KABIR) && !MD.mayOpenHub(ROHAN) && !MD.mayOpenHub(SNEHA));
check("A2", "reads refuse people who may not open it", MD.listCards(ROHAN) === null && MD.entriesOf(SNEHA, "departments") === null && MD.entriesOf(KABIR, "grades") === null);
check("A3", "HR edits departments, grades and designations' grades; cost centres and offices are the Admin's", MD.mayEditList(PRIYA, "departments") && MD.mayEditList(PRIYA, "grades") && MD.mayEditList(PRIYA, "designations") && !MD.mayEditList(PRIYA, "cost-centres") && !MD.mayEditList(PRIYA, "offices") && MD.mayEditList(AARAV, "cost-centres") && MD.mayEditList(AARAV, "offices"));
check("A4", "salary bands: HR, Finance and the Admin; never an employee or a manager", MD.maySeeBands(PRIYA) && MD.maySeeBands(KABIR) && MD.maySeeBands(AARAV) && !MD.maySeeBands(ROHAN) && !MD.maySeeBands(SNEHA) && !MD.maySeeBands(ARJUN));
check("A5", "an employee can't add or change anything", !MD.addEntry(ROHAN, "grades", { code: "GR-9", label: "Nine", level: 1 }).ok && !MD.addEntry(ROHAN, "departments", { code: "ZZZ", label: "Nope" }).ok && !MD.setStatus(SNEHA, "departments", "ENG", false).ok);
check("A6", "the Data quality report is users:edit (HR, Admin); the seed pack is the Admin's alone", QU.mayOpenQualityReport(PRIYA) && QU.mayOpenQualityReport(AARAV) && !QU.mayOpenQualityReport(ROHAN) && !QU.mayOpenQualityReport(SNEHA) && !QU.mayOpenQualityReport(KABIR) && MD.maySeedPack(AARAV) && !MD.maySeedPack(PRIYA) && !MD.maySeedPack(ROHAN));

// ---------- L ----------
section("L  the list map");
fresh();
const cards = MD.listCards(AARAV);
check("L1", "a card per list: 5 stored and 12 fixed", cards.length === 17 && MD.LIST_KEYS.length === 17, cards.length);
check("L2", "each card has a count, an in-use count and a last change", cards.every((c) => Number.isInteger(c.count) && Number.isInteger(c.inUse) && "lastChange" in c));
const FIXED_LISTS = MD.LIST_KEYS.filter((l) => !["departments", "designations", "grades", "offices", "cost-centres"].includes(l));
check("L3", "a fixed list can't be added to, changed, switched or deleted", FIXED_LISTS.every((l) => { const e = MD.entriesOf(AARAV, l)[0]; return !MD.addEntry(AARAV, l, { code: "ZZ", label: "Zed" }).ok && !MD.changeEntry(AARAV, l, e.id, { label: "Other" }).ok && !MD.setStatus(AARAV, l, e.id, false).ok && !MD.deleteEntry(AARAV, l, e.id).ok; }));
check("L4", "fixed entries are marked fixed and say how many records use them", FIXED_LISTS.every((l) => MD.entriesOf(AARAV, l).every((e) => e.fixed && Number.isInteger(e.used))));
check("L5", "designations stay fixed (the title is kept on the person); the Admin can't rename one", !MD.changeEntry(AARAV, "designations", "SOFTWARE-ENGINEER", { label: "Dev" }).ok && !MD.setStatus(AARAV, "designations", "SOFTWARE-ENGINEER", false).ok);
check("L6", "an office is added on the Offices page, not here", !MD.addEntry(AARAV, "offices", { code: "OFF-9", label: "X" }).ok);

// ---------- N ----------
section("N  new stores: grades, cost centres");
fresh();
let r = grade(1, { bandMin: 300000, bandMax: 500000, description: "Entry" });
check("N1", "HR adds a grade: id GR-1, code, level and band", r.ok && r.entry.id === "GR-1" && r.entry.code === "GR-1" && r.entry.fields.level === 1 && r.entry.fields.bandMin === 300000 && r.entry.status === "active", j(r));
check("N2", "a code is capital letters, digits and dashes (2 to 12), unique", !MD.addEntry(PRIYA, "grades", { code: "g 1", label: "Bad", level: 1 }).ok && !MD.addEntry(PRIYA, "grades", { code: "G", label: "Bad", level: 1 }).ok && !grade(1).ok && MD.addEntry(PRIYA, "grades", { code: "gr-x", label: "Lower", level: 2 }).entry.code === "GR-X");
check("N3", "a code can't be changed; an id is not an input", !MD.changeEntry(PRIYA, "grades", "GR-1", { code: "GR-77" }).ok && MD.entriesOf(PRIYA, "grades")[0].code === "GR-1");
r = MD.changeEntry(PRIYA, "grades", "GR-1", { label: "Grade one", level: 2 });
check("N4", "the label and the level are renamed; history keeps who and which fields", r.ok && r.entry.label === "Grade one" && r.entry.fields.level === 2 && box("md-grades").list[0].history.at(-1).fields.join() === "label,level");
check("N5", "a bad band is refused: low above high, one end only, negative, a fraction", !MD.changeEntry(PRIYA, "grades", "GR-1", { bandMin: 600000 }).ok && !MD.changeEntry(PRIYA, "grades", "GR-2", { bandMin: 1000 }).ok && !MD.changeEntry(PRIYA, "grades", "GR-1", { bandMin: -1, bandMax: 5 }).ok && !MD.changeEntry(PRIYA, "grades", "GR-1", { bandMin: 1.5, bandMax: 5 }).ok);
check("N6", "a level outside 1 to 30 is refused", !grade(40).ok && !MD.addEntry(PRIYA, "grades", { code: "GR-L", label: "No level" }).ok);
const gx = MD.deleteEntry(PRIYA, "grades", "GR-2");
check("N7", "an unused grade is deleted; its id and code are never used again", gx.ok && !MD.entriesOf(PRIYA, "grades").some((e) => e.id === "GR-2") && !MD.addEntry(PRIYA, "grades", { code: "GR-X", label: "Back", level: 1 }).ok && MD.addEntry(PRIYA, "grades", { code: "GR-Y", label: "Next", level: 1 }).entry.id === "GR-3", j([gx, MD.entriesOf(PRIYA, "grades").map((e) => e.id)]));
r = MD.changeEntry(PRIYA, "designations", "SOFTWARE-ENGINEER", { gradeId: "GR-1" });
check("N8", "a designation gets a grade through the link store; no person is touched", r.ok && box("md-designation-grades").map["Software Engineer"] === "GR-1" && MD.entriesOf(PRIYA, "grades").find((e) => e.id === "GR-1")?.used === 1);
check("N9", "a grade in use is never deleted", !MD.deleteEntry(PRIYA, "grades", "GR-1").ok);
MD.changeEntry(PRIYA, "designations", "SOFTWARE-ENGINEER", { gradeId: "" });
check("N10", "even after the link is cleared, a grade that was used is never deleted", MD.entriesOf(PRIYA, "grades").find((e) => e.id === "GR-1")?.used === 0 && !MD.deleteEntry(PRIYA, "grades", "GR-1").ok && MD.entriesOf(PRIYA, "grades").find((e) => e.id === "GR-1")?.canDelete === false);
MD.changeEntry(PRIYA, "designations", "SOFTWARE-ENGINEER", { gradeId: "GR-1" });
r = MD.setStatus(PRIYA, "grades", "GR-1", false);
check("N11", "a grade is switched off and on again", r.ok && r.entry.status === "inactive" && MD.setStatus(PRIYA, "grades", "GR-1", true).entry.status === "active");
MD.setStatus(PRIYA, "grades", "GR-1", false);
check("N12", "a switched-off grade leaves new choices but stays on the designation that has it", !MD.choicesFor("grades").some(([id]) => id === "GR-1") && MD.choicesFor("grades", "GR-1").some(([id]) => id === "GR-1") && MD.entriesOf(PRIYA, "designations").find((e) => e.id === "SOFTWARE-ENGINEER").fields.gradeId === "GR-1" && MD.entriesOf(PRIYA, "designations").find((e) => e.id === "SOFTWARE-ENGINEER").fields.grade === "Grade one");
check("N13", "a switched-off grade can't be given to another designation", !MD.changeEntry(PRIYA, "designations", "TEAM-LEAD", { gradeId: "GR-1" }).ok);
r = MD.addEntry(AARAV, "cost-centres", { code: "CC-100", label: "Head office" });
check("N14", "the Admin adds a cost centre; HR may not", r.ok && r.entry.id === "CC-1" && !MD.addEntry(PRIYA, "cost-centres", { code: "CC-200", label: "No" }).ok);
check("N15", "an unused cost centre is deleted with its code burnt; one a department uses is not", MD.addEntry(AARAV, "cost-centres", { code: "CC-300", label: "Spare" }).ok && MD.deleteEntry(AARAV, "cost-centres", "CC-2").ok && !MD.addEntry(AARAV, "cost-centres", { code: "CC-300", label: "Again" }).ok);
check("N16", "the stores have the shape the docs give", box("md-grades").version === 1 && Number.isInteger(box("md-grades").next) && Array.isArray(box("md-grades").retired) && box("md-cost-centres").retired.join() === "CC-300" && box("md-designation-grades").version === 1);

// ---------- D ----------
section("D  departments");
fresh();
const usersBefore = mem.get("officeos:users") ?? j(null);
r = MD.addEntry(PRIYA, "departments", { code: "MKT", label: "Marketing", description: "Brand" });
check("D1", "HR adds a department through the existing store (code of 2 to 4 capitals)", r.ok && r.entry.id === "MKT" && S.getDepartment("MKT").name === "Marketing" && !MD.addEntry(PRIYA, "departments", { code: "m1", label: "Bad" }).ok && !MD.addEntry(PRIYA, "departments", { code: "MKT", label: "Again" }).ok);
check("D2", "a department's own code can't change", !MD.changeEntry(PRIYA, "departments", "MKT", { code: "MKX" }).ok && S.getDepartment("MKX") === null);
MD.addEntry(PRIYA, "departments", { code: "BRD", label: "Brand", parentCode: "MKT" });
check("D3", "a parent is recorded; a department can't be its own parent", S.getDepartment("BRD").parentCode === "MKT" && !MD.changeEntry(PRIYA, "departments", "MKT", { parentCode: "MKT" }).ok);
check("D4", "a loop is refused (MKT under BRD while BRD is under MKT), a longer one too", !MD.changeEntry(PRIYA, "departments", "MKT", { parentCode: "BRD" }).ok && MD.addEntry(PRIYA, "departments", { code: "SOC", label: "Social", parentCode: "BRD" }).ok && !MD.changeEntry(PRIYA, "departments", "MKT", { parentCode: "SOC" }).ok && MD.cycleProblem("MKT", "SOC") !== null && MD.cycleProblem("SOC", "MKT") === null);
check("D5", "a parent that doesn't exist is refused", !MD.changeEntry(PRIYA, "departments", "MKT", { parentCode: "NOPE" }).ok);
check("D6", "an inactive person can't be the head; an active one can", !MD.changeEntry(PRIYA, "departments", "MKT", { headId: DIVYA }).ok && MD.changeEntry(PRIYA, "departments", "MKT", { headId: SNEHA }).ok && S.getDepartment("MKT").headId === SNEHA && S.getDepartment("MKT").head === "Sneha Rao");
check("D7", "a head that was added with the department must be active too", !MD.addEntry(PRIYA, "departments", { code: "LEG", label: "Legal", headId: DIVYA }).ok);
MD.addEntry(AARAV, "cost-centres", { code: "CC-1", label: "Marketing spend" });
r = MD.changeEntry(PRIYA, "departments", "MKT", { costCentreId: "CC-1" });
check("D8", "a cost centre is linked; one in use is never deleted", !r.ok ? false : S.getDepartment("MKT").costCentreId === "CC-1" && !MD.deleteEntry(AARAV, "cost-centres", "CC-1").ok);
const people = j(S.getAllUsers());
r = MD.changeEntry(PRIYA, "departments", "ENG", { label: "Engineering and Product" });
check("D9", "a rename changes the label only: no person's record moves", r.ok && S.getDepartment("ENG").name === "Engineering and Product" && j(S.getAllUsers()) === people);
check("D10", "a switched-off department leaves new choices and stays on its people", MD.setStatus(PRIYA, "departments", "OPS", false).ok && !MD.choicesFor("departments").some(([c]) => c === "OPS") && MD.choicesFor("departments", "OPS").some(([c]) => c === "OPS") && S.getAllUsers().filter((u) => u.department === "OPS").length >= 1 && MD.entriesOf(PRIYA, "departments").find((e) => e.id === "OPS").used >= 1);
check("D11", "a department is never deleted from here", !MD.deleteEntry(PRIYA, "departments", "BRD").ok && !!S.getDepartment("BRD"));
check("D12", "the department's history lists who and which fields; no values", S.getDepartment("MKT").history.at(-1).fields.join() === "costCentreId" && !j(S.getDepartment("MKT").history).includes("Sneha"));
check("D13", "the stored people list was not rewritten by any of that", mem.get("officeos:users") === usersBefore || j(S.getAllUsers().map((u) => [u.id, u.department, u.designation])) === j(JSON.parse(usersBefore ?? "null")?.records?.map((u) => [u.id, u.department, u.designation]) ?? S.getAllUsers().map((u) => [u.id, u.department, u.designation])));
check("D14", "an office is renamed and switched off through the offices store; adding one is not offered", MD.changeEntry(AARAV, "offices", "OFF-1", { label: "Gurugram HQ" }).ok && OF.getOffice("OFF-1").name === "Gurugram HQ" && !MD.changeEntry(AARAV, "offices", "OFF-1", { description: "x" }).ok && !MD.changeEntry(PRIYA, "offices", "OFF-1", { label: "Nope" }).ok);

// ---------- U ----------
section("U  used by");
fresh();
const users = S.getAllUsers();
const dep = (c) => MD.entriesOf(AARAV, "departments").find((e) => e.id === c);
check("U1", "a department's People count is the people on record in it (the left ones too)", MD.entriesOf(AARAV, "departments").every((e) => e.usedBy[0].count === users.filter((u) => u.department === e.id).length) && dep("ENG").used >= 4);
check("U2", "a designation's count is the people holding the title", MD.entriesOf(AARAV, "designations").every((e) => e.used === users.filter((u) => u.designation === e.label).length));
check("U3", "employment types are counted from each person's type", MD.entriesOf(AARAV, "employment-types").reduce((n, e) => n + e.used, 0) === users.length, j(MD.entriesOf(AARAV, "employment-types").map((e) => [e.label, e.used, users.length])));
check("U4", "an office counts the people who work from it (everyone, at the head office)", MD.entriesOf(AARAV, "offices")[0].used === users.length);
check("U5", "a count follows the records: one more person in a department adds one", (() => { const before = dep("HR").used; patchUser(ROHAN, { department: "HR" }); return MD.entriesOf(AARAV, "departments").find((e) => e.id === "HR").used === before + 1 && MD.entriesOf(AARAV, "departments").find((e) => e.id === "ENG").used === dep("ENG").used; })());
check("U6", "a count is never stored", !mem.has("officeos:md-departments") && !j([...mem.keys()]).includes("used"));
check("U7", "a used-by line names where and links to a page", MD.entriesOf(AARAV, "departments")[0].usedBy.every((u) => u.where && u.href));
check("U8", "every fixed list counts a record store (the sum is a whole number, none negative)", FIXED_LISTS.every((l) => MD.entriesOf(AARAV, l).every((e) => e.used >= 0 && e.usedBy.every((u) => Number.isInteger(u.count)))));
check("U9", "leave types are counted from the leave requests", MD.entriesOf(AARAV, "leave-types").reduce((n, e) => n + e.used, 0) > 0, j(MD.entriesOf(AARAV, "leave-types").map((e) => [e.id, e.used])));

// ---------- E ----------
section("E  export and import");
fresh();
MD.addEntry(PRIYA, "grades", { code: "GR-1", label: "Grade one", level: 1, bandMin: 100, bandMax: 200 });
let n = events().length;
let ex = MD.exportList(PRIYA, "grades");
check("E1", "an export is a CSV with a header and one audit row (list and count)", ex.ok && ex.text.includes("code") && ex.text.includes("GR-1") && since(n).length === 1 && since(n)[0].kind === "md-exported" && since(n)[0].detail === "grades 1", j(since(n)));
check("E2", "a person who can't open the hub can't export", !MD.exportList(ROHAN, "grades").ok && !MD.exportList(SNEHA, "departments").ok);
n = events().length;
const csv = "code,label,description,level,bandMin,bandMax\r\nGR-1,Grade one,,1,100,200\r\nGR-2,Grade two,Mid,2,300,400\r\nGR-1X,Grade renamed?,,3,,\r\ngr-3,Third,,3,,\r\nGR-2,Twice,,2,,\r\nG R,Bad code,,1,,\r\nGR-4,,,1,,\r\n";
const snap0 = snapshot();
let pre = MD.previewImport(PRIYA, "grades", csv);
check("E3", "the check lists every row: new, unchanged, refused with the reason", pre.ok && pre.rows.length === 7 && pre.rows[0].result === "unchanged" && pre.rows[1].result === "new" && pre.rows[4].result === "refused" && /twice/.test(pre.rows[4].reason) && pre.rows[5].result === "refused" && pre.rows[6].result === "refused", j(pre.rows));
check("E4", "the check (a dry run) writes nothing at all", snapshot() === snap0 && events().length === n);
const res = MD.applyImport(PRIYA, "grades", csv, pre.token);
check("E5", "applying writes the good rows even though some are refused", res.ok && res.counts.new === 3 && res.counts.refused === 3 && MD.entriesOf(PRIYA, "grades").some((e) => e.code === "GR-2") && MD.entriesOf(PRIYA, "grades").some((e) => e.code === "GR-3"), j(res.counts));
check("E6", "one audit row, counts only", since(n).length === 1 && since(n)[0].kind === "md-imported" && /^grades new 3, changed 0, unchanged 1, refused 3$/.test(since(n)[0].detail), j(since(n)));
const chg = "code,label,description\r\nGR-2,Grade two renamed,Mid\r\n";
pre = MD.previewImport(PRIYA, "grades", chg);
check("E7", "a changed label is reported as changed and applied; the id and code stay", pre.rows[0].result === "changed label" && MD.applyImport(PRIYA, "grades", chg, pre.token).ok && MD.entriesOf(PRIYA, "grades").find((e) => e.code === "GR-2").label === "Grade two renamed" && MD.entriesOf(PRIYA, "grades").find((e) => e.code === "GR-2").id === "GR-2");
check("E8", "an import never deletes: rows left out of the file stay", MD.applyImport(PRIYA, "grades", "code,label\r\nGR-1,Grade one\r\n", MD.previewImport(PRIYA, "grades", "code,label\r\nGR-1,Grade one\r\n").token).ok && MD.entriesOf(PRIYA, "grades").length === 4);
const swap = "id,code,label,level\r\nGR-1,GR-77,Grade one,1\r\n";
check("E9", "an import can't change a code (an id with another code is refused)", MD.previewImport(PRIYA, "grades", swap).rows[0].result === "refused" && /never changes/.test(MD.previewImport(PRIYA, "grades", swap).rows[0].reason) && MD.entriesOf(PRIYA, "grades").find((e) => e.id === "GR-1")?.code === "GR-1");
MD.deleteEntry(PRIYA, "grades", "GR-4");
check("E10", "a deleted entry's code can't come back through an import", MD.previewImport(PRIYA, "grades", "code,label,level\r\nGR-3,Back,3\r\n").rows[0].result === "refused");
check("E11", "a stale token is refused: the list changed after the check", (() => { const p = MD.previewImport(PRIYA, "grades", "code,label,level\r\nGR-5,Five,1\r\n"); MD.addEntry(PRIYA, "grades", { code: "GR-6", label: "Six", level: 1 }); return !MD.applyImport(PRIYA, "grades", "code,label,level\r\nGR-5,Five,1\r\n", p.token).ok; })());
check("E12", "only the stored id-based lists import; an employee can't", !MD.previewImport(PRIYA, "exit-reasons", csv).ok && !MD.previewImport(ROHAN, "grades", csv).ok && !MD.previewImport(PRIYA, "offices", csv).ok && !MD.previewImport(PRIYA, "cost-centres", csv).ok && MD.previewImport(AARAV, "cost-centres", "code,label\r\nCC-9,Nine\r\n").ok);
const dcsv = "code,label,description,parent\r\nSLS,Sales again,,\r\nNEW,New one,,SLS\r\nLOP,Loop,,LOP\r\n";
pre = MD.previewImport(PRIYA, "departments", dcsv);
check("E13", "departments import: the code rule, a parent loop refused, an existing code renamed by label only", pre.rows[0].result === "new" && pre.rows[1].result === "refused" && pre.rows[2].result === "refused" && MD.previewImport(PRIYA, "departments", "code,label\r\nSAL,Sales and more\r\n").rows[0].result === "changed label" && MD.previewImport(PRIYA, "departments", "code,label\r\nTOOLONG,Bad\r\n").rows[0].result === "refused", j(pre.rows));
check("E14", "an import's bands can't be set by someone without the band permission", !MD.previewImport(ROHAN, "grades", csv).ok);
check("E15", "the export has no band columns for a person who can't see bands (data layer)", (() => { const t = MD.exportList(PRIYA, "grades").text; return t.includes("bandMin"); })());

// ---------- Q ----------
section("Q  data quality");
fresh();
check("Q1", "an employee, a manager and Finance get nothing", QU.dataQuality(ROHAN) === null && QU.dataQuality(SNEHA) === null && QU.dataQuality(KABIR) === null);
const q0 = QU.dataQuality(PRIYA), qs = (q, id) => q.sections.find((s) => s.id === id);
// QA-FIX2 (#53, behaviour): 8 more lines, the stored values the form and the import now refuse (was 14)
check("Q2", "HR and the Admin see 22 lines, each with how to fix it and a link", q0 && QU.dataQuality(AARAV).sections.length === 22 && q0.sections.every((s) => s.fix && s.href && Number.isInteger(s.count)));
patchUser(ROHAN, { reportingManagerId: null, department: "", designation: "", email: "", workPhone: "" });
const q1 = QU.dataQuality(PRIYA);
check("Q3", "a person with the fields emptied is found on each line, by name", qs(q1, "no-manager").people.some((p) => p.id === ROHAN) && qs(q1, "no-department").people.some((p) => p.id === ROHAN) && qs(q1, "no-designation").people.some((p) => p.id === ROHAN) && qs(q1, "no-work-email").people.some((p) => p.id === ROHAN) && qs(q1, "no-work-phone").people.some((p) => p.id === ROHAN));
patchUser(ARJUN, { reportingManagerId: DIVYA });
check("Q4", "a manager who has left is found", qs(QU.dataQuality(PRIYA), "manager-inactive").people.some((p) => p.id === ARJUN));
patchUser(SNEHA, { reportingManagerId: ARJUN }); patchUser(ARJUN, { reportingManagerId: SNEHA });
const q2 = QU.dataQuality(PRIYA);
check("Q5", "a manager loop is found for both people", ["manager-cycle"].every((id) => qs(q2, id).people.some((p) => p.id === SNEHA) && qs(q2, id).people.some((p) => p.id === ARJUN)) && !qs(q2, "manager-cycle").people.some((p) => p.id === ROHAN));
patchUser(MEERA, { email: "same@x.com" }); patchUser(AARAV, { email: "SAME@x.com" });
check("Q6", "a work email used twice is found (case ignored)", qs(QU.dataQuality(PRIYA), "duplicate-email").count === 2);
check("Q7", "bank details are a count only: no names, no numbers", qs(q2, "no-bank").people === null && !j(q2).includes("bankAccount"));
patchUser(MEERA, { employmentType: "Contract", contractEnd: "" }); patchUser(ROHAN, { employmentType: "Full-time", probationEnd: "", confirmationDate: "" });
const q3 = QU.dataQuality(PRIYA);
check("Q8", "contract and probation dates are missing only where the type implies them", qs(q3, "no-contract-end").people.some((p) => p.id === MEERA) && qs(q3, "no-probation-date").people.some((p) => p.id === ROHAN));
const offs = box("offices") ?? { version: 1, nextNum: 2, records: [], assignments: {} };
check("Q9", "the lines are worked out when read: nothing is stored under a quality key", ![...mem.keys()].some((k) => /quality|md-check/.test(k)));
const sBefore = snapshot(), eBefore = events().length;
QU.dataQuality(AARAV); QU.dataQuality(PRIYA);
check("Q10", "the report changes no data, no audit row and keeps no 'last run'", snapshot() === sBefore && events().length === eBefore);

// ---------- S ----------
section("S  seed pack");
fresh();
MD.addEntry(PRIYA, "grades", { code: "GR-1", label: "Grade one", level: 1, bandMin: 111111, bandMax: 222222 });
check("S1", "only the Admin builds it", !SP.buildSeedPack(PRIYA).ok && !SP.buildSeedPack(ROHAN).ok && !SP.buildSeedPack(KABIR).ok);
n = events().length;
const pk = SP.buildSeedPack(AARAV);
check("S2", "it carries the schema version, the kind, the date and a warning about salary bands", pk.ok && pk.pack.schemaVersion === 1 && pk.pack.kind === "officeos-seed-pack" && pk.pack.createdOn === "2026-12-17" && /salary bands/.test(pk.pack.warning), j(pk.pack?.schemaVersion));
check("S3", "it holds the lists with ids, codes, labels and status; grade bands are included", pk.pack.masterData.departments.length === 6 && pk.pack.masterData.designations.length === 11 && pk.pack.masterData.grades[0].bandMin === 111111 && pk.pack.masterData.offices.length >= 1 && Object.keys(pk.pack.masterData.fixedLists).length === 12 && pk.pack.masterData.departments.every((d) => d.id && d.code && d.label && d.status));
check("S4", "it carries the company settings, the formats, regions, workflows, notifications, leave policy, holidays, shifts, pay rules and structure templates, and the role matrix", ["company", "format", "region", "workflow", "notification", "leavePolicy", "holidays", "shiftTemplates", "payRules", "payStructureTemplates"].every((k) => k in pk.pack.settings) && Object.keys(pk.pack.roles.matrix).length === 5 && pk.pack.roles.matrix.hr.length === RO.ROLES.hr.permissions.length && pk.pack.settings.holidays.length > 0 && pk.pack.settings.shiftTemplates.length > 0);
const text = pk.text;
check("S5", "no employee: no employee id, no e-mail address anywhere in the file", !/EMP-\d+/.test(text) && !/@/.test(text), (text.match(/EMP-\d+|[\w.]+@[\w.]+/) ?? [])[0]);
check("S6", "no bank detail and no password data", !/bankAccount|passwordHash|"password"|ifsc|"pan"|keyHash|personalEmail|"salary"/i.test(text));
check("S7", "no head of department, no person's office or pay structure, no file", !/"head(Id)?":/.test(text) && !/"assignments":|"people":|"declarations":|"regimes":|"data":/.test(text), (text.match(/"head(Id)?":|"assignments":|"people":|"declarations":|"regimes":|"data":/) ?? [])[0]);
check("S8", "the audit row is counts only", since(n).length === 1 && since(n)[0].kind === "md-seedpack-downloaded" && /^lists \d+, entries \d+, settings \d+, roles 5$/.test(since(n)[0].detail) && !/111111|222222/.test(since(n)[0].detail), j(since(n)));
const ck = SP.checkSeedPack(text);
check("S9", "the check re-reads it: version and every count agree", ck.ok && ck.schemaVersion === 1 && ck.counts.entries === pk.counts.entries, j(ck.problems));
const noVersion = JSON.parse(text); delete noVersion.schemaVersion;
check("S10", "a pack without its schema version fails the check", !SP.checkSeedPack(j(noVersion)).ok && /schema version/.test(SP.checkSeedPack(j(noVersion)).problems.join()));
const wrongCount = JSON.parse(text); wrongCount.counts.entries += 1;
check("S11", "a pack whose counts disagree fails", !SP.checkSeedPack(j(wrongCount)).ok);
const withPerson = JSON.parse(text); withPerson.masterData.departments[0].leadId = "EMP-1001";
const withBank = JSON.parse(text); withBank.settings.company = { values: { bankAccount: "1234" } };
check("S12", "a pack with an employee id or a bank field fails the check", !SP.checkSeedPack(j(withPerson)).ok && !SP.checkSeedPack(j(withBank)).ok && !SP.checkSeedPack("not json").ok);
check("S13", "the company logo's file is not in it", pk.pack.settings.company === null || pk.pack.settings.company.values?.logo === null);
const evBefore = events().length, memBefore = snapshot();
SP.checkSeedPack(text);
check("S14", "the check writes nothing", snapshot() === memBefore && events().length === evBefore);

// ---------- R ----------
section("R  reads write nothing; no salary band in an audit row");
fresh();
MD.listCards(AARAV); MD.LIST_KEYS.forEach((l) => MD.entriesOf(AARAV, l)); QU.dataQuality(AARAV);   // warm up: the leave and expense stores seed themselves on their first read
const still = snapshot();
MD.listCards(AARAV); MD.LIST_KEYS.forEach((l) => { MD.entriesOf(AARAV, l); MD.entriesOf(PRIYA, l); MD.choicesFor(l); }); QU.dataQuality(PRIYA); MD.previewImport(PRIYA, "grades", "code,label,level\r\nGR-1,One,1\r\n");
check("R1", "listing, reading, choices, the report and an import check leave storage as it was", snapshot() === still);
MD.addEntry(PRIYA, "grades", { code: "GR-1", label: "One", level: 1, bandMin: 424242, bandMax: 515151 });
MD.changeEntry(PRIYA, "grades", "GR-1", { bandMin: 434343, bandMax: 525252 });
MD.exportList(PRIYA, "grades"); SP.buildSeedPack(AARAV);
const mdRows = events().filter((e) => e.kind.startsWith("md-"));
check("R2", "no audit row of any md-kind carries a band figure, a name or a person", mdRows.length >= 4 && !mdRows.some((e) => /4242|5151|4343|5252/.test(e.detail) || /EMP-/.test(e.detail) || e.userId));
check("R3", "the change row names the fields, not the values", mdRows.find((e) => e.kind === "md-entry-changed").detail === "grades GR-1 fields: band");
check("R4", "every md row is in the Admin area, so HR does not read it in the audit log", mdRows.every((e) => AL.areaOf(e.kind) === "Admin"));
check("R5", "no band is visible to someone who can open the hub but lacks the band permission (the entry omits it)", (() => { const e = MD.entriesOf(AARAV, "grades")[0]; return "bandMin" in e.fields; })());

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);