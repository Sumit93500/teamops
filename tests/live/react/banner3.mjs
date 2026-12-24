// Round C's banner harness (bundled Chromium, headless): the check-in banner v3 (ui/heroBanner.jsx, design/roundb.css) and the worked
// time in place of the hours ring, read by meaning (attributes, computed styles, animations) and, for the motion and the contrast, by pixels.
// usage: node banner3.mjs <app dist> <repo root> <shots dir>   [ONLY=VLBWMGSE]
//   V  the aurora: three fields per part of the day in 10, 13 and 16 s loops (40, 50, 60 s once out), each travelling about 35 percent of
//      the banner's width, colour at 0.8 or more before the scrim; the greeting, the worked time and the shift bar's labels at 4.5:1 in
//      every part of the day, light and dark (1280, 412)
//   L  the rising lights: twelve soft dots (3 to 7 px, at most 0.6) from the bottom edge, 5 to 9 s, already moving on the first paint; four,
//      slower, once out
//   B  the shift bar (Round C, block 1, in place of the live clock; ui/shiftBar.js, ShiftBar in ui/heroBanner.jsx): its geometry in node
//      (0 min, mid-day, a full day, over midnight, a late and an early check-in, before and after); on the page the labels at the ends
//      (11 px), the amber segment from the check-in to now (it draws in once, scaleX from the left, 900 ms), the late minutes striped,
//      the tick, the NOW dot where the office time is (its ring pulsing on ::after, 2 s), once a minute; only the amber dot before a
//      check-in; muted and no dot after the check-out; a night shift; none on a day off; 20 px of height at most; on a phone full width,
//      labels 10 px, no sideways scroll; one sentence for screen readers; none in print
//   W  the worked time: "0h 28m" at the right end of the greeting row, "worked today" under it; it counts up once; once a minute; "Not
//      checked in yet" in amber; muted after the check-out; nothing on a day off; under the greeting on a phone; one sentence for screen
//      readers; the check-in moment (one ripple, the numbers flash once; the ring's glint and tick gone)
//   M  motion: the banner's pixels differ between 0 s and 4 s with motion on and are identical with reduced motion (the device's and the
//      Reduce motion choice); a hidden tab rests every loop; keyframes of transform and opacity only; no loop on a pressed element
//   G  Settings > Appearance: one line under Motion with what is in effect ("Animations: On", "Off by your device", "Off by this setting")
//   S  the banner's screens: due, in and out at 1440, 1280 and 412, light and dark, and the Settings line
//   E  no page or console error
// The data is made by the repo's own data layer in a child process (node banner3.mjs --fixture <repo root> <file>). Today is Wednesday
// 23 December 2026, 10:00 IST. A second store puts Arjun on the Night shift (22:00 to 7:00) from today, for B.
import path from "node:path";
import fs from "node:fs";
import zlib from "node:zlib";
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";

const VIEW = "2026-12-23";
const ARJUN = "EMP-1105", AARAV = "EMP-1001";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const NOW = Date.UTC(2026, 11, 23, 10, 0) - 330 * 60000;
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  globalThis.sessionStorage = globalThis.localStorage;
  const url = (p) => new URL("file:///" + path.resolve(ROOT, p).replace(/\\/g, "/")).href;
  const S = await import(url("assets/js/data/store.js")), OF = await import(url("assets/js/data/offices-store.js"));
  S.getAllUsers();
  const head = OF.headOffice();
  const store = Object.fromEntries(mem);
  const SA = await import(url("assets/js/data/shift-assignments.js"));
  const night = SA.assignShift(AARAV, ARJUN, "SH-3", VIEW, null, "banner3: the night shift", VIEW);
  if (!night?.ok && !night?.assignment && !night?.id) throw new Error("banner3 fixture: the night shift was not assigned: " + JSON.stringify(night));
  fs.writeFileSync(OUTFILE, JSON.stringify({ store, night: Object.fromEntries(mem), head: { lat: head.lat, lng: head.lng } }));
  process.exit(0);
}

const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "VLBWMGSE";
const PORT = process.env.PORT ?? "9941";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-banner3.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const WHO = { emp: ["Arjun Kapoor", ARJUN], admin: ["Aarav Mehta", AARAV] };
const LANDING = { emp: "dashboard/employee.html", admin: "dashboard/admin.html" };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w <= 560 ? { viewport: { width: w, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 900)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const sideways = (t) => t.evaluate(() => document.scrollingElement.scrollWidth > document.documentElement.clientWidth + 1);
const GEO = { latitude: FX.head.lat + 0.0002, longitude: FX.head.lng, accuracy: 20 };

async function make(who, { width = 1280, theme = "light", clock = `${VIEW}T10:00:00+05:30`, geo = true, motion = true, reduced = false, install = false, prefs = {}, store = FX.store } = {}) {
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme, ...(reduced ? { reducedMotion: "reduce" } : {}), ...(geo ? { permissions: ["geolocation"], geolocation: GEO } : {}) });
  await useLocalFonts(ctx, { motion });
  if (install) await ctx.clock.install({ time: new Date(clock) }); else await ctx.clock.setFixedTime(new Date(clock));
  await ctx.addInitScript(([th, s]) => {
    if (localStorage.getItem("banner3:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    localStorage.setItem("banner3:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
    localStorage.setItem("officeos:festival-themes", JSON.stringify({ version: 1, all: false, off: [] }));   // ROUNDC (block 2): the real clock meets Christmas (22 to 25 Dec); this harness reads the part of the day's aurora (festivals.mjs the themes)
  }, [theme, store]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who, theme, width };
  await go(n, "auth/login.html");
  const [label, id] = WHO[who];
  await t.evaluate(([l, id, th, p]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th, ...p })); }, [label, id, theme, prefs]);
  return n;
}
async function go(n, page, ms = 500) {
  await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, ms);
}
const checkIn = async (n) => { await n.t.click("#check-in-btn"); await sleep(n.t, 1300); };
const checkOut = async (n) => { await n.ctx.clock.setFixedTime(new Date(`${VIEW}T17:00:00+05:30`)); await go(n, LANDING.emp, 700); await n.t.click("#check-out-btn"); await sleep(n.t, 1300); };

// the banner as the page draws it
const banner = (t) => t.evaluate(() => {
  const h = document.querySelector("#dash-hello"); if (!h) return null;
  const tim = (a) => (a ? [a.animationName, a.effect.getTiming().duration, a.effect.getTiming().iterations] : null);
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.left), y: Math.round(b.top), w: Math.round(b.width), h: Math.round(b.height) }; };
  const au = h.querySelector(".hb-aurora"), time = h.querySelector(".hb-time"), bar = h.querySelector("#dash-shiftbar");
  const lights = [...h.querySelectorAll(".hb-light")];
  const shown = (e) => getComputedStyle(e).display !== "none";
  return {
    state: h.dataset.banner, period: h.dataset.period, height: Math.round(h.getBoundingClientRect().height), hero: r(h),
    flow: [...(au?.querySelectorAll(".hb-set.is-on .hb-field") ?? [])].map((f) => tim(f.getAnimations()[0])),
    lights: lights.map((l) => ({ shown: shown(l), w: l.offsetWidth, h: l.offsetHeight, anim: tim(l.getAnimations()[0]), delay: l.getAnimations()[0]?.effect.getTiming().delay ?? null, progress: l.getAnimations()[0]?.effect.getComputedTiming().progress ?? null })),
    time: time ? { state: time.dataset.state, worked: Number(time.dataset.worked), text: time.textContent, v: time.querySelector(".hb-time__v")?.textContent ?? null, cap: time.querySelector(".hb-time__cap")?.textContent ?? null,
      due: time.querySelector(".hb-time__due")?.textContent ?? null, sr: time.querySelector(".visually-hidden")?.textContent ?? null, opacity: getComputedStyle(time).opacity, box: r(time),
      hidden: [...time.querySelectorAll(".hb-time__v, .hb-time__cap")].map((e) => e.getAttribute("aria-hidden")), dueColor: time.querySelector(".hb-time__due") ? getComputedStyle(time.querySelector(".hb-time__due")).color : null } : null,
    bar: bar ? (() => { const tr = bar.querySelector(".hb-shift__track").getBoundingClientRect(), at = (e) => (e ? Math.round(((e.getBoundingClientRect().left + e.getBoundingClientRect().width / 2 - tr.left) / tr.width) * 1000) / 1000 : null);
      const seg = bar.querySelector(".hb-shift__seg"), now = bar.querySelector(".hb-shift__now"), late = bar.querySelector(".hb-shift__late"), tick = bar.querySelector(".hb-shift__tick");
      const span = (e) => { if (!e) return null; const w = e.offsetWidth, l = e.offsetLeft, W = bar.querySelector(".hb-shift__track").offsetWidth; return [Math.round((l / W) * 1000) / 1000, Math.round(((l + w) / W) * 1000) / 1000]; };
      return { shown: shown(bar), state: bar.dataset.state, role: bar.getAttribute("role"), label: bar.getAttribute("aria-label"), box: r(bar), track: r(bar.querySelector(".hb-shift__track")),
        labels: [...bar.querySelectorAll(".hb-shift__label")].map((e) => [e.textContent, getComputedStyle(e).fontSize]), seg: span(seg), late: span(late), tick: at(tick), now: at(now),
        segAnim: seg ? tim(seg.getAnimations()[0]) : null, segOrigin: seg ? getComputedStyle(seg).transformOrigin : null, segOpacity: seg ? Number(getComputedStyle(seg).opacity) : null,
        nowColor: now ? getComputedStyle(now).backgroundColor : null, ring: now ? [getComputedStyle(now, "::after").animationName, getComputedStyle(now, "::after").animationDuration] : null,
        nowAnim: now ? tim(now.getAnimations({ subtree: true })[0]) : null, lateBg: late ? getComputedStyle(late).backgroundImage.slice(0, 40) : null }; })() : null,
    ring: Boolean(h.querySelector(".hb-ring, .hb-ring__glint, .hb-ring__tick")), moment: h.hasAttribute("data-moment"),
    running: h.getAnimations({ subtree: true }).filter((a) => a.playState === "running").map((a) => a.animationName ?? a.transitionProperty),
  };
});
// ---------------------------------------------------------------- pixels ----------------------------------------------------------------
function pngPixels(buf) {
  let p = 8, w = 0, h = 0, type = 6; const idat = [];
  while (p < buf.length) { const len = buf.readUInt32BE(p), kind = buf.toString("ascii", p + 4, p + 8), data = buf.subarray(p + 8, p + 8 + len);
    if (kind === "IHDR") { w = data.readUInt32BE(0); h = data.readUInt32BE(4); type = data[9]; } else if (kind === "IDAT") idat.push(data); else if (kind === "IEND") break; p += 12 + len; }
  const bpp = type === 6 ? 4 : 3, raw = zlib.inflateSync(Buffer.concat(idat)), stride = w * bpp, out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? out[y * stride + x - bpp] : 0, b = y ? out[(y - 1) * stride + x] : 0, c = x >= bpp && y ? out[(y - 1) * stride + x - bpp] : 0;
      const pa = Math.abs(b - c), pb = Math.abs(a - c), pc = Math.abs(a + b - 2 * c), pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      out[y * stride + x] = (src[x] + [0, a, b, (a + b) >> 1, pr][f]) & 255;
    }
  }
  return { w, h, bpp, px: out };
}
// the share of pixels that changed (any channel by more than 8 of 255)
function pixelDiff(a, b) {
  const A = pngPixels(a), B = pngPixels(b);
  if (A.w !== B.w || A.h !== B.h) return 1;
  let n = 0;
  for (let i = 0; i < A.px.length; i += A.bpp) if (Math.abs(A.px[i] - B.px[i]) > 8 || Math.abs(A.px[i + 1] - B.px[i + 1]) > 8 || Math.abs(A.px[i + 2] - B.px[i + 2]) > 8) n++;
  return Math.round((n / (A.w * A.h)) * 10000) / 10000;
}
const parse = (c) => { const x = String(c).match(/color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)/); return x ? [x[1] * 255, x[2] * 255, x[3] * 255].map(Math.round) : (String(c).match(/[\d.]+/g) ?? []).slice(0, 3).map(Number); };
const lumOf = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
// the words' worst contrast (the greeting by default): the words hidden, every loop stopped at four points of its cycle, the brightest pixel
// under the words; for the shift bar's labels and the worked time, the element named (sel) and the ink of its words (inkSel); the labels'
// text only is hidden (how: color transparent), so their own backing counts
async function greetingContrast(t, sel = "#dash-greeting", hide = "#dash-hello h1, #dash-hello .dh-wave", inkSel = sel, how = "visibility: hidden") {
  const box = await t.evaluate(([sel, hide, inkSel, how]) => {
    const e = document.querySelector(sel); if (!e) return null;
    const ink = getComputedStyle(document.querySelector(inkSel)).color;   // read before the words are hidden
    const s = document.createElement("style"); s.id = "probe-hide"; s.textContent = `${hide} { ${how} !important; }`; document.head.append(s);
    const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height, ink };
  }, [sel, hide, inkSel, how]);
  if (!box) return null;
  let worst = 0;
  for (const k of [0, 0.25, 0.5, 0.75]) {
    await t.evaluate((k) => { for (const a of document.querySelector("#dash-hello").getAnimations({ subtree: true })) { const d = a.effect.getTiming().duration; if (a.effect.getTiming().iterations === Infinity) { a.pause(); a.currentTime = k * d; } else a.finish(); } }, k);
    await t.waitForTimeout(60);
    const img = pngPixels(await t.screenshot({ clip: { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) } }));
    for (let i = 0; i < img.px.length; i += img.bpp) worst = Math.max(worst, lumOf([img.px[i], img.px[i + 1], img.px[i + 2]]));
  }
  await t.evaluate(() => { document.querySelector("#probe-hide")?.remove(); for (const a of document.querySelector("#dash-hello").getAnimations({ subtree: true })) if (a.playState === "paused") a.play(); });
  const ink = lumOf(parse(box.ink));
  if (box.ink.includes("/") || /rgba\(/.test(box.ink)) return 0;   // a see-through ink is not measured here
  return Math.round(((Math.max(ink, worst) + 0.05) / (Math.min(ink, worst) + 0.05)) * 100) / 100;
}
const showPeriod = (t, p) => t.evaluate((p) => { const h = document.querySelector("#dash-hello"), au = h.querySelector(".hb-aurora"); h.dataset.period = p; au.dataset.period = p;
  for (const s of au.querySelectorAll(".hb-set")) { s.style.transition = "none"; s.classList.toggle("is-on", s.dataset.set === p); } }, p);
const PERIODS = ["morning", "day", "evening", "night"];

// ---------------------------------------------------------------- V. the aurora ----------------------------------------------------------------
if (ONLY.includes("V")) {
  console.log("\n--- V. The aurora ---");
  const n = await make("emp");
  await go(n, LANDING.emp, 900);
  const b = await banner(n.t);
  check("V1", "three fields flow in 10, 13 and 16 s loops (hb-flow-a, b, c), endless", j(b.flow) === j([["hb-flow-a", 10000, Infinity], ["hb-flow-b", 13000, Infinity], ["hb-flow-c", 16000, Infinity]]), j(b.flow));
  // the travel: the keyframes' horizontal move (a percent of the field's own width) times the field's width, against the banner's width
  const travel = await n.t.evaluate(() => {
    const h = document.querySelector("#dash-hello"), W = h.getBoundingClientRect().width;
    return [...h.querySelectorAll(".hb-set.is-on .hb-field")].map((f) => {
      const a = f.getAnimations()[0]; if (!a) return null;
      const xs = a.effect.getKeyframes().map((k) => Number((String(k.transform).match(/translate(?:3d)?\(\s*(-?[\d.]+)%/) ?? [])[1])).filter(Number.isFinite);
      return xs.length ? Math.round(((Math.max(...xs) - Math.min(...xs)) / 100) * f.offsetWidth / W * 100) : null;
    });
  });
  check("V2", "each field travels about 35 percent of the banner's width (30 to 42)", travel.length === 3 && travel.every((v) => v !== null && v >= 30 && v <= 42), j(travel));
  // the colour strength: each field's centre colour (its alpha) times its lowest keyframe opacity, in every part of the day
  const strength = await n.t.evaluate(() => {
    const alpha = (bg) => { const m = String(bg).match(/(rgba?|color)\(([^()]*)\)/); if (!m) return null; const s = m[2]; const slash = s.split("/")[1]; if (slash) return Number(slash.trim().replace("%", "")) / (slash.includes("%") ? 100 : 1); const parts = s.split(","); return parts.length === 4 ? Number(parts[3]) : 1; };
    return [...document.querySelectorAll("#dash-hello .hb-field")].map((f) => {
      const a = f.getAnimations()[0], lo = a ? Math.min(...a.effect.getKeyframes().map((k) => (k.opacity === undefined ? 1 : Number(k.opacity)))) : 1;
      return [f.parentNode.dataset.set, f.className.split("--")[1], Math.round(alpha(getComputedStyle(f).backgroundImage) * lo * 100) / 100];
    });
  });
  check("V3", "colour strength at least 0.8 before the scrim: every field of every part of the day (its centre colour times its lowest opacity)", strength.length === 12 && strength.every(([, , v]) => v >= 0.8), j(strength));
  await n.ctx.close();
  // the greeting's contrast in every part of the day, light and dark, before and after the check-in, at 1280 and 412
  const cs = [], tc = [], bc = [];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const h = await make("emp", { width, theme });
    await go(h, LANDING.emp, 900);
    for (const state of ["due", "in"]) {
      if (state === "in") await checkIn(h);
      for (const p of PERIODS) {
        await showPeriod(h.t, p); await sleep(h.t, 80);
        cs.push([width, theme, state, p, await greetingContrast(h.t)]);
        if (state === "in") tc.push([width, theme, state, p, await greetingContrast(h.t, "#dash-hello .hb-time__v", "#dash-hello .hb-time__v, #dash-hello .hb-time__cap"), await greetingContrast(h.t, "#dash-hello .hb-time__cap", "#dash-hello .hb-time__v, #dash-hello .hb-time__cap")]);
        for (const end of ["start", "end"]) bc.push([width, theme, state, p, end, await greetingContrast(h.t, `#dash-hello .hb-shift__label--${end}`, "#dash-hello .hb-shift__label", `#dash-hello .hb-shift__label--${end}`, "color: transparent")]);
      }
    }
    await h.ctx.close();
  }
  console.log("   the greeting's contrast (lowest of the loops at four points):");
  for (const p of PERIODS) console.log(`   ${p.padEnd(8)} ${["light", "dark"].map((th) => `${th}: ${Math.min(...cs.filter((r) => r[3] === p && r[1] === th).map((r) => r[4]))}`).join("   ")}`);
  check("V4", "the greeting keeps 4.5:1 in every part of the day, light and dark, before and after the check-in, at 1280 and 412", cs.length === 32 && cs.every((r) => r[4] >= 4.5), j(cs.filter((r) => r[4] < 4.6)));
  console.log(`   the worked time's lowest: ${Math.min(...tc.flatMap((r) => [r[4], r[5]]))}; the shift bar's labels' lowest: ${Math.min(...bc.map((r) => r[5]))}`);
  check("V6", "the worked time (\"0h 00m\" and \"worked today\") and the shift bar's labels keep 4.5:1 in every part of the day, light and dark, at 1280 and 412 (Round C, block 1)",
    tc.length === 16 && tc.every((r) => r[4] >= 4.5 && r[5] >= 4.5) && bc.length === 64 && bc.every((r) => r[5] >= 4.5), j([...tc.filter((r) => r[4] < 4.6 || r[5] < 4.6), ...bc.filter((r) => r[5] < 4.6)]));
}

// ---------------------------------------------------------------- L. the rising lights ----------------------------------------------------------------
if (ONLY.includes("L")) {
  console.log("\n--- L. The rising lights ---");
  const n = await make("emp");
  await go(n, LANDING.emp, 300);
  const b = await banner(n.t);
  const L = b.lights;
  const frames = await n.t.evaluate(() => { const a = document.querySelector("#dash-hello .hb-light")?.getAnimations()[0]; return a ? a.effect.getKeyframes().map((k) => [k.offset, k.opacity, k.transform]) : []; });
  const ink = await n.t.evaluate(() => getComputedStyle(document.querySelector("#dash-hello .hb-light")).backgroundImage);
  check("L1", "twelve soft dots of 3 to 7 px, white at most 0.6 opacity, rising (keyframes of transform and opacity) and fading out",
    L.length === 12 && L.every((l) => l.shown && l.w >= 3 && l.w <= 7 && l.w === l.h && l.anim?.[0] === "hb-rise") && Math.max(...frames.map((f) => Number(f[1]))) <= 0.6 && Number(frames.at(-1)?.[1]) === 0
      && /translate(?:Y|3d)?\((?:0px, )?-\d+px/.test(String(frames.at(-1)?.[2])) && /radial-gradient/.test(ink) && j(parse(ink.replace(/^radial-gradient\(closest-side, /, ""))) === j([255, 255, 255]), j({ L: L.slice(0, 3), frames, ink: ink.slice(0, 80) }));
  check("L2", "5 to 9 s each, staggered with negative delays: already moving on the first paint", L.every((l) => l.anim[1] >= 5000 && l.anim[1] <= 9000 && l.anim[2] === Infinity && l.delay < 0 && l.progress > 0) && new Set(L.map((l) => l.delay)).size === 12, j(L.map((l) => [l.anim?.[1], l.delay, l.progress && Math.round(l.progress * 100) / 100])));
  // they start at the bottom edge
  const start = await n.t.evaluate(() => { const h = document.querySelector("#dash-hello"), H = h.getBoundingClientRect(); return [...h.querySelectorAll(".hb-light")].map((l) => { const a = l.getAnimations()[0]; a.pause(); a.currentTime = a.effect.getTiming().delay; const r = l.getBoundingClientRect(); a.play(); return Math.round(r.bottom - H.bottom); }); });
  check("L3", "each rises from the bottom edge", start.every((d) => d >= 0 && d <= 10), j(start));
  await checkIn(n);
  await checkOut(n);
  const out = await banner(n.t);
  check("L4", "once the day is done (checked out) only four show, slower (9 to 16.2 s)", out.state === "out" && out.lights.filter((l) => l.shown).length === 4 && out.lights.filter((l) => l.shown).every((l) => l.anim[1] >= 9000 && l.anim[1] <= 16200), j(out.lights.map((l) => [l.shown, l.anim?.[1]])));
  check("V5", "checked out: the aurora slows to a drift (40, 50, 60 s)", j(out.flow.map((f) => f?.[1])) === j([40000, 50000, 60000]), j(out.flow));
  await n.ctx.close();
}

// ---------------------------------------------------------------- B. the shift bar ----------------------------------------------------------------
if (ONLY.includes("B")) {
  console.log("\n--- B. The shift bar (Round C, block 1) ---");
  const { shiftBarGeometry } = await import(new URL("file:///" + path.resolve(ROOT, "app/src/ui/shiftBar.js").replace(/\\/g, "/")).href);
  const near = (a, b, tol = 0.006) => a !== null && a !== undefined && b !== null && Math.abs(a - b) <= tol;
  const pair = (a, b, tol) => Array.isArray(a) && near(a[0], b[0], tol) && near(a[1], b[1], tol);
  const DAY = { shiftStart: "09:30", shiftEnd: "18:30" }, NIGHT = { shiftStart: "22:00", shiftEnd: "07:00", crossesMidnight: true };
  const M = (hm) => { const [h, m] = hm.split(":").map(Number); return h * 60 + m; };
  // [case, day, minute, worked, want]
  const cases = [
    ["0 min (checked in at 10:00, now 10:00)", { ...DAY, checkIn: "10:00" }, M("10:00"), 0, { state: "in", late: [0, 30 / 540], seg: [30 / 540, 30 / 540], cin: 30 / 540, now: 30 / 540, sentence: "0 hours 0 minutes worked; shift 9:30 to 18:30" }],
    ["mid-day (in at 10:00, now 14:00)", { ...DAY, checkIn: "10:00" }, M("14:00"), 240, { state: "in", late: [0, 30 / 540], seg: [30 / 540, 270 / 540], cin: 30 / 540, now: 270 / 540, sentence: "4 hours 0 minutes worked; shift 9:30 to 18:30" }],
    ["a full day (in at 9:30, now 18:30)", { ...DAY, checkIn: "09:30" }, M("18:30"), 540, { state: "in", late: null, seg: [0, 1], cin: 0, now: 1 }],
    ["past the end (in at 9:30, now 20:00): held at the end", { ...DAY, checkIn: "09:30" }, M("20:00"), 630, { state: "in", late: null, seg: [0, 1], cin: 0, now: 1 }],
    ["over midnight (Night 22:00 to 7:00, in at 22:40, now 2:00)", { ...NIGHT, checkIn: "22:40" }, M("02:00"), 200, { state: "in", late: [0, 40 / 540], seg: [40 / 540, 240 / 540], cin: 40 / 540, now: 240 / 540, start: "22:00", end: "7:00", sentence: "3 hours 20 minutes worked; shift 22:00 to 7:00" }],
    ["over midnight, checked out at 7:10", { ...NIGHT, checkIn: "22:40", checkOut: "07:10" }, M("07:30"), 510, { state: "out", seg: [40 / 540, 1], now: null }],
    ["a late check-in (11:00, now 11:28)", { ...DAY, checkIn: "11:00" }, M("11:28"), 28, { state: "in", late: [0, 90 / 540], seg: [90 / 540, 118 / 540], cin: 90 / 540, now: 118 / 540, sentence: "0 hours 28 minutes worked; shift 9:30 to 18:30" }],
    ["an early check-in (9:10): no late part, the segment from the start", { ...DAY, checkIn: "09:10" }, M("10:00"), 50, { state: "in", late: null, seg: [0, 30 / 540], cin: 0, now: 30 / 540 }],
    ["before a check-in at 8:00: only the NOW dot, at the start", DAY, M("08:00"), 0, { state: "due", late: null, seg: null, cin: null, now: 0, sentence: "Not checked in yet; shift 9:30 to 18:30" }],
    ["before a check-in at 12:00", DAY, M("12:00"), 0, { state: "due", seg: null, now: 150 / 540 }],
    ["checked out (in 10:00, out 17:00): no dot", { ...DAY, checkIn: "10:00", checkOut: "17:00" }, M("17:30"), 420, { state: "out", late: [0, 30 / 540], seg: [30 / 540, 450 / 540], cin: 30 / 540, now: null, sentence: "7 hours 0 minutes worked; shift 9:30 to 18:30" }],
  ];
  const bad = [];
  for (const [name, day, minute, worked, want] of cases) {
    const g = shiftBarGeometry(day, minute, worked);
    const ok = g && g.state === want.state && (want.seg === null ? g.seg === null : pair(g.seg, want.seg, 0.0002)) && ("late" in want ? (want.late === null ? g.late === null : pair(g.late, want.late, 0.0002)) : true)
      && ("cin" in want ? (want.cin === null ? g.cin === null : near(g.cin, want.cin, 0.0002)) : true) && (want.now === null ? g.now === null : near(g.now, want.now, 0.0002))
      && (!want.sentence || g.sentence === want.sentence) && (!want.start || (g.start === want.start && g.end === want.end));
    if (!ok) bad.push([name, g]);
  }
  check("B1", `the geometry (ui/shiftBar.js), ${cases.length} cases: 0 min, mid-day, a full day, past the end, over midnight (in and out), a late and an early check-in, before a check-in, after the check-out`, bad.length === 0, j(bad));
  // on the page: before a check-in (10:00): the labels, only the amber NOW dot where the office time is
  const n = await make("emp", { width: 1280 });
  await go(n, LANDING.emp, 900);
  const due = (await banner(n.t)).bar;
  check("B2", "before a check-in (10:00): under the chips, \"9:30\" and \"18:30\" at its ends (11 px), only the amber NOW dot at 10:00 (0.056 of the shift); role img, \"Not checked in yet; shift 9:30 to 18:30\"",
    due && due.shown && due.state === "due" && due.role === "img" && due.label === "Not checked in yet; shift 9:30 to 18:30" && j(due.labels) === j([["9:30", "11px"], ["18:30", "11px"]])
      && due.seg === null && due.late === null && due.tick === null && near(due.now, 30 / 540, 0.01) && j(parse(due.nowColor)) === j([255, 196, 107]) && j(due.ring) === j(["hb-now", "2s"]), j(due));
  const under = await n.t.evaluate(() => { const c = document.querySelector("#dash-hello .dh-hero__meta").getBoundingClientRect(), b = document.querySelector("#dash-shiftbar").getBoundingClientRect(); return b.top >= c.bottom - 1; });
  // the height it adds: the banner with and without it
  const added = await n.t.evaluate(() => { const h = document.querySelector("#dash-hello"), b = document.querySelector("#dash-shiftbar"), spot = [b.parentNode, b.nextSibling]; const before = h.getBoundingClientRect().height; b.remove(); const after = h.getBoundingClientRect().height; spot[0].insertBefore(b, spot[1]); return Math.round((before - after) * 10) / 10; });
  check("B3", "it sits under the chips line, 6 px high, and adds 20 px of height at most", under && due.track.h === 6 && added <= 20, j({ under, track: due.track, added }));
  // checked in at 10:00 (30 minutes late): the segment draws in from the check-in; the late minutes striped; the tick
  await checkIn(n);
  const inn = (await banner(n.t)).bar;
  check("B4", "checked in at 10:00 (late): the late minutes striped from 9:30 to the tick at 10:00, the segment from the tick (0 min: no length yet), the white NOW dot on it; it drew in once (hb-seg, 900 ms, scaleX from the left)",
    inn && inn.state === "in" && pair(inn.late, [0, 30 / 540]) && /repeating-linear-gradient/.test(inn.lateBg) && near(inn.tick, 30 / 540) && pair(inn.seg, [30 / 540, 30 / 540]) && near(inn.now, 30 / 540, 0.01)
      && j(inn.segAnim) === j(["hb-seg", 900, 1]) && /^0px /.test(inn.segOrigin) && j(parse(inn.nowColor)) === j([255, 255, 255]) && inn.label === "0 hours 0 minutes worked; shift 9:30 to 18:30", j(inn));
  // mid-day: the page opens at 14:00
  await n.ctx.clock.setFixedTime(new Date(`${VIEW}T14:00:00+05:30`));
  await go(n, LANDING.emp, 1100);
  const mid = (await banner(n.t)).bar;
  check("B5", "at 14:00 the segment runs from 10:00 to the NOW dot at 14:00 (0.056 to 0.5 of the shift); \"4 hours 0 minutes worked; shift 9:30 to 18:30\"",
    mid && pair(mid.seg, [30 / 540, 0.5]) && near(mid.now, 0.5, 0.01) && near(mid.tick, 30 / 540, 0.01) && mid.label === "4 hours 0 minutes worked; shift 9:30 to 18:30", j(mid));
  await n.t.screenshot({ path: path.join(SHOTS, "B-bar-mid-1280-light.png"), clip: { x: mid.box.x - 20, y: mid.box.y - 60, width: Math.min(1240, mid.box.w + 40), height: 100 } });
  // checked out: muted, no dot
  await checkOut(n);
  const out = (await banner(n.t)).bar;
  check("B6", "checked out at 17:00: the segment muted (10:00 to 17:00), no NOW dot", out && out.state === "out" && pair(out.seg, [30 / 540, 450 / 540]) && out.now === null && out.segOpacity < 1 && out.label === "7 hours 0 minutes worked; shift 9:30 to 18:30", j(out));
  await n.ctx.close();
  // once a minute
  const mn = await make("emp", { install: true });
  await go(mn, LANDING.emp, 700); await checkIn(mn);
  const m0 = (await banner(mn.t)).bar; await mn.t.clock.runFor(61000); await sleep(mn.t, 150); const m1 = (await banner(mn.t)).bar;
  await mn.ctx.close();
  check("B7", "while checked in it moves once a minute (the segment's end and the NOW dot one minute on)", m0 && m1 && Number(m1.seg?.[1]) > Number(m0.seg?.[1]) && Number(m1.now) > Number(m0.now) && m1.label === "0 hours 1 minute worked; shift 9:30 to 18:30", j([m0?.seg, m0?.now, m1?.seg, m1?.now, m1?.label]));
  // a night shift on the page: in at 22:40, the page at 23:30
  const nt = await make("emp", { clock: `${VIEW}T22:40:00+05:30`, store: FX.night });
  await go(nt, LANDING.emp, 900);
  const ndue = (await banner(nt.t)).bar;
  await checkIn(nt);
  await nt.ctx.clock.setFixedTime(new Date(`${VIEW}T23:30:00+05:30`));
  await go(nt, LANDING.emp, 1100);
  const nin = (await banner(nt.t)).bar;
  await nt.ctx.close();
  check("B8", "a night shift (22:00 to 7:00): \"22:00\" and \"7:00\" at the ends; in at 22:40, at 23:30 the segment 40 to 90 minutes into the 9 hours",
    ndue && j(ndue.labels.map((l) => l[0])) === j(["22:00", "7:00"]) && nin && nin.state === "in" && near(nin.tick, 40 / 540, 0.01) && pair(nin.seg, [40 / 540, 90 / 540]) && near(nin.now, 90 / 540, 0.01), j({ ndue, nin }));
  // a day off: no bar
  const off = await make("emp", { clock: "2026-12-26T10:00:00+05:30" });
  await go(off, LANDING.emp, 700);
  const sat = await off.t.evaluate(() => [document.querySelector("#dash-today")?.textContent ?? null, Boolean(document.querySelector("#dash-shiftbar"))]);
  await off.ctx.close();
  check("B9", "a day off (Saturday 26 December): no shift bar", /Weekly off|Holiday|On leave/.test(sat[0] ?? "") && sat[1] === false, j(sat));
  // a phone: full width, labels 10 px, no sideways scroll
  const ph = [];
  for (const state of ["due", "in"]) {
    const p = await make("emp", { width: 412 });
    await go(p, LANDING.emp, 900);
    if (state === "in") await checkIn(p);
    const b = (await banner(p.t)).bar;
    ph.push([state, b?.labels, await p.t.evaluate(() => { const b = document.querySelector("#dash-shiftbar").getBoundingClientRect(), m = document.querySelector("#dash-hello .dh-hero__main").getBoundingClientRect(), H = document.querySelector("#dash-hello").getBoundingClientRect();
      return { full: Math.abs(b.width - m.width) <= 1, inside: b.left >= H.left && b.right <= H.right, wide: document.scrollingElement.scrollWidth > document.documentElement.clientWidth + 1 }; }), b?.now]);
    if (state === "in") await p.t.locator("#dash-hello").screenshot({ path: path.join(SHOTS, "B-bar-in-412-light.png") });
    await p.ctx.close();
  }
  check("B10", "on a phone (412): the bar the column's full width, labels 10 px, inside the banner, no sideways scroll", ph.every(([, labels, r, now]) => labels?.every(([, f]) => f === "10px") && r.full && r.inside && !r.wide && now !== null), j(ph));
  // print: none
  const pr = await make("emp"); await go(pr, LANDING.emp, 700); await pr.t.emulateMedia({ media: "print" }); await sleep(pr.t, 100);
  const printed = await pr.t.evaluate(() => getComputedStyle(document.querySelector("#dash-shiftbar")).display);
  await pr.ctx.close();
  check("B11", "none in print; the live clock is gone (no .hb-clock)", printed === "none" && !fs.readFileSync(path.join(ROOT, "app", "src", "ui", "heroBanner.jsx"), "utf8").includes("hb-clock"), printed);
}

// ---------------------------------------------------------------- W. the worked time ----------------------------------------------------------------
if (ONLY.includes("W")) {
  console.log("\n--- W. The worked time ---");
  const n = await make("emp");
  await go(n, LANDING.emp, 900);
  const due = await banner(n.t);
  check("W1", "not checked in yet: \"Not checked in yet\" in amber at the right end of the greeting row (no 0h 00m); the hours ring gone",
    due.time && due.time.state === "due" && due.time.due === "Not checked in yet" && !/0h/.test(due.time.text) && j(parse(due.time.dueColor)) === j([255, 196, 107]) && !due.ring, j(due.time));
  const row = await n.t.evaluate(() => { const h = document.querySelector("#dash-greeting").getBoundingClientRect(), t = document.querySelector("#dash-hello .hb-time").getBoundingClientRect(), head = document.querySelector("#dash-hello .dh-hero__head");
    const before = head.getBoundingClientRect().height, el = head.querySelector(".hb-time"), nx = el.nextSibling; el.remove(); const after = head.getBoundingClientRect().height; head.insertBefore(el, nx);
    return { right: Math.round(head.getBoundingClientRect().right - t.right), beside: t.left >= h.right, mid: Math.abs((t.top + t.bottom) / 2 - (h.top + h.bottom) / 2) < 6, same: before === after, ellipsis: document.querySelector("#dash-greeting").scrollWidth > document.querySelector("#dash-greeting").clientWidth }; });
  check("W2", "at the right end of the greeting row, beside it and on its middle, taking no height; the greeting not cut", row.right === 0 && row.beside && row.mid && row.same && !row.ellipsis, j(row));
  // the check-in moment: one ripple from the button, the numbers flash once; no glint, no tick
  await n.t.click("#check-in-btn"); await sleep(n.t, 120);
  const moment = await n.t.evaluate(() => { const h = document.querySelector("#dash-hello"), v = h.querySelector(".hb-time__v"), b = h.querySelector(".ci-button"); const a = v?.getAnimations()[0];
    return { on: h.hasAttribute("data-moment"), flash: a ? [a.animationName, a.effect.getTiming().duration, a.effect.getTiming().iterations] : null, ripple: b ? getComputedStyle(b, "::before").animationName : null, ring: Boolean(h.querySelector(".hb-ring, .hb-ring__glint, .hb-ring__tick")) }; });
  await sleep(n.t, 1300);
  const inn = await banner(n.t);
  check("W3", "the check-in moment: one ripple from the button and the numbers flash once (hb-flash, 900 ms, opacity); then it rests at 0h 00m worked today",
    moment.on && j(moment.flash) === j(["hb-flash", 900, 1]) && moment.ripple === "hb-ripple" && !moment.ring && !inn.moment && inn.time?.v === "0h 00m" && inn.time.cap === "worked today" && !inn.running.includes("hb-flash"), j({ moment, time: inn.time }));
  // later: the page opens with 3 h worked, the numbers count up once
  await n.ctx.clock.setFixedTime(new Date(`${VIEW}T13:00:00+05:30`));
  await n.t.goto(N + "/pages/" + LANDING.emp);
  const seen = await n.t.evaluate(() => new Promise((done) => { const s = []; const t0 = performance.now(); const step = () => { const r = document.querySelector("#dash-hello .hb-time__v"); if (r && s.at(-1) !== r.textContent) s.push(r.textContent); if (performance.now() - t0 < 1600) requestAnimationFrame(step); else done(s); }; requestAnimationFrame(step); }));
  const mins = (s) => { const x = String(s).match(/(\d+)h (\d+)m/); return x ? Number(x[1]) * 60 + Number(x[2]) : NaN; };
  check("W4", "the numbers count up once on the first draw, to 3h 00m", seen.length >= 3 && seen.at(-1) === "3h 00m" && mins(seen[0]) < 180 && seen.every((s, i, a) => i === 0 || mins(s) >= mins(a[i - 1])), j(seen));
  const look = await n.t.evaluate(() => { const v = document.querySelector("#dash-hello .hb-time__v"), b = v.querySelector("b"), i = v.querySelector("i"), cap = document.querySelector("#dash-hello .hb-time__cap"), s = (e) => getComputedStyle(e);
    return { b: [s(b).fontSize, s(b).fontWeight, s(v).fontVariantNumeric], i: [s(i).fontSize, s(i).opacity], cap: cap.textContent, sr: document.querySelector("#dash-hello .hb-time .visually-hidden")?.textContent, hidden: [v.getAttribute("aria-hidden"), cap.getAttribute("aria-hidden")] }; });
  check("W5", "\"3h 00m\": the numbers 28 px, weight 600, tabular; h and m 13 px at 70 percent; \"worked today\" under it; one sentence for screen readers, the visible text aria-hidden",
    j(look.b) === j(["28px", "600", "tabular-nums"]) && j(look.i) === j(["13px", "0.7"]) && look.cap === "worked today" && look.sr === "3 hours 0 minutes worked today" && j(look.hidden) === j(["true", "true"]), j(look));
  await n.ctx.close();
  // once a minute while checked in
  const mn = await make("emp", { install: true });
  await go(mn, LANDING.emp, 700); await checkIn(mn);
  const a = (await banner(mn.t)).time; await mn.t.clock.runFor(61000); await sleep(mn.t, 100); const z = (await banner(mn.t)).time;
  await mn.ctx.close();
  check("W6", "while checked in it follows the office minute (0h 00m -> 0h 01m)", a?.v === "0h 00m" && z?.v === "0h 01m" && z.worked === a.worked + 1 && z.sr === "0 hours 1 minute worked today", j([a, z]));
  // checked out: the day's total, muted
  const o = await make("emp");
  await go(o, LANDING.emp, 700); await checkIn(o); await checkOut(o);
  const out = await banner(o.t);
  await o.ctx.close();
  check("W7", "checked out (5:00 PM): the day's total (7h 00m), muted, \"worked today\"", out.time?.state === "out" && out.time.v === "7h 00m" && out.time.cap === "worked today" && Number(out.time.opacity) < 1, j(out.time));
  // a day off: nothing
  const off = await make("emp", { clock: "2026-12-26T10:00:00+05:30" });
  await go(off, LANDING.emp, 700);
  const sat = await off.t.evaluate(() => [document.querySelector("#dash-today")?.textContent ?? null, Boolean(document.querySelector("#dash-hello .hb-time"))]);
  await off.ctx.close();
  check("W8", "on a day off nothing shows (Saturday 26 December)", /Weekly off|Holiday|On leave/.test(sat[0] ?? "") && sat[1] === false, j(sat));
  // a phone: under the greeting, the same style, no sideways scroll
  const ph = [];
  for (const state of ["due", "in"]) {
    const p = await make("emp", { width: 412 });
    await go(p, LANDING.emp, 700);
    if (state === "in") await checkIn(p);
    ph.push([state, await p.t.evaluate(() => { const h = document.querySelector("#dash-greeting").getBoundingClientRect(), t = document.querySelector("#dash-hello .hb-time"), r = t.getBoundingClientRect(), H = document.querySelector("#dash-hello").getBoundingClientRect();
      return { under: r.top >= h.bottom - 1, left: Math.round(r.left - h.left), inside: r.right <= H.right, size: t.querySelector(".hb-time__v b") ? getComputedStyle(t.querySelector(".hb-time__v b")).fontSize : getComputedStyle(t.querySelector(".hb-time__due")).fontSize,
        height: Math.round(H.height), wide: document.scrollingElement.scrollWidth > document.documentElement.clientWidth + 1 }; })]);
    await p.ctx.close();
  }
  check("W9", "on a phone (412) it sits under the greeting in the same style, inside the banner, no sideways scroll; the banner before a check-in within 380 px",
    ph.every(([, r]) => r.under && Math.abs(r.left) <= 2 && r.inside && !r.wide) && ph[0][1].size === "13px" && ph[1][1].size === "28px" && ph[0][1].height <= 380, j(ph));
}

// ---------------------------------------------------------------- M. motion ----------------------------------------------------------------
if (ONLY.includes("M")) {
  console.log("\n--- M. Motion ---");
  // with motion on the banner's pixels differ between 0 s and 4 s; with reduced motion they are identical
  const diffs = [];
  for (const [label, opt] of [["motion on", {}], ["device reduce", { reduced: true }], ["Always reduce", { prefs: { motion: "reduce" } }]]) {
    const n = await make("emp", { width: 1280, ...opt });
    await go(n, LANDING.emp, 1200);
    const el = n.t.locator("#dash-hello");
    const a = await el.screenshot(); await sleep(n.t, 4000); const b = await el.screenshot();
    diffs.push([label, pixelDiff(a, b)]);
    if (label === "motion on") { fs.writeFileSync(path.join(SHOTS, "M-0s.png"), a); fs.writeFileSync(path.join(SHOTS, "M-4s.png"), b); }
    await n.ctx.close();
  }
  console.log(`   the banner's pixels changed between 0 s and 4 s: ${diffs.map(([l, d]) => `${l} ${(d * 100).toFixed(2)}%`).join(", ")}`);
  check("M1", "with motion on the banner's pixels differ between 0 s and 4 s (at least 5 percent of them)", diffs[0][1] >= 0.05, j(diffs));
  check("M2", "with reduced motion (the device's, and the Always reduce choice) they are identical", diffs[1][1] === 0 && diffs[2][1] === 0, j(diffs));
  // a hidden tab rests every loop
  const n = await make("emp", { width: 1440 });
  await go(n, LANDING.emp, 900);
  await n.t.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
  await sleep(n.t, 150);
  const paused = await n.t.evaluate(() => [document.documentElement.hasAttribute("data-tab-hidden"), document.querySelector("#dash-hello").getAnimations({ subtree: true }).filter((a) => a.effect.getTiming().iterations === Infinity).map((a) => [a.animationName, a.playState])]);
  const names = new Set(paused[1].map(([a]) => a));
  check("M3", "a hidden tab rests every loop: the aurora, the lights, the shift bar's NOW ring and the button's breathe (paused)", paused[0] && ["hb-flow-a", "hb-rise", "hb-now", "hb-breathe"].every((x) => names.has(x)) && paused[1].every(([, s]) => s === "paused"), j(paused));
  await n.t.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
  await sleep(n.t, 150);
  const again = await n.t.evaluate(() => document.querySelector("#dash-hello").getAnimations({ subtree: true }).filter((a) => a.effect.getTiming().iterations === Infinity && a.playState !== "running").length);
  const pressed = await n.t.evaluate(() => [...document.querySelectorAll("#dash-hello button, #dash-hello a")].map((b) => getComputedStyle(b).animationName).filter((a) => a !== "none"));
  await n.ctx.close();
  check("M4", "back on the tab they run again; no loop on a pressed element (every button and link of the banner: animation none)", again === 0 && pressed.length === 0, j({ again, pressed }));
  // reduced motion: nothing moves, the still frame is drawn (the shift bar with its segment at full length, the worked time at once)
  const rows = [];
  for (const opt of [{ reduced: true }, { prefs: { motion: "reduce" } }]) {
    const r = await make("emp", { width: 1440, clock: `${VIEW}T13:00:00+05:30`, ...opt });
    await go(r, LANDING.emp, 900);
    const b = await banner(r.t);
    await checkIn(r);
    const c = await banner(r.t);
    rows.push([opt.reduced ? "device" : "choice", b.running, b.bar?.shown && b.bar.now !== null, b.lights.every((l) => !l.anim), b.time?.due ?? b.time?.v, c.running.filter((x) => x !== "hb-flash" && x !== "hb-ripple"), c.bar?.segAnim, c.bar?.ring?.[0]]);
    await r.ctx.close();
  }
  check("M5", "under reduced motion (the device's and the Always reduce choice) nothing in the banner moves: no aurora, lights, NOW ring or breathe, and after a check-in the shift bar's segment is drawn at once; the bar and its NOW dot still drawn",
    rows.every(([, running, bar, still, , after, seg, ring]) => running.length === 0 && bar === true && still && after.length === 0 && seg === null && ring === "none"), j(rows));
  // keyframes: transform and opacity only
  const css = fs.readFileSync(path.join(ROOT, "app", "src", "design", "roundb.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const frames = [...css.matchAll(/@keyframes\s+(hb-[\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g)].map(([, name, body]) => [name, [...new Set([...body.matchAll(/([a-z-]+)\s*:/g)].map((x) => x[1]))]]);
  check("M6", "the banner's keyframes move transform and opacity only (hb-flow-a/b/c, hb-rise, hb-seg, hb-now, hb-flash, hb-ripple, hb-breathe, hb-glow; the clock's hb-sec gone)",
    j(frames.map(([n]) => n).sort()) === j(["hb-breathe", "hb-flash", "hb-flow-a", "hb-flow-b", "hb-flow-c", "hb-glow", "hb-now", "hb-ripple", "hb-rise", "hb-seg"]) && frames.every(([, p]) => p.every((x) => x === "transform" || x === "opacity")), j(frames));
}

// ---------------------------------------------------------------- G. the Settings line ----------------------------------------------------------------
if (ONLY.includes("G")) {
  console.log("\n--- G. Settings: the Motion line ---");
  const line = (t) => t.evaluate(() => document.querySelector("#ap-motion-state")?.textContent ?? null);
  const a = await make("emp"); await go(a, "account/appearance.html", 600);
  const on = await line(a.t);
  await a.t.locator("#ap-motion [role=radio]", { hasText: "Always reduce" }).click(); await sleep(a.t, 200);
  const mine = await line(a.t);
  const under = await a.t.evaluate(() => { const s = document.querySelector("#ap-motion .ds-segmented")?.getBoundingClientRect(), l = document.querySelector("#ap-motion-state").getBoundingClientRect(); return Boolean(s) && l.top >= s.bottom - 1; });
  await a.t.screenshot({ path: path.join(SHOTS, "G-settings-motion.png") });
  await a.t.locator("#ap-motion [role=radio]", { hasText: "Follow the device" }).click(); await sleep(a.t, 200);
  const back = await line(a.t);
  await a.ctx.close();
  const d = await make("emp", { reduced: true }); await go(d, "account/appearance.html", 600);
  const dev = await line(d.t);
  await d.ctx.close();
  // Settings > Appearance (an Admin's) has it too
  const s = await make("admin"); await go(s, "system/settings.html", 600);
  const inSettings = await s.t.evaluate(() => [...document.querySelectorAll("#settings-ap-motion-state")].map((e) => e.textContent));
  await s.ctx.close();
  check("G1", "one line under the Motion choice: \"Animations: On\"; \"Off by this setting\" with Always reduce; \"Off by your device\" when the device asks for reduced motion",
    on === "Animations: On" && mine === "Animations: Off by this setting" && back === "Animations: On" && dev === "Animations: Off by your device" && under, j({ on, mine, back, dev, under }));
  check("G2", "Settings > Appearance shows the same line", j(inSettings) === j(["Animations: On"]), j(inSettings));
}

// ---------------------------------------------------------------- S. screens ----------------------------------------------------------------
if (ONLY.includes("S")) {
  console.log("\n--- S. Screens ---");
  let made = 0, total = 0;
  const bad = [];
  const widths = (process.env.WIDTHS ?? "1440,1280,412").split(",").map(Number), themes = (process.env.THEMES ?? "light,dark").split(",");
  for (const width of widths) for (const theme of themes) {
    const n = await make("emp", { width, theme });
    await go(n, LANDING.emp, 1100);
    for (const state of ["due", "in", "out"]) {
      if (state === "in") await checkIn(n);
      if (state === "out") await checkOut(n);
      total++;
      if (await sideways(n.t)) bad.push(`${state} ${width} ${theme}`);
      try { await n.t.locator("#dash-hello").screenshot({ path: path.join(SHOTS, `S-banner-${state}-${width}-${theme}.png`) }); made++; } catch {}
    }
    await n.ctx.close();
  }
  console.log(`   screens: ${made} of ${total}`);
  check("S1", `the banner's screens made (${made} of ${total}: due, in and out at 1440, 1280 and 412, light and dark), no sideways scroll`, made === total && bad.length === 0, j(bad));
}

if (ONLY.includes("E")) check("E1", "no page or console error", errs.length === 0, errs.slice(0, 6).join(" | "));
await browser.close();
stop();
console.log(`\npassed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);