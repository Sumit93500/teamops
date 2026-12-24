// NOVA's harness (msedge, headless): the assistant's button and panel. Read by meaning (words, attributes, focus, storage), never by pixels.
// usage: node nova.mjs <app dist> <repo root> <shots dir>   [ONLY=OGQPAMSRXZ]
// Clock: Fri 27 Nov 2026 10:00 IST. People: the seeded ones; the IT person (Kunal Bhatia, EMP-1106) is made by the sign-in page's IT
// shortcut, as the demo makes him (data/demo-it.js).
//   L  the IT shortcut: offered while nobody holds the role, adds Kunal once and signs him in; afterwards it names him
//   O  the button on every signed-in page (not on sign in); opens the panel with focus in the question box; Esc closes, focus back on
//      the button; the close button; the log announces (role=log, aria-live); the keyboard alone
//   G  the greeting by first name and the quick replies by role (employee, manager, HR, Finance, IT, Admin)
//   Q  answers from the person's own records: a question typed, a chip pressed, a page opened by name
//   P  PRIVACY in the panel: another person's salary and personal tasks refused, no figure or words shown
//   A  a change only after Confirm: Cancel changes nothing; Confirm adds the task (stored, audited)
//   M  the phone: the panel is a bottom sheet across the screen, closes with its button
//   S  the chat is in memory only: gone after sign out (the same person signing in again starts fresh); nothing stored
//   R  another person never sees the chat
//   X  412, 768 and 1280, light and dark: no sideways scroll, no ISO date or id in the panel; shots
//   Z  contrast of the panel's words; no page or console errors
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "LOGQPAMSRXZ";
const PORT = process.env.PORT ?? "9968";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], emp: ["Arjun Kapoor", "EMP-1105"], mgr: ["Sneha Rao", "EMP-1029"], it: ["Kunal Bhatia", "EMP-1106"], rohan: ["Rohan Gupta", "EMP-1042"] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: 900 } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${detail !== "" ? `  -> ${String(detail).slice(0, 500)}` : ""}`); };
const errs = [];
const NOW = "2026-11-27T10:00:00+05:30";
const j = JSON.stringify;
const ISO = /\b20\d\d-\d\d-\d\d\b/, IDS = /\b(?:EMP|ITR|AN|ANN|WT|PT|LV|RG|EXP)-\d+\b/;
const LANDING = { admin: "dashboard/admin.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", emp: "dashboard/employee.html", mgr: "dashboard/employee.html", it: "dashboard/employee.html", rohan: "dashboard/employee.html" };

async function make(who, { width = 1280, theme = "light" } = {}) {
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx);
  await ctx.clock.setFixedTime(new Date(NOW));
  await ctx.addInitScript(([th, w]) => {
    if (localStorage.getItem("nova:seeded")) return;
    localStorage.clear();
    localStorage.setItem("nova:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("collapsed"));
    if (w) localStorage.setItem("officeos:session", JSON.stringify({ userLabel: w[0], employeeId: w[1], signedInAt: 1790000000000 }));
    for (const id of ["EMP-1001", "EMP-1003", "EMP-1008", "EMP-1105", "EMP-1029", "EMP-1099", "EMP-1042"]) localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th }));
  }, [theme, who === "it" ? null : WHO[who] ?? null]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who };
  await go(n, who === "it" || !WHO[who] ? "auth/login.html" : LANDING[who]);
  if (who === "it") { await t.click('[data-demo-role="it"]'); await sleep(t, 700); await t.evaluate(() => document.fonts.ready); }   // the shortcut makes him
  return n;
}
const sleep = (t, ms = 300) => t.waitForTimeout(ms);
async function go(n, page, who) {
  if (who) await n.t.evaluate((w) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: w[0], employeeId: w[1], signedInAt: 1790000000000 })); }, WHO[who]);
  await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 400);
}
const path_ = (t) => new URL(t.url()).pathname;
const text = (t, sel) => t.evaluate((s) => document.querySelector(s)?.innerText.replace(/\s+/g, " ").trim() ?? null, sel);
// an open panel is shot as the screen shows it: a full-page shot resizes the window and puts the conversation back at its top
const SHOT = async (t, name) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: (await t.locator("#nova-panel").count()) === 0 }); } catch {} };
const openNova = async (t) => { if (!(await t.locator("#nova-panel").count())) { await t.click("#nova-open"); await sleep(t, 300); } };
const askNova = async (t, q) => { await t.fill("#nova-input", q); await t.press("#nova-input", "Enter"); await sleep(t, 350); };
const lastNova = (t) => t.evaluate(() => { const m = [...document.querySelectorAll('#nova-log [data-from="nova"]')].at(-1); return m ? { intent: m.dataset.intent, text: m.innerText.replace(/\s+/g, " ").trim(), chips: [...m.querySelectorAll("[data-chip]")].map((c) => c.dataset.chip) } : null; });
const firstChips = (t) => t.evaluate(() => [...document.querySelectorAll('#nova-log [data-from="nova"]')][0] ? [...document.querySelectorAll("#nova-log [data-chip]")].map((c) => c.dataset.chip) : []);
const tasksBox = (t) => t.evaluate(() => JSON.parse(localStorage.getItem("officeos:tasks") ?? "null"));

// ---------- L ----------
if (ONLY.includes("L")) {
  console.log("\n--- L. The IT shortcut ---");
  const n = await make(null);
  const tile = () => n.t.evaluate(() => { const b = document.querySelector('[data-demo-role="it"]'); return b ? [b.disabled, b.innerText.replace(/\s+/g, " ").trim()] : null; });
  const t0 = await tile();
  check("L1", "nobody holds IT yet: the IT shortcut is offered, naming who it will add", t0 && t0[0] === false && /Kunal Bhatia, added when picked/.test(t0[1]), j(t0));
  const before = await n.t.evaluate(() => JSON.parse(localStorage.getItem("officeos:users") ?? "null")?.records?.length ?? null);
  await n.t.click('[data-demo-role="it"]'); await sleep(n.t, 700);
  const after = await n.t.evaluate(() => { const b = JSON.parse(localStorage.getItem("officeos:users")); const k = b.records.filter((r) => r.role === "it"); return [b.records.length, k.map((r) => [r.id, r.name, r.department, r.designation, r.status])]; });
  check("L2", "pressed: Kunal Bhatia is added once (EMP-1106, IT, IT Engineer, active) and signed in to his landing page", j(after[1]) === j([["EMP-1106", "Kunal Bhatia", "IT", "IT Engineer", "active"]]) && path_(n.t).endsWith("dashboard/employee.html") && /Good morning, Kunal/.test(await text(n.t, "#dash-greeting") ?? ""), j([before, after, path_(n.t)]));
  await n.t.click(".topbar .avatar"); await sleep(n.t, 200); await n.t.click("[data-signout]"); await sleep(n.t, 400);
  const t1 = await tile();
  await n.t.click('[data-demo-role="it"]'); await sleep(n.t, 700);
  const again = await n.t.evaluate(() => JSON.parse(localStorage.getItem("officeos:users")).records.filter((r) => r.role === "it").length);
  check("L3", "next time the tile names him and signs him in; nobody is added twice", t1 && /Kunal Bhatia$/.test(t1[1]) && again === 1 && /Good morning, Kunal/.test(await text(n.t, "#dash-greeting") ?? ""), j([t1, again]));
  await n.ctx.close();
}

// ---------- O ----------
if (ONLY.includes("O")) {
  console.log("\n--- O. The button and the panel ---");
  const n = await make("emp");
  const pages = ["dashboard/employee.html", "leave/my-leave.html", "tasks/my-todo.html", "help/help.html", "account/my-profile.html"];
  const seen = [];
  for (const p of pages) { await go(n, p); seen.push(await n.t.locator("#nova-open").count()); }
  check("O1", "the round button is on every signed-in page", seen.every((x) => x === 1), j(seen));
  const out = await make(null);
  check("O2", "...and not on the sign-in page", path_(out.t).endsWith("auth/login.html") && (await out.t.locator("#nova-open").count()) === 0);
  await out.ctx.close();
  await go(n, "dashboard/employee.html");
  // SD2: the launcher is a fixed group (the orb and its one-time label); the orb sits inside it
  const pos = await n.t.evaluate(() => { const r = document.querySelector("#nova-open").getBoundingClientRect(); return [Math.round(window.innerWidth - r.right), Math.round(window.innerHeight - r.bottom), getComputedStyle(document.querySelector("#nova-open").closest(".nova-launch") ?? document.querySelector("#nova-open")).position]; });
  check("O3", "bottom right, fixed, named \"Ask Nova\"", pos[0] < 40 && pos[1] < 40 && pos[2] === "fixed" && (await n.t.getAttribute("#nova-open", "aria-label")) === "Ask Nova", j(pos));
  await n.t.click("#nova-open"); await sleep(n.t, 300);
  const st = await n.t.evaluate(() => ({ open: !!document.querySelector("#nova-panel"), focus: document.activeElement?.id, expanded: document.querySelector("#nova-open").getAttribute("aria-expanded"), log: [document.querySelector("#nova-log")?.getAttribute("role"), document.querySelector("#nova-log")?.getAttribute("aria-live")], width: Math.round(document.querySelector("#nova-panel").getBoundingClientRect().width) }));
  check("O4", "opened: the panel (about 440 px since SD2), focus in the question box, the button says expanded", st.open && st.focus === "nova-input" && st.expanded === "true" && st.width >= 420 && st.width <= 460, j(st));
  check("O5", "the conversation is a log that announces new answers (role=log, aria-live=polite)", j(st.log) === j(["log", "polite"]));
  check("O6", "the note says Nova answers from your own office data", /your own office data/.test(await text(n.t, "#nova-note") ?? ""));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 250);
  check("O7", "Esc closes it and focus goes back to the button", (await n.t.locator("#nova-panel").count()) === 0 && (await n.t.evaluate(() => document.activeElement?.id)) === "nova-open");
  await n.t.keyboard.press("Enter"); await sleep(n.t, 300);
  check("O8", "the keyboard alone: Enter on the button opens it again", (await n.t.locator("#nova-panel").count()) === 1 && (await n.t.evaluate(() => document.activeElement?.id)) === "nova-input");
  await n.t.click("#nova-close"); await sleep(n.t, 250);
  check("O9", "the close button closes it, focus on the button", (await n.t.locator("#nova-panel").count()) === 0 && (await n.t.evaluate(() => document.activeElement?.id)) === "nova-open");
  await n.ctx.close();
}

// ---------- G ----------
const CHIPS = {
  emp: ["My leave balance", "Apply for leave", "Today's attendance", "My tasks", "My payslip", "Who is my manager?", "Upcoming holidays", "My IT requests", "Latest announcements"],
  mgr: ["Approvals waiting for me", "My leave balance", "Apply for leave", "Today's attendance", "My tasks", "My payslip", "Upcoming holidays", "Latest announcements"],
  hr: ["Approvals waiting for me", "Take me to Leave approvals", "Latest announcements", "My leave balance", "Today's attendance", "My tasks", "Upcoming holidays"],
  fin: ["Approvals waiting for me", "Take me to Payroll run", "Take me to Expenses", "My payslip", "My leave balance", "Today's attendance", "My tasks"],
  it: ["Take me to IT requests", "My IT requests", "My tasks", "Today's attendance", "My leave balance", "Upcoming holidays", "Latest announcements"],
  admin: ["Approvals waiting for me", "Take me to Users", "Take me to Settings", "Latest announcements", "My tasks", "Upcoming holidays"],
};
if (ONLY.includes("G")) {
  console.log("\n--- G. Greeting and quick replies by role ---");
  for (const who of Object.keys(CHIPS)) {
    const n = await make(who);
    await openNova(n.t);
    const g = await lastNova(n.t);
    check(`G1.${who}`, `${WHO[who][0]}: greeted by first name`, g?.text.startsWith(`Good morning, ${WHO[who][0].split(" ")[0]}.`), g?.text);
    check(`G2.${who}`, `${WHO[who][0]}: the quick replies of the role`, j(g?.chips) === j(CHIPS[who]), j(g?.chips));
    await n.ctx.close();
  }
}

// ---------- Q ----------
if (ONLY.includes("Q")) {
  console.log("\n--- Q. Answers ---");
  const n = await make("emp");
  await n.t.evaluate(() => localStorage.setItem("officeos:tasks", JSON.stringify({ version: 1, nextPersonal: 2, nextWork: 1, nextNotice: 1, notices: [], work: [],
    personal: [{ id: "PT-1", ownerId: "EMP-1105", title: "Collect the new badge", notes: "", status: "pending", dueDate: "2026-11-27", priority: "normal", createdAt: "2026-11-20T04:30:00.000Z", doneAt: null }] })));
  await go(n, "dashboard/employee.html");
  await openNova(n.t);
  await askNova(n.t, "my tasks");
  check("Q0", "the answer is the asker's own: Arjun's task due today, by name", /Collect the new badge: due today/.test((await lastNova(n.t)).text), (await lastNova(n.t)).text);
  await askNova(n.t, "What is my leave balance?");
  const lb = await lastNova(n.t);
  check("Q1", "typed: the leave balance in words, with the pages to open", lb.intent === "leave-balance" && /Casual leave: \d+ days? left/.test(lb.text) && (await n.t.locator('#nova-log a[href="/pages/leave/apply-leave.html"]').count()) >= 1, lb.text);
  await n.t.locator('#nova-log [data-chip="Upcoming holidays"]').last().click(); await sleep(n.t, 350);
  const hd = await lastNova(n.t);
  check("Q2", "a chip pressed: the next holidays, dated in words", hd.intent === "holidays" && /\d{1,2} [A-Z][a-z]{2} 20\d\d/.test(hd.text) && !ISO.test(hd.text), hd.text);
  await askNova(n.t, "who is my manager");
  check("Q3", "the manager: Sneha Rao", /Your manager is Sneha Rao/.test((await lastNova(n.t)).text));
  await askNova(n.t, "take me to my payslips");
  check("Q4", "a page by name: opened (through the router), the panel still open", path_(n.t).endsWith("payroll/payslips.html") && (await n.t.locator("#nova-panel").count()) === 1, path_(n.t));
  await askNova(n.t, "purple flying spreadsheet");
  const fb = await lastNova(n.t);
  check("Q5", "anything else: a polite fallback with chips", fb.intent === "fallback" && /Sorry/.test(fb.text) && fb.chips.length > 0, j(fb));
  const seen = await n.t.evaluate(() => { const log = document.querySelector("#nova-log").getBoundingClientRect(); const m = [...document.querySelectorAll("#nova-log [data-from]")].at(-1).getBoundingClientRect();
    return [Math.round(m.bottom), Math.round(log.bottom), document.querySelector("#nova-log").scrollHeight > document.querySelector("#nova-log").clientHeight]; });
  check("Q6", "a long conversation scrolls inside the panel and the newest answer is in view", seen[2] && seen[0] <= seen[1] + 1, j(seen));
  await n.ctx.close();
}

// ---------- P ----------
if (ONLY.includes("P")) {
  console.log("\n--- P. Privacy in the panel ---");
  const n = await make("emp");
  await n.t.evaluate(() => localStorage.setItem("officeos:tasks", JSON.stringify({ version: 1, nextPersonal: 2, nextWork: 1, nextNotice: 1, notices: [], work: [],
    personal: [{ id: "PT-1", ownerId: "EMP-1042", title: "Interview at the other company", notes: "", status: "pending", dueDate: "2026-11-30", priority: "normal", createdAt: "2026-11-20T04:30:00.000Z", doneAt: null }] })));
  await go(n, "dashboard/employee.html");
  await openNova(n.t);
  await askNova(n.t, "What is Rohan's salary?");
  const s = await lastNova(n.t);
  check("P1", "an employee asking for a colleague's salary: refused in words, no amount anywhere in the panel", s.intent === "privacy" && /can't share Rohan's pay/.test(s.text) && !/₹/.test(await text(n.t, "#nova-log")), s.text);
  await askNova(n.t, "show Rohan's tasks");
  check("P2", "another person's tasks: refused, the personal task's words nowhere", (await lastNova(n.t)).intent === "privacy" && !/Interview at the other/.test(await text(n.t, "#nova-panel")));
  await go(n, "dashboard/employee.html", "rohan");
  await openNova(n.t);
  await askNova(n.t, "my tasks");
  check("P3", "the owner, asking about their own tasks, does get them", /Interview at the other company|open task/.test((await lastNova(n.t)).text));
  await n.ctx.close();
}

// ---------- A ----------
if (ONLY.includes("A")) {
  console.log("\n--- A. A change only after Confirm ---");
  const n = await make("emp");
  await openNova(n.t);
  const count = async () => ((await tasksBox(n.t))?.personal ?? []).filter((x) => x.ownerId === "EMP-1105").length;
  const c0 = await count();
  await askNova(n.t, "Remind me to book the train tickets");
  check("A1", "asked: Confirm and Cancel offered, nothing stored yet", (await n.t.locator("#nova-confirm").count()) === 1 && (await n.t.locator("#nova-cancel").count()) === 1 && (await count()) === c0);
  await SHOT(n.t, "a-confirm");
  await n.t.click("#nova-cancel"); await sleep(n.t, 300);
  check("A2", "Cancel: nothing changed, and Nova says so; the buttons are gone", (await count()) === c0 && /nothing was changed/.test((await lastNova(n.t)).text) && (await n.t.locator("#nova-confirm").count()) === 0);
  await askNova(n.t, "Remind me to book the train tickets");
  await n.t.click("#nova-confirm"); await sleep(n.t, 400);
  const audit = await n.t.evaluate(() => (JSON.parse(localStorage.getItem("officeos:audit-trail") ?? "{\"events\":[]}").events ?? []).filter((e) => e.kind === "task-personal").length);
  check("A3", "Confirm: the task is stored as the person's own and audited", (await count()) === c0 + 1 && ((await tasksBox(n.t)).personal.some((x) => x.title === "book the train tickets")) && audit >= 1 && /Added/.test((await lastNova(n.t)).text));
  await go(n, "tasks/my-todo.html");
  check("A4", "it is on My to-do", (await text(n.t, "#todo-sections") ?? "").includes("book the train tickets"));
  await n.ctx.close();
}

// ---------- M ----------
if (ONLY.includes("M")) {
  console.log("\n--- M. The phone ---");
  const n = await make("emp", { width: 412 });
  await openNova(n.t);
  const r = await n.t.evaluate(() => { const b = document.querySelector("#nova-panel").getBoundingClientRect(); return [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height), window.innerWidth, window.innerHeight]; });
  // ROUNDC (NV2): the phone panel is a bottom sheet (full width, flush with the bottom, most of the height), not the whole screen
  check("M1", "the panel is a bottom sheet across the screen", r[0] === 0 && r[2] === r[4] && r[1] + r[3] === r[5] && r[3] >= r[5] * 0.8, j(r));
  await n.t.click("#nova-close"); await sleep(n.t, 250);
  check("M2", "its close button closes it; the round button is back", (await n.t.locator("#nova-panel").count()) === 0 && (await n.t.locator("#nova-open").isVisible()));
  await n.ctx.close();
}

// ---------- S ----------
if (ONLY.includes("S")) {
  console.log("\n--- S. In memory only, gone on sign out ---");
  const n = await make("emp");
  await openNova(n.t);
  await askNova(n.t, "My secret question about my leave balance");
  const keysBefore = await n.t.evaluate(() => Object.keys(localStorage).filter((k) => localStorage.getItem(k).includes("secret question")));
  check("S1", "nothing of the chat is stored", keysBefore.length === 0, j(keysBefore));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 200);
  await n.t.click(".topbar .avatar"); await sleep(n.t, 200);
  await n.t.click("[data-signout]"); await sleep(n.t, 400);
  check("S2", "signed out: on the sign-in page, no button", path_(n.t).endsWith("auth/login.html") && (await n.t.locator("#nova-open").count()) === 0);
  // the same person signs in again in the same tab (the app's own sign-in, no reload)
  await n.t.fill("#email", "arjun.kapoor@northwind.com").catch(() => {});
  await n.t.fill("#password", "Northwind@2026").catch(() => {});
  await n.t.locator('form button[type="submit"]').first().click().catch(() => {}); await sleep(n.t, 900);
  const inApp = !path_(n.t).endsWith("auth/login.html");
  await openNova(n.t);
  const msgs = await n.t.evaluate(() => [...document.querySelectorAll("#nova-log [data-from]")].map((m) => m.dataset.from));
  check("S3", "signed in again: the chat starts fresh (only Nova's greeting)", inApp && j(msgs) === j(["nova"]) && !(await text(n.t, "#nova-log")).includes("secret question"), j([inApp, msgs]));
  await n.ctx.close();
}

// ---------- R ----------
if (ONLY.includes("R")) {
  console.log("\n--- R. Nobody sees another person's chat ---");
  const n = await make("emp");
  await openNova(n.t);
  await askNova(n.t, "Arjun's private question about holidays");
  // another person signed in in this tab (the session changes without a sign out)
  await n.t.evaluate((w) => localStorage.setItem("officeos:session", JSON.stringify({ userLabel: w[0], employeeId: w[1], signedInAt: 1790000000000 })), WHO.hr);
  await n.t.evaluate(() => window.dispatchEvent(new StorageEvent("storage", { key: "officeos:session" }))); await sleep(n.t, 400);
  await openNova(n.t);
  const log = await text(n.t, "#nova-log");
  check("R1", "Priya, signed in after Arjun in the same tab, sees none of his chat; she is greeted by name", !/private question/.test(log ?? "") && /Good morning, Priya/.test(log ?? ""), log);
  await n.ctx.close();
}

// ---------- X ----------
const STATES = [
  ["closed", "emp", async () => {}],
  ["open", "emp", async (n) => { await openNova(n.t); }],
  ["answers", "emp", async (n) => { await openNova(n.t); await askNova(n.t, "my leave balance"); await askNova(n.t, "What is Rohan's salary?"); }],
  ["confirm", "emp", async (n) => { await openNova(n.t); await askNova(n.t, "Remind me to renew my passport"); }],
  ["it", "it", async (n) => { await openNova(n.t); await askNova(n.t, "my IT requests"); }],
  ["admin", "admin", async (n) => { await openNova(n.t); await askNova(n.t, "approvals waiting for me"); }],
];
let screens = 0;
if (ONLY.includes("X")) {
  console.log("\n--- X. Widths and themes ---");
  for (const [w, theme] of [[412, "light"], [768, "light"], [1280, "light"], [412, "dark"], [768, "dark"], [1280, "dark"]]) {
    const bad = [], words = [];
    for (const [name, who, setup] of STATES) {
      const n = await make(who, { width: w, theme });
      try { await setup(n); } catch (e) { bad.push(`${name}: ${String(e.message).split("\n")[0]}`); }
      const r = await n.t.evaluate(() => ({ page: document.documentElement.scrollWidth <= window.innerWidth + 1, panel: (() => { const p = document.querySelector("#nova-panel"); return !p || p.scrollWidth <= p.clientWidth + 1; })() }));
      if (!r.page || !r.panel) bad.push(`${name} ${j(r)}`);
      const said = (await text(n.t, "#nova-panel")) ?? "";
      if (ISO.test(said) || IDS.test(said)) words.push(`${name}: ${said.match(ISO)?.[0] ?? said.match(IDS)?.[0]}`);
      await SHOT(n.t, `x-nova-${name}-${who}-${w}-${theme}`);
      screens += 1;
      await n.ctx.close();
    }
    check(`X1.${w}.${theme}`, `${w}px ${theme}: ${STATES.length} states, no sideways scroll in the page or the panel`, bad.length === 0, bad.join(" | "));
    check(`X2.${w}.${theme}`, `${w}px ${theme}: no ISO date or record id in the panel`, words.length === 0, words.join(" | "));
  }
  console.log(`screens shot: ${screens}`);
}

// ---------- Z ----------
if (ONLY.includes("Z")) {
  console.log("\n--- Z. Contrast ---");
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  for (const theme of ["light", "dark"]) {
    const n = await make("emp", { theme });
    await openNova(n.t); await askNova(n.t, "my leave balance"); await askNova(n.t, "Remind me to renew my passport");
    const pairs = await n.t.evaluate(() => {
      const rgba = (css) => { const c = String(css).trim(); let m = /^color\(srgb ([\d.e-]+) ([\d.e-]+) ([\d.e-]+)(?: \/ ([\d.]+))?\)$/.exec(c); if (m) return [+m[1] * 255, +m[2] * 255, +m[3] * 255, m[4] === undefined ? 1 : +m[4]];
        m = /^rgba?\(([^)]+)\)$/.exec(c); if (m) { const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); return [p[0], p[1], p[2], p[3] ?? 1]; } return [0, 0, 0, 1]; };
      const bgOf = (el) => { const layers = []; for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] >= 1) break; } }
        let out = [255, 255, 255]; for (const [r, g, b, a] of layers.reverse()) out = [r * a + out[0] * (1 - a), g * a + out[1] * (1 - a), b * a + out[2] * (1 - a)]; return out; };
      return [...document.querySelectorAll("#nova-panel h2, #nova-note, .nova-msg__text, .nova-msg__items li, .nova-link, .nova-chip, #nova-confirm, #nova-cancel, #nova-input")].map((e) => [e.id || e.className, rgba(getComputedStyle(e).color).slice(0, 3), bgOf(e)]);
    });
    const low = pairs.filter(([, f, b]) => ratio(f, b) < 4.5).map(([s, f, b]) => `${s} ${ratio(f, b).toFixed(2)}`);
    check(`Z1.${theme}`, `${theme}: every word in the panel reaches 4.5:1 (${pairs.length} read)`, pairs.length >= 12 && low.length === 0, j(low));
    await n.ctx.close();
  }
}

console.log("\n--- Errors ---");
check("Z9", "no page or console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
console.log(`\nnova: passed ${passed}, failed ${failed}`);
await browser.close();
stop();
process.exit(failed ? 1 : 0);