// TE1's harness (Part 1; bundled Chromium, headless): trips, advances, mileage and fuel, petty cash and budgets, read by meaning (ids, roles,
// words, what the stores hold after a press), never by pixels.
// usage: node te1.mjs <app dist> <repo root> <shots dir>   [ONLY=JAMPBSXZ]
// The data for each scene is made by the repo's own data layer at the scene's clock, in a child node process (node te1.mjs --fixture
// <repo root> <scene> <file>), and put in the browser's storage before the app loads. IST; every clock is fixed (2026-12-10, a Thursday).
//   J  a trip: Arjun asks on Claim expense's Trips tab (flagged above policy, never refused); Sneha (his manager) approves it in the inbox;
//      Kabir (Finance: the trip has an advance) sees the card and approves it; the trip's advance is made; Kabir pays it out; Arjun's claim
//      for the trip is linked to the trip and its advance, and flagged Over estimate
//   A  advances: Arjun asks for one; the ledger; Finance's Old balance flag on money out more than 30 days; money given back is a record only
//   M  mileage and fuel on the Claims tab: km × rate; fuel is refused on a day with mileage; fuel above the month's cap is refused
//   P  petty cash: Finance sees every fund; the custodian (Sneha) sees hers in the sidebar and records vouchers; above ₹2,000 waits for
//      Finance; the low mark asks for a top-up by itself; Finance tops it up to the float; a count that differs needs a note; the export
//   B  budgets: Budget and spent, the over-budget item, setting a budget, the trip's Over budget flag; the policy card
//   S  who sees what: the Money group's Petty cash and Budgets, the custodian, the tabs, no back link, the permission count
//   X  the review set at 1280 and 412, light and dark; no sideways scroll
//   Z  no page or console errors
import path from "node:path";
import fs from "node:fs";

const DAY = "2026-12-10";
const ARJUN = "EMP-1105", SNEHA = "EMP-1029", KABIR = "EMP-1008", PRIYA = "EMP-1003";
const TRIP = { purpose: "Client workshop", from: "Pune", to: "Mumbai", start: "2026-12-15", end: "2026-12-17", mode: "train", lines: { travel: 2000, stay: 20000, allowance: 3000, other: 0 }, advance: 5000 };
// ---------- the fixture (a child process: Date and localStorage are the data layer's here, never the browser's) ----------
if (process.argv[2] === "--fixture") {
  const [ROOT, scene, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at(DAY, 8);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const A = await imp("data/attendance-store.js");
  A.monthFor("EMP-1001", 2026, 12);
  const must = (r, w) => { if (!r.ok) throw new Error(`${w}: ${r.error}`); return r.record ?? r; };
  const day = (date, h = 10) => { NOW = at(date, h); return date; };
  const info = {};
  const users = JSON.parse(mem.get("officeos:users") ?? "null");
  if (users && !users.records.some((u) => u.id === "EMP-1106")) {
    users.records.push({ ...users.records.find((u) => u.id === "EMP-1105"), id: "EMP-1106", name: "Isha Kulkarni", email: "isha.kulkarni@northwind.com", department: "IT", designation: "IT Engineer", role: "it", status: "active" });
    users.nextIdNum = Math.max(users.nextIdNum ?? 0, 1107);
    mem.set("officeos:users", JSON.stringify(users));
  }
  const TR = await imp("data/travel.js");
  const AD = await imp("data/advances.js");
  const PC = await imp("data/petty-cash.js");
  const BU = await imp("data/budgets.js");
  const PM = await imp("config/permissions.js");
  const RO = await imp("config/roles.js");
  info.perms = { all: PM.ALL_PERMISSIONS.length, modules: Object.keys(PM.PERMISSIONS).length, roles: Object.fromEntries(RO.ROLE_KEYS.map((k) => [k, RO.ROLES[k].permissions.length])) };
  if (["tripfin", "paid", "budget"].includes(scene)) {
    info.trip = must(TR.requestTrip(ARJUN, TRIP, day(DAY, 9)), "trip").id;
    must(TR.decideTrip(info.trip, SNEHA, "approve", "", DAY), "manager");
    if (scene !== "tripfin") {
      must(TR.decideTrip(info.trip, KABIR, "approve", "", DAY), "finance");
      info.advance = TR.getTrip(info.trip).advanceId;
      must(AD.payAdvance(info.advance, KABIR, { date: DAY, mode: "bank", reference: "UTR5501" }, DAY), "pay");
    }
  }
  if (scene === "old") {   // an advance paid on 26 Oct, nothing claimed: 45 days out by 10 Dec
    info.advance = must(AD.requestAdvance(ARJUN, { amount: 4000, reason: "Site survey in Nashik" }, day("2026-10-20")), "ask").id;
    must(AD.decideAdvance(info.advance, SNEHA, "approve"), "manager");
    must(AD.decideAdvance(info.advance, KABIR, "approve"), "finance");
    day("2026-10-26");
    must(AD.payAdvance(info.advance, KABIR, { date: "2026-10-26", mode: "cash", reference: "" }, "2026-10-26"), "pay");
  }
  if (scene === "fund") info.fund = must(PC.setFund(KABIR, { name: "Engineering petty cash", scope: "department", code: "ENG", float: 10000, custodianId: SNEHA, lowPct: 20 }), "fund").id;
  if (scene === "budget") must(BU.setBudget(KABIR, "2026-12", "ENG", "travel", 10000), "budget");
  day(DAY);
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:"))), info }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "JAMPBSXZ";
const PORT = process.env.PORT ?? "9984";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const FIX = {};
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const fixture = (scene) => { if (!FIX[scene]) { const f = path.join(SHOTS, `fixture-${scene}.json`); execFileSync(process.execPath, [SELF, "--fixture", ROOT, scene, f], { stdio: "inherit" }); FIX[scene] = JSON.parse(fs.readFileSync(f, "utf8")); } return FIX[scene]; };
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], emp: ["Arjun Kapoor", ARJUN], it: ["Isha Kulkarni", "EMP-1106"], mgr: ["Sneha Rao", SNEHA] };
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
const sideways = (t) => t.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1);
const audit = async (t) => ((await store(t, "audit-trail"))?.events ?? []).map((e) => e.kind);
const confirmYes = async (t) => { await sleep(t, 300); const b = t.locator("[data-confirm-ok]").last(); if (await b.count()) await b.click(); await sleep(t, 500); };
const links = (t) => t.evaluate(() => [...document.querySelectorAll("nav a[href]")].map((a) => new URL(a.href).pathname));
const CLAIM = "requests/claim-expense.html", INBOX = "requests/approvals-inbox.html", PETTY = "finance/petty-cash.html", BUDGETS = "finance/budgets.html";

async function make(who, { scene = "base", width = 1280, height = 900, theme = "light", clock = at(DAY) } = {}) {
  const fx = fixture(scene);
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(clock);
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("te1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("te1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));   // POLISH-1: the rail is the default now; these checks read the expanded list
  }, [theme, fx.store]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who, scene, theme, width, info: fx.info };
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
// the inbox row whose title starts with `title`; Approve on it (and the question's Yes)
const rowWith = (t, title) => t.locator("tr", { has: t.locator(".table__user-name", { hasText: title }) }).first();
async function approveRow(t, title) { const r = rowWith(t, title); if (!(await r.count())) return false; await r.locator("button", { hasText: "Approve" }).click(); await confirmYes(t); return true; }
const trips = async (t) => ((await store(t, "trips"))?.list ?? []);
const advances = async (t) => ((await store(t, "advances"))?.list ?? []);
const fill = async (t, pairs) => { for (const [sel, v] of pairs) await t.fill(sel, String(v)); };

// ---------- J. a trip, end to end ----------
if (ONLY.includes("J")) {
  console.log("\n--- J. A trip: asked, approved by the manager and Finance, paid out, claimed ---");
  const n = await make("emp");
  await go(n, `${CLAIM}?tab=trips`);
  const tabs = await n.t.evaluate(() => [...document.querySelectorAll("#claim-tabs [role=tab]")].map((b) => `${b.textContent.trim()}:${b.getAttribute("aria-selected")}`));
  check("J1", "Claim expense has three tabs; ?tab=trips opens Trips", j(tabs) === j(["Claims:false", "Trips:true", "Advances:false"]) && Boolean(await txt(n.t, "#trips-tab")), j(tabs));
  await n.t.click("#trip-new"); await sleep(n.t, 300);
  await fill(n.t, [["#trip-purpose", TRIP.purpose], ["#trip-from", TRIP.from], ["#trip-to", TRIP.to], ["#trip-start", TRIP.start], ["#trip-end", TRIP.end],
    ["#trip-line-travel", 2000], ["#trip-line-stay", 20000], ["#trip-line-allowance", 3000], ["#trip-advance", 5000]]);
  await sleep(n.t, 200);
  const est = await txt(n.t, "#trip-estimate"), pol = await txt(n.t, "#trip-policy");
  check("J2", "the form shows the estimate, that Finance decides too, and the stay above the Mumbai tier as Above policy", /₹25,000/.test(est ?? "") && /then Finance/.test(est ?? "") && /Above policy/.test(pol ?? "") && /stay/i.test(pol ?? ""), `${est} | ${pol}`);
  await n.t.click("#trip-send"); await sleep(n.t, 500);
  const t1 = (await trips(n.t))[0];
  check("J3", "sent, not refused: the trip waits for the manager, flagged above policy in the list", t1?.status === "waiting-manager" && /Above policy/.test((await txt(n.t, "#trips-table")) ?? "") && (await audit(n.t)).includes("travel-requested"), j(t1?.status));
  await go(n, INBOX, "mgr");
  const row = await rowWith(n.t, "Trip: Arjun").innerText().catch(() => "");
  check("J4", "Sneha's inbox lists the trip as a Trip", /Trip/.test(row) && /Pune to Mumbai/.test(row), row.replace(/\s+/g, " "));
  const types = await n.t.evaluate(() => [...document.querySelectorAll('select[aria-label="Filter by type"] option')].map((o) => o.textContent));
  check("J5", "the type filter offers Trip and Advance", types.includes("Trip") && types.includes("Advance"), j(types));
  await approveRow(n.t, "Trip: Arjun");
  const t2 = (await trips(n.t))[0];
  check("J6", "the manager's Approve sends it to Finance (it carries an advance)", t2?.status === "waiting-finance", j(t2?.status));
  await go(n, INBOX, "fin");
  await rowWith(n.t, "Trip: Arjun").locator("[data-card]").click(); await sleep(n.t, 500);
  const card = await txt(n.t, ".approval-card, #approval-card");
  check("J7", "Kabir opens the approval card: the trip, its estimate and the stay above policy", /Pune to Mumbai/.test(card ?? "") && /25,000/.test(card ?? "") && /Above policy/.test(card ?? ""), card);
  await n.t.keyboard.press("Escape"); await sleep(n.t, 400);
  await approveRow(n.t, "Trip: Arjun");
  const t3 = (await trips(n.t))[0], a3 = (await advances(n.t))[0];
  check("J8", "Finance approves: the trip is approved and its advance is made, waiting to be paid out", t3?.status === "approved" && a3?.status === "approved" && a3?.tripId === t3?.id && a3?.amount === 5000, j([t3?.status, a3]));
  await go(n, `${CLAIM}?tab=advances`);
  await n.t.click(`[data-money="${a3?.id}"]`); await sleep(n.t, 300);
  await n.t.fill("#money-reference", "UTR7788"); await n.t.click("#money-save"); await sleep(n.t, 500);
  const a4 = (await advances(n.t))[0];
  check("J9", "Kabir pays it out with the date, mode and reference: audited", a4?.status === "paid" && a4?.payout?.reference === "UTR7788" && a4?.payout?.mode === "bank" && (await audit(n.t)).includes("advance-paid"), j(a4?.payout));
  await go(n, CLAIM, "emp");
  await n.t.selectOption("#claim-trip", t3.id); await sleep(n.t, 200);
  await n.t.selectOption("#expense-category", "travel");
  await fill(n.t, [["#expense-amount", 28000], ["#expense-date", DAY], ["#expense-reason", "Train, hotel and meals for the workshop"]]);
  await sleep(n.t, 250);
  const over = await txt(n.t, "#claim-estimate");
  check("J10", "the claim shows the trip's estimate and Over estimate (more than 10% over), and can still be sent", /Over estimate/.test(over ?? "") && /₹25,000/.test(over ?? ""), over);
  await n.t.click('#expense-form button[type="submit"]'); await sleep(n.t, 700);
  const mine = (((await store(n.t, "expense-claims"))?.records) ?? []).filter((c) => c.userId === ARJUN).at(-1);
  const link = mine ? (await store(n.t, "claim-links"))?.links?.[mine.id] : null;
  check("J11", "the claim is sent through the usual chain and linked to the trip and its paid advance (written once)", Boolean(mine) && link?.tripId === t3.id && link?.advanceId === a3.id, j([mine?.id, link]));
  await n.ctx.close();
}

// ---------- A. advances ----------
if (ONLY.includes("A")) {
  console.log("\n--- A. Advances ---");
  const n = await make("emp", { scene: "old" });
  await go(n, `${CLAIM}?tab=advances`);
  const ledger = await txt(n.t, "#advance-ledger");
  check("A1", "Arjun's ledger: issued ₹4,000, nothing settled, ₹4,000 still out", /Issued ₹4,000/.test(ledger ?? "") && /Still out ₹4,000/.test(ledger ?? ""), ledger);
  await n.t.click("#advance-new"); await sleep(n.t, 300);
  await fill(n.t, [["#advance-amount", 3000], ["#advance-reason", "Vendor visit in Satara"]]);
  await n.t.click("#advance-send"); await sleep(n.t, 500);
  const asked = (await advances(n.t)).at(-1);
  check("A2", "asked for: it waits for the manager", asked?.status === "waiting-manager" && asked?.amount === 3000 && (await audit(n.t)).includes("advance-requested"), j(asked?.status));
  await go(n, `${CLAIM}?tab=advances`, "fin");
  const out = await txt(n.t, "#advances-out");
  check("A3", "Finance sees the money still out, flagged Old balance (paid 45 days ago)", /Old balance/.test(out ?? "") && /Arjun Kapoor/.test(out ?? ""), out);
  await n.t.click(`[data-money="${n.info.advance}"]`); await sleep(n.t, 300);
  await n.t.fill("#money-amount", "4000"); await n.t.selectOption("#money-mode", "cash"); await n.t.click("#money-save"); await sleep(n.t, 500);
  const back = (await advances(n.t)).find((a) => a.id === n.info.advance);
  const payroll = await n.t.evaluate(() => Object.keys(localStorage).filter((k) => /payroll|deduction/.test(k)).map((k) => [k, localStorage.getItem(k)?.includes("AD-") ?? false]));
  check("A4", "money given back is recorded (audited) and the advance is settled; nothing is written to payroll", (back?.recoveries ?? []).length === 1 && (await audit(n.t)).includes("advance-recovered") && payroll.every(([, has]) => !has) && !/Arjun/.test((await txt(n.t, "#advances-out")) ?? ""), j([back?.recoveries, payroll]));
  await go(n, INBOX, "mgr");
  const row = await rowWith(n.t, "Advance: Arjun").innerText().catch(() => "");
  check("A5", "Sneha's inbox lists the advance as an Advance", /Advance/.test(row) && /₹3,000/.test(row), row.replace(/\s+/g, " "));
  await n.ctx.close();
}

// ---------- M. mileage and fuel ----------
if (ONLY.includes("M")) {
  console.log("\n--- M. Mileage and fuel ---");
  const n = await make("emp");
  await go(n, CLAIM);
  await n.t.selectOption("#claim-kind", "mileage"); await sleep(n.t, 200);
  const hidden = await n.t.evaluate(() => [document.getElementById("expense-category")?.closest(".form-field")?.hidden, document.getElementById("expense-amount")?.closest(".form-field")?.hidden]);
  await fill(n.t, [["#claim-km", "42"], ["#claim-from", "Head office"], ["#claim-to", "Hinjawadi client"], ["#expense-date", DAY]]);
  await sleep(n.t, 200);
  const hint = await txt(n.t, "#claim-km-amount");
  check("M1", "mileage: no category or amount to fill; 42 km by car is ₹504 at ₹12 a km", j(hidden) === j([true, true]) && /₹504/.test(hint ?? "") && /₹12 a km/.test(hint ?? ""), `${j(hidden)} ${hint}`);
  await n.t.click('#expense-form button[type="submit"]'); await sleep(n.t, 700);
  const ml = (await store(n.t, "mileage"))?.list ?? [];
  check("M2", "sent through the normal claim chain: the claim is ₹504, its detail kept, audited", ml.length === 1 && ml[0].amount === 504 && ml[0].km === 42 && (await audit(n.t)).includes("mileage-claimed"), j(ml));
  await go(n, CLAIM);
  await n.t.selectOption("#claim-kind", "fuel"); await sleep(n.t, 200);
  await fill(n.t, [["#claim-litres", "10"], ["#expense-amount", "1000"], ["#expense-date", DAY], ["#expense-reason", "Fuel for the client run"]]);
  await n.t.setInputFiles("#expense-receipt [data-file-input]", { name: "fuel-bill.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 fuel") }).catch(() => {});
  await n.t.click('#expense-form button[type="submit"]'); await sleep(n.t, 500);
  const clash = await txt(n.t, "#claim-kind-error");
  check("M3", "fuel on a day that has mileage is refused under What you claim (mileage or fuel, not both)", /not both/.test(clash ?? ""), clash);
  await n.t.fill("#expense-date", "2026-12-09"); await n.t.fill("#expense-amount", "6000"); await sleep(n.t, 200);
  const left = await txt(n.t, "#claim-fuel-left");
  await n.t.click('#expense-form button[type="submit"]'); await sleep(n.t, 500);
  const cap = await txt(n.t, "#expense-amount-error");
  check("M4", "fuel above the month's ₹5,000 cap is refused under the amount; the hint says what is left", /capped at ₹5,000/.test(cap ?? "") && /₹5,000 left this month/.test(left ?? ""), `${cap} | ${left}`);
  check("M5", "nothing else was sent", ((await store(n.t, "mileage"))?.list ?? []).length === 1);
  await n.ctx.close();
}

// ---------- P. petty cash ----------
if (ONLY.includes("P")) {
  console.log("\n--- P. Petty cash ---");
  const n = await make("mgr", { scene: "fund" });
  const F = n.info.fund;
  await go(n, "dashboard/employee.html");
  const side = await links(n.t);
  check("P1", "Sneha keeps the fund: Petty cash is in her sidebar (Budgets isn't)", side.includes(`/pages/${PETTY}`) && !side.includes(`/pages/${BUDGETS}`), j(side.filter((h) => /finance/.test(h))));
  await go(n, PETTY);
  const voucher = async (amount, category = "stationery", note = "Printer paper and pens") => {
    await n.t.click(`[data-voucher-new="${F}"]`); await sleep(n.t, 300);
    await n.t.selectOption("#voucher-category", category);
    await fill(n.t, [["#voucher-amount", amount], ["#voucher-note", note]]);
    await n.t.click("#petty-save"); await sleep(n.t, 500);
    return toast(n.t);
  };
  await voucher(1500);
  const book = async () => (await txt(n.t, `[data-book="${F}"]`)) ?? "";
  check("P2", "a voucher of ₹1,500 is taken from the book: ₹8,500", /8,500/.test(await book()) && (await audit(n.t)).includes("petty-voucher"), await book());
  const w = await voucher(2500, "repairs", "Fan repair in the lab");
  const box = async () => (await store(n.t, "petty-cash")) ?? { vouchers: [], topups: [] };
  check("P3", "above ₹2,000 it waits for Finance and the book doesn't move", /waits for Finance/.test(w ?? "") && (await box()).vouchers.at(-1)?.status === "waiting-finance" && /8,500/.test(await book()), w);
  await go(n, PETTY, "fin");
  const waiting = await txt(n.t, "#petty-vouchers-waiting");
  await approveRow(n.t, "PV-2").catch(() => false);
  if (!(await box()).vouchers.find((v) => v.amount === 2500 && v.status === "recorded")) { await n.t.locator("#petty-vouchers-waiting button", { hasText: "Approve" }).first().click(); await confirmYes(n.t); }
  check("P4", "Finance approves it from Vouchers above the cap: recorded, the book ₹6,000", /Fan repair/.test(waiting ?? "") && (await box()).vouchers.find((v) => v.amount === 2500)?.status === "recorded" && /6,000/.test(await book()), `${waiting} | ${await book()}`);
  await go(n, PETTY, "mgr");
  await voucher(2000, "food", "Tea and snacks for the review");
  const low = await voucher(2000, "courier", "Courier to the client");
  const tops = (await box()).topups;
  check("P5", "at the low mark (20% of ₹10,000) a top-up is asked for by itself; the card says Low", /top-up is asked for/.test(low ?? "") && tops.length === 1 && tops[0].why === "low" && /Low/.test((await txt(n.t, `#fund-${F}`)) ?? ""), j([low, tops]));
  await go(n, PETTY, "fin");
  await n.t.locator("#petty-topups-waiting button", { hasText: "Top up" }).first().click(); await confirmYes(n.t);
  const tp = (await box()).topups[0];
  check("P6", "Finance tops the fund back up to its ₹10,000 float: audited", tp?.status === "approved" && tp?.amount === 8000 && /10,000/.test(await book()) && (await audit(n.t)).includes("petty-replenished"), j(tp));
  await go(n, PETTY, "mgr");
  await n.t.click(`[data-count="${F}"]`); await sleep(n.t, 300);
  await n.t.fill("#count-counted", "9900"); await n.t.click("#petty-save"); await sleep(n.t, 400);
  const need = await txt(n.t, "#count-note-error, #count-note + .form-error, [id='count-note'] ~ .ds-error");
  const refused = (await box()).counts?.length ?? 0;
  await n.t.fill("#count-note", "Coins short in the tin"); await n.t.click("#petty-save"); await sleep(n.t, 500);
  const counts = (await box()).counts ?? [];
  check("P7", "the monthly count: ₹100 short needs a note; with one it is kept and audited", refused === 0 && counts.length === 1 && counts[0].difference === -100 && (await audit(n.t)).includes("petty-reconciled"), j([need, counts]));
  await go(n, PETTY, "fin");
  const all = await txt(n.t, "#petty-funds");
  const [dl] = await Promise.all([n.t.waitForEvent("download", { timeout: 8000 }).catch(() => null), (async () => { await n.t.click("#petty-export"); await sleep(n.t, 300); await n.t.click("#export-go"); })()]);
  let csv = "";
  if (dl) { const p = path.join(SHOTS, "petty.csv"); await dl.saveAs(p); csv = fs.readFileSync(p, "utf8"); }
  check("P8", "Finance sees every fund and exports the vouchers as a CSV file", /Engineering petty cash/.test(all ?? "") && /Voucher ID/.test(csv) && /PV-1/.test(csv) && /Fan repair/.test(csv), csv.slice(0, 200));
  await go(n, PETTY, "emp");
  check("P9", "Arjun (no fund, no permission) can't open Petty cash", !(await txt(n.t, "#petty-funds")) && !(await links(n.t)).includes(`/pages/${PETTY}`));
  await n.ctx.close();
}

// ---------- B. budgets ----------
if (ONLY.includes("B")) {
  console.log("\n--- B. Budgets ---");
  const n = await make("fin", { scene: "budget" });
  await go(n, BUDGETS);
  const spent = await txt(n.t, "#budget-spent-table");
  check("B1", "Budget and spent: Engineering travel ₹10,000 budgeted, ₹25,000 spent (the approved trip), ₹15,000 over", /Engineering/.test(spent ?? "") && /₹10,000/.test(spent ?? "") && /₹25,000/.test(spent ?? "") && /₹15,000 over/.test(spent ?? ""), spent);
  const over = await txt(n.t, "#budget-over");
  check("B2", "the item that took it over is listed: the trip", new RegExp(`Trip ${n.info.trip}`).test(over ?? ""), over);
  await n.t.fill("#budget-ENG-fuel", "3000"); await n.t.click("#budget-save"); await sleep(n.t, 500);
  const b = await store(n.t, "budgets");
  check("B3", "setting a budget is saved for the month and audited", b?.months?.["2026-12"]?.ENG?.fuel === 3000 && (await audit(n.t)).includes("budget-set"), j(b?.months?.["2026-12"]));
  check("B4", "the policy card is here for Finance, with the company's own editable defaults", Boolean(await txt(n.t, "#expense-settings")) && /not legal or tax figures/.test((await txt(n.t, "#settings-defaults")) ?? ""));
  await go(n, `${CLAIM}?tab=trips`, "emp");
  check("B5", "Arjun's trip shows Over budget: flagged, never blocked", /Over budget/.test((await txt(n.t, "#trips-table")) ?? ""));
  await go(n, BUDGETS, "hr");
  check("B6", "HR can't open Budgets", !(await txt(n.t, "#budget-spent")));
  await n.ctx.close();
}

// ---------- S. who sees what ----------
if (ONLY.includes("S")) {
  console.log("\n--- S. Who sees what ---");
  const want = { admin: [true, true], fin: [true, true], hr: [false, false], emp: [false, false], it: [false, false] };
  const got = {};
  for (const who of Object.keys(want)) {
    const n = await make(who);
    await go(n, "help/help.html");
    const l = await links(n.t);
    got[who] = [l.includes(`/pages/${PETTY}`), l.includes(`/pages/${BUDGETS}`)];
    await n.ctx.close();
  }
  check("S1", "Petty cash and Budgets are in the sidebar (the Pay group, RT3; SD1's Money) for Finance and the Admin only", j(got) === j(want), j(got));
  const n = await make("fin");
  await go(n, "help/help.html");
  const order = await n.t.evaluate(() => {
    const a = [...document.querySelectorAll('nav [data-group="Pay"] a[href]')]   /* RT3: by module, SD1's Money is Pay */.map((x) => new URL(x.href).pathname.replace("/pages/", ""));   // RT2: in the Money group (the Pinned list comes first)
    return a.slice(a.indexOf("finance/expenses.html"), a.indexOf("finance/expenses.html") + 3);
  });
  check("S2", "they follow Expenses", j(order) === j(["finance/expenses.html", PETTY, BUDGETS]), j(order));
  for (const [k, page] of [["S3", PETTY], ["S4", BUDGETS]]) {
    await go(n, page);
    const back = await n.t.evaluate(() => Boolean(document.querySelector("main .breadcrumb, main [data-back], main a.page-back, main .ds-page-header__back")));
    check(k, `${page}: a sidebar page, no back link or breadcrumb`, !back && Boolean(await txt(n.t, "h1")));
  }
  const p = n.info.perms;
  check("S5", `173 permissions in 67 modules (Admin ${p.roles.admin}, HR ${p.roles.hr}, Finance ${p.roles.fin}, Employee ${p.roles.emp}, IT ${p.roles.it})`, p.all === 173 && p.modules === 67 /* PL1 (behaviour: policies:read, policies:manage) */ /* FT1 (behaviour; was 170 / 65: integrations:manage) */ /* PY1 (behaviour; was 169: payroll:settings) */ /* RC1 (behaviour; was 168: recruitment:manage) */ /* EN1 (behaviour; was 167 / 64: engagement:manage) */ /* PM1 (behaviour; was 166 / 63: performance:manage) */ /* HD1 (behaviour; was 163 / 61: helpdesk:manage, helpdesk:grievances, learning:manage) */ /* OX1 (behaviour; was 160 / 58: onboarding:manage, exit:manage, documents:manage) */ /* CH1 (behaviour; was 155 / 55: employment:history, letters:manage / issue / view-own, reminders:manage) */, j(p));
  await n.ctx.close();
}

// ---------- X. the review set ----------
if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const shots = [];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const tag = `${width}-${theme}`;
    const n = await make("emp", { scene: "budget", width, theme });
    await go(n, `${CLAIM}?tab=trips`); await SHOT(n.t, `x-trips-${tag}`); shots.push(!(await sideways(n.t)));
    await n.t.click("#trip-new"); await sleep(n.t, 300); await n.t.fill("#trip-to", "Mumbai"); await n.t.fill("#trip-start", "2026-12-21"); await n.t.fill("#trip-end", "2026-12-22"); await n.t.fill("#trip-line-stay", "15000");
    await sleep(n.t, 200); await SHOT(n.t, `x-tripform-${tag}`); shots.push(!(await sideways(n.t)));
    await go(n, `${CLAIM}?tab=advances`); await SHOT(n.t, `x-advances-${tag}`); shots.push(!(await sideways(n.t)));
    await go(n, CLAIM); await n.t.selectOption("#claim-kind", "mileage"); await n.t.selectOption("#claim-trip", n.info.trip); await sleep(n.t, 200);
    await SHOT(n.t, `x-claim-${tag}`); shots.push(!(await sideways(n.t)));
    await go(n, BUDGETS, "fin"); await SHOT(n.t, `x-budgets-${tag}`); shots.push(!(await sideways(n.t)));
    await go(n, `${CLAIM}?tab=advances`, "fin"); await SHOT(n.t, `x-finadv-${tag}`); shots.push(!(await sideways(n.t)));
    await n.ctx.close();
    const m = await make("fin", { scene: "fund", width, theme });
    await go(m, PETTY); await SHOT(m.t, `x-petty-${tag}`); shots.push(!(await sideways(m.t)));
    await m.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 28 && shots.every(Boolean), j(shots));
}

// ---------- the end ----------
if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
}
await browser.close();
stop();
console.log(`\nte1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);