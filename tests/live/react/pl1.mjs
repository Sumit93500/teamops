// PL1's harness (bundled Chromium, headless): the Policy Library, its links on seven pages, the copyright and the About card, the two reports and
// the audit rows, read by meaning (words, attributes, what the stores hold after a press), never by pixels.
// usage: node pl1.mjs <app dist> <repo root> <shots dir>   [ONLY=PALGKCRQVE]
//   P  the list: the published policies, the count, area pills, search      A  "I have read and agree": one row for the version, the pill, audit
//   L  the lifecycle: draft, publish, edit as a new version (the published one never changes), history, the reader's new version, retire
//   G  who manages: only HR and the Admin (page and store); everyone reads   K  the policy link on the seven pages; none without a published policy
//   C  the copyright (sign-in, sidebar), the licence files and About         R  the two reports, the CSV's audit row, the audit log's kinds
//   Q  print: the payslip is one A4 page; the link is never printed          V  1280 and 412, light and dark: no sideways scroll; shots
//   E  no page or console error
// The data is made by the repo's own data layer in a child process (node pl1.mjs --fixture <repo root> <file>) and put in the browser's storage
// before the app loads. Today is Friday 18 December 2026 (IST).
import path from "node:path";
import fs from "node:fs";

const VIEW = "2026-12-18";
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ARJUN = "EMP-1105";
if (process.argv[2] === "--fixture") {
  const [ROOT, OUTFILE] = process.argv.slice(3);
  const at = (iso, h = 10, m = 0) => Date.UTC(...iso.split("-").map((x, i) => Number(x) - (i === 1 ? 1 : 0)), h, m) - 330 * 60000;
  let NOW = at("2026-12-14", 10);
  const RealDate = Date;
  globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
  const mem = new Map();
  globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
  const imp = (p) => import(new URL("file:///" + path.resolve(ROOT, "assets", "js", p).replace(/\\/g, "/")).href);
  const S = await imp("data/store.js"), ON = await imp("data/onboarding.js"), PO = await imp("data/policies.js");
  const must = (r, w) => { if (!r?.ok) throw new Error(`${w}: ${r?.error}`); return r.record ?? r; };
  S.getAllUsers();
  const NEHA = must(S.addUser(AARAV, { name: "Neha Joshi", email: "neha.joshi@northwind.com", department: "ENG", designation: "Software Engineer", role: "emp", employmentType: "Full-time", dateOfJoining: "14 Dec 2026", reportingManagerId: SNEHA }), "neha").id;
  must(ON.startOnboarding(PRIYA, NEHA, "OT-1", "2026-12-14"), "plan");
  NOW = at("2026-12-15", 11);
  must(PO.acknowledgePolicy(SNEHA, "POL-1"), "ack sneha"); must(PO.acknowledgePolicy(ARJUN, "POL-1"), "ack arjun");
  // the store refuses every manage write from an employee and from Finance, and a second acknowledgement of the same version
  const tryAll = (who) => [PO.createPolicy(who, { title: "Travel", key: "", area: "Pay", body: "Book travel through the office, two weeks ahead.", effectiveFrom: VIEW, appliesTo: { kind: "all" } }),
    PO.savePolicy(who, "POL-2", { title: "Leave", key: "leave", area: "Time", body: "Changed by somebody who may not change it.", effectiveFrom: VIEW, appliesTo: { kind: "all" } }),
    PO.publishPolicy(who, "POL-8"), PO.retirePolicy(who, "POL-1")].map((r) => r.ok === true);
  const gate = { emp: tryAll(ARJUN), fin: tryAll(KABIR), again: PO.acknowledgePolicy(ARJUN, "POL-1").ok === true, empAll: PO.allPolicies(ARJUN), empPending: PO.pendingFor(ARJUN, "POL-1"),
    empDraft: PO.getPolicy(ARJUN, "POL-8"), hrAll: (PO.allPolicies(PRIYA) ?? []).length };
  const store = Object.fromEntries(mem);
  // a second store: every policy retired, and a draft that would link from Apply for leave: no page may show a link
  NOW = at("2026-12-16", 10);
  for (const p of PO.allPolicies(PRIYA)) if (p.status !== "retired") must(PO.retirePolicy(PRIYA, p.id), `retire ${p.id}`);
  must(PO.createPolicy(PRIYA, { title: "Leave (new)", key: "leave", area: "Time", body: "A draft of the new leave policy, not published yet.", effectiveFrom: VIEW, appliesTo: { kind: "all" } }), "draft leave");
  const bare = Object.fromEntries(mem);
  fs.writeFileSync(OUTFILE, JSON.stringify({ store, bare, info: { NEHA, gate } }));
  process.exit(0);
}

import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, ROOT, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "PALGKCRQVE";
const PORT = process.env.PORT ?? "9979";
fs.mkdirSync(SHOTS, { recursive: true });
const srv = spawn("python", [path.join(HERE, "spa-serve.py"), PORT, DIST], { stdio: "ignore" });
const stop = () => { try { srv.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 60; i++) { try { if ((await fetch(N + "/")).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); }
const SELF = new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1");
const FX = (() => { const f = path.join(SHOTS, "fixture-pl1.json"); execFileSync(process.execPath, [SELF, "--fixture", ROOT, f], { stdio: "inherit" }); return JSON.parse(fs.readFileSync(f, "utf8")); })();
const I = FX.info;
const WHO = { admin: ["Aarav Mehta", AARAV], hr: ["Priya Nair", PRIYA], fin: ["Kabir Shah", KABIR], mgr: ["Sneha Rao", SNEHA], emp: ["Arjun Kapoor", ARJUN], joiner: ["Neha Joshi", I.NEHA] };
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const size = (w, h = 900) => (w === 412 ? { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA } : { viewport: { width: w, height: h } });
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(8)} ${label}${!cond && detail !== "" ? `  -> ${String(detail).slice(0, 600)}` : ""}`); };
const errs = [];
const j = JSON.stringify;
const sleep = (t, ms = 350) => t.waitForTimeout(ms);
const SHOT = async (t, name, fullPage = true) => { try { await t.screenshot({ path: path.join(SHOTS, `${name}.png`), fullPage }); } catch {} };
const store = (t, key) => t.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? "null"), `officeos:${key}`);
// the layout width, not innerWidth: on a phone (isMobile) a too-wide page widens innerWidth with it, so that test can't see it
const sideways = (t) => t.evaluate(() => document.scrollingElement.scrollWidth > document.documentElement.clientWidth + 1);
const LIST = "help/policies.html", ABOUT = "company/about.html", HOME = "account/my-profile.html", REQ = "requests/my-requests.html", REP = "reports/reports.html";
const COPY = "© 2026 Sumit Yadav. All rights reserved.";
async function make(who, { width = 1280, theme = "light", st = FX.store, signIn = true } = {}) {
  const ctx = await browser.newContext({ ...size(width), timezoneId: "Asia/Kolkata", colorScheme: theme, acceptDownloads: true });
  await useLocalFonts(ctx, { motion: false });
  await ctx.clock.setFixedTime(new Date(`${VIEW}T15:00:00+05:30`));
  await ctx.addInitScript(([th, s]) => {
    if (localStorage.getItem("pl1:seeded")) return;
    localStorage.clear();
    for (const [k, v] of Object.entries(s)) localStorage.setItem(k, v);
    localStorage.setItem("pl1:seeded", "1");
    localStorage.setItem("officeos:prefs", JSON.stringify({ theme: th }));
    localStorage.setItem("officeos:sidebar", JSON.stringify("expanded"));
  }, [theme, st]);
  const t = await ctx.newPage();
  t.on("pageerror", (e) => errs.push(`${who}: ${e.message}`));
  t.on("console", (m) => { if (m.type() === "error" && !/storage: failed|Failed to load resource/.test(m.text())) errs.push(`${who}: console ${m.text()}`); });
  const n = { ctx, t, who, theme, width };
  await go(n, "auth/login.html");
  if (signIn) await as(n, who);
  return n;
}
async function as(n, who) {
  const [label, id] = WHO[who];
  await n.t.evaluate(([l, id, th]) => { localStorage.setItem("officeos:session", JSON.stringify({ userLabel: l, employeeId: id, signedInAt: 1790000000000 })); localStorage.setItem(`officeos:prefs:${id}`, JSON.stringify({ theme: th })); }, [label, id, n.theme]);
  n.who = who;
}
async function go(n, page) {
  await n.t.goto(N + "/pages/" + page); await n.t.waitForLoadState("load");
  await n.t.evaluate(() => document.fonts.ready); await sleep(n.t, 500);
}
const texts = (t, sel) => t.evaluate((s) => [...document.querySelectorAll(s)].map((e) => e.innerText.trim()), sel);
const text = async (t, sel) => (await texts(t, sel))[0] ?? "";
const has = async (t, sel) => (await t.locator(sel).count()) > 0;
const count = (t, sel) => t.locator(sel).count();
const clip = async (t, sel) => { await t.locator(sel).first().click({ timeout: 8000 }); await sleep(t, 450); };
const events = async (t) => (await store(t, "audit-trail"))?.events ?? [];
const pol = async (t, id) => ((await store(t, "policies"))?.list ?? []).find((p) => p.id === id) ?? null;
const ackRows = async (t) => (await store(t, "policy-acks"))?.list ?? [];
const confirmYes = async (t, name) => { await t.locator(".modal.is-open").last().getByRole("button", { name, exact: true }).click({ timeout: 8000 }); await sleep(t, 500); };
const sideLink = (t, words) => t.evaluate((w) => [...document.querySelectorAll(".sidebar a:not(.nav__pin)")].filter((a) => a.textContent.trim() === w).map((a) => a.getAttribute("href")), words);
const cards = (t) => t.evaluate(() => [...document.querySelectorAll("#pl1-list [data-policy]")].map((e) => ({ id: e.dataset.policy, key: e.dataset.key, ack: e.dataset.ack, pill: e.querySelector(".ds-pill, .status-pill, [class*=pill]")?.innerText.trim() ?? "" })));
const visible = (t, sel) => t.evaluate((s) => { const e = document.querySelector(s); return Boolean(e && e.getClientRects().length && getComputedStyle(e).visibility !== "hidden"); }, sel);
const BODY2 = "Ask for leave in the app at least three working days ahead.\n\nUnplanned leave: tell your manager before 10 am.\n\n- Sick leave over two days needs a note from a doctor.";

if (ONLY.includes("P")) {
  console.log("\n--- P. The list ---");
  const n = await make("emp"), t = n.t;
  await go(n, HOME);
  const groupOf = (w) => t.evaluate((w) => [...document.querySelectorAll(".sidebar a:not(.nav__pin)")].find((a) => a.textContent.trim() === w)?.closest("[data-group]")?.dataset.group ?? "", w);
  check("P1", "the sidebar has Policies and About once each, in Help and Learning", j(await sideLink(t, "Policies")) === j(["/pages/help/policies.html"]) &&
    (await groupOf("Policies")) === "Company" && (await groupOf("About")) === "Help" /* RD2 addendum: Policies in Company, About in Help */, `${j(await sideLink(t, "Policies"))} ${await groupOf("Policies")} ${await groupOf("About")}`);
  await go(n, LIST);
  const c = await cards(t);
  check("P2", "the employee reads the eight published policies (the two drafts are not listed)", c.length === 8 && !c.some((x) => ["data-privacy", "posh"].includes(x.key)), j(c.map((x) => x.key)));
  check("P3", "Code of conduct, agreed in the fixture, is Acknowledged; the rest Pending", c.find((x) => x.id === "POL-1")?.ack === "acknowledged" && c.filter((x) => x.ack === "pending").length === 7 &&
    /Acknowledged/.test(c.find((x) => x.id === "POL-1")?.pill ?? "") && /Pending/.test(c.find((x) => x.id === "POL-2")?.pill ?? ""), j(c));
  check("P4", "the count reads 1 of 8 acknowledged", /^1 of 8 acknowledged$/.test(await text(t, "#pl1-count")), await text(t, "#pl1-count"));
  const pills = await texts(t, ".pl1-page [role=tab]");
  check("P5", "area pills: All and the areas that have a policy", pills.some((p) => /^All/.test(p)) && pills.some((p) => /^Pay/.test(p)) && !pills.some((p) => /^Privacy/.test(p)), j(pills));
  await t.locator(".pl1-page [role=tab]").filter({ hasText: /^Pay/ }).first().click(); await sleep(t);
  check("P6", "the Pay pill shows the payroll policy only", j((await cards(t)).map((x) => x.key)) === j(["payroll"]), j(await cards(t)));
  await t.locator(".pl1-page [role=tab]").filter({ hasText: /^All/ }).first().click(); await sleep(t);
  await t.locator(".pl1-page input[type=search], .pl1-page .filter-search input, .pl1-page input").first().fill("notice period"); await sleep(t);
  check("P7", "searching the words finds the offboarding policy", (await cards(t)).some((x) => x.key === "offboarding"), j(await cards(t)));
  await n.ctx.close();
}

if (ONLY.includes("A")) {
  console.log("\n--- A. I have read and agree ---");
  const n = await make("emp"), t = n.t;
  await go(n, `${LIST}?id=POL-2`);
  check("A1", "the read view: the version and the date it takes effect, the body, the template note", /^Version 1, in effect from/.test(await text(t, "#pl1-policy .ds-card__title, #pl1-policy h2, #pl1-policy h3")) &&
    (await text(t, "#pl1-body")).length > 80 && /Template: have HR or a lawyer review before real use/.test(await text(t, "#pl1-template-note")), await text(t, "#pl1-policy"));
  check("A2", "it is Pending, with the button, and no manage card for an employee", /Pending/.test(await text(t, "#pl1-ack-status")) && (await has(t, "#pl1-ack")) && !(await has(t, "#pl1-admin")), await text(t, "#pl1-ack-status"));
  const before = (await events(t)).length;
  await clip(t, "#pl1-ack");
  const rows = (await ackRows(t)).filter((r) => r.policyId === "POL-2");
  check("A3", "one row: this policy, its version 1, the person, the time", rows.length === 1 && rows[0].version === 1 && rows[0].employeeId === ARJUN && /^2026-12-18T/.test(rows[0].at), j(rows));
  const ev = (await events(t)).slice(before);
  check("A4", "one audit row: policy-acknowledged, by the person, about the version", ev.length === 1 && ev[0].kind === "policy-acknowledged" && ev[0].actorId === ARJUN && ev[0].detail === "POL-2 (leave), version 1", j(ev));
  check("A5", "the pill reads Acknowledged and the button is gone", /Acknowledged/.test(await text(t, "#pl1-ack-status")) && !(await has(t, "#pl1-ack")) && /You agreed to version 1/.test(await text(t, "#pl1-agreed")));
  await go(n, LIST);
  check("A6", "the list counts it: 2 of 8 acknowledged", /^2 of 8/.test(await text(t, "#pl1-count")), await text(t, "#pl1-count"));
  check("A7", "the store refuses a second acknowledgement of the same version", I.gate.again === false);
  await n.ctx.close();
}

if (ONLY.includes("L")) {
  console.log("\n--- L. The lifecycle ---");
  const n = await make("hr"), t = n.t;
  await go(n, `${LIST}?tab=manage`);
  const tabs = await texts(t, "#pl1-manage [role=tab]");
  check("L1", "HR's Manage tab: 8 published, 2 drafts, 0 retired", tabs.length === 3 && /8/.test(tabs[0]) && /2/.test(tabs[1]) && /0/.test(tabs[2]) && (await count(t, "#pl1-rows [data-manage]")) === 8, j(tabs));
  // a new policy: a draft
  await clip(t, "#pl1-new");
  await t.fill("#pl1-f-title", "Travel and expenses");
  await t.selectOption("#pl1-f-area", "Pay");
  await t.fill("#pl1-f-body", "Book travel through the office at least two weeks ahead.\n\n- Keep every receipt.\n- Claim within 30 days.");
  await clip(t, "#pl1-save");
  const p11 = await pol(t, "POL-11");
  check("L2", "New policy saves a draft, version 1, not linked from a page, and opens it", p11?.status === "draft" && p11.version === 1 && p11.key === "travel-and-expenses" && /[?&]id=POL-11/.test(t.url()) && /Publish/.test(await text(t, "#pl1-publish")), j(p11));
  check("L3", "a draft can be edited in place", /Edit the draft/.test(await text(t, "#pl1-edit")));
  await clip(t, "#pl1-publish"); await confirmYes(t, "Publish");
  const ev1 = (await events(t)).filter((e) => /^policy-/.test(e.kind) && e.detail.startsWith("POL-11"));
  check("L4", "Publish: published, version 1; audit rows drafted then published", (await pol(t, "POL-11"))?.status === "published" && j(ev1.map((e) => e.kind)) === j(["policy-drafted", "policy-published"]) && ev1[1].actorId === PRIYA, j(ev1));
  // the leave policy, read and agreed by the employee, then edited as a new version
  await as(n, "emp"); await go(n, `${LIST}?id=POL-2`); await clip(t, "#pl1-ack");
  await as(n, "hr"); await go(n, `${LIST}?id=POL-2`);
  const v1 = await pol(t, "POL-2");
  check("L5", "a published policy offers Edit as a new version", /Edit as a new version/.test(await text(t, "#pl1-edit")));
  await clip(t, "#pl1-edit");
  check("L6", "the form says version 1 is never changed", /never changed/.test(await text(t, "#pl1-next-note")));
  await t.fill("#pl1-f-body", BODY2); await t.fill("#pl1-f-effectiveFrom", "2027-01-01");
  await clip(t, "#pl1-save");
  const kept = await pol(t, "POL-2");
  check("L7", "saving keeps version 1 exactly as it was; the change waits as version 2", kept.version === 1 && kept.body === v1.body && kept.effectiveFrom === v1.effectiveFrom && kept.nextDraft?.body === BODY2 && kept.status === "published", j({ v: kept.version, next: kept.nextDraft }));
  check("L8", "the manage card shows the draft of version 2", /Version 2 \(draft/.test(await text(t, "#pl1-next")) && /Publish version 2/.test(await text(t, "#pl1-publish")));
  await as(n, "emp"); await go(n, `${LIST}?id=POL-2`);
  check("L9", "until it is published, the employee still reads version 1 and stays Acknowledged", !(await text(t, "#pl1-body")).includes("three working days") && /Acknowledged/.test(await text(t, "#pl1-ack-status")));
  await as(n, "hr"); await go(n, `${LIST}?id=POL-2`);
  await clip(t, "#pl1-publish"); await confirmYes(t, "Publish");
  const v2 = await pol(t, "POL-2");
  check("L10", "Publish version 2: the number goes up, version 1 is in the history unchanged", v2.version === 2 && v2.body === BODY2 && v2.nextDraft === null && v2.history.length === 1 && v2.history[0].version === 1 && v2.history[0].body === v1.body && v2.template === false, j({ v: v2.version, h: v2.history.map((h) => h.version) }));
  check("L11", "the Earlier versions card lists version 1; the template note is gone", (await count(t, "#pl1-history [data-version='1']")) === 1 && !(await has(t, "#pl1-template-note")));
  check("L12", "Arjun is waiting again on version 2 (New version)", (await texts(t, `#pl1-waiting-list [data-person="${ARJUN}"]`)).some((x) => /New version/.test(x)), await text(t, "#pl1-waiting"));
  await as(n, "emp"); await go(n, `${LIST}?id=POL-2`);
  check("L13", "the employee reads version 2 and is asked again: New version", /three working days/.test(await text(t, "#pl1-body")) && /New version/.test(await text(t, "#pl1-ack-status")) && (await has(t, "#pl1-ack")), await text(t, "#pl1-agree"));
  await clip(t, "#pl1-ack");
  const rows = (await ackRows(t)).filter((r) => r.policyId === "POL-2" && r.employeeId === ARJUN).map((r) => r.version);
  check("L14", "agreeing again adds a row for version 2; the row for version 1 stays", j(rows) === j([1, 2]) && /Acknowledged/.test(await text(t, "#pl1-ack-status")), j(rows));
  // retire
  await as(n, "hr"); await go(n, `${LIST}?id=POL-11`);
  await clip(t, "#pl1-retire"); await confirmYes(t, "Retire");
  const r11 = await pol(t, "POL-11");
  check("L15", "Retire: retired, kept with its version; no edit and no publish any more", r11.status === "retired" && r11.version === 1 && !(await has(t, "#pl1-edit")) && !(await has(t, "#pl1-publish")), j(r11?.status));
  check("L16", "audit: one policy-retired row", (await events(t)).filter((e) => e.kind === "policy-retired" && e.detail === "POL-11 (travel-and-expenses), version 1").length === 1);
  await as(n, "emp"); await go(n, LIST);
  check("L17", "a retired policy leaves the reader's list", !(await cards(t)).some((x) => x.id === "POL-11") && (await cards(t)).length === 8, j((await cards(t)).map((x) => x.id)));
  await as(n, "hr"); await go(n, `${LIST}?tab=manage`);
  await t.locator("#pl1-manage [role=tab]").nth(2).click(); await sleep(t);
  check("L18", "Manage's Retired tab lists it", j(await t.evaluate(() => [...document.querySelectorAll("#pl1-rows [data-manage]")].map((e) => e.dataset.manage))) === j(["POL-11"]));
  await n.ctx.close();
}

if (ONLY.includes("G")) {
  console.log("\n--- G. Who manages ---");
  const no = (a) => j(a) === j([false, false, false, false]);
  check("G1", "the store refuses an employee's add, change, publish and retire", no(I.gate.emp), j(I.gate.emp));
  check("G2", "the store refuses Finance too", no(I.gate.fin), j(I.gate.fin));
  check("G3", "an employee gets no manage list, no waiting list and no draft", I.gate.empAll === null && I.gate.empPending === null && I.gate.empDraft === null && I.gate.hrAll === 10, j(I.gate));
  const n = await make("emp"), t = n.t;
  await go(n, `${LIST}?tab=manage`);
  check("G4", "employee: no Manage tab and no manage card, even with ?tab=manage", !(await t.locator(".pl1-page > [role=tablist], .pl1-page .ds-tabs").filter({ hasText: "Manage" }).count()) && !(await has(t, "#pl1-manage")) && !(await has(t, "#pl1-new")) && (await has(t, "#pl1-list")));
  await go(n, `${LIST}?id=POL-1`);
  check("G5", "employee on a policy: no edit, publish, retire or waiting list", !(await has(t, "#pl1-admin")) && !(await has(t, "#pl1-edit")) && !(await has(t, "#pl1-retire")) && !(await has(t, "#pl1-waiting")) && (await has(t, "#pl1-policy")));
  await go(n, `${LIST}?id=POL-8`);
  check("G6", "employee: a draft does not open", !(await has(t, "#pl1-policy")) && /isn't one you can open/.test(await text(t, "main")));
  for (const who of ["fin", "mgr"]) {
    await as(n, who); await go(n, `${LIST}?tab=manage`);
    check(`G7-${who}`, `${who}: reads the policies, manages none`, (await has(t, "#pl1-list")) && !(await has(t, "#pl1-manage")) && (await sideLink(t, "Policies")).length === 1);
  }
  for (const who of ["admin", "hr"]) {
    await as(n, who); await go(n, `${LIST}?tab=manage`);
    check(`G8-${who}`, `${who}: the Manage tab and its card`, (await has(t, "#pl1-manage")) && (await has(t, "#pl1-new")));
  }
  await n.ctx.close();
}

if (ONLY.includes("K")) {
  console.log("\n--- K. The policy link on seven pages ---");
  const PAGES = [["emp", "leave/apply-leave.html", "leave", "POL-2"], ["emp", "attendance/my-attendance.html", "attendance-wfh", "POL-3"], ["joiner", "account/my-onboarding.html", "onboarding", "POL-4"],
    ["emp", REQ, "offboarding", "POL-5"], ["emp", `${REQ}?tab=helpdesk`, "helpdesk", "POL-6"], ["emp", "inventory/my-assets.html", "asset-use", "POL-7"], ["emp", "payroll/payslips.html", "payroll", "POL-9"]];
  const open = async (n, page, key) => { await go(n, page); if (key === "helpdesk") await clip(n.t, "#ticket-new"); };
  for (const [st, tag] of [[FX.store, "on"], [FX.bare, "off"]]) {
    const n = await make("emp", { st }), t = n.t;
    for (const [who, page, key, id] of PAGES) {
      if (n.who !== who) await as(n, who);
      await open(n, page, key);
      const links = await t.evaluate((k) => [...document.querySelectorAll(k === "helpdesk" ? "#ticket-modal .pl1-chip" : ".pl1-chip")].map((a) => ({ key: a.dataset.policyLink, href: a.getAttribute("href"), text: a.innerText.trim() })), key);
      if (tag === "on") check(`K1-${key}`, `${page}: one link to the published ${key} policy`, links.length === 1 && links[0].key === key && links[0].href === `/pages/${LIST}?id=${id}` && links[0].text.length > 3, j(links));
      else check(`K2-${key}`, `${page}: no published ${key} policy (retired, or only a draft): no link and no empty line`, links.length === 0 && (await count(t, key === "helpdesk" ? "#ticket-modal .pl1-chip-line" : ".pl1-chip-line")) === 0, j(links));
    }
    if (tag === "on") {
      await as(n, "emp"); await go(n, "leave/apply-leave.html");
      await clip(t, ".pl1-chip");
      check("K3", "the link opens the policy's read view", /help\/policies\.html\?id=POL-2$/.test(t.url()) && (await has(t, "#pl1-policy")), t.url());
      for (const [who, page] of [["emp", "dashboard/employee.html"], ["hr", "dashboard/hr.html"], ["admin", "dashboard/admin.html"], ["mgr", "dashboard/manager.html"]]) {
        await as(n, who); await go(n, page);
        check(`K4-${who}`, `${page}: no policy link and no Policies action on the dashboard`, (await count(t, ".pl1-chip")) === 0 && (await count(t, `main a[href$="${LIST}"]`)) === 0);
      }
    }
    await n.ctx.close();
  }
}

if (ONLY.includes("C")) {
  console.log("\n--- C. Copyright and About ---");
  const lic = fs.readFileSync(path.join(ROOT, "LICENSE"), "utf8"), tp = path.join(ROOT, "THIRD-PARTY-NOTICES.txt");
  check("C1", "LICENSE: the copyright line and no open-source grant", lic.startsWith("Copyright (c) 2026 Sumit Yadav. All rights reserved.") && !/MIT License|Apache License|Permission is hereby granted/i.test(lic));
  const notices = fs.existsSync(tp) ? fs.readFileSync(tp, "utf8") : "";
  check("C2", "THIRD-PARTY-NOTICES.txt lists the installed packages with their licences", /react-router/.test(notices) && /\bMIT\b/.test(notices) && notices.length > 20000, notices.length);
  let n = await make("emp", { signIn: false }), t = n.t;
  check("C3", "the sign-in page carries the copyright line", (await text(t, "#auth-copyright")) === COPY && (await visible(t, "#auth-copyright")), await text(t, "#auth-copyright"));
  await as(n, "emp"); await go(n, HOME);
  check("C4", "the wide sidebar's footer carries it", (await text(t, "#sidebar-copyright")) === COPY && (await visible(t, "#sidebar-copyright")));
  check("C5", "About is in Help and Learning for an employee", j(await sideLink(t, "About")) === j([`/pages/${ABOUT}`]));
  await go(n, ABOUT);
  const kv = await text(t, "#about-this-app");
  check("C6", "About this app: version, build, the licence, the notices link and the copyright", /Version/.test(kv) && /Build/.test(kv) && /Proprietary/.test(kv) && (await has(t, "#about-notices-link")) && (await text(t, "#about-copyright")) === COPY, kv);
  await clip(t, "#about-notices-link"); await t.waitForSelector("#about-notices-text", { timeout: 8000 }).catch(() => {});
  check("C7", "the notices link opens the third-party notices", /react/.test(await text(t, "#about-notices-text")) && /MIT/.test(await text(t, "#about-notices-text")));
  await n.ctx.close();
  n = await make("emp", { width: 412 }); t = n.t;
  await go(n, HOME);
  check("C8", "412: the sidebar footer is hidden until the drawer opens", !(await visible(t, "#sidebar-copyright")));
  await n.ctx.close();
}

if (ONLY.includes("R")) {
  console.log("\n--- R. Reports and audit ---");
  const n = await make("admin"), t = n.t;
  await go(n, REP);
  const ids = await t.evaluate(() => [...document.querySelectorAll(".cd-report")].map((a) => a.dataset.report));
  check("R1", "the Admin's reports list both new reports", ids.includes("policy-ack-status") && ids.includes("policy-versions"), j(ids));
  await go(n, `${REP}?id=policy-ack-status`);
  const rows = await t.evaluate(() => [...document.querySelectorAll("#rep-table tbody tr")].map((r) => r.innerText));
  check("R2", "Policy acknowledgement status: one row per published policy; Code of conduct counts 2", rows.length === 8 && /Code of conduct/.test(rows.find((r) => /Code of conduct/.test(r)) ?? "") && /\b2\b/.test(rows.find((r) => /Code of conduct/.test(r)) ?? ""), j(rows.slice(0, 2)));
  const dl = t.waitForEvent("download"); await clip(t, ".tx-btn--export"); await clip(t, "#rep-export"); await dl;   /* RT4b: Export is the table's menu (Excel, PDF, CSV); its CSV is the report's own file */
  const ex = (await events(t)).filter((e) => e.kind === "report-exported");
  check("R3", "its CSV writes one audit row", ex.length === 1 && ex[0].detail === "report policy-ack-status: 8 rows", j(ex));
  await go(n, `${REP}?id=policy-versions`);
  check("R4", "Policy versions: one row per version of the ten policies", (await count(t, "#rep-table tbody tr")) === 10, await count(t, "#rep-table tbody tr"));
  await as(n, "hr"); await go(n, REP);
  const hr = await t.evaluate(() => [...document.querySelectorAll(".cd-report")].map((a) => a.dataset.report));
  check("R5", "HR has both", hr.includes("policy-ack-status") && hr.includes("policy-versions"), j(hr));
  for (const who of ["emp", "fin"]) {
    await as(n, who); await go(n, `${REP}?id=policy-versions`);
    check(`R6-${who}`, `${who}: can't run them`, !(await has(t, "#rep-table")));
  }
  const kinds = ((await events(t)).filter((e) => /^policy-/.test(e.kind)));
  check("R7", "the fixture's two acknowledgements are audit rows", kinds.filter((e) => e.kind === "policy-acknowledged").length === 2, j(kinds.map((e) => e.kind)));
  await as(n, "admin"); await go(n, "system/audit-log.html");
  await t.locator('#al-filters select[id$="-preset"]').selectOption("").catch(() => {}); await sleep(t);
  const opts = await texts(t, "#al-kind option");
  check("R8", "the audit log names the acknowledgements: Policy acknowledged, among the Documents rows", opts.some((o) => o.startsWith("Policy acknowledged")) && /Policy acknowledged/.test(await text(t, "main")), j(opts.filter((o) => /Policy/.test(o))));
  await n.ctx.close();
}

if (ONLY.includes("Q")) {
  console.log("\n--- Q. Print ---");
  const n = await make("emp"), t = n.t;
  // September, as pay.mjs Q prints it (a month from the new engine with every line runs to more pages at HEAD already: parked, PL1 report)
  await go(n, "payroll/payslip-view.html?month=2026-09");
  await t.emulateMedia({ media: "print" });
  const pdf = (await t.pdf({ format: "A4", printBackground: true })).toString("latin1");
  const pages = (pdf.match(/\/Type\s*\/Page[^s]/g) ?? []).length;
  check("Q1", "the September payslip prints on ONE A4 page, with no policy link", pages === 1 && (await count(t, ".pl1-chip")) === 0, pages);
  await t.emulateMedia({ media: "screen" });
  await go(n, "payroll/payslips.html");
  const onScreen = await visible(t, ".pl1-chip");
  await t.emulateMedia({ media: "print" }); await sleep(t);
  check("Q2", "My payslips: the link shows on screen and is never printed", onScreen && !(await visible(t, ".pl1-chip")) && !(await visible(t, ".pl1-chip-line")));
  await t.emulateMedia({ media: "screen" });
  await n.ctx.close();
}

if (ONLY.includes("V")) {
  console.log("\n--- V. Phone and desktop, light and dark ---");
  const sets = [["emp", LIST, "list"], ["emp", `${LIST}?id=POL-2`, "read"], ["hr", `${LIST}?tab=manage`, "manage"], ["hr", `${LIST}?id=POL-1`, "admin"], ["hr", `${LIST}?tab=manage#new`, "form"],
    ["emp", ABOUT, "about"], [null, "auth/login.html", "login"], ["emp", "leave/apply-leave.html", "leave"], ["emp", "attendance/my-attendance.html", "attendance"], ["joiner", "account/my-onboarding.html", "onboarding"],
    ["emp", REQ, "resign"], ["emp", `${REQ}?tab=helpdesk`, "ticket"], ["emp", "inventory/my-assets.html", "assets"], ["emp", "payroll/payslips.html", "payslips"]];
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const bad = [];
    for (const [who, page, name] of sets) {
      const n = await make(who ?? "emp", { width, theme, signIn: who !== null });
      if (who) await go(n, page.replace("#new", ""));
      if (name === "form") await clip(n.t, "#pl1-new");
      if (name === "ticket") await clip(n.t, "#ticket-new");
      if (await sideways(n.t)) bad.push(name);
      if (width === 412 && name === "list") {
        const fit = await n.t.evaluate(() => [...document.querySelectorAll("#pl1-list .pl1-card")].every((c) => c.getBoundingClientRect().right <= document.documentElement.clientWidth + 1));
        check(`V1-${theme}`, `412 ${theme}: every policy card fits the phone`, fit);
      }
      if (name === "form") {
        const over = await n.t.evaluate(() => { const f = document.querySelector("#pl1-form")?.getBoundingClientRect(); return f ? [...document.querySelectorAll("#pl1-form input, #pl1-form select, #pl1-form textarea")].filter((e) => e.getClientRects().length && e.getBoundingClientRect().right > f.right + 1).map((e) => e.id) : ["no form"]; });
        check(`V2-${width}${theme}`, `${width} ${theme}: every field of the policy form stays inside the form`, over.length === 0, j(over));
      }
      await SHOT(n.t, `V-${name}-${width}-${theme}`, !["form", "ticket"].includes(name));
      await n.ctx.close();
    }
    check(`V-${width}${theme}`, `${width} ${theme}: no sideways page scroll on the ${sets.length} pages`, bad.length === 0, j(bad));
  }
}

if (ONLY.includes("E")) {
  console.log("\n--- E. Errors ---");
  check("E1", "no page error and no console error in the whole run", errs.length === 0, errs.slice(0, 3).join(" | "));
}
console.log(`\npassed ${passed}, failed ${failed}`);
await browser.close(); stop();
process.exit(failed ? 1 : 0);