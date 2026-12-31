// The X control fix (Tooling speedup round, 2026-11-11): serve the Google Fonts css and Inter files to a browser context from a local cache.
//
// Cause: every shot opens a fresh context, so Inter is fetched from fonts.gstatic.com each time. It arrives about 65 ms into the page,
// racing the page's first text layout. When it lands mid-layout, Edge measures some text one layout unit (1/64 px) wider or narrower
// and places glyphs a fraction of a pixel apart. Two pristine loads then differ: 20 of 192 pairs in one pass of all 48 pages (more at 412).
// Served from this cache, the bytes are the same but they arrive after the first layout on every load, and the layout and pixels repeat.
// It also ends the Google Fonts load timeouts (no network).
//
// The cache is filled once from the network (route.fetch), stored as <sha of url>.bin + .json (status, headers, sha256 of the body), and
// re-checked by sha256 on every use. Delete the folder to refetch (Google may serve new font versions; refetch both sides of a comparison).
// usage:  import { useLocalFonts } from "<Target>/tools/edge/lib/local-fonts.mjs";  await useLocalFonts(ctx);   // before ctx.newPage()
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
const CACHE = process.env.FONT_CACHE ?? path.join(path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1")), "..", "fonts-cache");
const sha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const mem = new Map();
export const fontStats = { served: 0, fetched: 0 };
async function get(route) {
  const url = route.request().url();
  if (mem.has(url)) return mem.get(url);
  const key = sha(url).slice(0, 24), bin = path.join(CACHE, key + ".bin"), meta = path.join(CACHE, key + ".json");
  let e;
  if (fs.existsSync(bin) && fs.existsSync(meta)) {
    const m = JSON.parse(fs.readFileSync(meta, "utf8")), body = fs.readFileSync(bin);
    if (sha(body) !== m.sha256) throw new Error(`local-fonts: ${bin} doesn't match its recorded sha256`);
    e = { status: m.status, headers: m.headers, body };
  } else {
    let r;
    for (let k = 1; ; k++) { try { r = await route.fetch({ timeout: 30000 }); break; } catch (err) { if (k === 3) throw err; } }
    const body = await r.body(), headers = Object.fromEntries(Object.entries(r.headers()).filter(([k]) => !/^(content-encoding|content-length|transfer-encoding)$/i.test(k)));   // the body is already decoded
    if (r.status() !== 200) throw new Error(`local-fonts: ${url} gave ${r.status()}`);
    fs.mkdirSync(CACHE, { recursive: true });
    fs.writeFileSync(bin, body);
    fs.writeFileSync(meta, JSON.stringify({ url, status: 200, headers, sha256: sha(body), fetched: new Date().toISOString() }, null, 1));
    e = { status: 200, headers, body }; fontStats.fetched++;
  }
  mem.set(url, e); return e;
}
// SD2: motion off unless asked for ({ motion: true } or HARNESS_MOTION=on): the app's motion system (design/motion.css) then runs
// no animation at all, so every screenshot and read is deterministic
//
// CI-FIX 2: a slow machine on request, for any harness (off by default; GitHub's runner is slower than a laptop):
//   HARNESS_CPU=4               every page runs with the processor slowed 4 times (Chromium's Emulation.setCPUThrottlingRate)
//   HARNESS_FONTS=delay:1500    the font files arrive 1.5 s late (the fallback font first, then the swap);  HARNESS_FONTS=block: they never arrive
// or per context: useLocalFonts(ctx, { cpu: 4, fonts: "delay:1500" })
export async function useLocalFonts(ctx, { motion = process.env.HARNESS_MOTION === "on", cpu = Number(process.env.HARNESS_CPU ?? 1), fonts = process.env.HARNESS_FONTS ?? "" } = {}) {
  if (cpu > 1) {
    const open = ctx.newPage.bind(ctx);
    ctx.newPage = async () => { const page = await open(); await (await ctx.newCDPSession(page)).send("Emulation.setCPUThrottlingRate", { rate: cpu }); return page; };
  }
  if (!motion) await ctx.addInitScript(() => {
    // <html> may not exist yet when this runs: set it as soon as it does (before the page's own scripts and its first paint)
    const off = () => { try { document.documentElement.setAttribute("data-motion", "off"); return true; } catch { return false; } };
    if (!(document.documentElement && off())) new MutationObserver((_, o) => { if (document.documentElement && off()) o.disconnect(); }).observe(document, { childList: true, subtree: true });
  });
  await ctx.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, async (route) => {
    const file = route.request().url().includes("gstatic");   // the font files; the css always comes
    if (file && fonts === "block") return route.abort().catch(() => {});
    const e = await get(route); fontStats.served++;
    if (file && fonts.startsWith("delay:")) { await new Promise((r) => setTimeout(r, Number(fonts.slice(6)))); return route.fulfill({ status: e.status, headers: e.headers, body: e.body }).catch(() => {}); }   // the page may have gone
    await route.fulfill({ status: e.status, headers: e.headers, body: e.body });
  });
}
