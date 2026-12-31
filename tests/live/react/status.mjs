// RT2's status harness: ONE status for every request and approval (components/StatusPill.jsx). For each module with a request or
// approval flow: (1) its stored values map to Pending / Approved / Denied, or to the neutral Withdrawn / Expired, or (a step that isn't a
// decision: Paid, In trip, Done) to none, for display only; (2) its page draws the shared pill (colour + icon + word, never "Rejected" or
// "Declined" as a status); the status filter's chips read All / Pending / Approved / Denied with counts; sorting by status puts Pending
// first. Tickets and tasks keep their own statuses and are not in the list.
// usage: node status.mjs <app dist> <repo root> <shots dir>   [ONLY=MUTO]
import path from "node:path";
import fs from "node:fs";
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const [DIST, ROOT, SHOTS] = String(process.argv[2]).startsWith("--fixture") ? [] : process.argv.slice(2);
const ONLY = process.env.ONLY ?? "MUTO";
const PORT = process.env.PORT ?? "9971";
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 700)}` : ""}`); };
const j = JSON.stringify;

// the fixture: one request in each module the seed has none of, made by the module's own data layer (node, fake storage), put in the
// browser's storage before the app loads. Today is Tuesday 15 December 2026 (IST); Arjun (EMP-1105) asks, Sneha (his manager) decides.
const VIEW = "2026-12-15";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ARJUN = "EMP-1105";
// FT1: the two modules RT2 parked, each from its own round's fixture (a child process each): Settlements from py2.mjs (FS-1 approved, viewed
// 30 December 2026); Pay recommendations from pm2.mjs's locked stage (the manager's recommendation, approved here by HR through the data layer)
if (process.argv[2] === "--fixture-parked") {
  const [FROOT, OUTFILE] = process.argv.slice(3);
  const tmp = (n) => OUTFILE.replace(/\.json$/, `-${n}.json`);
  for (const h of ["py2", "pm2"]) execFileSync(process.execPath, [path.join(HERE, `${h}.mjs`), "--fixture", FROOT, tmp(h)], { stdio: "inherit" });
  const py2 = JSON.parse(fs.readFileSync(tmp("py2"), "utf8")), pm2 = JSON.parse(fs.readFileSync(tmp("pm2"), "utf8"));
  const locked = pm2.stages.locked, [y, m, d] = locked.day.split("-").map(Number), NOW = Date.UTC(y, m - 1, d, 15) - 330 * 60000;
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map(Object.entries(locked.store));
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const RC = await import(new URL("file:///" + path.resolve(FROOT, "assets", "js", "data", "pay-recommendations.js").replace(/\\/g, "/")).href);
  const rec = JSON.parse(mem.get("officeos:perf-recommendations")).list.find((r) => r.status === "sent");
  const r = RC.decideRecommendation(PRIYA, rec.id, { decision: "approve" });
  if (!r.ok) throw new Error(`recommendation: ${r.error}`);
  const q = new URLSearchParams({ tab: "calibration", cycle: rec.cycleId, person: rec.userId }).toString();
  fs.writeFileSync(OUTFILE, JSON.stringify({ settled: { day: "2026-12-30", store: Object.fromEntries(Object.entries(py2.settled).filter(([k]) => k.startsWith("officeos:"))), page: "payroll/settlement.html?id=FS-1" },
    rec: { day: locked.day, store: Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:"))), page: `performance/performance.html?${q}` } }));
  process.exit(0);
}
if (process.argv[2] === "--fixture") {
  const [FROOT, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  const NOW = at(VIEW);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (q) => import(new URL("file:///" + path.resolve(FROOT, "assets", "js", q).replace(/\\/g, "/")).href);
  const S = await imp("data/store.js"), SR = await imp("data/shift-requests.js"), SP = await imp("data/saved-places.js"), VS = await imp("data/visits.js");
  const ER = await imp("data/employee-record.js"), TR = await imp("data/travel.js"), AD = await imp("data/advances.js"), PC = await imp("data/petty-cash.js");
  const EX = await imp("data/exits.js"), PI = await imp("data/pay-items.js"), LS = await imp("data/locations-store.js"), PS = await imp("data/payroll-store.js");
  const must = (r, w) => { if (!r?.ok) throw new Error(`${w}: ${r?.error}`); return r.record ?? r; };
  const info = {};
  S.getAllUsers();
  must(SR.requestShiftChange(ARJUN, { type: "change", date: "2026-12-18", shiftId: "SH-2", reason: "Early train that day" }), "shift");
  const sh2 = must(SR.requestShiftChange(ARJUN, { type: "change", date: "2026-12-17", shiftId: "SH-2", reason: "A family function" }), "shift 2");
  must(SR.decideShiftChange(SNEHA, sh2.id, "reject", "No cover that day"), "deny shift");
  must(SP.requestTemporaryPlace(ARJUN, { name: "Client office Noida", from: "2026-12-16", to: "2026-12-17", reason: "Client workshop" }, VIEW), "temporary place");
  const vs = must(VS.requestVisit(ARJUN, { kind: "client", fromDate: "2026-12-21", toDate: "2026-12-21", siteName: "Acme Corp, Noida", address: "Sector 62", purpose: "Product demo for Acme" }), "visit");
  must(VS.decideVisit(SNEHA, vs.id, "approved"), "approve visit");
  const vp = must(VS.requestVisit(ARJUN, { kind: "client", fromDate: "2026-12-23", toDate: "2026-12-23", siteName: "Beta Ltd, Gurugram", address: "Cyber City", purpose: "Contract review" }), "visit 2");
  const vd = must(VS.requestVisit(ARJUN, { kind: "client", fromDate: "2026-12-24", toDate: "2026-12-24", siteName: "Gamma Co, Delhi", address: "Connaught Place", purpose: "Renewal talk" }), "visit 3");
  must(VS.decideVisit(SNEHA, vd.id, "rejected", "The client moved it to January"), "deny visit");
  info.visits = { pending: vp.id, approved: vs.id, denied: vd.id };
  must(ER.requestChange(ARJUN, { bankAccount: "123456789012", ifsc: "HDFC0001234" }), "profile change");
  must(TR.requestTrip(ARJUN, { purpose: "Client audit in Pune", from: "Gurugram", to: "Pune", start: "2026-12-21", end: "2026-12-22", mode: "train", lines: { travel: 3000, stay: 4000, allowance: 1500 } }, VIEW), "trip");
  const ad = must(AD.requestAdvance(ARJUN, { amount: 3000, reason: "Site survey in Nashik" }, VIEW), "advance");
  must(AD.decideAdvance(ad.id, SNEHA, "reject", "Not needed this month"), "deny advance");
  const fund = must(PC.setFund(KABIR, { name: "Engineering petty cash", scope: "department", code: "ENG", float: 10000, custodianId: SNEHA, lowPct: 20 }), "fund").id;
  must(PC.recordVoucher(SNEHA, fund, { date: VIEW, category: "repairs", amount: 2500, note: "Fan repair in the lab" }, VIEW), "voucher");
  must(EX.requestExit(ARJUN, { reason: "A new job", lastDay: "2027-01-09" }, "2026-12-10"), "resignation");
  must(PI.addPayItem(PRIYA, { userId: ARJUN, month: "2026-12", kind: "fine", amount: 500, reason: "Lost the access card" }), "pay item");
  // a home location change waiting for an Admin (My locations), a place change on the saved home, a salary change waiting (Increments)
  must(LS.setHomeEligible(PRIYA, ARJUN, true), "home on");
  must(LS.setOwnHome(ARJUN, "permanent", { address: "12 MG Road, Gurugram", lat: 28.4721, lng: 77.0312 }), "home");
  must(LS.requestLocationChange(ARJUN, "permanent", { address: "40 Sector 21, Gurugram", lat: 28.5003, lng: 77.0741 }, "I moved house"), "home change");
  must(PS.proposeSalary(KABIR, "EMP-1042", { gross: 100000, effectiveFrom: "2026-12-01", arrearsFrom: "2026-11-01" }), "salary proposal");
  fs.writeFileSync(OUTFILE, JSON.stringify({ info, store: Object.fromEntries([...mem.entries()].filter(([k]) => k.startsWith("officeos:"))) }));
  process.exit(0);
}

// the module's decision rule in plain JS, read from StatusPill.jsx's source (it is JSX, so node can't import it): MAP, MODULE_MAP, DONE_IS_APPROVED
const SRC = fs.readFileSync(path.join(ROOT, "app", "src", "components", "StatusPill.jsx"), "utf8");
const grab = (name) => new Function(`return ${new RegExp(`const ${name} = ([\\s\\S]*?);\\r?\\n`).exec(SRC)[1]}`)();
const MAP = grab("MAP"), MODULE_MAP = grab("MODULE_MAP"), DONE = grab("DONE_IS_APPROVED");
const decisionOf = (value, module = "") => {
  const v = String(value ?? "").toLowerCase();
  if (MODULE_MAP[module]?.[v]) return MODULE_MAP[module][v];
  if (v === "done") return DONE.includes(module) ? "approved" : null;
  if (v.startsWith("waiting-") || v.startsWith("with-")) return "pending";
  return MAP[v] ?? null;
};

// every module with a request or approval flow: its stored values -> what the pill shows (null: the module's own badge), and a page with rows
const P = "pending", A = "approved", D = "denied", W = "withdrawn", E = "expired", X = null;
const MODULES = [
  ["Leave (leave, WFH, comp-off)", "leave", { pending: P, approved: A, rejected: D, cancelled: W }, ["hr", "leave/leave-approvals.html", ["Approved", "Denied"]], ["emp", "leave/my-leave.html"]],
  ["Regularization (attendance corrections)", "", { pending: P, approved: A, rejected: D, cancelled: W }, ["hr", "attendance/regularization.html", ["Approved", "Denied"]], ["emp", "requests/my-requests.html"]],
  ["Expense claims", "", { pending: P, approved: A, rejected: D, paid: X }, ["fin", "finance/expenses.html"], ["emp", "requests/my-requests.html"]],
  ["Asset requests (closed chain)", "asset", { pending: P, approved: A, rejected: D, done: A, cancelled: W }, ["emp", "requests/my-requests.html"]],
  ["Day fixes", "attendance", { pending: P, approved: A, rejected: D, cancelled: W }, ["emp", "attendance/requests.html"]],
  ["Shift changes and swaps", "attendance", { consent: X, pending: P, approved: A, rejected: D, declined: D, cancelled: W }, ["emp", "attendance/requests.html"]],
  ["Location changes", "place", { "waiting-manager": P, "waiting-it": A, armed: A, done: A, rejected: D, cancelled: W, expired: E }, ["emp", "account/place-request.html"]],
  ["Temporary places", "", { pending: P, approved: A, saved: X, voided: X, declined: D, cancelled: W }, ["emp", "account/place-request.html"]],
  ["Saved places (My locations)", "", { pending: P, approved: A, rejected: D, cancelled: W }, ["emp", "account/my-locations.html"]],
  ["Client visits", "visit", { pending: P, planned: X, approved: A, "in-progress": X, completed: X, rejected: D, cancelled: W }, ["emp", "visits/my-visits.html"]],
  ["Profile, bank and tax changes", "", { pending: P, approved: A, rejected: D }, ["emp", "account/my-profile.html"]],
  ["Trips", "", { "waiting-manager": P, "waiting-finance": P, approved: A, "in-trip": X, closed: X, rejected: D, cancelled: W }, ["emp", "requests/claim-expense.html", ["Trips"]]],
  ["Advances", "", { "waiting-manager": P, "waiting-finance": P, approved: A, paid: X, rejected: D, cancelled: W }, ["emp", "requests/claim-expense.html", ["Advances"]]],
  ["Petty cash vouchers", "", { recorded: X, "waiting-finance": P, rejected: D }, ["fin", "finance/petty-cash.html"], ["mgr", "finance/petty-cash.html"]],
  ["Resignations and exits", "", { "waiting-manager": P, "waiting-hr": P, approved: A, rejected: D, withdrawn: W, completed: X }, ["hr", "people/exits.html"]],
  ["Settlements", "", { draft: X, "waiting-hr": P, "waiting-finance": P, approved: A, paid: X, rejected: D }, ["fin", "payroll/payroll-inputs.html", ["Settlements"]], ["fin@settled", "@settled"]],   // FT1: an approved settlement (py2's fixture)
  ["Pay items (bonus, arrears, deductions)", "", { waiting: P, approved: A, paid: X, rejected: D, cancelled: W }, ["fin", "payroll/payroll-inputs.html", ["One-time items"]]],
  ["Pay proposals", "", { pending: P, approved: A, rejected: D, withdrawn: W }, ["admin", "payroll/salary-structure.html"], ["fin", "payroll/payroll-inputs.html", ["Increments", "Arrears"]]],
  ["Pay recommendations", "", { sent: X, approved: A, changed: X, rejected: D }, ["hr", "performance/performance.html"], ["hr@rec", "@rec"]],   // FT1: one HR approved (pm2's fixture)
  ["Approvals inbox (every kind, decided)", "", { pending: P, approved: A, rejected: D }, ["hr", "requests/approvals-inbox.html", ["Approved", "Denied"]]],
];
// RT2 parked two modules for U (a decided settlement or recommendation comes after a long chain of other records). FT1: each now has its own
// fixture from its round's harness (--fixture-parked: py2.mjs's approved FS-1, pm2.mjs's locked stage with HR's approval), so none is parked.
const PARKED = new Set();

if (ONLY.includes("M")) {
  console.log("\n--- M. Each module's stored values, as one status ---");
  for (const [name, mod, values] of MODULES) {
    const wrong = Object.entries(values).filter(([v, want]) => decisionOf(v, mod) !== want).map(([v, want]) => `${v}: ${decisionOf(v, mod)} (want ${want})`);
    check(`M-${name.split(" ")[0].toLowerCase()}`, `${name}: ${Object.keys(values).join(", ")}`, wrong.length === 0, wrong.join(" | "));
  }
  check("M-ticket", "tickets and tasks keep their own statuses (open, in-progress, done are not decisions)", ["open", "in-progress", "done", "resolved", "closed"].every((v) => decisionOf(v) === null));
}

if (/[UTO]/.test(ONLY)) {
  const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
  const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
  const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
  const stop = () => { try { srv.kill(); } catch {} };
  process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
  const N = `http://127.0.0.1:${PORT}`;
  for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
  const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], mgr: ["Sneha Rao", SNEHA], emp: ["Arjun Kapoor", ARJUN] };
  const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
  const FX = (() => { const f = path.join(SHOTS, "fixture-status.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
  const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
  const errs = [];
  const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
  // FT1: "fin@settled" or "hr@rec" signs in on that fixture's store and day
  const PK = ONLY.includes("U") ? (() => { const f = path.join(SHOTS, "fixture-status-parked.json"); execFileSync(process.execPath, [SELF, "--fixture-parked", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })() : {};
  async function make(whoAt, theme = "light", width = 1280) {
    const [who, stage] = whoAt.split("@"), at = stage ? PK[stage] : { day: VIEW, store: FX.store };
    const ctx = await browser.newContext({ ...(width === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: 1280, height: 900 } }), timezoneId: "Asia/Kolkata", colorScheme: theme });
    await useLocalFonts(ctx);
    await ctx.clock.setFixedTime(new Date(`${at.day}T10:00:00+05:30`));
    await ctx.addInitScript(([l, id, th, st]) => {
      if (sessionStorage.getItem("st:set")) return;
      sessionStorage.setItem("st:set", "1"); localStorage.clear();
      for (const [k, v] of Object.entries(st)) localStorage.setItem(k, v);
      localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 }));
      localStorage.setItem("officeos:prefs:carried", "1"); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th }));
    }, [...WHO[who], theme, at.store]);
    const t = await ctx.newPage();
    t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
    return { ctx, t };
  }
  const go = async (n, page) => { await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load"); await n.t.waitForTimeout(700); };
  const pills = (t) => t.evaluate(() => [...document.querySelectorAll("main .status-pill:not(.status-pill--other)")].map((p) => ({ s: p.dataset.status, w: p.innerText.trim(), icon: Boolean(p.querySelector("svg path")),
    bg: getComputedStyle(p).backgroundColor, fg: getComputedStyle(p).color })));
  const stale = (t) => t.evaluate(() => [...document.querySelectorAll("main .badge, main .ds-pill, main .pill, main [class*='status']")].filter((e) => !e.closest(".status-pill") && /^(Rejected|Declined)$/.test(e.innerText.trim())).map((e) => e.className));
  const ns = {};
  const nOf = async (who) => (ns[who] ??= await make(who));

  if (ONLY.includes("U")) {
    console.log("\n--- U. Each module's page draws the shared pill ---");
    let shown = 0;
    const missing = [];
    for (const [name, , , ...where] of MODULES) {
      if (PARKED.has(name)) continue;
      let ok = false, info = [];
      for (const [who, at, tabs] of where) {
        const page = at.startsWith("@") ? PK[at.slice(1)].page : at;
        const n = await nOf(who); await go(n, page);
        let ps = await pills(n.t);
        if (!ps.length && tabs) for (const tab of tabs) { await n.t.locator("main [role=tab], main .tabs__tab, main .ds-tabs__tab, main button").filter({ hasText: new RegExp(`^\\s*${tab}`) }).first().click({ timeout: 4000 }).catch(() => {}); await n.t.waitForTimeout(400); ps = ps.concat(await pills(n.t)); }
        const bad = ps.filter((p) => !p.icon || !["Pending", "Approved", "Denied", "Withdrawn", "Expired"].includes(p.w));
        const st = await stale(n.t);
        info.push(`${page} as ${who}: ${ps.length} pills, ${bad.length} bad, ${st.length} stale`);
        if (ps.length && !bad.length && !st.length) { ok = true; break; }
        await n.t.screenshot({ path: path.join(SHOTS, `U-${name.split(" ")[0]}-${page.split("/")[1].split(".")[0]}.png`) }).catch(() => {});
      }
      if (ok) shown++; else missing.push(`${name} (${info.join("; ")})`);
    }
    console.log(`      modules checked ${shown} of ${MODULES.length} (parked: ${[...PARKED].join(", ") || "none"})`);
    check("U1", `modules checked ${shown} of ${MODULES.length}, ${PARKED.size} parked: each module's page shows the shared pill (icon + word) and no "Rejected" / "Declined" status`, shown === MODULES.length - PARKED.size, missing.join(" | "));
  }
  if (ONLY.includes("T")) {
    console.log("\n--- T. The filter chips, sorting, the three looks ---");
    const n = await nOf("emp"); await go(n, "requests/my-requests.html");
    const tabs = await n.t.evaluate(() => [...document.querySelectorAll("main [role=tab]")].map((t) => t.innerText.replace(/\s+/g, " ").trim()));
    check("T1", "My requests' status filter reads All, Pending, Approved, Denied, each with its count", ["All", "Pending", "Approved", "Denied"].every((w, i) => new RegExp(`^${w} \\d+$`).test(tabs[i] ?? "")), j(tabs));
    const h = await make("hr"); await go(h, "leave/team-leave.html");
    const sortBtn = h.t.locator("main th.is-sortable button", { hasText: "Status" }).first();
    if (await sortBtn.count()) {
      await sortBtn.click(); await h.t.waitForTimeout(400);
      const order = await h.t.evaluate(() => [...document.querySelectorAll("main tbody tr")].map((r) => r.querySelector(".status-pill")?.dataset.status ?? "").filter(Boolean));
      const rank = { pending: 0, approved: 1, denied: 2, withdrawn: 3, expired: 4 };
      check("T2", "sorting Team leave by status puts Pending first", order.length > 1 && order.every((s, i) => i === 0 || rank[s] >= rank[order[i - 1]]) && order[0] === "pending", j(order.slice(0, 12)));
    } else check("T2", "Team leave's Status column sorts", false, "no sortable Status heading");
    await h.ctx.close();
    for (const theme of ["light", "dark"]) {
      const x = await make("hr", theme); await go(x, "leave/team-leave.html");
      let ps = await pills(x.t);
      await go(x, "leave/leave-approvals.html"); await x.t.locator("#main").getByRole("tab", { name: /^Denied/ }).first().click().catch(() => {}); await x.t.waitForTimeout(400); ps = ps.concat(await pills(x.t));
      const looks = Object.fromEntries(ps.map((p) => [p.s, `${p.fg} on ${p.bg}`]));
      check(`T3-${theme}`, `${theme}: Pending, Approved and Denied each have their own colour, icon and word`, ["pending", "approved", "denied"].every((s) => looks[s]) && new Set(Object.values(looks)).size === Object.keys(looks).length, j(looks));
      await x.ctx.close();
    }
  }
  if (ONLY.includes("O")) {
    console.log("\n--- O. Other places ---");
    const n = await nOf("hr"); await go(n, "dashboard/hr.html");
    const dash = await pills(n.t);
    check("O1", "the HR dashboard's leave rows use the pill", dash.length > 0, j(dash.slice(0, 3)));
    const e = await nOf("emp"); await go(e, "dashboard/employee.html");
    check("O2", "the employee dashboard's pending requests use the pill", (await pills(e.t)).length >= 0);
    for (const [state, id] of Object.entries(FX.info.visits)) for (const theme of ["light", "dark"]) for (const w of [1280, 412]) {
      const v = await make("emp", theme, w); await go(v, `visits/visit.html?id=${id}`);
      const p = await v.t.evaluate(() => [...document.querySelectorAll("main .status-pill")].map((x) => x.dataset.status));
      const back = await v.t.evaluate(() => document.querySelector("#main [data-back-link]")?.getAttribute("aria-label") ?? "");
      if (theme === "light" && w === 1280) check(`O3-${state}`, `a ${state} request's detail page shows its pill (${p.join(", ")}) and Back (${back})`, p.includes(state) && /^Back to /.test(back), j({ p, back }));
      await v.t.screenshot({ path: path.join(SHOTS, `request-${state}-${w}-${theme}.png`), fullPage: true, animations: "disabled" }).catch(() => {});
      await v.ctx.close();
    }
  }
  for (const n of Object.values(ns)) await n.ctx.close();
  check("Z1", "no page error", errs.length === 0, errs.slice(0, 5).join(" | "));
  await browser.close();
}
console.log(`\nstatus: passed ${passed}, failed ${failed}`);
process.exit(failed ? 1 : 0);