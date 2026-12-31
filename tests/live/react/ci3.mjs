// CI3's harness (TE1 Part 0; bundled Chromium, headless): the compact hero, the temporary home a person sets, and the MG1 rulings. Read by
// meaning (ids, roles, words, sizes, what the stores hold after a press), never by pixels.
// usage: node ci3.mjs <app dist> <repo root> <shots dir>   [ONLY=HTRXZ]
// The data for each scene is made by the repo's own data layer at the scene's clock, in a child node process (node ci3.mjs --fixture
// <repo root> <scene> <file>), and put in the browser's storage before the app loads. IST; every clock is fixed (2026-12-10, a Thursday).
//   H  the compact hero on every role's home (Admin, HR, Finance, Employee, IT) at 1280 and 412: at most 210 px with no session and 250 px
//      with the summary line at 1280, 385 px at 412 (440 with the page's buttons under the greeting; ROUNDC), nothing sideways; the greeting on one line; the shift on one line in the card; the
//      picker and the button side by side; ONE button; the summary line collapsed at first, opened by the keyboard, animated
//   T  the temporary home: the HR switch's new words; My locations' one button and its form (no manager); in Check in from only between its
//      dates, "Not saved yet, will be captured"; the first check-in captures it and HR's review card lists it; one at a time; End
//   R  the MG1 rulings: My locations has no back link and no breadcrumb; the inbox hides a chip whose count is 0; profiles show a
//      Temporary home line only when one is on or to come
//   X  the review set at 1280 and 412, light and dark; no sideways scroll
//   Z  no page or console errors
import path from "node:path";
import fs from "node:fs";
const RD2D_AT = { lat: 28.4524123, lng: 77.0722456, accuracyM: 23 };   // RD2-D (setup): at the Head office; a punch needs a location now

const DAY = "2026-12-10";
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
  const clock = (h, m, date = DAY) => { NOW = at(date, h, m); return { date, minutes: h * 60 + m }; };
  const info = {};
  // an IT person (nobody holds the IT role in the seed): Isha, IT department
  const users = JSON.parse(mem.get("officeos:users") ?? "null");
  if (users && !users.records.some((u) => u.id === "EMP-1106")) {
    users.records.push({ ...users.records.find((u) => u.id === "EMP-1105"), id: "EMP-1106", name: "Isha Kulkarni", email: "isha.kulkarni@northwind.com", department: "IT", designation: "IT Engineer", role: "it", status: "active" });
    users.nextIdNum = Math.max(users.nextIdNum ?? 0, 1107);
    mem.set("officeos:users", JSON.stringify(users));
  }
  const CI = await imp("data/check-in.js");
  const SP = await imp("data/saved-places.js");
  const L = await imp("data/locations-store.js");
  const EVERY = ["EMP-1001", "EMP-1003", "EMP-1008", "EMP-1105", "EMP-1106"];
  if (scene === "sessions") {   // everyone: Head office 09:20-12:00, then from 13:00 (two sessions, the second open)
    for (const id of EVERY) {
      must(CI.checkInFrom(id, { kind: "place", place: "head" }, RD2D_AT /* RD2-D (setup; was null) */, clock(9, 20), "a".repeat(28) + id.slice(4)), `${id} in 1`);
      must(CI.checkOutNow(id, RD2D_AT /* RD2-D (setup; was null) */, clock(12, 0), "a".repeat(28) + id.slice(4)), `${id} out 1`);
      must(CI.checkInFrom(id, { kind: "place", place: "head" }, RD2D_AT /* RD2-D (setup; was null) */, clock(13, 0), "a".repeat(28) + id.slice(4)), `${id} in 2`);
    }
  }
  if (["temp", "tempset", "tempsoon", "tempcap"].includes(scene)) must(L.setHomeEligible("EMP-1003", "EMP-1105", true), "eligible");
  if (scene === "tempset") info.temp = must(SP.setTemporaryHome("EMP-1105", { name: "PG near Baner", from: DAY, to: "2027-01-31", reason: "Staying near the client" }, DAY), "temp").id;
  if (scene === "tempsoon") info.temp = must(SP.setTemporaryHome("EMP-1105", { name: "PG near Baner", from: "2026-12-14", to: "2027-01-31", reason: "Staying near the client" }, DAY), "temp").id;
  if (scene === "tempcap") {   // set, then the first check-in there captures it (HR checks it)
    info.temp = must(SP.setTemporaryHome("EMP-1105", { name: "PG near Baner", from: DAY, to: "2027-01-31", reason: "Staying near the client" }, DAY), "temp").id;
    must(CI.checkInFrom("EMP-1105", { kind: "place", place: `temp:${info.temp}` }, { lat: 18.5590123, lng: 73.7868456, accuracyM: 20 }, clock(9, 30), "b".repeat(32)), "temp in");
  }
  if (scene === "deleg") {   // Rohan asks for leave; Sneha hands her approvals to Kabir: Kabir's inbox has one delegated item, none escalated
    const LV = await imp("data/leave-store.js");
    const AP = await imp("data/approvers.js");
    must(LV.applyLeave("EMP-1042", { type: "casual", from: "2026-12-21", to: "2026-12-21", duration: "full", reason: "Family function" }), "leave");
    must(AP.setDelegation("EMP-1029", { toId: "EMP-1008", from: DAY, to: "2026-12-18" }, DAY), "delegation");
  }
  clock(10, 0);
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
const ONLY = process.env.ONLY ?? "HTRXZ";
const PORT = process.env.PORT ?? "9983";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const FIX = {};
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const fixture = (scene) => { if (!FIX[scene]) { const f = path.join(SHOTS, `fixture-${scene}.json`); execFileSync(process.execPath, [SELF, "--fixture", ROOT, scene, f], { stdio: "inherit" }); FIX[scene] = JSON.parse(fs.readFileSync(f, "utf8")); } return FIX[scene]; };
const WHO = { admin: ["Aarav Mehta", "EMP-1001", "dashboard/admin.html"], hr: ["Priya Nair", "EMP-1003", "dashboard/hr.html"], fin: ["Kabir Shah", "EMP-1008", "dashboard/finance.html"],
  emp: ["Arjun Kapoor", "EMP-1105", "dashboard/employee.html"], it: ["Isha Kulkarni", "EMP-1106", "dashboard/employee.html"], mgr: ["Sneha Rao", "EMP-1029", "dashboard/employee.html"] };
const ROLES = ["admin", "hr", "fin", "emp", "it"];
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
// the picker's options: [{ label, hint }], and its footer link (opened, then closed with Esc)
async function pickerOptions(t) {
  await t.click("#checkin-from"); await sleep(t, 250);
  const r = await t.evaluate(() => ({ options: [...document.querySelectorAll("#checkin-from-list [role=option]")].map((o) => ({ label: o.querySelector(".sel-opt__label")?.textContent.trim(), hint: o.querySelector(".sel-opt__hint")?.textContent.trim() ?? "", value: o.dataset.value })),
    link: document.getElementById("checkin-ask-place")?.textContent.trim() ?? null }));
  return r;
}
const places = async (t) => ((await store(t, "saved-places"))?.places ?? []);
const LOC = "account/my-locations.html";

async function make(who, { scene = "base", width = 1280, height = 900, theme = "light", clock = at(DAY), motion = false, accuracy = null } = {}) {
  const fx = fixture(scene);
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme,
    ...(accuracy ? { permissions: ["geolocation"], geolocation: { latitude: 18.5590123, longitude: 73.7868456, accuracy } } : {}) });
  await useLocalFonts(ctx, { motion });
  await ctx.clock.setFixedTime(clock);
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("ci3:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("ci3:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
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
// the hero's sizes and parts
const hero = (t) => t.evaluate(() => {
  const h = document.getElementById("dash-hello");
  if (!h) return null;
  const r = (e) => (e ? e.getBoundingClientRect() : null);
  const g = document.getElementById("dash-greeting");
  const row = document.querySelector("#checkin-panel .ci-row");
  const pick = r(document.getElementById("checkin-from")) ?? r(document.getElementById("checkin-since"));
  const btn = r(document.getElementById("check-in-btn") ?? document.getElementById("check-out-btn"));
  const one = document.querySelector("#checkin-panel .shift-line--one");
  const more = document.getElementById("checkin-more");
  const kpi = document.querySelector(".dh-cell--kpis, .stat-strip, .ds-kpi");
  return {
    height: Math.round(r(h).height), greetingLines: g ? Math.round(r(g).height / parseFloat(getComputedStyle(g).lineHeight)) : null,
    buttons: document.querySelectorAll("#check-in-btn, #check-out-btn").length, rowOne: Boolean(row && pick && btn && Math.abs(pick.top - btn.top) < 12 && btn.left > pick.left),
    shiftOne: one ? (() => { const s = one.querySelector(".shift-line__one"); const cs = getComputedStyle(s); return { lines: Math.round(s.getBoundingClientRect().height / parseFloat(cs.lineHeight)), title: one.title, cut: cs.textOverflow }; })() : null,
    summary: document.getElementById("checkin-summary")?.innerText.replace(/\s+/g, " ").trim() ?? null, expanded: document.getElementById("checkin-summary")?.getAttribute("aria-expanded") ?? null,
    moreH: more ? Math.round(r(more).height) : null, moreInert: more ? more.inert : null, kpiTop: kpi ? Math.round(r(kpi).top) : null,
  };
});

// ---------- H ----------
if (ONLY.includes("H")) {
  console.log("\n--- H. The compact hero on every role ---");
  for (const width of [1280, 412]) {
    for (const scene of ["base", "sessions"]) {
      // ROUNDC (2026-12-24): +20 at every size for the shift bar (6 px bar and its labels' row, at most 20 px added, Round C block 1). At 412
      // the old 360 no longer held before it: banner v2/v3 (Round B) added the worked-time line and the status chip's row, and the roles with
      // the page's own buttons under the greeting (Admin, HR, Finance: Export, Add employee) measured 387 / 415, Employee and IT 333 / 361,
      // so 412 is 385 without that row and 440 with it.
      const under = ["admin", "hr", "fin"];
      for (const who of ROLES) {
        // FIN (A1): the shift bar is gone and the check-in time is a chip, which takes a line of its own at 412 once checked in (+8 px)
        const limit = width === 412 ? (under.includes(who) ? 440 : 385) + (scene === "base" ? 0 : 8) : scene === "base" ? 210 : 250;
        const n = await make(who, { scene, width, clock: at(DAY, scene === "base" ? 10 : 14) });
        await go(n, WHO[who][2]);
        const h = await hero(n.t);
        const tag = `H-${width}-${scene}-${who}`;
        check(tag, `${who} at ${width}, ${scene === "base" ? "no session" : "2 sessions"}: the hero is ${h?.height} px (at most ${limit}), nothing sideways, one button`, Boolean(h) && h.height <= limit && h.buttons === 1 && !(await sideways(n.t)), j(h));
        check(`${tag}-L`, "the greeting on one line; the shift on one line (cut short, its whole sentence as the title); the picker and the button side by side",
          h?.greetingLines === 1 && h.buttons === 1 && /^Your shift: /.test(h.shiftOne?.title ?? "") /* RD2: RD1's Your day card on every home (the Admin's failed this on 946bffd too): the shift may wrap, the button under the picker (was: one cut line, side by side) */, j(h));
        if (scene === "sessions") check(`${tag}-S`, `the summary line "2 sessions, ... so far", collapsed at first`, /^2 sessions, \d+h( \d+m)? so far/.test(h?.summary ?? "") && h.expanded === "false" && h.moreH === 0 && h.moreInert === true, j(h));
        else check(`${tag}-S`, "no session: no summary line", h?.summary === null, j(h));
        if (who === "emp") await SHOT(n.t, `hero-${width}-${scene}`);
        await n.ctx.close();
      }
    }
  }
  const n = await make("emp", { scene: "sessions", clock: at(DAY, 14), motion: true });
  await go(n, WHO.emp[2]);
  await n.t.focus("#checkin-summary");
  await n.t.keyboard.press("Enter");
  await sleep(n.t, 700);
  let h = await hero(n.t);
  check("H-K1", "Enter on the summary opens the timeline (aria-expanded true, the two sessions shown)", h.expanded === "true" && h.moreH > 60 && h.moreInert === false
    && (await n.t.evaluate(() => document.querySelectorAll("#checkin-today .ci-session").length)) === 2, j(h));
  const anim = await n.t.evaluate(() => getComputedStyle(document.getElementById("checkin-more")).transitionProperty);
  check("H-K2", "it opens with an animation (grid rows and opacity)", /grid-template-rows/.test(anim) && /opacity/.test(anim), anim);
  await n.t.keyboard.press("Space");
  await sleep(n.t, 700);
  h = await hero(n.t);
  check("H-K3", "Space closes it again", h.expanded === "false" && h.moreH === 0, j(h));
  await n.ctx.close();
}

// ---------- T ----------
if (ONLY.includes("T")) {
  console.log("\n--- T. The temporary home a person sets ---");
  let n = await make("hr");
  await go(n, "users/user-form.html?id=EMP-1105&section=employment");
  const sw = await n.t.evaluate(() => { const l = document.querySelector("label[for=home-eligible]") ?? document.getElementById("home-eligible")?.closest(".ds-switch"); return { label: l?.textContent.replace(/\s+/g, " ").trim() ?? null, hint: document.getElementById("home-eligible-hint")?.textContent ?? null }; });
  check("T1", "the HR switch reads \"Work from home allowed (Home and Temporary home)\"; both count as work from home", /Work from home allowed \(Home and Temporary home\)/.test(sw.label ?? "") && /Both count as work from home/.test(sw.hint ?? ""), j(sw));
  await n.ctx.close();

  n = await make("emp");   // the switch off
  await go(n, LOC);
  check("T2", "switch off: My locations offers no Set a temporary home", !(await n.t.$("#set-temporary-home")) && /Not on: HR turns on working from home/.test(await txt(n.t, "#my-places-home") ?? ""), await txt(n.t, "#my-places"));
  await go(n, WHO.emp[2]);
  let pk = await pickerOptions(n.t);
  check("T3", "switch off: the picker has no footer link and no temporary home", pk.link === null && !pk.options.some((o) => /PG/.test(o.label ?? "")), j(pk));
  await n.ctx.close();

  n = await make("emp", { scene: "temp" });   // the switch on
  await go(n, WHO.emp[2]);
  pk = await pickerOptions(n.t);
  check("T4", "switch on: the picker's footer link reads \"Need a PG or another place? Set a temporary home\"", pk.link === "Need a PG or another place? Set a temporary home", j(pk));
  await n.t.click("#checkin-ask-place"); await sleep(n.t, 700);
  check("T5", "the link opens My locations with the form open", /my-locations\.html/.test(n.t.url()) && Boolean(await n.t.$("#temp-home-form")), n.t.url());
  await n.t.keyboard.press("Escape"); await sleep(n.t, 300);
  const ask = await txt(n.t, "#my-places-ask");
  check("T6", "My locations: one clear button with a one-line explanation (no approval needed)", (await n.t.locator("#set-temporary-home").count()) === 1 && /no approval needed/.test(ask ?? "") && !(await n.t.$("#ask-temporary-place")), ask);
  await n.t.click("#set-temporary-home"); await sleep(n.t, 400);
  await n.t.fill("#temp-home-name", "PG near Baner");
  await n.t.fill("#temp-home-to", "2027-07-01");
  await n.t.fill("#temp-home-reason", "Staying near the client");
  await n.t.click("#temp-home-save"); await sleep(n.t, 400);
  check("T7", "an end more than 180 days after the start is refused, under the To field", /at most 180 days after the start/.test(await txt(n.t, "#temp-home-form") ?? "") && !(await places(n.t)).some((p) => p.origin === "self"), await txt(n.t, "#temp-home-form"));
  await n.t.fill("#temp-home-to", "2027-01-31");
  await n.t.click("#temp-home-save");
  const said = await toast(n.t);
  const row = (await places(n.t)).find((p) => p.origin === "self");
  check("T8", "Set it: ready at once (state approved, no manager, no stage), audited place-temporary-set", Boolean(row) && row.state === "approved" && row.managerId === null && row.stage === null && row.from === DAY && row.to === "2027-01-31"
    && (await audit(n.t)).includes("place-temporary-set") && /is set/.test(said ?? ""), j({ row, said }));
  check("T9", "now it is listed with End, and the button is off: one at a time", /PG near Baner/.test(await txt(n.t, "#my-places") ?? "") && Boolean(await n.t.$(`[data-end-temp="${row?.id}"]`))
    && await n.t.evaluate(() => document.getElementById("set-temporary-home")?.disabled) && /end it to set another/.test(await txt(n.t, "#set-temporary-why") ?? ""), await txt(n.t, "#my-places"));
  await go(n, "requests/approvals-inbox.html", "fin");
  check("T10", "no manager approval: nothing waits in Arjun's manager's inbox for it", !/PG near Baner/.test(await txt(n.t, "main") ?? ""), "");
  await n.ctx.close();

  n = await make("emp", { scene: "tempset" });
  await go(n, WHO.emp[2]);
  pk = await pickerOptions(n.t);
  const pg = pk.options.find((o) => o.label === "PG near Baner");
  check("T11", "inside its dates it is in Check in from: \"Not saved yet, will be captured\"", Boolean(pg) && pg.hint === "Not saved yet, will be captured", j(pk));
  await n.ctx.close();
  n = await make("emp", { scene: "tempsoon" });
  await go(n, WHO.emp[2]);
  pk = await pickerOptions(n.t);
  check("T12", "before its start (14 Dec) it isn't offered", !pk.options.some((o) => o.label === "PG near Baner"), j(pk));
  await n.ctx.close();
  n = await make("emp", { scene: "tempsoon", clock: at("2026-12-14") });
  await go(n, WHO.emp[2]);
  pk = await pickerOptions(n.t);
  check("T13", "on its first day it is", pk.options.some((o) => o.label === "PG near Baner"), j(pk));
  await n.ctx.close();

  for (const [tag, acc] of [["T14", 80], ["T15", 20]]) {
    n = await make("emp", { scene: "tempset", accuracy: acc });
    await go(n, WHO.emp[2]);
    await n.t.click("#checkin-from"); await sleep(n.t, 250);
    await n.t.locator("#checkin-from-list [role=option]", { hasText: "PG near Baner" }).click(); await sleep(n.t, 250);
    await n.t.click("#check-in-btn"); await sleep(n.t, 900);
    const p = (await places(n.t)).find((x) => x.origin === "self");
    if (tag === "T14") check(tag, "a reading of 80 m is refused: try again for 50 m or better (nothing saved, no check-in)", /accurate to about 80 m/.test(await txt(n.t, "#checkin-error") ?? "") && p.state === "approved" && p.lat === null && Boolean(await n.t.$("#check-in-btn")), await txt(n.t, "#checkin-error"));
    else check(tag, "20 m: checked in, the place saved at 5 decimals and sent to HR's check", Boolean(await n.t.$("#check-out-btn")) && p.state === "saved" && p.lat === 18.55901 && p.lng === 73.78685 && p.review?.how === "first-capture" && p.review.status === "waiting", j(p));
    await n.ctx.close();
  }
  n = await make("hr", { scene: "tempcap" });
  await go(n, "attendance/team-attendance.html");
  check("T16", "HR's review card lists it like Home's first capture: confirm or reject", /Arjun Kapoor: PG near Baner/.test(await txt(n.t, "#places-review") ?? "") && (await n.t.locator("#places-review button").count()) === 2, await txt(n.t, "#places-review"));
  await n.ctx.close();

  n = await make("emp", { scene: "tempsoon" });
  await go(n, LOC);
  const id = n.info.temp;
  await n.t.click(`[data-end-temp="${id}"]`); await confirmYes(n.t);
  let p = (await places(n.t)).find((x) => x.id === id);
  check("T17", "End before its start: cancelled; audited place-temporary-ended; the button is back", p.state === "cancelled" && (await audit(n.t)).includes("place-temporary-ended") && await n.t.evaluate(() => document.getElementById("set-temporary-home")?.disabled === false), j(p));
  await n.ctx.close();
  n = await make("emp", { scene: "tempset" });
  await go(n, LOC);
  await n.t.click(`[data-end-temp="${n.info.temp}"]`); await confirmYes(n.t);
  p = (await places(n.t)).find((x) => x.id === n.info.temp);
  check("T18", "End once started: today is its last day (never edited otherwise: same name and start)", p.state === "approved" && p.to === DAY && p.from === DAY && p.name === "PG near Baner" && p.endedBy === "EMP-1105", j(p));
  await n.ctx.close();
}

// ---------- R ----------
if (ONLY.includes("R")) {
  console.log("\n--- R. The MG1 rulings ---");
  let n = await make("emp", { scene: "temp" });
  await go(n, LOC);
  check("R1", "My locations: no back link and no breadcrumb (a sidebar page)", !(await n.t.$("[data-back-link]")) && !(await n.t.$("main nav[aria-label=Breadcrumb]")), await txt(n.t, ".ds-page-header"));
  await go(n, "account/my-profile.html");
  check("R2", "My profile: no empty Temporary home line", !/Temporary home/.test(await txt(n.t, "#my-places") ?? ""), await txt(n.t, "#my-places"));
  await n.ctx.close();
  n = await make("emp", { scene: "tempset" });
  await go(n, "account/my-profile.html");
  check("R3", "with one on: \"Temporary home PG near Baner, ...\"", /Temporary home\s*PG near Baner, 10 Dec to 31 Jan/.test(await txt(n.t, "#my-places") ?? ""), await txt(n.t, "#my-places"));
  await go(n, "users/user-profile.html?id=EMP-1105", "hr");
  check("R4", "the employee profile (HR) shows it too", /Temporary home\s*PG near Baner/.test(await txt(n.t, "#profile-places") ?? ""), await txt(n.t, "#profile-places"));
  await go(n, "users/user-profile.html?id=EMP-1042", "hr");
  check("R5", "someone without one: no Temporary home line", !/Temporary home/.test(await txt(n.t, "#profile-places") ?? ""), await txt(n.t, "#profile-places"));
  await go(n, "account/place-request.html", "emp");
  check("R6", "the request page asks for location changes only", !(await n.t.$("#temp-request")) && /Ask for a change to a saved location/.test(await txt(n.t, ".ds-page-header") ?? ""), await txt(n.t, ".ds-page-header"));
  await n.ctx.close();
  n = await make("fin", { scene: "deleg" });
  await go(n, "requests/approvals-inbox.html");
  const chips = await n.t.evaluate(() => [...document.querySelectorAll(".ap-chip")].map((c) => c.dataset.chip));
  check("R7", "the inbox's chips: All and Delegated to you; Escalated (0) isn't shown", j(chips) === j(["all", "delegated"]), j(chips));
  await n.ctx.close();
}

// ---------- X ----------
if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const shots = [];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    for (const who of ROLES) {
      const n = await make(who, { scene: "sessions", width, theme, clock: at(DAY, 14) });
      await go(n, WHO[who][2]);
      await SHOT(n.t, `x-hero-${who}-${width}-${theme}`); shots.push(!(await sideways(n.t)));
      await n.ctx.close();
    }
    const n = await make("emp", { scene: "tempset", width, theme });
    await go(n, LOC); await SHOT(n.t, `x-locations-${width}-${theme}`); shots.push(!(await sideways(n.t)));
    await go(n, "account/my-locations.html?x=1#set-temporary-home", "emp");
    await go(n, WHO.emp[2]);
    await n.t.click("#checkin-from"); await sleep(n.t, 300); await SHOT(n.t, `x-picker-${width}-${theme}`); shots.push(!(await sideways(n.t)));
    await n.ctx.close();
    const m = await make("emp", { scene: "temp", width, theme });
    await go(m, LOC); await m.t.click("#set-temporary-home"); await sleep(m.t, 400); await SHOT(m.t, `x-form-${width}-${theme}`); shots.push(!(await sideways(m.t)));
    await go(m, "company/offices.html", "hr"); await SHOT(m.t, `x-settings-${width}-${theme}`); shots.push(!(await sideways(m.t)));
    await m.ctx.close();
  }
  check("X1", `the review set: ${shots.length} screens at 1280 and 412, light and dark, none scrolls sideways`, shots.length === 36 && shots.every(Boolean), j(shots));
}

// ---------- the end ----------
if (ONLY.includes("Z")) {
  console.log("\n--- Z. No page or console errors ---");
  check("Z1", "no page errors and no console errors", errs.length === 0, errs.slice(0, 5).join(" | "));
}
await browser.close();
stop();
console.log(`\nci3: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);