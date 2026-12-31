// RT4a's harness (bundled Chromium, headless): the fixes of round RT4a, read by meaning (words, attributes, stored records, computed styles),
// never by pixels. usage: node rt4a.mjs <app dist> <repo root> <shots dir>   [ONLY=PDLWTNVBSE]
//   P  print: the September and November 2026 payslips each on ONE A4 page; the policy chip, Nova and the Documents line never printed
//   D  policy acknowledgements in one place: the Documents line opens the Policy Library's pending / acknowledged view; distinct report titles
//   L  location check-in, in the repo's data layer: offices start in "review" on fresh data; "block" refuses a check-in with no usable or an
//      outside reading; RD2-D: no reading or outside is refused in every mode, check-out included; stored settings are read as they are and never rewritten
//   W  "Check where I am" on the check-in card: inside / outside / off before any check-in; a fresh reading is reused; block's refusal links
//      to the regularisation request; the settings page says what each mode does
//   T  Do next on every dashboard: two columns of equal tiles (48 px and more), a thin accent, 6 at most, nothing Needs you already offers
//   N  Nova: on a phone it floats bottom-right over a screen-only band; NovaMark everywhere (button, panel, sign-in, About, favicon), its
//      states, reduced motion, its N at 4.5:1 on the accent
//   V  voice never fails silently: no speech support, blocked, no microphone, nothing heard, no network, never started; Test microphone
//   B  the phone top bar without Nova: menu, mark, title, theme, search, bell, avatar inside the bar, apart, at 412 and 360
//   S  the changed screens at 1280 and 412, light and dark: no sideways scroll; shots
//   E  no page or console error
// The data is made by the repo's own data layer in a child process (node rt4a.mjs --fixture <repo root> <file>). Today is Wednesday
// 23 December 2026, 10:00 IST.
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-23";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ARJUN = "EMP-1105", ANANYA = "EMP-1017";
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at(VIEW, 10);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const S = await imp("data/store.js"), PS = await imp("data/place-settings.js"), CI = await imp("data/check-in.js"), SP = await imp("data/saved-places.js"), OF = await imp("data/offices-store.js");
  const R = await imp("data/reports.js");
  S.getAllUsers();
  const base = new Map(mem);
  const reset = () => { mem.clear(); for (const [k, v] of base) mem.set(k, v); NOW = at(VIEW, 10); };
  const head = OF.headOffice();
  const IN = { lat: head.lat + 0.0002, lng: head.lng, accuracyM: 20 }, OUT = { lat: head.lat + 0.01, lng: head.lng, accuracyM: 20 };
  const HEAD = { kind: "place", place: "head" };
  const pick = (r) => ({ ok: r.ok, code: r.code ?? null, error: r.error ?? null, flags: r.flags ?? r.record?.flagReasons ?? null, outsideByM: r.outsideByM ?? null });
  const L = { head: { lat: head.lat, lng: head.lng, radiusM: head.radiusM } };
  L.fresh = { mode: PS.placeSettings().mode, stored: mem.has("officeos:place-settings"), defaults: PS.DEFAULT_SETTINGS.mode, what: PS.MODE_WHAT, refusal: SP.NO_LOCATION_REFUSAL };
  // review (fresh data): no reading checks in, flagged
  L.reviewNone = pick(CI.checkInFrom(AARAV, HEAD, null));
  // record: nothing flagged
  reset(); PS.savePlaceSettings(PRIYA, { mode: { office: "record" } });
  L.recordNone = pick(CI.checkInFrom(AARAV, HEAD, null));
  // block
  reset(); const saved = PS.savePlaceSettings(PRIYA, { mode: { office: "block" } });
  L.blockSaved = saved.ok;
  const blockStore = Object.fromEntries(mem);
  L.blockNone = pick(CI.checkInFrom(AARAV, HEAD, null));
  L.blockBad = pick(CI.checkInFrom(AARAV, HEAD, { lat: "here", lng: 77 }));
  L.blockFar = pick(CI.checkInFrom(AARAV, HEAD, { lat: 95, lng: 200, accuracyM: 10 }));
  L.blockOut = pick(CI.checkInFrom(AARAV, HEAD, OUT));
  L.blockIn = pick(CI.checkInFrom(AARAV, HEAD, IN));
  NOW += 3 * 60000;
  L.outNone = pick(CI.checkOutNow(AARAV, null));
  reset(); PS.savePlaceSettings(PRIYA, { mode: { office: "block" } }); CI.checkInFrom(AARAV, HEAD, IN); NOW += 3 * 60000;
  L.outOutside = pick(CI.checkOutNow(AARAV, OUT));
  // a home in block mode: no reading is refused too (the first capture's path)
  // stored settings: an install that saved the old default keeps it, byte for byte, through reads and a check-in
  reset();
  const OLD = JSON.stringify({ version: 1, maxSessions: 8, radius: { office: null, home: 100, temporary: 100 }, mode: { office: "record", home: "review", temporary: "review" }, manageDepartment: null, extras: {} });
  mem.set("officeos:place-settings", OLD);
  const readMode = PS.placeSettings().mode.office;
  const r = pick(CI.checkInFrom(AARAV, HEAD, IN));   // RD2-D (setup): was null, refused in every mode now
  L.stored = { readMode, checkIn: r, same: mem.get("officeos:place-settings") === OLD };
  // Check where I am (no punch, nothing stored)
  reset();
  const before = JSON.stringify(Object.fromEntries(mem));
  L.where = { in: CI.placeCheck(AARAV, HEAD, IN), out: CI.placeCheck(AARAV, HEAD, OUT), off: CI.placeCheck(AARAV, HEAD, null), client: CI.placeCheck(AARAV, { kind: "client", label: "Client visit" }, IN) };
  L.whereWrites = JSON.stringify(Object.fromEntries(mem)) !== before;
  // the two reports: distinct titles, the ids kept
  const defs = R.reportDefinitions();
  L.reports = ["policy-acknowledgements", "policy-ack-status"].map((id) => defs.find((d) => d.id === id)?.title ?? null);
  reset();
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries(base), blockStore, L, IN, OUT }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "PDLWTNVBSE";
const PORT = process.env.PORT ?? "9978";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-rt4a.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const L = FX.L;
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], mgr: ["Sneha Rao", SNEHA], emp: ["Arjun Kapoor", ARJUN], ananya: ["Ananya Iyer", ANANYA] };
const LANDING = { admin: "dashboard/admin.html", hr: "dashboard/hr.html", fin: "dashboard/finance.html", mgr: "dashboard/employee.html", emp: "dashboard/employee.html" };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w <= 560 ? { viewport: { width: w, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 700)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name, fullPage = true) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage }); } catch {} };
const sideways = (t) => t.evaluate(() => document.scrollingElement.scrollWidth > document.documentElement.clientWidth + 1);
const txt = (t, sel) => t.evaluate((s) => document.querySelector(s)?.textContent.replace(/\s+/g, " ").trim() ?? null, sel);
const pdfPages = async (t) => { await t.emulateMedia({ media: "print" }); const pdf = (await t.pdf({ format: "A4", printBackground: true })).toString("latin1"); await t.emulateMedia({ media: "screen" }); return (pdf.match(/\/Type\s*\/Page[^s]/g) ?? []).length; };

async function make(who, { width = 1280, theme = "light", st = FX.store, clock = `${VIEW}T10:00:00+05:30`, geo = undefined, speech = null, media = null, motion = false, reduced = false, prefs = null } = {}) {
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme, ...(reduced ? { reducedMotion: "reduce" } : {}), ...(geo ? { permissions: ["geolocation"], geolocation: geo } : {}) });
  await useLocalFonts(ctx, { motion });
  await ctx.clock.setFixedTime(new Date(clock));
  if (speech) await ctx.addInitScript(FAKE, speech);
  if (media) await ctx.addInitScript(MEDIA, media);
  await ctx.addInitScript(([th, s, p]) => {
    if (localStorage.getItem("rt4a:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    localStorage.setItem("rt4a:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
    if (p) localStorage.setItem("officeos:prefs:carried", "1");
  }, [theme, st, prefs]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who, theme, width };
  await go(n, "auth/login.html");
  if (who) await as(n, who, prefs);
  return n;
}
async function as(n, who, prefs = null) {
  const [label, id] = WHO[who];
  await n.t.evaluate(([l, id, th, p]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th, ...(p ?? {}) })); }, [label, id, n.theme, prefs]);
  n.who = who;
}
async function go(n, page) {
  await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 500);
}

// fake speech (as fx1.mjs): cfg { recognition, behave: "blocked" | "nomic" | "network" | "silent" | "quiet" | "listen" }
const FAKE = (cfg) => {
  const sp = { recs: [] };
  window.__speech = sp;
  const put = (name, value) => Object.defineProperty(window, name, { value, configurable: true, writable: true });
  put("SpeechRecognition", undefined); put("webkitSpeechRecognition", undefined);
  if (!cfg.recognition) return;
  class Rec {
    constructor() { sp.recs.push(this); }
    start() {
      const fire = (code) => setTimeout(() => { this.onerror?.({ error: code }); this.onend?.(); }, 30);
      if (cfg.behave === "blocked") return fire("not-allowed");
      if (cfg.behave === "nomic") return fire("audio-capture");
      if (cfg.behave === "network") return fire("network");
      if (cfg.behave === "quiet") { setTimeout(() => { this.onaudiostart?.(); this.onend?.(); }, 40); return; }   // ended by itself, no words, no error
      if (cfg.behave === "listen") { setTimeout(() => this.onaudiostart?.(), 20); return; }
      // "silent": nothing at all, ever
    }
    stop() { setTimeout(() => this.onend?.(), 0); }
    abort() { setTimeout(() => this.onend?.(), 0); }
  }
  put("SpeechRecognition", Rec);
};
// fake getUserMedia: cfg { result: "ok" | "NotAllowedError" | "NotFoundError" | "NotReadableError" }
const MEDIA = (cfg) => {
  const md = { getUserMedia: async () => { window.__gum = (window.__gum ?? 0) + 1; if (cfg.result !== "ok") { const e = new Error(cfg.result); e.name = cfg.result; throw e; } return { getTracks: () => [{ stop() { window.__gumStopped = (window.__gumStopped ?? 0) + 1; } }] }; } };
  Object.defineProperty(navigator, "mediaDevices", { value: md, configurable: true });
};

// ---------- P: print ----------
if (ONLY.includes("P")) {
  console.log("\n--- P. Print ---");
  for (const [k, clock, month] of [["sep", "2026-09-28T10:00:00+05:30", "September 2026"], ["nov", "2026-11-28T10:00:00+05:30", "November 2026"]]) {
    for (const width of [1280, 412]) {
      const n = await make("emp", { clock, width });
      await go(n, "payroll/payslip-view.html");
      const shown = await n.t.evaluate(() => ({ crumb: document.querySelector("#payslip-crumb")?.textContent ?? "", employer: Boolean(document.querySelector("#payslip-employer:not([hidden])")) }));
      const pages = await pdfPages(n.t);
      check(`P1.${k}.${width}`, `${month}'s payslip (opened at ${width}) prints on ONE A4 page`, pages === 1 && shown.crumb.includes(month), `${pages} pages; ${j(shown)}`);
      if (k === "nov" && width === 1280) check("P2", "November's is the long one: the employer's contributions are on it", shown.employer);
      await n.ctx.close();
    }
  }
  // never printed: the policy chip (Payslips), Nova (button, panel, mark), the Documents line
  const n = await make("emp", { clock: "2026-11-28T10:00:00+05:30" });
  const printed = [];
  for (const page of ["payroll/payslips.html", "documents/documents.html", "payroll/payslip-view.html"]) {
    await go(n, page);
    await n.t.click("#nova-open").catch(() => {}); await sleep(n.t, 300);
    await n.t.emulateMedia({ media: "print" });
    printed.push([page, await n.t.evaluate(() => [".pl1-chip", ".pl1-chip-line", ".nova-launch", ".nova-panel", ".nova-mark", ".rt4a-docpol", ".dh-tile"].filter((s) => [...document.querySelectorAll(s)].some((e) => e.getClientRects().length > 0)))]);
    await n.t.emulateMedia({ media: "screen" });
  }
  check("P3", "on paper: no policy chip, no Nova (button, panel or mark), no Documents line", printed.every(([, v]) => v.length === 0), j(printed));
  await n.ctx.close();
}

// ---------- D: one place for policy acknowledgements ----------
if (ONLY.includes("D")) {
  console.log("\n--- D. Policy acknowledgements ---");
  const n = await make("emp");
  await go(n, "help/policies.html");
  const all = await n.t.evaluate(() => [...document.querySelectorAll("#pl1-list [data-ack]")].map((c) => c.dataset.ack));
  const keysBefore = await n.t.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().filter((k) => k !== "officeos:session").map((k) => [k, localStorage.getItem(k)])));
  await go(n, "documents/documents.html");
  const line = await n.t.evaluate(() => { const a = document.querySelector("#docs-policy-acks"); return a ? { href: a.getAttribute("href"), words: a.querySelector("#docs-policy-acks-words")?.textContent, title: a.querySelector("strong")?.textContent, inCompany: Boolean(a.closest(".ds-stack")) } : null; });
  const pending = all.filter((s) => s !== "acknowledged").length;
  check("D1", "Documents: one \"Policy acknowledgements\" line, with how many wait, linking to the Policy Library's pending view", line && line.title === "Policy acknowledgements" && /\/pages\/help\/policies\.html\?view=pending$/.test(line.href) && line.words.startsWith(`${pending} of ${all.length}`), j({ line, pending, all: all.length }));
  const lists = await n.t.evaluate(() => [...document.querySelectorAll("#company-docs [data-doc]")].length);
  check("D2", "Documents keeps no second list of policy acknowledgements (no policy rows here)", !(await n.t.evaluate(() => Boolean(document.querySelector("#pl1-list, [data-policy]")))), j({ lists }));
  await n.t.click("#docs-policy-acks"); await sleep(n.t, 600);
  const view = await n.t.evaluate(() => ({ url: location.search, sel: [...document.querySelectorAll(".ds-filterbar select, select")].map((s) => s.value), acks: [...document.querySelectorAll("#pl1-list [data-ack]")].map((c) => c.dataset.ack) }));
  check("D3", "it opens the Policy Library filtered to Pending: only policies not yet agreed to (pending or a new version)", view.url === "?view=pending" && view.sel.includes("pending") && view.acks.length === pending && view.acks.every((a) => a !== "acknowledged"), j(view));
  // acknowledge one, then the acknowledged view
  const first = await n.t.evaluate(() => document.querySelector("#pl1-list [data-policy]")?.dataset.policy);
  await go(n, `help/policies.html?id=${first}`);
  await n.t.click("#pl1-ack"); await sleep(n.t, 500);
  await go(n, "help/policies.html?view=acknowledged");
  const ackd = await n.t.evaluate(() => [...document.querySelectorAll("#pl1-list [data-ack]")].map((c) => [c.dataset.policy, c.dataset.ack]));
  check("D4", "?view=acknowledged lists only the acknowledged ones (the one just agreed to among them)", ackd.length >= 1 && ackd.every(([, a]) => a === "acknowledged") && ackd.some(([p]) => p === first), j({ ackd, first }));
  await go(n, "help/policies.html?view=pending");
  await n.t.evaluate(() => { const s = [...document.querySelectorAll("select")].find((x) => x.value === "pending"); s.value = ""; s.dispatchEvent(new Event("change", { bubbles: true })); }); await sleep(n.t, 400);
  const cleared = await n.t.evaluate(() => ({ url: location.search, n: document.querySelectorAll("#pl1-list [data-ack]").length }));
  check("D5", "Every policy again: the view leaves the address and the whole list is back", cleared.url === "" && cleared.n === all.length, j(cleared));
  await n.ctx.close();
  // nothing stored was touched by the line or the view (only the agreement above, made on purpose, in its own store)
  const m = await make("emp");
  await go(m, "help/policies.html");
  const a = await m.t.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().filter((k) => k !== "officeos:session" && !/^officeos:(recent|nav-open|tabs):/.test(k)).map((k) => [k, localStorage.getItem(k)])));   // ROUNDB: the open-page tabs (officeos:tabs:<id>) are navigation, like recents
  await go(m, "documents/documents.html"); await go(m, "help/policies.html?view=pending"); await go(m, "help/policies.html?view=acknowledged");
  const b = await m.t.evaluate(() => JSON.stringify(Object.keys(localStorage).sort().filter((k) => k !== "officeos:session" && !/^officeos:(recent|nav-open|tabs):/.test(k)).map((k) => [k, localStorage.getItem(k)])));   // ROUNDB: the open-page tabs (officeos:tabs:<id>) are navigation, like recents
  const diff = (() => { const x = new Map(JSON.parse(a)), y = new Map(JSON.parse(b)); return [...new Set([...x.keys(), ...y.keys()])].filter((k) => x.get(k) !== y.get(k)); })();
  check("D6", "the Documents line and both views store nothing (every stored key and value as before)", a === b && keysBefore.length > 2, j(diff));
  await m.ctx.close();
  check("D7", "the two reports have distinct titles; their ids are kept (policy-acknowledgements, policy-ack-status)", L.reports[0] === "Company document acknowledgements" && L.reports[1] === "Policy Library acknowledgement status", j(L.reports));
  const h = await make("hr");
  await go(h, "reports/reports.html");
  const titles = await h.t.evaluate(() => document.body.innerText);
  check("D8", "Reports (HR): both titles listed, and the old shared one is gone", titles.includes("Company document acknowledgements") && titles.includes("Policy Library acknowledgement status") && !/\bPolicy acknowledgements\b/.test(titles), "");
  await h.ctx.close();
}

// ---------- L: location rules, in the data layer ----------
if (ONLY.includes("L")) {
  console.log("\n--- L. Location check-in (data layer) ---");
  check("L1", "fresh data: offices start in \"review\" (DEFAULT_SETTINGS), and reading the settings stores nothing", L.fresh.mode.office === "review" && L.fresh.defaults.office === "review" && L.fresh.stored === false, j(L.fresh));
  check("L2", "RD2-D: review: a check-in with no location is refused (no-location), as in every mode", !L.reviewNone.ok && L.reviewNone.code === "no-location", j(L.reviewNone));
  check("L3", "RD2-D: record: a check-in with no location is refused (no-location) too", !L.recordNone.ok && L.recordNone.code === "no-location", j(L.recordNone));
  check("L4", "block + no reading: refused, with the plain words", L.blockSaved && !L.blockNone.ok && L.blockNone.code === "no-location" && L.blockNone.error === "Turn on location to check in here, or ask for a regularisation.", j(L.blockNone));
  check("L5", "block + an unreadable reading (not numbers, or off the globe): refused the same way", !L.blockBad.ok && L.blockBad.code === "no-location" && !L.blockFar.ok && L.blockFar.code === "no-location", j([L.blockBad, L.blockFar]));
  check("L6", "block + a reading outside the radius: refused (outside)", !L.blockOut.ok && L.blockOut.code === "outside" && /outside Head office/.test(L.blockOut.error), j(L.blockOut));
  check("L7", "block + a reading inside: checked in", L.blockIn.ok, j(L.blockIn));
  check("L8", "RD2-D: a check-out needs a location too: with none it is refused (no-location), from outside it is refused (outside)", !L.outNone.ok && L.outNone.code === "no-location" && !L.outOutside.ok && L.outOutside.code === "outside", j([L.outNone, L.outOutside]));
  check("L9", "stored settings unchanged: a stored \"record\" is read as record, the check-in follows it, and the stored text is byte-identical after", L.stored.readMode === "record" && L.stored.checkIn.ok && (L.stored.checkIn.flags ?? []).length === 0 && L.stored.same, j(L.stored));
  check("L10", "placeCheck (Check where I am): inside with its distance, outside by how much, off with no reading, a client visit has no place; nothing stored", L.where.in.state === "inside" && L.where.in.distanceM > 0 && L.where.in.distanceM < L.head.radiusM && L.where.out.state === "outside" && L.where.out.outsideByM === L.where.out.distanceM - L.where.out.radiusM && L.where.off.state === "off" && L.where.client.state === "client" && !L.whereWrites, j(L.where));
  check("L11", "each mode has one plain line (MODE_WHAT); RD2-D: every line says a punch outside or with location off is refused", Object.keys(L.fresh.what).join() === "record,review,block" && Object.values(L.fresh.what).every((w) => /refused/.test(w) && !/never refused/.test(w)), j(L.fresh.what));
}

// ---------- W: Check where I am, on the card ----------
const IN = { latitude: FX.IN.lat, longitude: FX.IN.lng, accuracy: 20 }, OUT = { latitude: FX.OUT.lat, longitude: FX.OUT.lng, accuracy: 20 };
const todayRecord = (t) => t.evaluate(([id, day]) => { const raw = localStorage.getItem("officeos:attendance") ?? ""; return raw.includes(`"${id}"`) && JSON.parse(raw)?.records?.some?.((r) => r.userId === id && r.date === day && r.checkIn) === true; }, [AARAV, VIEW]);
if (ONLY.includes("W")) {
  console.log("\n--- W. Check where I am ---");
  let n = await make("admin", { geo: IN });
  await go(n, LANDING.admin);
  const before = await n.t.evaluate(() => ({ status: document.querySelector("#checkin-where")?.hidden ?? null, btn: document.querySelector("#checkin-where-btn")?.textContent.trim(), order: (() => { const a = document.querySelector("#checkin-where-line"), b = document.querySelector("#check-in-btn"); return a && b ? Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING) : null; })(), notice: document.querySelector("#checkin-notice")?.textContent }));
  check("W1", "the card offers \"Check where I am\" above the Check in button; no status until it is pressed (never read on its own)", before.btn === "Check where I am" && before.status === true && before.order === true, j(before));
  check("W2", "the privacy line says when the location is read (only on a press) and why", /^Your location is read only on a press, to record your check-in\.$/.test(before.notice ?? ""), before.notice);
  await n.t.click("#checkin-where-btn"); await sleep(n.t, 700);
  const inside = await n.t.evaluate(() => { const s = document.querySelector("#checkin-where"); return { text: s.querySelector(".ci-where__text")?.textContent, tone: s.dataset.tone, hidden: s.hidden, bg: getComputedStyle(s).backgroundColor, btn: Boolean(document.querySelector("#check-in-btn")) }; });
  const rec0 = await todayRecord(n.t);
  check("W3", "inside: \"Inside Head office, N m\", in the success colour, shown BEFORE checking in (the button is still Check in, nothing stored)", /^Inside Head office, \d+ m$/.test(inside.text ?? "") && inside.tone === "success" && !inside.hidden && inside.btn && rec0 === false, j({ inside, rec0 }));
  await n.ctx.setGeolocation(OUT);
  await n.t.click("#checkin-where-btn"); await sleep(n.t, 700);
  const outside = await n.t.evaluate(() => { const s = document.querySelector("#checkin-where"); return { text: s.querySelector(".ci-where__text")?.textContent, sub: s.querySelector(".ci-where__sub")?.textContent ?? "", tone: s.dataset.tone }; });
  check("W4", "outside: \"N m outside Head office\"; RD2-D: in the danger colour, \"A check-in here is refused.\" (every mode)", /^\d+ m outside Head office$/.test(outside.text ?? "") && outside.tone === "danger" && outside.sub === "A check-in here is refused.", j(outside));
  // a reading under 2 minutes old is used by Check in: read OUTSIDE, then move inside and press Check in at once: the check-in is judged outside
  await n.t.click("#check-in-btn"); await sleep(n.t, 900);
  const toast1 = await n.t.evaluate(() => [...document.querySelectorAll(".toast"), document.getElementById("checkin-error")].filter(Boolean).map((e) => e.textContent).join(" | "));   // RD2-D: the refusal is the panel's error line
  check("W5", "Check in within 2 minutes uses that reading; RD2-D: it is refused, saying how far outside (the device has not been asked again), and Check in stays", /m outside Head office/.test(toast1) && !/Checked in/.test(toast1) && (await n.t.locator("#check-in-btn").count()) === 1, toast1);
  await n.ctx.close();
  // denied: location off
  n = await make("admin");
  await go(n, LANDING.admin);
  await n.t.click("#checkin-where-btn"); await sleep(n.t, 1200);
  const off = await n.t.evaluate(() => { const s = document.querySelector("#checkin-where"); return { text: s.querySelector(".ci-where__text")?.textContent, tone: s.dataset.tone }; });
  check("W6", "location denied or not available: \"Location off or not available\"; RD2-D: in the danger colour (a punch is refused)", off.text === "Location off or not available" && off.tone === "danger", j(off));
  await n.ctx.close();
  // block, no location: refused on the card, with the link to the regularisation request
  n = await make("admin", { st: FX.blockStore });
  await go(n, LANDING.admin);
  await n.t.click("#checkin-where-btn"); await sleep(n.t, 1200);
  const offBlock = await n.t.evaluate(() => { const s = document.querySelector("#checkin-where"); return { text: s.querySelector(".ci-where__text")?.textContent, sub: s.querySelector(".ci-where__sub")?.textContent ?? "", tone: s.dataset.tone }; });
  check("W7", "block, location off: the status is in the danger colour and says to turn it on", offBlock.tone === "danger" && /Turn it on to check in here/.test(offBlock.sub), j(offBlock));
  await n.t.click("#check-in-btn"); await sleep(n.t, 1500);
  const refused = await n.t.evaluate(() => { const e = document.querySelector("#checkin-error"); const a = document.querySelector("#checkin-regularise"); return { text: e?.textContent ?? null, href: a?.getAttribute("href") ?? null, still: Boolean(document.querySelector("#check-in-btn")) }; });
  const rec1 = await todayRecord(n.t);
  check("W8", "block + no location: the check-in is refused with the words and an \"Ask for a regularisation\" link to Attendance requests; nothing stored", /^Turn on location to check in here, or ask for a regularisation\./.test(refused.text ?? "") && /attendance\/requests\.html$/.test(refused.href ?? "") && refused.still && rec1 === false, j({ refused, rec1 }));
  await SHOT(n.t, "W-block-refused", false);
  await n.ctx.close();
  // the settings page: one plain line a mode
  n = await make("hr");
  await go(n, "company/offices.html");
  const modes = await n.t.evaluate(() => ({ list: [...document.querySelectorAll("#pls-modes li")].map((l) => [l.dataset.mode, l.textContent]), office: document.querySelector("#pls-mode-office")?.value, what: document.querySelector("#pls-mode-office-what")?.textContent }));
  check("W9", "Offices (HR): what each mode does, a line each; the office row says what its chosen mode (review, fresh data) does", modes.list.length === 3 && modes.list.every(([m, t]) => t === L.fresh.what[m]) && modes.office === "review" && modes.what === L.fresh.what.review, j(modes));
  await n.t.selectOption("#pls-mode-office", "block"); await sleep(n.t, 200);
  check("W10", "choosing Block changes the row's line at once (before saving)", (await txt(n.t, "#pls-mode-office-what")) === L.fresh.what.block);
  await n.ctx.close();
}

// ---------- T: Do next ----------
if (ONLY.includes("T")) {
  console.log("\n--- T. Do next ---");
  for (const who of ["admin", "hr", "fin", "mgr", "emp"]) for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const n = await make(who, { width, theme });
    await go(n, LANDING[who]);
    const r = await n.t.evaluate(() => {
      const card = document.querySelector("#dash-next");
      const tiles = [...document.querySelectorAll("#dash-next [data-tile]")].map((a) => { const b = a.getBoundingClientRect(), s = getComputedStyle(a), ic = a.querySelector(".dh-tile__icon"); return { key: a.dataset.tile, href: a.getAttribute("href"), h: Math.round(b.height), w: Math.round(b.width), left: Math.round(b.left), right: b.right,
        accent: s.borderLeftWidth, accentColor: s.borderLeftColor, iconBg: ic ? getComputedStyle(ic).backgroundColor : null, iconW: ic ? Math.round(ic.getBoundingClientRect().width) : 0, blob: Boolean(a.querySelector(".dh-blob")),
        count: a.querySelector(".dh-tile__count")?.textContent ?? null, before: a.querySelector(".dh-tile__count") ? getComputedStyle(a.querySelector(".dh-tile__count"), "::before").content : null, name: a.getAttribute("aria-label") }; });
      const needs = [...document.querySelectorAll("#dash-attention a")].map((a) => a.getAttribute("href"));
      const cards = [...document.querySelectorAll("#dash-announcements-all, #dash-team-all")].map((a) => a.getAttribute("href"));
      const waiting = document.querySelector("#dash-waiting-all")?.getAttribute("href") ?? null;   // FIN (A4): the approvals block under the greeting
      return { card: Boolean(card), tiles, needs, cards, waiting, cw: document.documentElement.clientWidth };
    });
    const hs = r.tiles.map((x) => x.h), lefts = [...new Set(r.tiles.map((x) => x.left))];
    const all = [...r.needs, ...r.cards, ...r.tiles.map((x) => x.href)];
    const dup = all.filter((h, i) => all.indexOf(h) !== i);
    const tag = `${who}.${width}.${theme}`;
    // RD1: the Admin's home is ui/AdminHome.jsx (design-ref): no Do next card; the payroll steps card, the sidebar's My to-do and Needs you's "All approvals" take their place
    const rd1 = who === "admin" ? await n.t.evaluate(() => ({ steps: document.querySelector("#payroll-steps-card #payroll-steps") !== null, todo: document.querySelector('#sidebar a.nav__item[href="/pages/tasks/my-todo.html"]') !== null,
      all: document.querySelector("#needs-you a[href*='approvals-inbox']")?.getAttribute("href") ?? null })) : null;
    const allRD2 = await n.t.evaluate(() => document.querySelector("#needs-you a[href*='approvals-inbox']")?.getAttribute("href") ?? null);   // RD2: every role home has RD1's Needs you
    if (rd1) check(`T1.${tag}`, `${who} ${width} ${theme}: RD1: no Do next card on the Admin home (was 1 to 6 tiles)`, !r.card && r.tiles.length === 0, j({ n: r.tiles.length }));
    else check(`T1.${tag}`, `${who} ${width} ${theme}: 1 to 6 tiles, all the same height and 48 px or more (RD2: RD1's Do next grid; was two columns)`, r.card && r.tiles.length >= 1 && r.tiles.length <= 6 && Math.max(...hs) - Math.min(...hs) <= 1 && Math.min(...hs) >= 48, j({ n: r.tiles.length, hs, lefts }));
    check(`T2.${tag}`, `${who} ${width} ${theme}: RD2: no module colours (RD1): every tile's edge the same colour, no filled blob (was a 3 px accent in the module's colour)`, r.tiles.every((x) => x.accentColor === r.tiles[0].accentColor && !x.blob), j(r.tiles.slice(0, 2)));
    check(`T3.${tag}`, `${who} ${width} ${theme}: no destination twice on the dashboard (Needs you, the cards' links and the tiles)`, dup.length === 0, j({ dup }));
    check(`T4.${tag}`, `${who} ${width} ${theme}: every tile fits the screen`, r.tiles.every((x) => x.right <= r.cw + 0.5) && !(await sideways(n.t)), j(r.tiles.map((x) => x.right)));
    if (theme === "light" && width === 1280) {
      if (who === "admin" || who === "fin") {
        const p = r.tiles.find((x) => x.key === "payrollRun");
        if (rd1) check(`T5.${who}`, `${who}: RD1: this month's run is the payroll steps card (was the "Payroll run · draft" tile)`, rd1.steps, j(rd1));
        else check(`T5.${who}`, `${who}: "Payroll run · draft" (this month's run, live), named so for screen readers`, p && p.count === "draft" && p.before === '"· "' && p.name === "Payroll run, draft", j(p));
      }
      const todo = r.tiles.find((x) => x.key === "todo");
      if (rd1) check(`T6.${who}`, `${who}: RD1: My to-do is the sidebar's (no Do next on the Admin home)`, rd1.todo, j(rd1));
      else check(`T6.${who}`, `${who}: My to-do is among the six (and first-class), with its count after a dot when it has one`, Boolean(todo) && (todo.count === null || /^\d+$/.test(todo.count)), j(todo));
      if (who === "admin" || who === "hr" || who === "mgr") check(`T7.${who}`, `${who}: Approvals waiting are in the block under the greeting (FIN A4; RD1: on the Admin home, Needs you's approvals and its "All approvals"), so no Approvals tile and Needs you doesn't repeat them`, /approvals-inbox/.test((rd1 ? rd1.all : r.waiting ?? allRD2) ?? "") && !r.needs.some((h) => /approvals-inbox/.test(h)) && !r.tiles.some((x) => x.key === "approvals"), j({ waiting: r.waiting, needs: r.needs, tiles: r.tiles.map((x) => x.key) }));
    }
    await SHOT(n.t, `T-${tag}`, false);
    await n.ctx.close();
  }
}

// ---------- N: Nova ----------
const fabBox = (t) => t.evaluate(() => {
  const f = document.querySelector("#nova-open"); if (!f) return null;
  const r = f.getBoundingClientRect(), bar = document.querySelector(".topbar")?.getBoundingClientRect();
  return { l: Math.round(r.left), t: Math.round(r.top), r: Math.round(r.right), b: Math.round(r.bottom), w: Math.round(r.width), vw: document.documentElement.clientWidth, vh: window.innerHeight,
    inBar: bar ? r.top < bar.bottom && r.bottom > bar.top : false, band: getComputedStyle(document.querySelector(".main > .content")).paddingBottom, pos: getComputedStyle(f.closest(".nova-launch")).bottom };
});
const underFab = (t) => t.evaluate(() => {
  const f = document.querySelector("#nova-open").getBoundingClientRect();
  return [...document.querySelectorAll('#main a[href], #main button, #main input, #main select, #main textarea, #main summary, #main [role="button"], #main [role="tab"]')].filter((e) => {
    const s = getComputedStyle(e), b = e.getBoundingClientRect();
    return s.visibility !== "hidden" && s.display !== "none" && b.width > 1 && b.height > 1 && b.left < f.right && b.right > f.left && b.top < f.bottom && b.bottom > f.top;
  }).map((e) => `${e.tagName.toLowerCase()} "${(e.textContent || e.value || "").trim().slice(0, 24)}"`);
});
// ROUNDB: the mark is RT4a's orb with the flowing N again (RT4b's Pulse bars went)
const mark = (t, sel) => t.evaluate((s) => { const m = document.querySelector(s); if (!m) return null; const halo = m.querySelector(".nova-mark__halo"), bar = m.querySelector(".nova-mark__bar"), dot = m.querySelector(".nova-mark__dots circle");
  return { state: m.dataset.state, badge: Boolean(m.querySelector(".nova-mark__badge")), halo: getComputedStyle(halo).animationName, bars: getComputedStyle(m.querySelector(".nova-mark__bars")).opacity, bar: getComputedStyle(bar).animationName,
    dots: getComputedStyle(m.querySelector(".nova-mark__dots")).opacity, dot: getComputedStyle(dot).animationName, n: getComputedStyle(m.querySelector(".nova-mark__n")).opacity }; }, sel);
if (ONLY.includes("N")) {
  console.log("\n--- N. Nova ---");
  for (const width of [412, 360, 320]) {
    const n = await make("hr", { width });
    await go(n, "leave/team-leave.html");
    const top = await fabBox(n.t);
    await n.t.evaluate(() => window.scrollTo(0, document.scrollingElement.scrollHeight)); await sleep(n.t, 400);
    const tucked = await n.t.evaluate(() => document.querySelector(".nova-launch")?.dataset.tucked ?? null);   // RT4b: scrolling down, Nova steps aside
    await n.t.evaluate(() => window.scrollBy(0, -12)); await sleep(n.t, 400);   // RT4b: a small scroll up brings it back
    const end = await fabBox(n.t), hit = await underFab(n.t);
    check(`N1.${width}`, `${width}: Nova floats at the bottom right (40 px on the phone, inside the screen, out of the top bar), over a band under the content (88 px); at the end nothing to press is under it`,
      top && top.w >= 40 && top.w <= 44 /* RD2 (addendum 4): smaller on the phone; was 56; POLISH-1: 44 */ && !top.inBar && end.r <= end.vw - 8 && top.b <= top.vh - 8 && top.pos !== "auto" && parseInt(top.band, 10) >= 88 && end.b === top.b && hit.length === 0 && tucked === "true", j({ top, tucked, end, hit }));
    if (width === 412) {
      await n.t.emulateMedia({ media: "print" });
      const pr = await n.t.evaluate(() => getComputedStyle(document.querySelector(".main > .content")).paddingBottom);
      await n.t.emulateMedia({ media: "screen" });
      check("N2", "the phone band is screen only: on paper the content has no 88 px band", pr !== "88px", pr);
      await n.t.click(".topbar__menu-toggle:visible, #bottom-more:visible" /* RD1: under 640 px the bottom bar's More opens the menu */); await sleep(n.t, 500);
      check("N3", "412: the drawer hides Nova while it is open", await n.t.evaluate(() => getComputedStyle(document.querySelector(".nova-launch")).visibility === "hidden"));
      await SHOT(n.t, "N-412-drawer", false);
    }
    check(`N4.${width}`, `${width}: no sideways scroll`, !(await sideways(n.t)));
    await n.ctx.close();
  }
  // above 560 nothing changes: 72 px at the bottom right, the 72 px band
  let d = await make("hr", { width: 1280, motion: true });
  await go(d, "leave/team-leave.html");
  const wide = await fabBox(d.t);
  check("N5", "1280: the orb (52 to 72 px) at the bottom right and a band of at least 72 px", wide.w >= 52 && wide.w <= 72 && parseInt(wide.band, 10) >= 72 && wide.r <= wide.vw - 20, j(wide));
  // NovaMark on the button and the panel; idle breathes
  const idle = await mark(d.t, "#nova-open .nova-mark");
  check("N6", "the button is NovaMark, idle: the halo breathes; no bars, no dots, the N shown (ROUNDB: the orb again, not RT4b's Pulse bars)", idle && idle.state === "idle" && idle.halo === "nm-breathe" && idle.bars === "0" && idle.dots === "0" && idle.n === "1" && !idle.badge, j(idle));
  await d.t.click("#nova-open"); await sleep(d.t, 400);
  const head = await mark(d.t, ".nova-head .nova-mark");
  check("N7", "the panel's header shows NovaMark too", head && head.state === "idle", j(head));
  // thinking while an answer is on its way; unread when it came while closed
  await d.t.fill("#nova-input", "my leave balance"); await d.t.press("#nova-input", "Enter");
  await sleep(d.t, 40);
  const thinking = await mark(d.t, ".nova-head .nova-mark");
  check("N8", "thinking: three moving dots in place of the N while the answer comes (ROUNDB: back from RT4b's ripple through the bars)", thinking && thinking.state === "thinking" && thinking.dots === "1" && thinking.n === "0" && thinking.dot === "nm-dot", j(thinking));
  await d.t.click("#nova-close"); await sleep(d.t, 1500);
  const unread = await mark(d.t, "#nova-open .nova-mark");
  await d.t.click("#nova-open"); await sleep(d.t, 400); await d.t.click("#nova-close"); await sleep(d.t, 300);
  const read = await mark(d.t, "#nova-open .nova-mark");
  check("N9", "unread: the reply that came while the panel was closed puts a small badge on the button; opening the panel clears it", unread?.badge === true && read?.badge === false, j({ unread, read }));
  // the favicon: NovaMark in the accent, drawn from the page's colours
  const fav = await d.t.evaluate(() => { const l = document.querySelector("link#nova-favicon"); const probe = document.createElement("i"); probe.style.color = "var(--ds-primary)"; document.body.appendChild(probe); const c = getComputedStyle(probe).color; probe.remove(); return { href: l?.getAttribute("href") ?? "", rel: l?.rel, primary: c }; });
  const favSvg = decodeURIComponent(fav.href.replace(/^data:image\/svg\+xml,/, ""));
  const hexOf = (c) => { const m = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/); const v = m ? [m[1], m[2], m[3]].map((x) => Math.round(x * 255)) : c.match(/[\d.]+/g).slice(0, 3).map(Number); return "#" + v.map((x) => x.toString(16).padStart(2, "0")).join(""); };
  check("N10", "the favicon is NovaMark (the orb and the N; ROUNDB: back from RT4b's five bars) in the accent colour", fav.rel === "icon" && favSvg.includes("<circle") && favSvg.includes("<path d=\"M16 31") && !favSvg.includes("<rect ") && favSvg.includes(`fill="${hexOf(fav.primary)}"`), j({ fav: favSvg.slice(0, 160), primary: fav.primary }));
  await d.ctx.close();
  // listening: the ring of bars
  d = await make("emp", { speech: { recognition: true, behave: "listen" }, motion: true });
  await go(d, LANDING.emp); await d.t.click("#nova-open"); await sleep(d.t, 300);
  await d.t.click("#nova-voice-notice-ok").catch(() => {});
  await d.t.click("#nova-mic"); await sleep(d.t, 200);
  const listening = await mark(d.t, ".nova-head .nova-mark");
  check("N11", "listening: the ring of twelve bars moves in turn while the microphone is on (ROUNDB: back from RT4b's bars out of step)", listening && listening.state === "listening" && listening.bars === "1" && listening.bar === "nm-bar" && listening.halo === "none", j(listening));
  await d.t.click("#nova-mic"); await d.ctx.close();
  // reduced motion: every loop rests, the states still differ by shape
  d = await make("emp", { reduced: true, motion: true });
  await go(d, LANDING.emp);
  const rm = await mark(d.t, "#nova-open .nova-mark");
  check("N12", "prefers-reduced-motion: the halo does not breathe (ROUNDB: the orb again)", rm && rm.halo === "none", j(rm));
  await d.ctx.close();
  // the sign-in page and About
  d = await make(null);
  const auth = await d.t.evaluate(() => ({ mark: Boolean(document.querySelector("#auth-nova .nova-mark")), words: document.querySelector("#auth-nova")?.textContent.trim() }));
  check("N13", "sign-in: NovaMark with one line about Nova", auth.mark && auth.words === "Nova, your assistant, is ready once you sign in.", j(auth));
  await d.ctx.close();
  d = await make("emp");
  await go(d, "company/about.html");
  check("N14", "About: the Assistant row shows NovaMark and Nova", await d.t.evaluate(() => Boolean(document.querySelector("#about-nova .nova-mark")) && document.querySelector("#about-nova").textContent.trim() === "Nova"));
  await d.ctx.close();
  // the N on the orb at 4.5:1, through the person's accent (default, very light, black), light and dark; not blue at the default
  const rows = [];
  for (const theme of ["light", "dark"]) for (const accent of [null, "#FFE066", "#000000", "#2457F5"]) {
    const m = await make("emp", { theme, prefs: accent ? { accent: "custom", accentHex: accent } : null });
    await go(m, LANDING.emp);
    rows.push([theme, accent ?? "default", await m.t.evaluate(() => {
      const parse = (c) => { const x = c.match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/); return x ? [x[1] * 255, x[2] * 255, x[3] * 255] : c.match(/[\d.]+/g).slice(0, 3).map(Number); };
      const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
      const m = document.querySelector("#nova-open .nova-mark");
      const body = parse(getComputedStyle(m.querySelector(".nova-mark__stop2")).stopColor), ink = parse(getComputedStyle(m.querySelector(".nova-mark__n")).stroke);   // ROUNDB: the orb's stop and the N again (RT4b read the circle and its bars)
      const a = lum(body), b = lum(ink);
      const [r, g, bl] = body, mx = Math.max(r, g, bl), mn = Math.min(r, g, bl);
      const hue = mx === mn ? null : Math.round(((mx === r ? (g - bl) / (mx - mn) : mx === g ? 2 + (bl - r) / (mx - mn) : 4 + (r - g) / (mx - mn)) * 60 + 360) % 360);
      return { ratio: Math.round(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)) * 100) / 100, hue };
    })]);
    await m.ctx.close();
  }
  check("N15", "the N on the orb (ROUNDB: back from RT4b's bars on the circle) is 4.5:1 or more for every accent (default, #FFE066, black, blue), light and dark", rows.every(([, , r]) => r.ratio >= 4.5), j(rows));
  const def = rows.filter(([, a]) => a === "default").map(([, , r]) => r.hue);
  check("N16", "not blue by default: at the default accent the orb is the accent (deep teal), not a blue hue", def.every((h) => h !== null && (h < 200 || h > 250)), j(def));
}

// ---------- V: voice never silent ----------
const voiceMsg = async (who, speech, media = null, offline = false) => {
  const n = await make(who, { speech, media });
  await go(n, LANDING[who]);
  if (offline) await n.ctx.setOffline(true);
  await n.t.click("#nova-open"); await sleep(n.t, 300);
  await n.t.click("#nova-voice-notice-ok").catch(() => {});
  return n;
};
if (ONLY.includes("V")) {
  console.log("\n--- V. Voice ---");
  let n = await voiceMsg("emp", { recognition: false });
  const none = await n.t.evaluate(() => ({ mic: Boolean(document.querySelector("#nova-mic")), test: document.querySelector("#nova-mic-test-result")?.textContent ?? null }));
  check("V1", "no speech-to-text in this browser (Firefox): said in the panel at once, not only hidden", !none.mic && /can't turn speech into text \(Firefox, for example\)/.test(none.test ?? ""), j(none));
  await n.ctx.close();
  const cases = [["V2", "blocked", /blocked for this site\. Click the padlock in the address bar, open Site settings, set Microphone to Allow/], ["V3", "nomic", /^No microphone was found/], ["V4", "quiet", /^I didn't hear anything/], ["V5", "network", /speech service couldn't be reached/]];
  for (const [id, behave, re] of cases) {
    n = await voiceMsg("emp", { recognition: true, behave });
    await n.t.click("#nova-mic"); await sleep(n.t, 400);
    const m = await txt(n.t, "#nova-voice-msg");
    check(id, `voice, ${behave}: a clear message under the box`, re.test(m ?? ""), m);
    await n.ctx.close();
  }
  n = await voiceMsg("emp", { recognition: true, behave: "listen" }, null, true);
  await n.t.click("#nova-mic"); await sleep(n.t, 300);
  const offline = { msg: await txt(n.t, "#nova-voice-msg"), recs: await n.t.evaluate(() => window.__speech.recs.length) };
  check("V6", "offline: said before the microphone is started (the speech service needs the network)", /couldn't be reached/.test(offline.msg ?? "") && offline.recs === 0, j(offline));
  await n.ctx.close();
  n = await voiceMsg("emp", { recognition: true, behave: "silent" });
  await n.t.click("#nova-mic"); await sleep(n.t, 8800);
  const never = { msg: await txt(n.t, "#nova-voice-msg"), on: await n.t.evaluate(() => document.querySelector("#nova-mic")?.getAttribute("aria-pressed")) };
  check("V7", "a microphone that never starts (no sound at all within 8 s) is stopped and said, never left silent", /The microphone didn't start/.test(never.msg ?? "") && never.on === "false", j(never));
  await n.ctx.close();
  for (const [id, result, re] of [["V8", "ok", /^The microphone works/], ["V9", "NotAllowedError", /blocked for this site\. Click the padlock/], ["V10", "NotFoundError", /^No microphone was found/], ["V11", "NotReadableError", /in use by another app/]]) {
    n = await voiceMsg("emp", { recognition: true, behave: "listen" }, { result });
    const line = await n.t.evaluate(() => ({ btn: document.querySelector("#nova-mic-test-btn")?.textContent }));
    await n.t.click("#nova-mic-test-btn"); await sleep(n.t, 400);
    const res = await n.t.evaluate(() => ({ text: document.querySelector("#nova-mic-test-result")?.textContent, ok: document.querySelector("#nova-mic-test-result")?.dataset.ok, asked: window.__gum ?? 0, closed: window.__gumStopped ?? 0 }));
    check(id, `Test microphone (${result}): the answer in words${result === "ok" ? "; the microphone is closed at once" : ""}`, line.btn === "Test microphone" && re.test(res.text ?? "") && res.asked === 1 && (result !== "ok" || (res.closed === 1 && res.ok === "true")), j({ line, res }));
    await n.ctx.close();
  }
}

// ---------- B: the phone top bar ----------
if (ONLY.includes("B")) {
  console.log("\n--- B. Phone top bar ---");
  for (const width of [412, 360]) for (const theme of ["light", "dark"]) {
    const n = await make("hr", { width, theme });
    for (const page of ["dashboard/hr.html", "leave/apply-leave.html", "attendance/team-attendance.html"]) {
      await go(n, page);
      const r = await n.t.evaluate(() => {
        const bar = document.querySelector(".topbar").getBoundingClientRect();
        const box = (s) => { const e = document.querySelector(s); if (!e || !e.getClientRects().length) return null; const b = e.getBoundingClientRect(); return { l: b.left, r: b.right, t: b.top, b: b.bottom }; };
        const back = box(".topbar__back"), more = box("#bottom-more");   // RD1: under 640 px the menu is the bottom bar's More (brief), not in the top bar
        const menu = box(".topbar__menu-toggle") ?? back;
        const items = { ...(menu || !more ? { menu } : {}), ...(back ? {} : { mark: box(".topbar__brand") }), title: box(".topbar__left strong"), theme: box(".topbar__actions > :nth-child(1) > button"), search: box(".topbar__search-open"), bell: box(".topbar__actions > :has(.topbar__icon-btn--dot[aria-haspopup]), .topbar__actions > .topbar__icon-btn--dot[aria-haspopup]") /* FIN (F24): the Help link sits before the bell */, avatar: box(".topbar__actions > :last-child > button") };
        const t = document.querySelector(".topbar__left strong");
        return { bar: { l: bar.left, r: bar.right, t: bar.top, b: bar.bottom }, items, titleCut: t.scrollWidth > t.clientWidth + 1, titleEllipsis: getComputedStyle(t).textOverflow, nova: Boolean(document.querySelector(".topbar .nova-launch, .topbar #nova-open")), cw: document.documentElement.clientWidth };
      });
      const list = Object.entries(r.items);
      if (list.some(([, b]) => !b)) { check(`B0.${width}.${theme}.${page}`, `${width} ${theme} ${page}: every item of the bar found`, false, j(r.items)); continue; }
      const order = ["menu", "mark", "title", "theme", "search", "bell", "avatar"].filter((k) => k in r.items).map((k) => r.items[k]);
      const inside = list.every(([, b]) => b && b.l >= r.bar.l + 3.5 && b.r <= r.bar.r - 3.5 && b.t >= r.bar.t - 0.5 && b.b <= r.bar.b + 0.5);
      const apart = order.every((b, i) => i === 0 || b.l >= order[i - 1].r - 0.5);
      const gaps = ["search", "bell", "avatar"].map((k, i) => Math.round((r.items[k].l - r.items[["theme", "search", "bell"][i]].r) * 10) / 10);
      check(`B1.${width}.${theme}.${page.split("/")[1].replace(".html", "")}`, `${width} ${theme} ${page}: menu, mark, title, theme, search, bell, avatar inside the bar (4 px from each end), in order, apart (2 px between buttons); no Nova in the bar; a long title ends in an ellipsis`,
        inside && apart && gaps.every((g) => g >= 1.5) && !r.nova && r.titleEllipsis === "ellipsis", j({ gaps, r }));
    }
    await SHOT(n.t, `B-${width}-${theme}`, false);
    await n.ctx.close();
  }
}

// ---------- S: the changed screens ----------
const SCREENS = [["admin", "dashboard/admin.html"], ["hr", "dashboard/hr.html"], ["fin", "dashboard/finance.html"], ["mgr", "dashboard/employee.html"], ["emp", "dashboard/employee.html"],
  ["emp", "documents/documents.html"], ["emp", "help/policies.html?view=pending"], ["hr", "company/offices.html"], ["emp", "payroll/payslip-view.html"], [null, "auth/login.html"],
  ["emp", "company/about.html"], ["emp", "nova"], ["hr", "leave/apply-leave.html"]];
if (ONLY.includes("S")) {
  console.log("\n--- S. Screens ---");
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const bad = [];
    for (const [who, page] of SCREENS) {
      const n = await make(who, { width, theme });
      await go(n, page === "nova" ? LANDING.emp : page);
      if (page === "nova") { await n.t.click("#nova-open"); await sleep(n.t, 500); }
      if (await sideways(n.t)) bad.push(`${who} ${page}`);
      await SHOT(n.t, `S-${(who ?? "anon")}-${page.replace(/[\/.?=&]/g, "_")}-${width}-${theme}`, page !== "nova");
      await n.ctx.close();
    }
    check(`S-${width}-${theme}`, `${width} ${theme}: no sideways page scroll on the ${SCREENS.length} changed screens`, bad.length === 0, j(bad));
  }
}

if (ONLY.includes("E")) {
  console.log("\n--- E. Errors ---");
  check("E1", "no page error and no console error in the whole run", errs.length === 0, errs.slice(0, 3).join(" | "));
}
console.log(`\npassed ${passed}, failed ${failed}`);
await browser.close(); stop();
process.exit(failed ? 1 : 0);