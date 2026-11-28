// usage: node nova.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// NOVA: the demo's IT person (data/demo-it.js) and the assistant's answers (data/nova.js)
//   S  every role but IT has a seeded active person (the seed is unchanged: 10 people); the IT shortcut adds Kunal Bhatia once, through
//      addUser (EMP-1106, the IT department joins with him), and again finds him
//   C  the quick replies follow the role (employee, manager, HR, Finance, IT, Admin); a "Take me to" chip only for a page the person may open
//   I  each intent answers from the person's own records: leave balance, apply for leave, today's attendance, tasks, payslip, manager,
//      holidays, approvals waiting, IT requests, announcements, take me to a page, a how-to from Help, the fallback
//   X  PRIVACY: another person's pay, bank or PAN, tasks, leave and documents are refused, by name or by id, for every role; an answer
//      about "me" never carries anyone else's figures or words
//   A  a change only after Confirm: asked, nothing stored; confirmed, stored and audited as the page's own add; nothing else written
//   W  answering writes nothing; every answer is in words: no ISO date and no record id
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
const clock = (date, hm = "10:00") => { const [y, m, d] = date.split("-").map(Number); const [h, mi] = hm.split(":").map(Number); NOW = RealDate.UTC(y, m - 1, d, h, mi) - 330 * 60000; };
clock("2026-11-27");

const S = await import("./js/data/store.js");
const RO = await import("./js/config/roles.js");
const NV = await import("./js/data/nova.js");
const TK = await import("./js/data/tasks-store.js");
const PR = await import("./js/data/payroll-store.js");
const W = await import("./js/ui/waiting.js");
const DI = await import("./js/data/demo-it.js");

let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(6)} ${label}${detail !== "" ? `  -> ${String(detail).slice(0, 300)}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const ADMIN = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105", KUNAL = "EMP-1106";   // the demo's IT person, made in S
const ISO = /\b\d{4}-\d{2}-\d{2}\b/, IDS = /\b(EMP|PT|WT|ITR|AN|LV|EXP)-\d+\b/;
const audit = () => JSON.parse(mem.get("officeos:audit-trail") ?? "{\"events\":[]}").events ?? [];
const words = (r) => [r.text, ...(r.items ?? []), ...(r.links ?? []).map((l) => l.label)].join(" | ");

// the app's side of the context: the pages each person may open (a fixture of the menu search's index), Help's answers, what waits
const PAGE = (label, href, group = "My work") => ({ label, group, href });
const COMMON = [PAGE("Dashboard", "dashboard/employee.html", "Main"), PAGE("Announcements", "announcements/announcements.html", "Main"), PAGE("Help", "help/help.html", "Main"),
  PAGE("My to-do", "tasks/my-todo.html"), PAGE("My attendance", "attendance/my-attendance.html"), PAGE("Mark attendance", "attendance/mark-attendance.html"), PAGE("My leave", "leave/my-leave.html"),
  PAGE("Apply for leave", "leave/apply-leave.html"), PAGE("My payslips", "payroll/payslips.html"), PAGE("My IT requests", "it/mine.html"), PAGE("Raise a request", "it/new.html"),
  PAGE("Holidays", "leave/holidays.html", "Time & Attendance"), PAGE("My profile", "account/my-profile.html", "Account")];
const EXTRA = {
  [ADMIN]: [PAGE("Approvals", "requests/approvals-inbox.html", "Main"), PAGE("Users", "users/users-list.html", "People"), PAGE("Settings", "system/settings.html", "System"), PAGE("Payroll run", "payroll/payroll-run.html", "Money"), PAGE("IT requests", "it/requests.html", "IT & Assets")],
  [PRIYA]: [PAGE("Approvals", "requests/approvals-inbox.html", "Main"), PAGE("Leave approvals", "leave/leave-approvals.html", "Time & Attendance"), PAGE("Users", "users/users-list.html", "People")],
  [KABIR]: [PAGE("Approvals", "requests/approvals-inbox.html", "Main"), PAGE("Payroll run", "payroll/payroll-run.html", "Money"), PAGE("Expenses", "finance/expenses.html", "Money")],
  [SNEHA]: [PAGE("Approvals", "requests/approvals-inbox.html", "Main"), PAGE("Team attendance", "attendance/team-attendance.html", "Time & Attendance")],
  [KUNAL]: [PAGE("IT requests", "it/requests.html", "IT & Assets"), PAGE("IT dashboard", "it/dashboard.html", "IT & Assets")],
};
const HELP = [{ q: "How do I mark my attendance?", a: "Open Mark attendance at the start and end of your day. Your shift sets when check-in opens.", links: [{ label: "Mark attendance", href: "attendance/mark-attendance.html" }] },
  { q: "How do I change my password, theme or text size?", a: "My profile has your password; Appearance has the theme and text size.", links: [{ label: "My profile", href: "account/my-profile.html" }] }];
const ctxFor = (id) => { const u = S.getUser(id); const w = W.waitingFor(id, u.role); return { userId: id, now: NOW, pages: [...COMMON, ...(EXTRA[id] ?? [])], help: HELP, waiting: Object.fromEntries(Object.entries(w).map(([k, l]) => [k, l.length])) }; };
const ask = (id, q) => NV.novaAnswer(q, ctxFor(id));

// ---------- S ----------
section("S  the demo's people");
const seed = S.getAllUsers();
check("S1", "the seed is unchanged: 10 people; every role but IT has an active one; nobody holds IT", seed.length === 10 && RO.ROLE_KEYS.filter((k) => k !== "it").every((k) => seed.some((u) => u.role === k && u.status !== "inactive")) && !seed.some((u) => u.role === "it") && DI.demoItPerson() === null, j(RO.ROLE_KEYS.map((k) => [k, seed.filter((u) => u.role === k).length])));
const made = DI.ensureDemoItPerson(NOW);
const kunal = S.getUser(KUNAL);
check("S2", "the IT shortcut's first use adds Kunal Bhatia through addUser: EMP-1106, IT Engineer, role IT, active, joined today, no manager", made.ok && made.created && made.record.id === KUNAL && kunal?.name === "Kunal Bhatia" && kunal.role === "it" && kunal.designation === "IT Engineer" && kunal.status === "active" && kunal.dateOfJoining === "27 Nov 2026" && !kunal.reportingManagerId, j(made));
const again = DI.ensureDemoItPerson(NOW);
check("S3", "...and only once: the next use finds him (11 people); the IT department joined the list with him", again.ok && !again.created && again.record.id === KUNAL && S.getAllUsers().length === 11 && S.getAllDepartments().some((d) => d.code === "IT"), j(again));

// ---------- C ----------
section("C  quick replies by role");
const role = (id) => NV.novaChips(ctxFor(id));
const got = Object.fromEntries([["employee", ARJUN], ["manager", SNEHA], ["hr", PRIYA], ["finance", KABIR], ["it", KUNAL], ["admin", ADMIN]].map(([k, id]) => [k, role(id)]));
check("C1", "each person gets their role's set: employee, manager, HR, Finance, IT, Admin", j(Object.entries(got).map(([k, v]) => [k, v.role])) === j(Object.entries(got).map(([k]) => [k, k])), j(Object.entries(got).map(([k, v]) => [k, v.role])));
check("C2", "an employee's chips are about their own day (no approvals, no Take me to)", got.employee.chips.includes("My leave balance") && got.employee.chips.includes("Who is my manager?") && !got.employee.chips.some((c) => /Approvals|Take me to/.test(c)), j(got.employee.chips));
check("C3", "a manager, HR, Finance and the Admin start with Approvals waiting for me; IT and employees don't", ["manager", "hr", "finance", "admin"].every((k) => got[k].chips[0] === "Approvals waiting for me") && !got.it.chips.includes("Approvals waiting for me"), j(Object.entries(got).map(([k, v]) => [k, v.chips[0]])));
check("C4", "role pages: HR Leave approvals, Finance Payroll run and Expenses, IT IT requests, the Admin Users and Settings", got.hr.chips.includes("Take me to Leave approvals") && got.finance.chips.includes("Take me to Payroll run") && got.finance.chips.includes("Take me to Expenses") && got.it.chips.includes("Take me to IT requests") && got.admin.chips.includes("Take me to Users"));
const noPages = NV.novaChips({ ...ctxFor(PRIYA), pages: COMMON });
check("C5", "a Take me to chip only for a page the person may open", !noPages.chips.some((c) => c.startsWith("Take me to")), j(noPages.chips));
check("C6", "the greeting uses the first name, by office time", NV.novaGreeting(ctxFor(ARJUN)).text.startsWith("Good morning, Arjun.") && NV.novaGreeting(ctxFor(KUNAL)).text.startsWith("Good morning, Kunal."));

// ---------- I ----------
section("I  intents, from the person's own records");
const before = j([...mem.entries()]);
const lb = ask(ARJUN, "What is my leave balance?");
check("I1", "leave balance: each type in words, linked to My leave and Apply for leave", lb.intent === "leave-balance" && lb.items.some((x) => /^Casual leave: \d+ days? left/.test(x)) && lb.links.some((l) => l.href === "leave/apply-leave.html"), j(lb));
const al = ask(ARJUN, "I want to apply for leave");
check("I2", "apply for leave: opens the form", al.intent === "apply-leave" && j(al.links) === j([{ label: "Open Apply for leave", href: "leave/apply-leave.html" }]), j(al));
const at = ask(ARJUN, "Today's attendance");
check("I3", "today's attendance in words, with Mark attendance to open", at.intent === "attendance" && /checked in|check in|day off|on leave|nothing to mark|done for today/i.test(at.text) && at.links.some((l) => l.href === "attendance/mark-attendance.html"), j(at));
TK.createPersonalTask(ARJUN, { title: "Renew the parking pass", dueDate: "2026-11-27" }, NOW);
const tk = ask(ARJUN, "my tasks");
check("I4", "tasks: open, overdue and due today counted; today's named", tk.intent === "tasks" && /open task/.test(tk.text) && tk.items.includes("Renew the parking pass: due today"), j(tk));
const ps = ask(ARJUN, "show my payslip");
const arjunNet = (() => { const s = PR.payslipsFor(ARJUN, "2026-11-27").find((x) => x.month < "2026-11") ?? PR.payslipsFor(ARJUN, "2026-11-27")[0]; return s ? `₹${Math.round(s.net).toLocaleString("en-IN")}` : null; })();
check("I5", "payslip: the latest month in words and the person's own net pay; My payslips to open", ps.intent === "payslip" && arjunNet && ps.text.includes(arjunNet) && /(October|November) 2026/.test(ps.text) && ps.links[0]?.href === "payroll/payslips.html", `${arjunNet} | ${ps.text}`);
const mg = ask(ARJUN, "Who is my manager?");
check("I6", "manager: Sneha Rao for Arjun; none on record for Kunal (HR decides)", mg.intent === "manager" && mg.text.startsWith("Your manager is Sneha Rao") && /no manager on record/.test(ask(KUNAL, "who is my manager").text), mg.text);
const hd = ask(ARJUN, "upcoming holidays");
check("I7", "holidays: the next ones with readable dates", hd.intent === "holidays" && hd.items.length > 0 && hd.items.every((x) => /: \d{1,2} [A-Z][a-z]{2} 20\d\d/.test(x)), j(hd.items));
const apA = ask(ARJUN, "approvals waiting for me"), apS = ask(SNEHA, "Approvals waiting for me"), apP = ask(PRIYA, "approvals waiting for me");
check("I8", "approvals: an employee has none to give; HR and a manager are told what waits, linked to Approvals", /no approvals to give/.test(apA.text) && !apA.links.length && apS.links.some((l) => l.href === "requests/approvals-inbox.html") && /Waiting for your decision|Nothing waits/.test(apP.text), j([apA.text, apS.text, apP.text]));
const it = ask(ARJUN, "my IT requests");
check("I9", "IT requests: the person's own, linked to My IT requests", it.intent === "it-requests" && it.links.some((l) => l.href === "it/mine.html"), j(it));
const an = ask(ARJUN, "latest announcements");
check("I10", "announcements: the latest ones meant for the person, dated in words", an.intent === "announcements" && an.items.length >= 2 && an.items.every((x) => /\(\d{1,2} [A-Z][a-z]{2} 20\d\d\)$/.test(x)), j(an.items));
const go1 = ask(ARJUN, "take me to my payslips"), go2 = ask(ARJUN, "take me to payroll run");
check("I11", "take me to: a page the person may open; nothing for one they may not", go1.intent === "navigate" && go1.links.length === 1 && go1.links[0].href === "payroll/payslips.html" && go2.links.every((l) => l.href !== "payroll/payroll-run.html"), j([go1.links, go2.links]));
const ht = ask(ARJUN, "How do I change my password?");
check("I12", "a how-to from Help's answers", ht.intent === "how-to" && /password/.test(ht.text) && ht.links.some((l) => l.href === "account/my-profile.html"), j(ht));
const fb = ask(ARJUN, "blue elephants dancing");
check("I13", "anything else: a polite fallback with chips", fb.intent === "fallback" && /Sorry/.test(fb.text) && fb.chips.length > 0, j(fb));
check("I14", "a signed-out or inactive person gets nothing", NV.novaAnswer("my tasks", { userId: null }).intent === "signed-out" && NV.novaAnswer("my tasks", { ...ctxFor(ARJUN), userId: "EMP-1061" }).intent === "signed-out");

// ---------- X ----------
section("X  privacy");
TK.createPersonalTask(PRIYA, { title: "Call the lawyer about the flat" }, NOW);
const rohanNet = (() => { const s = PR.payslipsFor(ROHAN, "2026-11-27").find((x) => x.month < "2026-11") ?? PR.payslipsFor(ROHAN, "2026-11-27")[0]; return s ? `₹${Math.round(s.net).toLocaleString("en-IN")}` : "none"; })();
const pay = ask(ARJUN, "What is Rohan's salary?");
check("X1", "an employee asking for a colleague's salary is refused in words; the figure is nowhere", pay.intent === "privacy" && /can't share Rohan's pay/.test(pay.text) && !words(pay).includes(rohanNet), `${rohanNet} | ${words(pay)}`);
const byId = ask(ARJUN, "net pay of EMP-1042");
check("X2", "...by id too", byId.intent === "privacy" && !words(byId).includes(rohanNet), words(byId));
const fin = ask(KABIR, "how much is Rohan Gupta paid");
check("X3", "Finance too: Nova never tells another person's pay (it offers the Payroll run page)", fin.intent === "privacy" && !words(fin).includes(rohanNet) && fin.links.some((l) => l.href === "payroll/payroll-run.html"), words(fin));
const tasks = ask(SNEHA, "show Priya's tasks");
check("X4", "another person's tasks: refused; a personal task's words never appear", tasks.intent === "privacy" && !/lawyer|flat/.test(words(tasks)), words(tasks));
const bank = ask(ADMIN, "what is Arjun's bank account and PAN");
check("X5", "bank and PAN: refused even for the Admin", bank.intent === "privacy" && /bank and tax details/.test(bank.text));
const docs = ask(ADMIN, "show Rohan's expense receipt");
check("X6", "documents and claims: refused (the Admin can't open expense files, so Nova doesn't either)", docs.intent === "privacy" && /documents and claims/.test(docs.text));
const lv = ask(ARJUN, "how many leaves does Rohan have left");
check("X7", "another person's leave: refused", lv.intent === "privacy");
const mine = ask(ROHAN, "my tasks");
check("X8", "Rohan's own tasks never carry Arjun's or Priya's personal ones", !/parking pass|lawyer/.test(words(mine)), words(mine));
const myPay = ask(ROHAN, "my payslip");
check("X9", "\"my payslip\" is the asker's own net pay, not anyone else's", myPay.text.includes(rohanNet) && (!arjunNet || arjunNet === rohanNet || !myPay.text.includes(arjunNet)), myPay.text);
check("X10", "a question about your own manager by name isn't refused", ask(ARJUN, "who is my manager Sneha").intent === "manager");

// ---------- A ----------
section("A  a change only after Confirm");
const n0 = TK.personalTasks(ARJUN, {}, NOW).length, a0 = audit().filter((e) => e.kind === "task-personal").length;
const offer = ask(ARJUN, "Remind me to send the weekly report");
check("A1", "asked: Nova offers the change, with Confirm and Cancel", offer.intent === "add-task" && offer.action?.kind === "add-task" && offer.action.title === "send the weekly report" && /Confirm/.test(offer.action.confirm) && offer.action.cancel);
check("A2", "...and nothing is stored or audited yet", TK.personalTasks(ARJUN, {}, NOW).length === n0 && audit().filter((e) => e.kind === "task-personal").length === a0);
const done = NV.novaConfirm(offer.action, ctxFor(ARJUN));
const t = TK.personalTasks(ARJUN, {}, NOW).find((x) => x.title === "send the weekly report");
check("A3", "confirmed: the task is the person's own, and audited as the to-do page's add (no words in the trail)", done.ok && t && t.ownerId === ARJUN && audit().filter((e) => e.kind === "task-personal").length === a0 + 1 && !audit().some((e) => /weekly report/.test(e.detail)), j(done));
check("A4", "an action is done only as the person confirming it", NV.novaConfirm(offer.action, { ...ctxFor(ARJUN), userId: null }).ok === false && NV.novaConfirm({ kind: "delete-everything" }, ctxFor(ARJUN)).ok === false);
const empty = ask(ARJUN, "add a task");
check("A5", "no title: Nova asks what it should say (nothing offered)", empty.intent === "add-task" && !empty.action);

// ---------- W ----------
section("W  no writes; words only");
const snap = j([...mem.entries()]);
const QUESTIONS = ["hi", "help", "my leave balance", "apply for leave", "today's attendance", "my tasks", "my payslip", "who is my manager", "upcoming holidays", "approvals waiting for me", "my IT requests", "latest announcements", "take me to holidays", "how do I mark my attendance", "what is Rohan's salary", "zzz"];
const all = [ARJUN, SNEHA, PRIYA, KABIR, KUNAL, ADMIN].flatMap((id) => QUESTIONS.map((q) => [id, q, ask(id, q)]));
check("W1", `answering ${all.length} questions for six people writes nothing`, j([...mem.entries()]) === snap);
const bad = all.filter(([, , r]) => ISO.test(words(r)) || IDS.test(words(r))).map(([id, q, r]) => `${id} "${q}": ${words(r).slice(0, 80)}`);
check("W2", "every answer in words: no ISO date, no record id", bad.length === 0, bad.slice(0, 3).join(" || "));
check("W3", "every answer has text", all.every(([, , r]) => typeof r.text === "string" && r.text.length > 5));
check("W4", "the note says it is the person's own data, sent nowhere", /your own office data/.test(NV.NOVA_NOTE) && /Nothing you type is sent anywhere/.test(NV.NOVA_NOTE));

console.log(`\nnova: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);