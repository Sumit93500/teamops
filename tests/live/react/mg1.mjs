// MG1's harness (bundled Chromium, headless): approvals reach someone who can decide (data/approvers.js), and the CI2 rulings. Read by meaning
// (ids, roles, words, what the stores hold after a press), never by pixels.
// usage: node mg1.mjs <app dist> <repo root> <shots dir>   [ONLY=ABCDEFXZ]
// The data for each scene is made by the repo's own data layer at the scene's clock, in a child node process (node mg1.mjs --fixture
// <repo root> <scene> <file>), and put in the browser's storage before the app loads. IST.
//   A  the flag: the employee form's People manager switch (HR, Admin; saved, audited); the profile's "Approver: X (via Y)"; off re-routes
//   B  delegation: a people manager hands on their approvals (the card); the delegate's inbox marks it and filters it ("Delegated to you");
//      the delegator sees it read-only; the requester sees "Waiting for X (covering for Y)"; End brings it back; HR sees every one, with End
//   C  escalation: after the SLA the item moves up: "Escalated" on the item and in the chips, both approvers see it, the bell tells the new
//      approver and the requester ("moved up to ..."); HR's Approval rules card
//   D  the CI2 rulings: no Temporary home card on My locations; its way to ask for a temporary place; the check-in picker's footer link
//   E  the sidebar: My locations under Me after My visits (RT3; was Time & Attendance after Attendance requests), highlighted, no back link; Find a page finds it once;
//      the sidebar keeps its scroll; the request page keeps its back link
//   X  the review set at 1280 and 412, light and dark; no sideways scroll
//   Z  contrast of the new pieces in both themes; no page or console errors
import path from "node:path";
import fs from "node:fs";

// ---------- the fixture (a child process: Date and localStorage are the data layer's here, never the browser's) ----------
if (process.argv[2] === "--fixture") {
  const [ROOT, scene, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at("2026-12-09", 9);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const must = (r, w) => { if (!r.ok) throw new Error(`${w}: ${r.error}`); return r.record ?? r; };
  const S = await imp("data/store.js");
  const LV = await imp("data/leave-store.js");
  const AP = await imp("data/approvers.js");
  const L = await imp("data/locations-store.js");
  const A = await imp("data/attendance-store.js");
  A.monthFor("EMP-1001", 2026, 12);
  S.getAllUsers();
  const info = {};
  const ask = (id, from) => must(LV.applyLeave(id, { type: "casual", from, to: from, duration: "full", reason: "Family function" }), "leave");
  if (scene === "deleg" || scene === "delegset") {   // Rohan asks on the 9th; Sneha hands everything to Kabir from the 10th
    info.leave = ask("EMP-1042", "2026-12-21").id;
    if (scene === "deleg") must(AP.setDelegation("EMP-1029", { toId: "EMP-1008", from: "2026-12-10", to: "2026-12-18" }), "delegation");
  }
  if (scene === "esc") {   // Sneha reports to Aarav; Rohan's leave sent on the 9th waits past the 2 working days by the 14th
    const box = JSON.parse(mem.get("officeos:users"));
    Object.assign(box.records.find((u) => u.id === "EMP-1029"), { reportingManagerId: "EMP-1001", reportingManager: "Aarav Mehta" });
    mem.set("officeos:users", JSON.stringify(box));
    info.leave = ask("EMP-1042", "2026-12-21").id;
  }
  if (scene === "unflag") must(AP.setPeopleManager("EMP-1003", "EMP-1008", false), "flag");
  if (scene === "places") must(L.setHomeEligible("EMP-1003", "EMP-1105", true), "eligible");
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:"))), info }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
// the delegation form uses native selects (components/Form.jsx)
const optionLabels = (t, id) => t.evaluate((i) => [...document.querySelectorAll(`#${i} option`)].filter((o) => o.value).map((o) => o.textContent), id);
const pick = (t, id, label) => t.selectOption(`#${id}`, { label });
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "ABCDEXZ";
const PORT = process.env.PORT ?? "9980";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const FIX = {};
const fixture = (scene) => { if (!FIX[scene]) { const f = path.join(SHOTS, `fixture-${scene}.json`); execFileSync(process.execPath, [new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"), "--fixture", ROOT, scene, f], { stdio: "inherit" }); FIX[scene] = JSON.parse(fs.readFileSync(f, "utf8")); } return FIX[scene]; };
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], kabir: ["Kabir Shah", "EMP-1008"], mgr: ["Sneha Rao", "EMP-1029"], rohan: ["Rohan Gupta", "EMP-1042"], emp: ["Arjun Kapoor", "EMP-1105"] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: true }); } catch {} };
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
const toast = async (t) => { await sleep(t, 250); return (await t.evaluate(() => [...document.querySelectorAll(".toast .toast__text")].map((e) => e.textContent.trim()))).at(-1) ?? null; };
const txt = (t, sel) => t.evaluate((s) => { const e = document.querySelector(s); return e && !e.hidden ? e.innerText.replace(/\s+/g, " ").trim() : null; }, sel);
const at = (day, h = 10, m = 0) => new Date(`${day}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+05:30`);

async function make(who, { scene = "base", width = 1280, height = 900, theme = "light", clock = at("2026-12-10") } = {}) {
  const fx = fixture(scene);
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(clock);
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("mg1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("mg1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));   // POLISH-1: the rail is the default now; these checks read the expanded list
  }, [theme, fx.store]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who, scene, theme, info: fx.info };
  await go(n, "auth/login.html");
  if (who) await as(n, who);
  return n;
}
async function as(n, who) {
  const [label, id] = WHO[who];
  await n.t.evaluate(([l, id, th]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th })); }, [label, id, n.theme]);
  n.who = who;
}
async function go(n, page, who) {
  if (who) await as(n, who);
  await n.t.goto(N + (page.startsWith("/") ? page : "/pages/" + page)); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 450);
}
const INBOX = "requests/approvals-inbox.html";
const DASH = "dashboard/employee.html";
// the pending rows of the inbox: [{ title, flags: [data-flag], text }]
// the pending rows of the inbox (its first table: the list; "recently decided" is another)
const rows = (t) => t.evaluate(() => [...(document.querySelector("main table")?.querySelectorAll("tbody tr") ?? [])].map((tr) => ({ text: tr.innerText.replace(/\s+/g, " ").trim(), flags: [...tr.querySelectorAll("[data-flag]")].map((f) => f.dataset.flag), flagText: [...tr.querySelectorAll("[data-flag]")].map((f) => f.textContent.trim()) })));
const chips = (t) => t.evaluate(() => [...document.querySelectorAll(".ap-chip")].map((c) => ({ chip: c.dataset.chip, text: c.innerText.replace(/\s+/g, " ").trim(), pressed: c.getAttribute("aria-pressed") })));
const audit = async (t) => ((await store(t, "audit-trail"))?.events ?? []).map((e) => e.kind);

// ---------- A ----------
if (ONLY.includes("A")) {
  console.log("\n--- A. The people-manager flag ---");
  let n = await make("hr");
  await go(n, "users/user-profile.html?id=EMP-1023");
  check("A1", "Meera's profile: Approver Kabir Shah (via manager)", /Approver Kabir Shah \(via manager\)/.test(await txt(n.t, "#profile-service") ?? ""), await txt(n.t, "#profile-service"));
  await go(n, "users/user-profile.html?id=EMP-1008");
  check("A2", "Kabir's profile: People manager Yes; his own approver is Aarav", /People manager Yes/.test(await txt(n.t, "#profile-service") ?? "") && /Approver Aarav Mehta \(via manager\)/.test(await txt(n.t, "#profile-service") ?? ""), await txt(n.t, "#profile-service"));
  await go(n, "users/user-form.html?id=EMP-1008&section=employment");
  const sw = await n.t.evaluate(() => { const e = document.getElementById("people-manager"); return e ? { role: e.getAttribute("role"), checked: e.checked, disabled: e.disabled, hint: document.getElementById("people-manager-hint")?.textContent } : null; });
  check("A3", "the employee form (HR): a People manager switch after Reporting manager, on for Kabir (he has reports)", sw?.role === "switch" && sw.checked && !sw.disabled && /next people manager up, or to HR/.test(sw.hint ?? "")
    && await n.t.evaluate(() => { const m = document.getElementById("manager")?.closest(".ds-field"); return Boolean(m) && m.compareDocumentPosition(document.getElementById("people-manager-field")) === Node.DOCUMENT_POSITION_FOLLOWING; }), j(sw));
  await n.t.click("label[for=people-manager]");
  await n.t.click('[data-step="review"]'); await sleep(n.t, 200);
  check("A4", "the review lists it: People manager No", /People manager No/.test(await txt(n.t, "main") ?? ""));
  await n.t.click('main button[type="submit"]'); await sleep(n.t, 600);
  const flags = await store(n.t, "manager-flags");
  check("A5", "saved in its own box (by Priya), audited people-manager-set; the user record has no flag field", flags?.flags?.["EMP-1008"]?.value === false && flags.flags["EMP-1008"].by === "EMP-1003" && (await audit(n.t)).includes("people-manager-set")
    && !("peopleManager" in ((await store(n.t, "users")).records.find((u) => u.id === "EMP-1008") ?? {})), j(flags));
  await go(n, "users/user-profile.html?id=EMP-1023");
  check("A6", "off re-routes at once: Meera's approver is Aarav Mehta (via next manager up)", /Approver Aarav Mehta \(via next manager up\)/.test(await txt(n.t, "#profile-service") ?? ""), await txt(n.t, "#profile-service"));
  await n.ctx.close();
  n = await make("mgr");
  await go(n, "users/user-form.html?id=EMP-1042&section=employment");
  check("A7", "Sneha (no users:edit) can't open the form to change it", !(await n.t.$("#people-manager")) || await n.t.evaluate(() => document.getElementById("people-manager").disabled));
  await n.ctx.close();
}

// ---------- B ----------
if (ONLY.includes("B")) {
  console.log("\n--- B. Delegation ---");
  let n = await make("mgr", { scene: "delegset" });
  await go(n, INBOX);
  check("B1", "Sneha's inbox: a 'Delegate my approvals' card with its form", (await txt(n.t, "#delegation-card h2, #delegation-card h3"))?.startsWith("Delegate my approvals") && Boolean(await n.t.$("#delegation-form")), await txt(n.t, "#delegation-card"));
  check("B2", "the covering list offers only people managers (Aarav, Kabir)", j(await optionLabels(n.t, "dg-to")) === j(["Aarav Mehta", "Kabir Shah"]), j(await optionLabels(n.t, "dg-to")));
  await n.t.click("#delegation-save"); await sleep(n.t, 300);
  check("B3", "sent empty: the error says who covers, nothing saved", /Choose who covers/.test(await txt(n.t, "#delegation-form") ?? "") && !(await store(n.t, "delegations")));
  await pick(n.t, "dg-to", "Kabir Shah");
  await n.t.fill("#dg-start", "2026-12-10"); await n.t.fill("#dg-end", "2027-02-10");
  await n.t.click("#delegation-save"); await sleep(n.t, 300);
  check("B4", "more than 60 days is refused, on the last day's field", /at most 60 days/.test(await txt(n.t, "#delegation-form") ?? "") && !(await store(n.t, "delegations")));
  await n.t.fill("#dg-end", "2026-12-18");
  await n.t.click("#delegation-save");
  const said = await toast(n.t);
  const dg = (await store(n.t, "delegations"))?.list ?? [];
  check("B5", "handed on: saved (Sneha to Kabir, 10 to 18 Dec, all), a toast, the row Active with End", dg.length === 1 && dg[0].toId === "EMP-1008" && dg[0].kinds === "all" && /handed on to Kabir Shah/.test(said ?? "") && (await n.t.$eval('[data-delegation="DG-1"]', (e) => e.dataset.state)) === "live" && Boolean(await n.t.$('[data-end="DG-1"]')), j([dg, said]));
  check("B6", "audited delegation-set", (await audit(n.t)).includes("delegation-set"));
  check("B7", "Sneha sees Rohan's leave read-only: 'Delegated to Kabir Shah', and it left her pending list", new RegExp(`Leave request: Rohan Gupta Delegated to Kabir Shah\\. ${n.info.leave} Read-only`).test(await txt(n.t, "#handed-on") ?? "") && !(await rows(n.t)).some((r) => /Rohan Gupta/.test(r.text) && /Leave/.test(r.text)), await txt(n.t, "#handed-on"));
  await go(n, DASH, "rohan");
  check("B8", "Rohan's dashboard: 'Waiting for Kabir Shah (covering for Sneha Rao)'", /Waiting for Kabir Shah \(covering for Sneha Rao\)/.test(await txt(n.t, "main") ?? ""));
  await go(n, INBOX, "kabir");
  let r = await rows(n.t);
  const mine = r.find((x) => /Rohan Gupta/.test(x.text));
  check("B9", "Kabir's inbox: Rohan's leave, marked 'Delegated by Sneha Rao'", mine && mine.flags.includes("delegated") && mine.flagText.includes("Delegated by Sneha Rao"), j(r));
  let c = await chips(n.t);
  const nDel = r.filter((x) => x.flags.includes("delegated")).length;   // the seed's own items waiting for Sneha are delegated too
  check("B10", "the chips: All, Delegated to you N (the marked rows), Escalated 0; All pressed", nDel >= 1 && j(c.map((x) => [x.chip, x.text, x.pressed])) === j([["all", "All", "true"], ["delegated", `Delegated to you ${nDel}`, "false"]] /* TE1 (behaviour; MG1 ruling: a chip whose count is 0 is hidden; was also Escalated 0) */), j([nDel, c]));
  await n.t.click('[data-chip="delegated"]'); await sleep(n.t, 200);
  r = await rows(n.t);
  check("B11", "'Delegated to you' shows only the delegated rows", r.length >= 1 && r.every((x) => x.flags.includes("delegated")), j(r.map((x) => x.text.slice(0, 50))));
  await n.ctx.close();
  n = await make("hr", { scene: "deleg" });
  await go(n, INBOX);
  check("B12", "HR's card is 'Delegations': Sneha Rao to Kabir Shah, with End and the form for anyone", (await txt(n.t, "#delegation-card h2, #delegation-card h3"))?.startsWith("Delegations") && /Sneha Rao to Kabir Shah/.test(await txt(n.t, '[data-delegation="DG-1"]') ?? "") && Boolean(await n.t.$('[data-end="DG-1"]')) && Boolean(await n.t.$("#dg-from")), await txt(n.t, "#delegation-card"));
  await pick(n.t, "dg-from", "Aarav Mehta");
  await pick(n.t, "dg-to", "Kabir Shah");
  await n.t.fill("#dg-start", "2026-12-21"); await n.t.fill("#dg-end", "2026-12-22");
  await n.t.click("#delegation-save"); await sleep(n.t, 300);
  check("B13", "setting one for someone needs a note", /Say why/.test(await txt(n.t, "#delegation-form") ?? "") && (await store(n.t, "delegations")).list.length === 1);
  await n.t.fill("#dg-note", "Aarav is at the board meeting"); await n.t.click("#delegation-save"); await sleep(n.t, 400);
  let list = (await store(n.t, "delegations")).list;
  check("B14", "with a note it is saved, set by Priya", list.length === 2 && list[1].fromId === "EMP-1001" && list[1].setBy === "EMP-1003" && list[1].note === "Aarav is at the board meeting", j(list));
  await n.t.click('[data-end="DG-1"]'); await sleep(n.t, 500);
  list = (await store(n.t, "delegations")).list;
  check("B15", "HR ends Sneha's: ended by Priya, audited delegation-ended, the row says Ended", Boolean(list[0].endedAt) && list[0].endedBy === "EMP-1003" && (await audit(n.t)).includes("delegation-ended") && (await n.t.$eval('[data-delegation="DG-1"]', (e) => e.dataset.state)) === "ended");
  await go(n, INBOX, "mgr");
  check("B16", "back with Sneha: no read-only card, Rohan's leave is hers again", !(await n.t.$("#handed-on")) && (await rows(n.t)).some((x) => /Rohan Gupta/.test(x.text)));
  await n.ctx.close();
  n = await make("mgr", { scene: "deleg", clock: at("2026-12-19") });
  await go(n, INBOX);
  check("B17", "after its last day it ends by itself: Sneha decides again, nothing written", !(await n.t.$("#handed-on")) && (await rows(n.t)).some((x) => /Rohan Gupta/.test(x.text)) && !(await audit(n.t)).includes("delegation-ended"));
  await n.ctx.close();
  n = await make("rohan", { scene: "deleg" });
  await go(n, INBOX);
  check("B18", "Rohan (not a people manager) has no delegation card", !(await n.t.$("#delegation-card")));
  await n.ctx.close();
}

// ---------- C ----------
if (ONLY.includes("C")) {
  console.log("\n--- C. Escalation and the rules ---");
  let n = await make("admin", { scene: "esc", clock: at("2026-12-14") });
  await go(n, INBOX);
  let r = await rows(n.t);
  const ours = (x) => /Rohan Gupta/.test(x.text) && /21 Dec/.test(x.text);   // the round's own leave (the seed's September items move up too)
  const it = r.find(ours);
  check("C1", "on the 14th Rohan's leave reached Aarav: marked Escalated, the details say from whom and after how long", it && it.flags.includes("escalated") && /Escalated from Sneha Rao after 2 working days/.test(it.text), j(r.map((x) => x.text.slice(0, 160))));
  const c = await chips(n.t);
  const nEsc = r.filter((x) => x.flags.includes("escalated")).length;
  check("C2", "the chips count the marked rows: Escalated N", nEsc >= 1 && c.some((x) => x.chip === "escalated" && x.text === `Escalated ${nEsc}`), j([nEsc, c]));
  await n.t.click('[data-chip="escalated"]'); await sleep(n.t, 200);
  const escRows = await rows(n.t);
  check("C3", "'Escalated' shows only escalated rows, ours among them", escRows.every((x) => x.flags.includes("escalated")) && escRows.some(ours), j(escRows.map((x) => x.text.slice(0, 90))));
  await n.t.click(".topbar__icon-btn--dot"); await sleep(n.t, 400);
  check("C4", "Aarav's bell: 'Moved up to you'", /Moved up to you/.test(await txt(n.t, ".bell-panel") ?? ""), await txt(n.t, ".bell-panel"));
  await n.t.keyboard.press("Escape");
  await go(n, INBOX, "mgr");
  check("C5", "Sneha still sees it, marked Escalated", (await rows(n.t)).some((x) => ours(x) && x.flags.includes("escalated")));
  await go(n, DASH, "rohan");
  const bell = await n.t.evaluate(() => document.querySelector(".topbar__icon-btn--dot")?.getAttribute("aria-label") ?? null);
  const moved = Number((bell ?? "").match(/(\d+) of your requests moved up/)?.[1] ?? 0);
  check("C6", "Rohan's bell counts his requests that moved up (ours and the seed's September one)", moved === 2, bell);
  await n.t.click(".topbar__icon-btn--dot"); await sleep(n.t, 400);
  check("C7", "the bell says it: 'Your leave request ... moved up to Aarav Mehta'", new RegExp(`Your leave request ${n.info.leave} moved up to Aarav Mehta`).test(await txt(n.t, "#bell-feed") ?? ""), await txt(n.t, "#bell-feed"));
  const before = await n.t.evaluate(() => localStorage.getItem("officeos:approval-notices"));
  const key = await n.t.$eval("#bell-feed li[data-moved-notice]", (li) => li.dataset.movedNotice);
  await n.t.click("#bell-feed li[data-moved-notice] a"); await sleep(n.t, 500);
  const bell2 = await n.t.evaluate(() => document.querySelector(".topbar__icon-btn--dot")?.getAttribute("aria-label") ?? "");
  check("C8", "opening one marks it read (only then); the bell counts one fewer", before === null && j((await store(n.t, "approval-notices"))?.read?.["EMP-1042"]) === j([key]) && /1 of your requests moved up/.test(bell2), j([key, bell2]));
  await go(n, DASH);
  check("C9", "Rohan's dashboard: 'Waiting for Aarav Mehta'", /Waiting for Aarav Mehta/.test(await txt(n.t, "main") ?? ""));
  await n.ctx.close();
  n = await make("admin", { scene: "esc", clock: at("2026-12-11") });
  await go(n, INBOX);
  check("C10", "on the 11th (2 working days) it hasn't moved: not in Aarav's list", !(await rows(n.t)).some((x) => /Rohan Gupta/.test(x.text) && /21 Dec/.test(x.text)) && (await rows(n.t)).length > 0);
  await n.ctx.close();
  n = await make("hr");
  await go(n, INBOX);
  // AD2 (behaviour; the working days moved to the Admin's Approval workflows page, react/ad2.mjs W): the card keeps the longest delegation
  const vals = await n.t.evaluate(() => [document.querySelectorAll('#approval-rules [id^="sla-"]').length, document.getElementById("max-delegation")?.value]);
  check("C11", "HR's Approval rules card: delegation up to 60 days, no working days of its own", j(vals) === j([0, "60"]), j(vals));
  await n.t.fill("#max-delegation", "0"); await n.t.click("#approval-rules-save"); await sleep(n.t, 300);
  check("C12", "0 is refused on its field", /whole number of days from 1 to \d+/.test(await txt(n.t, "#approval-rules") ?? "") && !(await store(n.t, "approval-rules")));
  await n.t.fill("#max-delegation", "45"); await n.t.click("#approval-rules-save"); await sleep(n.t, 400);
  check("C13", "45 is saved, audited approval-rules-changed", (await store(n.t, "approval-rules"))?.maxDelegationDays === 45 && (await audit(n.t)).includes("approval-rules-changed"));
  await go(n, INBOX, "kabir");
  check("C14", "a manager (Kabir) has no rules card", !(await n.t.$("#approval-rules")));
  await n.ctx.close();
}

// ---------- D ----------
if (ONLY.includes("D")) {
  console.log("\n--- D. The CI2 rulings ---");
  for (const width of [1280, 412]) {
    const n = await make("emp", { scene: "places", width });
    await go(n, "account/my-locations.html");
    check(`D1.${width}`, "My locations: no Temporary home card (the permanent one only while no Home is saved)", !(await n.t.$("#home-temporary")) && Boolean(await n.t.$("#home-permanent")));
    check(`D2.${width}`, "a way to ask for a temporary place, with how it works", /no approval needed/.test(await txt(n.t, "#my-places-ask .pl-ask__how") ?? "") && (await txt(n.t, "#set-temporary-home")) === "Set a temporary home" /* TE1 (behaviour; CI3: the person sets a temporary home, no manager; was "Ask for a temporary place", your manager approves it) */, await txt(n.t, "#my-places-ask"));
    await go(n, DASH);
    await n.t.click("#checkin-from"); await sleep(n.t, 400);
    const foot = await n.t.evaluate(() => { const a = document.getElementById("checkin-ask-place"); return a ? { text: a.textContent.trim(), visible: a.getClientRects().length > 0, after: Boolean(document.getElementById("checkin-from-list")?.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING) } : null; });
    check(`D3.${width}`, "the picker's footer: 'Need another place? Ask for a temporary place', after the list", foot?.text === "Need a PG or another place? Set a temporary home" /* TE1 (behaviour; CI3; was "Need another place? Ask for a temporary place") */ && foot.visible && foot.after, j(foot));
    if (width === 1280) {
      await n.t.focus("#checkin-from-list").catch(() => {});
      await n.t.keyboard.press("Tab"); await sleep(n.t, 150);
      check("D4", "Tab moves from the list into the footer link", await n.t.evaluate(() => document.activeElement?.id === "checkin-ask-place"));
      await n.t.keyboard.press("Escape"); await sleep(n.t, 200);
      check("D5", "Esc closes the picker", !(await n.t.$("#checkin-from-list")));
      await n.t.click("#checkin-from"); await sleep(n.t, 300);
    }
    await SHOT(n.t, `d-picker-${width}`);
    if (foot) { await n.t.click("#checkin-ask-place"); await sleep(n.t, 600); }
    check(`D6.${width}`, "the link opens the request page", /account\/my-locations\.html#set-temporary-home/.test(n.t.url()) /* TE1 (behaviour; CI3: My locations with the form; was the request page) */, n.t.url());
    await n.ctx.close();
  }
}

// ---------- E ----------
if (ONLY.includes("E")) {
  console.log("\n--- E. The sidebar ---");
  const n = await make("emp", { height: 420 });   // short, so the sidebar scrolls
  await go(n, "account/my-locations.html");
  const g = await n.t.evaluate(() => { const grp = [...document.querySelectorAll("[data-group]")].find((x) => x.dataset.group === "Me");   /* RT3: by module, self-service is "Me" */ return grp ? [...grp.querySelectorAll(".nav__item")].map((a) => ({ text: a.textContent.trim(), active: a.classList.contains("is-active") })) : null; });
  const i = g ? g.findIndex((x) => x.text === "My locations") : -1;
  check("E1", "My locations sits in Me, right after My visits (RT3 by module; was Time & Attendance after Attendance requests)", i > 0 && g[i - 1].text === "My visits", j(g));
  check("E2", "it is highlighted on its own page", i >= 0 && g[i].active);
  check("E3", "and the page has no back link now", !(await n.t.$("[data-back-link]")) && !(await n.t.$(".topbar__back")));
  check("E4", "it is in the sidebar once", (await n.t.evaluate(() => [...document.querySelectorAll(".sidebar__nav .nav__item")].filter((a) => a.textContent.trim() === "My locations").length)) === 1);
  await n.t.focus("#menu-search"); await n.t.keyboard.type("my loc"); await sleep(n.t, 300);
  const hits = await n.t.evaluate(() => [...document.querySelectorAll("#menu-search-results a span")].map((s) => s.textContent));
  check("E5", "Find a page finds it once", hits.filter((h) => h === "My locations").length === 1, j(hits));
  await n.t.keyboard.press("Escape");
  await go(n, "attendance/requests.html");
  // RT3: Attendance requests is in Time, so Time is the open group and Me (with My locations) is folded: open Me by its heading first
  { const fold = n.t.locator('[data-group="Me"] .nav__fold');   /* RD2 addendum: the heading is the fold button and groups start open: open Me only if this person folded it */
    if ((await fold.getAttribute("aria-expanded")) === "false") { await fold.click(); await sleep(n.t, 500); } }
  const sc = await n.t.evaluate(() => { const el = document.getElementById("sidebar"); if (!el || el.scrollHeight <= el.clientHeight + 4) return null; const a = [...el.querySelectorAll(".nav__item")].find((x) => x.textContent.trim() === "My locations"); if (!a) return null; el.scrollTop += a.getBoundingClientRect().top - el.getBoundingClientRect().top - 120; return { top: el.scrollTop }; });
  if (sc) { await n.t.click('.sidebar__nav .nav__item[href$="account/my-locations.html"]'); await sleep(n.t, 600); }
  const after = await n.t.evaluate(() => document.getElementById("sidebar")?.scrollTop ?? null);
  check("E6", "the sidebar keeps its scroll when My locations is opened from it", sc !== null && sc.top > 0 && Math.abs(after - sc.top) <= 2 && /my-locations/.test(n.t.url()), j([sc, after]));
  await go(n, "account/place-request.html");
  check("E7", "the request page keeps its back link (to My locations)", /My locations/.test(await txt(n.t, "[data-back-link]") ?? ""), await txt(n.t, "[data-back-link]"));
  await n.ctx.close();
  const m = await make("emp", { width: 412 });
  await go(m, "account/my-locations.html");
  await m.t.click(".topbar__menu, [aria-label='Open menu'], [aria-label='Menu']").catch(() => {}); await sleep(m.t, 400);
  check("E8", "at 412 the drawer lists it under Me too (RT3)", await m.t.evaluate(() => [...document.querySelectorAll('[data-group="Me"] .nav__item')].some((a) => a.textContent.trim() === "My locations")));
  await m.ctx.close();
}

// ---------- X ----------
if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const SET = [["inbox-delegate", "kabir", "deleg", INBOX, at("2026-12-10")], ["inbox-escalated", "admin", "esc", INBOX, at("2026-12-14")], ["inbox-hr", "hr", "deleg", INBOX, at("2026-12-10")],
    ["handed-on", "mgr", "deleg", INBOX, at("2026-12-10")], ["profile", "hr", "base", "users/user-profile.html?id=EMP-1023", at("2026-12-10")], ["my-locations", "emp", "places", "account/my-locations.html", at("2026-12-10")],
    ["user-form", "hr", "base", "users/user-form.html?id=EMP-1008&section=employment", at("2026-12-10")]];
  let k = 0;
  for (const [name, who, scene, page, clock] of SET) {
    for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
      const n = await make(who, { scene, width, theme, clock });
      await go(n, page);
      await SHOT(n.t, `x-${name}-${width}-${theme}`);
      const sx = await n.t.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
      check(`X${++k}`, `${name} at ${width} ${theme}: no sideways scroll`, sx, `${name}-${width}-${theme}`);
      await n.ctx.close();
    }
  }
}

// ---------- Z ----------
if (ONLY.includes("Z")) {
  console.log("\n--- Z. Contrast and errors ---");
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const SEL = ".ap-flag, .ap-chip, .ap-chip__n, #delegation-card strong, #delegation-card small, #delegation-card .ap-hint, #handed-on strong, #handed-on small, #approval-rules label, #approval-rules .ap-hint, .pl-ask__how, #ask-temporary-place, #checkin-ask-place, .bell-panel__flag, #bell-feed .bell-panel__what";
  for (const theme of ["light", "dark"]) {
    for (const [scene, who, page, clock, prep] of [["deleg", "kabir", INBOX, at("2026-12-10"), null], ["deleg", "mgr", INBOX, at("2026-12-10"), null], ["esc", "admin", INBOX, at("2026-12-14"), "bell"], ["base", "hr", INBOX, at("2026-12-10"), null], ["places", "emp", "account/my-locations.html", at("2026-12-10"), null], ["places", "emp", DASH, at("2026-12-10"), "open"], ["esc", "rohan", DASH, at("2026-12-14"), "bell"]]) {
      const n = await make(who, { scene, theme, clock });
      await go(n, page);
      if (prep === "open") { await n.t.click("#checkin-from"); await sleep(n.t, 400); }
      if (prep === "bell") { await n.t.click(".topbar__icon-btn--dot"); await sleep(n.t, 400); }
      const all = await n.t.evaluate((sel) => {
        const cv = document.createElement("canvas"); cv.width = cv.height = 1; const cx = cv.getContext("2d", { willReadFrequently: true });
        const rgba = (c) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = "#000"; cx.fillStyle = c; cx.fillRect(0, 0, 1, 1); return [...cx.getImageData(0, 0, 1, 1).data]; };
        const bgOf = (e) => { for (let x = e; x; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.backgroundImage !== "none") return null; const c = rgba(cs.backgroundColor); if (c[3] > 240) return c.slice(0, 3); } return [255, 255, 255]; };
        return [...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length && [...e.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim()))
          .map((e) => ({ id: e.id || e.className || e.tagName, text: e.textContent.trim().slice(0, 30), fg: rgba(getComputedStyle(e).color).slice(0, 3), bg: bgOf(e), size: parseFloat(getComputedStyle(e).fontSize) })).filter((w) => w.bg);
      }, SEL);
      const low = all.filter((w) => ratio(w.fg, w.bg) < (w.size >= 18 ? 3 : 4.5));
      check(`Z1.${theme}.${who}.${scene}${prep ? `.${prep}` : ""}`, `the new pieces' text reads at 4.5:1 in ${theme} (${who}, ${scene})`, all.length > 0 && low.length === 0, j(low.slice(0, 6).map((w) => [w.id, w.text, ratio(w.fg, w.bg).toFixed(2)])));
      await n.ctx.close();
    }
  }
  check("Z2", "no page or console errors in any scene", errs.length === 0, errs.slice(0, 4).join(" | "));
}

await browser.close();
stop();
console.log(`\nmg1 harness: passed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);