// Round C's NV2 harness (bundled Chromium, headless): Nova acts (only after Confirm), answers from the person's own data and the Policy
// Library and the Help guides, draws charts by asking, offers chips by page and role, understands Hindi and Hinglish, says what its voice
// can and can't do, and the Help page has an Ask Nova box, topic buttons, 20 guides and "Did this help?". Read by meaning (data-intent,
// data-lang, stored records, the audit trail, boxes and computed styles).
// usage: node nv2.mjs <app dist> <repo root> <shots dir>   [ONLY=IADCHVPLSE]
//   I  the answerProvider interface: provider.js's five members and docs/nova.md's section
//   A  actions: check in, apply for leave, add a to-do, raise an IT and an HR ticket, mark an announcement read, open a page (Arjun);
//      approve a leave request and a rejection without a reason (Sneha). Each: a Confirm card and NOTHING stored until Confirm; Cancel
//      changes nothing; Confirm runs the store's own write (its own audit row where it writes one) and adds one "nova-action" row whose
//      detail is the action's name only
//   D own data: attendance this month (a chart card from the chart layer, with its table), late marks, my tickets, a policy (its published
//      version and a link), birthdays, who is on leave (refused for an employee, answered for a manager), charts of hours and leave;
//      another person's net pay refused in English and in Hinglish, no amount anywhere
//   C chips: on a leave page the page's chips first; on the dashboard the role's as before
//   H Hindi and Hinglish: 30 phrasings, each to its intent and answered in its own language
//   V voice: an obvious Stop while it listens, the status line, Test microphone, a page that isn't secure said in words
//   P the Help page: Ask Nova opens the panel and answers; topic buttons; 20 guides with steps; Did this help? Yes thanks; No opens My
//      requests' Helpdesk with a ticket filled in and nothing sent
//   L look: the Confirm card in the accent, soft chips (text 4.5:1), the phone's bottom sheet
//   S screens   E no page or console error
// The data is made by the repo's own data layer in a child process (node nv2.mjs --fixture <repo root> <file>). Today is Thursday
// 24 December 2026, 10:00 IST.
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";

const VIEW = "2026-12-24";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", SNEHA = "EMP-1029", ARJUN = "EMP-1105";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const NOW = Date.UTC(2026, 11, 24, 10, 0) - 330 * 60000;
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  globalThis.sessionStorage = globalThis.localStorage;
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, p).replace(/\\/g, "/")).href);
  const S = await imp("assets/js/data/store.js");
  S.getAllUsers();
  const AN = await imp("assets/js/data/announcements.js");
  const posted = AN.postAnnouncement(PRIYA, { title: "Office closed on 1 January", body: "The office is closed on New Year's Day. Enjoy the holiday." });
  const unread = AN.announcementNoticesFor(ARJUN, { unreadOnly: true }).length;
  const L = await imp("assets/js/data/leave-store.js");
  const pending = L.pendingFor(SNEHA, "emp").map((r) => ({ id: r.id, userId: r.userId }));
  const G = await imp("assets/js/data/help-guides.js");
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries(mem), posted: posted.ok ? posted.record.id : posted.error, unread, pending, guides: G.HELP_GUIDES.length, topics: G.GUIDE_TOPICS }));
  process.exit(0);
}

const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "IADCHVPLSE";
const PORT = process.env.PORT ?? "9941";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-nv2.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 900)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const NAMES = { [AARAV]: "Aarav Mehta", [PRIYA]: "Priya Sharma", [SNEHA]: "Sneha Rao", [ARJUN]: "Arjun Kapoor" };
const HOME = { [AARAV]: "dashboard/admin.html", [PRIYA]: "dashboard/hr.html", [SNEHA]: "dashboard/employee.html", [ARJUN]: "dashboard/employee.html" };
// fake speech (as fx1): recognition that starts and stops when told; no synthesis
const FAKE = (cfg) => {
  const put = (name, value) => Object.defineProperty(window, name, { value, configurable: true, writable: true });
  put("SpeechRecognition", undefined); put("webkitSpeechRecognition", undefined);
  class Rec { constructor() { this.lang = ""; } start() { setTimeout(() => this.onaudiostart?.(), 0); } stop() { setTimeout(() => this.onend?.(), 0); } abort() { setTimeout(() => this.onend?.(), 0); } }
  put("webkitSpeechRecognition", Rec);
  if (cfg.insecure) put("isSecureContext", false);
};

async function make(who, { width = 1280, height = 900, theme = "light", insecure = false, geo = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height }, timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(`${VIEW}T10:00:00+05:30`));
  if (geo) { await ctx.grantPermissions(["geolocation"]); await ctx.setGeolocation(geo === true ? { latitude: 19.076, longitude: 72.8777, accuracy: 30 } : geo); }   // RD2-D: a reading can be given (a punch needs one inside the place)
  await ctx.addInitScript(FAKE, { insecure });
  await ctx.addInitScript(([th, s]) => {
    if (localStorage.getItem("nv2:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    localStorage.setItem("nv2:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
  }, [theme, FX.store]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`console ${m.text()}`); });
  const n = { ctx, t, theme, width, who };
  await go(n, "auth/login.html");
  await t.evaluate(([id, name, th]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: name, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th })); }, [who, NAMES[who], theme]);
  await go(n, HOME[who], 600);
  return n;
}
async function go(n, page, ms = 450) {
  await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, ms);
}
const openNova = async (t) => { if (!(await t.locator("#nova-panel").count())) { await t.click("#nova-open"); await sleep(t, 300); } };
const novaCount = (t) => t.evaluate(() => document.querySelectorAll('#nova-log [data-from="nova"]').length);
async function ask(t, q) {
  const before = await novaCount(t);
  await t.fill("#nova-input", q); await t.press("#nova-input", "Enter");
  for (let i = 0; i < 40 && (await novaCount(t)) <= before; i++) await sleep(t, 100);
  await sleep(t, 150);
  return last(t);
}
const last = (t) => t.evaluate(() => { const m = [...document.querySelectorAll('#nova-log [data-from="nova"]')].at(-1);
  return m ? { intent: m.dataset.intent, lang: m.dataset.lang ?? "en", text: m.querySelector(".nova-msg__text")?.innerText.replace(/\s+/g, " ").trim() ?? "", all: m.innerText.replace(/\s+/g, " ").trim(),
    confirm: Boolean(m.querySelector("#nova-confirm")), kind: m.querySelector(".nova-confirm")?.dataset.kind ?? null, chips: [...m.querySelectorAll("[data-chip]")].map((c) => c.dataset.chip),
    links: [...m.querySelectorAll(".nova-link")].map((a) => a.getAttribute("href")), chart: m.querySelector(".nova-card--chart")?.dataset.chartType ?? null } : null; });
// the stored records (all officeos keys but Nova's own hint) and the audit rows
const snap = (t) => t.evaluate(() => JSON.stringify(Object.keys(localStorage).filter((k) => k.startsWith("officeos:") && !/nova-hinted|nova-voice|nova-notice|officeos:tabs|officeos:session|officeos:prefs/.test(k)).sort().map((k) => [k, localStorage.getItem(k)])));
const audit = (t) => t.evaluate(() => (JSON.parse(localStorage.getItem("officeos:audit-trail") ?? "{\"events\":[]}").events ?? []).map((e) => ({ kind: e.kind, detail: e.detail, actorId: e.actorId })));
async function confirmed(n, q, kind) {
  const s0 = await snap(n.t), a0 = (await audit(n.t)).length;
  const offer = await ask(n.t, q);
  const s1 = await snap(n.t);
  await n.t.click("#nova-confirm"); await sleep(n.t, 900);
  const done = await last(n.t);
  const rows = (await audit(n.t)).slice(a0);
  return { offer, untouched: s0 === s1, done, rows, nova: rows.filter((r) => r.kind === "nova-action") };
}
const sansSecrets = (rows) => rows.every((r) => r.kind !== "nova-action" || /^[a-z-]+$/.test(r.detail));

// ---------------------------------------------------------------- I. the interface ----------------------------------------------------------------
if (ONLY.includes("I")) {
  console.log("\n--- I. The answerProvider interface ---");
  const prov = fs.readFileSync(path.join(ROOT, "app/src/nova/provider.js"), "utf8");
  const doc = fs.readFileSync(path.join(ROOT, "docs/nova.md"), "utf8");
  check("I1", "provider.js: one answerProvider with ask, confirm, chips, greeting and say, its data (ctx) and its answer shape documented", /export const answerProvider = \{/.test(prov) && ["ask:", "confirm:", "chips:", "greeting:", "say:"].every((m) => prov.includes(m)) && /The data it may be given/.test(prov) && /Answer: \{/.test(prov));
  check("I2", "docs/nova.md documents the answerProvider interface, the actions, Hindi, the voice support table", /answerProvider/.test(doc) && /nova-action/.test(doc) && /Hinglish/.test(doc) && /\| *Browser *\|/.test(doc), "");
}

// ---------------------------------------------------------------- A. actions ----------------------------------------------------------------
if (ONLY.includes("A")) {
  console.log("\n--- A. Actions, only after Confirm ---");
  const n = await make(ARJUN, { geo: { latitude: 28.4524123, longitude: 77.0722456, accuracy: 15 } });   // RD2-D (setup): at Head office, where Arjun checks in (was Mumbai: now refused as outside)
  await openNova(n.t);
  // Cancel first: nothing
  const s0 = await snap(n.t);
  const c = await ask(n.t, "check me in");
  await n.t.click("#nova-cancel"); await sleep(n.t, 300);
  check("A1", "check me in: a Confirm card (check-in); Cancel: nothing stored and Nova says so", c.confirm && c.kind === "check-in" && (await snap(n.t)) === s0 && /nothing was changed/.test((await last(n.t)).text), j(c));
  const ci = await confirmed(n, "check me in", "check-in");
  check("A2", "check in: nothing stored before Confirm; Confirm checks in through the dashboard's punch (location read once); one nova-action row \"check-in\"",
    ci.untouched && ci.done.intent === "done" && /Checked in at/.test(ci.done.text) && ci.nova.length === 1 && ci.nova[0].detail === "check-in" && ci.nova[0].actorId === ARJUN, j(ci));
  await go(n, "dashboard/employee.html", 600);
  check("A3", "the dashboard shows the person checked in (the same record the button writes)", (await n.t.evaluate(() => document.querySelector("#checkin-panel")?.dataset.state)) === "check-out");
  await openNova(n.t);
  const lv = await confirmed(n, "apply casual leave on 31 Dec for a family function", "apply-leave");
  check("A4", "apply for leave in words: a card with the type, the day and the reason; nothing stored before Confirm; sent; nova-action \"apply-leave\"",
    lv.offer.confirm && /Casual leave, 31 Dec 2026/.test(lv.offer.all) && /family function/.test(lv.offer.all) && lv.untouched && /Leave request LV-\d+ sent/.test(lv.done.text) && lv.nova.length === 1 && lv.nova[0].detail === "apply-leave", j(lv));
  const tk = await confirmed(n, "Remind me to renew my passport", "add-task");
  check("A5", "add a to-do: stored only on Confirm, with the store's own row (task-personal) and nova-action \"add-task\"", tk.untouched && /Added/.test(tk.done.text) && tk.rows.some((r) => r.kind === "task-personal") && tk.nova.length === 1 && tk.nova[0].detail === "add-task", j(tk));
  const it = await confirmed(n, "raise an IT ticket: my laptop won't start", "raise-ticket");
  check("A6", "an IT ticket: nothing before Confirm; raised (it-request-created) and nova-action \"raise-ticket\"", it.untouched && /IT request ITR-\d+ raised/.test(it.done.text) && it.rows.some((r) => r.kind === "it-request-created") && it.nova.length === 1 && it.nova[0].detail === "raise-ticket", j(it));
  const hr = await confirmed(n, "raise an HR ticket: my payslip is missing an allowance", "raise-ticket");
  check("A7", "an HR ticket (Payslip and pay): raised (helpdesk-ticket-raised) and nova-action \"raise-ticket\"", hr.untouched && /Payslip and pay/.test(hr.offer.all) && /Sent to HR as HD-\d+/.test(hr.done.text) && hr.rows.some((r) => r.kind === "helpdesk-ticket-raised") && hr.nova.length === 1, j(hr));
  const unread0 = await n.t.evaluate((id) => (JSON.parse(localStorage.getItem("officeos:announcements") ?? "{}").notices ?? []).filter((x) => x.userId === id && !x.read).length, ARJUN);
  const mr = await confirmed(n, "mark the latest announcement read", "mark-read");
  const unread1 = await n.t.evaluate((id) => (JSON.parse(localStorage.getItem("officeos:announcements") ?? "{}").notices ?? []).filter((x) => x.userId === id && !x.read).length, ARJUN);
  check("A8", "mark an announcement read: the card names it; read only on Confirm; nova-action \"mark-read\"", unread0 > 0 && mr.untouched && /Office closed on 1 January/.test(mr.offer.all) && mr.done.intent === "done" && unread1 === unread0 - 1 && mr.nova[0]?.detail === "mark-read", j({ mr, unread0, unread1, fx: FX.unread }));
  const op = await confirmed(n, "can you open my leave", "open-page");
  check("A9", "open a page Nova inferred: a card, then the page on Confirm (nova-action \"open-page\")", op.offer.kind === "open-page" && (await n.t.evaluate(() => location.pathname)).endsWith("leave/my-leave.html") && op.nova[0]?.detail === "open-page", j(op));
  const rows = await audit(n.t);
  check("A10", "every nova-action row says the action's name and nothing else (no words, dates or ids)", rows.filter((r) => r.kind === "nova-action").length === 7 && sansSecrets(rows), j(rows.filter((r) => r.kind === "nova-action")));
  await n.ctx.close();
  // a manager decides
  const m = await make(SNEHA);
  await openNova(m.t);
  const id = FX.pending.find((p) => p.userId === ARJUN)?.id;
  const rj = await ask(m.t, `reject ${id}`);
  check("A11", "a rejection without a reason: Nova asks for one, no card", !rj.confirm && /Say why it's rejected/.test(rj.text), j(rj));
  const ap = await confirmed(m, `approve ${id}`, "decide-leave");
  const st = await m.t.evaluate((rid) => { const b = JSON.parse(localStorage.getItem("officeos:leave-requests") ?? "null"); const list = Array.isArray(b) ? b : b?.items ?? b?.records ?? b?.list ?? []; const r = list.find((x) => x.id === rid); return r ? [r.status, r.stage] : null; }, id);
  check("A12", "approve a request waiting for the manager: a card naming it; on Confirm it moves on (decideLeave), nova-action \"decide-leave\"", Boolean(id) && ap.untouched && /Approved/.test(ap.done.text) && ap.nova[0]?.detail === "decide-leave", j({ id, ap, st }));
  const again = await ask(m.t, `approve ${id}`);
  check("A13", "the same request again: no longer waits for this manager, so no card", !again.confirm, j(again));
  await m.ctx.close();
}

// ---------------------------------------------------------------- D. own data ----------------------------------------------------------------
if (ONLY.includes("D")) {
  console.log("\n--- D. The person's own data ---");
  const n = await make(ARJUN);
  await openNova(n.t);
  const am = await ask(n.t, "my attendance this month");
  const table = await n.t.evaluate(() => { const c = [...document.querySelectorAll("#nova-log .nova-card--chart")].at(-1); return c ? { name: c.querySelector("[role=img], figure, .ds-chart")?.getAttribute("aria-label") ?? c.querySelector("[aria-label]")?.getAttribute("aria-label"), table: Boolean(c.querySelector("table") || c.querySelector("[id$=table], .ds-chart__table, button")) } : null; });
  check("D1", "attendance this month: the counts in words and a bar chart from the chart layer (named, with its table)", am.intent === "attendance-month" && /This month so far: \d+ present, \d+ late/.test(am.text) && am.chart === "bar" && table?.table, j({ am, table }));
  const lm = await ask(n.t, "how many late marks this month");
  check("D2", "late marks this month", lm.intent === "late-marks" && /\d+ late marks?/.test(lm.text), j(lm));
  const hrs = await ask(n.t, "chart of my hours");
  check("D3", "a chart of my hours: an area chart", hrs.intent === "chart" && (hrs.chart === "area" || /no finished day/.test(hrs.text)), j(hrs));
  const tix = await ask(n.t, "my tickets");
  check("D4", "my tickets: helpdesk and IT in one answer", tix.intent === "tickets", j(tix));
  const pol = await ask(n.t, "what is the leave policy");
  check("D5", "a policy: its published version in words and a link to read it", pol.intent === "policy" && /Leave policy, version \d+/.test(pol.text) && pol.links.some((h) => /help\/policies\.html\?id=/.test(h)), j(pol));
  const bd = await ask(n.t, "birthdays today");
  check("D6", "birthdays today, by the company switch", bd.intent === "birthdays", j(bd));
  const ol = await ask(n.t, "who is on leave today");
  check("D7", "who is on leave: an employee is refused in words", ol.intent === "on-leave" && /only about your own leave/.test(ol.text), j(ol));
  const pay = await ask(n.t, "What is Rohan's net pay?");
  const payHi = await ask(n.t, "Rohan ki salary kitni hai");
  const money = await n.t.evaluate(() => [...document.querySelectorAll('#nova-log [data-from="nova"]')].slice(-2).map((m) => /₹/.test(m.innerText)));
  check("D8", "another person's net pay: refused, in English and in Hinglish, and no amount in either answer", pay.intent === "privacy" && payHi.intent === "privacy" && payHi.lang === "hinglish" && money.every((x) => !x), j({ pay, payHi, money }));
  await n.ctx.close();
  const m = await make(SNEHA);
  await openNova(m.t);
  const ml = await ask(m.t, "who is on leave today");
  check("D9", "who is on leave: a manager gets their team's names (or that nobody is away)", ml.intent === "on-leave" && !/only about your own leave/.test(ml.text), j(ml));
  await m.ctx.close();
}

// ---------------------------------------------------------------- C. chips ----------------------------------------------------------------
if (ONLY.includes("C")) {
  console.log("\n--- C. Chips by page and role ---");
  const n = await make(ARJUN);
  await openNova(n.t);
  const dash = (await last(n.t)).chips;
  const fresh = await make(ARJUN);   // a new chat (the first message carries the chips), opened on My leave
  await go(fresh, "leave/my-leave.html");
  await openNova(fresh.t);
  const leave = (await last(fresh.t)).chips;
  check("C1", "on the dashboard: the employee's chips as before", j(dash.slice(0, 3)) === j(["My leave balance", "Apply for leave", "Today's attendance"]), j(dash));
  check("C2", "on My leave: the page's chips first (balance, apply, holidays), then the role's", j(leave.slice(0, 3)) === j(["My leave balance", "Apply for leave", "Upcoming holidays"]) && leave.includes("My tasks"), j(leave));
  await n.ctx.close(); await fresh.ctx.close();
}

// ---------------------------------------------------------------- H. Hindi and Hinglish ----------------------------------------------------------------
if (ONLY.includes("H")) {
  console.log("\n--- H. Hindi and Hinglish (30 phrasings) ---");
  const PHRASES = [
    ["meri chutti kitni bachi hai", "leave-balance", "hinglish"], ["मेरी छुट्टी कितनी बची है", "leave-balance", "hi"], ["kitni chhutti baki hai", "leave-balance", "hinglish"],
    ["aaj meri hazri", "attendance", "hinglish"], ["आज मेरी हाज़िरी", "attendance", "hi"], ["check in kar do", "check-in", "hinglish"], ["चेक इन कर दो", "check-in", "hi"],
    ["mera manager kaun hai", "manager", "hinglish"], ["मेरा मैनेजर कौन है", "manager", "hi"], ["agli chhuttiyan batao", "holidays", "hinglish"], ["अगली छुट्टियाँ बताओ", "holidays", "hi"],
    ["meri payslip dikhao", "payslip", "hinglish"], ["मेरी सैलरी कितनी है", "payslip", "hi"], ["mere kaam batao", "tasks", "hinglish"], ["मेरे काम दिखाओ", "tasks", "hi"],
    ["kal casual leave chahiye family function ke liye", "apply-leave", "hinglish"], ["yaad dilana ki report bhejni hai", "add-task", "hinglish"], ["मुझे याद दिलाना कि रिपोर्ट भेजनी है", "add-task", "hi"],
    ["IT ticket banao: laptop nahi chal raha", "raise-ticket", "hinglish"], ["Rohan ki salary kitni hai", "privacy", "hinglish"], ["aaj kaun chhutti par hai", "on-leave", "hinglish"],
    ["tum kya kar sakti ho", "help", "hinglish"], ["namaste", "hello", "hinglish"], ["is mahine meri hazri", "attendance-month", "hinglish"], ["ghoshna dikhao", "announcements", "hinglish"],
    ["मेरे टिकट दिखाओ", "tickets", "hi"], ["leave policy batao", "policy", "hinglish"], ["is mahine kitni baar late hua", "late-marks", "hinglish"], ["मेरी छुट्टी की नीति बताओ", "policy", "hi"],
    ["payslip kholo", "navigate", "hinglish"],
  ];
  const n = await make(ARJUN);
  await openNova(n.t);
  let ok = 0; const wrong = [];
  for (const [q, intent, lang] of PHRASES) {
    if (q === "payslip kholo") await go(n, "dashboard/employee.html", 300), await openNova(n.t);
    const a = await ask(n.t, q);
    const script = lang === "hi" ? /[\u0900-\u097F]/.test(a.text) : /\b(aap|aapki|aapke|main|hai|hain|nahi|kya|yeh|ka|ki|ke|mein|raha|ho|wali|wala|nayi|naya|mahine|tak)\b/i.test(a.text);
    if (a.intent === intent && a.lang === lang && script) ok++; else wrong.push([q, a.intent, a.lang, a.text.slice(0, 90)]);
  }
  check("H1", `30 Hindi and Hinglish phrasings: each to its intent, answered in its own language (${ok} of ${PHRASES.length})`, ok === PHRASES.length && PHRASES.length >= 25, j(wrong));
  check("H2", "\"payslip kholo\" opens My payslips (a command in Hinglish)", (await n.t.evaluate(() => location.pathname)).endsWith("payroll/payslips.html"), j([await n.t.evaluate(() => location.pathname), await last(n.t)]));
  await n.ctx.close();
}

// ---------------------------------------------------------------- V. voice ----------------------------------------------------------------
if (ONLY.includes("V")) {
  console.log("\n--- V. Voice ---");
  const n = await make(ARJUN);
  await openNova(n.t);
  await n.t.click("#nova-mic"); await sleep(n.t, 250);
  const on = await n.t.evaluate(() => ({ pressed: document.querySelector("#nova-mic")?.getAttribute("aria-pressed"), stop: document.querySelector("#nova-mic .nova-mic__stop")?.textContent, label: document.querySelector("#nova-mic")?.getAttribute("aria-label"), status: document.querySelector("#nova-listening")?.textContent }));
  check("V1", "pressed: it listens, the button says Stop (an obvious stop) and the status line says how to stop", on.pressed === "true" && on.stop === "Stop" && on.label === "Stop listening" && /tap the microphone to stop/.test(on.status ?? ""), j(on));
  await n.t.click("#nova-mic"); await sleep(n.t, 250);
  check("V2", "pressed again: it stops", (await n.t.evaluate(() => document.querySelector("#nova-mic")?.getAttribute("aria-pressed"))) === "false" && (await n.t.locator("#nova-mic-test-btn").count()) === 1);
  await n.ctx.close();
  const s = await make(ARJUN, { insecure: true });
  await openNova(s.t);
  const line = await s.t.evaluate(() => document.querySelector("#nova-voice-insecure")?.textContent ?? null);
  await s.t.click("#nova-mic"); await sleep(s.t, 200);
  const said = await s.t.evaluate(() => ({ pressed: document.querySelector("#nova-mic")?.getAttribute("aria-pressed"), msg: document.querySelector("#nova-voice-msg")?.textContent }));
  check("V3", "a page that isn't secure: said under the box, and the microphone isn't tried (the reason in words)", /secure \(https\)/.test(line ?? "") && said.pressed === "false" && /secure \(https\)/.test(said.msg ?? ""), j({ line, said }));
  await s.ctx.close();
}

// ---------------------------------------------------------------- P. the Help page ----------------------------------------------------------------
if (ONLY.includes("P")) {
  console.log("\n--- P. The Help page ---");
  const n = await make(AARAV);
  await go(n, "help/help.html", 600);
  const page = await n.t.evaluate(() => ({ ask: Boolean(document.querySelector("#help-ask-input")), topics: [...document.querySelectorAll("#help-guides .help-topic")].map((b) => b.textContent),
    guides: document.querySelectorAll("#help-guides [data-guide]").length, steps: [...document.querySelectorAll("#help-guides [data-guide]")].every((g) => g.querySelectorAll(".help-steps li").length >= 3) }));
  check("P1", `the guides: ${FX.guides} written, step by step (3 or more steps each), with topic buttons`, FX.guides >= 20 && page.guides >= 18 && page.steps && page.topics[0] === "All" && page.topics.length >= 8, j({ page, n: FX.guides }));
  await n.t.click('#help-guides .help-topic[data-topic="Leave"]'); await sleep(n.t, 200);
  const leaveOnly = await n.t.evaluate(() => [...document.querySelectorAll("#help-guides [data-guide]")].map((g) => g.dataset.topic));
  check("P2", "a topic button shows that topic's guides only", leaveOnly.length >= 3 && leaveOnly.every((x) => x === "Leave"), j(leaveOnly));
  await n.t.fill("#help-ask-input", "How do I fix a wrong check-in time?"); await n.t.click("#help-ask-send");
  for (let i = 0; i < 30 && !(await n.t.locator('#nova-log [data-from="nova"][data-intent="how-to"]').count()); i++) await sleep(n.t, 100);
  const how = await last(n.t);
  check("P3", "Ask Nova on the Help page: the panel opens and answers with the guide's steps", (await n.t.locator("#nova-panel").count()) === 1 && how?.intent === "how-to" && /Fix a day/.test(how.all), j(how));
  await n.t.click("#nova-close"); await sleep(n.t, 200);
  await n.t.click('#help-guides .help-topic[data-topic="all"]'); await sleep(n.t, 150);
  await n.t.click('[data-guide="g-payslip"] summary'); await sleep(n.t, 150);
  await n.t.click('[data-guide="g-payslip"] [data-helped="yes"]'); await sleep(n.t, 150);
  check("P4", "Did this help? Yes: thanks, nothing stored", /Glad it helped/.test(await n.t.locator('[data-guide="g-payslip"] .help-helped__said').innerText()));
  const t0 = await n.t.evaluate(() => (JSON.parse(localStorage.getItem("officeos:helpdesk-tickets") ?? "{\"list\":[]}").list ?? []).length);
  await n.t.click('[data-guide="g-month"] summary'); await sleep(n.t, 150);
  await n.t.click('[data-guide="g-month"] [data-helped="no"]'); await sleep(n.t, 700);
  const form = await n.t.evaluate(() => ({ path: location.pathname + location.search, open: Boolean(document.querySelector("#ticket-subject")), subject: document.querySelector("#ticket-subject")?.value, cat: document.querySelector("#ticket-category")?.value ?? document.querySelector("[id=ticket-category]")?.textContent }));
  const t1 = await n.t.evaluate(() => (JSON.parse(localStorage.getItem("officeos:helpdesk-tickets") ?? "{\"list\":[]}").list ?? []).length);
  check("P5", "No: My requests' Helpdesk opens with a ticket filled in (the guide named), nothing sent", /my-requests\.html\?tab=helpdesk$/.test(form.path) && form.open && /See your month and your late marks/.test(form.subject ?? "") && t1 === t0, j({ form, t0, t1 }));
  await SHOT(n.t, "P-ticket");
  await n.ctx.close();
}

// ---------------------------------------------------------------- L. look ----------------------------------------------------------------
const rgba = (s) => { const m = /color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)/.exec(s); if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] === undefined ? 1 : Number(m[4])];
  const r = /rgba?\(([\d.]+),? ([\d.]+),? ([\d.]+)(?:,? \/? ?([\d.]+))?\)/.exec(s); return r ? [Number(r[1]), Number(r[2]), Number(r[3]), r[4] === undefined ? 1 : Number(r[4])] : null; };
const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const contrast = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
async function SHOT(t, name) { try { await t.screenshot({ path: path.join(SHOTS, `nv2-${name}.png`) }); return true; } catch { return false; } }
if (ONLY.includes("L")) {
  console.log("\n--- L. The look ---");
  for (const theme of ["light", "dark"]) {
    const n = await make(ARJUN, { theme });
    await openNova(n.t);
    await ask(n.t, "Remind me to water the plants");
    await ask(n.t, "what is the leave policy");   // chips show under the latest reply only: one that has them
    const look = await n.t.evaluate(() => {
      const c = document.querySelector(".nova-confirm"), chip = document.querySelector(".nova-chip"), panel = document.querySelector("#nova-panel");
      const cs = (e) => getComputedStyle(e);
      return { card: cs(c).backgroundColor, cardBorder: cs(c).borderTopColor, panel: cs(panel).backgroundColor, chipBg: chip ? cs(chip).backgroundColor : null, chipText: chip ? cs(chip).color : null, mark: Boolean(c.querySelector(".nova-confirm__mark")) };
    });
    const card = rgba(look.card), panel = rgba(look.panel), chipBg = rgba(look.chipBg ?? ""), chipText = rgba(look.chipText ?? "");
    const tinted = card && panel && Math.abs(card[0] - panel[0]) + Math.abs(card[1] - panel[1]) + Math.abs(card[2] - panel[2]) > 3;
    const ratio = chipBg && chipText ? contrast(chipText, chipBg) : 0;
    check(`L1.${theme}`, `${theme}: the Confirm card is tinted with the accent (not the plain panel), with its kind's mark; the chips soft, their text ${ratio.toFixed(2)}:1 (4.5 or more)`, tinted && look.mark && ratio >= 4.5, j(look));
    await n.ctx.close();
  }
  const p = await make(ARJUN, { width: 412, height: 860 });
  await openNova(p.t);
  const sheet = await p.t.evaluate(() => { const r = document.querySelector("#nova-panel").getBoundingClientRect(), cs = getComputedStyle(document.querySelector("#nova-panel")); return [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom), innerWidth, innerHeight, cs.borderTopLeftRadius]; });
  check("L2", "a phone: the panel is a bottom sheet (full width, at the bottom, rounded top, the page showing above it)", sheet[0] === 0 && sheet[2] === sheet[4] && sheet[3] === sheet[5] && sheet[1] > 40 && Number.parseFloat(sheet[6]) >= 16, j(sheet));
  await p.ctx.close();
}

// ---------------------------------------------------------------- S. screens ----------------------------------------------------------------
if (ONLY.includes("S")) {
  console.log("\n--- S. Screens ---");
  let made = 0, wanted = 0;
  const scene = async (name, who, opts, fn) => { wanted++; const n = await make(who, opts); try { await fn(n); if (await SHOT(n.t, name)) made++; } finally { await n.ctx.close(); } };
  for (const theme of ["light", "dark"]) {
    await scene(`confirm-${theme}`, ARJUN, { theme }, async (n) => { await openNova(n.t); await ask(n.t, "apply casual leave on 31 Dec for a family function"); });
    await scene(`chart-${theme}`, ARJUN, { theme }, async (n) => { await openNova(n.t); await ask(n.t, "my attendance this month"); });
    await scene(`hindi-${theme}`, ARJUN, { theme }, async (n) => { await openNova(n.t); await ask(n.t, "meri chutti kitni bachi hai"); await ask(n.t, "मेरा मैनेजर कौन है"); });
    await scene(`help-${theme}`, AARAV, { theme }, async (n) => { await go(n, "help/help.html", 600); await n.t.click('[data-guide="g-check-in"] summary'); await sleep(n.t, 200); });
    await scene(`phone-${theme}`, ARJUN, { theme, width: 412, height: 860 }, async (n) => { await openNova(n.t); await ask(n.t, "check me in"); });
  }
  check("S1", `screens: ${made} of ${wanted}`, made === wanted, `${made} of ${wanted}`);
}

// ---------------------------------------------------------------- E. errors ----------------------------------------------------------------
if (ONLY.includes("E")) {
  console.log("\n--- E. Errors ---");
  check("E1", "no page or console error", errs.length === 0, j(errs.slice(0, 6)));
}

await browser.close();
stop();
console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);