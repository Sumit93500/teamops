// AD2's harness (bundled Chromium, headless): Approval workflows, Notifications, My notifications, the restored Settings sections and Attendance
// sources, read by meaning (words, attributes, what the stores hold after a press), never by pixels.
// usage: node ad2.mjs <app dist> <repo root> <shots dir>   [ONLY=GWNMSTXZ]
// The data is made by the repo's own data layer in a child process (node ad2.mjs --fixture <repo root> <file>) and put in the browser's
// storage before the app loads. Today is Tuesday 15 December 2026 (IST).
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-15";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ROHAN = "EMP-1042", ARJUN = "EMP-1105";
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at("2026-12-14");
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const S = await imp("data/store.js"), LV = await imp("data/leave-store.js"), WF = await imp("data/workflow-settings.js"), AN = await imp("data/announcements.js"), AS = await imp("data/attendance-sources.js"), AT = await imp("data/attendance-store.js");
  const snapshot = () => Object.fromEntries(mem);
  const must = (r, what) => { if (!r.ok) throw new Error(`${what}: ${r.error}`); return r.record ?? r.request ?? r; };
  const ask = (day) => must(LV.applyLeave(ROHAN, { type: "casual", from: day, to: day, duration: "full", reason: "Family function" }), "leave");
  S.getAllUsers();
  must(AN.postAnnouncement(PRIYA, { title: "Office closes at four on Thursday", body: "The lifts are being serviced." }), "announcement");
  const early = ask("2026-12-21").id;
  const store = snapshot();
  // the same desk after an Admin's change, with one more request sent under it
  must(WF.saveWorkflow(AARAV, "leave", { slaDays: 8, escalateTo: "hr", reminderPct: 25, delegation: false, rejectNeedsComment: false }), "rules");
  const late = ask("2026-12-23").id;
  NOW = at(VIEW);
  const gate = must(await AS.addSource(AARAV, { name: "Front gate", kind: "biometric", officeId: null, mappingBy: "employee-id", mappingNote: "" }), "source");
  const file = must(await AS.addSource(AARAV, { name: "Gate register", kind: "file", officeId: null, mappingBy: "employee-id", mappingNote: "The guard's sheet" }), "file source");
  AT.rangeFor(ROHAN, "2026-12-01", VIEW);
  const nila = must(S.addUser(AARAV, { name: "Nila Das", email: "nila.das@northwind.com", department: "ENG", designation: "Software Engineer", role: "emp", dateOfJoining: "1 Dec 2026", employmentType: "Full-time", reportingManagerId: SNEHA }), "hire").id ?? S.getAllUsers().find((u) => u.name === "Nila Das").id;
  const free = { id: nila, date: "2026-12-10" };
  fs.writeFileSync(OUTFILE, JSON.stringify({ store, ruled: snapshot(), info: { early, late, gate: gate.id, file: file.id, free } }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "GWNMSTXZ";
const PORT = process.env.PORT ?? "9971";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-ad2.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], mgr: ["Sneha Rao", SNEHA], emp: ["Arjun Kapoor", ARJUN], rohan: ["Rohan Sharma", ROHAN] };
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
const at = (day, h = 15, m = 0) => new Date(`${day}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+05:30`);
const FLOWS = "access/approval-workflows.html", NOTES = "system/notifications.html", MINE = "account/notifications.html", SOURCES = "attendance/attendance-sources.html", SETTINGS = "system/settings.html", INBOX = "requests/approvals-inbox.html", HOME = "account/my-profile.html";
async function make(who, { width = 1280, height = 900, theme = "light", seed = FX.store } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(at(VIEW));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("ad2:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("ad2:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
  }, [theme, seed]);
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
  n.who = who;
}
async function go(n, page, query = "") {
  await n.t.goto(N + "/pages/" + page + query); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 500);
}
const texts = (t, sel) => t.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.innerText.trim()), sel);
const has = async (t, sel) => (await t.locator(sel).count()) > 0;
const clip = async (t, sel) => { await t.locator(sel).first().click({ timeout: 8000 }); await sleep(t, 450); };
const main = (t) => t.evaluate(() => document.querySelector("main").innerText);
const events = async (t) => (await store(t, "audit-trail"))?.events ?? [];
const dialogGone = async (t) => !(await has(t, ".modal.is-open"));
const focusId = (t) => t.evaluate(() => document.activeElement?.id ?? "");
const bellWords = (t) => t.evaluate(() => document.querySelector(".topbar__icon-btn--dot")?.getAttribute("aria-label") ?? "");
const bell = async (t) => { await clip(t, ".topbar__icon-btn--dot"); return t.evaluate(() => document.querySelector("#bell-panel")?.innerText ?? ""); };
const csv = (rows) => ({ name: "gate.csv", mimeType: "text/csv", buffer: Buffer.from(["Employee,Date,Time,In/Out", ...rows].join("\r\n")) });

if (ONLY.includes("G")) {
  console.log("\n--- G. Who may open what ---");
  const n = await make("admin");
  await go(n, SETTINGS);
  const links = await n.t.evaluate(() => [...document.querySelectorAll(".sidebar a:not(.nav__pin)")].map((a) => `${a.textContent.trim()}|${a.getAttribute("href")}`));   // RT2: folded groups hide their labels from innerText; pins are shortcuts
  const hit = (label, page) => links.filter((l) => l === `${label}|/pages/${page}`).length === 1;
  check("G1", "an Admin's sidebar has the three new pages, once each", hit("Approval workflows", FLOWS) && hit("Notifications", NOTES) && hit("Attendance sources", SOURCES), j(links.filter((l) => /workflow|notif|source/i.test(l))));
  for (const who of ["hr", "fin", "mgr", "emp"]) {
    await as(n, who); await go(n, HOME);
    const seen = await n.t.evaluate(() => [...document.querySelectorAll(".sidebar a")].map((a) => a.getAttribute("href")));
    const out = [];
    for (const p of [FLOWS, NOTES, SOURCES]) { await go(n, p); if (await has(n.t, ".a2-page")) out.push(p); }
    check(`G2-${who}`, `${who}: no link to them and the pages don't open`, !seen.some((h) => [FLOWS, NOTES, SOURCES].some((p) => h?.endsWith(p))) && out.length === 0, j(out));
    await go(n, MINE);
    check(`G3-${who}`, `${who}: My notifications opens, under My account`, (await texts(n.t, ".acct-tabs a")).join() === "Profile,Password,Appearance,Notifications" && (await texts(n.t, ".acct-tabs .is-active")).join() === "Notifications" && (await has(n.t, "#mn-events")), (await main(n.t)).slice(0, 200));
  }
  const box = n.t.locator('.topbar__search input[type="search"]');
  await box.click(); await box.fill("my notif"); await sleep(n.t, 500);
  check("G4", "the search finds My notifications once", ((await n.t.evaluate(() => document.querySelector("#search-results")?.innerText ?? "")).match(/My notifications/g) ?? []).length === 1);
  await n.ctx.close();
}

if (ONLY.includes("W")) {
  console.log("\n--- W. Approval workflows ---");
  const n = await make("admin"), t = n.t;
  await go(n, FLOWS);
  const kinds = await t.evaluate(() => [...document.querySelectorAll("#wf-table tbody tr")].map((r) => r.dataset.kind));
  check("W1", "every kind has a row: name, who decides, days", kinds.length === 16 /* PY2 (behaviour; was 15: settlement) */ /* PY1 (behaviour; was 14: payitem) */ /* RC1 (behaviour; was 12: requisition and offer) */ && new Set(kinds).size === kinds.length && (await texts(t, "#wf-table .a2-days")).every((x) => /^\d+ working days?$/.test(x)), j(kinds));
  check("W2", "the five fixed kinds show a padlock with its reason and no button", (await texts(t, "#wf-table tr[data-locked] .a2-lock")).length === 5 /* PY2 (behaviour; was 4: settlement) */ /* PY1 (behaviour; was 3: payitem) */ /* RC1 (behaviour; was 2: offer) */ && !(await has(t, "#wf-table tr[data-locked] button")) && /HR/.test(await t.evaluate(() => document.querySelector("#wf-locked")?.innerText ?? "")));
  check("W3", "the page says plainly that waiting requests keep their rules", /only for requests sent after it/.test(await t.innerText("#wf-note")));
  await clip(t, '[data-edit="leave"]');
  await t.fill("#wf-slaDays", "16"); await t.keyboard.press("Enter"); await sleep(t);
  check("W4", "16 days is refused on the field, which takes focus; nothing is stored", (await has(t, "#wf-slaDays-error")) && (await focusId(t)) === "wf-slaDays" && (await store(t, "workflow-settings")) === null, await focusId(t));
  await t.fill("#wf-slaDays", "5"); await t.selectOption("#wf-escalateTo", "hr"); await t.fill("#wf-reminderPct", "40");
  await t.locator("#wf-rejectNeedsComment").press("Space");
  await t.locator('button[form="wf-form"]').click(); await sleep(t, 500);
  const row = async () => t.evaluate(() => document.querySelector('#wf-table tr[data-kind="leave"]').innerText.replace(/\s+/g, " "));
  check("W5", "saved: the row shows 5 working days, HR, 40% and no comment needed; the Change button is on screen at 1280", (await dialogGone(t)) && /5 working days/.test(await row()) && /40%/.test(await row()) && /No comment needed/.test(await row()) && (await t.evaluate(() => { const b = document.querySelector('[data-edit="leave"]').getBoundingClientRect(); return b.right <= innerWidth - 24; })), await row());
  const last = (await events(t)).at(-1);
  check("W6", "one history line and one audit row say who and what", /Leave/i.test(await t.innerText("#wf-history li")) && /Aarav Mehta/.test(await t.innerText("#wf-history li")) && last.kind === "workflow-changed" && last.actorId === AARAV, j(last));
  await clip(t, '[data-reset="leave"]'); await t.locator("[data-confirm-ok]").click(); await sleep(t, 500);
  check("W7", "Reset brings the default back and is written down", !(await has(t, '[data-reset="leave"]')) && /Reset to default/.test(await t.innerText("#wf-history li")) && (await events(t)).at(-1).kind === "workflow-reset", await row());
  await t.locator('[data-edit="leave"]').focus(); await t.keyboard.press("Enter"); await sleep(t, 450);
  const inside = await t.evaluate(() => document.querySelector("#wf-modal")?.contains(document.activeElement));
  await t.keyboard.press("Escape"); await sleep(t, 450);
  check("W8", "keyboard: Enter opens, focus goes in, Escape closes and focus returns", inside && (await dialogGone(t)) && (await t.evaluate(() => document.activeElement?.dataset.edit)) === "leave");
  await n.ctx.close();
  // the manager's desk: one request sent before the change, one after it
  const m = await make("mgr", { seed: FX.ruled }), u = m.t;
  const stored = (await store(u, "leave-requests")).records;
  const of = (id) => stored.find((r) => r.id === id);
  check("W9", "only the request sent afterwards carries the new rules", !of(FX.info.early).workflow && of(FX.info.late).workflow?.slaDays === 8, j([of(FX.info.early).workflow, of(FX.info.late).workflow]));
  await go(m, INBOX);
  const reject = async (day) => { await u.locator("#inbox-table tbody tr", { hasText: "Rohan" }).filter({ hasText: day }).first().getByRole("button", { name: "Reject" }).click({ timeout: 8000 }); await sleep(u, 450); };
  await reject("21 Dec");
  const l1 = await u.evaluate(() => document.querySelector('label[for="reject-note"]')?.innerText);
  await u.locator('button[form="reject-note-form"]').click(); await sleep(u, 400);
  const stay = await has(u, "#reject-note-error");
  await u.keyboard.press("Escape"); await sleep(u, 450);
  if (await has(u, "[data-confirm-ok]")) { await u.locator("[data-confirm-ok]").click(); await sleep(u, 400); }
  await reject("23 Dec");
  const l2 = await u.evaluate(() => document.querySelector('label[for="reject-note"]')?.innerText);
  await u.locator('button[form="reject-note-form"]').click(); await sleep(u, 500);
  const after = ((await store(u, "leave-requests")).records).find((r) => r.id === FX.info.late);
  check("W10", "rejecting: the older request still needs a reason, the newer one doesn't", l1 === "Reason" && stay && l2 === "Note (optional)" && after.status === "rejected", j([l1, stay, l2, after.status]));
  await m.ctx.close();
  // the inbox's card keeps the longest delegation only
  const h = await make("hr");
  await go(h, INBOX);
  const card = h.t.locator("#approval-rules");
  if (await h.t.evaluate(() => { const d = document.querySelector("#approval-rules details"); if (d) d.open = true; return Boolean(d); })) await sleep(h.t);
  check("W11", "the inbox card: the longest delegation, no days of its own", (await card.locator("#max-delegation").count()) === 1 && (await card.locator('[id^="sla-"]').count()) === 0 && /set by an Admin|An Admin sets/ /* POLISH-2 F: shorter words */.test(await card.evaluate((e) => e.textContent)));
  await h.ctx.close();
}

if (ONLY.includes("N")) {
  console.log("\n--- N. Notifications, for everyone and for me ---");
  const n = await make("emp"), t = n.t;
  await go(n, HOME);
  check("N1", "an announcement is in the bell to start with", /1 new announcement/.test(await bellWords(t)) && /Open Announcements to read/.test(await bell(t)));
  await go(n, MINE);
  check("N2", "approvals, openings and offers to approve, security, checklist tasks and escalations are always on, with no switch", (await t.evaluate(() => [...document.querySelectorAll("#mn-events li[data-locked]")].map((l) => [l.dataset.event, l.querySelectorAll("input").length]))).map((x) => x.join(":")).sort().join() === "approvals:0,checklist-tasks:0,escalations:0,hiring-approvals:0,security:0,settlement-waiting:0" /* PY2: settlement-waiting */ /* RC1: hiring-approvals */);
  await t.locator("#mn-announcements").focus(); await t.keyboard.press("Space"); await sleep(t, 450);
  check("N3", "keyboard: Space mutes it for me; the bell lets go of it at once", (await store(t, `notification-prefs:${ARJUN}`)).muted.join() === "announcements" && !/announcement/.test(await bellWords(t)), await bellWords(t));
  check("N4", "muting left the announcement and its record alone", (await store(t, "announcements")).posts.length >= 1 && (await events(t)).at(-1).kind === "notification-prefs-changed");
  await as(n, "rohan"); await go(n, HOME);
  check("N5", "nobody else's bell changed", /1 new announcement/.test(await bellWords(t)), await bellWords(t));
  await go(n, MINE);
  await t.getByRole("radio", { name: "Counts only" }).click(); await sleep(t, 400);
  const b = await bell(t);
  check("N6", "Counts only: one counted line, no titles", /1 new announcement/.test(b) && !/Open Announcements/.test(b) && (await has(t, '#bell-counts [data-count="post"]')), b);
  await t.keyboard.press("Escape");
  await as(n, "admin"); await go(n, NOTES);
  check("N7", "the Admin's page: mandatory ones have no switch; e-mail in one calm line", (await t.locator("#nt-mandatory input").count()) === 0 && (await t.locator("#nt-mandatory li").count()) === 6 /* PY2 (behaviour; was 5: settlement-waiting) */ /* RC1 (behaviour; was 4: hiring-approvals) */ && (await main(t)).split("E-mail comes with the server").length === 2);
  await t.locator("#nt-announcements").press("Space"); await sleep(t, 450);
  check("N8", "turned off for everyone: stored, audited", (await store(t, "notification-settings")).events.announcements.bell === false && (await events(t)).at(-1).kind === "notification-setting-changed");
  await as(n, "rohan"); await go(n, HOME);
  check("N9", "now nobody's bell shows it", !/announcement/.test(await bellWords(t)), await bellWords(t));
  await go(n, MINE);
  check("N10", "a person's page says it is off for everyone, with no switch", /Off for everyone/.test(await t.innerText('[data-event="announcements"]')) && !(await has(t, "#mn-announcements")));
  await n.ctx.close();
  // due soon: 1 of 8 working days at 25% is not yet; the older request (2 days, 50%) is
  const m = await make("mgr", { seed: FX.ruled });
  await go(m, HOME);
  const words = await bell(m.t);
  check("N11", "a request past its reminder point is marked due soon in the approver's bell", (words.match(/Due soon/g) ?? []).length === 1, words.replace(/\s+/g, " "));
  await m.t.keyboard.press("Escape"); await go(m, MINE); await m.t.locator("#mn-sla-reminders").press("Space"); await sleep(m.t, 400);
  const quiet = await bell(m.t);
  check("N12", "muting due soon removes the mark, never the waiting request", !/Due soon/.test(quiet) && /Rohan/.test(quiet), quiet.slice(0, 300));
  await m.ctx.close();
}

if (ONLY.includes("S")) {
  console.log("\n--- S. Settings sections ---");
  const n = await make("admin"), t = n.t;
  await go(n, SETTINGS);
  const ids = ["company-details", "format-settings", "security-settings", "data-kept", "about-app"];
  check("S1", "the five sections are on the Settings page, each with its link", (await t.evaluate((l) => l.every((i) => document.querySelectorAll(`#${i}`).length === 1 && document.querySelector(`.settings__link[href="#${i}"]`)), ids)));
  check("S2", "sign-in settings say they are settings only, and the version is the app's", /take effect when real sign-in comes with the server/.test(await t.innerText("#security-settings"))   /* POLISH-1: QA-FIX2 (#58) made idle sign-out work, so the note no longer says "Settings only" */ && /\d+\.\d+\.\d+/.test(await t.innerText("#about-app")));
  await t.fill("#st-shortName", "Nimbus"); await t.fill("#st-address", "12 Baner Road, Pune 411045"); await t.locator("#company-details-form button[type=submit]").click(); await sleep(t, 450);
  check("S3", "company details save: stored and audited by field name only", (await store(t, "company-settings")).values.shortName === "Nimbus" && (await events(t)).at(-1).detail === "details: shortName, address", j((await events(t)).at(-1)));
  await t.setInputFiles("#st-logo", { name: "notes.png", mimeType: "image/png", buffer: Buffer.from("not a picture") }); await sleep(t, 400);
  check("S4", "a file that isn't a picture is refused under the field", await has(t, "#st-logo-error"));
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
  await t.setInputFiles("#st-logo", { name: "logo.png", mimeType: "image/png", buffer: png }); await sleep(t, 400);
  const shown = await has(t, "#st-logo-box img");
  await t.locator("#company-details-form button[type=submit]").click(); await sleep(t, 450);
  // ROUNDC: Round B moved the company's mark out of the sidebar (the product's mark there now); the logo shows in the top bar's About link
  check("S5", "a real picture previews, saves and shows in the top bar's company mark", shown && (await store(t, "company-settings")).values.logo?.name === "logo.png" && (await has(t, ".topbar__brand img")), (await t.evaluate(() => document.querySelector(".topbar__brand")?.outerHTML.slice(0, 300))));
  await t.fill("#st-minPassword", "4"); await t.locator("#security-settings-form button[type=submit]").click(); await sleep(t, 400);
  check("S6", "a shortest password of 4 is refused, and focus is on it", (await has(t, "#st-minPassword-error")) && (await focusId(t)) === "st-minPassword" && (await store(t, "security-settings")) === null);
  await t.selectOption("#st-fyStart", "january"); await t.locator("#format-settings-form button[type=submit]").click(); await sleep(t, 400);
  await go(n, "company/about.html");
  const about = await main(t);
  check("S7", "About shows the saved address and financial year", /12 Baner Road, Pune 411045/.test(about) && /January/.test(about), about.slice(0, 500));
  await n.ctx.close();
}

if (ONLY.includes("T")) {
  console.log("\n--- T. Attendance sources ---");
  const n = await make("admin"), t = n.t;
  await go(n, SOURCES);
  check("T1", "the app's own check-in is the first source and can't be turned off; the page says devices wait for the server", (await t.locator("#as-table tbody tr").count()) === 1 && /Always on/.test(await t.innerText("#as-table tbody")) && /when the server is running/.test(await t.innerText("#as-note")));
  await clip(t, "#as-add"); await t.locator('button[form="as-form"]').click(); await sleep(t);
  check("T2", "a source needs a name and a kind", (await has(t, "#as-name-error")) && (await focusId(t)) === "as-name");
  await t.fill("#as-name", "Front gate"); await t.selectOption("#as-kind", "biometric"); await t.locator('button[form="as-form"]').click(); await sleep(t, 700);
  const key = await t.inputValue("#as-key"), kept = await t.evaluate(() => JSON.stringify({ ...localStorage }));
  check("T3", "a device's key is shown once; only its hash is stored", key.length > 20 && !kept.includes(key) && (await store(t, "attendance-sources")).list[0].keyHash?.length > 20, key.length);
  await t.getByRole("button", { name: "I've copied it" }).click(); await sleep(t, 450);
  check("T4", "afterwards the page can't show it again", !(await main(t)).includes(key) && !(await has(t, "#as-key")));
  await clip(t, "#as-add"); await t.fill("#as-name", "Gate register"); await t.selectOption("#as-kind", "file"); await t.locator('button[form="as-form"]').click(); await sleep(t, 600);
  const id = (await store(t, "attendance-sources")).list[1].id;
  check("T5", "a file source has no key and two sources have two ids", id === "AS-2" && (await store(t, "attendance-sources")).list[1].keyHash === null);
  await n.ctx.close();

  const m = await make("admin", { seed: FX.ruled }), u = m.t;
  const { id: who, date: free } = FX.info.free;   // a person's day with nothing recorded (the fixture asked the check itself)
  await go(m, SOURCES);
  await clip(u, `[data-import="${FX.info.file}"]`);
  const before = await u.evaluate(() => localStorage.getItem("officeos:attendance"));
  await u.setInputFiles("#as-file", csv(["EMP-9999,2026-12-02,09:30,In", `${who},${free},09:30,In`, `${who},${free},18:30,Out`])); await sleep(u, 900);
  check("T6", "the check lists what is ready and what is left out, and writes nothing", /Nothing has been added yet/.test(await u.innerText("#as-check")) && /Row 2: no employee has this ID/.test(await u.innerText("#as-problems")) && (await u.evaluate(() => localStorage.getItem("officeos:attendance"))) === before, await u.innerText("#as-import"));
  {
    await clip(u, "#as-import-add"); await sleep(u, 500);
    const rec = (await store(u, "attendance")).records.find((r) => r.userId === who && r.date === free);
    check("T7", "added: one day, tagged with its source", rec?.checkIn === "09:30" && rec?.checkOut === "18:30" && rec?.checkInSource === `import:${FX.info.file}`, j(rec));
    await clip(u, `[data-import="${FX.info.file}"]`); await u.setInputFiles("#as-file", csv([`${who},${free},10:30,In`])); await sleep(u, 900);
    check("T8", "a day already recorded is left out, and Add stays off", await u.locator("#as-import-add").isDisabled() && /Row 2/.test(await u.innerText("#as-problems")), await u.innerText("#as-import"));
    await u.keyboard.press("Escape"); await sleep(u, 450);
  }
  await u.locator(`#as-on-${FX.info.file}`).press("Space"); await sleep(u, 450);
  check("T9", "turned off: it takes no file", await u.locator(`[data-import="${FX.info.file}"]`).isDisabled());
  await clip(u, `[data-remove="${FX.info.gate}"]`); await u.locator("[data-confirm-ok]").click(); await sleep(u, 450);
  check("T10", "removed: gone from the page, its record kept", !(await has(u, `tr[data-source="${FX.info.gate}"]`)) && Boolean((await store(u, "attendance-sources")).list.find((s) => s.id === FX.info.gate)?.removedAt));
  await m.ctx.close();
}

if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const shots = [], dim = new Map(), small = [];
  const weak = (t) => t.evaluate(() => {
    const rgba = (c) => { const m = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?/); if (m) return [m[1] * 255, m[2] * 255, m[3] * 255, m[4] == null ? 1 : +m[4]]; const n = (c.match(/[\d.]+/g) ?? [0, 0, 0, 0]).map(Number); return [n[0], n[1], n[2], n[3] ?? 1]; };
    const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); };
    const over = (a, b) => [0, 1, 2].map((i) => a[i] * a[3] + b[i] * (1 - a[3])).concat(1), out = [];
    const seen = (n) => { const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); for (let x = w.nextNode(); x; x = w.nextNode()) {
      const e = x.parentElement, s = getComputedStyle(e), r = e.getBoundingClientRect();
      if (!x.textContent.trim() || s.visibility === "hidden" || r.width < 2 || r.height < 2 || e.closest(".al-sr, .a2-sr, .visually-hidden, option, optgroup, script, style, :disabled, [aria-disabled='true']")) continue;
      const stack = []; let skip = false; for (let b = e; b; b = b.parentElement) { const bs = getComputedStyle(b); if (bs.backgroundImage !== "none") { skip = true; break; } const c = rgba(bs.backgroundColor); if (c[3] > 0) stack.push(c); if (c[3] === 1) break; }
      if (skip) continue;
      const bg = stack.reverse().reduce((b, c) => over(c, b), [255, 255, 255, 1]), fg = over(rgba(s.color), bg), a = lum(fg), b = lum(bg), ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), size = parseFloat(s.fontSize), min = size >= 24 || (size >= 18.66 && +s.fontWeight >= 700) ? 3 : 4.5;
      if (ratio < min - 0.01) out.push(`${x.textContent.trim().slice(0, 40)} ${ratio.toFixed(2)} (${e.className || e.tagName})`);
    } };
    for (const n of document.querySelectorAll("main, [role=dialog]")) seen(n);
    return [...new Set(out)];
  });
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const tag = `${width}-${theme}`;
    const snap = async (n, name, full = true) => { await SHOT(n.t, `x-${name}-${tag}`, full); shots.push([`${name}-${tag}`, !(await sideways(n.t))]); const w = await weak(n.t); if (w.length) dim.set(`${name}-${tag}`, w); };
    const n = await make("admin", { width, theme, seed: FX.ruled });
    await go(n, FLOWS); await snap(n, "workflows");
    await clip(n.t, '[data-edit="leave"]'); await snap(n, "workflow-dialog", false); await n.t.keyboard.press("Escape"); await sleep(n.t, 450);
    await go(n, NOTES); await snap(n, "notifications");
    await go(n, MINE); await snap(n, "mine");
    await go(n, SETTINGS); await snap(n, "settings");
    await go(n, SOURCES); await snap(n, "sources");
    await clip(n.t, "#as-add"); await n.t.selectOption("#as-kind", "biometric"); await snap(n, "source-dialog", false); await n.t.keyboard.press("Escape"); await sleep(n.t, 450);
    if (await has(n.t, "[data-confirm-ok]")) { await n.t.locator("[data-confirm-ok]").click(); await sleep(n.t, 450); }
    await clip(n.t, `[data-newkey="${FX.info.gate}"]`); await n.t.locator("[data-confirm-ok]").click(); await sleep(n.t, 700); await snap(n, "key-dialog", false); await n.t.getByRole("button", { name: "I've copied it" }).click(); await sleep(n.t, 450);
    await clip(n.t, `[data-import="${FX.info.file}"]`); await n.t.setInputFiles("#as-file", csv(["EMP-9999,2026-12-02,09:30,In", `${FX.info.free.id},${FX.info.free.date},09:30,In`, `${FX.info.free.id},${FX.info.free.date},18:30,Out`, `${AARAV},2026-12-14,09:10,In`])); await sleep(n.t, 900); await snap(n, "import-dialog", false);
    await n.t.keyboard.press("Escape"); await sleep(n.t, 450);
    await as(n, "mgr"); await go(n, HOME); await bell(n.t); await snap(n, "bell", false);
    await go(n, MINE); await n.t.getByRole("radio", { name: "Counts only" }).click(); await sleep(n.t, 400); await bell(n.t); await snap(n, "bell-counts", false); await n.t.keyboard.press("Escape");
    await as(n, "hr"); await go(n, INBOX); await n.t.evaluate(() => { const d = document.querySelector("#approval-rules"); (d.matches("details") ? d : d.querySelector("details") ?? {}).open = true; d.scrollIntoView(); }); await sleep(n.t); await snap(n, "inbox-rules", false);
    await n.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 48 && shots.every((s) => s[1]), j([shots.length, ...shots.filter((s) => !s[1]).map((s) => s[0])]));
  check("X2", "every text on them reaches its contrast (4.5, large text 3)", dim.size === 0, j([...dim]).slice(0, 560));
}

if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
}
await browser.close();
stop();
console.log(`\nad2: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);