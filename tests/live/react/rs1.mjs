// RS1's harness (bundled Chromium, headless): regional shifts and overtime on screen, read by meaning (words, classes, what the stores hold
// after a press, the exported file), never by pixels. usage: node rs1.mjs <app dist> <repo root> <shots dir>   [ONLY=MTRXZ]
// The data is made by the repo's own data layer in a child node process (node rs1.mjs --fixture <repo root> <scene> <file>) and put in the
// browser's storage before the app loads. IST; the clock is fixed at Fri 11 Dec 2026 15:00.
//   Neel Shah (added, Night 22:00-07:00, the head office: India): nights of 7, 8 (a break 02:00-02:30, out 08:10; HR approved SH1's 30 min),
//   9 and 10 Dec (the 10th never checked out). Tara Bose (added, General, the London office on the UK rules): 9 Dec 09:30-23:30, 10 Dec
//   08:30-18:00 (9 h of rest, no break).
//   M  My attendance: a night is one row "8 Dec (night)"; the Overtime column (minutes, the rate, the part approved, the regular time);
//      the flags as colour-coded pills (Forgot to check out, Less than 11 h rest, Break not taken); the columns unchanged
//   T  Team attendance (HR): the Overtime column by region and the flag pills; Export: every old column first and unchanged (Overtime keeps
//      SH1's number, Status its words), then Flagged, then the five new columns at the end
//   R  Shifts, Regions and overtime (HR): an office's region, Edit a pack (checks), Reset to default, the longest session; audited; not for an Employee
//   X  the review set at 1280 and 412, light and dark; no sideways scroll
//   Z  no page or console errors
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-11";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", ARJUN = "EMP-1105";
// ---------- the fixture (a child process: Date and localStorage are the data layer's here, never the browser's) ----------
if (process.argv[2] === "--fixture") {
  const [ROOT, , OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at("2026-11-20", 10);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const A = await imp("data/attendance-store.js");
  A.monthFor(AARAV, 2026, 11);   // the attendance seed, made on 20 Nov 2026
  const S = await imp("data/store.js");
  const AS = await imp("data/shift-assignments.js");
  const OF = await imp("data/offices-store.js");
  const CI = await imp("data/check-in.js");
  const EN = await imp("data/shift-engine.js");
  const OTS = await imp("data/overtime-store.js");
  const RS = await imp("data/region-settings.js");
  const LS = await imp("data/locations-store.js");   // RD2-D (setup): each person's office point
  const DP = await imp("data/direct-punch.js");      // RD2-D (setup): a check-out after the shift's end, as an approved fix leaves it
  const must = (r, w) => { if (!r?.ok) throw new Error(`${w}: ${r?.error}`); return r.record ?? r; };
  const mk = (name, email) => { must(S.addUser(AARAV, { name, email, department: "ENG", designation: "Software Engineer", role: "emp", dateOfJoining: "2 Nov 2026" }), name); return S.getAllUsers().find((u) => u.name === name).id; };
  const info = { neel: mk("Neel Shah", "neel.shah@northwind.com"), tara: mk("Tara Bose", "tara.bose@northwind.com") };
  must(AS.assignShift(PRIYA, info.neel, "SH-3", "2026-12-01", null, "Night desk", "2026-11-20"), "assign");
  info.lon = must(OF.createOffice(AARAV, { name: "London office", type: "branch", address: "1 King Street, London", state: "Delhi", lat: 51.5072, lng: -0.1276 }), "london").id;
  info.aus = must(OF.createOffice(AARAV, { name: "Austin office", type: "branch", address: "500 Congress Ave, Austin", state: "Delhi", lat: 30.2672, lng: -97.7431 }), "austin").id;
  must(OF.setEmployeeOffice(AARAV, info.tara, info.lon), "tara office");
  must(RS.setOfficePack(PRIYA, info.lon, "uk"), "uk");
  const clock = (date, hm) => { const [h, m] = hm.split(":").map(Number); NOW = at(date, h, m); return EN.officeNow(); };
  // RD2-D (setup): a punch needs a location inside the office now (was null); a check-out after the shift's end is refused, so those are fixOut
  const AT = (id) => { const p = LS.placesFor(id)[0]; return { lat: p.lat + 0.0001, lng: p.lng + 0.0001, accuracyM: 20 }; };
  const pin = (id, date, hm) => must(CI.checkInFrom(id, { kind: "place" }, AT(id), clock(date, hm)), `in ${date} ${hm}`);
  const pout = (id, date, hm) => must(CI.checkOutNow(id, AT(id), clock(date, hm)), `out ${date} ${hm}`);
  const fixOut = (id, date, hm) => must(DP.checkOutDirect(id, undefined, clock(date, hm)), `fix out ${date} ${hm}`);
  pin(info.neel, "2026-12-07", "22:05"); pout(info.neel, "2026-12-08", "06:58");
  pin(info.neel, "2026-12-08", "21:55"); pout(info.neel, "2026-12-09", "02:00"); pin(info.neel, "2026-12-09", "02:30"); fixOut(info.neel, "2026-12-09", "08:10");   // RD2-D (setup: the night ended at 07:00)
  pin(info.neel, "2026-12-09", "22:00"); pout(info.neel, "2026-12-10", "06:30");
  pin(info.neel, "2026-12-10", "22:00");
  pin(info.tara, "2026-12-09", "09:30"); fixOut(info.tara, "2026-12-09", "23:30");   // RD2-D (setup: 23:30 is after the shift's end)
  pin(info.tara, "2026-12-10", "08:30"); pout(info.tara, "2026-12-10", "18:00");
  must(OTS.decideOvertime(PRIYA, info.neel, "2026-12-08", "approved", "", clock(VIEW, "10:00")), "approve");
  clock(VIEW, "15:00");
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
const ONLY = process.env.ONLY ?? "MTRXZ";
const PORT = process.env.PORT ?? "9973";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-base.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, "base", f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const { neel: NEEL, tara: TARA, lon: LON, aus: AUS } = FX.info;
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], emp: ["Arjun Kapoor", ARJUN], neel: ["Neel Shah", NEEL], tara: ["Tara Bose", TARA] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name, fullPage = true) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage }); } catch {} };   // a dialog: the viewport
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
const toast = async (t) => { await sleep(t, 250); return (await t.evaluate(() => [...document.querySelectorAll(".toast .toast__text")].map((e) => e.textContent.trim()))).at(-1) ?? null; };
const sideways = (t) => t.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1);
const audit = async (t) => ((await store(t, "audit-trail"))?.events ?? []);
const confirmYes = async (t) => { await sleep(t, 300); const b = t.locator("[data-confirm-ok]").last(); if (await b.count()) await b.click(); await sleep(t, 500); };
const at = (day, h = 15, m = 0) => new Date(`${day}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+05:30`);
const MY = "attendance/my-attendance.html", TEAM = "attendance/team-attendance.html", SHIFTS = "attendance/shifts.html";

async function make(who, { width = 1280, height = 900, theme = "light" } = {}) {
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(at(VIEW));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("rs1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("rs1:seeded", "1");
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
async function go(n, page) {
  await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 500);
}
// a daily-log row of My attendance by date: its cells' words, the overtime cell's parts and the status pills
const logRow = (t, date) => t.evaluate((d) => {
  const tr = document.querySelector(`#daily-log tr[data-date="${d}"]`);
  if (!tr) return null;
  const c = [...tr.cells];
  const ot = tr.querySelector(".ot-cell");
  return { date: c[0].innerText.trim(), ot: ot ? ot.innerText.replace(/\s+/g, " ").trim() : null, rate: ot?.querySelector(".ot-cell__rate")?.className ?? null,
    flags: [...tr.querySelectorAll(".ot-flag")].map((p) => [p.dataset.flag, p.textContent.trim(), p.className.match(/ds-pill--(\w+)/)?.[1]]) };
}, date);
// CSV -> rows (quotes and doubled quotes; the BOM dropped)
const parseCsv = (text) => {
  const rows = []; let row = [], cell = "", q = false;
  const s = text.replace(/^﻿/, "");
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (q) { if (ch === '"' && s[i + 1] === '"') { cell += '"'; i++; } else if (ch === '"') q = false; else cell += ch; continue; }
    if (ch === '"') q = true; else if (ch === ",") { row.push(cell); cell = ""; } else if (ch === "\n" || ch === "\r") { if (ch === "\r" && s[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; } else cell += ch;
  }
  if (cell !== "" || row.length) { row.push(cell); rows.push(row); }
  return rows;
};

if (ONLY.includes("M")) {
  console.log("\n--- M. My attendance ---");
  const n = await make("neel");
  await go(n, MY);
  const heads = await n.t.evaluate(() => [...document.querySelectorAll("#daily-log thead th")].map((x) => x.innerText.trim()));
  check("M1", "the daily log keeps its nine columns (FIN C11: Date, In, Out, Worked, Place, Status first; Shift and Overtime after)", j(heads) === j(["Date", "In", "Out", "Worked", "Place", "Status", "Shift", "Overtime", "Actions"]), j(heads));
  const r8 = await logRow(n.t, "2026-12-08"), r9 = await logRow(n.t, "2026-12-09"), r10 = await logRow(n.t, "2026-12-10");
  const worked = await n.t.evaluate(() => [...document.querySelectorAll("#daily-log tbody tr[data-date]")].filter((tr) => tr.cells[1].innerText.trim() !== "–").map((tr) => [tr.dataset.date, tr.cells[0].innerText.trim()]));
  check("M2", "a night is ONE row on the date it started: \"8 Dec (night)\"; the rows with a check-in are the four nights, each once (none for a next morning)", /8 Dec \(night\)$/.test(r8?.date) && j(worked.map((w) => w[0])) === j(["2026-12-10", "2026-12-09", "2026-12-08", "2026-12-07"]) && worked.every((w) => /\(night\)$/.test(w[1])), j(worked));
  check("M3", "8 Dec's Overtime cell: 45m at ×2 (India, a working day), 30m approved (HR approved SH1's 30 min), Regular 9h", r8?.ot === "45m ×2 30m approved Regular 9h" && /ot-cell__rate--weekday/.test(r8.rate), j(r8));
  check("M4", "9 Dec: no overtime (510 min), the regular time only; no flag", r9?.ot === "– Regular 8h 30m" && r9.flags.length === 0, j(r9));
  check("M5", "10 Dec, never checked out (17 h ago): a red \"Forgot to check out\" pill; nothing written", j(r10?.flags) === j([["forgot", "Forgot to check out", "danger"]]) && (await store(n.t, "attendance"))?.records?.find?.((r) => r.userId === NEEL && r.date === "2026-12-10")?.checkOut == null, j(r10));
  await n.ctx.close();
  const tz = await make("tara");
  await go(tz, MY);
  const t9 = await logRow(tz.t, "2026-12-09"), t10 = await logRow(tz.t, "2026-12-10");
  check("M6", "Tara (London: the UK rules): 9 Dec 14 h: 5h of overtime at ×1; a day shift's row has no (night)", t9?.ot === "5h ×1 Regular 9h" && !/night/.test(t9.date), j(t9));
  check("M7", "10 Dec: \"Less than 11 h rest\" (amber) and \"Break not taken\" (blue); 9 h 30 on a 9 h shift: 30m at ×1 (the UK minimum is 30)", j(t10?.flags) === j([["rest", "Less than 11 h rest", "warning"], ["break", "Break not taken", "info"]]) && t10.ot === "30m ×1 Regular 9h", j(t10));
  await tz.ctx.close();
}

if (ONLY.includes("T")) {
  console.log("\n--- T. Team attendance (HR) ---");
  const n = await make("hr");
  await go(n, TEAM);
  await n.t.fill("#team-date", "2026-12-09"); await sleep(n.t, 600);
  const cell = (name) => n.t.evaluate((nm) => { const tr = [...document.querySelectorAll('table[data-export-name="team-attendance"] tbody tr')].find((r) => r.innerText.includes(nm)); return tr ? { ot: tr.querySelector(".ot-cell")?.innerText.replace(/\s+/g, " ").trim() ?? null, flags: [...tr.querySelectorAll(".ot-flag")].map((p) => p.dataset.flag) } : null; }, name);
  await n.t.fill("#team-search", "Tara"); await sleep(n.t, 400);
  const tara9 = await cell("Tara Bose");
  await n.t.fill("#team-search", "Neel"); await sleep(n.t, 400);
  const neel9 = await cell("Neel Shah");
  check("T1", "9 Dec: Tara's Overtime cell by the UK rules (5h ×1); Neel's night (510 min) has none", tara9?.ot === "5h ×1" && neel9?.ot === "–", j([tara9, neel9]));
  await n.t.fill("#team-date", "2026-12-10"); await sleep(n.t, 600);
  const neel10 = await cell("Neel Shah");
  await n.t.fill("#team-search", "Tara"); await sleep(n.t, 400);
  const tara10 = await cell("Tara Bose");
  check("T2", "10 Dec: the flag pills in the Status cell (Neel: Forgot to check out; Tara: rest and break)", j(neel10?.flags) === j(["forgot"]) && j(tara10?.flags) === j(["rest", "break"]), j([neel10, tara10]));
  await n.t.fill("#team-search", ""); await n.t.fill("#team-date", "2026-12-09"); await sleep(n.t, 600);
  const got = []; n.t.on("download", async (dl) => got.push(fs.readFileSync(await dl.path(), "utf8")));
  await n.t.click("main button[data-export]"); await sleep(n.t, 1500);
  const rows = got.length ? parseCsv(got[0]) : [];
  const head = rows[0] ?? [];
  const OLD = ["Employee", "Employee ID", "Department", "Shift", "Check-in", "Place", "Hours", "Overtime", "This week", "Status", "Flagged"];
  const NEW = ["Regular hours", "Overtime (region rules)", "Overtime rate", "Overtime approved", "Overtime flags"];
  check("T3", "Export: every old column first, in its order and words, then the five new ones at the end", j(head) === j([...OLD, ...NEW]), j(head));
  const tara = rows.find((r) => r[0] === "Tara Bose") ?? [];
  const col = (r, h) => r[head.indexOf(h)];
  check("T4", "Tara's row: the old Overtime column keeps SH1's number (4h 30m), Status its words; the new columns: 9.00 regular, 5.00 overtime at 1, Break not taken (14 h in one go)", col(tara, "Overtime") === "4h 30m" && col(tara, "Status") === "Present" && col(tara, "Regular hours") === "9.00" && col(tara, "Overtime (region rules)") === "5.00" && col(tara, "Overtime rate") === "1" && col(tara, "Overtime flags") === "Break not taken", j(tara));
  await n.t.fill("#team-date", "2026-12-10"); await sleep(n.t, 600);
  got.length = 0; await n.t.click("main button[data-export]"); await sleep(n.t, 1500);
  const rows10 = got.length ? parseCsv(got[0]) : [];
  const tara10r = rows10.find((r) => r[0] === "Tara Bose") ?? [];
  check("T5", "10 Dec's file: the flags in the new last column, never in Status", tara10r.at(-1) === "Less than 11 h rest; Break not taken" && !/rest|Break/.test(col(tara10r, "Status") ?? ""), j(tara10r));
  await n.ctx.close();
}

if (ONLY.includes("R")) {
  console.log("\n--- R. Regions and overtime (Shifts) ---");
  const n = await make("hr");
  await go(n, SHIFTS);
  const card = n.t.locator("#regions");
  check("R1", "HR sees the card, with the not-legal-advice note, each office's region (London on UK) and the three packs", (await card.count()) === 1 && /Editable defaults, not legal advice/.test(await card.innerText()) && (await n.t.inputValue(`#region-${LON}`)) === "uk" && (await n.t.inputValue("#region-OFF-1")) === "india" && (await card.locator("[data-pack]").count()) === 3);
  const ev0 = (await audit(n.t)).filter((e) => e.kind === "region-settings-changed").length;
  await n.t.selectOption(`#region-${AUS}`, "us"); const t1 = await toast(n.t);
  check("R2", "choose US for Austin: saved at once, said, audited; no pack is stored", t1 === "Austin office uses the US rules." && (await store(n.t, "region-settings")).offices[AUS] === "us" && j((await store(n.t, "region-settings")).packs) === "{}" && (await audit(n.t)).filter((e) => e.kind === "region-settings-changed").length === ev0 + 1, j([t1]));
  await n.t.click('[data-edit-pack="uk"]'); await sleep(n.t, 300);
  await n.t.fill("#pack-rate-weekday", "5"); await n.t.click('#pack-modal button[type="submit"]'); await sleep(n.t, 300);
  const rateErr = await n.t.evaluate(() => document.querySelector("#pack-rate-weekday-error")?.textContent ?? null);
  check("R3", "a rate of 5 is refused under its box; nothing is saved", rateErr === "Rates from 1 to 4 (up to two decimals)." && j((await store(n.t, "region-settings")).packs) === "{}", rateErr);
  await n.t.fill("#pack-rate-weekday", "1.5"); await n.t.fill("#pack-minOtMin", "15"); await n.t.click('#pack-modal button[type="submit"]'); await sleep(n.t, 500);
  const uk = (await store(n.t, "region-settings")).packs.uk;
  check("R4", "Save rules: only the UK pack is stored (15 min, ×1.5), the modal closes, the pack shows Edited and its new words", uk?.minOtMin === 15 && uk.otRate.weekday === 1.5 && (await n.t.locator("#pack-modal").count()) === 0 && /Edited/.test(await n.t.locator('[data-pack="uk"]').innerText()) && /counted from 15 min/.test(await n.t.locator('[data-pack="uk"]').innerText()), j(uk));
  await n.t.click('[data-reset-pack="uk"]'); await confirmYes(n.t);
  check("R5", "Reset to default (asked first): the UK pack leaves storage; the button goes", !("uk" in (await store(n.t, "region-settings")).packs) && (await n.t.locator('[data-reset-pack="uk"]').count()) === 0 && /Default/.test(await n.t.locator('[data-pack="uk"]').innerText()));
  await n.t.fill("#set-max-session", "3"); await n.t.click("#save-max-session"); await sleep(n.t, 250);
  const mErr = await n.t.evaluate(() => document.querySelector("#set-max-session-error")?.textContent ?? null);
  await n.t.fill("#set-max-session", "12"); await n.t.click("#save-max-session"); const t2 = await toast(n.t);
  check("R6", "the longest session: 3 refused in words; 12 saved (720 min)", mErr === "Use a whole number of hours from 4 to 24." && (await store(n.t, "region-settings")).maxSessionMin === 720 && /12 hours/.test(t2 ?? ""), j([mErr, t2]));
  check("R7", "each change audited (office, pack, reset, session: 4 more)", (await audit(n.t)).filter((e) => e.kind === "region-settings-changed").length === ev0 + 4);
  await n.ctx.close();
  const e = await make("emp");
  await go(e, SHIFTS);
  check("R8", "an Employee never sees the card", (await e.t.locator("#regions").count()) === 0);
  await e.ctx.close();
  const a = await make("admin");
  await go(a, SHIFTS);
  check("R9", "the Admin sees it too", (await a.t.locator("#regions").count()) === 1);
  await a.ctx.close();
}

if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const shots = [];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const tag = `${width}-${theme}`;
    let n = await make("neel", { width, theme });
    await go(n, MY); await n.t.locator("#daily-log").scrollIntoViewIfNeeded(); await sleep(n.t, 200);
    await SHOT(n.t, `x-my-attendance-${tag}`); shots.push(!(await sideways(n.t)));
    await n.ctx.close();
    n = await make("hr", { width, theme });
    await go(n, TEAM); await n.t.fill("#team-date", "2026-12-10"); await sleep(n.t, 600);
    await SHOT(n.t, `x-team-attendance-${tag}`); shots.push(!(await sideways(n.t)));
    await go(n, SHIFTS); await n.t.locator("#regions").scrollIntoViewIfNeeded(); await sleep(n.t, 200);
    await SHOT(n.t, `x-regions-${tag}`); shots.push(!(await sideways(n.t)));
    await n.t.click('[data-edit-pack="uk"]'); await sleep(n.t, 400);
    await SHOT(n.t, `x-pack-form-${tag}`, false); shots.push(!(await sideways(n.t)) && (await n.t.locator("#pack-modal").count()) === 1);
    await n.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 16 && shots.every(Boolean), j(shots));
}

if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
}
await browser.close();
stop();
console.log(`\nrs1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);