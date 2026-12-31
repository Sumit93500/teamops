// req.mjs: a page round's parity harness (built by mk-harness.py from att.mjs; edit req-sections.mjs.txt) (msedge, headless). usage: node att.mjs <app dist> <pristine tree> <shots dir>   ONLY=<letters>
// Old page (pristine) and new route, same session, fixed clock (Mon 28 Sep 2026 10:00 IST), fresh storage. Compared in main#main:
// the visible text (innerText), every control (buttons and links shown, their disabled state; inputs, radios, selects and their
// values), each table's rows, and the toasts. A question before an action is window.confirm on the old page, the in-app dialog on
// the new one (round 4); both are answered.
//   M  mark attendance, as each role: as opened; Work from home picked, Check in; Check out
//   Y  my attendance, as each role: as opened; each earlier month; Request fix (filled in; time missing refused; sent); Cancel (Sneha's)
//   S  shifts (a sample page), as each role: as opened; a placeholder's toast
//   P  phone cards at 412 on every table of these pages
//   T  team attendance (round 9)   G  regularization (round 9)
//   X  shots: each page at 1280 and 412, light and dark, old and new
import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import path from "node:path";
import fs from "node:fs";
const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const EDGE = path.join(HERE, "..", "edge");
const { chromium } = createRequire(path.join(EDGE, "x.js"))("playwright-core");
const { useLocalFonts } = await import(new URL("file:///" + path.join(EDGE, "lib", "local-fonts.mjs").replace(/\\/g, "/")).href);
const [DIST, PRIST, SHOTS] = process.argv.slice(2);
const ONLY = process.env.ONLY ?? "IKMCPX";
fs.mkdirSync(SHOTS, { recursive: true });
const t0 = Date.now();
const srvN = spawn("python", [path.join(HERE, "spa-serve.py"), "9983", DIST], { stdio: "ignore" });
const srvO = spawn("python", [path.join(EDGE, "lib", "serve.py"), "9984", PRIST], { stdio: "ignore" });
const stop = () => { try { srvN.kill(); srvO.kill(); } catch {} };
process.on("exit", stop); process.on("uncaughtException", (e) => { console.error(e); stop(); process.exit(1); });
const N = "http://127.0.0.1:9983", O = "http://127.0.0.1:9984";
for (const u of [N + "/", O + "/pages/errors/404.html"]) { for (let i = 0; i < 60; i++) { try { if ((await fetch(u)).ok) break; } catch {} await new Promise((r) => setTimeout(r, 500)); } }
const WHO = { admin: ["Aarav Mehta", "EMP-1001"], hr: ["Priya Nair", "EMP-1003"], fin: ["Kabir Shah", "EMP-1008"], emp: ["Arjun Kapoor", "EMP-1105"], mgr: ["Sneha Rao", "EMP-1029"] };
const ROLES = Object.keys(WHO);
const UA = "Mozilla/5.0 (Linux; Android 14; Pixel 6a) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Mobile Safari/537.36";
const SIZES = { 412: { viewport: { width: 412, height: 915 }, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true, userAgent: UA }, 1280: { viewport: { width: 1280, height: 900 } } };
const browser = await chromium.launch({ headless: true, args: ["--disable-gpu", "--disable-partial-raster"] });
// F2 (the brief, item 5): the app no longer draws a control with nothing behind it; the old pages' ones ([data-not-implemented])
// are hidden as they appear (in every context: the app has none), so the rest compares as before.
const F2_PAST = () => { const sweep = () => document.querySelectorAll("[data-not-implemented]:not([data-f2-past])").forEach((e) => { e.dataset.f2Past = ""; e.hidden = true; e.style.setProperty("display", "none", "important"); });
  new MutationObserver(sweep).observe(document, { childList: true, subtree: true }); };
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(16)} ${label}${detail !== "" ? `  -> ${String(detail).slice(0, 500)}` : ""}`); };
const j = JSON.stringify;

async function open(base, who, page, { width = 1280, theme = "light" } = {}) {
  const ctx = await browser.newContext({ ...SIZES[width], timezoneId: "Asia/Kolkata" });
  await ctx.addInitScript(F2_PAST);
  await useLocalFonts(ctx);
  await ctx.clock.setFixedTime(new Date(process.env.CLOCK ?? "2026-09-28T10:00:00+05:30"));
  await ctx.addInitScript(([w, th]) => {
    if (sessionStorage.getItem("a-set")) return;
    sessionStorage.setItem("a-set", "1"); localStorage.clear();
    localStorage.setItem("officeos:asset-requests", JSON.stringify({ version: 1, nextNum: 3, records: [{ id: "ARQ-1", userId: "EMP-1105", assetType: "laptop", reason: "My laptop is over 3 years old and too slow for builds", replacesTag: "AST-0188", status: "cancelled", stage: "done", managerId: "EMP-1029", appliedOn: "2026-09-17", assetTag: null, history: [{ stage: "manager", byUserId: "EMP-1105", decision: "applied", at: "2026-09-17T04:45:00.000Z", note: "" }, { stage: "done", byUserId: "EMP-1105", decision: "cancelled", at: "2026-09-18T04:45:00.000Z", note: "" }] }, { id: "ARQ-2", userId: "EMP-1017", assetType: "monitor", reason: "A second monitor for the weekly sales reports", replacesTag: null, status: "cancelled", stage: "done", managerId: null, appliedOn: "2026-09-24", assetTag: null, history: [{ stage: "manager", byUserId: "EMP-1017", decision: "applied", at: "2026-09-24T07:10:00.000Z", note: "" }, { stage: "done", byUserId: "EMP-1017", decision: "cancelled", at: "2026-09-25T07:10:00.000Z", note: "" }] }] }));   // IT2 (behaviour): the old asset-request chain is closed in the app (nothing of it waits), so both sides start with its two seed requests cancelled

    localStorage.setItem("officeos:theme", JSON.stringify(th));
    localStorage.setItem("officeos:session", JSON.stringify({ userLabel: w[0], employeeId: w[1], signedInAt: 1790000000000 }));
  }, [WHO[who], theme]);
  const t = await ctx.newPage();
  const errs = []; t.on("pageerror", (e) => errs.push(e.message)); t.on("console", (m) => { if (m.type() === "error") errs.push("console: " + m.text()); });
  await t.goto(base + "/pages/" + page); await t.waitForLoadState("load"); await t.evaluate(() => document.fonts.ready); await t.waitForTimeout(400);
  return { ctx, t, errs, at: new URL(t.url()).pathname };
}
const read = (t) => t.evaluate(() => {
  // RT4b: the table tools (Filters, Export, the chips) are new on every table and not on the old pages; read past them
  if (!document.getElementById("rt4b-past")) document.head.append(Object.assign(document.createElement("style"), { id: "rt4b-past", textContent: ".tx-bar,.tx-filters,.tx-menu,.tx-chips-row,main #tally-export,main #tally-range,main .fin-cats{display:none!important}" }));   // TL1: and Export to Tally, new on the money pages; FIN (B6): the category tabs (finr P4)
  const m = document.querySelector("main#main");
  if (!m) return null;
  const vis = (e) => e.getClientRects().length > 0;
  // RT2: one status vocabulary on both sides (Rejected/Declined -> Denied, Cancelled -> Withdrawn); the new sortable Status/Decision headings are read past
  const tx = (s) => s.replace(/\s+/g, " ").trim().replace(/\b(Rejected|Declined)\b/g, "Denied").replace(/\bCancelled\b/g, "Withdrawn").replace(/\bIn review\b/g, "Pending");   // RT2: a pending request's progress card says Pending
  const rt2Sort = (c) => c.classList.contains("sort-btn") && /^(Status|Decision)\b/.test(c.textContent.trim());
  return {
    // L2 (ruled): the inbox's type filter gains "Location" and Who approves what gains "Home location changes: An Admin" (the
    // React app's sixth kind, checked in locs.mjs); read without them so the rest still matches the old page.
    // L4 (the brief): HR's inbox gains a read-only "Location changes" tab (checked in locs.mjs V); read without it too.
    // SH1 (the brief): the type filter gains "Overtime" and Who approves what gains "Overtime: Manager; HR or an Admin for people
    // without one" (the eighth kind, checked in sh1.mjs O); read without them too.
    // FS1 (the brief, item 4): Claim expense's Receipt is a file picker now (checked in fs1.mjs U, R, K); read without that field on both sides
    // OX1 (layout; the Resignation card on My requests, react/ox1.mjs E): read past on the app's side, with the Exit and Task types
    text: tx(m.innerText).replace(" " + tx(document.getElementById("resignation")?.innerText ?? "\u0000") + " ", " ").replace(/^My requests Claim expense (?=Claim expense )/, "") /* CH1 (layout; Claim expense lost its breadcrumb, a sidebar page: react/ch1.mjs A5) */.replace(" " + tx(document.getElementById("claim-tabs")?.innerText ?? "\u0000") + " ", " ").replace(" " + tx(document.getElementById("claim-extras")?.innerText ?? "\u0000") + " ", " ")   /* TE1 (layout; Claim expense's tabs and the claim's own part, react/te1.mjs J, M) */
      .replace(tx(document.getElementById("expense-receipt")?.closest(".form-field")?.innerText ?? "\u0000"), "").replace(" Asset Salary Location Profile Overtime ", " Asset Salary ").replace(" Overtime Manager; HR or an Admin for people without one", "").replace(" Asset Salary Location Profile ", " Asset Salary ").replace(" Asset Salary Location ", " Asset Salary ").replace(" Home location changes An Admin", "").replace(" Visits Manager; HR or an Admin for people without one", "").replace(/ Sign-in Visit /, " Sign-in ").replace(/((?:Rejected|Denied) \d+) Location changes/, "$1").replace(" Attendance Shift ", " Attendance ").replace(/((?:Rejected|Denied) \d+) Helpdesk \d+/, "$1") /* RT2: tx made it Denied first */ /* HD1 (layout; the Helpdesk tab, react/hd1.mjs) */,   // AT1 (layout; the Shift type)
    // MG1 (the brief, E): the inbox's Delegate my approvals / Delegations card, Approval rules, the handed-on card and the Delegated /
    // Escalated chips are the app's own (checked in react/mg1.mjs B, C): their controls and hidden ids are read past on the app's side
    controls: [...m.querySelectorAll("button, a.btn, input, select, textarea")].filter((c) => vis(c) && !rt2Sort(c) && !/^Choose a date for /.test(c.getAttribute("aria-label") ?? "") /* POLISH-1 (T): the app's own calendar button beside a date */).filter((c) => !c.closest("#delegation-card, #approval-rules, #handed-on, .ap-chips")).filter((c) => !c.closest("#resignation") /* OX1 */).filter((c) => !c.closest("#claim-tabs, #claim-extras") /* TE1 */).filter((c) => !c.closest(".form-field")?.querySelector("#expense-receipt")).filter((c) => !(c.tagName === "BUTTON" && c.getAttribute("role") === "tab" && tx(c.textContent) === "Location changes")).filter((c) => !(c.getAttribute("role") === "tab" && /^Helpdesk \d+$/.test(tx(c.textContent))) /* HD1 */).map((c) => [c.tagName, tx(c.tagName === "TEXTAREA" ? "" : c.tagName === "SELECT" ? c.textContent.replace("AttendanceShift", "Attendance").replace(/SalaryLocation(Profile)?(Overtime)?(Sign-in)?(Visit)?(IT)?(Trip)?(Advance)?(Exit)?(Task)?(Helpdesk)?(Goal)?(Review)?(Appeal)?(Plan)?(Opening)?(Offer)?(Pay item)?(Settlement)?$/, "Salary") /* PY2 (layout; the Settlement type: react/py2.mjs) */ /* PY1 (layout; the Pay item type: react/py1.mjs) */ /* RC1 (layout; the Opening and Offer types: react/rc1.mjs) */ /* PM2 (layout; the Appeal and Plan types: react/pm2.mjs) */ /* PM1 (layout; the Goal and Review types) */ /* HD1 (layout; the Helpdesk type) */   /* TE1 (layout; the Trip and Advance types) */   /* AT1 (layout; the Shift type, at1.mjs E) */ : c.textContent) || tx(c.getAttribute("aria-label") || c.name || c.id || ""), c.disabled ?? null, c.type === "radio" || c.type === "checkbox" ? c.checked : c.value ?? null]),
    tables: [...m.querySelectorAll("table")].map((tb) => [...tb.querySelectorAll("tbody tr")].filter(vis).map((r) => [...r.cells].map((c) => tx(c.innerText)))),
    hiddenIds: [...m.querySelectorAll("[id]")].filter((e) => e.hidden && !e.closest("#delegation-card, #approval-rules, #handed-on, .ap-chips, #claim-tabs, #claim-extras" /* TE1 */)).map((e) => (/^reason-\d+$|^_r_\w*_$/.test(e.id) ? "reason" : e.id)).sort(),
    cal: [...m.querySelectorAll(".calendar__day")].map((c) => c.className.replace("calendar__day ", "")).join("|"),
  };
});
const toasts = (t) => t.evaluate(() => [...document.querySelectorAll(".toast")].map((e) => e.className + " | " + e.querySelector(".toast__text").textContent.trim()));
function where(x, y) {
  x = x ?? "(nothing)"; y = y ?? "(nothing)";
  let i = 0; while (i < x.length && x[i] === y[i]) i++;
  return `at ${i}: old …${x.slice(Math.max(0, i - 80), i + 220)}… new …${y.slice(Math.max(0, i - 80), i + 220)}…`;
}
// F2 (the brief, items 4 and 5): the old inbox's sample requests (types Access, Purchase, System; nothing behind them) aren't shown
// any more, nor the links to placeholder pages (Approval rules): read past on the old side; AS2 restored Request an asset and added the IT type, so those compare as they are, the IT type option read past on the app side. The inbox's free text
// is left out on both sides (its tab counts include the samples); its rows, controls and the other pages' text still compare.
// A counter with nothing filtered reads by the one rule ("Showing 0 of 0 pending requests" is "0 pending requests").
const SAMPLE_TYPES = /^(Access|Purchase|System)$/;
const EMPTY_ROW = /^Nothing (is waiting for you|here for these filters)\.$/;
const emptyRows = (rows) => !rows.length || (rows.length === 1 && rows[0].length === 1 && EMPTY_ROW.test(rows[0][0]));
// FIN (C14, C15): a With cell "Waiting for <name>" (or "Waiting for payment by <name>") and an Actions cell's Request cancellation, read as the old words
const finCell = (c) => c.replace(/^Waiting for payment by /, "Payment: ").replace(/^Waiting for /, "").replace(/ ?Request cancellation$/, "");
const f2Req = (x, old) => {
  if (!x || typeof x !== "object") return x;
  if (Array.isArray(x)) {
    const arr = x.map((v) => f2Req(v, old));
    // a table's rows (arrays of cells): the old samples' rows read past
    if (!(arr.length && arr.every((row) => Array.isArray(row) && row.every((c) => typeof c === "string")))) return arr;
    const kept = (old ? arr.filter((row) => !row.some((c) => SAMPLE_TYPES.test(c))) : arr).map((row) => row.map(finCell));   // FIN: see finCell
    return emptyRows(kept) ? [["(empty)"]] : kept;   // an empty table, shown empty or with its empty row
  }
  const o = { ...x };
  if (typeof o.text === "string") {
    if (/^Approvals Everything waiting/.test(o.text)) delete o.text;
    else o.text = (old ? o.text : o.text.replace(" Asset IT Attendance ", " Asset Attendance ").replace(" Request an asset My IT requests ", " Request an asset ")).replace(/Showing (\d+) of \1 /g, "$1 ").replace(/\b1 requests\b/g, "1 request");
  }
  // the inbox's tab counts include the old samples: read as "Pending #" on both sides (the rows themselves still compare)
  if (Array.isArray(o.controls)) o.controls = o.controls.map((c) => (c[0] === "BUTTON" && /^(Pending|Approved|Rejected|Denied) \d+$/.test(c[1]) /* RT2: Denied */ ? [c[0], c[1].replace(/\d+$/, "#"), ...c.slice(2)] : c));
  // AS2: "Request an asset" is a link to the old page and a button here (it opens the dialog): the same control, the same words
  if (Array.isArray(o.controls)) o.controls = o.controls.map((c) => (c[1] === "Request an asset" ? ["A", c[1], null, null] : c));
  // FIN (B9, C16): the inbox's "Approved and rejected" history tab (finr P17) and Claim expense's 60-day hint (finr D6) are the app's own: read past
  if (!old && Array.isArray(o.controls)) o.controls = o.controls.filter((c) => !(c[0] === "BUTTON" && /^Approved and rejected\b/.test(c[1])));
  // FIN (C14, C15): "Waiting for <name>" in the With column (finr P5), Request cancellation on an approved leave or claim (finr P9, P10) and its
  // sentence under the list are the app's own: read as the old words
  if (typeof o.text === "string") o.text = o.text.replace(/ Waiting for payment by /g, " Payment: ").replace(/ Waiting for /g, " ").replace(/ Request cancellation(?= )/g, "")   // both sides: the progress card said "Waiting for" already
    .replace("Once a leave or a claim is approved, ask for its cancellation with a reason: the approver decides.", "Once it is approved or rejected, it can't be changed.");
  if (!old && Array.isArray(o.controls)) o.controls = o.controls.filter((c) => !(c[0] === "BUTTON" && c[1] === "Request cancellation"));
  if (Array.isArray(o.tables)) o.tables = o.tables.map((rows) => rows.map((row) => row.map(finCell)));
  if (!old && typeof o.text === "string") o.text = o.text.replace(/Claims can go back up to \d+ days\. One older than 30 days is marked Late claim for the approver\./, "Claims must be sent within 30 days of the spending.");
  // IT2: My requests links to My IT requests (the app's own page): that link is read past on the app side
  if (!old && Array.isArray(o.controls)) o.controls = o.controls.filter((c) => c[1] !== "My IT requests");
  // AS2: the type filter has the IT type (IT requests are listed here); its option is read past on the app side
  if (!old && Array.isArray(o.controls)) o.controls = o.controls.map((c) => (c[0] === "SELECT" ? [c[0], String(c[1]).replace("AssetITAttendance", "AssetAttendance"), ...c.slice(2)] : c));
  if (old && Array.isArray(o.controls)) o.controls = o.controls.filter((c) => !/Approval rules/.test(j(c)));
  if (Array.isArray(o.tables)) o.tables = o.tables.map((rows) => (old ? rows.filter((row) => !row.some((c) => SAMPLE_TYPES.test(c))) : rows)).map((rows) => (emptyRows(rows) ? [["(empty)"]] : rows));
  return o;
};
function compare(n, label, a0, b0) {
  const a = f2Req(a0, true), b = f2Req(b0, false);
  if (!a || !b) { check(n, label, false, `old ${j(a)?.slice(0, 100)} new ${j(b)?.slice(0, 100)}`); return; }
  const diff = Object.keys(a).filter((k) => j(a[k]) !== j(b[k]));
  check(n, label, diff.length === 0, diff.length ? diff.map((k) => `${k}: ${where(j(a[k]), j(b[k]))}`).join(" ; ") : `${(a.text ?? "").length} chars, ${a.controls.length} controls, ${a.tables.map((x) => x.length).join("+") || 0} rows`);
}
async function both(who, page) { return { o: await open(O, who, page), n: await open(N, who, page) }; }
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
async function pages(letter, page, rolesFn) {
  for (const who of ROLES) {
    const x = await both(who, page);
    if (x.o.at !== x.n.at || !x.o.at.endsWith(page)) {
      check(`${letter}.${who}`, `${who} on ${page}: lands where the old site does`, x.o.at === x.n.at, `${x.o.at} | ${x.n.at}`);
    } else {
      compare(`${letter}1.${who}`, `${who} on ${page}: as it opens`, await read(x.o.t), await read(x.n.t));
      if (rolesFn) await rolesFn(who, x);
      if (x.o.errs.length || x.n.errs.length) check(`${letter}9.${who}`, "no page errors", false, j([x.o.errs, x.n.errs]));
    }
    await x.o.ctx.close(); await x.n.ctx.close();
  }
}

// ---- req.mjs's own sections (round 13a), spliced into att.mjs's core by mk-harness.py ----
//   I  approvals inbox, as each role: as opened; each tab, each type; a pending row's title opens the card (its text, focus;
//      Escape closes it, focus back); Approve the first decidable request and Reject the next (no reason refused, then one)
//   M  my requests, as each role: as opened; each tab, each type; Cancel the first cancellable one (question, toast, page)
//   C  claim expense, as each role: as opened; an amount over the receipt limit (hint, chain); empty sent (the first error
//      under its field); a whole claim sent: the toasts, the button, where it lands
const settle = (t, ms = 250) => t.waitForTimeout(ms);
// FS1 (the brief, item 4): an old claim's receipt text is labelled "Entered as text" on the card (fs1.mjs V6); read without the label
const fs1Req = (v) => JSON.parse(j(v ?? null).replace(/ ?Entered as text/g, ""));
const same = (n, label, a0, b0) => { const a = f2Req(a0, true), b = f2Req(fs1Req(b0), false); const bad = a.map((v, i) => j(v) === j(b[i])).indexOf(false); check(n, label, bad === -1 && a.length === b.length, bad === -1 ? `${a.length} steps` : `step ${bad}: ${where(j(a[bad]), j(b[bad]))}`); };
const modalState = (t) => t.evaluate(() => { const m = document.querySelector(".modal.is-open"); return m ? [m.querySelector(".modal__title")?.textContent, m.querySelector(".modal__desc")?.textContent, document.activeElement.id, [...m.querySelectorAll(".form-error")].map((e) => [e.id, e.textContent])] : null; });
// The card as the old one drew it: round 13b's Reject / Approve (the footer's .btn-group) left out; K checks them.
const cardState = (t) => t.evaluate(() => {
  const c = document.getElementById("approval-card");
  // closed: the old card stays in the page without is-open, the new one is removed; neither shows anything
  if (!c || !c.classList.contains("is-open")) return [false];
  const copy = c.cloneNode(true); copy.querySelector(".modal__footer .btn-group")?.remove(); document.body.append(copy);
  const text = copy.innerText.replace(/\s+/g, " ").trim(); copy.remove();
  return [true, c.dataset.state, text, document.activeElement?.id || document.activeElement?.textContent?.trim().slice(0, 40)];
});
const cardButtons = (t) => t.evaluate(() => [...document.querySelectorAll("#approval-card.is-open .modal__footer a, #approval-card.is-open .modal__footer button")].map((b) => b.textContent.trim()));

if (ONLY.includes("I")) {
  console.log("--- I. Approvals inbox ---");
  await pages("I", "requests/approvals-inbox.html", async (who, x) => {
    const steps = async (t) => {
      const out = [];
      for (const i of [1, 2, 0]) { await t.click(`.table__toolbar .tabs__tab >> nth=${i}`); await settle(t, 150); out.push(await read(t)); }
      const types = await t.evaluate(() => [...document.querySelectorAll('select[aria-label="Filter by type"] option')].map((o) => o.value).filter((v) => v !== "it" && v !== "location" && v !== "profile" && v !== "overtime" && v !== "sign-in" && v !== "visit" && v !== "shift" && v !== "trip" && v !== "advance" && v !== "exit" && v !== "task" /* OX1 */ && v !== "helpdesk" /* HD1 */ && v !== "goal" && v !== "review" /* PM1 */ && v !== "appeal" && v !== "plan" /* PM2 */ && v !== "opening" && v !== "offer" /* RC1 */ && v !== "pay item" /* PY1 */ && v !== "settlement" /* PY2 */ /* TE1 (layout; the app's own types, react/te1.mjs J, A) */));   // AT1: Shift (at1.mjs E)   // CV1: Visit (cv1.mjs E)   // SH1: Overtime (sh1.mjs); L2: Location is new (locs.mjs); E1: Profile (e1.mjs)
      for (const v of [...types.slice(1), ""]) { await t.selectOption('select[aria-label="Filter by type"]', v); await settle(t, 100); out.push((await read(t)).tables); }
      return out;
    };
    same(`I2.${who}`, `${who}: each tab, each type`, await steps(x.o.t), await steps(x.n.t));
    const card = async (t) => {
      const title = await t.$('#inbox-table [data-card]'); if (!title) return ["no card title"];
      await title.click(); await settle(t, 300);
      const open = await cardState(t);
      await t.keyboard.press("Escape"); await settle(t, 200);
      return [open, await cardState(t), await t.evaluate(() => document.activeElement?.textContent?.trim().slice(0, 60))];
    };
    same(`I3.${who}`, `${who}: a pending title opens the card (text, focus); Escape closes it, focus back to the title`, await card(x.o.t), await card(x.n.t));
    const decide = async (t, x2) => {
      const out = [];
      const approve = await t.$('#inbox-table tbody button:has-text("Approve"):visible:not([data-not-implemented])');
      if (!approve) return ["nothing to decide"];
      await ask(x2, '#inbox-table tbody button:has-text("Approve"):visible:not([data-not-implemented]) >> nth=0', true); await settle(t, 400);
      out.push(x2.msg, await toasts(t), await read(t));
      if (await t.$('#inbox-table tbody button:has-text("Reject"):visible:not([data-not-implemented])')) {
        await t.click('#inbox-table tbody button:has-text("Reject"):visible:not([data-not-implemented]) >> nth=0'); await settle(t, 300);
        out.push(await modalState(t));
        await t.click('.modal.is-open button[type="submit"]'); await settle(t, 200); out.push(await modalState(t));
        await t.fill(".modal.is-open textarea", "Please send it again with details"); await t.click('.modal.is-open button[type="submit"]'); await settle(t, 400);
        out.push(await toasts(t), await read(t));
      }
      return out;
    };
    same(`I4.${who}`, `${who}: Approve the first decidable request (question, toast, page), Reject the next (no reason refused, then one)`, await decide(x.o.t, x.o), await decide(x.n.t, x.n));
    // the newest toast only: earlier steps' toasts may still be fading, at different moments on each side
    const sample = async (t) => { const b = await t.$("#inbox-table [data-not-implemented]:visible"); if (!b) return "none"; await b.click(); await settle(t, 200); return (await toasts(t)).at(-1); };
    const [sa, sb] = [await sample(x.o.t), await sample(x.n.t)];
    check(`I5.${who}`, `${who}: a sample row's button: its toast`, j(sa) === j(sb), j([sa, sb]));
  });
}

// K (round 13b): the card's own Approve / Reject. The old card had none, so the reference is the same decision taken on the
// old inbox's row: the same question, toasts, inbox page and bell count after. The new card's footer is More (none on the
// inbox's cards), then Reject and Approve; the card closes as either starts, and focus comes back afterwards.
if (ONLY.includes("K")) {
  console.log("\n--- K. Deciding on the card (new) as on the old row ---");
  const bellLabel = (t) => t.evaluate(() => document.querySelector(".topbar__icon-btn--dot[aria-haspopup]")?.getAttribute("aria-label") ?? null);
  for (const who of ["admin", "hr", "fin", "mgr"]) {
    for (const which of ["Approve", "Reject"]) {
      const x = await both(who, "requests/approvals-inbox.html");
      const row = '#inbox-table tbody tr:has([data-card]) >> nth=0';
      if (!(await x.n.t.$('#inbox-table [data-card]'))) { check(`K0.${who}.${which}`, `${who}: nothing waits, so no card to decide`, true, "skipped"); await x.o.ctx.close(); await x.n.ctx.close(); continue; }
      // new: open the first pending row's card, then its button
      await x.n.t.click('#inbox-table [data-card] >> nth=0'); await settle(x.n.t, 300);
      const footer = await cardButtons(x.n.t);
      const out = { o: [], n: [] };
      if (which === "Approve") {
        await ask(x.n, "#approval-card.is-open .modal__footer button:has-text('Approve')", true); await settle(x.n.t, 400);
        await ask(x.o, `${row} >> button:has-text("Approve")`, true); await settle(x.o.t, 400);
        out.n.push(x.n.msg); out.o.push(x.o.msg);
      } else {
        await x.n.t.click("#approval-card.is-open .modal__footer button:has-text('Reject')"); await settle(x.n.t, 300);
        await x.o.t.click(`${row} >> button:has-text("Reject")`); await settle(x.o.t, 300);
        for (const [k, t] of [["o", x.o.t], ["n", x.n.t]]) {
          out[k].push(await t.evaluate(() => Boolean(document.querySelector("#approval-card.is-open"))), await modalState(t));
          await t.click('.modal.is-open button[type="submit"]'); await settle(t, 200); out[k].push(await modalState(t));
          await t.fill(".modal.is-open textarea", "Not this week, please"); await t.click('.modal.is-open button[type="submit"]'); await settle(t, 400);
        }
      }
      for (const [k, t] of [["o", x.o.t], ["n", x.n.t]]) out[k].push(await toasts(t), await read(t), await bellLabel(t));
      const focus = await x.n.t.evaluate(() => document.activeElement?.getAttribute("aria-label") || document.activeElement?.textContent?.trim().slice(0, 40) || document.activeElement?.tagName);
      same(`K1.${who}.${which}`, `${who}: ${which} from the card does what ${which} on the old row did: question/modal, toasts, the inbox after, the bell's count`, out.o, out.n);
      check(`K2.${who}.${which}`, `${who}: the card's footer is Reject, Approve (no More on the inbox's card); the card closed; focus back (the row is gone: the bell)`,
        j(footer) === j(["Reject", "Approve"]) && !(await x.n.t.$("#approval-card.is-open")) && /Waiting for you/.test(focus ?? ""), j([footer, focus]));
      await x.o.ctx.close(); await x.n.ctx.close();
    }
  }
  // from the bell on a dashboard: the card has More, then Reject and Approve; Approve decides it and the bell's count drops
  const x = await open(N, "hr", "dashboard/hr.html");
  const before = await bellLabel(x.t);
  await x.t.click(".topbar__icon-btn--dot[aria-haspopup]"); await settle(x.t, 300);
  await x.t.click("#bell-panel .bell-panel__item >> nth=0"); await settle(x.t, 300);
  const footer = await cardButtons(x.t);
  await ask(x, "#approval-card.is-open .modal__footer button:has-text('Approve')", true); await settle(x.t, 400);
  const after = await bellLabel(x.t);
  const n = (s) => Number(/(\d+)/.exec(s ?? "")?.[1] ?? NaN);
  check("K3.hr.bell", "HR on the dashboard: bell, first item's card: More, Reject, Approve; Approve asks, decides, and the bell's count drops by one",
    j(footer) === j(["More", "Reject", "Approve"]) && /^Approve this request\?/.test(x.msg ?? "") && n(after) === n(before) - 1, j([footer, x.msg?.slice(0, 60), before, after, await toasts(x.t)]));
  await x.ctx.close();
}

// Z (round 13b): shots of the new card with its Reject / Approve, from the bell, 1280 and 412, light and dark (new only)
if (ONLY.includes("Z")) {
  let k = 0;
  for (const width of [1280, 412]) for (const theme of ["light", "dark"]) {
    const x = await open(N, "hr", "dashboard/hr.html", { width, theme });
    await x.t.click(".topbar__icon-btn--dot[aria-haspopup]"); await settle(x.t, 300);
    await x.t.click("#bell-panel .bell-panel__item >> nth=0"); await settle(x.t, 400);
    await x.t.screenshot({ path: path.join(SHOTS, `card-decide-${width}-${theme}.png`) }); k++;
    await x.ctx.close();
  }
  check("Z1", "card shots written", k === 4, `${k} files`);
}

if (ONLY.includes("M")) {
  console.log("\n--- M. My requests ---");
  await pages("M", "requests/my-requests.html", async (who, x) => {
    const steps = async (t) => {
      const out = [];
      for (const i of [1, 2, 3, 0]) { await t.click(`.table__toolbar .tabs__tab >> nth=${i}`); await settle(t, 150); out.push(await read(t)); }
      for (const v of ["leave", "asset", "attendance", "expense", ""]) { await t.selectOption('select[aria-label="Filter by type"]', v); await settle(t, 100); out.push((await read(t)).tables); }
      return out;
    };
    same(`M2.${who}`, `${who}: each tab, each type`, await steps(x.o.t), await steps(x.n.t));
    const cancel = async (t, x2) => {
      if (!(await t.$('main tbody button:text-is("Cancel"):visible'))) return ["nothing to cancel"];   // FIN: not Request cancellation
      await ask(x2, 'main tbody button:text-is("Cancel") >> nth=0', true); await settle(t, 400);
      return [x2.msg, await toasts(t), await read(t)];
    };
    same(`M3.${who}`, `${who}: Cancel the first cancellable request: question, toast, page`, await cancel(x.o.t, x.o), await cancel(x.n.t, x.n));
  });
}

if (ONLY.includes("C")) {
  console.log("\n--- C. Claim expense ---");
  await pages("C", "requests/claim-expense.html", async (who, x) => {
    const steps = async (t) => {
      const out = [];
      await t.fill("#expense-amount", "60000"); await settle(t, 150); out.push(await read(t));
      await t.fill("#expense-amount", ""); await t.click('#expense-form button[type="submit"]'); await settle(t, 250);
      out.push(await t.evaluate(() => [document.activeElement.id, [...document.querySelectorAll("#expense-form .form-error")].map((e) => [e.id, e.textContent])]), await toasts(t));
      await t.selectOption("#expense-category", "travel"); await t.fill("#expense-amount", "1850"); await t.fill("#expense-date", "2026-09-25");
      if (await t.locator("input#expense-receipt").count()) await t.fill("#expense-receipt", "cab.pdf");   // the old page: the name only
      else await t.locator("#expense-receipt [data-file-input]").setInputFiles({ name: "cab.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\ntrailer << /Root 1 0 R >>\n%%EOF\n", "latin1") });   // FS1: the file await t.fill("#expense-reason", "Cab to the client office"); await settle(t, 150);
      out.push(await read(t));
      await t.click('#expense-form button[type="submit"]'); await settle(t, 300);
      out.push(await toasts(t), await t.evaluate(() => document.querySelector('#expense-form button[type="submit"]').disabled));
      await t.waitForTimeout(1600); out.push(new URL(t.url()).pathname);
      return out;
    };
    same(`C2.${who}`, `${who}: over the receipt limit; empty refused under the field; a whole claim sent: toasts, button, landing`, await steps(x.o.t), await steps(x.n.t));
  });
}

async function phoneCards(letter, list) {
  for (const [who, page] of list) {
    const o = await open(O, who, page, { width: 412 }), n = await open(N, who, page, { width: 412 });
    await o.t.waitForTimeout(700);
    const cards = (t) => t.evaluate(() => [...document.querySelectorAll("main table")].map((tb) => ({ cards: tb.hasAttribute("data-cards"),
      rows: [...tb.querySelectorAll("tbody tr")].map((r) => [...r.cells].map((c) => `${c.dataset.label}|${c.dataset.cardPart}|${c.querySelector(".table__more") ? "more" : ""}|${[...c.querySelectorAll("button, a")].length && [...c.querySelectorAll("button, a")].every((x) => x.matches("[data-ask-cancel]")) ? "none" /* FIN (C15): an actions cell with only Request cancellation, the app's own */ : getComputedStyle(c).display}`)) })));
    // F2: the old inbox's sample requests add rows of the same shape: the inbox's rows are compared by their distinct part patterns
    const f2Rows = (x) => (page.includes("approvals-inbox") ? x.map((tb) => ({ ...tb, rows: [...new Set(tb.rows.map((rw) => j(rw)))].map((s) => JSON.parse(s)) })) : x);
    const [a, b] = [f2Rows(await cards(o.t)), f2Rows(await cards(n.t))];
    check(`${letter}.${who}.${page.split("/")[1].replace(".html", "")}`, `${who} on ${page} at 412: the same cards`, j(a) === j(b), j(a) === j(b) ? `${a.length} tables, ${a.map((x) => x.rows.length).join("+")} rows` : `old ${j(a).slice(0, 400)} new ${j(b).slice(0, 400)}`);
    await o.ctx.close(); await n.ctx.close();
  }
}
if (ONLY.includes("P")) {
  console.log("\n--- P. Phone cards at 412 ---");
  await phoneCards("P", (process.env.PHONE_PAGES ?? "admin:requests/approvals-inbox.html,emp:requests/my-requests.html,emp:requests/claim-expense.html").split(",").map((s) => s.split(":")));
}

if (ONLY.includes("X")) {
  console.log("\n--- X. Shots ---");
  let k = 0;
  const list = (process.env.SHOT_PAGES ?? "admin:requests/approvals-inbox.html,emp:requests/my-requests.html,emp:requests/claim-expense.html").split(",").map((s) => s.split(":"));
  for (const [who, page] of list) for (const width of [1280, 412]) for (const theme of ["light", "dark"]) for (const [side, base] of [["old", O], ["new", N]]) {
    const x = await open(base, who, page, { width, theme });
    await x.t.screenshot({ path: path.join(SHOTS, `${page.split("/")[1].replace(".html", "")}-${width}-${theme}-${side}.png`), fullPage: true, animations: "disabled" });
    k++; await x.ctx.close();
  }
  check("X1", "shots written", k === list.length * 8, `${k} files`);
}

await browser.close();
console.log(`\nreq: passed ${passed}, failed ${failed}; ${Math.round((Date.now() - t0) / 1000)} s`);
process.exit(failed ? 1 : 0);
