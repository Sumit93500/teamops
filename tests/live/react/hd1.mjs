// HD1's harness (bundled Chromium, headless): the helpdesk, the help articles, learning and the two layout fixes on screen, read by meaning
// (words, attributes, what the stores hold after a press), never by pixels. usage: node hd1.mjs <app dist> <repo root> <shots dir>   [ONLY=ATPHLBRXZ]
// The data is made by the repo's own data layer in a child process (node hd1.mjs --fixture <repo root> <file>) and put in the browser's storage
// before the app loads. IST; the clock is fixed at Fri 11 Dec 2026 15:00.
//   A  access: the sidebar per role, the guarded queue, somebody else's ticket, no back link on a sidebar page
//   T  a ticket: raised with the suggestions, taken, an internal note, replies, resolved, rated, reopened, withdrawn
//   P  privacy: a grievance and an anonymous ticket in the queue, the counts and the search
//   H  Help: the articles, a draft, "This solved it"
//   L  learning: a course, an assignment, finishing with a certificate, HR's confirmation, the team, the profile, the reminder
//   B  the bell, the inbox and the card
//   R  the two layout fixes: Nova's button over the last row, My requests' tabs on a phone
//   X  the review set at 1280 and 412, light and dark; no sideways scroll
//   Z  no page or console errors
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-11";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ANANYA = "EMP-1017", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
// ---------- the fixture (a child process: Date and localStorage are the data layer's here, never the browser's) ----------
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at(VIEW, 15);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const HD = await imp("data/helpdesk.js"), KB = await imp("data/knowledge.js"), LN = await imp("data/learning.js");
  const must = (r, w) => { if (!r?.ok) throw new Error(`${w}: ${r?.error}`); return r.id; };
  const pdf = (name, size = 2400) => { const b = new Uint8Array(size).fill(0x20); b.set([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]); return { name, bytes: b }; };
  NOW = at("2026-11-20", 10);
  const art = { category: "Payslip and pay", status: "published" };
  const KB1 = must(KB.saveArticle(PRIYA, { ...art, title: "How to read your payslip", body: "Your payslip lists earnings and deductions.\nMore at https://intranet.example.com/payslip.", tags: "payslip, salary" }), "kb1");
  const KB2 = must(KB.saveArticle(PRIYA, { ...art, status: "draft", title: "Payslip corrections draft", body: "Draft words about payslip corrections.", tags: "payslip" }), "kb2");
  const C1 = must(LN.saveCourse(PRIYA, { title: "Fire safety", category: "Safety", kind: "classroom", hours: 2, validMonths: 12, certificate: true, description: "What to do in a fire.", active: true }), "c1");
  const C2 = must(LN.saveCourse(PRIYA, { title: "Code of conduct", category: "Compliance", kind: "self", hours: 1, link: "https://intranet.example.com/conduct", active: true }), "c2");
  must(LN.assignCourse(PRIYA, { courseId: C2, target: "everyone", dueOn: "2026-12-05", mandatory: true }), "as1");
  must(LN.assignCourse(PRIYA, { courseId: C1, target: `user:${ROHAN}`, dueOn: "2026-12-20", mandatory: true }), "as2");
  must(LN.markDone(PRIYA, SNEHA, C1, "2025-12-31", pdf("sneha-fire.pdf")), "done");
  NOW = at("2026-12-01", 10);
  const t = (who, f, w) => must(HD.createTicket(who, { priority: "normal", ...f }), w);
  const H1 = t(ARJUN, { category: "Payslip and pay", subject: "Payslip shows the wrong amount", description: "My November payslip is short by 500." }, "h1");
  must(HD.assignTicket(PRIYA, H1, PRIYA), "assign");
  must(HD.addNote(PRIYA, H1, "Check the arrears sheet before replying"), "note");
  NOW = at("2026-12-10", 10);
  const H2 = t(ARJUN, { category: "Grievance", subject: "A problem with my team lead", description: "I want to talk about this privately." }, "h2");
  const H3 = t(SNEHA, { category: "Benefits", subject: "Question about the health cover", description: "Does it cover my parents?", anonymous: true }, "h3");
  const H4 = t(ROHAN, { category: "Letters and documents", subject: "Address proof letter", description: "I need a letter for my bank." }, "h4");
  must(HD.resolveTicket(PRIYA, H4, "The letter is in your Documents."), "resolve");
  const all = Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:")));
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: all, info: { KB1, KB2, C1, C2, H1, H2, H3, H4 } }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "ATPHLBRXZ";
const PORT = process.env.PORT ?? "9993";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-base.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const I = FX.info;
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], emp: ["Arjun Kapoor", ARJUN], mgr: ["Sneha Rao", SNEHA], sales: ["Ananya Iyer", ANANYA], rep: ["Rohan Gupta", ROHAN] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name, fullPage = true) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage }); } catch {} };
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
const sideways = (t) => t.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1);
const body = (t) => t.evaluate(() => document.body.innerText);
const at = (day, h = 15, m = 0) => new Date(`${day}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+05:30`);
const QUEUE = "helpdesk/queue.html", TICKET = "helpdesk/ticket.html", LEARN = "learning/learning.html", HELPPAGE = "help/help.html", REQ = "requests/my-requests.html", INBOX = "requests/approvals-inbox.html", PROFILE = "users/user-profile.html";
async function make(who, { width = 1280, height = 900, theme = "light" } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(at(VIEW));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("hd1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("hd1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("collapsed"));
  }, [theme, FX.store]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who, theme, width };
  await go(n, "auth/login.html");
  await as(n, who);
  return n;
}
async function as(n, who) {
  const [label, id] = WHO[who];
  await n.t.evaluate(([l, id, th]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th })); }, [label, id, n.theme]);
}
async function go(n, page, query = "") {
  await n.t.goto(N + "/pages/" + page + query); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 500);
}
const sidebarLinks = (t) => t.evaluate(() => [...document.querySelectorAll(".nav__item")].map((a) => a.textContent.trim()));
const where = (t) => new URL(t.url()).pathname.replace("/pages/", "");
const main = (t) => t.evaluate(() => document.querySelector("main").innerText);
const texts = (t, sel) => t.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.innerText.trim()), sel);
const attrs = (t, sel, a) => t.evaluate(([s, a]) => [...document.querySelectorAll(s)].map((e) => e.getAttribute(a)), [sel, a]);
const clip = async (t, sel) => { await t.click(sel, { timeout: 8000 }); await sleep(t, 450); };
const yes = async (t) => { await t.locator('[role="alertdialog"] button, .modal.is-open .modal__footer button').last().click(); await sleep(t, 500); };
const openBell = async (t) => { await t.click(".topbar__icon-btn--dot"); await sleep(t, 400); };
const pdfFile = (name, size = 3000) => { const b = Buffer.alloc(size, 0x20); b.write("%PDF-1.4"); return { name, mimeType: "application/pdf", buffer: b }; };
const tickets = async (t) => (await store(t, "helpdesk-tickets")).list;
const tab = async (t, name) => { await t.locator('#main [role="tab"]', { hasText: name }).first().click(); await sleep(t, 400); };
const search = async (t, q) => { const box = t.locator('.topbar__search input[type="search"]'); await box.click(); await box.fill(q); await sleep(t, 500); return t.evaluate(() => document.querySelector("#search-results")?.innerText ?? ""); };

if (ONLY.includes("A")) {
  console.log("\n--- A. Access ---");
  let n = await make("hr"); await go(n, QUEUE);
  let items = await sidebarLinks(n.t);
  check("A1", "HR's sidebar has Helpdesk and Learning; the queue has no back link and no breadcrumb", items.includes("Helpdesk") && items.includes("Learning") && (await n.t.locator(".ds-back, .ds-breadcrumb").count()) === 0, j(items));
  await go(n, LEARN);
  check("A2", "Learning has no back link either", (await n.t.locator(".ds-back, .ds-breadcrumb").count()) === 0 && where(n.t) === LEARN);
  await n.ctx.close();
  n = await make("emp"); await go(n, LEARN);
  items = await sidebarLinks(n.t);
  check("A3", "an employee has Learning, not Helpdesk", items.includes("Learning") && !items.includes("Helpdesk"), j(items));
  await go(n, QUEUE);
  check("A4", "the queue sends an employee to the 403 page", where(n.t) === "errors/403.html", where(n.t));
  await go(n, TICKET, `?id=${I.H3}`);
  const a = await main(n.t);
  check("A5", "somebody else's ticket shows nothing of it", !/health cover|parents|Sneha/i.test(a), a);
  await go(n, TICKET, `?id=${I.H1}`);
  const b = await main(n.t);
  check("A6", "their own ticket shows, with a link back to My requests, and no internal note", /wrong amount/.test(b) && !/arrears sheet/.test(b) && (await n.t.locator("#ticket-notes, #ticket-controls").count()) === 0 && (await n.t.evaluate(() => [...document.querySelectorAll("a")].some((x) => /Back to My requests/.test(x.textContent)))), b);
  await n.ctx.close();
}

if (ONLY.includes("T")) {
  console.log("\n--- T. A ticket ---");
  let n = await make("emp"); await go(n, REQ, "?tab=helpdesk");
  check("T1", "?tab=helpdesk opens the Helpdesk tab with their own tickets only", (await n.t.locator('#main [role="tab"][aria-selected="true"]').first().innerText()).startsWith("Helpdesk")   /* FIN (B6): the category tabs below are a second tab list */ && j((await attrs(n.t, "#my-tickets [data-ticket]", "data-ticket")).sort()) === j([I.H1, I.H2].sort()));
  await clip(n.t, "#ticket-new");
  await clip(n.t, '#ticket-modal button[type="submit"]');
  const e1 = await n.t.evaluate(() => [document.querySelector("#ticket-modal").innerText, document.activeElement?.id]);
  check("T2", "sending an empty form says what is missing and focuses the field", /Choose a category/.test(e1[0]) && e1[1] === "ticket-category", j(e1[1]));
  await n.t.selectOption("#ticket-category", "Payslip and pay"); await n.t.fill("#ticket-subject", "Cannot understand my payslip"); await sleep(n.t, 500);
  const sug = await attrs(n.t, "#ticket-suggest [data-article]", "data-article");
  check("T3", "the subject shows the published article and never the draft", j(sug) === j([I.KB1]), j(sug));
  await n.t.check("#ticket-anonymous");
  check("T4", "raising anonymously says the name is still kept in the record", /still kept in the record/.test(await n.t.locator("#ticket-anonymous-note").innerText()));
  await n.t.uncheck("#ticket-anonymous");
  await n.t.setInputFiles("#ticket-file [data-file-input]", pdfFile("big.pdf", 1024 * 1024 + 1)); await sleep(n.t, 500);
  await n.t.fill("#ticket-description", "Please explain the deductions line.");
  const before = (await tickets(n.t)).length;
  const big = await n.t.evaluate(() => document.querySelector("#ticket-modal").innerText);
  check("T5", "a file over 1 MB is refused at the picker", /1 MB/.test(big) && /larger|too large|over|limit|at most|up to/i.test(big), big);
  await n.t.setInputFiles("#ticket-file [data-file-input]", pdfFile("note.pdf")); await sleep(n.t, 500);
  await clip(n.t, '#ticket-modal button[type="submit"]');
  const made = (await tickets(n.t)).at(-1);
  check("T6", "the ticket is raised with its file and shows first in the tab's list as Open", (await tickets(n.t)).length === before + 1 && made.userId === ARJUN && made.attachment?.name === "note.pdf" && (await n.t.locator(`#my-tickets [data-ticket="${made.id}"]`).getAttribute("data-status")) === "open", j(made?.id));
  const newId = made.id;
  await as(n, "hr"); await go(n, QUEUE);
  const rows = await n.t.locator("#queue-card tbody tr").count();
  check("T7", "HR's queue lists the open tickets with a due date and the overdue one marked", rows === 4 && /Overdue/.test(await n.t.locator("#queue-card").innerText()), `${rows}`);
  await clip(n.t, `[data-take="${newId}"]`);
  check("T8", "Take it assigns the ticket to HR", (await tickets(n.t)).find((x) => x.id === newId).assigneeId === PRIYA);
  await go(n, TICKET, `?id=${newId}`);
  await n.t.fill("#note-text", "Ask finance about the line"); await clip(n.t, "#note-add");
  await n.t.fill("#reply-text", "Which month do you mean?"); await n.t.check("#reply-wait"); await clip(n.t, "#reply-send");
  const x = (await tickets(n.t)).find((t) => t.id === newId);
  check("T9", "HR's note is kept apart from the reply; the ticket waits for the requester", x.notes.length === 1 && x.comments.length === 1 && x.status === "waiting" && /Ask finance/.test(await n.t.locator("#ticket-notes").innerText()) && !/Ask finance/.test(await n.t.locator("#ticket-thread").innerText()), j([x.status, x.notes.length]));
  await clip(n.t, "#ticket-resolve"); await clip(n.t, '#resolve-modal button[type="submit"]');
  const still = (await tickets(n.t)).find((t) => t.id === newId).status;
  await n.t.fill("#resolve-text", "Explained the deductions."); await clip(n.t, '#resolve-modal button[type="submit"]');
  check("T10", "a ticket cannot be resolved without words; with them it is Resolved", still === "waiting" && (await tickets(n.t)).find((t) => t.id === newId).status === "resolved" && /Explained the deductions/.test(await n.t.locator("#ticket-resolution").innerText()), still);
  await as(n, "emp"); await go(n, TICKET, `?id=${newId}`);
  const seen = await main(n.t);
  check("T11", "the requester sees the reply and the resolution, never the note", /Which month/.test(seen) && /Explained the deductions/.test(seen) && !/Ask finance/.test(seen));
  await go(n, TICKET, `?id=${I.H1}`);
  await n.t.fill("#reply-text", "It is November."); await clip(n.t, "#reply-send");
  check("T12", "the requester can add a comment", (await tickets(n.t)).find((t) => t.id === I.H1).comments.at(-1).by === ARJUN);
  const taken = await n.t.locator("#ticket-withdraw").count();
  await go(n, TICKET, `?id=${I.H2}`); await clip(n.t, "#ticket-withdraw"); await yes(n.t);
  const w = (await tickets(n.t)).find((t) => t.id === I.H2).status;
  check("T13", "an open ticket can be withdrawn, after the question; one HR is working on cannot", w === "withdrawn" && taken === 0, j([w, taken]));
  await as(n, "rep"); await go(n, TICKET, `?id=${I.H4}`);
  await n.t.locator("#ticket-rating input[value='4']").check(); await n.t.fill("#rating-comment", "Quick"); await clip(n.t, "#rating-send");
  const r = (await tickets(n.t)).find((t) => t.id === I.H4).rating;
  check("T14", "the requester rates a resolved ticket 1 to 5 with a comment", r?.score === 4 && r.comment === "Quick", j(r));
  await clip(n.t, "#ticket-reopen");
  if (await n.t.locator('[role="alertdialog"]').count()) await yes(n.t);
  const st = (await tickets(n.t)).find((t) => t.id === I.H4).status;
  check("T15", "and can reopen it within the seven days", st !== "resolved" && st !== "closed", st);
  await n.ctx.close();
}

if (ONLY.includes("P")) {
  console.log("\n--- P. Privacy ---");
  let n = await make("hr"); await go(n, QUEUE);
  const hr = await n.t.locator("#queue-card").innerText();
  check("P1", "HR with grievances sees the grievance; the anonymous ticket shows Anonymous, not the name", /team lead/.test(hr) && /health cover/.test(hr) && /Anonymous/.test(hr) && !/Sneha/.test(hr), hr);
  await go(n, TICKET, `?id=${I.H3}`);
  check("P2", "the anonymous ticket's page does not name the raiser", !/Sneha/.test(await main(n.t)) && /Anonymous/.test(await main(n.t)));
  await n.ctx.close();
  n = await make("admin"); await go(n, QUEUE);
  const ad = await n.t.locator("#queue-card").innerText(), count = await n.t.locator("#queue-card tbody tr").count();
  check("P3", "the Admin (no grievances permission) never sees the grievance, not in the rows", !/team lead/.test(ad) && count === 2, `${count} ${ad}`);
  const strip = await n.t.locator(".stat-strip").innerText();
  check("P4", "nor in the counts", /Unfinished\s+2\s+Unassigned\s+1/i.test(strip), strip);
  const s = await search(n.t, "team lead");
  check("P5", "nor in the search", !/team lead|HD-2/.test(s), s);
  const s2 = await search(n.t, "Sneha health");
  check("P6", "the search never finds an anonymous ticket by its raiser's name", !/health cover/.test(s2), s2);
  await go(n, TICKET, `?id=${I.H2}`);
  check("P7", "and the grievance's page shows nothing", !/team lead|privately/.test(await main(n.t)));
  await n.ctx.close();
  n = await make("hr"); await go(n, QUEUE);
  check("P8", "HR's search finds the grievance in the queue group", /team lead/.test(await search(n.t, "team lead")));
  await n.ctx.close();
}

if (ONLY.includes("H")) {
  console.log("\n--- H. Help ---");
  let n = await make("emp"); await go(n, HELPPAGE);
  const arts = await attrs(n.t, "#kb [data-article]", "data-article");
  check("H1", "Help lists the published article and not the draft; no New article button", j(arts) === j([I.KB1]) && (await n.t.locator("#article-new").count()) === 0, j(arts));
  await n.t.locator("#kb summary").first().click(); await sleep(n.t, 300);
  check("H2", "its link is a real link; the FAQ is still there", (await n.t.locator('#kb a[href="https://intranet.example.com/payslip"]').count()) === 1 && (await n.t.locator("#help .ds-card").count()) > 1);
  await go(n, REQ, "?tab=helpdesk");
  for (let i = 0; i < 2; i++) {
    await clip(n.t, "#ticket-new"); await n.t.fill("#ticket-subject", "Where is my payslip"); await sleep(n.t, 500);
    await n.t.locator("#ticket-suggest summary").first().click(); await sleep(n.t, 300); await clip(n.t, `[data-solved="${I.KB1}"]`);
  }
  const d = (await store(n.t, "kb-deflected")).list.length, made = (await tickets(n.t)).length;
  check("H3", "This solved it raises no ticket and counts once for the same words", d === 1 && made === 4, j([d, made]));
  await n.ctx.close();
  n = await make("hr"); await go(n, HELPPAGE);
  await clip(n.t, "#article-new"); await n.t.fill("#article-title", "Notice period"); await n.t.selectOption("#article-category", "Policy question"); await n.t.fill("#article-body", "<b>Sixty days</b> for everyone."); await clip(n.t, '#article-modal button[type="submit"]');
  const err = await n.t.locator("#article-modal").innerText();
  await n.t.fill("#article-body", "Sixty days for everyone."); await clip(n.t, '#article-modal button[type="submit"]');
  check("H4", "HR adds an article; HTML is refused", /no HTML/.test(err) && /Notice period/.test(await n.t.locator("#kb").innerText()), err);
  await n.ctx.close();
}

if (ONLY.includes("L")) {
  console.log("\n--- L. Learning ---");
  let n = await make("hr"); await go(n, LEARN); await tab(n.t, "Manage");
  await clip(n.t, "#course-new"); await n.t.fill("#course-title", "Phishing awareness"); await n.t.selectOption("#course-category", "Security"); await n.t.fill("#course-hours", "1"); await clip(n.t, '#course-modal button[type="submit"]');
  const c3 = (await store(n.t, "courses")).list.at(-1);
  check("L1", "HR adds a course", c3.title === "Phishing awareness");
  await clip(n.t, `[data-assign="${c3.id}"]`); await n.t.selectOption("#assign-target", "ENG"); await n.t.fill("#assign-dueOn", "2026-12-31"); await clip(n.t, '#assign-modal button[type="submit"]');
  check("L2", "and assigns it to a department", (await store(n.t, "course-assignments")).list.at(-1).target === "ENG" && /Phishing awareness/.test(await n.t.locator("#assignments").innerText()));
  await n.ctx.close();

  n = await make("rep"); await go(n, LEARN); await tab(n.t, "My learning");
  const mine = await n.t.locator("#my-learning").innerText();
  check("L3", "the person's list shows what was assigned to them, the overdue one marked", /Fire safety/.test(mine) && /Code of conduct/.test(mine) && (await n.t.locator(`[data-learn="${I.C2}"]`).getAttribute("data-state")) === "overdue", mine);
  await clip(n.t, `[data-enrol="${I.C1}"]`); await clip(n.t, `[data-finish="${I.C1}"]`); await clip(n.t, '#finish-modal button[type="submit"]');
  const e = await n.t.locator("#finish-modal").innerText();
  check("L4", "a course that needs a certificate is not sent without one", /certificate/i.test(e) && (await n.t.locator("#finish-modal").count()) === 1, e);
  await n.t.setInputFiles("#finish-file [data-file-input]", pdfFile("fire.pdf")); await sleep(n.t, 500); await clip(n.t, '#finish-modal button[type="submit"]');
  const rec = (await store(n.t, "training-records")).list.find((r) => r.userId === ROHAN);
  check("L5", "with one it goes to HR to confirm", rec?.status === "submitted" && /Waiting|confirm/i.test(await n.t.locator(`[data-learn="${I.C1}"]`).innerText()), j(rec?.status));
  const after = Object.fromEntries(Object.entries(await n.t.evaluate(() => ({ ...localStorage }))).filter(([k]) => k.startsWith("officeos:") && /courses|course-|training/.test(k)));
  await n.ctx.close();

  n = await make("hr"); await n.t.evaluate((s) => { for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v); }, after); await go(n, LEARN); await tab(n.t, "Manage");
  await clip(n.t, `#to-confirm [data-confirm="${rec.id}"] button`);
  const done = (await store(n.t, "training-records")).list.find((r) => r.id === rec.id);
  check("L6", "HR confirms it: done, valid for a year", done.status === "done" && done.validUntil.startsWith("2027-12"), j([done.status, done.validUntil]));
  await go(n, PROFILE, `?id=${SNEHA}`);
  check("L7", "a profile shows HR the training record, with its certificate", /Fire safety/.test(await n.t.locator("#training-record").innerText()) && (await n.t.locator("#training-record button").count()) === 1);
  const [dl] = await Promise.all([n.t.waitForEvent("download"), n.t.click("#training-record button")]);
  check("L8", "the certificate downloads as it was added", dl.suggestedFilename() === "sneha-fire.pdf");
  await go(n, "dashboard/hr.html"); await sleep(n.t, 400); await openBell(n.t);
  const bell = await n.t.locator("#bell-panel").innerText();
  check("L9", "HR's reminders name the certificate that lapses within 30 days", /Fire safety/i.test(bell), bell);
  await n.ctx.close();

  n = await make("mgr"); await go(n, LEARN); await tab(n.t, "Team");
  const team = await n.t.locator("#team-training").innerText();
  check("L10", "the manager sees their team's mandatory training only, read only", /Rohan/.test(team) && !/Priya|Kabir|Sneha Rao/.test(team) && (await n.t.locator("#team-training button.ds-btn").count()) === 0, team);
  check("L11", "and has no Manage tab", !(await texts(n.t, "#main [role=tab]")).includes("Manage"));
  await n.ctx.close();
}

if (ONLY.includes("B")) {
  console.log("\n--- B. The bell, the inbox, the card ---");
  let n = await make("hr"); await go(n, "dashboard/hr.html"); await openBell(n.t);
  const rows = await n.t.locator('#bell-panel [data-card="tickets"]').allInnerTexts(), extra = await n.t.locator(`#bell-feed [data-ticket-notice="${I.H1}"]`).count();
  check("B1", "the assigned ticket is in HR's bell once, not twice", rows.length === 1 && /Payslip shows the wrong amount/.test(rows[0]) && extra === 0, j([rows, extra]));
  await clip(n.t, '#bell-panel [data-card="tickets"]');
  const card = await n.t.locator("#approval-card").innerText();
  check("B2", "its card shows the ticket and opens it", /Arjun/.test(card) && /Overdue|Due/.test(card) && (await n.t.locator("#card-ticket-open").getAttribute("href")).includes(I.H1), card);
  await go(n, INBOX);
  const row = n.t.locator(`tr[data-ticket="${I.H1}"]`);
  check("B3", "the inbox has it with an Open button and no approve or reject", (await row.count()) === 1 && /Open/.test(await row.innerText()) && !/Approve|Reject/.test(await row.innerText()));
  await n.ctx.close();
  n = await make("rep"); await go(n, "dashboard/employee.html"); await openBell(n.t);
  const mine = await n.t.locator("#bell-feed li[data-ticket-notice]").count();
  check("B4", "the requester's bell has one line for the resolved ticket", mine === 1, `${mine}`);
  await clip(n.t, "#bell-feed li[data-ticket-notice] a");
  check("B5", "opening it goes to the ticket and the line is read", where(n.t) === TICKET && (await store(n.t, "helpdesk-tickets")).notices.filter((x) => x.personId === ROHAN && !x.readAt).length === 0);
  await go(n, "dashboard/employee.html");
  check("B6", "search finds their own ticket", /Address proof letter/.test(await search(n.t, "address proof")));
  await n.ctx.close();
}

if (ONLY.includes("R")) {
  console.log("\n--- R. The two layout fixes ---");
  // at the end of a page, nothing to press is under Nova's button
  const under = (t) => t.evaluate(async () => {
    window.scrollTo({ top: document.documentElement.scrollHeight, behavior: "instant" }); await new Promise((r) => setTimeout(r, 300));
    const fab = document.querySelector(".nova-fab")?.getBoundingClientRect();
    if (!fab) return ["no Nova button"];
    const bar = document.querySelector(".topbar")?.getBoundingClientRect();   // RT3: on a phone the button sits in the sticky top bar, over nothing of the page
    if (bar && fab.top >= bar.top - 1 && fab.bottom <= bar.bottom + 1) return innerWidth <= 560 ? [] : ["the button is in the top bar above the phone layout"];
    const m = document.querySelector("main"), end = m.getBoundingClientRect().bottom - parseFloat(getComputedStyle(m).paddingBottom);   // the content itself ends above the button, whatever the last row holds (RT3: less the reserved band)
    if (end > fab.top + 0.5) return [`the content ends ${Math.round(end - fab.top)}px below the top of Nova`];
    return [...document.querySelectorAll("main button, main a, main input, main select, main textarea, main summary")].filter((e) => { const b = e.getBoundingClientRect(); return b.width && b.height && b.left < fab.right && b.right > fab.left && b.top < fab.bottom && b.bottom > fab.top; }).map((e) => e.textContent.trim() || e.id || e.tagName);
  });
  for (const width of [1280, 412]) {
    const bad = [];
    for (const [who, pages] of [["hr", [QUEUE, "users/users-list.html", INBOX, HELPPAGE, LEARN, "attendance/team-attendance.html", "leave/leave-approvals.html", "documents/documents.html", "dashboard/hr.html"]], ["emp", [REQ, "leave/my-leave.html", "attendance/my-attendance.html", "payroll/payslips.html"]]]) {
      const n = await make(who, { width });
      for (const p of pages) { await go(n, p); const u = await under(n.t); if (u.length) bad.push(`${p}: ${u.join("/")}`); }
      await n.ctx.close();
    }
    check(`R1-${width}`, `at ${width}: at the end of 13 pages nothing to press is under Nova's button`, bad.length === 0, j(bad));
  }
  let n = await make("emp", { width: 412 }); await go(n, REQ);
  const tabsNow = () => n.t.evaluate(() => {
    const list = document.querySelector(".rq-tabs [role=tablist]"), tabs = [...list.children], on = list.querySelector('[aria-selected="true"]');
    const a = on.getBoundingClientRect(), b = list.getBoundingClientRect(), box = document.querySelector(".rq-tabs");
    return { a: [a.left, a.right], b: [b.left, b.right], sl: list.scrollLeft, sw: list.scrollWidth, cw: list.clientWidth, rows: new Set(tabs.map((t) => Math.round(t.getBoundingClientRect().top))).size, scrolls: list.scrollWidth > list.clientWidth, inView: a.left >= b.left - 1 && a.right <= b.right + 1, cutL: box.classList.contains("is-cut-left"), cutR: box.classList.contains("is-cut-right"), mask: getComputedStyle(list).maskImage, page: document.documentElement.scrollWidth <= document.documentElement.clientWidth };
  });
  const first = await tabsNow();
  check("R2", "on a phone the tabs are one row that scrolls, faded on the side with more", first.rows === 1 && first.scrolls && first.inView && first.cutR && !first.cutL && first.mask !== "none" && first.page, j(first));
  await go(n, REQ, "?tab=helpdesk");
  const last = await tabsNow();
  check("R3", "the open tab is scrolled into view, the fade moves to the other side", last.rows === 1 && last.inView && last.cutL && !last.cutR && last.page, j(last));
  await n.t.locator('.rq-tabs [role="tab"][aria-selected="true"]').focus(); await n.t.keyboard.press("Home"); await sleep(n.t, 400);
  const home = await tabsNow();
  check("R4", "the arrow and Home keys move to a tab and bring it into view", home.inView && home.cutR && !home.cutL, j(home));
  await n.ctx.close();
  n = await make("emp"); await go(n, REQ);
  check("R5", "on a wide screen all five tabs show, no fade", await n.t.evaluate(() => { const l = document.querySelector(".rq-tabs [role=tablist]"); return l.children.length === 5 && l.scrollWidth <= l.clientWidth + 1 && !document.querySelector(".rq-tabs.is-cut-right"); }));
  await n.ctx.close();
}

if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const shots = [];
  const snap = async (n, name, full = true) => { await SHOT(n.t, name, full); shots.push([name, !(await sideways(n.t))]); };
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const tag = `${width}-${theme}`;
    let n = await make("emp", { width, theme });
    await go(n, REQ, "?tab=helpdesk"); await snap(n, `x-my-tickets-${tag}`);
    await clip(n.t, "#ticket-new"); await n.t.selectOption("#ticket-category", "Payslip and pay"); await n.t.fill("#ticket-subject", "Where is my payslip"); await sleep(n.t, 500); await n.t.locator("#ticket-suggest summary").first().click(); await sleep(n.t, 300); await snap(n, `x-ticket-new-${tag}`, false);
    await go(n, TICKET, `?id=${I.H1}`); await snap(n, `x-ticket-own-${tag}`);
    await go(n, HELPPAGE); await snap(n, `x-help-${tag}`);
    await go(n, LEARN); await snap(n, `x-catalogue-${tag}`);
    await n.ctx.close();
    n = await make("rep", { width, theme });
    await go(n, LEARN); await tab(n.t, "My learning"); await snap(n, `x-my-learning-${tag}`);
    await go(n, "dashboard/employee.html"); await openBell(n.t); await snap(n, `x-bell-${tag}`, false);
    await go(n, TICKET, `?id=${I.H4}`); await snap(n, `x-ticket-resolved-${tag}`);
    await n.ctx.close();
    n = await make("hr", { width, theme });
    await go(n, QUEUE); await snap(n, `x-queue-${tag}`);
    await tab(n.t, "Settings"); await snap(n, `x-queue-settings-${tag}`);
    await go(n, TICKET, `?id=${I.H1}`); await snap(n, `x-ticket-hr-${tag}`);
    await clip(n.t, "#ticket-resolve"); await snap(n, `x-resolve-${tag}`, false);
    await go(n, LEARN); await tab(n.t, "Manage"); await snap(n, `x-manage-${tag}`);
    await clip(n.t, "#course-new"); await snap(n, `x-course-new-${tag}`, false);
    await go(n, LEARN); await tab(n.t, "Manage"); await clip(n.t, `[data-assign="${I.C1}"]`); await snap(n, `x-assign-${tag}`, false);
    await go(n, HELPPAGE); await clip(n.t, "#article-new"); await snap(n, `x-article-new-${tag}`, false);
    await go(n, PROFILE, `?id=${SNEHA}`); await snap(n, `x-profile-${tag}`);
    await go(n, INBOX); await snap(n, `x-inbox-${tag}`);
    await n.ctx.close();
    n = await make("mgr", { width, theme }); await go(n, LEARN); await tab(n.t, "Team"); await snap(n, `x-team-${tag}`); await n.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 76 && shots.every((s) => s[1]), j(shots.filter((s) => !s[1]).map((s) => s[0])));
}

if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
}
await browser.close();
stop();
console.log(`\nhd1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);