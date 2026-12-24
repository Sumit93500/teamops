// Round C's banner harness (bundled Chromium, headless): the check-in banner v3 (ui/heroBanner.jsx, design/roundb.css) and the worked
// time in place of the hours ring, read by meaning (attributes, computed styles, animations) and, for the motion and the contrast, by pixels.
// usage: node banner3.mjs <app dist> <repo root> <shots dir>   [ONLY=VLCWMGSE]
//   V  the aurora: three fields per part of the day in 10, 13 and 16 s loops (40, 50, 60 s once out), each travelling about 35 percent of
//      the banner's width, colour at 0.8 or more before the scrim; the greeting at 4.5:1 in every part of the day, light and dark (1280, 412)
//   L  the rising lights: twelve soft dots (3 to 7 px, at most 0.6) from the bottom edge, 5 to 9 s, already moving on the first paint; four,
//      slower, once out
//   C  the live clock: decorative (aria-hidden), about 84 px, twelve ticks, the hour and minute hands from the office time (again each
//      minute), the amber second hand turning once in 60 s from the current second; it covers nothing (the greeting, the worked time, the
//      chips, the buttons) and takes no room; none below 600 px or in print
//   W  the worked time: "0h 28m" at the right end of the greeting row, "worked today" under it; it counts up once; once a minute; "Not
//      checked in yet" in amber; muted after the check-out; nothing on a day off; under the greeting on a phone; one sentence for screen
//      readers; the check-in moment (one ripple, the numbers flash once; the ring's glint and tick gone)
//   M  motion: the banner's pixels differ between 0 s and 4 s with motion on and are identical with reduced motion (the device's and the
//      Reduce motion choice); a hidden tab rests every loop; keyframes of transform and opacity only; no loop on a pressed element
//   G  Settings > Appearance: one line under Motion with what is in effect ("Animations: On", "Off by your device", "Off by this setting")
//   S  the banner's screens: due, in and out at 1440, 1280 and 412, light and dark, and the Settings line
//   E  no page or console error
// The data is made by the repo's own data layer in a child process (node banner3.mjs --fixture <repo root> <file>). Today is Wednesday
// 23 December 2026, 10:00 IST.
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
  fs.writeFileSync(OUTFILE, JSON.stringify({ store: Object.fromEntries(mem), head: { lat: head.lat, lng: head.lng } }));
  process.exit(0);
}

const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "VLCWMGSE";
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

async function make(who, { width = 1280, theme = "light", clock = `${VIEW}T10:00:00+05:30`, geo = true, motion = true, reduced = false, install = false, prefs = {} } = {}) {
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
  }, [theme, FX.store]);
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
  const au = h.querySelector(".hb-aurora"), time = h.querySelector(".hb-time"), clock = h.querySelector(".hb-clock"), sec = h.querySelector(".hb-clock__sec");
  const lights = [...h.querySelectorAll(".hb-light")];
  const shown = (e) => getComputedStyle(e).display !== "none";
  return {
    state: h.dataset.banner, period: h.dataset.period, height: Math.round(h.getBoundingClientRect().height), hero: r(h),
    flow: [...(au?.querySelectorAll(".hb-set.is-on .hb-field") ?? [])].map((f) => tim(f.getAnimations()[0])),
    lights: lights.map((l) => ({ shown: shown(l), w: l.offsetWidth, h: l.offsetHeight, anim: tim(l.getAnimations()[0]), delay: l.getAnimations()[0]?.effect.getTiming().delay ?? null, progress: l.getAnimations()[0]?.effect.getComputedTiming().progress ?? null })),
    time: time ? { state: time.dataset.state, worked: Number(time.dataset.worked), text: time.textContent, v: time.querySelector(".hb-time__v")?.textContent ?? null, cap: time.querySelector(".hb-time__cap")?.textContent ?? null,
      due: time.querySelector(".hb-time__due")?.textContent ?? null, sr: time.querySelector(".visually-hidden")?.textContent ?? null, opacity: getComputedStyle(time).opacity, box: r(time),
      hidden: [...time.querySelectorAll(".hb-time__v, .hb-time__cap")].map((e) => e.getAttribute("aria-hidden")), dueColor: time.querySelector(".hb-time__due") ? getComputedStyle(time.querySelector(".hb-time__due")).color : null } : null,
    clock: clock ? { placed: clock.hasAttribute("data-placed"), shown: shown(clock), aria: clock.getAttribute("aria-hidden"), box: r(clock), ticks: clock.querySelectorAll(".hb-clock__tick").length, majors: clock.querySelectorAll(".hb-clock__tick.is-major").length,
      hourDeg: Number(clock.dataset.hourDeg), minuteDeg: Number(clock.dataset.minuteDeg), sec: sec ? tim(sec.getAnimations()[0]) : null, secEase: sec ? getComputedStyle(sec).animationTimingFunction : null,
      secColor: clock.querySelector(".hb-clock__hand--s") ? getComputedStyle(clock.querySelector(".hb-clock__hand--s")).stroke : null } : null,
    ring: Boolean(h.querySelector(".hb-ring, .hb-ring__glint, .hb-ring__tick")), moment: h.hasAttribute("data-moment"),
    running: h.getAnimations({ subtree: true }).filter((a) => a.playState === "running").map((a) => a.animationName ?? a.transitionProperty),
  };
});
// the boxes the clock must keep clear of
const clearOf = (t) => t.evaluate(() => {
  const h = document.querySelector("#dash-hello"), c = h.querySelector(".hb-clock");
  if (!c || getComputedStyle(c).display === "none") return { clock: null };
  const cb = c.getBoundingClientRect(), H = h.getBoundingClientRect();
  const hit = [...h.querySelectorAll("#dash-greeting, .dh-wave, .hb-time, .dh-hero__role, .dh-chips > li, .dh-hero__actions > *, button, a, select, input")].filter((e) => e.getClientRects().length).map((e) => [e.id || e.className.toString().split(" ")[0] || e.tagName, e.getBoundingClientRect()])
    .filter(([, r]) => r.width && r.height && !(cb.right <= r.left || cb.left >= r.right || cb.bottom <= r.top || cb.top >= r.bottom)).map(([k]) => k);
  const inside = cb.left >= H.left && cb.right <= H.right && cb.top >= H.top && cb.bottom <= H.bottom;
  const before = h.getBoundingClientRect().height, spot = [c.parentNode, c.nextSibling]; c.remove(); const after = h.getBoundingClientRect().height; spot[0].insertBefore(c, spot[1]);
  return { clock: Math.round(cb.width), hit, inside, room: before !== after };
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
// the greeting's worst contrast: the words hidden, every loop stopped at four points of its cycle, the brightest pixel under the words
async function greetingContrast(t) {
  const box = await t.evaluate(() => {
    const s = document.createElement("style"); s.id = "probe-hide"; s.textContent = "#dash-hello h1, #dash-hello .dh-wave { visibility: hidden !important; }"; document.head.append(s);
    const r = document.querySelector("#dash-greeting").getBoundingClientRect(); return { x: r.left, y: r.top, width: r.width, height: r.height, ink: getComputedStyle(document.querySelector("#dash-greeting")).color };
  });
  let worst = 0;
  for (const k of [0, 0.25, 0.5, 0.75]) {
    await t.evaluate((k) => { for (const a of document.querySelector("#dash-hello").getAnimations({ subtree: true })) { const d = a.effect.getTiming().duration; if (a.effect.getTiming().iterations === Infinity) { a.pause(); a.currentTime = k * d; } else a.finish(); } }, k);
    await t.waitForTimeout(60);
    const img = pngPixels(await t.screenshot({ clip: { x: Math.round(box.x), y: Math.round(box.y), width: Math.round(box.width), height: Math.round(box.height) } }));
    for (let i = 0; i < img.px.length; i += img.bpp) worst = Math.max(worst, lumOf([img.px[i], img.px[i + 1], img.px[i + 2]]));
  }
  await t.evaluate(() => { document.querySelector("#probe-hide")?.remove(); for (const a of document.querySelector("#dash-hello").getAnimations({ subtree: true })) if (a.playState === "paused") a.play(); });
  const ink = lumOf(parse(box.ink));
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
  const cs = [];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const h = await make("emp", { width, theme });
    await go(h, LANDING.emp, 900);
    for (const state of ["due", "in"]) {
      if (state === "in") await checkIn(h);
      for (const p of PERIODS) { await showPeriod(h.t, p); await sleep(h.t, 80); cs.push([width, theme, state, p, await greetingContrast(h.t)]); }
    }
    await h.ctx.close();
  }
  console.log("   the greeting's contrast (lowest of the loops at four points):");
  for (const p of PERIODS) console.log(`   ${p.padEnd(8)} ${["light", "dark"].map((th) => `${th}: ${Math.min(...cs.filter((r) => r[3] === p && r[1] === th).map((r) => r[4]))}`).join("   ")}`);
  check("V4", "the greeting keeps 4.5:1 in every part of the day, light and dark, before and after the check-in, at 1280 and 412", cs.length === 32 && cs.every((r) => r[4] >= 4.5), j(cs.filter((r) => r[4] < 4.6)));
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

// ---------------------------------------------------------------- C. the live clock ----------------------------------------------------------------
if (ONLY.includes("C")) {
  console.log("\n--- C. The live clock ---");
  const n = await make("emp", { width: 1440, clock: `${VIEW}T10:07:37+05:30` });
  await go(n, LANDING.emp, 900);
  const b = await banner(n.t);
  const sec = await n.t.evaluate(() => { const g = document.querySelector("#dash-hello .hb-clock__sec"), a = g?.getAnimations()[0]; if (!a) return null; const m = new DOMMatrix(getComputedStyle(g).transform);
    const active = a.currentTime - a.effect.getTiming().delay;   // the time into the turn: the page's own time plus the second it started at
    return { delay: a.effect.getTiming().delay, now: Math.round(active), deg: Math.round(((Math.atan2(m.b, m.a) * 180) / Math.PI + 360) % 360), want: Math.round(((active / 1000) * 6) % 360) }; });
  check("C1", "a decorative clock (aria-hidden) of about 84 px at 1440: twelve ticks (four marked), the hour and minute hands at 10:07 (303.5 and 42 degrees)",
    b.clock && b.clock.placed && b.clock.shown && b.clock.aria === "true" && b.clock.box.w >= 78 && b.clock.box.w <= 84 && b.clock.ticks === 12 && b.clock.majors === 4 && b.clock.hourDeg === 303.5 && b.clock.minuteDeg === 42, j(b.clock));
  check("C2", "the thin amber second hand turns once in 60 s, linear, started at the current second (37 s: a delay of -37 s), so it is exactly right",
    b.clock?.sec && j(b.clock.sec) === j(["hb-sec", 60000, Infinity]) && b.clock.secEase === "linear" && j(parse(b.clock.secColor)) === j([255, 196, 107])
      && sec && sec.delay === -37000 && sec.now >= 37000 && sec.now < 47000 && Math.abs(sec.deg - sec.want) <= 1, j({ clock: b.clock?.sec, sec }));
  await n.ctx.close();
  // it covers nothing and takes no room, at 1920, 1440 and 1280, in every state
  const rows = [];
  for (const width of [1920, 1440, 1280]) {
    const c = await make("emp", { width });
    await go(c, LANDING.emp, 900);
    rows.push([width, "due", await clearOf(c.t)]);
    await checkIn(c); rows.push([width, "in", await clearOf(c.t)]);
    await checkOut(c); rows.push([width, "out", await clearOf(c.t)]);
    await c.ctx.close();
  }
  console.log(`   the clock's size: ${rows.map(([w, s, r]) => `${w} ${s}: ${r.clock ?? "none"}`).join(", ")}`);
  check("C3", "it covers nothing (the greeting, the worked time, the chips, the panel and its buttons), stays inside the banner and takes no room, in every state at 1920, 1440 and 1280",
    rows.every(([, , r]) => r.clock === null || (r.hit.length === 0 && r.inside && !r.room)), j(rows.filter(([, , r]) => r.clock !== null && (r.hit.length || !r.inside || r.room))));
  check("C4", "it shows in every state at 1920 and 1440 at about 84 px (78 or more), and at 1280 (60 px or more)", rows.filter(([w]) => w >= 1440).every(([, , r]) => r.clock >= 78 && r.clock <= 84) && rows.filter(([w]) => w === 1280).every(([, , r]) => r.clock >= 60), j(rows.map(([w, s, r]) => [w, s, r.clock])));
  // hidden below 600 px and in print
  const small = [];
  for (const width of [412, 590]) { const s = await make("emp", { width }); await go(s, LANDING.emp, 700); small.push([width, (await banner(s.t)).clock?.shown]); await s.ctx.close(); }
  const p = await make("emp", { width: 1440 }); await go(p, LANDING.emp, 700); await p.t.emulateMedia({ media: "print" }); await sleep(p.t, 100);
  const printed = await p.t.evaluate(() => getComputedStyle(document.querySelector("#dash-hello .hb-clock")).display);
  await p.ctx.close();
  check("C5", "none below 600 px (412, 590) and none in print", small.every(([, s]) => s === false) && printed === "none", j({ small, printed }));
  // the hands follow the office minute
  const m = await make("emp", { width: 1440, clock: `${VIEW}T10:00:30+05:30`, install: true });
  await go(m, LANDING.emp, 700);
  const pre = (await banner(m.t)).clock; await m.t.clock.runFor(61000); await sleep(m.t, 100); const post = (await banner(m.t)).clock;
  await m.ctx.close();
  check("C6", "the hour and minute hands move with the office minute (10:00 -> 10:01)", pre.hourDeg === 300 && pre.minuteDeg === 0 && post.hourDeg === 300.5 && post.minuteDeg === 6, j([pre.hourDeg, pre.minuteDeg, post.hourDeg, post.minuteDeg]));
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
  check("M3", "a hidden tab rests every loop: the aurora, the lights, the clock's second hand and the button's breathe (paused)", paused[0] && ["hb-flow-a", "hb-rise", "hb-sec", "hb-breathe"].every((x) => names.has(x)) && paused[1].every(([, s]) => s === "paused"), j(paused));
  await n.t.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
  await sleep(n.t, 150);
  const again = await n.t.evaluate(() => document.querySelector("#dash-hello").getAnimations({ subtree: true }).filter((a) => a.effect.getTiming().iterations === Infinity && a.playState !== "running").length);
  const pressed = await n.t.evaluate(() => [...document.querySelectorAll("#dash-hello button, #dash-hello a")].map((b) => getComputedStyle(b).animationName).filter((a) => a !== "none"));
  await n.ctx.close();
  check("M4", "back on the tab they run again; no loop on a pressed element (every button and link of the banner: animation none)", again === 0 && pressed.length === 0, j({ again, pressed }));
  // reduced motion: nothing moves, the still frame is drawn (the clock with its hands, the worked time at once)
  const rows = [];
  for (const opt of [{ reduced: true }, { prefs: { motion: "reduce" } }]) {
    const r = await make("emp", { width: 1440, clock: `${VIEW}T13:00:00+05:30`, ...opt });
    await go(r, LANDING.emp, 900);
    const b = await banner(r.t);
    rows.push([opt.reduced ? "device" : "choice", b.running, b.clock?.shown, b.lights.every((l) => !l.anim), b.time?.due ?? b.time?.v]);
    await r.ctx.close();
  }
  check("M5", "under reduced motion (the device's and the Always reduce choice) nothing in the banner moves: no aurora, lights, second hand or breathe; the clock face still drawn",
    rows.every(([, running, clock, still]) => running.length === 0 && clock === true && still), j(rows));
  // keyframes: transform and opacity only
  const css = fs.readFileSync(path.join(ROOT, "app", "src", "design", "roundb.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const frames = [...css.matchAll(/@keyframes\s+(hb-[\w-]+)\s*\{((?:[^{}]*\{[^{}]*\})*[^{}]*)\}/g)].map(([, name, body]) => [name, [...new Set([...body.matchAll(/([a-z-]+)\s*:/g)].map((x) => x[1]))]]);
  check("M6", "the banner's keyframes move transform and opacity only (hb-flow-a/b/c, hb-rise, hb-sec, hb-flash, hb-ripple, hb-breathe, hb-glow)",
    j(frames.map(([n]) => n).sort()) === j(["hb-breathe", "hb-flash", "hb-flow-a", "hb-flow-b", "hb-flow-c", "hb-glow", "hb-ripple", "hb-rise", "hb-sec"]) && frames.every(([, p]) => p.every((x) => x === "transform" || x === "opacity")), j(frames));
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