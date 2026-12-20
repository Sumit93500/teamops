// usage: node ft1.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// FT1: connected apps, ticket ids and salary tickets, asset recovery at exit, the notice period, a report for every module (docs/ft1-gaps.md).
//   P  integrations:manage (171 in 66 modules, the Admin only, not overridable); the eight new audit kinds and their areas
//   C  connected apps: who, demo honesty, never a secret (by name or by shape), the state, one audit row each, no value in it
//   T  ticket ids: stored HD-n, shown HD-0042, found with or without zeros; the counter never reuses an id (withdrawn included)
//   S  salary tickets: the sub-reason and the person's OWN payslip, on new Payslip and pay tickets only; the queue's Salary filter
//   X  asset recovery: the rows from the register, who marks (never the leaver), the gate on Complete exit, the waiver, the deduction
//   N  notice: days by grade for new resignations, the countdown, the waiver or buyout by HR (never self), audited
//   R  reports: coverage N of M with N == M, each new report runs, scope and the module's own rules, CSV with one audit row
//   W  reads write nothing; stored records keep their shape
// The clock is 14:00 in India, so the date is the same in India, UTC and Los Angeles.
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
const clock = (date, hm = "14:00") => { const [y, m, d] = date.split("-").map(Number), [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; };
const TODAY = "2026-12-17";
clock(TODAY);

const PM = await import("./js/config/permissions.js");
const RO = await import("./js/config/roles.js");
const S = await import("./js/data/store.js");
const AU = await import("./js/data/audit-trail.js");
const AL = await import("./js/data/audit-log.js");
const IN = await import("./js/data/integrations.js");
const HD = await import("./js/data/helpdesk.js");
const AR = await import("./js/data/asset-register.js");
const EX = await import("./js/data/exits.js");
const XR = await import("./js/data/exit-recovery.js");
const XP = await import("./js/data/exit-recovery-pay.js");
const XN = await import("./js/data/exit-notice.js");
const MD = await import("./js/data/master-data.js");
const RP = await import("./js/data/reports.js");
const RF = await import("./js/data/reports-ft1.js");
const PI = await import("./js/data/pay-items.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${!cond && detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
const box = (k) => JSON.parse(mem.get(`officeos:${k}`) ?? "null");
const snapshot = () => j([...mem.entries()].sort());
const events = () => AU.allEvents();
const kinds = () => events().map((e) => e.kind);
const fresh = () => { mem.clear(); clock(TODAY); S.getAllUsers(); };
const no = (r, part = "") => r && r.ok === false && (!part || String(r.error).includes(part));
const must = (r, what) => { if (!r || r.ok === false) throw new Error(`${what}: ${r?.error}`); return r.record ?? r; };

// ---------- P ----------
section("P  the permission and the audit kinds");
fresh();
check("P1", "173 permissions in 67 modules; integrations:manage is new", PM.ALL_PERMISSIONS.length === 173 /* PL1 (behaviour: policies:read, policies:manage) */ && Object.keys(PM.PERMISSIONS).length === 67 && PM.ALL_PERMISSIONS.includes("integrations:manage"), `${PM.ALL_PERMISSIONS.length} ${Object.keys(PM.PERMISSIONS).length}`);
const holders = S.getAllUsers().filter((u) => u.status !== "inactive" && RO.hasPermission(u, "integrations:manage")).map((u) => u.role);
check("P2", "only the Admin holds it; it is not overridable per person", holders.length > 0 && holders.every((r) => r === "admin") && !RO.OVERRIDABLE.includes("integrations:manage"), j(holders));
check("P3", "the role counts: Admin 168, HR 102, Finance 76, Employee 43, IT 58", j(RO.ROLE_KEYS.map((k) => RO.permissionsOf({ role: k }).length)) === j([168 /* PL1 (behaviour: policies:read, policies:manage) */, 102, 76, 43, 58]), j(RO.ROLE_KEYS.map((k) => RO.permissionsOf({ role: k }).length)));
const NEW_KINDS = ["integration-connected", "integration-changed", "integration-disconnected", "exit-asset-marked", "exit-asset-waived", "exit-notice-waived", "exit-notice-bought-out", "exit-notice-cleared"];
check("P4", "the eight kinds exist with words; connected apps in Admin, exits in People", NEW_KINDS.every((k) => AU.AUDIT_KINDS.includes(k) && AU.AUDIT_LABEL[k]) && NEW_KINDS.slice(0, 3).every((k) => AL.areaOf(k) === "Admin") && NEW_KINDS.slice(3).every((k) => AL.areaOf(k) === "People"), j(NEW_KINDS.map((k) => AL.areaOf(k))));

// ---------- C ----------
section("C  connected apps");
fresh();
check("C1", "nine apps, each with a name, a purpose and fields; none of the fields is a secret", IN.INTEGRATIONS.length === 9 && IN.INTEGRATIONS.every((a) => a.name && a.purpose && a.fields.length && a.fields.every((f) => !IN.looksSecret(f.key, ""))));
check("C2", "only the Admin reads or changes them", Array.isArray(IN.connectedApps(AARAV)) && [PRIYA, KABIR, ROHAN, SNEHA].every((v) => IN.connectedApps(v) === null) && no(IN.connectApp(PRIYA, "slack", { workspace: "Northwind", channel: "#all" }), "Admin"));
check("C3", "before anything: all not connected, last sync never, nothing stored", IN.connectedApps(AARAV).every((a) => a.state === "not-connected" && a.lastSync === null) && box("connected-apps") === null);
const before = events().length;
check("C4", "a key or token typed in a setting is refused, by its name or its shape", no(IN.connectApp(AARAV, "slack", { workspace: "Northwind", channel: "#all", apiKey: "abc" }), "Keys") && no(IN.connectApp(AARAV, "slack", { workspace: "xoxb-1234567890-abcdefghij", channel: "#all" }), "looks like") && no(IN.connectApp(AARAV, "teams", { team: "sk-livekey00000000000000000000", channel: "General" }), "looks like") && no(IN.connectApp(AARAV, "biometric", { vendor: "a8f3K29dLq0Zx7Vb2Nc4Hm6Tp1Ry5Ws", devices: "3" }), "looks like"));
check("C5", "refusals write nothing", box("connected-apps") === null && events().length === before);
const c1 = IN.connectApp(AARAV, "slack", { workspace: "Northwind", channel: "#announcements" });
check("C6", "connect: records the intent and says it is a demo", c1.ok && c1.demo === true && c1.note === IN.DEMO_NOTE && c1.record.state === "connected" && c1.record.byName === "Aarav Mehta" && box("connected-apps").list[0].id === "INT-1");
check("C7", "one audit row, the app's key and a count, never a value", events().length === before + 1 && events()[0].kind === "integration-connected" && events()[0].detail === "slack: demo, fields set: 2" && !j(events()).includes("#announcements"));
check("C8", "a required field left empty reads Needs attention", must(IN.connectApp(AARAV, "teams", { team: "Northwind", channel: "" }), "teams").state === "needs-attention");
check("C9", "a select takes only its own choices; nothing unknown is kept", no(IN.connectApp(AARAV, "bank-file", { bank: "Some Bank" }), "choose") && no(IN.connectApp(AARAV, "esign", { provider: "Leegality", letters: "All letters", password: "x" }), "Keys"));
const ch = IN.updateAppSettings(AARAV, "slack", { workspace: "Northwind", channel: "#general" });
check("C10", "a change names the field, not the value", ch.ok && events()[0].kind === "integration-changed" && events()[0].detail === "slack: fields channel" && no(IN.updateAppSettings(AARAV, "slack", { workspace: "Northwind", channel: "#general" }), "Nothing changed"));
const dc = IN.disconnectApp(AARAV, "slack");
check("C11", "disconnect: Not connected, the record and its history kept, one audit row", dc.ok && dc.record.state === "not-connected" && box("connected-apps").list.find((x) => x.key === "slack").history.length === 3 && events()[0].kind === "integration-disconnected" && no(IN.disconnectApp(AARAV, "slack"), "isn't connected"));
check("C12", "nothing in the store looks like a secret", box("connected-apps").list.every((r) => Object.entries(r.settings).every(([k, v]) => !IN.looksSecret(k, v))));
check("C13", "counts for the dashboard line", j(IN.appCounts(AARAV)) === j({ connected: 0, attention: 1, off: 8 }), j(IN.appCounts(AARAV)));

// ---------- T ----------
section("T  ticket ids");
fresh();
check("T1", "HD-42 shows as HD-0042; HD-12345 as it is; anything else unchanged", HD.ticketLabel("HD-42") === "HD-0042" && HD.ticketLabel("HD-12345") === "HD-12345" && HD.ticketLabel("RS-4") === "RS-4");
check("T2", "an id is read with or without zeros", ["HD-0042", "hd-42", "HD42", "#42", "42", " 0042 "].every((q) => HD.ticketIdFrom(q) === "HD-42") && HD.ticketIdFrom("laptop") === null);
const t1 = must(HD.createTicket(ROHAN, { category: "Benefits", subject: "Health cover", description: "Who is covered?" }, null, TODAY), "t1");
const t2 = must(HD.createTicket(ARJUN, { category: "Other", subject: "Parking", description: "A pass please" }, null, TODAY), "t2");
must(HD.withdrawTicket(ROHAN, t1.id), "withdraw");
const t3 = must(HD.createTicket(ROHAN, { category: "Other", subject: "Desk move", description: "Near a window" }, null, TODAY), "t3");
check("T3", "the counter never reuses an id: withdrawn HD-1 keeps its id, the next is HD-3", t1.id === "HD-1" && t2.id === "HD-2" && t3.id === "HD-3" && box("helpdesk-tickets").list.length === 3 && box("helpdesk-tickets").next === 4);
check("T4", "the stored id stays HD-n", box("helpdesk-tickets").list.every((t) => /^HD-\d+$/.test(t.id)));
const found = (q) => HD.searchTickets(PRIYA, q).queue.map((t) => t.id);
check("T5", "the search finds a ticket by HD-0002, HD-2, #2 or the subject", ["HD-0002", "HD-2", "#2", "hd-0002"].every((q) => found(q).includes("HD-2")) && found("Parking").includes("HD-2") && HD.searchTickets(ARJUN, "HD-0002").own.map((t) => t.id).includes("HD-2"));

// ---------- S ----------
section("S  salary tickets");
const months = HD.ownPayslipMonths(ROHAN, TODAY);
check("S1", "the person's own payslips are the choices", months.length > 0 && months.every((m) => /^\d{4}-\d{2}$/.test(m)), j(months));
check("S2", "the sub-reasons", j(HD.SALARY_REASONS) === j(["Wrong amount", "Missing allowance", "Wrong deduction", "Late payment", "Tax/TDS query", "Arrears", "Other"]));
const sal = HD.createTicket(ROHAN, { category: "Payslip and pay", subject: "Allowance missing", description: "My HRA is missing", salary: { reason: "Missing allowance", month: months[0] } }, null, TODAY);
check("S3", "a new Payslip and pay ticket keeps the sub-reason and the month key", sal.ok && j(box("helpdesk-tickets").list.at(-1).salary) === j({ reason: "Missing allowance", month: months[0] }));
check("S4", "only in that category, only a listed reason, only one's own payslip", no(HD.createTicket(ROHAN, { category: "Other", subject: "Pay query", description: "x pay", salary: { reason: "Arrears" } }, null, TODAY), "Payslip and pay") && no(HD.createTicket(ROHAN, { category: "Payslip and pay", subject: "Pay query", description: "x pay", salary: { reason: "Bonus" } }, null, TODAY), "what is wrong") && no(HD.createTicket(ROHAN, { category: "Payslip and pay", subject: "Pay query", description: "x pay", salary: { month: "2019-01" } }, null, TODAY), "own payslips"));
const plain = must(HD.createTicket(ARJUN, { category: "Payslip and pay", subject: "Question", description: "A question" }, null, TODAY), "plain");
check("S5", "the fields are optional and a ticket without them has no salary key", !("salary" in box("helpdesk-tickets").list.find((t) => t.id === plain.id)));
check("S6", "the queue's Salary filter and sub-reason filter", j(HD.queueTickets(PRIYA, { salary: true }).map((t) => t.id).sort()) === j([sal.id, plain.id].sort()) && j(HD.queueTickets(PRIYA, { salaryReason: "Missing allowance" }).map((t) => t.id)) === j([sal.id]));
check("S7", "HR reads the month on the ticket; the requester too; a colleague never sees the ticket", HD.getTicket(PRIYA, sal.id).salary.month === months[0] && HD.getTicket(ROHAN, sal.id).salary.reason === "Missing allowance" && HD.getTicket(ARJUN, sal.id) === null);
check("S8", "the audit row names the category, never the month or the reason", !j(events().filter((e) => e.kind === "helpdesk-ticket-raised")).includes("Missing allowance"));

// ---------- X ----------
section("X  asset recovery at exit");
fresh();
const pool = AR.listAssets(AARAV).filter((a) => ["in-store", "assigned"].includes(a.status) && a.holderId !== ROHAN && a.category !== "consumable");
const [A1, A2, A3] = pool.slice(0, 3);
for (const a of [A1, A2, A3]) {
  if (a.status === "assigned") must(AR.returnAsset(AARAV, a.id, { date: TODAY, condition: "good" }), `free ${a.tag}`);
  must(AR.issueAsset(AARAV, a.id, { personId: ROHAN, date: TODAY, condition: "good" }), `issue ${a.tag}`);
}
const rs = must(EX.requestExit(ROHAN, { reason: "A new job", lastDay: TODAY, note: "" }, TODAY), "resign");
must(EX.decideExit(rs.id, SNEHA, "approve"), "mgr");
must(EX.decideExit(rs.id, PRIYA, "approve", "", { lastDay: TODAY }), "hr");
const xp = must(EX.startExitPlan(PRIYA, rs.id, "OT-3"), "plan");
const rec = XR.recoveryFor(PRIYA, xp.id);
check("X1", "the rows come live from the register: the leaver's assets, Not returned", rec && rec.rows.length === AR.assetsHeldBy(ROHAN) && [A1, A2, A3].every((a) => rec.rows.some((r) => r.assetId === a.id && r.state === "not-returned")) && rec.pending === rec.rows.length, j(rec?.rows?.map((r) => r.tag)));
check("X2", "the leaver, the manager and a colleague see none of it and mark nothing", XR.recoveryFor(ROHAN, xp.id) === null && XR.recoveryFor(SNEHA, xp.id) === null && XR.recoveryFor(ARJUN, xp.id) === null && no(XR.markAsset(ROHAN, xp.id, A1.id, "lost"), "your own") && no(XR.markAsset(ARJUN, xp.id, A1.id, "lost")));
for (const t of EX.getExitPlan(PRIYA, xp.id).tasks.filter((x) => x.state === "open" && !["asset", "interview", "settlement"].includes(x.kind))) EX.setExitTask(t.ownerRole === "finance" ? KABIR : PRIYA, xp.id, t.id, "done");
must(EX.saveInterview(PRIYA, xp.id, { reason: "A new job", ratings: { role: 4, manager: 4, growth: 3, pay: 3, culture: 4 }, comments: "" }), "iv");
must(EX.saveSettlement(PRIYA, xp.id, { noticeServed: 0, leaveDays: 0, advancesDue: 0, note: "" }), "settle");
const gate = EX.completeExit(PRIYA, xp.id, {}, TODAY);
check("X3", "Complete exit refuses while assets are out", no(gate) && S.getUser(ROHAN).status !== "inactive", gate.error);
check("X4", "HR without assets:issue can't record a return in the register", no(XR.markAsset(PRIYA, xp.id, A1.id, "returned"), "issues assets"));
const seedHeld = rec.rows.filter((r) => ![A1, A2, A3].some((a) => a.id === r.assetId));
for (const r of seedHeld) must(XR.markAsset(AARAV, xp.id, r.assetId, "returned", { date: TODAY }), `return ${r.tag}`);
const ret = XR.markAsset(AARAV, xp.id, A1.id, "returned", { date: TODAY });
check("X5", "a return goes through the register: it reads Returned with the date and who", ret.ok && AR.assetsHeldBy(ROHAN) === 2 && ret.record.rows.find((r) => r.assetId === A1.id).state === "returned" && ret.record.rows.find((r) => r.assetId === A1.id).byName === "Aarav Mehta");
const dmg = XR.markAsset(AARAV, xp.id, A2.id, "damaged", { date: TODAY, amount: 4500, note: "Hinge broken" });
check("X6", "Damaged: returned in the register as poor, with an amount to recover; still pending until waived", dmg.ok && dmg.record.rows.find((r) => r.assetId === A2.id).state === "damaged" && dmg.record.rows.find((r) => r.assetId === A2.id).amount === 4500 && !dmg.record.rows.find((r) => r.assetId === A2.id).settled);
const lost = XR.markAsset(PRIYA, xp.id, A3.id, "lost", { amount: 12000 });
check("X7", "Lost: a mark only, the register keeps it issued; the amount is a note", lost.ok && AR.assetsHeldBy(ROHAN) >= 1 && lost.record.rows.find((r) => r.assetId === A3.id).state === "lost" && lost.record.toRecover === 16500);
check("X8", "nothing is deducted by itself", !snapshot().includes("Asset recovery") && typeof PI.addPayItem === "function");
check("X9", "still refused: two assets settle nothing yet", no(EX.completeExit(PRIYA, xp.id, {}, TODAY)) && XR.recoveryProblem(xp.id).includes("2 assets"), XR.recoveryProblem(xp.id));
check("X10", "a waiver needs exit:manage and a reason of 5 to 300 characters", no(XR.waiveAsset(KABIR, xp.id, A2.id, true, "Covered by insurance"), "Only HR") && no(XR.waiveAsset(PRIYA, xp.id, A2.id, true, "ok"), "Say why") && no(XR.waiveAsset(PRIYA, xp.id, A1.id, true, "It came back fine"), "nothing to waive"));
must(XR.waiveAsset(PRIYA, xp.id, A2.id, true, "Covered by insurance claim 77"), "waive A2");
const lastWaive = events()[0];
check("X11", "the waiver is audited without its words", lastWaive.kind === "exit-asset-waived" && lastWaive.detail.includes("waived, reason recorded") && !j(events()).includes("insurance claim 77"));
const dd = XP.deductRecovery(PRIYA, xp.id, A3.id);
check("X12", "Lost can become a one-time deduction (PY2's item): HR adds it once, never twice", dd.ok && dd.record.rows.find((r) => r.assetId === A3.id).itemId === dd.itemId && no(XP.deductRecovery(PRIYA, xp.id, A3.id), "already"), j(dd.error));
check("X13", "the leaver can't add it for themself", no(XP.deductRecovery(ROHAN, xp.id, A3.id)));
must(XR.waiveAsset(PRIYA, xp.id, A3.id, true, "Recovered through the deduction"), "waive A3");
const x14 = EX.setExitTask(PRIYA, xp.id, EX.getExitPlan(PRIYA, xp.id).tasks.find((t) => t.kind === "asset").id, "done");
check("X14", "the asset task now passes: a waived asset doesn't hold it", x14.ok === true, j([x14.error, AR.assetsHeldBy(ROHAN), XR.waivedHeld(xp.id)]));
check("X15", "taking a waiver back is audited and pends again", XR.waiveAsset(PRIYA, xp.id, A2.id, false).ok && events()[0].detail.includes("waiver taken back") && XR.recoveryProblem(xp.id) !== null);
const gate2 = EX.completeExit(PRIYA, xp.id, {}, TODAY);
check("X15b", "THE GATE: every task done, one damaged asset not waived: Complete exit refuses and names it", no(gate2, "returned or waived") && gate2.error.includes(A2.tag) && gate2.error.includes("Damaged") && S.getUser(ROHAN).status !== "inactive", gate2.error);
must(XR.waiveAsset(PRIYA, xp.id, A2.id, true, "Covered by insurance claim 77"), "waive A2 again");
const done = EX.completeExit(PRIYA, xp.id, {}, TODAY);
check("X16", "every asset returned or waived: the exit completes as before", done.ok && S.getUser(ROHAN).status === "inactive", j(done.error));
check("X17", "a closed plan takes no more marks", no(XR.markAsset(AARAV, xp.id, A3.id, "returned"), "isn't open"));
check("X18", "the existing exit checks stay: the required tasks gate first", (() => { fresh(); const r = must(EX.requestExit(ARJUN, { reason: "Health", lastDay: TODAY }, TODAY), "r"); EX.decideExit(r.id, SNEHA, "approve"); EX.decideExit(r.id, PRIYA, "approve", "", { lastDay: TODAY }); const p = must(EX.startExitPlan(PRIYA, r.id, "OT-3"), "p"); return no(EX.completeExit(PRIYA, p.id, {}, TODAY), "still open"); })());
// the leaver who runs exits (HR): never records or waives their own assets; another HR or the Admin does
const x19 = (() => {
  fresh();
  const a = AR.listAssets(AARAV).find((x) => x.status === "in-store" && x.category !== "consumable");
  must(AR.issueAsset(AARAV, a.id, { personId: PRIYA, date: TODAY, condition: "good" }), "issue to HR");
  const r = must(EX.requestExit(PRIYA, { reason: "Health", lastDay: TODAY }, TODAY), "HR resigns");
  if (EX.getExitRequest(r.id).status === "waiting-manager") must(EX.decideExit(r.id, S.getUser(PRIYA).reportingManagerId, "approve"), "HR's manager");
  must(EX.decideExit(r.id, AARAV, "approve", "", { lastDay: TODAY }), "the Admin approves");
  const p = must(EX.startExitPlan(AARAV, r.id, "OT-3"), "plan");
  return { p, a, own: XR.recoveryFor(PRIYA, p.id), mark: XR.markAsset(PRIYA, p.id, a.id, "lost"), waive: XR.waiveAsset(PRIYA, p.id, a.id, true, "My own laptop, keep it"), admin: XR.recoveryFor(AARAV, p.id) };
})();
check("X19", "HR leaving: they can't see, record or waive their own assets; the Admin can", x19.own === null && no(x19.mark, "your own") && no(x19.waive, "your own") && x19.admin?.rows.some((r) => r.assetId === x19.a.id), j([x19.own, x19.mark, x19.waive]));

// ---------- N ----------
section("N  the notice period");
fresh();
must(MD.addEntry(PRIYA, "grades", { code: "GR-L3", label: "Level 3", level: 3 }), "grade");
const gid = MD.entriesOf(PRIYA, "grades").find((e) => e.code === "GR-L3").id;
must(MD.changeEntry(PRIYA, "designations", "SENIOR-SOFTWARE-ENGINEER", { gradeId: gid }), "dg");
check("N1", "no days for the grade: the employment type's 30", XN.gradeNoticeFor(ROHAN) === null && EX.noticeDaysFor(ROHAN) === 30);
check("N2", "HR sets 60 days for the grade; an employee or Finance can't; 0 to 180", no(XN.setGradeNotice(ROHAN, gid, 60)) && no(XN.setGradeNotice(KABIR, gid, 60)) && no(XN.setGradeNotice(PRIYA, gid, 181), "180") && XN.setGradeNotice(PRIYA, gid, 60).ok);
check("N3", "the grade's days win for the person; others keep their type's", XN.gradeNoticeFor(ROHAN).days === 60 && EX.noticeDaysFor(ROHAN) === 60 && EX.noticeDaysFor(ARJUN) === 30 && XN.gradeNoticeList(PRIYA).find((g) => g.gradeId === gid).days === 60 && XN.gradeNoticeList(ROHAN) === null);
check("N4", "the change is audited (the code and days)", events()[0].kind === "exit-settings-changed" && events()[0].detail.includes("GR-L3"));
const r2 = must(EX.requestExit(ROHAN, { reason: "A new job", lastDay: "2027-01-06", note: "" }, TODAY), "resign");
check("N5", "a new resignation stores the grade's 60 days", EX.getExitRequest(r2.id).noticeDays === 60);
const n = XN.noticeFor(r2.id, TODAY);
check("N6", "the countdown and the shortfall: 20 days left, 20 served, 40 short", n.daysLeft === 20 && n.served === 20 && n.short === 40 && n.words === "20 days to the last working day", j(n));
check("N7", "the countdown moves with the day", XN.noticeFor(r2.id, "2027-01-05").words === "1 day to the last working day" && XN.noticeFor(r2.id, "2027-01-06").words === "The last working day is today");
check("N8", "only HR waives; never the leaver, the manager or Finance; a reason is needed", no(XN.recordNoticeAction(ROHAN, r2.id, "waiver", { reason: "Please let me go" }), "Only HR") && no(XN.recordNoticeAction(SNEHA, r2.id, "waiver", { reason: "Good worker" })) && no(XN.recordNoticeAction(KABIR, r2.id, "buyout", { reason: "Paying" })) && no(XN.recordNoticeAction(PRIYA, r2.id, "waiver", { reason: "ok" }), "Say why") && no(XN.recordNoticeAction(PRIYA, r2.id, "waiver", { days: 41, reason: "Joining date fixed" }), "1 to 40"));
const w = XN.recordNoticeAction(PRIYA, r2.id, "waiver", { days: 40, reason: "New employer's joining date is fixed" });
check("N9", "HR waives 40 days with a reason; audited without the words; one at a time", w.ok && w.record.action.label === "Waived" && w.record.action.days === 40 && events()[0].kind === "exit-notice-waived" && !j(events()).includes("joining date is fixed") && no(XN.recordNoticeAction(PRIYA, r2.id, "buyout", { reason: "Changed our minds" }), "already"));
check("N10", "taking it back is audited; a buyout can follow", XN.cancelNoticeAction(PRIYA, r2.id).ok && events()[0].kind === "exit-notice-cleared" && XN.recordNoticeAction(PRIYA, r2.id, "buyout", { reason: "They pay the shortfall" }).ok && events()[0].kind === "exit-notice-bought-out");
const rp = must(EX.requestExit(PRIYA, { reason: "Health", lastDay: "2027-01-06", note: "" }, TODAY), "hr resigns");
check("N11", "HR never decides their own notice", no(XN.recordNoticeAction(PRIYA, rp.id, "waiver", { reason: "My own case here" }), "your own"));
check("N12", "an older resignation keeps the days it stored", (() => { const b = box("exit-requests"); b.list.find((r) => r.id === rp.id).noticeDays = 30; mem.set("officeos:exit-requests", j(b)); XN.setGradeNotice(PRIYA, gid, 90); return EX.getExitRequest(rp.id).noticeDays === 30 && EX.getExitRequest(r2.id).noticeDays === 60; })());
check("N13", "an empty value goes back to the type's days", XN.setGradeNotice(PRIYA, gid, "").ok && EX.noticeDaysFor(ROHAN) === 30);

// ---------- R ----------
section("R  reports");
fresh();
const modules = Object.keys(PM.PERMISSIONS), cov = RF.REPORT_COVERAGE, ids = new Set(RP.reportDefinitions().map((d) => d.id));
const missing = modules.filter((m) => !cov[m]);
check("R1", "every module is in the coverage table, and nothing else", missing.length === 0 && Object.keys(cov).every((m) => modules.includes(m)), j(missing));
const withReports = modules.filter((m) => cov[m]?.reports), wanted = modules.filter((m) => !cov[m]?.none), N = withReports.filter((m) => cov[m].reports.every((id) => ids.has(id))).length;
console.log(`   modules with at least one report ${N} of ${wanted.length}; exceptions ${modules.length - wanted.length}: ${modules.filter((m) => cov[m]?.none).join(", ")}`);
check("R2", `modules with at least one report N of M with N == M (${N} of ${wanted.length})`, N === wanted.length && withReports.length === wanted.length, j(withReports.filter((m) => !cov[m].reports.every((id) => ids.has(id)))));
check("R3", "every exception says why", modules.filter((m) => cov[m]?.none).every((m) => String(cov[m].none).length > 15));
const NEW = ["exit-pipeline", "asset-recovery", "onboarding-documents", "exit-documents", "tickets-age-sla", "salary-tickets", "connected-apps", "masters-usage"];
check("R4", "the eight asked-for reports are in the catalog", NEW.every((id) => ids.has(id)));
check("R5", "the groups: the five, then Assets and IT, Admin", j(RP.REPORT_GROUPS) === j(["People", "Attendance", "Leave", "Money", "Documents", "Assets and IT", "Admin"]) && RF.FT1_DEFS.every((d) => RP.REPORT_GROUPS.includes(d.group)));
const all = RF.FT1_DEFS.map((d) => d.id), runAs = (v, id, f = {}) => RP.runReport(v, id, f);
const bad = all.filter((id) => !runAs(AARAV, id).ok);
check("R6", "the Admin runs every new report", bad.length === 0, j(bad.map((id) => [id, runAs(AARAV, id).error])));
const errs = all.map((id) => { try { const r = runAs(AARAV, id); return r.ok && Array.isArray(r.rows) ? null : r.ok ? id : null; } catch (e) { return `${id}: ${e.message}`; } }).filter(Boolean);
check("R7", "no report throws; each gives rows", errs.length === 0, j(errs));
check("R8", "an employee runs none of them and sees none listed", all.every((id) => !runAs(ROHAN, id).ok) && RP.reportsFor(ROHAN).every((r) => !all.includes(r.id)));
check("R9", "HR runs the exit, onboarding, helpdesk and masters ones; not connected apps", ["exit-pipeline", "asset-recovery", "onboarding-documents", "exit-documents", "tickets-age-sla", "salary-tickets", "masters-usage"].every((id) => runAs(PRIYA, id).ok) && !runAs(PRIYA, "connected-apps").ok);
check("R10", "connected apps: the nine apps, never a setting value", (() => { IN.connectApp(AARAV, "slack", { workspace: "Northwind", channel: "#hush" }); const r = runAs(AARAV, "connected-apps"); return r.rows.length === 9 && !j(r.rows).includes("#hush") && r.rows.find((x) => x.app === "Slack").state === "Connected" && r.rows.every((x) => x.lastSync === "Never (demo)"); })());
// the helpdesk keeps its own rules: grievances only for helpdesk:grievances, an anonymous requester never named
HD.createTicket(ROHAN, { category: "Grievance", subject: "A complaint", description: "About my lead", anonymous: true }, null, TODAY);
HD.createTicket(ARJUN, { category: "Payslip and pay", subject: "Late", description: "Salary late", salary: { reason: "Late payment" }, anonymous: true }, null, TODAY);
const gRow = (v) => runAs(v, "tickets-age-sla").rows.find((r) => r.category === "Grievance");
check("R11", "Grievances counted for HR (helpdesk:grievances), not for the Admin", gRow(PRIYA)?.open === 1 && gRow(AARAV) === undefined, j([gRow(PRIYA), gRow(AARAV)]));
const salRows = runAs(PRIYA, "salary-tickets").rows;
check("R12", "salary tickets by sub-reason, counts only, no name", salRows.find((r) => r.reason === "Late payment")?.tickets === 1 && !j(salRows).includes("Arjun") && !j(runAs(PRIYA, "tickets-age-sla").rows).includes("Rohan"));
const xs = (() => { const r = must(EX.requestExit(ROHAN, { reason: "Health", lastDay: "2027-01-06" }, TODAY), "x"); return r; })();
check("R13", "the exit pipeline: stage, last day, days left; the leaver never sees their own row", (() => { const r = runAs(PRIYA, "exit-pipeline").rows.find((x) => x.person === "Rohan Gupta"); return r && r.stage === "Waiting for manager" && r.lastDay === "2027-01-06" && r.daysLeft === 20; })() && !runAs(ROHAN, "exit-pipeline").ok);
check("R14", "the masters report: entries, in use and not used for every card", (() => { const r = runAs(PRIYA, "masters-usage").rows; return r.length === MD.LIST_KEYS.length && r.every((x) => x.unused === x.entries - x.inUse); })());
const auditBefore = events().length;
const csv = RP.reportCsv(PRIYA, "exit-pipeline", {});
check("R15", "a CSV export writes ONE audit row: the report id and the row count, never data", csv.ok && events().length === auditBefore + 1 && events()[0].kind === "report-exported" && events()[0].detail === `report exit-pipeline: ${csv.count} rows` && !events()[0].detail.includes("Rohan"));
check("R16", "saved views work for a new report", RP.saveFilters(PRIYA, "exit-pipeline", { stage: "all" }).ok && RP.savedFilters(PRIYA, "exit-pipeline").stage === "all");
check("R17", "the masters hub cards each have a one-line description", MD.listCards(PRIYA).every((c) => typeof c.about === "string" && c.about.length > 10 && c.about.length <= 80 && typeof c.count === "number"));
void xs;

// ---------- W ----------
section("W  reads write nothing");
for (const id of RP.reportDefinitions().map((d) => d.id)) RP.runReport(AARAV, id, {});   // the stores' own first-read seeds (attendance, salaries) happen once
HD.ownPayslipMonths(ROHAN, TODAY);
const snap = snapshot();
IN.connectedApps(AARAV); IN.appCounts(AARAV); HD.searchTickets(PRIYA, "HD-0001"); HD.queueTickets(PRIYA, { salary: true }); HD.ownPayslipMonths(ROHAN, TODAY);
XN.gradeNoticeList(PRIYA); XN.noticeFor("RS-1", TODAY); XR.recoveryRowsAll(); AR.recoveryRowsOf(ROHAN, TODAY); MD.listCards(PRIYA);
for (const id of RF.FT1_DEFS.map((d) => d.id)) RP.runReport(AARAV, id, {});
const after = new Map([...mem.entries()]), was = new Map(JSON.parse(snap));
check("W1", "nothing stored changed", snapshot() === snap, j([...after.keys()].filter((k) => after.get(k) !== was.get(k))));
check("W2", "the seed people are untouched (no user record rewritten by the new modules)", box("users") === null || box("users").records.length === S.getAllUsers().length);

console.log(`\n${passed} passed, ${failed} failed`);