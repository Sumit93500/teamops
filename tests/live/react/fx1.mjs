// FX1's harness (bundled Chromium, headless): the fixes and Nova's voice, read by meaning (words, attributes, focus, what the stores hold after
// a press), never by pixels. usage: node fx1.mjs <app dist> <repo root> <shots dir>   [ONLY=FMLIVNXZ]
// The data for each scene is made by the repo's own data layer at the scene's clock, in a child node process (node fx1.mjs --fixture <repo root>
// <scene> <file>), and put in the browser's storage before the app loads. IST; every clock is fixed (2026-12-10, a Thursday).
// Headless Chromium has no real speech: every voice scene injects a FAKE SpeechRecognition and speechSynthesis (addInitScript) and drives them.
//   F  fix 1: the employee form's edit of a job field is also an applied entry in Job history (one per field, once); a phone-only edit adds none
//   M  fix 2: the Permanent home card's sentence and Radius row read HR's Home radius (100 m, then 120 m when HR changes it)
//   L  fix 3: the laptop hint under a rough location warning (not under a good reading)
//   I  fix 4: the inbox's "this week" stats count decided trips and advances
//   V  Nova's voice: the mic fills the box and never sends; Esc, a second tap, blur and leaving stop it; send-when-I-stop is off by default and
//      still needs Confirm for a change; Listen and "Read replies aloud" (off by default); the language and the missing-voice line; unsupported
//      browsers; the Admin's switch; the first-use notice once; a blocked microphone; nothing voice-related audited but the switch; no request
//   N  the voice screens on the phone
//   X  the review set at 1280 and 412, light and dark; no sideways scroll
//   Z  no page or console errors
import path from "node:path";
import fs from "node:fs";

const DAY = "2026-12-10";
const ARJUN = "EMP-1105", SNEHA = "EMP-1029", KABIR = "EMP-1008", PRIYA = "EMP-1003", ROHAN = "EMP-1042", AARAV = "EMP-1001";
const TRIP = { purpose: "Client workshop", from: "Pune", to: "Mumbai", start: "2026-12-15", end: "2026-12-17", mode: "train", lines: { travel: 2000, stay: 6000, allowance: 2000, other: 0 }, advance: 3000 };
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
  const info = {};
  const day = (date, h = 10) => { NOW = at(date, h); return date; };
  const TR = await imp("data/travel.js");
  const AD = await imp("data/advances.js");
  const L = await imp("data/locations-store.js");
  const PS = await imp("data/place-settings.js");
  if (scene === "trips") {
    info.trip = must(TR.requestTrip(ARJUN, TRIP, day(DAY, 9)), "trip").id;
    must(TR.decideTrip(info.trip, SNEHA, "approve", "", DAY), "manager");
    info.advance = must(AD.requestAdvance(ARJUN, { amount: 3000, reason: "Site survey in Nashik" }, DAY), "advance").id;
    must(AD.decideAdvance(info.advance, SNEHA, "reject", "Not needed this month"), "reject");
  }
  if (scene === "homes" || scene === "homes120" || scene === "homeset120") {
    must(L.setHomeEligible(PRIYA, ARJUN, true), "eligible");
    if (scene !== "homes") must(PS.savePlaceSettings(PRIYA, { radius: { home: 120 } }), "radius");
    if (scene === "homeset120") must(L.setOwnHome(ARJUN, "permanent", { address: "12 Palm Grove, Gurugram", lat: 28.4595, lng: 77.0266 }), "home");
  }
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
const ONLY = process.env.ONLY ?? "FMLIVNXZ";
const PORT = process.env.PORT ?? "9988";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const FIX = {};
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const fixture = (scene) => { if (!FIX[scene]) { const f = path.join(SHOTS, `fixture-${scene}.json`); execFileSync(process.execPath, [SELF, "--fixture", ROOT, scene, f], { stdio: "inherit" }); FIX[scene] = JSON.parse(fs.readFileSync(f, "utf8")); } return FIX[scene]; };
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], emp: ["Arjun Kapoor", ARJUN], mgr: ["Sneha Rao", SNEHA], rohan: ["Rohan Gupta", ROHAN] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage: (await t.locator("#nova-panel").count()) === 0 }); } catch {} };
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
const raw = (t, key) => t.evaluate((k) => localStorage.getItem(k), key);
const toast = async (t) => { await sleep(t, 250); return (await t.evaluate(() => [...document.querySelectorAll(".toast .toast__text")].map((e) => e.textContent.trim()))).at(-1) ?? null; };
const txt = (t, sel) => t.evaluate((s) => { const e = document.querySelector(s); return e && !e.hidden ? e.innerText.replace(/\s+/g, " ").trim() : null; }, sel);
const at = (day, h = 10, m = 0) => new Date(`${day}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+05:30`);
const sideways = (t) => t.evaluate(() => document.scrollingElement.scrollWidth > window.innerWidth + 1);
const audit = async (t) => ((await store(t, "audit-trail"))?.events ?? []);
const confirmYes = async (t) => { await sleep(t, 300); const b = t.locator("[data-confirm-ok]").last(); if (await b.count()) await b.click(); await sleep(t, 500); };
const INBOX = "requests/approvals-inbox.html", LOCS = "account/my-locations.html", SETTINGS = "system/settings.html", PROFILE = (id) => `users/user-profile.html?id=${id}`, FORM = (id) => `users/user-form.html?id=${id}`;
const requests = [];

const VOICES = [{ name: "Test English India", lang: "en-IN" }, { name: "Test Hindi", lang: "hi-IN" }, { name: "Test English UK", lang: "en-GB" }];
// the fake speech objects (run in the page before anything else). cfg: { recognition, webkit, synth, voices, denied }
const FAKE = (cfg) => {
  const sp = { recs: [], utter: [], cancels: 0, voices: cfg.voices, denied: Boolean(cfg.denied), current: null };
  window.__speech = sp;
  // real headless Chromium has both objects (and no voices): every scene says exactly what this browser has
  const put = (name, value) => Object.defineProperty(window, name, { value, configurable: true, writable: true });
  put("SpeechRecognition", undefined); put("webkitSpeechRecognition", undefined);
  if (!cfg.synth) { put("speechSynthesis", undefined); put("SpeechSynthesisUtterance", undefined); }
  if (cfg.recognition) {
    class Rec {
      constructor() { this.lang = ""; this.started = false; this.stopped = false; this.aborted = false; sp.recs.push(this); }
      start() { if (sp.denied) { setTimeout(() => { this.onerror?.({ error: "not-allowed" }); this.onend?.(); }, 0); return; } this.started = true; }
      stop() { this.stopped = true; this.started = false; setTimeout(() => this.onend?.(), 0); }
      abort() { this.aborted = true; this.started = false; setTimeout(() => this.onend?.(), 0); }
    }
    put(cfg.webkit ? "webkitSpeechRecognition" : "SpeechRecognition", Rec);
  }
  if (cfg.synth) {
    put("SpeechSynthesisUtterance", class { constructor(text) { this.text = text; this.lang = ""; this.voice = null; } });
    put("speechSynthesis", {
      getVoices: () => sp.voices,
      speak(u) { sp.utter.push({ text: u.text, lang: u.lang, voice: u.voice?.name ?? null }); sp.current = u; },
      cancel() { sp.cancels += 1; sp.current = null; },
      addEventListener() {}, removeEventListener() {},
    });
  }
};
const FULL = { recognition: true, synth: true, voices: VOICES };

async function make(who, { scene = "base", width = 1280, height = 900, theme = "light", clock = at(DAY), speech = null, geo = null, motion = false } = {}) {
  const fx = fixture(scene);
  const ctx = await browser.newContext({ ...size(width, height), timezoneId: "Asia/Kolkata", colorScheme: theme, ...(geo ? { permissions: ["geolocation"], geolocation: geo } : {}) });
  await useLocalFonts(ctx, { motion });
  await ctx.clock.setFixedTime(clock);
  if (speech) await ctx.addInitScript(FAKE, speech);
  ctx.on("request", (r) => requests.push(r.url()));
  await ctx.addInitScript(([th, st]) => {
    if (localStorage.getItem("fx1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
    localStorage.setItem("fx1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("collapsed"));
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
const show = async (t, key) => { const b = await t.$(`[data-step="${key}"]`); if (b) { await b.click(); await sleep(t, 120); } };
const submit = async (t) => { await show(t, "review"); await t.click('main button[type="submit"]'); await sleep(t, 400); };
const jobs = async (t) => ((await store(t, "employment-history"))?.list ?? []);

// ---- Nova's voice: the panel, the fake speech objects ----
const openNova = async (t) => { if (!(await t.locator("#nova-panel").count())) { await t.click("#nova-open"); await sleep(t, 350); } };
const closeNova = async (t) => { if (await t.locator("#nova-panel").count()) { await t.click("#nova-close"); await sleep(t, 250); } };
const sp = (t) => t.evaluate(() => { const s = window.__speech; return { recs: s.recs.map((r) => ({ lang: r.lang, started: r.started, stopped: r.stopped, aborted: r.aborted })), utter: s.utter, cancels: s.cancels }; });
const say = (t, words) => t.evaluate((x) => { const r = window.__speech.recs.at(-1); r.onresult({ results: [Object.assign([{ transcript: x }], { isFinal: true })] }); }, words);
const pause = (t) => t.evaluate(() => { const r = window.__speech.recs.at(-1); r.started = false; r.onend?.(); });   // the engine ends by itself, as it does after a pause
// a client-side page change (no reload): the router follows the history event
const spaGo = (t, to) => t.evaluate((p) => { window.history.pushState({}, "", p); window.dispatchEvent(new PopStateEvent("popstate")); }, to);
const finishSpeaking = (t) => t.evaluate(() => { const s = window.__speech; const u = s.current; s.current = null; u?.onend?.(); });
const inputValue = (t) => t.inputValue("#nova-input");
const youCount = (t) => t.locator('#nova-log [data-from="you"]').count();
const novaCount = (t) => t.locator('#nova-log [data-from="nova"]').count();
const listening = async (t) => (await txt(t, "#nova-listening")) ?? "";
const openSettings = async (t) => { if (!(await t.locator("#nova-voice-settings").count())) { await t.click("#nova-voice-btn"); await sleep(t, 250); } };
const tasks = async (t) => ((await store(t, "tasks")) ?? {});
const taskCount = async (t) => { const b = await tasks(t); return JSON.stringify(b).split('"title"').length - 1; };

// ---------- F. fix 1: the employee form's edits reach Job history ----------
if (ONLY.includes("F")) {
  console.log("\n--- F. Fix 1: the employee form and Job history ---");
  const n = await make("admin");
  await go(n, FORM(ROHAN));
  await show(n.t, "contact"); await n.t.fill("#phone", "+91 98100 55555");
  await submit(n.t);
  check("F1", "a phone-only save on the employee form adds nothing to Job history", (await jobs(n.t)).length === 0 && (await toast(n.t)) === "Employee saved.", j(await jobs(n.t)));
  await go(n, FORM(ROHAN));
  await show(n.t, "employment");
  const oldDesig = await n.t.inputValue("#designation");
  await n.t.selectOption("#designation", { label: "HR Manager" }); await sleep(n.t, 150);
  await submit(n.t);
  let rows = await jobs(n.t);
  check("F2", "changing the designation on the form saves it and adds ONE applied entry dated today (reason, editor)", rows.length === 1 && rows[0].field === "designation" && rows[0].to === "HR Manager" && rows[0].from === oldDesig && rows[0].status === "applied" && rows[0].effective === DAY
    && rows[0].recordedBy === AARAV && rows[0].reason === "Edited on the employee form" && (await store(n.t, "users")).records.find((u) => u.id === ROHAN).designation === "HR Manager", j(rows));
  const kinds = (await audit(n.t)).map((e) => e.kind);
  check("F3", "the form's own audit is what it was (a user edit); the entry adds no job-change event; nothing is pending", !kinds.some((k) => k.startsWith("job-change")) && rows.every((c) => c.status === "applied"), j(kinds));
  await go(n, PROFILE(ROHAN));
  const tl = await n.t.evaluate(() => [...document.querySelectorAll("#job-timeline > li")].map((li) => ({ status: li.dataset.status, text: li.innerText.replace(/\s+/g, " ").trim() })));
  check("F4", "Rohan's Job history on his profile shows it: Designation old to new, Applied, by the Admin, \"Edited on the employee form\"", tl.length === 1 && tl[0].status === "applied" && /Designation: .* → HR Manager/.test(tl[0].text) && /Aarav Mehta/.test(tl[0].text) && /Edited on the employee form/.test(tl[0].text), j(tl));
  await go(n, FORM(ROHAN));
  await show(n.t, "employment");
  await n.t.selectOption("#department", { label: "Sales" }); await n.t.selectOption("#manager", { label: "Sneha Rao" }); await sleep(n.t, 150);
  const dept0 = (await store(n.t, "users")).records.find((u) => u.id === ROHAN);
  await submit(n.t);
  rows = await jobs(n.t);
  const fresh = rows.slice(1);
  const want = [dept0.department !== "SAL" ? "department" : null, dept0.reportingManagerId !== SNEHA ? "reportingManager" : null].filter(Boolean).sort();
  check("F5", "two more fields in one save: one entry each, once (no duplicates)", fresh.length === want.length && j(fresh.map((c) => c.field).sort()) === j(want) && rows.length === new Set(rows.map((c) => c.id)).size, j(rows.map((c) => [c.id, c.field])));
  await n.ctx.close();
}

// ---------- M. fix 2: one home radius ----------
if (ONLY.includes("M")) {
  console.log("\n--- M. Fix 2: the home radius is HR's one number ---");
  let n = await make("emp", { scene: "homes" });
  await go(n, LOCS);
  const hint = await txt(n.t, "#set-permanent-form .ds-hint");
  check("M1", "Permanent home (not set): the sentence says 100 m, HR's default Home radius (it said 150 before)", /Where you live\. Check-ins count within 100 m of it\./.test(hint ?? ""), hint);
  await n.ctx.close();
  n = await make("emp", { scene: "homes120" });
  await go(n, LOCS);
  const hint2 = await txt(n.t, "#set-permanent-form .ds-hint");
  check("M2", "HR changed Home radius to 120 m: the card's sentence says 120 m", /within 120 m of it\./.test(hint2 ?? ""), hint2);
  await n.ctx.close();
  n = await make("emp", { scene: "homeset120" });
  await go(n, LOCS);
  const kv = await txt(n.t, "#home-permanent");
  check("M3", "a saved home's Radius row reads 120 m (the same setting)", /Radius 120 m/.test(kv ?? ""), kv);
  const st = await store(n.t, "place-settings");
  check("M4", "HR's setting is what's stored: radius.home 120; the card wrote nothing", st?.radius?.home === 120);
  await n.ctx.close();
  n = await make("hr", { scene: "homes120" });
  await go(n, "requests/approvals-inbox.html");
  check("M5", "HR's Check-in settings and the card agree: Home radius 120 on the settings card", (await store(n.t, "place-settings")).radius.home === 120);
  await n.ctx.close();
}

// ---------- L. fix 3: the laptop hint ----------
if (ONLY.includes("L")) {
  console.log("\n--- L. Fix 3: the laptop hint under a rough reading ---");
  const HINT = "On a laptop the reading is often rough. Open Google Maps, right-click your place, copy the two numbers and paste them here.";
  let n = await make("emp", { scene: "homes", geo: { latitude: 28.4595, longitude: 77.0266, accuracy: 300 } });
  await go(n, LOCS);
  await n.t.click("#set-permanent-locate"); await sleep(n.t, 500);
  const warn = await txt(n.t, "#set-permanent-form [role=status]");
  const h = await txt(n.t, "#set-permanent-laptop-hint");
  check("L1", "a reading worse than 100 m: the warning, and under it the one-line laptop hint (plain text, no link)", /only to within 300 m/.test(warn ?? "") && h === HINT && (await n.t.locator("#set-permanent-laptop-hint a").count()) === 0, j([warn, h]));
  check("L2", "the hint sits after the warning in the page", await n.t.evaluate(() => { const a = document.querySelector("#set-permanent-form [role=status]"), b = document.querySelector("#set-permanent-laptop-hint"); return Boolean(a && b && (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)); }));
  check("L3", "the position was still filled in (nothing else about the capture changed)", (await n.t.inputValue("#set-permanent-lat")) === "28.4595" && (await n.t.inputValue("#set-permanent-lng")) === "77.0266");
  await n.ctx.setGeolocation({ latitude: 28.4595, longitude: 77.0266, accuracy: 20 });
  await n.t.click("#set-permanent-locate"); await sleep(n.t, 500);
  check("L4", "a good reading (20 m): \"Location read\" and no hint", /Location read \(to within 20 m\)/.test((await txt(n.t, "#set-permanent-form [role=status]")) ?? "") && (await n.t.locator("#set-permanent-laptop-hint").count()) === 0);
  await n.ctx.close();
}

// ---------- I. fix 4: the inbox's stats ----------
if (ONLY.includes("I")) {
  console.log("\n--- I. Fix 4: decided trips and advances in \"this week\" ---");
  const read = async (n) => { await go(n, INBOX); const st = await n.t.evaluate(() => [...document.querySelectorAll(".stat")].map((e) => `${e.querySelector(".stat__label").textContent.trim()} ${(e.querySelector(".cu__final") ?? e.querySelector(".stat__value")).textContent.trim()}`)); const get = (label) => (st.find((s) => s.startsWith(label)) ?? "").replace(label, "").trim(); const num = (v) => (v === "—" ? 0 : Number(v)); return { st, a: num(get("Approved this week")), r: num(get("Denied this week" /* RT2: was Rejected this week */)), avg: get("Average response") }; };
  const n0 = await make("mgr", { scene: "base" });
  const n = await make("mgr", { scene: "trips" });
  const s0 = await read(n0), s1 = await read(n);
  check("I1", "Sneha decided one trip (approved) and one advance (rejected) more than in the base scene: Approved this week +1, Rejected this week +1", s1.a === s0.a + 1 && s1.r === s0.r + 1, j([s0.st, s1.st]));
  check("I2", "Average response is worked out (days), not a dash", /day/.test(s1.avg), j(s1.st));
  const m2 = await make("emp", { scene: "trips" });
  const s2 = await read(m2);
  check("I3", "Arjun decided nothing: his stats stay a dash (nothing is counted for the person who asked)", s2.a === 0 && s2.r === 0, j(s2.st));
  await n0.ctx.close();
  await n.ctx.close(); await m2.ctx.close();
}

// ---------- V. Nova's voice ----------
if (ONLY.includes("V")) {
  console.log("\n--- V. Nova's voice ---");
  let n = await make("emp", { speech: FULL });
  await go(n, "dashboard/employee.html");
  await openNova(n.t);
  const first = await n.t.evaluate(() => ({ mic: Boolean(document.querySelector("#nova-mic")), listen: document.querySelectorAll("#nova-log [data-listen]").length, gear: Boolean(document.querySelector("#nova-voice-btn")), settings: Boolean(document.querySelector("#nova-voice-settings")), live: document.querySelector("#nova-listening")?.getAttribute("aria-live"), micName: document.querySelector("#nova-mic")?.getAttribute("aria-label") }));
  check("V1", "voice on by default in a browser with speech: the mic, Listen on the greeting, the settings gear; the settings closed; the Listening region is a polite live region", first.mic && first.listen === 1 && first.gear && !first.settings && first.live === "polite" && first.micName === "Speak to Nova", j(first));
  // push to talk
  await n.t.click("#nova-mic"); await sleep(n.t, 250);
  let s = await sp(n.t);
  const lst = await listening(n.t);
  check("V2", "pressing the mic starts one recognition in English (India); \"Listening\" is shown and the button says it is pressed", s.recs.length === 1 && s.recs[0].started && s.recs[0].lang === "en-IN" && /Listening/.test(lst) && (await n.t.getAttribute("#nova-mic", "aria-pressed")) === "true" && (await n.t.getAttribute("#nova-mic", "aria-label")) === "Stop listening", j([s, lst]));
  const anim = await n.t.evaluate(() => getComputedStyle(document.querySelector(".nova-listening__bars i")).animationName);
  const m3 = await make("emp", { speech: FULL, motion: true });
  await go(m3, "dashboard/employee.html"); await openNova(m3.t); await m3.t.click("#nova-mic"); await sleep(m3.t, 250);
  const anim3 = await m3.t.evaluate(() => [getComputedStyle(document.querySelector(".nova-listening__bars i")).animationName, getComputedStyle(document.querySelector("#nova-mic")).animationName]);
  await m3.ctx.close();
  check("V3", "the Listening state is animated (moving bars, a ring on the mic) with motion on, still with motion off or reduced, and it is a status the page announces", anim3[0] === "nova-bars" && anim3[1] === "nova-ring" && anim === "none" && (await n.t.getAttribute("#nova-listening", "role")) === "status", j([anim, anim3]));
  await say(n.t, "how many leave days do I have"); await sleep(n.t, 200);
  check("V4", "the words fill the text box and are NOT sent: no message from the person, no answer", (await inputValue(n.t)) === "how many leave days do I have" && (await youCount(n.t)) === 0 && (await novaCount(n.t)) === 1);
  await pause(n.t); await sleep(n.t, 300);
  check("V5", "the engine ending by itself (a pause) with \"Send when I stop speaking\" off (the default): still not sent, listening is off", (await youCount(n.t)) === 0 && (await inputValue(n.t)) === "how many leave days do I have" && (await listening(n.t)) === "");
  // a second tap
  await n.t.click("#nova-mic"); await sleep(n.t, 200);
  await n.t.click("#nova-mic"); await sleep(n.t, 300);
  s = await sp(n.t);
  check("V6", "a second tap stops it (the engine is asked to stop); the words stay in the box; nothing sent", s.recs.at(-1).stopped && (await listening(n.t)) === "" && (await youCount(n.t)) === 0 && (await inputValue(n.t)) === "how many leave days do I have", j(s.recs.at(-1)));
  // Esc
  await n.t.click("#nova-mic"); await sleep(n.t, 200);
  const before = (await sp(n.t)).recs.length;
  await n.t.keyboard.press("Escape"); await sleep(n.t, 300);
  s = await sp(n.t);
  check("V7", "Esc stops the mic (aborted) and the Listening state goes; the panel stays open for that Esc", s.recs.at(-1).aborted && (await listening(n.t)) === "" && (await n.t.locator("#nova-panel").count()) === 1 && before === s.recs.length, j(s));
  await n.t.keyboard.press("Escape"); await sleep(n.t, 300);
  check("V8", "a second Esc closes the panel", (await n.t.locator("#nova-panel").count()) === 0);
  await openNova(n.t);
  await n.t.click("#nova-mic"); await sleep(n.t, 200);
  await n.t.evaluate(() => window.dispatchEvent(new Event("blur"))); await sleep(n.t, 300);
  s = await sp(n.t);
  check("V9", "the tab losing focus stops it (aborted, nothing sent)", s.recs.at(-1).aborted && (await listening(n.t)) === "" && (await youCount(n.t)) === 0, j(s.recs.at(-1)));
  await n.t.click("#nova-mic"); await sleep(n.t, 200);
  await n.t.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); }); await sleep(n.t, 300);
  s = await sp(n.t);
  check("V10", "the tab being hidden stops it too", s.recs.at(-1).aborted && (await listening(n.t)) === "");
  await n.t.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); });
  await n.t.click("#nova-mic"); await sleep(n.t, 200);
  await spaGo(n.t, "/pages/leave/my-leave.html"); await sleep(n.t, 700);
  s = await sp(n.t);
  check("V11", "leaving the page (another page opens) stops it", new URL(n.t.url()).pathname.endsWith("leave/my-leave.html") && s.recs.at(-1).aborted, j([n.t.url(), s.recs.at(-1)]));
  await n.ctx.close();

  // the person's own settings
  n = await make("emp", { speech: FULL });
  await go(n, "dashboard/employee.html"); await openNova(n.t); await openSettings(n.t);
  const set0 = await n.t.evaluate(() => ({ read: document.querySelector("#nova-read-aloud").checked, send: document.querySelector("#nova-send-on-stop").checked, lang: document.querySelector("#nova-voice-lang").value, langs: [...document.querySelectorAll("#nova-voice-lang option")].map((o) => o.textContent) }));
  check("V12", "settings: Read replies aloud OFF, Send when I stop speaking OFF, Voice language English (India), with Hindi and UK / US English offered", !set0.read && !set0.send && set0.lang === "en-IN" && j(set0.langs) === j(["English (India)", "Hindi", "English (UK)", "English (US)"]), j(set0));
  check("V13", "nothing is stored until the person changes something", (await raw(n.t, `officeos:nova-voice:${ARJUN}`)) === null);
  await n.t.check("#nova-send-on-stop"); await sleep(n.t, 150);
  check("V14", "turning a setting on stores it for this person only (officeos:nova-voice:<id>)", j(JSON.parse(await raw(n.t, `officeos:nova-voice:${ARJUN}`))) === j({ lang: "en-IN", readAloud: false, sendOnStop: true }) && (await raw(n.t, `officeos:nova-voice:${ROHAN}`)) === null);
  // send when I stop speaking: on
  await n.t.click("#nova-voice-btn"); await sleep(n.t, 150);
  await n.t.click("#nova-mic"); await sleep(n.t, 200);
  await say(n.t, "what is my leave balance"); await pause(n.t); await sleep(n.t, 1200);
  check("V15", "with Send when I stop speaking ON, the words are sent after the pause and Nova answers (the box is empty again)", (await youCount(n.t)) === 1 && (await novaCount(n.t)) === 2 && (await inputValue(n.t)) === "", j([await youCount(n.t), await novaCount(n.t)]));
  // a change needs Confirm, even by voice
  const t0 = await taskCount(n.t);
  await n.t.click("#nova-mic"); await sleep(n.t, 200);
  await say(n.t, "remind me to call the bank"); await pause(n.t); await sleep(n.t, 1200);
  const asked = await n.t.locator("#nova-confirm").count();
  check("V16", "voice alone changes nothing: \"remind me to call the bank\" shows the Confirm card and no task is stored", asked === 1 && (await taskCount(n.t)) === t0, j([asked, t0, await taskCount(n.t)]));
  await n.t.click("#nova-confirm"); await sleep(n.t, 600);
  check("V17", "only the Confirm click adds it", (await taskCount(n.t)) === t0 + 1, j([t0, await taskCount(n.t)]));
  // tap-stop sends when the setting is on; Esc never does
  await n.t.click("#nova-mic"); await sleep(n.t, 200);
  await say(n.t, "show my tasks"); await n.t.keyboard.press("Escape"); await sleep(n.t, 700);
  check("V18", "Esc while listening never sends, even with the setting on (the words stay in the box)", (await inputValue(n.t)) === "show my tasks" && (await youCount(n.t)) === 2, j([await inputValue(n.t), await youCount(n.t)]));
  await n.ctx.close();

  // Nova talks: Listen, one at a time, read aloud off by default
  n = await make("emp", { speech: FULL });
  await go(n, "dashboard/employee.html"); await openNova(n.t);
  await n.t.fill("#nova-input", "what is my leave balance"); await n.t.press("#nova-input", "Enter"); await sleep(n.t, 900);
  s = await sp(n.t);
  check("V19", "Read replies aloud is OFF by default: a reply is not spoken on its own", s.utter.length === 0 && (await novaCount(n.t)) === 2, j(s));
  const listens = n.t.locator("#nova-log [data-listen]");
  check("V20", "every Nova reply has a Listen button (the greeting and the answer)", (await listens.count()) === 2);
  await listens.nth(1).click(); await sleep(n.t, 400);
  s = await sp(n.t);
  const lbl = await listens.nth(1).innerText();
  check("V21", "Listen speaks that reply once, with the English (India) voice and language", s.utter.length === 1 && s.utter[0].lang === "en-IN" && s.utter[0].voice === "Test English India" && /leave/i.test(s.utter[0].text) && /Stop/.test(lbl), j([s.utter, lbl]));
  await listens.nth(0).click(); await sleep(n.t, 400);
  s = await sp(n.t);
  check("V22", "Listen on another reply cancels the first: one utterance at a time (the first button says Listen again, the second Stop)", s.utter.length === 2 && s.cancels >= 2 && /Listen/.test(await listens.nth(1).innerText()) && /Stop/.test(await listens.nth(0).innerText()), j([s.utter.length, s.cancels]));
  await listens.nth(0).click(); await sleep(n.t, 300);
  s = await sp(n.t);
  check("V23", "Stop cancels what is being read, and the button goes back to Listen", /Listen/.test(await listens.nth(0).innerText()) && s.utter.length === 2, j(s));
  // read aloud on: a new reply is spoken; a newer one stops the older
  await openSettings(n.t); await n.t.check("#nova-read-aloud"); await n.t.click("#nova-voice-btn"); await sleep(n.t, 150);
  const c0 = (await sp(n.t)).cancels, u0 = (await sp(n.t)).utter.length;
  await n.t.fill("#nova-input", "what is my leave balance"); await n.t.press("#nova-input", "Enter"); await sleep(n.t, 900);
  s = await sp(n.t);
  check("V24", "Read replies aloud ON: the next reply is spoken by itself, once; a new reply first stops whatever was being read", s.utter.length === u0 + 1 && s.cancels > c0, j([s.utter.length, u0, s.cancels, c0]));
  await spaGo(n.t, "/pages/leave/my-leave.html"); await sleep(n.t, 600);
  const c1 = (await sp(n.t)).cancels;
  check("V25", "leaving the page stops what is being read", c1 > s.cancels, j([s.cancels, c1]));
  await n.ctx.close();

  // the language
  n = await make("emp", { speech: { ...FULL, voices: VOICES } });
  await go(n, "dashboard/employee.html"); await openNova(n.t); await openSettings(n.t);
  await n.t.selectOption("#nova-voice-lang", "hi-IN"); await sleep(n.t, 300);
  await n.t.click("#nova-voice-btn"); await sleep(n.t, 150);
  await n.t.locator("#nova-log [data-listen]").first().click(); await sleep(n.t, 400);
  s = await sp(n.t);
  check("V26", "Hindi chosen: Listen speaks with lang hi-IN and the Hindi voice", s.utter.length === 1 && s.utter[0].lang === "hi-IN" && s.utter[0].voice === "Test Hindi", j(s.utter));
  await n.t.click("#nova-mic"); await sleep(n.t, 200);
  s = await sp(n.t);
  check("V27", "the microphone listens in Hindi too (recognition lang hi-IN)", s.recs.at(-1).lang === "hi-IN", j(s.recs));
  await n.t.keyboard.press("Escape");
  check("V28", "the choice is kept for this person", JSON.parse(await raw(n.t, `officeos:nova-voice:${ARJUN}`)).lang === "hi-IN");
  await n.ctx.close();
  n = await make("emp", { speech: { ...FULL, voices: [VOICES[0]] } });
  await go(n, "dashboard/employee.html"); await openNova(n.t); await openSettings(n.t);
  await n.t.selectOption("#nova-voice-lang", "hi-IN"); await sleep(n.t, 500);
  const langNote = await txt(n.t, "#nova-voice-no-voice");
  await n.t.click("#nova-voice-btn"); await sleep(n.t, 150);
  await n.t.locator("#nova-log [data-listen]").first().click(); await sleep(n.t, 900);
  s = await sp(n.t);
  const msg = await txt(n.t, "#nova-voice-msg");
  check("V29", "no Hindi voice on the device: one line says so, in the settings and under the box; nothing is spoken (text only)", /^This device has no Hindi voice/.test(langNote ?? "") && /^This device has no Hindi voice/.test(msg ?? "") && s.utter.length === 0, j([langNote, msg, s.utter]));
  await n.ctx.close();

  // browsers without speech
  n = await make("emp", { speech: { recognition: false, synth: true, voices: VOICES } });
  await go(n, "dashboard/employee.html"); await openNova(n.t); await openSettings(n.t);
  const noRec = await n.t.evaluate(() => ({ mic: Boolean(document.querySelector("#nova-mic")), listen: document.querySelectorAll("#nova-log [data-listen]").length, note: document.querySelector("#nova-voice-no-mic")?.innerText, send: Boolean(document.querySelector("#nova-send-on-stop")) }));
  check("V30", "no SpeechRecognition: the mic is hidden, a one-line note in the settings says so and that Listen still works; Listen is there", !noRec.mic && noRec.listen === 1 && /can't turn speech into text/.test(noRec.note ?? "") && /Listen still works/.test(noRec.note ?? "") && !noRec.send, j(noRec));
  await n.ctx.close();
  n = await make("emp", { speech: { recognition: true, webkit: true, synth: false, voices: [] } });
  await go(n, "dashboard/employee.html"); await openNova(n.t); await openSettings(n.t);
  const noSyn = await n.t.evaluate(() => ({ mic: Boolean(document.querySelector("#nova-mic")), listen: document.querySelectorAll("#nova-log [data-listen]").length, note: document.querySelector("#nova-voice-no-speak")?.innerText, read: Boolean(document.querySelector("#nova-read-aloud")) }));
  check("V31", "no speechSynthesis (and the webkit-prefixed recognition): the mic works, Listen and Read aloud are hidden with a note", noSyn.mic && noSyn.listen === 0 && !noSyn.read && /can't read replies aloud/.test(noSyn.note ?? ""), j(noSyn));
  await n.ctx.close();
  n = await make("emp", { speech: { recognition: false, synth: false, voices: [] } });
  await go(n, "dashboard/employee.html"); await openNova(n.t);
  await n.t.fill("#nova-input", "what is my leave balance"); await n.t.press("#nova-input", "Enter"); await sleep(n.t, 900);
  const none = await n.t.evaluate(() => ({ mic: Boolean(document.querySelector("#nova-mic")), listen: document.querySelectorAll("#nova-log [data-listen]").length, notice: Boolean(document.querySelector("#nova-voice-notice")) }));
  check("V32", "neither: no mic, no Listen, no notice; Nova answers as before", !none.mic && none.listen === 0 && !none.notice && (await novaCount(n.t)) === 2, j(none));
  await n.ctx.close();

  // the Admin's switch
  n = await make("admin", { speech: FULL });
  await go(n, SETTINGS);
  const sw = await n.t.evaluate(() => { const i = document.querySelector("#nova-voice-switch"); return i ? [i.checked, i.disabled, /^Nova/.test(document.querySelector("#nova-settings").innerText.trim())] : null; });
  check("V33", "Settings has a Nova card with \"Voice for Nova\", on by default, the Admin may change it", j(sw) === j([true, false, true]), j(sw));
  await n.t.uncheck("#nova-voice-switch"); await sleep(n.t, 400);
  const ev = (await audit(n.t)).filter((e) => e.kind === "nova-voice-changed");
  check("V34", "turning it off is stored and is the ONE audit event (kind nova-voice-changed, by the Admin)", (await store(n.t, "nova-settings")).voice === false && ev.length === 1 && ev[0].actorId === AARAV && /off/.test(ev[0].detail) && /off/i.test((await toast(n.t)) ?? ""), j(ev));
  await openNova(n.t);
  const off = await n.t.evaluate(() => ({ mic: Boolean(document.querySelector("#nova-mic")), listen: document.querySelectorAll("#nova-log [data-listen]").length, gear: Boolean(document.querySelector("#nova-voice-btn")), notice: Boolean(document.querySelector("#nova-voice-notice")) }));
  check("V35", "with the switch off the Admin's own Nova has no mic, no Listen, no gear and no notice", !off.mic && off.listen === 0 && !off.gear && !off.notice, j(off));
  await closeNova(n.t);
  await go(n, "dashboard/employee.html", "emp");
  await openNova(n.t);
  const offEmp = await n.t.evaluate(() => ({ mic: Boolean(document.querySelector("#nova-mic")), listen: document.querySelectorAll("#nova-log [data-listen]").length, gear: Boolean(document.querySelector("#nova-voice-btn")) }));
  check("V36", "...and for everyone else (Arjun): hidden", !offEmp.mic && offEmp.listen === 0 && !offEmp.gear, j(offEmp));
  await go(n, SETTINGS, "admin");
  await n.t.check("#nova-voice-switch"); await sleep(n.t, 400);
  await go(n, "dashboard/employee.html", "emp"); await openNova(n.t);
  check("V37", "turned on again: the mic is back; two audit events in all", (await n.t.locator("#nova-mic").count()) === 1 && (await audit(n.t)).filter((e) => e.kind === "nova-voice-changed").length === 2);
  await go(n, SETTINGS, "emp");
  const hrSw = await n.t.evaluate(() => Boolean(document.querySelector("#nova-voice-switch")));
  check("V38", "an employee can't open Settings, so can't reach the switch", !hrSw);
  await n.ctx.close();

  // the first-use notice
  n = await make("emp", { speech: FULL });
  await go(n, "dashboard/employee.html"); await openNova(n.t);
  const note1 = await txt(n.t, "#nova-voice-notice");
  check("V39", "first use: the honest notice is shown, once, in the words of the brief, with Got it", note1 === "Your browser may send your voice to its own speech service to turn it into text. The app does not record or store audio. Got it", note1);
  await closeNova(n.t); await openNova(n.t);
  check("V40", "closed and opened again: not shown again (remembered for this person)", (await n.t.locator("#nova-voice-notice").count()) === 0 && (await raw(n.t, `officeos:nova-voice-notice:${ARJUN}`)) === "1");
  await go(n, "dashboard/employee.html"); await openNova(n.t);
  check("V41", "after a reload: still not shown", (await n.t.locator("#nova-voice-notice").count()) === 0);
  await go(n, "dashboard/employee.html", "rohan"); await openNova(n.t);
  check("V42", "another person sees it once for themselves", (await n.t.locator("#nova-voice-notice").count()) === 1);
  await n.t.click("#nova-voice-notice-ok"); await sleep(n.t, 200);
  check("V43", "Got it dismisses it and remembers (Rohan)", (await n.t.locator("#nova-voice-notice").count()) === 0 && (await raw(n.t, `officeos:nova-voice-notice:${ROHAN}`)) === "1");
  await n.ctx.close();

  // a blocked microphone
  n = await make("emp", { speech: { ...FULL, denied: true } });
  await go(n, "dashboard/employee.html"); await openNova(n.t);
  const errsBefore = errs.length;
  await n.t.click("#nova-mic"); await sleep(n.t, 500);
  const blocked = await txt(n.t, "#nova-voice-msg");
  check("V44", "a blocked microphone: a plain line under the box, listening off, the panel works, no error", blocked === "The microphone is blocked for this site. Click the padlock in the address bar, open Site settings, set Microphone to Allow, then try again."   /* RT4a */ && (await listening(n.t)) === "" && (await n.t.locator("#nova-input").isEnabled()) && errs.length === errsBefore, j([blocked, errs.slice(errsBefore)]));
  await n.t.fill("#nova-input", "what is my leave balance"); await n.t.press("#nova-input", "Enter"); await sleep(n.t, 900);
  check("V45", "typing to Nova still works after that", (await novaCount(n.t)) === 2);
  await n.ctx.close();

  // nothing about voice goes anywhere
  n = await make("emp", { speech: FULL });
  requests.length = 0;
  await go(n, "dashboard/employee.html"); await openNova(n.t);
  await n.t.click("#nova-mic"); await sleep(n.t, 150); await say(n.t, "what is my leave balance"); await pause(n.t);
  await n.t.locator("#nova-log [data-listen]").first().click(); await sleep(n.t, 300);
  const foreign = requests.filter((u) => !u.startsWith(N) && !u.startsWith("data:") && !u.startsWith("blob:") && !/^https:\/\/fonts\.(googleapis|gstatic)\.com\//.test(u));   // the page fonts are not voice
  check("V46", "using the mic and Listen makes no request outside the app", foreign.length === 0, j(foreign));
  check("V47", "no audit event mentions voice (only the Admin's switch ever does): none here", !(await audit(n.t)).some((e) => /voice|speech|micro|listen/i.test(`${e.kind} ${e.detail}`)));
  await n.ctx.close();
}

// ---------- N. the phone ----------
if (ONLY.includes("N")) {
  console.log("\n--- N. The phone ---");
  const n = await make("emp", { speech: FULL, width: 412 });
  await go(n, "dashboard/employee.html"); await openNova(n.t);
  const ph = await n.t.evaluate(() => { const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [Math.round(b.left), Math.round(b.right), Math.round(b.width), Math.round(b.height)]; }; return { mic: r("#nova-mic"), send: r("#nova-send"), input: r("#nova-input"), gear: r("#nova-voice-btn"), close: r("#nova-close"), w: window.innerWidth }; });
  check("N1", "412 px: the mic, the box and Send share the row inside the screen; the mic is a 44 px target; the gear and Close fit", ph.mic && ph.mic[2] >= 44 && ph.mic[3] >= 44 && ph.mic[1] <= ph.w && ph.send[1] <= ph.w && ph.input[2] > 120 && ph.gear[1] <= ph.w && ph.close[1] <= ph.w, j(ph));
  await n.t.click("#nova-mic"); await sleep(n.t, 250);
  check("N2", "Listening shows on the phone and nothing scrolls sideways", /Listening/.test(await listening(n.t)) && !(await sideways(n.t)));
  await n.ctx.close();
}

// ---------- X. the review set ----------
if (ONLY.includes("X")) {
  console.log("\n--- X. The review set ---");
  const shots = [];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const tag = `${width}-${theme}`;
    let n = await make("emp", { speech: FULL, width, theme });
    await go(n, "dashboard/employee.html"); await openNova(n.t);
    await SHOT(n.t, `x-nova-notice-${tag}`); shots.push(!(await sideways(n.t)));
    await n.t.click("#nova-voice-notice-ok"); await sleep(n.t, 150);
    await n.t.click("#nova-mic"); await sleep(n.t, 250); await say(n.t, "how many leave days do I have");
    await SHOT(n.t, `x-nova-listening-${tag}`); shots.push(!(await sideways(n.t)));
    await n.t.keyboard.press("Escape"); await sleep(n.t, 150);
    await openSettings(n.t); await n.t.selectOption("#nova-voice-lang", "hi-IN"); await sleep(n.t, 250);
    await SHOT(n.t, `x-nova-settings-${tag}`); shots.push(!(await sideways(n.t)));
    await n.ctx.close();
    n = await make("emp", { speech: { ...FULL, voices: [VOICES[0]] }, width, theme });
    await go(n, "dashboard/employee.html"); await openNova(n.t);
    await n.t.fill("#nova-input", "what is my leave balance"); await n.t.press("#nova-input", "Enter"); await sleep(n.t, 900);
    await n.t.locator("#nova-log [data-listen]").nth(1).click(); await sleep(n.t, 300);
    await SHOT(n.t, `x-nova-listen-${tag}`); shots.push(!(await sideways(n.t)));
    await finishSpeaking(n.t); await sleep(n.t, 150);
    await openSettings(n.t); await n.t.selectOption("#nova-voice-lang", "hi-IN"); await n.t.click("#nova-voice-btn"); await sleep(n.t, 200);
    await n.t.locator("#nova-log [data-listen]").nth(1).click(); await sleep(n.t, 700);
    await SHOT(n.t, `x-nova-novoice-${tag}`); shots.push(!(await sideways(n.t)));
    await n.ctx.close();
    n = await make("emp", { scene: "homes", width, theme, geo: { latitude: 28.4595, longitude: 77.0266, accuracy: 300 } });
    await go(n, LOCS); await n.t.click("#set-permanent-locate"); await sleep(n.t, 500);
    await SHOT(n.t, `x-locations-hint-${tag}`); shots.push(!(await sideways(n.t)));
    await n.ctx.close();
    n = await make("admin", { speech: FULL, width, theme });
    await go(n, SETTINGS); await n.t.locator("#nova-settings").scrollIntoViewIfNeeded(); await SHOT(n.t, `x-settings-nova-${tag}`); shots.push(!(await sideways(n.t)));
    await n.ctx.close();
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
console.log(`\nfx1: passed ${passed}, failed ${failed}`);
console.log(`${passed} passed, ${failed} failed`);