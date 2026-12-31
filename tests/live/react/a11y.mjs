// POLISH-1 (D16): an axe-core scan (tests/node_modules/axe-core) of sign-in, the Employee home, the Admin home, a table page (Users),
// a form (Apply for leave) and a dialog (Users' Export), light and dark at 1440 and the sign-in page at 390 too. A page passes with no
// "serious" or "critical" finding (WCAG 2.0 / 2.1 A and AA rules); moderate and minor findings are listed, not failed.
// POLISH-2 (F-b): axe finds nothing on a blank page, so before each scan the page must have rendered: its title is set, exactly one visible main
// landmark is there, and it holds visible words and something to act on. rendered() says what is missing; a page that isn't there FAILS. "render-self"
// is the negative case: five broken pages (blank, no title, no main, an empty main, a hidden main) must each be refused, and a good one accepted.
//   usage: node a11y.mjs <app dist> <repo root> <out dir>   [PORT=9963]   writes <out dir>/a11y.json (every finding, for docs/accessibility.md)
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const [DIST, ROOT, OUT] = process.argv.slice(2);
const PORT = process.env.PORT ?? "9963";
const urlOf = (root, p) => new URL("file:///" + path.resolve(root, p).replace(/\\/g, "/")).href;
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(10)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
if (OUT) fs.mkdirSync(OUT, { recursive: true });

const req = createRequire(path.join(EDGE, "x.js"));
const { chromium } = req("playwright-core");
const AXE = fs.readFileSync(req.resolve("axe-core/axe.min.js"), "utf8");
const { useLocalFonts } = await import(urlOf(EDGE, "lib/local-fonts.mjs"));
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
process.on("exit", () => { try { srv.kill(); } catch {} });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu"] });
const WHO = { emp: ["Arjun Kapoor", "EMP-1105"], admin: ["Aarav Mehta", "EMP-1001"] };
async function make(who, { width = 1440, theme = "light" } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 }, timezoneId: "Asia/Kolkata", colorScheme: theme, reducedMotion: "reduce" });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date("2026-12-30T12:14:00+05:30"));
  await ctx.addInitScript(([w, label, id, th]) => {
    try { if (localStorage.getItem("a11y:seeded")) return; } catch { return; }
    localStorage.clear(); localStorage.setItem("a11y:seeded", "1"); localStorage.setItem("officeos:theme", th);
    if (w) { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: label, employeeId: id, signedInAt: Date.now() })); localStorage.setItem("officeos:last-activity", String(Date.now())); }
  }, [who, ...(WHO[who] ?? ["", ""]), theme]);
  return { ctx, t: await ctx.newPage() };
}
const rendered = (t) => t.evaluate(() => {   // [] = it rendered; else what is missing
  const no = [], shown = (e) => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && e.getBoundingClientRect().height > 40;
  if (!document.title.trim()) no.push("the page title is empty");
  const mains = [...document.querySelectorAll("main, [role=main]")];
  if (mains.length !== 1) no.push(`${mains.length} main landmarks`);
  const main = mains[0];
  if (main && !shown(main)) no.push("the main landmark is not visible");
  if (main && (main.innerText ?? "").trim().length < 20) no.push("the main landmark has no visible words");
  if (main && ![...main.querySelectorAll("a[href], button, input, select, textarea")].some((e) => e.checkVisibility())) no.push("nothing to act on in the main landmark");
  return no;
});
const RULES = { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] }, resultTypes: ["violations"] };
async function scan(t) {
  await t.addScriptTag({ content: AXE });
  return t.evaluate(async (opts) => {
    const r = await window.axe.run(document, opts);
    return r.violations.map((v) => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, where: v.nodes.slice(0, 4).map((n) => n.target.join(" ")) }));
  }, RULES);
}
const SCANS = [
  ["sign-in", null, "auth/login.html", null],
  ["employee-home", "emp", "dashboard/employee.html", null],
  ["admin-home", "admin", "dashboard/admin.html", null],
  ["table-users", "admin", "users/users-list.html", null],
  ["form-apply-leave", "emp", "leave/apply-leave.html", null],
  ["dialog-export", "admin", "users/users-list.html", "#export-open"],
];
{   // the negative case: each broken page must be refused, the good one accepted
  const ctx = await browser.newContext(), t = await ctx.newPage(), words = "<h1>Leave</h1><p>Your balance and your requests.</p><button>Apply</button>";
  const got = {};
  for (const [k, html] of Object.entries({
    good: `<title>Leave</title><main>${words}</main>`, blank: "", "no title": `<main>${words}</main>`, "no main": `<title>Leave</title><div>${words}</div>`,
    "empty main": "<title>Leave</title><main style='height:300px'></main>", "hidden main": `<title>Leave</title><main style="visibility:hidden">${words}</main>`,
  })) { await t.setContent(`<!doctype html><html lang="en">${html}</html>`); got[k] = await rendered(t); }
  check("render-self", "the render check refuses a blank page, no title, no main, an empty main and a hidden main, and accepts a good page",
    got.good.length === 0 && Object.entries(got).every(([k, v]) => k === "good" || v.length > 0), JSON.stringify(got));
  await ctx.close();
}
const all = [];
for (const theme of ["light", "dark"]) {
  for (const [name, who, page, open] of SCANS) {
    const n = await make(who, { theme });
    await n.t.goto(`${N}/pages/${page}`); await n.t.waitForTimeout(1400);
    const no = await rendered(n.t);
    if (open && !no.length) { await n.t.click(open); await n.t.waitForTimeout(600); }
    check(`${name}.${theme}.shown`, `${name} (${theme}, 1440) rendered before the scan: a title, one visible main landmark with words and controls`, no.length === 0, JSON.stringify(no));
    const v = await scan(n.t);
    all.push({ name, theme, width: 1440, v });
    const bad = v.filter((x) => x.impact === "serious" || x.impact === "critical");
    check(`${name}.${theme}`, `${name} (${theme}, 1440): no serious or critical axe finding (${v.length} finding kinds in all)`, bad.length === 0, JSON.stringify(bad));
    await n.ctx.close();
  }
}
for (const theme of ["light", "dark"]) {
  const n = await make(null, { width: 390, theme });
  await n.t.goto(`${N}/pages/auth/login.html`); await n.t.waitForTimeout(1200);
  const no = await rendered(n.t);
  check(`sign-in.390.${theme}.shown`, `sign-in (${theme}, 390) rendered before the scan`, no.length === 0, JSON.stringify(no));
  const v = await scan(n.t);
  all.push({ name: "sign-in", theme, width: 390, v });
  const bad = v.filter((x) => x.impact === "serious" || x.impact === "critical");
  check(`sign-in.390.${theme}`, `sign-in (${theme}, 390): no serious or critical axe finding`, bad.length === 0, JSON.stringify(bad));
  await n.ctx.close();
}
if (OUT) fs.writeFileSync(path.join(OUT, "a11y.json"), JSON.stringify(all, null, 1));
await browser.close();
console.log(`\na11y: passed ${passed}, failed ${failed}\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);