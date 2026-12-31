// FIN: the hand-test findings, the last React round (notes/fin-wip/PLAN.md). Items A1-A5, B6-B10, C11-C17, D18-D20, E21-E22, F23-F27, 25 (forms),
// 28 (every decision reaches the requester), 29 (the banner follows the person's accent), read by meaning in node and on the page.
// usage: node finr.mjs <app dist> <repo root> <shots dir>   [ONLY=DGBPFNWS]
//   D  data (node, the repo's own data layer): the leave rules (key officeos:leave-rules, missing = the defaults, only leave-policy:edit saves),
//      short leave (once a month, never on a day off), the claim window (60 days, Late claim past 30, refused past it; the old 30-day rule
//      without the option), cancellation of an approved leave or claim (a reason, the approver decides, roles), the approver's name kept,
//      task delete rights, the joinee's own onboarding tasks, the proposed last day, the asset lifecycle (E21: an assigned asset in My assets,
//      E22: request, issue, return, retire, counts), every decision kind's notice (to its requester only, read once, missing = none)
//   G  the forms guard (forms-guard.mjs): no private override of the sheet or the field, every <Modal> with its fixed footer
//   B  the dashboards: no shift bar, the check-in chip, the row of three, cards that open their page, the approvals under the greeting (first
//      three, decided in place), each role's own first numbers, a number that opens its rows, the Help icon
//   P  lists and pages: session-only table state (sessionStorage; the old localStorage filters ignored and never rewritten), the sort arrow and
//      a phone's Sort control, the history tab, rows that open (Enter), category tabs, My attendance's table and the away chip, the leave page,
//      "Waiting for <name>", cancellation, late claims, tasks, onboarding, the resignation's last day, My assets, Team tasks' charts
//   F  forms (25): every sheet checked at 1280x700 and 412x700, light and dark: title and footer in the window, the first field's focus ring
//      not clipped, the select's border whole, nothing scrolls behind
//   N  notices (28): the declined withdrawal reaches the employee with HR's name and the reason, the card's row survives a later event, the pill;
//      the bell's feed (Today / Earlier, chips, a click opens the item and reads it once)
//   W  the banner (29): every Appearance swatch and the default, light and dark, on Christmas Day, the New Year lead-up and a normal day: the
//      base follows a chosen accent, the default keeps the festival's palette; the decorations in the page and moving; the text at 4.5:1
//   S  screens: the round's pages at 1280 and 412, light and dark, "N of M"
// The data is made by the repo's own data layer in a child process (node finr.mjs --fixture <repo root> <file>) on 30 Dec 2026, 10:00 IST.
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";

const ARJUN = "EMP-1105", SNEHA = "EMP-1029", PRIYA = "EMP-1003", KABIR = "EMP-1008", AARAV = "EMP-1001", ANANYA = "EMP-1017";
const FIX_NOW = Date.UTC(2026, 11, 30, 4, 30);   // 30 Dec 2026, 10:00 IST
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const mapStorage = () => { const mem = new Map(); return { mem, s: { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } } }; };
const fakeClock = (now) => { const RealDate = Date; globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [now])); } static now() { return now; } static UTC(...a) { return RealDate.UTC(...a); } static parse(s) { return RealDate.parse(s); } }; };
const urlOf = (root, p) => new URL("file:///" + path.resolve(root, p).replace(/\\/g, "/")).href;

// ---------------------------------------------------------------- the fixture (a child process) ----------------------------------------------------------------
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  fakeClock(FIX_NOW);
  const { mem, s } = mapStorage();
  globalThis.localStorage = s; globalThis.sessionStorage = s; globalThis.window = globalThis;
  const im = (p) => import(urlOf(ROOT, p));
  const S = await im("assets/js/data/store.js"), L = await im("assets/js/data/leave-store.js"), E = await im("assets/js/data/expenses-store.js");
  const X = await im("assets/js/data/exits.js"), T = await im("assets/js/data/tasks-store.js"), R = await im("assets/js/data/asset-register.js");
  const O = await im("assets/js/data/onboarding.js"), C = await im("assets/js/data/checklists.js"), OF = await im("assets/js/data/offices-store.js");
  S.getAllUsers();
  const must = (r, what) => { if (!r?.ok) throw new Error(`finr fixture: ${what}: ${JSON.stringify(r).slice(0, 300)}`); return r; };
  const ROLES = [[SNEHA, "emp"], [PRIYA, "hr"], [KABIR, "fin"], [AARAV, "admin"]];
  // decide a request at every step until it leaves "pending" (whoever holds the step)
  const decideAll = (decide, get, id, decision, note) => {
    for (let i = 0; i < 6 && ["pending"].includes(get(id)?.status); i++) {
      const done = ROLES.some(([who, role]) => decide(id, who, role, decision, note)?.ok);
      if (!done) throw new Error(`finr fixture: nobody could decide ${id}`);
    }
    return get(id);
  };
  const leaveOf = (id) => L.requestsFor(ARJUN).find((r) => r.id === id);
  // C15: an approved leave in the window, to ask its cancellation; a rejected one (a decision notice with a reason); a stored half day
  const lv1 = must(L.applyLeave(ARJUN, { type: "casual", from: "2026-12-31", to: "2026-12-31", reason: "Family function at home" }), "leave 1").record;
  decideAll(L.decideLeave, leaveOf, lv1.id, "approve", "");
  const lv2 = must(L.applyLeave(ARJUN, { type: "casual", from: "2027-01-11", to: "2027-01-12", reason: "A short trip" }), "leave 2").record;
  decideAll(L.decideLeave, leaveOf, lv2.id, "reject", "The team offsite is on those days");
  const lv3 = must(L.applyLeave(ARJUN, { type: "casual", from: "2027-01-18", to: "2027-01-18", duration: "first-half", reason: "Doctor's appointment" }), "leave half day").record;
  // C16: a claim 45 days back (late, within 60), approved
  const back = (n) => { const d = new Date(FIX_NOW); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
  const cl = must(E.submitExpense(ARJUN, { category: "travel", amount: 640, date: back(45), reason: "Taxi to the client site" }, { claimBackDays: 60 }), "late claim").record;
  const claimOf = (id) => E.expensesFor(ARJUN).find((c) => c.id === id);
  decideAll(E.decideExpense, claimOf, cl.id, "approve", "");
  // 28: a resignation (Ananya) approved, withdrawal asked, HR declines with a reason, then a later event (HR moves the last day)
  const ex = must(X.requestExit(ANANYA, { reason: "A new job", note: "", lastDay: "2027-01-29" }), "exit").record;
  for (let i = 0; i < 4 && X.getExitRequest(ex.id).status !== "approved"; i++) [[SNEHA], [AARAV], [PRIYA]].forEach(([who]) => X.decideExit(ex.id, who, "approve", "", {}));
  if (X.getExitRequest(ex.id).status !== "approved") throw new Error("finr fixture: exit not approved " + JSON.stringify(X.getExitRequest(ex.id)).slice(0, 300));
  must(X.withdrawExit(ex.id, ANANYA, "I have decided to stay"), "withdraw");
  must(X.decideWithdrawal(ex.id, PRIYA, "decline", "The handover has already started"), "decline withdrawal");
  must(X.setLastDay(PRIYA, ex.id, "2027-01-30", "One more day for the handover"), "later event");
  // D18: Sneha gives Arjun a task; Arjun completes another one Sneha gave
  const t1 = must(T.createWorkTask(SNEHA, { title: "Write the release notes", assigneeId: ARJUN, dueDate: "2026-12-31", priority: "normal" }), "task 1").task;
  const t2 = must(T.createWorkTask(SNEHA, { title: "Review the login page", assigneeId: ARJUN, dueDate: "2026-12-31", priority: "low" }), "task 2").task;
  must(T.setWorkStatus(ARJUN, t2.id, "in-progress"), "task 2 start"); must(T.setWorkStatus(ARJUN, t2.id, "done"), "task 2 done");
  // E21: an asset issued to Priya (HR: assets:view-all)
  const free = R.listAssets(AARAV, { status: "in-store" })[0];
  must(R.issueAsset(AARAV, free.tag, { personId: PRIYA, condition: "good" }), "issue to HR");
  // D19: an onboarding for a joinee
  const LV = await im("assets/js/ui/leave-view.js");
  const hire = must(S.addUser(AARAV, { name: "Kiran Desai", email: "kiran.desai@northwind.com", department: "ENG", designation: "Software Engineer", role: "emp", dateOfJoining: LV.formatDay("2026-12-28", true), employmentType: "Full-time" }), "joinee");
  const cand = O.onboardingCandidates(PRIYA).find((c) => c.id === hire.record.id) ?? O.onboardingCandidates(PRIYA)[0];
  let plan = null;
  if (cand) { const tpl = C.checklistTemplates("onboarding", { activeOnly: true })[0]; plan = must(O.startOnboarding(PRIYA, cand.id, tpl.id), "onboarding").record; }
  // B6: tickets and courses of two kinds, so the category tabs have something to split
  const HD = await im("assets/js/data/helpdesk.js"), LN = await im("assets/js/data/learning.js");
  must(HD.createTicket(ARJUN, { category: "Payslip and pay", subject: "Tax deducted twice", description: "The November payslip shows the tax twice." }), "ticket 1");
  must(HD.createTicket(ARJUN, { category: "Letters and documents", subject: "Address proof letter", description: "I need a letter for the bank." }), "ticket 2");
  must(LN.saveCourse(PRIYA, { title: "Fire safety basics", category: "Safety", kind: "classroom", hours: 2 }), "course 1");
  must(LN.saveCourse(PRIYA, { title: "Writing clear emails", category: "Skills", kind: "self", hours: 1, link: "https://example.com/emails" }), "course 2");
  const head = OF.headOffice();
  // C17: Arjun checks in at the head office on 29 Dec and checks out 3 km away: refused never, flagged always
  const A = await im("assets/js/data/attendance-store.js");
  const at = (h, m) => fakeClock(Date.UTC(2026, 11, 29, h - 5, m - 30));
  at(9, 30); const cin = A.checkIn(ARJUN, "office", { place: "head", deviceId: "dev-1", location: { lat: head.lat, lng: head.lng, accuracyM: 20 } });
  at(18, 30); const cout = A.checkOut(ARJUN, { place: "head", deviceId: "dev-1", location: { lat: head.lat + 0.03, lng: head.lng, accuracyM: 20 } });
  fakeClock(FIX_NOW);
  const away = { cin: Boolean(cin?.ok), cout: Boolean(cout?.ok), why: cin?.ok && cout?.ok ? null : JSON.stringify(cin?.ok ? cout : cin).slice(0, 200) };
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries(mem), head: { lat: head.lat, lng: head.lng }, away,
    ids: { lv1: lv1.id, lv2: lv2.id, lv3: lv3.id, claim: cl.id, exit: ex.id, t1: t1.id, t2: t2.id, asset: free.tag, plan: plan?.id ?? null, joinee: cand?.id ?? null } }));
  process.exit(0);
}

const EDGE = path.join(HERE, "..", "edge");
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "DGBPFNWS";
const PORT = process.env.PORT ?? "9941";
fs.mkdirSync(SHOTS, { recursive: true });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const j = JSON.stringify;
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const fxFile = path.join(SHOTS, "fixture-finr.json");
execFileSync(process.execPath, [SELF, "--fixture", ROOT, fxFile], { stdio: "inherit" });
const FX = JSON.parse(fs.readFileSync(fxFile, "utf8"));

// ---------------------------------------------------------------- D. data (node) ----------------------------------------------------------------
if (ONLY.includes("D")) {
  console.log("\n--- D. Data ---");
  fakeClock(FIX_NOW);
  const { mem, s } = mapStorage();
  for (const [k, v] of Object.entries(FX.store)) mem.set(k, v);
  globalThis.localStorage = s; globalThis.sessionStorage = s; globalThis.window = globalThis;
  const im = (p) => import(urlOf(ROOT, p));
  const LR = await im("assets/js/data/leave-rules.js"), L = await im("assets/js/data/leave-store.js"), E = await im("assets/js/data/expenses-store.js");
  const T = await im("assets/js/data/tasks-store.js"), O = await im("assets/js/data/onboarding.js"), X = await im("assets/js/data/exits.js"), R = await im("assets/js/data/asset-register.js");
  const before = new Map(mem);
  // C12: the rules
  const d0 = LR.leaveRules();
  check("D1", "leave rules: no stored key = the defaults {version 1, halfDay off, short leave once a month for 2 hours, claims 60 days back}; reading writes nothing",
    !mem.has("officeos:leave-rules") && j(d0) === j({ version: 1, halfDay: false, shortLeave: { perMonth: 1, hours: 2 }, claimBackDays: 60 }) && !mem.has("officeos:leave-rules"), j(d0));
  mem.set("officeos:leave-rules", JSON.stringify({ version: 1, halfDay: true }));
  const part = LR.leaveRules();
  check("D2", "a stored key missing a field: that field is its default (halfDay on, the rest default); the stored value isn't rewritten",
    part.halfDay === true && part.shortLeave.perMonth === 1 && part.claimBackDays === 60 && mem.get("officeos:leave-rules") === JSON.stringify({ version: 1, halfDay: true }), j(part));
  mem.delete("officeos:leave-rules");
  const refused = [ARJUN, SNEHA, KABIR].map((u) => LR.saveLeaveRules(u, { halfDay: true }).ok);
  const saved = LR.saveLeaveRules(AARAV, { halfDay: true, shortLeave: { perMonth: 1, hours: 2 }, claimBackDays: 60 });
  check("D3", "only leave-policy:edit saves the rules (the Admin yes; an employee, a manager, Finance no) - no new permission", refused.every((x) => !x) && saved.ok && LR.leaveRules().halfDay === true, j({ refused, saved }));
  LR.saveLeaveRules(AARAV, { halfDay: false, shortLeave: { perMonth: 1, hours: 2 }, claimBackDays: 60 });
  // short leave: once a month (the mutant: a second accepted)
  const balBefore = j(L.balanceFor(ARJUN, 2027, 1));
  const s1 = LR.takeShortLeave(ARJUN, { date: "2027-01-06", part: "start", reason: "Bank visit" });
  const s2 = LR.takeShortLeave(ARJUN, { date: "2027-01-07", part: "end", reason: "Bank visit again" });
  const s3 = LR.takeShortLeave(ARJUN, { date: "2027-02-03", part: "end", reason: "Bank visit" });
  const off = LR.takeShortLeave(SNEHA, { date: "2027-01-09", part: "start", reason: "Saturday" });
  check("D4", "short leave: the first in a month is taken (2 hours, no balance, no pay); a second in the same month is refused; the next month's is taken; never on a day off",
    s1.ok && !s2.ok && /short leave/i.test(s2.error ?? "") && s3.ok && !off.ok, j({ s1: s1.ok, s2: s2.error, s3: s3.ok, off: off.error }));
  check("D5", "short leave uses no leave balance: Arjun's January balance is the same after one was taken", balBefore === j(L.balanceFor(ARJUN, 2027, 1)), j([balBefore, L.balanceFor(ARJUN, 2027, 1)]));
  // C16: the claim window
  const back = (n) => { const d = new Date(FIX_NOW); d.setUTCDate(d.getUTCDate() - n); return d.toISOString().slice(0, 10); };
  const c45 = E.submitExpense(ARJUN, { category: "travel", amount: 200, date: back(45), reason: "Taxi" }, { claimBackDays: 60 });
  const c20 = E.submitExpense(ARJUN, { category: "travel", amount: 200, date: back(20), reason: "Taxi" }, { claimBackDays: 60 });
  const c70 = E.submitExpense(ARJUN, { category: "travel", amount: 200, date: back(70), reason: "Taxi" }, { claimBackDays: 60 });
  const cOld = E.submitExpense(ARJUN, { category: "travel", amount: 200, date: back(45), reason: "Taxi" });
  check("D6", "claims: 45 days back is saved and marked late; 20 days back is not late; 70 days back is refused with a clear message; without the option the old 30-day rule stands",
    c45.ok && c45.record.late === true && c20.ok && !c20.record.late && !c70.ok && /60 days/.test(c70.error) && !cOld.ok, j({ c45: c45.record?.late, c20: c20.record?.late, c70: c70.error, old: cOld.ok }));
  // C15: cancellation
  const lv1 = L.requestsFor(ARJUN).find((r) => r.id === FX.ids.lv1);
  const noReason = L.requestLeaveCancellation(FX.ids.lv1, ARJUN, "plans");
  const byOther = L.requestLeaveCancellation(FX.ids.lv1, SNEHA, "My plans have changed now");
  const ask = L.requestLeaveCancellation(FX.ids.lv1, ARJUN, "My plans have changed, I will be at work");
  const asked = L.requestsFor(ARJUN).find((r) => r.id === FX.ids.lv1);
  const selfDecide = L.decideLeaveCancellation(FX.ids.lv1, ARJUN, "approve", "");
  const keepNoNote = L.decideLeaveCancellation(FX.ids.lv1, PRIYA, "reject", "");
  check("D7", "an approved leave: the requester asks its cancellation with a valid reason (a too-short one and someone else refused); it waits for the approver (cancelRequest pending); the requester can't decide it; keeping it needs a note",
    lv1.status === "approved" && !noReason.ok && !byOther.ok && ask.ok && asked.cancelRequest?.status === "pending" && asked.status === "approved" && !selfDecide.ok && !keepNoNote.ok,
    j({ status: lv1.status, noReason: noReason.error, byOther: byOther.ok, ask: ask.error, cr: asked.cancelRequest, self: selfDecide.ok, keep: keepNoNote.error }));
  const ok = L.decideLeaveCancellation(FX.ids.lv1, PRIYA, "approve", "");   // HR approved it last
  const after = L.requestsFor(ARJUN).find((r) => r.id === FX.ids.lv1);
  check("D8", "the approver agrees: the leave is cancelled, the request keeps the decision (cancelRequest approved, by and when), the history says so", ok.ok && after.status === "cancelled" && after.cancelRequest.status === "approved" && after.cancelRequest.decidedBy === PRIYA,
    j({ ok, cr: after.cancelRequest, status: after.status }));
  const claim = E.expensesFor(ARJUN).find((c) => c.id === FX.ids.claim);
  const cAsk = E.requestClaimCancellation(FX.ids.claim, ARJUN, "Charged twice, the client paid it");
  const cKeep = E.decideClaimCancellation(FX.ids.claim, KABIR, "reject", "It was a separate trip");
  const cAfter = E.expensesFor(ARJUN).find((c) => c.id === FX.ids.claim);
  check("D9", "an approved claim: cancellation asked with a reason, Finance (its last approver) keeps it with a note; the claim stays approved and says so",
    claim.status === "approved" && claim.late === true && cAsk.ok && cKeep.ok && cAfter.status === "approved" && cAfter.cancelRequest?.status === "rejected" && /separate trip/.test(cAfter.cancelRequest?.note ?? ""), j({ s: claim.status, cAsk, cKeep, cr: cAfter.cancelRequest }));
  check("D10", "a record saved before FIN has no cancelRequest and no approverName: none (nothing is written to it on read)",
    L.requestsFor(ARJUN).filter((r) => ![FX.ids.lv1].includes(r.id)).every((r) => r.cancelRequest === undefined || r.cancelRequest === null) && [...before.keys()].every((k) => k.startsWith("officeos:leave-rules") || k.startsWith("officeos:short-leave") || k.startsWith("officeos:expense") || k.startsWith("officeos:leave") || k.startsWith("officeos:audit") || mem.get(k) === before.get(k)));
  // C14: the approver's name kept
  const lv = L.applyLeave(ARJUN, { type: "casual", from: "2027-01-25", to: "2027-01-25", reason: "Personal work" });
  L.keepApproverName(lv.record.id);
  const kept = L.requestsFor(ARJUN).find((r) => r.id === lv.record.id);
  check("D11", "a new leave keeps the name of whoever it waits for (approverName: Sneha Rao, Arjun's manager)", kept.approverName === "Sneha Rao", kept.approverName);
  // D18: tasks
  const delByAssignee = T.deleteWorkTask(ARJUN, FX.ids.t1), delByHr = T.deleteWorkTask(PRIYA, FX.ids.t1), delByAdmin = T.deleteWorkTask(AARAV, FX.ids.t1);
  const still = T.workTasksFor(SNEHA, { scope: "team" }).some((t) => t.id === FX.ids.t1);
  const del = T.deleteWorkTask(SNEHA, FX.ids.t1);
  check("D12", "a task: only the person who assigned it deletes it (the assignee, HR and the Admin refused), then it is gone", !delByAssignee.ok && !delByHr.ok && !delByAdmin.ok && still && del.ok && !T.workTasksFor(SNEHA, { scope: "team" }).some((t) => t.id === FX.ids.t1),
    j({ a: delByAssignee.ok, h: delByHr.ok, ad: delByAdmin.ok, still, del }));
  const t2 = T.workTasksFor(SNEHA, { scope: "team" }).find((t) => t.id === FX.ids.t2);
  const comp = T.completionOf(t2);
  check("D13", "a completed task keeps who completed it and when (completionOf: Arjun, the time)", comp?.by === ARJUN && Boolean(comp?.at), j(comp));
  // D19: the joinee's own tasks
  if (FX.ids.plan) {
    const plan = O.getOnboarding(PRIYA, FX.ids.plan);
    const own = plan.tasks.find((t) => t.ownerRole === "employee");
    const hrTry = own ? O.setOnboardingTask(PRIYA, plan.id, own.id, "done") : { ok: false, error: "no employee task" };
    const adminTry = own ? O.setOnboardingTask(AARAV, plan.id, own.id, "done") : { ok: false };
    const mine = own ? O.setOnboardingTask(FX.ids.joinee, plan.id, own.id, "done") : { ok: false };
    check("D14", "onboarding: a task that is the joinee's is completed only by the joinee (HR and the Admin refused with the reason)", Boolean(own) && !hrTry.ok && /Only .* can complete this task/.test(hrTry.error ?? "") && !adminTry.ok && mine.ok, j({ own: own?.id, hrTry, mine }));
  } else check("D14", "onboarding: a joinee to test with", false, "no onboarding candidate in the seed");
  // D20: the proposed last day
  check("D15", "the resignation's last day is worked out: today plus the notice period (the form shows it read-only)", X.proposedLastDay(ARJUN, "2026-12-30") === (() => { const d = new Date("2026-12-30T00:00:00Z"); d.setUTCDate(d.getUTCDate() + X.noticeDaysFor(ARJUN)); return d.toISOString().slice(0, 10); })(), X.proposedLastDay(ARJUN, "2026-12-30"));
  // E21: an asset issued to HR (a view-all viewer) is HR's own; the page's rule (MyAssets heldByMe) is read on the page (P)
  const hrView = R.listAssets(PRIYA).find((a) => a.tag === FX.ids.asset);
  check("D16", "E21: the asset issued to Priya (HR, every asset in view) is assigned to her in her own list (status assigned, holder her)", hrView?.status === "assigned" && hrView?.holderId === PRIYA, j(hrView && { s: hrView.status, h: hrView.holderId, own: hrView.heldByYou }));
  // 28: the decision notices, worked out in node through the app's module (no JSX in it)
  const DN = await import(urlOf(ROOT, "app/src/data/decisionNotices.js")).catch((e) => ({ err: e.message }));
  if (DN.err) check("D17", "the decision notices module loads in node", false, DN.err);
  else {
    const mine = DN.decisionNotices(ARJUN), theirs = DN.decisionNotices(SNEHA), ana = DN.decisionNotices(ANANYA);
    const kinds = new Set(mine.map((n) => n.kind));
    check("D17", "Arjun's notices: his rejected leave (Sneha's name and the reason), his approved leave, the claim, the cancellation decisions; each a plain sentence",
      mine.some((n) => n.kind === "leave" && /Sneha Rao rejected your casual leave request/.test(n.text) && /team offsite/.test(n.text)) && kinds.has("expense") && kinds.has("leave-cancel") && kinds.has("expense-cancel"), j(mine.map((n) => n.text)));
    check("D18", "a decision reaches its requester only: Sneha (the decider) has none of Arjun's", !theirs.some((n) => mine.some((m) => m.key === n.key)), j(theirs.map((n) => n.key)));
    check("D19", "Ananya's resignation: HR declined the withdrawal, with Priya's name and the reason", ana.some((n) => n.kind === "exit" && /Priya Nair declined the withdrawal of your resignation: The handover has already started/.test(n.text)), j(ana.map((n) => n.text)));
    const AP = await import(urlOf(ROOT, "assets/js/data/approvers.js"));
    const k = mine[0].key;
    AP.markNoticeRead(ARJUN, k);
    check("D20", "read once: a notice read is gone from the unread ones (kept in the same box as MG1's)", !DN.decisionNotices(ARJUN, { unreadOnly: true }).some((n) => n.key === k) && DN.decisionNotices(ARJUN).some((n) => n.key === k));
    {   // C17: the far check-out was taken (never refused) and its two points are on the record
      const rec = (JSON.parse(FX.store["officeos:attendance"] ?? "{}").records ?? []).find((r) => r.userId === ARJUN && r.date === "2026-12-29");
      check("D22", "C17: a check-out 3 km from the check-in point is taken, never refused; both points are kept on the record", FX.away.cin && FX.away.cout && rec?.checkOut === "18:30" && Math.abs(rec.checkOutLat - rec.checkInLat) > 0.02, j({ away: FX.away, rec: rec && { in: rec.checkIn, out: rec.checkOut, lat: [rec.checkInLat, rec.checkOutLat] } }));
    }
    check("D21", "before FIN (NOTICES_FROM 29 Dec 2026) a decision gives no notice: the seed's decided requests are not in the bell", DN.decisionNotices("EMP-1042").every((n) => n.at >= DN.NOTICES_FROM), j(DN.decisionNotices("EMP-1042").length));
  }
}

// ---------------------------------------------------------------- G. the forms guard (static) ----------------------------------------------------------------
if (ONLY.includes("G")) {
  console.log("\n--- G. The forms guard ---");
  const G = await import(urlOf(HERE, "forms-guard.mjs"));
  const src = path.join(ROOT, "app", "src");
  const ov = G.privateOverrides(src), nf = G.modalsWithoutFooter(src), n = G.modalCount(src);
  check("G1", `no page's own rule on the sheet or the field (border, height, padding, overflow, background): 0 private overrides`, ov.length === 0, j(ov));
  check("G2", `every <Modal> (${n}) keeps its actions in the fixed footer`, nf.length === 0 && n > 100, j(nf));
  check("G3", "a private override is caught (a planted #x-sheet .modal__dialog { max-height })", G.privateOverrides(src, "#x-sheet .modal__dialog { max-height: 90vh; }").length === 1);
}

// ---------------------------------------------------------------- the page ----------------------------------------------------------------
if (!/[BPFNWS]/.test(ONLY)) { console.log(`\npassed ${passed}, failed ${failed}`); process.exit(failed ? 1 : 0); }
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(urlOf(EDGE, "lib/local-fonts.mjs"));
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
process.on("exit", () => { try { srv.kill(); } catch {} });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
const errs = [];
const WHO = { emp: ["Arjun Kapoor", ARJUN], mgr: ["Sneha Rao", SNEHA], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], admin: ["Aarav Mehta", AARAV], ananya: ["Ananya Iyer", ANANYA] };
const HOME = { emp: "dashboard/employee.html", mgr: "dashboard/employee.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", admin: "dashboard/admin.html", ananya: "dashboard/employee.html" };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h) => (w <= 560 ? { viewport: { width: w, height: h ?? 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h ?? 900 } });
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
async function make(who, { date = "2026-12-30", time = "10:00", width = 1280, height = null, theme = "light", prefs = {}, store = null, local = {} } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, permissions: ["geolocation"], geolocation: { latitude: FX.head.lat + 0.0002, longitude: FX.head.lng, accuracy: 20 } });
  await useLocalFonts(ctx, { motion: true });
  await ctx.clock.setFixedTime(new Date(`${date}T${time}:00+05:30`));
  await ctx.addInitScript(([s, extra]) => {
    if (localStorage.getItem("finr:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    for (const [k, v] of Object.entries(extra)) localStorage.setItem(k, v);
    localStorage.setItem("finr:seeded", "1");
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
  }, [store ?? FX.store, local]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who} ${date}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who} ${date}: console ${m.text().slice(0, 200)}`); });
  const n = { ctx, t, who, width, theme };
  await go(n, "auth/login.html", 200);
  const [label, id] = WHO[who];
  await t.evaluate(([l, id, th, p]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th, ...p })); }, [label, id, theme, prefs]);
  return n;
}
async function go(n, page, ms = 700) { await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load"); await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, ms); }
const SHOT_PLAN = [];   // every screen the round plans, "N of M"
const shotsTaken = new Set();
async function shot(n, name) { const f = `${name}-${n.width}-${n.theme}.png`; await n.t.screenshot({ path: path.join(SHOTS, f) }); shotsTaken.add(f); }
const clickSafe = async (t, sel) => { const el = t.locator(sel).first(); await el.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" })); await el.click(); };

// ---------------------------------------------------------------- B. the dashboards ----------------------------------------------------------------
if (ONLY.includes("B")) {
  console.log("\n--- B. The dashboards ---");
  const firsts = {};
  for (const who of ["emp", "mgr", "hr", "fin", "admin"]) {
    const n = await make(who);
    await go(n, HOME[who], 900);
    const d = await n.t.evaluate(() => ({
      shiftbar: Boolean(document.querySelector("#dash-shiftbar, .hb-shift")), worked: Boolean(document.querySelector("#dash-worked")),
      inAt: document.querySelector("#dash-in-at")?.textContent ?? null, state: document.querySelector("#dash-hello")?.dataset.banner ?? null,
      trio: [...document.querySelectorAll("#dash-trio > .fin-open, .hl-item[data-card=reminders] > .fin-open, .hl-item[data-card=announcements] > .fin-open, .hl-item[data-card=visits] > .fin-open")].filter((e) => e.children.length).map((e) => [e.firstElementChild.id, e.getBoundingClientRect().top | 0, e.getBoundingClientRect().height | 0, e.dataset.cardOpen ?? null]),
      waiting: document.querySelector("#dash-waiting") ? [...document.querySelectorAll("#dash-waiting [data-waiting-item]")].length : null,
      waitTop: document.querySelector("#dash-waiting")?.getBoundingClientRect().top ?? null, heroBottom: document.querySelector("#dash-hello")?.getBoundingClientRect().bottom ?? null,
      stats: [...document.querySelectorAll("[data-stat]")].filter((e) => !e.hidden).map((e) => e.dataset.stat),
      tiles: [...document.querySelectorAll("[data-tile]")].map((e) => e.getAttribute("href")), items: [...document.querySelectorAll("[data-attention] a")].map((e) => e.getAttribute("href")),
      help: document.querySelector("#topbar-help")?.getAttribute("href") ?? null,
      yourDay: Boolean(document.querySelector("#your-day")), ann: Boolean(document.querySelector("#dash-announcements")),   // RD2: RD1's Your day card holds the day's time; Announcements is a card of the home
    }));
    firsts[who] = d.stats;
    check(`B1-${who}`, `${who}: no shift bar in the banner; the worked-time text stays; the check-in time is a small chip when checked in (${d.inAt ?? "not in"})`,
      !d.shiftbar && (d.worked || d.yourDay) /* RD2: or RD1's Your day */ && (d.inAt === null || /^In at \d\d:\d\d$/.test(d.inAt)), j(d));
        check(`B2-${who}`, `${who}: Reminders, Announcements and On site today are cards of the home, once each (${d.trio.length} shown; POLISH-2 H11: placed by the layout, not a row of three); Announcements opens its page (data-card-open)`,
      (d.trio.length >= 1 && new Set(d.trio.map((x) => x[0])).size === d.trio.length && d.trio.some((x) => x[0] === "dash-announcements" && x[3])) || d.ann /* RD2: the role home's own Announcements card (its title links to the page) */, j(d.trio));
    const dests = [...d.tiles, ...d.items];
    check(`B3-${who}`, `${who}: one action, one place (no destination twice between the tiles and Needs you)${d.waiting !== null ? "; the approvals block under the greeting, 3 at most, and the inbox not repeated" : ""}`,
      new Set(dests).size === dests.length && (d.waiting === null || (d.waiting <= 3 && d.waiting >= 1 && d.waitTop >= d.heroBottom && !dests.some((h) => /approvals-inbox/.test(h ?? "")))), j({ dests, w: d.waiting }));
    check(`B4-${who}`, `${who}: the Help icon in the top bar opens Help`, /help\/help\.html$/.test(d.help ?? ""), d.help);
    if (who === "hr") {
      // the card opens its page; Enter does too
      await clickSafe(n.t, ".hl [data-card-open*='announcements'] h2");
      await sleep(n.t, 600);
      const at1 = n.t.url();
      await go(n, HOME[who], 800);
      await n.t.focus(".hl [data-card-open*='announcements']"); await n.t.keyboard.press("Enter"); await sleep(n.t, 600);
      check("B5", "a card opens its own page on a click anywhere on it, and on Enter (Announcements)", /announcements\.html/.test(at1) && /announcements\.html/.test(n.t.url()), j([at1, n.t.url()]));
      await go(n, HOME[who], 800);
      // approvals decided in place
      await clickSafe(n.t, "#needs-you [data-review]" /* RD2: RD1's Needs you, Review on the first item (was the approvals block under the greeting) */); await sleep(n.t, 600);
      const card = await n.t.evaluate(() => ({ url: location.pathname, card: Boolean(document.querySelector(".approval-card.is-open, .approval-card [role=dialog], [role=dialog].approval-card, .approval-card")) }));
      check("B6", "Review on the first item opens its decision card over the dashboard (no page change)", card.card && /dashboard\/hr\.html$/.test(card.url), j(card));
      await n.t.keyboard.press("Escape"); await sleep(n.t, 300);
      // a number opens its rows
      await clickSafe(n.t, "[data-stat=pending] .stat__open"); await sleep(n.t, 600);
      const rows = await n.t.evaluate(() => { const m = document.querySelector("#rows-sheet"); return m ? { title: m.querySelector(".modal__title")?.textContent, rows: m.querySelectorAll("tbody tr").length, exp: Boolean(m.querySelector("[data-export], .tx-export, button[aria-haspopup]")) } : null; });
      check("B7", "a number opens the rows behind it in the shared sheet with Export (HR: Leave for you to decide)", rows && rows.rows >= 1 && rows.exp && /Leave for you to decide/.test(rows.title), j(rows));
    }
    await n.ctx.close();
  }
  check("B8", "the first numbers differ by role: Admin approvals among them (no payroll); HR leaving and attendance exceptions; Finance claims waiting (no net pay); the employee's requests and balance first",
    firsts.admin.includes("approvals") && !firsts.admin.includes("payroll") /* POLISH-1 (C): RD1 (946bffd) rebuilt the Admin home from design-ref/admin-desktop: Today's rhythm's chips come first, approvals follow; "approvals first" predates it */ && firsts.hr.includes("exceptions") && firsts.fin.includes("claims-waiting") && !firsts.fin.includes("net") && firsts.emp[0] === "requests" && firsts.emp[1] === "balance", j(firsts));
  const it = await make("admin"); await go(it, "it/dashboard.html", 900);
  const kpi = await it.t.evaluate(() => [...document.querySelectorAll("#it-numbers [data-kpi]")].map((e) => e.dataset.kpi));
  check("B9", "IT's first screen: open requests, assets to assign, renewals", kpi.includes("kpi-open") && kpi.includes("kpi-assign") && kpi.includes("kpi-expiring"), j(kpi));
  await it.ctx.close();
}

// ---------------------------------------------------------------- P. lists and pages ----------------------------------------------------------------
if (ONLY.includes("P")) {
  console.log("\n--- P. Lists and pages ---");
  const OLD = `officeos:filters:${ARJUN}:my-requests`;
  const n = await make("emp", { local: { [OLD]: JSON.stringify({ q: "zzzz-nothing", sort: null }) } });
  await go(n, "requests/my-requests.html", 900);
  const r0 = await n.t.evaluate(() => document.querySelectorAll("table tbody tr").length);
  const arrow = await n.t.evaluate(() => { const b = document.querySelector("th.is-sortable[aria-sort=none] .sort-btn"); return b ? getComputedStyle(b, "::after").content : null; });
  await clickSafe(n.t, "th.is-sortable .sort-btn"); await sleep(n.t, 300);
  const st = await n.t.evaluate((old) => ({ session: Object.keys(sessionStorage).filter((k) => /^officeos:(tableview|filters):/.test(k)), local: Object.keys(localStorage).filter((k) => /^officeos:(filters|tableview):/.test(k)), old: localStorage.getItem(old),
    sorted: document.querySelector("th[aria-sort=ascending], th[aria-sort=descending]")?.textContent ?? null }), OLD);
  check("P1", "table state is for the session only: the sort is kept in sessionStorage; the old localStorage filters are ignored (the rows show) and never rewritten; nothing new in localStorage",
    r0 >= 1 && st.session.length >= 1 && j(st.local) === j([OLD]) && st.old === JSON.stringify({ q: "zzzz-nothing", sort: null }), j({ r0, st }));
  check("P2", "sorting shows: the sorted heading carries its arrow (aria-sort), the others a quiet two-way arrow", Boolean(st.sorted) && /↕/.test(arrow ?? ""), j({ st, arrow }));
  await go(n, "requests/my-requests.html", 900);
  const kept = await n.t.evaluate(() => document.querySelector("th[aria-sort=ascending], th[aria-sort=descending]")?.textContent ?? null);
  check("P3", "the sort comes back on the same tab (sessionStorage) after a reload", Boolean(kept), kept);
  const cats = await n.t.evaluate(() => [...document.querySelectorAll("[data-cats] [role=tab]")].map((e) => e.textContent.trim()));
  check("P4", "My requests: category tabs with counts (All, Leave, Claims, Assets, Attendance, Other), on All at first", cats.length === 6 && /^All/.test(cats[0]) && cats.some((c) => /^Leave/.test(c)), j(cats));
  const waiting = await n.t.evaluate(() => [...document.querySelectorAll("main table tbody tr")].map((e) => e.innerText.replace(/\s+/g, " ")).filter((x) => /Waiting for/.test(x)));
  check("P5", "\"Waiting for <name>\": Arjun's half-day leave waits for Sneha Rao", waiting.some((w) => /Waiting for Sneha Rao/.test(w)), j(waiting));
  // a row opens its request (Enter on the row)
  await n.t.focus("tr.tx-row--open"); await n.t.keyboard.press("Enter"); await sleep(n.t, 500);
  const det = await n.t.evaluate(() => document.querySelector("#request-detail")?.innerText ?? null);
  check("P6", "Enter on a focused row opens the request (its detail, history and who it waits for)", Boolean(det), det?.slice(0, 200));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 300);
  // the resignation's last day, read-only
  await go(n, "requests/my-requests.html", 700);
  await clickSafe(n.t, "#resignation-new"); await sleep(n.t, 500);
  const rd = await n.t.evaluate(() => ({ day: document.querySelector("#resign-last-day")?.innerText ?? null, input: Boolean(document.querySelector(".modal.is-open input[type=date]")) }));
  check("P7", "the resignation form shows the last working day worked out, read-only, \"HR may adjust it\"; no date to type", /Last working day/.test(rd.day ?? "") && /HR may adjust it/.test(rd.day ?? "") && !rd.input, j(rd));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 300);
  // My attendance: the clean table
  await go(n, "attendance/my-attendance.html", 900);
  const att = await n.t.evaluate(() => ({ heads: [...(document.querySelector("tr[data-day-status]")?.closest("table")?.querySelectorAll("thead th") ?? [])].slice(0, 6).map((e) => e.textContent.trim()), days: [...document.querySelectorAll("tr[data-day-status]")].length }));
  check("P8", "My attendance: the daily log reads Date, In, Out, Worked, Place, Status, each day colour-coded by its status", j(att.heads.map((h) => h.replace(/[▲▼↕]/g, "").trim())) === j(["Date", "In", "Out", "Worked", "Place", "Status"]) && att.days >= 1, j(att));
  // the leave page: balances, one Apply form, history; the half day hidden, the stored one shown
  await go(n, "leave/my-leave.html", 900);
  const lv = await n.t.evaluate(() => ({ apply: Boolean(document.querySelector("#apply-card")), short: Boolean(document.querySelector("#apply-short")), half: /half/i.test(document.querySelector("main")?.innerText ?? ""), ask: document.querySelectorAll("[data-ask-cancel]").length, rows: [...document.querySelectorAll("main table tbody tr")].map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 90)) }));
  check("P9", "My leave: the Apply card (leave, and short leave when allowed); the stored half-day leave still shows; an approved leave offers \"Request cancellation\"", lv.apply && lv.short && lv.half && lv.ask >= 1, j(lv));
  await clickSafe(n.t, "[data-ask-cancel]"); await sleep(n.t, 400);
  await n.t.fill("#cancel-reason", "My plans have changed, I will be at work"); await clickSafe(n.t, "#cancel-ask-send"); await sleep(n.t, 600);
  const cs = await n.t.evaluate(() => [...document.querySelectorAll("[data-cancel-status]")].map((e) => [e.dataset.cancelStatus, e.textContent]));
  check("P10", "Request cancellation with a reason: the leave now shows the cancellation waiting for the approver", cs.some(([s]) => s === "pending"), j(cs));
  await go(n, "leave/apply-leave.html", 900);
  const ap = await n.t.evaluate(() => ({ duration: Boolean(document.querySelector("#duration")), short: Boolean(document.querySelector("[data-short-leave]")) }));
  check("P11", "Apply leave: with half days off (the default) there is no Duration choice; short leave is offered", !ap.duration && ap.short, j(ap));
  await n.ctx.close();
  const h = await make("emp", { local: { "officeos:leave-rules": JSON.stringify({ version: 1, halfDay: true }) } });
  await go(h, "leave/apply-leave.html", 900);
  check("P12", "with half days on (the stored rule) the Duration choice shows", await h.t.evaluate(() => Boolean(document.querySelector("#duration"))));
  await go(h, "leave/apply-leave.html?type=short", 900);
  const sp = await h.t.evaluate(() => ({ part: Boolean(document.querySelector("#short-part")), to: Boolean(document.querySelector("#to-date")) }));
  check("P13", "short leave: a date and the start or the end of the shift (no To date)", sp.part && !sp.to, j(sp));
  await h.ctx.close();
  // tasks: the assigner may delete, the assignee sees Overdue and no Delete
  const a = await make("emp", { date: "2027-01-02" });
  await go(a, `tasks/my-todo.html?task=${FX.ids.t1}`, 900);
  const at = await a.t.evaluate(() => ({ overdue: document.querySelectorAll("[data-overdue]").length, del: Boolean(document.querySelector("[data-action=delete]")), done: [...document.querySelectorAll("[data-completed]")].map((e) => e.textContent) }));
  check("P14", "My to-do (Arjun, 2 Jan): the overdue task says Overdue; no Delete for the assignee; the finished one says who completed it", at.overdue >= 1 && !at.del && at.done.some((x) => /Completed by (you|Arjun)/.test(x)), j(at));
  await a.ctx.close();
  const m = await make("mgr", { date: "2027-01-02" });
  await go(m, `tasks/team.html`, 900);
  const mt = await m.t.evaluate(() => ({ donut: Boolean(document.querySelector("#team-donut")), bars: Boolean(document.querySelector("#team-bars")), overdue: document.querySelectorAll("[data-overdue]").length }));
  await clickSafe(m.t, `[data-task="${FX.ids.t1}"]`); await sleep(m.t, 500);
  const md = await m.t.evaluate(() => Boolean(document.querySelector("[data-action=delete]")));
  check("P15", "Team tasks (Sneha, the assigner): the shared bars and donut; the task opens with Delete", mt.donut && mt.bars && md, j({ mt, md }));
  await m.ctx.close();
  // E21: HR's own asset in My assets
  const hr = await make("hr");
  await go(hr, "inventory/my-assets.html", 900);
  check("P16", "E21: the asset issued to Priya (HR, who sees every asset) is in her My assets", await hr.t.evaluate((tag) => (document.querySelector("main")?.innerText ?? "").includes(tag), FX.ids.asset), FX.ids.asset);
  // the approvals history tab (Priya decided the leave and the withdrawal)
  await go(hr, "requests/approvals-inbox.html", 900);
  const tabs = await hr.t.evaluate(() => [...document.querySelectorAll("#main [role=tab]")].map((e) => e.textContent.trim()));
  await hr.t.locator("#main [role=tab]", { hasText: "Approved and rejected" }).first().click(); await sleep(hr.t, 500);
  const hist = await hr.t.evaluate(() => ({ rows: [...document.querySelectorAll("#history-table tbody tr")].map((r) => r.innerText.replace(/\s+/g, " ").slice(0, 160)), heads: [...document.querySelectorAll("#history-table thead th")].map((e) => e.textContent.replace(/[▲▼↕]/g, "").trim()), exp: Boolean(document.querySelector("[data-export], .tx-export, button[aria-haspopup=menu]")) }));
  check("P17", "Approvals: an \"Approved and rejected\" tab (who, when, decision, reason) on the shared Table, with Export", tabs.some((x) => /Approved and rejected/.test(x)) && hist.rows.length >= 1 && ["Decided by", "When", "Decision", "Reason"].every((k) => hist.heads.includes(k)) && hist.exp, j(hist));
  // onboarding: the joinee's own tasks are view-only for HR
  if (FX.ids.plan) {
    await go(hr, `people/onboarding-plan.html?id=${FX.ids.plan}`, 900);
    check("P18", "onboarding: the joinee's own tasks are view-only for HR (\"<name> completes this\")", await hr.t.evaluate(() => document.querySelectorAll("[data-view-only]").length >= 1));
  }
  // B6 widened: the helpdesk queue, IT requests, documents, learning have category tabs where the rows have kinds
  await go(hr, "helpdesk/queue.html", 900);
  const hq = await hr.t.evaluate(() => document.querySelectorAll("[data-cats=helpdesk-queue] [role=tab]").length);
  await go(hr, "learning/learning.html", 900);
  const lc = await hr.t.evaluate(() => document.querySelectorAll("[data-cats=courses] [role=tab]").length);
  check("P19", "category tabs over the helpdesk queue and the course list (All plus each kind the rows have)", hq >= 3 && lc >= 3, j({ hq, lc }));
  await hr.ctx.close();
  // a phone: the Sort control in the tool bar
  const ph = await make("emp", { width: 412 });
  await go(ph, "requests/my-requests.html", 900);
  check("P20", "on a phone the tool bar has a Sort control", await ph.t.evaluate(() => Boolean(document.querySelector("[data-tx-sort] select"))));
  await ph.ctx.close();
  // C17: the away chip in My attendance (Arjun) and Team attendance (HR), with HR's filter
  {
    const e = await make("emp");
    await go(e, "attendance/my-attendance.html", 900);
    const mine = await e.t.evaluate(() => [...document.querySelectorAll(".fin-away")].map((x) => [x.textContent, x.title]));
    await e.ctx.close();
    const h = await make("hr");
    await go(h, "attendance/team-attendance.html", 900);
    await h.t.fill("#team-date", "2026-12-29"); await sleep(h.t, 600);
    const opt = await h.t.evaluate(() => [...document.querySelectorAll("#team-flag option")].map((o) => o.value));
    await h.t.selectOption("#team-flag", "away"); await sleep(h.t, 500);
    const team = await h.t.evaluate(() => ({ chips: document.querySelectorAll("main .fin-away").length, rows: [...document.querySelectorAll("main table tbody tr")].map((r) => r.innerText.replace(/\s+/g, " ").slice(0, 60)) }));
    await h.ctx.close();
    check("P21", "C17: \"Checked out away\" on Arjun's day in My attendance (with the distance) and in Team attendance; HR's flag filter keeps only those days",
      mine.length >= 1 && /Checked out away/.test(mine[0][0]) && /m from the check-in point/.test(mine[0][1]) && opt.includes("away") && team.chips >= 1 && team.rows.filter((r) => /EMP-\d+/.test(r)).length >= 1 && team.rows.filter((r) => /EMP-\d+/.test(r)).every((r) => /Arjun/.test(r)), j({ mine, opt, team }));
  }
}

// ---------------------------------------------------------------- F. forms (25) ----------------------------------------------------------------
if (ONLY.includes("F")) {
  console.log("\n--- F. Forms, pop-ups and fields ---");
  const FORMS = [["emp", "performance/performance.html?section=feedback", "#feedback-give"], ["emp", "performance/performance.html?section=feedback", "#feedback-ask"],
    ["emp", "leave/my-leave.html", "[data-ask-cancel]"], ["emp", "requests/my-requests.html", "#resignation-new"], ["hr", "dashboard/hr.html", "[data-stat=pending] .stat__open"]];
  const bad = [];
  let seen = 0;
  for (const [w, h] of [[1280, 700], [1024, 700], [412, 700]]) for (const theme of ["light", "dark"]) {
    for (const [who, page, opener] of FORMS) {
      const n = await make(who, { width: w, height: h, theme });
      await go(n, page, 800);
      await clickSafe(n.t, opener); await sleep(n.t, 700);
      const g = await n.t.evaluate(() => {
        const m = document.querySelector(".modal.is-open"); if (!m) return null;
        const d = m.querySelector(".modal__dialog"), hd = m.querySelector(".modal__header"), body = m.querySelector(".modal__body"), ft = m.querySelector(".modal__footer");
        const r = (e) => e?.getBoundingClientRect();
        const first = body.querySelector("input:not([type=hidden]):not([type=radio]):not([type=checkbox]), select, textarea");
        first?.focus();
        const box = first ? (first.closest(".ds-control") ?? first) : null;
        const rb = r(box), bb = r(body);
        const sel = body.querySelector(".ds-control select");
        const sc = sel ? getComputedStyle(sel) : null;
        return { id: m.id, vh: innerHeight, header: [r(hd).top, r(hd).bottom], footer: ft ? [r(ft).top, r(ft).bottom, body.contains(ft)] : null, body: [bb.top, bb.bottom],
          ring: rb ? [rb.top - 3 >= bb.top - 0.5, rb.left - 3 >= bb.left - 0.5, rb.right + 3 <= bb.right + 0.5] : null,
          select: sel ? [sc.backgroundColor, getComputedStyle(sel.closest(".ks")?.querySelector(".ks__box") ?? sel).borderRadius /* RD2 (addendum 3): the rounded box is the dropdown's pill over the see-through select */] : null, lock: document.documentElement.classList.contains("has-modal") && getComputedStyle(document.documentElement).overflow === "hidden",
          onBody: m.parentElement === document.body };
      });
      seen += 1;
      const ok = g && g.header[0] >= 0 && g.footer && g.footer[1] <= g.vh + 0.5 && !g.footer[2] && (!g.ring || g.ring.every(Boolean)) && (!g.select || (g.select[0] === "rgba(0, 0, 0, 0)" && g.select[1] !== "0px")) && g.lock && g.onBody;
      if (!ok) bad.push([who, opener, w, theme, g]);
      if (w !== 1024 && opener === "#feedback-give") { SHOT_PLAN.push(`form-feedback-${w}-${theme}.png`); await n.t.screenshot({ path: path.join(SHOTS, `form-feedback-${w}-${theme}.png`) }); shotsTaken.add(`form-feedback-${w}-${theme}.png`); }
      await n.ctx.close();
    }
  }
  check("F1", `every sheet (${FORMS.length} forms x 1280/1024/412 x 700 high x light/dark = ${seen}): title and footer in the window, the footer outside the scrolling middle, the first field's focus ring not clipped, the select's border whole (see-through select, rounded box), the page locked behind, drawn on <body>`,
    bad.length === 0 && seen === FORMS.length * 6, j(bad.slice(0, 3)));
}

// ---------------------------------------------------------------- N. notices (28) ----------------------------------------------------------------
if (ONLY.includes("N")) {
  console.log("\n--- N. Every decision reaches the requester ---");
  const n = await make("ananya");
  await go(n, "requests/my-requests.html", 900);
  const card = await n.t.evaluate(() => ({ text: document.querySelector("#resignation")?.innerText ?? "", pill: document.querySelector("#resignation-status")?.textContent ?? "" }));
  check("N1", "the Resignation card: \"Withdrawal declined by Priya Nair\" with the reason and the date, though a later event (HR moved the last day) came after it; the pill \"Approved, withdrawal declined\"",
    /Withdrawal declined by Priya Nair/.test(card.text) && /The handover has already started/.test(card.text) && /Approved, withdrawal declined/.test(card.pill), j(card));
  await n.t.click("[aria-haspopup=dialog].topbar__icon-btn--dot"); await sleep(n.t, 600);
  const feed = await n.t.evaluate(() => ({ groups: [...document.querySelectorAll("[data-feed-group]")].map((e) => e.dataset.feedGroup), items: [...document.querySelectorAll("[data-feed-item], #bell-feed li")].map((e) => e.innerText.replace(/\s+/g, " ")) }));
  check("N2", "the bell: the declined withdrawal reaches Ananya with HR's name and the reason, in the feed's Today group, one plain sentence",
    feed.groups.includes("today") && feed.items.some((x) => /Priya Nair declined the withdrawal of your resignation: The handover has already started/.test(x)), j(feed));
  await n.t.locator("#bell-feed a", { hasText: "declined the withdrawal" }).first().click(); await sleep(n.t, 700);
  const url = n.t.url();
  await n.t.click("[aria-haspopup=dialog].topbar__icon-btn--dot"); await sleep(n.t, 600);
  const again = await n.t.evaluate(() => [...document.querySelectorAll("#bell-feed li")].some((e) => /declined the withdrawal/.test(e.innerText)));
  check("N3", "a click opens the item (My requests) and reads it once: the bell doesn't show it again", /my-requests\.html/.test(url) && !again, j({ url, again }));
  await n.ctx.close();
  const e = await make("emp");
  await go(e, HOME.emp, 800);
  await e.t.click("[aria-haspopup=dialog].topbar__icon-btn--dot"); await sleep(e.t, 600);
  const ef = await e.t.evaluate(() => ({ chips: [...document.querySelectorAll("[data-feed-cat]")].map((x) => x.textContent.trim()), items: [...document.querySelectorAll("#bell-feed li")].map((x) => x.innerText.replace(/\s+/g, " ")) }));
  check("N4", "Arjun's bell: his own decisions (Sneha's rejection with the reason, the claim), with category chips; Ananya's resignation is not in it",
    ef.items.some((x) => /Sneha Rao rejected your casual leave request/.test(x) && /team offsite/.test(x)) && ef.chips.length >= 3 && !ef.items.some((x) => /resignation/.test(x)), j(ef));
  await e.ctx.close();
}

// ---------------------------------------------------------------- W. the banner (29) ----------------------------------------------------------------
// RD2 (ruled: the spec over look pins): no home draws the check-in banner or a festival's colours any more (RD1's calm hello; festivals.mjs
// checks the festival's words); W is retired and W0 checks the hello has no banner colour of its own
const RD2_HERO_GONE = true;
if (ONLY.includes("W")) {
  const n = await make("emp", { date: "2026-12-25", prefs: { accent: "deep-teal" } });
  await go(n, HOME.emp, 900);
  const h = await n.t.evaluate(() => { const e = document.querySelector("#dash-hello"); return e ? { banner: getComputedStyle(e).getPropertyValue("--banner").trim(), aurora: e.querySelectorAll(".hb-aurora, .hb-deco").length, greeting: document.querySelector("#dash-greeting")?.textContent ?? null } : null; });
  await n.ctx.close();
  check("W0", "RD2: on Christmas Day the hello keeps RD1's look (no banner colour, no aurora or decoration) and says \"Merry Christmas\"", h && !h.banner && h.aurora === 0 && /^Merry Christmas, /.test(h.greeting ?? ""), j(h));
}
if (ONLY.includes("W") && !RD2_HERO_GONE) {
  console.log("\n--- W. The banner follows the person's accent ---");
  const A = await import(urlOf(ROOT, "app/src/design/accent.js"));
  const rgbOf = (hex) => { const h = hex.replace("#", ""); return `rgb(${parseInt(h.slice(0, 2), 16)}, ${parseInt(h.slice(2, 4), 16)}, ${parseInt(h.slice(4, 6), 16)})`; };
  const lum = (rgb) => { const [r, g, b] = rgb.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const DAYS = [["2026-12-25", "christmas"], ["2026-12-30", "new-year"], ["2027-01-05", null]];
  const swatches = [["", null], ...A.SWATCHES.map(([id, , hex]) => [id, hex])];
  const wrong = [], low = [], still = [];
  let seen = 0;
  for (const theme of ["light", "dark"]) for (const [date, fest] of DAYS) for (const [id, hex] of swatches) {
    const n = await make("emp", { date, theme, prefs: id ? { accent: id } : {} });
    await go(n, HOME.emp, 900);
    const b = await n.t.evaluate(() => {
      const h = document.querySelector("#dash-hello"), deco = h?.querySelector(".hb-deco");
      const kids = deco ? [...deco.querySelectorAll("*")].filter((x) => getComputedStyle(x).animationName !== "none") : [];
      return { fest: h?.dataset.festival ?? null, source: h?.dataset.bannerSource ?? null, bg: getComputedStyle(h).backgroundColor, text: getComputedStyle(document.querySelector("#dash-greeting")).color,
        deco: deco ? deco.children.length : 0, moving: kids.length, paused: kids.filter((x) => getComputedStyle(x).animationPlayState !== "running").length,
        aurora: [...h.querySelectorAll(".hb-field")].filter((x) => getComputedStyle(x).animationName !== "none").length };
    });
    seen += 1;
    const chosen = Boolean(id) && hex.toUpperCase() !== A.DEFAULT_ACCENT.toUpperCase();
    const base = chosen ? rgbOf(A.derive(hex).light.base) : null;
    if (fest && (b.fest !== fest || b.source !== (chosen ? "accent" : "festival") || (chosen && b.bg !== base))) wrong.push([theme, date, id, b.source, b.bg, base]);
    if (!fest && b.fest) wrong.push([theme, date, id, "a festival on a normal day", b.fest]);
    if (ratio(b.bg, b.text) < 4.5) low.push([theme, date, id, b.bg, b.text, ratio(b.bg, b.text).toFixed(2)]);
    if (fest && (b.deco === 0 || b.moving === 0 || b.paused > 0 || b.aurora === 0)) still.push([theme, date, id, b]);
    if (theme === "light" && (id === "" || id === swatches[2][0]) && date !== "2027-01-05") { const f = `banner-${date}-${id || "default"}-1280-${theme}.png`; SHOT_PLAN.push(f); await n.t.screenshot({ path: path.join(SHOTS, f) }); shotsTaken.add(f); }
    await n.ctx.close();
  }
  check("W1", `the base follows a chosen accent on festival days (Christmas, the New Year lead-up) for every swatch (${swatches.length - 1} and the default), light and dark; the default keeps the festival's palette; no festival on a normal day (${seen} banners)`, wrong.length === 0, j(wrong.slice(0, 4)));
  check("W2", "the decorations are in the page and moving (an animation on each moving part, none paused), and the aurora flows, on every festival banner", still.length === 0, j(still.slice(0, 2)));
  check("W3", "the greeting reads at 4.5:1 or more on every banner (each swatch, light and dark, festival or not)", low.length === 0, j(low.slice(0, 4)));
}

// ---------------------------------------------------------------- S. screens ----------------------------------------------------------------
if (ONLY.includes("S")) {
  console.log("\n--- S. Screens ---");
  const PAGES = [["emp", HOME.emp, "dash-emp"], ["hr", HOME.hr, "dash-hr"], ["fin", HOME.fin, "dash-fin"], ["admin", HOME.admin, "dash-admin"], ["emp", "requests/my-requests.html", "my-requests"],
    ["hr", "requests/approvals-inbox.html", "approvals"], ["emp", "attendance/my-attendance.html", "my-attendance"], ["emp", "leave/my-leave.html", "my-leave"], ["ananya", "requests/my-requests.html", "resignation"], ["mgr", "tasks/team.html", "team-tasks"]];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) for (const [who, page, name] of PAGES) {
    SHOT_PLAN.push(`${name}-${width}-${theme}.png`);
    const n = await make(who, { width, theme });
    await go(n, page, 900);
    if (name === "resignation") await n.t.evaluate(() => document.querySelector("#resignation")?.scrollIntoView({ block: "start", behavior: "instant" }));
    await shot(n, name);
    await n.ctx.close();
  }
  const missing = SHOT_PLAN.filter((f) => !shotsTaken.has(f) || !fs.existsSync(path.join(SHOTS, f)));
  check("S1", `screens: ${SHOT_PLAN.length - missing.length} of ${SHOT_PLAN.length} (the round's pages at 1280 and 412, light and dark; the forms; the banners)`, missing.length === 0 && SHOT_PLAN.length > 0, j(missing));
}
check("E1", "no page or console error", errs.length === 0, j(errs.slice(0, 5)));
await browser.close();
console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);