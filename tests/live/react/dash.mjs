// React round 6's dashboards parity (msedge, headless). usage: node dash.mjs <app dist> <pristine tree> <shots dir> [ONLY=AE...]
// The old page (pristine) and the new route, same session, fixed clock (Mon 28 Sep 2026 10:00 IST), fresh storage each. Compared
// inside main#main: the header (title, subtitle, buttons shown), every stat (label, value, note and its tone, shown or hidden), the
// chart (each bar's title, kind and height; the summary label; range and note), every list, card and table text, the table's
// footer; then the page's own controls (admin: search, department, Next; Export's two files byte for byte).
//   A  admin dashboard, as each role that opens it      E  employee dashboard, as each role that opens it
//   Z  the empty states (new only; the old page draws a chart of zeros): admin with everyone joining tomorrow, employee as a new
//      joiner: "No data in this range." in the chart's place, the range and note kept; the other cards unchanged
//   S  shots: each dashboard at 1280 and 412, light and dark, old and new; and each empty state
// SH1 (the brief): HR's Shifts today card and the Admin's Shift column (and its export column) are read past, checked in sh1.mjs.
// F1 (ruled): read past on both sides, checked in f1.mjs instead: the dashboards' new Mark attendance button, HR's leave chart
// card (now per month, 6 months) and Finance's Monthly payroll cost card (now a chart); Finance's departments read as
// "<department> <amount>" pairs like the headcount (old: bar rows, new: the chart's data table). The empty states are read
// before that, so Y sees the new charts' "No data in this range." (Finance with no salaries: both its charts).
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, PRIST, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "AEZS";
fs.mkdirSync(SHOTS, { recursive: true });
const t0 = Date.now();
const srvN = spawn("python", [path.join(HERE, "spa-serve.py"), "9981", DIST], { stdio: "ignore" });
const srvO = spawn("python", [path.join(EDGE, "lib", "serve.py"), "9982", PRIST], { stdio: "ignore" });
const stop = () => { try { srvN.kill(); srvO.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = "http://127.0.0.1:9981", O = "http://127.0.0.1:9982";
for (const u of [N + "/", O + "/pages/errors/404.html"]) { for (let i = 0; i < 60; i++) { try { if ((await fetch(u)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); } }
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], emp: ["Arjun Kapoor", "EMP-1105"], mgr: ["Sneha Rao", "EMP-1029"] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const SIZES = { 412: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA }, 1280: { viewport: { width: 1280, height: 900 } } };
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
// F2 (the brief, item 5): the app no longer draws a control with nothing behind it; the old pages' ones ([data-not-implemented])
// are hidden as they appear (in every context: the app has none), so the rest compares as before.
const F2_PAST = () => { const sweep = () => document.querySelectorAll("[data-not-implemented]:not([data-f2-past])").forEach((e) => { e.dataset.f2Past = ""; e.hidden = true; e.style.setProperty("display", "none", "important"); });
  new MutationObserver(sweep).observe(document, { childList: true, subtree: true }); };
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(14)} ${label}${detail !== "" ? `  -> ${String(detail).slice(0, 500)}` : ""}`); };
const j = JSON.stringify;

async function open(base, who, page, { width = 1280, theme = "light", prep = null } = {}) {
  const ctx = await browser.newContext({ ...SIZES[width], timezoneId: "Asia/Kolkata", acceptDownloads: true });
  await ctx.addInitScript(F2_PAST);
  await useLocalFonts(ctx);
  await ctx.clock.setFixedTime(new Date("2026-09-28T10:00:00+05:30"));
  await ctx.addInitScript(([w, th]) => {
    if (sessionStorage.getItem("d-set")) return;
    sessionStorage.setItem("d-set", "1"); localStorage.clear();
    localStorage.setItem("officeos:asset-requests", JSON.stringify({ version: 1, nextNum: 3, records: [{ id: "ARQ-1", userId: "EMP-1105", assetType: "laptop", reason: "My laptop is over 3 years old and too slow for builds", replacesTag: "AST-0188", status: "cancelled", stage: "done", managerId: "EMP-1029", appliedOn: "2026-09-17", assetTag: null, history: [{ stage: "manager", byUserId: "EMP-1105", decision: "applied", at: "2026-09-17T04:45:00.000Z", note: "" }, { stage: "done", byUserId: "EMP-1105", decision: "cancelled", at: "2026-09-18T04:45:00.000Z", note: "" }] }, { id: "ARQ-2", userId: "EMP-1017", assetType: "monitor", reason: "A second monitor for the weekly sales reports", replacesTag: null, status: "cancelled", stage: "done", managerId: null, appliedOn: "2026-09-24", assetTag: null, history: [{ stage: "manager", byUserId: "EMP-1017", decision: "applied", at: "2026-09-24T07:10:00.000Z", note: "" }, { stage: "done", byUserId: "EMP-1017", decision: "cancelled", at: "2026-09-25T07:10:00.000Z", note: "" }] }] }));   // IT2 (behaviour): the old asset-request chain is closed in the app (nothing of it waits), so both sides start with its two seed requests cancelled

    localStorage.setItem("officeos:theme", JSON.stringify(th));
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: w[0], employeeId: w[1], signedInAt: 1790000000000 }));
  }, [WHO[who], theme]);
  const t = await ctx.newPage();
  const errs = []; t.on("pageerror", (e) => errs.push(e.message)); t.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text()); });
  await t.goto(base + "/pages/" + page); await t.waitForLoadState("load"); await t.evaluate(() => document.fonts.ready); await t.waitForTimeout(350);
  if (prep) { await t.evaluate(prep); await t.reload(); await t.waitForLoadState("load"); await t.waitForTimeout(400); }
  return { ctx, t, errs, at: new URL(t.url()).pathname };
}

const read = (t) => t.evaluate(() => {
  const m = document.querySelector("main#main");
  if (!m) return null;
  // L3 (ruled): the HR dashboard's new Flagged check-ins card (checked in att3.mjs) is read past, so the rest still matches the
  // old page: it's taken out for the read and put back in its place after.
  const flaggedCard = m.querySelector("#flagged-card");
  const flaggedAt = flaggedCard ? [flaggedCard.parentNode, flaggedCard.nextSibling] : null;
  flaggedCard?.remove();
  // SH1 (the brief): HR's new Shifts today card and the Admin's new Shift column (checked in sh1.mjs D) are read past too
  const shiftsCard = m.querySelector("#shifts-today");
  const shiftsMark = shiftsCard ? document.createComment("shifts-today") : null;
  shiftsCard?.replaceWith(shiftsMark);   // a marker holds its place, whatever else is taken out and put back
  const noData = [...m.querySelectorAll("[data-no-data]")].map((e) => e.innerText.replace(/\s+/g, " ").trim());
  // F1: the two changed chart cards, out for the read and back after
  const f1Cards = [...m.querySelectorAll("section.card")].filter((s) => s.querySelector("#leave-chart") || s.querySelector(".card__title")?.textContent === "Monthly payroll cost")
    .map((c) => [c, c.parentNode, c.nextSibling]);
  f1Cards.forEach(([c]) => c.remove());
  const vis = (e) => Boolean(e) && e.getClientRects().length > 0;
  const tx = (e) => (e ? e.innerText.replace(/\s+/g, " ").trim().replace(/\b(Rejected|Declined)\b/g, "Denied").replace(/\bCancelled\b/g, "Withdrawn") : null);   // RT2: one status vocabulary on both sides
  const chart = m.querySelector(".chart");
  const out = {
    h1: tx(m.querySelector(".page-header h1")), sub: tx(m.querySelector(".page-header__subtitle")),
    // SD1: the header is the shared greeting (ui/DashFrame.jsx): its buttons are read from there; the title and subtitle are read past
    buttons: [...m.querySelectorAll(".page-header__actions .btn, #dash-hello .dh-hello__actions .btn, #rd-home .rd-hello__actions .btn /* RD1: the Admin home's greeting */, .dh > .ds-page-header .ds-page-header__actions .btn")]   /* SD2: a dashboard that isn't the viewer's home has its PageHeader */.filter((b) => vis(b) && b.id !== "dash-mark").map(tx),
    stats: [...m.querySelectorAll(".stat")].map((s) => [s.dataset.stat, vis(s), tx(s.querySelector(".stat__label")), tx(s.querySelector(".stat__value")), tx(s.querySelector(".stat__delta")), s.querySelector(".stat__delta")?.className ?? null]),
    // ROUNDC (block 3): the attendance rate and the working hours are a FlowArea on the new side; both sides are read as their figures,
    // [day, value] (old: each bar's title "Tue, 15 Sep: 9.5 hours", a day off null; new: the chart's table, a gap null), so the numbers
    // compare exactly and the drawing doesn't
    bars: chart ? [...chart.querySelectorAll(".chart__bar")].map((b) => [b.title.split(":")[0].replace(/^\w+, /, ""), ((v) => (Number.isFinite(v) ? v : null))(parseFloat(b.title.split(": ")[1]))])
      : (() => { const f = m.querySelector("#rate-chart.ds-chart, #hours-chart.ds-chart, #rate-chart .ds-chart, #hours-chart .ds-chart"); const rows = f ? [...f.querySelectorAll(".ds-chart__table tbody tr")] : [];
          return f && !f.matches(".ds-chart--empty") && !f.querySelector(".ds-chart--empty") ? rows.map((r) => [r.cells[0].textContent.trim().replace(/^\w+, /, ""), ((v) => (Number.isFinite(v) ? v : null))(parseFloat(r.cells[1].textContent))]) : null; })(),
    metas: [...m.querySelectorAll(".card__meta")].filter((e) => !e.closest("#admin-it-card, #leave-heat-card")).map(tx), /* IT2: the Admin dashboard's IT card is the app's; ROUNDC: so is CH2's leave heat grid */ notes: [...m.querySelectorAll(".card__body > p.text-xs")].map(tx),
    // D2b: the headcount card is the design system's BarChart on the new side; both sides are read as "<department> <count>"
    // pairs (old: the bar rows; new: the chart's data table), so the text compares exactly and the drawing doesn't
    cards: [...m.querySelectorAll(".list, .activity, #headcount-bars, #fin-dept-bars, #balance-card")].map((c) => [c.id || c.className, c.id === "balance-card" && c.querySelector(".ds-chart")
      // ROUNDC (block 3): the leave balance is a ModernBars on the new side: its table's "<type> <days>" pairs, then the card's own words
      ? [...[...c.querySelectorAll(".ds-chart__table tbody tr")].map((r) => `${tx(r.cells[0])} ${parseFloat(r.cells[1].textContent)}`), ...[...c.children].filter((x) => !x.matches(".ds-chart") && !x.querySelector(".ds-chart")).map(tx)].join(" ")
      : c.id !== "headcount-bars" && c.id !== "fin-dept-bars" ? tx(c)
      : c.querySelector(".bar-row") ? [...c.querySelectorAll(".bar-row")].map((r) => `${tx(r.firstElementChild)} ${tx(r.querySelector(".bar-row__value"))}`).sort().join(" ")
      : [...c.querySelectorAll(".ds-chart__table tbody tr")].map((r) => [...r.cells].slice(0, 2).map(tx).join(" ")).sort().join(" ")]),   /* ROUNDC (block 3): a DonutList's table is biggest first with a Share column: the name and value pairs, both sides in name order */
    links: [...m.querySelectorAll(".card__header a, .list__item a")].map((a) => [tx(a), new URL(a.href).pathname]),
    tables: [...m.querySelectorAll("table:not(.ds-chart__table)")].map((tb) => { const heads = [...tb.querySelectorAll("thead th")].map(tx); const s = heads.indexOf("Shift");   // SH1: the Shift column read past
      return [heads.filter((_, i) => i !== s), [...tb.querySelectorAll("tbody tr")].map((r) => [...r.cells].filter((_, i) => r.cells.length === 1 || i !== s).map(tx))]; }),
    footer: tx(m.querySelector(".card__footer .card__meta")),
    noData,
  };
  f1Cards.reverse().forEach(([c, parent, next]) => parent.insertBefore(c, next));
  if (flaggedAt) flaggedAt[0].insertBefore(flaggedCard, flaggedAt[1]);
  shiftsMark?.replaceWith(shiftsCard);
  return out;
});
// F2 (the brief, items 4 and 5): every list's counter follows one rule ("9 employees" with nothing filtered, "Showing 4 of 9
// employees" with a filter or search on; app/src/data/counts.js, checked in f2.mjs O), so a counter is read as its numbers on
// both sides; and the placeholder items F2 took away (Post job opening, Open positions, the sample announcement, links to
// placeholder pages) are read past on the old side.
const countCanon = (s) => s.replace(/^Showing (?:\d+–)?(\d+) of (\d+)(?: matching)? /, "#$1/$2 ").replace(/^(\d+) (?=[a-z])/, "#$1/$1 ");
const canon = (v) => (typeof v === "string" ? countCanon(v) : Array.isArray(v) ? v.map(canon) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, canon(x)])) : v);
const PLACEHOLDER = /\/pages\/(inventory|announcements|recruitment|system\/(reports|audit-log|backup)|access\/(delegation|approval-workflows)|account\/(notifications|sessions))/;
const NOTE_NOW = {   // ROUNDC (block 3)
  "Present out of expected. Weekends and holidays are shown lighter; today is faded until the shift ends.": "Present out of expected. Weekends and holidays leave a gap; today counts so far until the shift ends.",
  "Weekends and holidays are days off. Short marks: blue is leave, red is absent, amber is a missing check-out.": "Weekends, holidays and a day before its check-in leave a gap. Leave, an absence and a missing check-out count 0 hours; the tooltip and the table name them.",
};
const EMPTY_NOW = { "my-requests-list": "Nothing waiting for a decision.", updates: "Nothing new yet." };
const pastOld = (a) => a && ({ ...a,
  buttons: a.buttons.filter((b) => b !== "Post job opening" && !["Apply for leave", "Mark attendance", "Open payroll run"].includes(b)),   /* SD1: Mark attendance is in the greeting (#dash-mark), Apply for leave and Open payroll run are Do next tiles (sd1.mjs C) */
  stats: a.stats.filter((s) => s[0] !== "positions" && s[4] !== "Sample, not built yet"),
  cards: a.cards.map(([id, t]) => [id, typeof t === "string" ? ((s) => (EMPTY_NOW[id] && !s ? EMPTY_NOW[id] : s))(t.replace(/ ?(Announcement|Interview scheduled): [^]*?Sample, not built yet/g, "").trim()) : t]),   /* F2b: an empty card now says so (EMPTY_NOW) */
  metas: a.metas.filter((m) => m !== "Sample, not built yet"),
  notes: a.notes.map((x) => NOTE_NOW[x] ?? x),   /* ROUNDC (block 3): the charts' notes say how a FlowArea shows the days */
  links: a.links.filter(([, p]) => !PLACEHOLDER.test(p)) });
// SD1 (the brief, C): every dashboard opens with the shared greeting ("Good morning, Aarav", the date, the role), so the old title and
// subtitle are read past; react/sd1.mjs C checks the greeting
const SD1_PAST = ["h1", "sub"];
const sd1Cut = (x) => x && Object.fromEntries(Object.entries(x).filter(([k]) => !SD1_PAST.includes(k)));
// FIN (A5, the brief): each dashboard's first numbers are its role's own now (finr B8 checks them: the Admin's approvals, HR's leavers and
// attendance exceptions, Finance's claims waiting, the employee's requests first) and a number opens its rows (": see the rows" is the
// button's hidden words, finr B7). The numbers both sides show still compare, by key; the stats file's lines likewise, by metric.
const finStat = (s) => [s[0], s[1], s[2], typeof s[3] === "string" ? s[3].replace(/\s*: see the rows$/, "") : s[3], s[4], s[5]];
const finStats = (a, b) => {
  if (!a?.stats || !b?.stats) return [a, b];
  const ka = new Set(a.stats.map((s) => s[0])), kb = new Set(b.stats.map((s) => s[0]));
  const keep = (x, other) => x.stats.filter((s) => other.has(s[0])).map(finStat).sort((p, q) => String(p[0]).localeCompare(String(q[0])));
  return [{ ...a, stats: keep(a, kb) }, { ...b, stats: keep(b, ka) }];
};
const finStatFiles = (fa, fb) => {
  const metrics = (fs, name) => new Set(((fs.find((f) => f[0] === name) ?? [])[1] ?? "").split("\n").map((l) => l.split(",")[0]));
  const cut = (fs, other) => fs.map(([name, text]) => (/-stats-/.test(name) ? [name, text.split("\n").filter((l, i) => i === 0 || !l || metrics(other, name).has(l.split(",")[0])).join("\n")] : [name, text]));
  return [cut(fa, fb), cut(fb, fa)];
};
function compare(n, label, a0, b0, skip = []) {
  const [a, b] = finStats(canon(sd1Cut(pastOld(a0))), canon(sd1Cut(b0)));
  const diff = Object.keys(a).filter((k) => !skip.includes(k) && j(a[k]) !== j(b[k]));
  check(n, label, diff.length === 0, diff.length ? diff.map((k) => `${k}: old ${j(a[k])} new ${j(b[k])}`).join(" ; ") : `${a.stats.length} stats, ${a.bars?.length ?? 0} bars, ${a.tables.map((x) => x[1].length).join("+")} rows`);
}

// POLISH-2 (H2, the brief: nothing stands twice on one home): on the person's own home the Admin's Pending approvals is Needs you, and the employee's
// second My requests and Leave balance are the home's own cards (rd2.mjs, polish1 W), so the old page's three cards are read past there. On a
// dashboard that isn't the viewer's home every card still compares.
const homePast = (r, who, page) => {
  if (!r) return r;
  if (page === "admin" && who === "admin") return { ...r, metas: r.metas.filter((m) => !/ of \d+ shown$/.test(m)), cards: r.cards.filter(([id]) => id !== "list"), links: r.links.filter(([w]) => w !== "Review") };
  if (page === "hr" && who === "hr") return { ...r, metas: r.metas.filter((m) => !/ of \d+ shown$/.test(m)), cards: r.cards.filter(([id]) => id !== "approvals-list"), links: r.links.filter(([, p]) => !/\/(leave-approvals|regularization)\.html/.test(p)) };
  if (page === "employee" && (who === "emp" || who === "mgr")) return { ...r, notes: r.notes.filter((x) => !/^Casual leave is /.test(x)), cards: r.cards.filter(([id]) => id !== "my-requests-list"), links: r.links.filter(([, p]) => !/my-(requests|leave)\.html$/.test(p)) };
  return r;
};

async function both(who, page, n) {
  const o = await open(O, who, page), nw = await open(N, who, page);
  if (o.at !== nw.at || !o.at.endsWith(page)) { check(n, `${who} on ${page}: lands where the old site does`, o.at === nw.at, `${o.at} | ${nw.at}`); await o.ctx.close(); await nw.ctx.close(); return null; }
  return { o, n: nw };
}

if (ONLY.includes("A")) {
  console.log("--- A. Admin dashboard ---");
  for (const who of ["admin", "hr", "fin", "emp", "mgr"]) {
    const x = await both(who, "dashboard/admin.html", `A.${who}`); if (!x) continue;
    const [a, b] = [await read(x.o.t), await read(x.n.t)];
    compare(`A1.${who}`, `${who}: the page as it opens`, homePast(a, who, "admin"), homePast(b, who, "admin"));
    // search, department, Next
    const steps = async (t) => {
      const out = [];
      await t.fill("#admin-search", "a"); await t.waitForTimeout(150); out.push((await read(t)).tables[0][1].length, await t.evaluate(() => document.getElementById("admin-rows-meta").textContent));
      await t.fill("#admin-search", ""); await t.selectOption("#admin-dept", { index: 1 }); await t.waitForTimeout(150); out.push(await t.evaluate(() => [document.getElementById("admin-rows-meta").textContent, document.querySelector("#admin-dept").value]));
      await t.selectOption("#admin-dept", { index: 0 }); await t.waitForTimeout(100);
      const next = await t.$("#admin-next:not([disabled])");
      if (next) { await next.click(); await t.waitForTimeout(150); }
      out.push(await t.evaluate(() => [document.getElementById("admin-rows-meta").textContent, document.getElementById("admin-prev").disabled, document.getElementById("admin-next").disabled, document.querySelectorAll("#admin-rows tr").length]));
      return out;
    };
    const [sa, sb] = [await steps(x.o.t), await steps(x.n.t)];
    check(`A2.${who}`, `${who}: search, department, Next`, j(canon(sa)) === j(canon(sb)), j(canon(sa)) === j(canon(sb)) ? j(sb) : `old ${j(sa)} new ${j(sb)}`);   // F2: counters by their numbers
    if (who === "admin") {
      const files = async (t) => {
        const exp = await t.$('main button[data-export]'); if (!exp) return [];   // SD1: in the greeting on the app's side
        const got = [];
        t.on("download", async (dl) => got.push([dl.suggestedFilename(), fs.readFileSync(await dl.path(), "utf8")]));
        await exp.click(); await t.waitForTimeout(1500);
        return got.sort((p, q) => p[0].localeCompare(q[0]));
      };
      // SH1: the attendance file gains a Shift column (after Department); read without it (sh1.mjs D checks the column)
      const cut = (line) => (line.match(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g) ?? []).slice(0, -1);
      const noShift = (text) => {
        const rows = text.split("\n");
        const s = cut(rows[0]).findIndex((c) => c.replace(/,$/, "").replace(/^"|"$/g, "") === "Shift");
        if (s < 0) return text;
        return rows.map((l) => { if (!l) return l; const c = cut(l); c.splice(s, 1); return c.join("").replace(/,$/, ""); }).join("\n");
      };
      const [fa, fb0] = [await files(x.o.t), await files(x.n.t)];
      const [fa1, fb] = finStatFiles(fa, fb0.map(([name, text]) => [name, name.startsWith("admin-dashboard-attendance") ? noShift(text) : text]));   // FIN (A5)
      check("A3.admin", "Export: the same two files, byte for byte (FIN: the stats file by the metrics both show)", fa1.length === 2 && j(fa1) === j(fb), j([fa1.map((f) => [f[0], f[1].length]), fb.map((f) => [f[0], f[1].length])]));
    }
    if (x.o.errs.length || x.n.errs.length) check(`A9.${who}`, "no page errors", false, j([x.o.errs, x.n.errs]));
    await x.o.ctx.close(); await x.n.ctx.close();
  }
}

if (ONLY.includes("E")) {
  console.log("\n--- E. Employee dashboard ---");
  for (const who of ["emp", "mgr", "hr", "fin", "admin"]) {
    const x = await both(who, "dashboard/employee.html", `E.${who}`); if (!x) continue;
    // QA-FIX 35, 39 (behaviour): the leave balance is the one the policy gives (data/leave-balance.js, as My leave) and Updates are the
    // bell's notices; both read past here on both sides, checked in qafix.mjs B35 and B39
    const qaCut = (r) => r && { ...r, cards: r.cards.filter(([id]) => id !== "balance-card" && id !== "updates") };
    compare(`E1.${who}`, `${who}: the page as it opens`, homePast(qaCut(await read(x.o.t)), who, "employee"), homePast(qaCut(await read(x.n.t)), who, "employee"));
    if (x.o.errs.length || x.n.errs.length) check(`E9.${who}`, "no page errors", false, j([x.o.errs, x.n.errs]));
    await x.o.ctx.close(); await x.n.ctx.close();
  }
}

// ---------------- round 7 ----------------
// The question before a decision: window.confirm on the old page, the in-app dialog on the new one; answered either way.
async function ask(x, selector, yes) {
  x.msg = undefined;
  const handler = (dlg) => { x.msg = dlg.message(); yes ? dlg.accept() : dlg.dismiss(); };
  x.t.once("dialog", handler);
  await x.t.click(selector); await x.t.waitForTimeout(250);
  if (x.msg !== undefined) return;
  x.t.off("dialog", handler);
  const q = await x.t.evaluate(() => { const dd = document.querySelector(".confirm-dialog"); return dd ? [...dd.querySelectorAll(".modal__body p")].map((p) => p.textContent).join("\n") : null; });
  if (q === null) return;
  x.msg = q;
  await x.t.click(yes ? ".confirm-dialog [data-confirm-ok]" : ".confirm-dialog [data-confirm-cancel]"); await x.t.waitForTimeout(300);
}
const toasts = (t) => t.evaluate(() => [...document.querySelectorAll(".toast")].map((e) => e.className + " | " + e.querySelector(".toast__text").textContent.trim()));

if (ONLY.includes("H")) {
  console.log("\n--- H. HR dashboard ---");
  for (const who of ["hr", "admin", "fin", "emp", "mgr"]) {
    const x = await both(who, "dashboard/hr.html", `H.${who}`); if (!x) continue;
    compare(`H1.${who}`, `${who}: the page as it opens`, homePast(await read(x.o.t), who, "hr"), homePast(await read(x.n.t), who, "hr"));
    const steps = async (t) => {
      const out = [];
      await t.fill("#leave-search", "a"); await t.waitForTimeout(120); out.push(await t.evaluate(() => [document.getElementById("leave-rows-meta").textContent, document.querySelectorAll("#leave-rows tr").length]));
      await t.fill("#leave-search", ""); await t.selectOption("#leave-status", "approved"); await t.waitForTimeout(120); out.push(await t.evaluate(() => [document.getElementById("leave-rows-meta").textContent, document.getElementById("leave-rows").innerText.replace(/\s+/g, " ").slice(0, 200)]));
      await t.selectOption("#leave-status", "rejected"); await t.fill("#leave-search", "zzz"); await t.waitForTimeout(120); out.push(await t.evaluate(() => [document.getElementById("leave-rows-meta").textContent, document.getElementById("leave-rows").innerText.trim()]));
      return out;
    };
    const [sa, sb] = [await steps(x.o.t), await steps(x.n.t)];
    check(`H2.${who}`, `${who}: search and status filter`, j(canon(sa)) === j(canon(sb)), j(canon(sa)) === j(canon(sb)) ? j(sb).slice(0, 200) : `old ${j(sa)} new ${j(sb)}`);   // F2: counters by their numbers
    if (x.o.errs.length || x.n.errs.length) check(`H9.${who}`, "no page errors", false, j([x.o.errs, x.n.errs]));
    await x.o.ctx.close(); await x.n.ctx.close();
  }
  // POLISH-2 (H2): decided as the Admin on HR's dashboard, where the Pending approvals card stands; HR's own home lists them once, in Needs you
  // decisions: Approve (the question, then the toast and the page), Reject (no reason refused, then a reason)
  const o = await open(O, "admin", "dashboard/hr.html"), n = await open(N, "admin", "dashboard/hr.html");
  const firstApprove = "#approvals-list .list__item:first-child .btn--primary";
  for (const x of [o, n]) await ask(x, firstApprove, false);
  check("H3", "Approve, then No: the same question, nothing changes", o.msg === n.msg && /^Approve this request\?\n/.test(n.msg ?? ""), j([o.msg, n.msg]));
  for (const x of [o, n]) await ask(x, firstApprove, true);
  const [ta, tb] = [await toasts(o.t), await toasts(n.t)];
  const [pa, pb] = [await read(o.t), await read(n.t)];
  const [ha, hb] = finStats(canon(sd1Cut(pastOld(pa))), canon(sd1Cut(pb)));   // FIN (A5)
  check("H4", "Approve, then Yes: the same toast and the same page after (stats, list, activity, table)", j(ta) === j(tb) && tb.length === 1 && j(ha) === j(hb), j([ta, tb]) + (j(ha) === j(hb) ? "" : ` page differs: ${Object.keys(ha).filter((k) => j(ha[k]) !== j(hb[k])).join(",")}`));
  const rej = async (t) => {
    await t.click("#approvals-list .list__item:first-child .btn:not(.btn--primary)"); await t.waitForTimeout(250);
    const opened = await t.evaluate(() => { const m = [...document.querySelectorAll(".modal.is-open")].at(-1); return m ? [m.querySelector(".modal__title").textContent, m.querySelector(".modal__desc").textContent, document.activeElement.id] : null; });
    await t.click(".modal.is-open button[type=submit]"); await t.waitForTimeout(200);
    const err = await t.evaluate(() => document.querySelector(".modal.is-open .form-error")?.textContent ?? null);
    await t.fill(".modal.is-open textarea", "Team is short that week"); await t.click(".modal.is-open button[type=submit]"); await t.waitForTimeout(300);
    return [opened, err, await t.evaluate(() => Boolean(document.querySelector(".modal.is-open"))), await toasts(t)];
  };
  const [ra, rb] = [await rej(o.t), await rej(n.t)];
  check("H5", "Reject: the modal's title, the request, focus on the reason; no reason refused with the store's words; a reason rejects it, the modal closes, the same toast", j(ra) === j(rb) && ra[1],
    j(ra) === j(rb) ? j(rb).slice(0, 300) : `old ${j(ra)} new ${j(rb)}`);
  const [qa, qb] = [await read(o.t), await read(n.t)];
  compare("H6", "after the rejection: the same page", qa, qb);
  check("H7", "no page errors in the decisions", !o.errs.length && !n.errs.length, j([o.errs, n.errs]));
  await o.ctx.close(); await n.ctx.close();
}

if (ONLY.includes("F")) {
  console.log("\n--- F. Finance dashboard ---");
  for (const who of ["fin", "admin", "hr", "emp", "mgr"]) {
    const x = await both(who, "dashboard/finance.html", `F.${who}`); if (!x) continue;
    compare(`F1.${who}`, `${who}: the page as it opens`, await read(x.o.t), await read(x.n.t));
    const steps = async (t) => {
      const inp = await t.$('main .table__filters input'); if (!inp) return null;
      await inp.fill("ka"); await t.waitForTimeout(150);
      return t.evaluate(() => [...document.querySelectorAll("#fin-run-rows tr")].map((r) => r.hidden));
    };
    const [sa, sb] = [await steps(x.o.t), await steps(x.n.t)];
    check(`F2.${who}`, `${who}: the run table's search hides the same rows`, j(sa) === j(sb), j([sa, sb]));
    if (who === "fin" || who === "admin") {
      const files = async (t) => {
        const got = []; t.on("download", async (dl) => got.push([dl.suggestedFilename(), fs.readFileSync(await dl.path(), "utf8")]));
        const inp = await t.$('main .table__filters input'); if (inp) await inp.fill("");
        await t.click('main button[data-export]'); await t.waitForTimeout(1500);   // SD1: in the greeting on the app's side
        return got.sort((p, q) => p[0].localeCompare(q[0]));
      };
      const [fa, fb] = finStatFiles(await files(x.o.t), await files(x.n.t));   // FIN (A5): the stats file by the metrics both show
      check(`F3.${who}`, `${who}: Export, the same files byte for byte`, fa.length === 2 && j(fa) === j(fb), j([fa.map((f) => [f[0], f[1].length]), fb.map((f) => [f[0], f[1].length])]));
    }
    if (x.o.errs.length || x.n.errs.length) check(`F9.${who}`, "no page errors", false, j([x.o.errs, x.n.errs]));
    await x.o.ctx.close(); await x.n.ctx.close();
  }
}

if (ONLY.includes("Y")) {
  console.log("\n--- Y. Round 7's empty states (new only) ---");
  const EMPTY_LEAVE = () => { const box = JSON.parse(localStorage.getItem("officeos:leave-requests")); box.records = []; localStorage.setItem("officeos:leave-requests", JSON.stringify(box)); };
  const EMPTY_SALARIES = () => { const box = JSON.parse(localStorage.getItem("officeos:salaries")); box.records = []; localStorage.setItem("officeos:salaries", JSON.stringify(box)); };
  // F1: Finance with no salaries has two charts with nothing in them (the monthly cost and the departments)
  for (const [n, who, page, prep, sel, count] of [["Y1", "hr", "dashboard/hr.html", EMPTY_LEAVE, "#leave-rows", 1], ["Y2", "fin", "dashboard/finance.html", EMPTY_SALARIES, "#fin-run-rows", 2], ["Y3", "admin", "dashboard/finance.html", EMPTY_SALARIES, "#fin-run-rows", 2]]) {
    const live = await open(N, who, page);
    const before = await read(live.t);
    const z = await open(N, who, page, { prep });
    const after = await read(z.t);
    const rowsText = await z.t.evaluate((s) => document.querySelector(s)?.innerText.replace(/\s+/g, " ").trim().slice(0, 80), sel);
    // ROUNDC (block 3): an over-time chart with every value 0 lies on the baseline with its calm note (HR's leave, Finance's monthly cost);
    // the departments' DonutList with nothing is the empty state
    await z.t.waitForFunction(() => !document.querySelector(".ds-chart__loading"), null, { timeout: 15000 }).catch(() => {});   // the drawing is a lazy chunk
    const calm = await z.t.evaluate(() => [...document.querySelectorAll(".ds-plot__calm")].map((e) => e.textContent));
    const ok = before.noData.length === 0 && after.noData.length === count - 1 && after.noData.every((x) => /^No data for this period\b/.test(x)) && j(calm) === j([who === "hr" ? "No leave requests in these 6 months." : "No gross pay in these months."]) && !z.errs.length;
    check(n, `${who} on ${page}: the over-time chart on its baseline with a calm note; any other chart "No data for this period"`, ok, j({ before: before.noData, after: after.noData, calm, rows: rowsText, errs: z.errs }));
    await z.t.screenshot({ path: path.join(SHOTS, `empty-${page.split("/")[1].replace(".html", "")}-${who}-1280-new.png`), fullPage: true });
    await live.ctx.close(); await z.ctx.close();
  }
}

if (ONLY.includes("M")) {
  console.log("\n--- M. Phone cards at 412: each table's card markup and cell display, Details opens a row ---");
  for (const [who, page] of [["admin", "dashboard/admin.html"], ["emp", "dashboard/employee.html"], ["mgr", "dashboard/employee.html"], ["hr", "dashboard/hr.html"], ["fin", "dashboard/finance.html"]]) {
    const o = await open(O, who, page, { width: 412 }), n = await open(N, who, page, { width: 412 });
    await o.t.waitForTimeout(700);
    // D2b: a chart's data table (.ds-chart__table) isn't one of the page's tables; L3: nor the HR dashboard's new Flagged check-ins (att3.mjs)
    // SH1: nor HR's Shifts today; the Admin's Shift cells are read past
    const cards = (t) => t.evaluate(() => [...document.querySelectorAll("main table:not(.ds-chart__table):not(#flagged-card table):not(#shifts-today table)")].map((tb) => ({ cards: tb.hasAttribute("data-cards"), role: tb.getAttribute("role"),
      rows: [...tb.querySelectorAll("tbody tr")].map((r) => [...r.cells].filter((c) => c.dataset.label !== "Shift").map((c) => `${c.dataset.label}|${c.dataset.cardPart}|${c.getAttribute("role")}|${c.querySelector(".table__more") ? "more" : ""}|${getComputedStyle(c).display}`)) })));
    const [a, b] = [await cards(o.t), await cards(n.t)];
    let opened = "no Details";
    if (await o.t.$("main .table__more")) {
      // SH1: never HR's new Shifts today table
      for (const x of [o, n]) { await x.t.click("main table:not(#shifts-today table) tbody tr:first-child .table__more"); await x.t.waitForTimeout(150); }
      const st = (t) => t.evaluate(() => { const r = document.querySelector("main table:not(.ds-chart__table):not(#flagged-card table):not(#shifts-today table) tbody tr:first-child"); return [r.classList.contains("is-open"), r.querySelector(".table__more").getAttribute("aria-expanded")]; });
      opened = j([await st(o.t), await st(n.t)]);
    }
    check(`M.${who}.${page.split("/")[1].replace(".html", "")}`, `${who} on ${page} at 412: the same cards`, j(a) === j(b) && a.every((x) => x.cards) && (opened === "no Details" || (() => { const [p, q] = JSON.parse(opened); return p[0] === true && j(p) === j(q); })()),
      j(a) === j(b) ? `${a.length} tables, ${a.map((x) => x.rows.length).join("+")} rows; ${opened}` : `old ${j(a)} new ${j(b)}`);
    await o.ctx.close(); await n.ctx.close();
  }
}

// rer's emptyrange P1/P2 fixtures, in the browser's storage
const JOIN_TOMORROW = () => {
  const box = JSON.parse(localStorage.getItem("officeos:users"));
  box.records.forEach((u) => { u.dateOfJoining = "2026-09-29"; });
  localStorage.setItem("officeos:users", JSON.stringify(box));
  ["attendance", "attendance-seed", "regularizations"].forEach((k) => localStorage.removeItem(`officeos:${k}`));
};
const NEW_JOINER = () => {
  const box = JSON.parse(localStorage.getItem("officeos:users"));
  const a = box.records.find((u) => u.id === "EMP-1105");
  box.records.push({ ...a, id: "EMP-1999", name: "Nina New", email: "nina.new@northwind.com", dateOfJoining: "2026-09-28" });
  localStorage.setItem("officeos:users", JSON.stringify(box));
  localStorage.setItem("officeos:session", JSON.stringify({ userLabel: "Nina New", employeeId: "EMP-1999", signedInAt: 1790000000000 }));
};

if (ONLY.includes("Z")) {
  console.log("\n--- Z. Empty states (new only) ---");
  for (const [n, who, page, prep, keep] of [["Z1", "admin", "dashboard/admin.html", JOIN_TOMORROW, "headcount-bars"], ["Z2", "emp", "dashboard/employee.html", NEW_JOINER, "updates"]]) {
    const live = await open(N, who, page);
    const before = await read(live.t);
    const z = await open(N, who, page, { prep });
    const after = await read(z.t);
    const keptCard = (r) => r.cards.find((c) => c[0] === keep);
    // ROUNDC (block 3): a chart with no value at all is the empty state ("No data for this period" and the next step): the attendance
    // rate with no working day; a new joiner's hours (the days before joining and today before the check-in are gaps)
    const calm = null;
    const emptyOk = after.bars === null && after.noData.length === 1 && /^No data for this period\b/.test(after.noData[0]);
    const ok = before.bars?.length === 14 && before.noData.length === 0 && emptyOk && after.metas[0] && after.metas[0] !== "–"
      && after.notes[0] === before.notes[0] && Boolean(keptCard(after)?.[1]) && !z.errs.length;
    check(n, `${page}: "No data for this period" in the chart's place, the range and note kept, the other cards still drawn`, ok, j({ before: [before.bars?.length, before.noData], after: [after.bars, after.noData, calm, after.metas[0], after.notes[0], keptCard(after)?.[1]?.slice(0, 40)], errs: z.errs }));
    await z.t.screenshot({ path: path.join(SHOTS, `empty-${page.split("/")[1].replace(".html", "")}-1280-new.png`), fullPage: true });
    await live.ctx.close(); await z.ctx.close();
  }
}

if (ONLY.includes("S")) {
  console.log("\n--- S. Shots ---");
  let k = 0;
  for (const [who, page] of (process.env.SHOTS_PAGES ?? "admin:dashboard/admin.html,emp:dashboard/employee.html").split(",").map((s) => s.split(":"))) for (const width of [1280, 412]) for (const theme of ["light", "dark"]) for (const [side, base] of [["old", O], ["new", N]]) {
    const x = await open(base, who, page, { width, theme });
    await x.t.screenshot({ path: path.join(SHOTS, `${page.split("/")[1].replace(".html", "")}-${width}-${theme}-${side}.png`), fullPage: true, animations: "disabled" });
    k++; await x.ctx.close();
  }
  check("S1", "shots written", k % 8 === 0 && k > 0, `${k} files`);
}

await browser.close();
console.log(`\ndash: passed ${passed}, failed ${failed}; ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(failed ? 1 : 0);
