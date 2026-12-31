// RD2: rd2.mjs's later sections (rd2.mjs imports this file and hands over its helpers). T in RD2-B, F/D/M in RD2-C, W after the sweep.
//   T  the standard table pattern on 5 pages: sorting, the search filter and its empty row, status badges with an icon AND the word, phone cards
//      (<= 560px, ui/phone.jsx) with the same row actions as the desktop row
//   F  validation messages unchanged on Add employee, Apply leave, Expense claim: the words are pinned in rd2-forms.json, written from the
//      pre-RD2-C build (CAPTURE=1 writes it again; never run it on a build whose messages are in question)
//   D  dialogs: a destructive confirm (the same question, a danger button, Cancel changes nothing); the idle warning (RD1's setup line)
//   M  months shown as "Dec 2026", never the stored "2026-12"
//   W  the sweep's summary (test-artifacts/rd2/summary.json): every route swept, nothing flagged
import fs from "node:fs";
import path from "node:path";

const HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, "$1"));
const FORMS = path.join(HERE, "rd2-forms.json");

export async function run({ make, go, check, txt, has, sleep, j, ONLY, ROOT }) {
  // ------------------------------------------------------------ T. the standard table ------------------------------------------------------------
  if (ONLY.includes("T")) {
    const PAGES = [["admin", "inventory/stock-movements.html"], ["hr", "users/directory.html"], ["admin", "inventory/items.html"], ["admin", "inventory/asset-assignment.html"], ["admin", "it/licences.html"]];
    const tableOf = (n) => n.t.evaluate(() => {
      const t = [...document.querySelectorAll("main table.table")].find((x) => x.querySelector("th.is-sortable") && x.getBoundingClientRect().width > 0);
      if (!t) return null;
      t.setAttribute("data-rd2-probe", "");
      const rows = [...t.tBodies[0]?.rows ?? []].filter((r) => r.getBoundingClientRect().height > 0 && !r.classList.contains("tx-empty-row"));
      const first = rows[0];
      return { rows: rows.length, actions: first ? first.querySelectorAll("button:not(.table__more), a[href]").length : 0, sort: t.querySelector("th.is-sortable")?.getAttribute("aria-sort") ?? null,
        head: getComputedStyle(t.querySelector("thead th")).backgroundColor, cards: t.hasAttribute("data-cards"), rowDisplay: first ? getComputedStyle(first).display : null };
    });
    for (const [who, page] of PAGES) {
      const n = await make(who); await go(n, page, 1100);
      const before = await tableOf(n);
      if (!before) { check(`T.${page}`, `${page}: a sortable table is drawn`, false, "no table"); await n.ctx.close(); continue; }
      await n.t.locator("table[data-rd2-probe] th.is-sortable .sort-btn").first().click(); await sleep(n.t, 300);
      const s1 = await n.t.evaluate(() => document.querySelector("table[data-rd2-probe] th.is-sortable").getAttribute("aria-sort"));
      await n.t.locator("table[data-rd2-probe] th.is-sortable .sort-btn").first().click(); await sleep(n.t, 300);
      const s2 = await n.t.evaluate(() => document.querySelector("table[data-rd2-probe] th.is-sortable").getAttribute("aria-sort"));
      check(`T1.${page}`, `${page}: the first sortable heading sorts one way, then the other`, ["ascending", "descending"].includes(s1) && ["ascending", "descending"].includes(s2) && s1 !== s2, j({ before: before.sort, s1, s2 }));
      // status badges: the word and an icon
      const badges = await n.t.evaluate(() => [...document.querySelectorAll("main .table .badge--success, main .table .badge--warning, main .table .badge--danger, main .table .status-pill")]
        .filter((b) => b.getBoundingClientRect().width > 0).slice(0, 12).map((b) => ({ word: b.textContent.trim(), icon: Boolean(b.querySelector("svg")) || getComputedStyle(b, "::before").maskImage !== "none" || getComputedStyle(b, "::before").webkitMaskImage !== "none" })));
      check(`T2.${page}`, `${page}: every status badge shows its word AND an icon`, badges.every((b) => b.word && b.icon), j(badges.filter((b) => !b.word || !b.icon).slice(0, 3)));
      // the search filter: a word no row holds leaves the empty row (or the page's empty state), nothing else
      const box = n.t.locator("main input[type=search]").first();
      if (await box.count()) {
        await box.fill("zzq-no-such-row"); await sleep(n.t, 500);
        const after = await n.t.evaluate(() => { const t = document.querySelector("table[data-rd2-probe]"); const rows = t ? [...t.tBodies[0]?.rows ?? []].filter((r) => r.getBoundingClientRect().height > 0) : [];
          return { real: rows.filter((r) => !r.classList.contains("tx-empty-row") && !r.querySelector("td[colspan]")).length, empty: rows.some((r) => r.classList.contains("tx-empty-row") || r.querySelector("td[colspan]")) || Boolean(document.querySelector("main .rd-empty, main .ds-empty, main .empty-state")) }; });
        check(`T3.${page}`, `${page}: a search no row matches leaves no rows and an empty message`, after.real === 0 && after.empty, j(after));
        await box.fill(""); await sleep(n.t, 300);
      } else {   // no search box: the filter bar (Filters) is there instead
        const bar = await n.t.evaluate(() => [...document.querySelectorAll("main .tx-bar button")].map((b) => b.textContent.replace(/\s+/g, " ").trim()));
        check(`T3.${page}`, `${page}: no search box; the filter bar has Filters and Export`, bar.some((w) => /^Filters/.test(w)) && bar.some((w) => /^Export/.test(w)), j(bar));
      }
      await n.ctx.close();
      // the phone: cards, the same actions as the desktop row
      const p = await make(who, { width: 390, height: 844 }); await go(p, page, 1100);
      const ph = await tableOf(p);
      check(`T4.${page}`, `${page}: on a phone (390px) the rows are cards with the same actions (${before.actions})`, Boolean(ph) && ph.cards && ph.rowDisplay !== "table-row" && ph.actions === before.actions && ph.rows === before.rows, j({ ph, desk: before }));
      const wide = await p.t.evaluate(() => document.scrollingElement.scrollWidth - innerWidth);
      check(`T5.${page}`, `${page}: the phone page never scrolls sideways`, wide <= 1, wide);
      await p.ctx.close();
    }
  }

  // ------------------------------------------------------------ F. validation messages ------------------------------------------------------------
  if (ONLY.includes("F")) {
    const errorsShown = (n) => n.t.evaluate(() => [...new Set([...document.querySelectorAll("main .ds-field__error, main .form-error, main .field-error, main [id$='-error'], main [role='alert']")]
      .filter((e) => e.getBoundingClientRect().width > 0 && e.textContent.trim()).map((e) => e.textContent.replace(/\s+/g, " ").trim()))].sort());
    const got = {};
    {   // Add employee: Next on the empty first section
      const n = await make("admin"); await go(n, "users/user-form.html", 1100);
      await n.t.locator("#uf-next").click(); await sleep(n.t, 400);
      got.addEmployee = await errorsShown(n);
      await n.ctx.close();
    }
    {   // Apply leave: send the empty form; then the last day before the first
      const n = await make("emp"); await go(n, "leave/apply-leave.html", 1100);
      await n.t.locator("#leave-form [type=submit]").click(); await sleep(n.t, 400);
      got.applyLeaveEmpty = await errorsShown(n);
      await n.t.locator("#from-date").fill("2027-01-12"); await n.t.locator("#to-date").fill("2027-01-08"); await n.t.locator("#leave-reason").fill("A family function"); await n.t.locator("#leave-form [type=submit]").click(); await sleep(n.t, 400);
      got.applyLeaveOrder = await errorsShown(n); await n.ctx.close();
    }
    {   // Expense claim: send the empty form; then a negative amount
      const n = await make("emp"); await go(n, "requests/claim-expense.html", 1100);
      await n.t.locator("#expense-form [type=submit]").click(); await sleep(n.t, 400);
      got.expenseEmpty = await errorsShown(n);
      await n.t.locator("#expense-category").selectOption({ index: 1 }); await n.t.locator("#expense-amount").fill("-5"); await n.t.locator("#expense-form [type=submit]").click(); await sleep(n.t, 400);
      got.expenseNegative = await errorsShown(n); await n.ctx.close();
    }
    if (process.env.CAPTURE === "1") { fs.writeFileSync(FORMS, JSON.stringify(got, null, 2) + "\n"); console.log(`(wrote ${FORMS})`); }
    const want = JSON.parse(fs.readFileSync(FORMS, "utf8"));
    for (const k of Object.keys(want)) check(`F.${k}`, `${k}: the same validation messages as before RD2 (${want[k].length})`, j(got[k]) === j(want[k]) && want[k].length > 0, j({ got: got[k], want: want[k] }));
  }

  // ------------------------------------------------------------ D. dialogs ------------------------------------------------------------
  if (ONLY.includes("D")) {
    const n = await make("admin"); await go(n, "users/users-list.html", 1100);
    const users = () => n.t.evaluate(() => localStorage.getItem("officeos:users"));
    const was = await users();
    await n.t.goto(new URL("/gallery", n.t.url()).href); await n.t.waitForLoadState("load"); await sleep(n.t, 500);   /* POLISH-1 (D10): Reset demo data has no dialog now (typed RESET in Settings); the gallery's Danger confirm is the sample */
    await n.t.getByRole("button", { name: "Danger confirm" }).click(); await sleep(n.t, 400);
    const dlg = await n.t.evaluate(() => { const d = [...document.querySelectorAll("[role=dialog], [role=alertdialog], dialog[open]")].find((x) => x.getBoundingClientRect().width > 0);
      return d ? { text: d.textContent.replace(/\s+/g, " ").trim().slice(0, 160), danger: Boolean(d.querySelector(".ds-btn--danger, .btn--danger")), modal: d.getAttribute("aria-modal") ?? (d.tagName === "DIALOG" ? "true" : null), w: Math.round(d.getBoundingClientRect().width) } : null; });
    check("D1", "a danger question asks first: a modal dialog with a danger button", Boolean(dlg) && dlg.danger && dlg.modal === "true", j(dlg));
    await n.t.getByRole("button", { name: "Cancel" }).last().click(); await sleep(n.t, 500);
    const gone = await n.t.evaluate(() => ![...document.querySelectorAll("[role=dialog], [role=alertdialog], dialog[open]")].some((x) => x.getBoundingClientRect().width > 0));
    check("D2", "Cancel closes it and changes nothing", gone && (await users()) === was, j({ gone }));
    await n.ctx.close();
  }
  if (ONLY.includes("D")) {   // the idle warning on a running fake clock: 14 minutes without activity (the default 15 minutes warns at 14)
    const n = await make("admin", { install: true }); await go(n, "users/users-list.html", 1100);
    await n.t.clock.fastForward((14 * 60 + 5) * 1000); await n.t.clock.runFor(300); await sleep(n.t, 300);
    const idle = await n.t.evaluate(() => { const x = document.getElementById("idle-text"); const d = x?.closest("[role=dialog], dialog"); return x ? { text: x.textContent, w: Math.round(d?.getBoundingClientRect().width ?? 0) } : null; });
    check("D3", "the idle warning opens with the same words (\"You will be signed out in N s because of no activity.\")", Boolean(idle) && /^You will be signed out in \d+ s because of no activity\.$/.test(idle.text), j(idle));
    await n.t.evaluate(() => document.getElementById("idle-stay")?.click()); await sleep(n.t, 600);
    check("D4", "Stay signed in closes it", !(await has(n, "#idle-text")) || (await n.t.evaluate(() => document.getElementById("idle-text").getBoundingClientRect().width === 0)));
    await n.ctx.close();
    // phone: a dialog (md, the default) fills the screen; a confirm (sm) stays a card inside it
    const p = await make("admin", { width: 390, height: 844, install: true }); await go(p, "users/users-list.html", 1100);
    const panel = (sel) => p.t.evaluate((s) => { const r = document.querySelector(s)?.getBoundingClientRect(); return r ? { l: Math.round(r.left), t: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height) } : null; }, sel);
    await p.t.goto(new URL("/gallery", p.t.url()).href); await p.t.waitForLoadState("load"); await sleep(p.t, 500);   // POLISH-1 (D10): see D1
    await p.t.getByRole("button", { name: "Danger confirm" }).click(); await sleep(p.t, 500);
    const card = await panel(".confirm-dialog .modal__dialog");
    check("D5", "on a phone (390px) the confirm stays a card inside the screen", Boolean(card) && card.l >= 0 && card.l + card.w <= 390 && card.w < 390 && card.h < 844, j(card));
    await p.t.getByRole("button", { name: "Cancel" }).last().click(); await sleep(p.t, 500);
    await p.t.clock.fastForward((14 * 60 + 5) * 1000); await p.t.clock.runFor(300); await sleep(p.t, 400);
    const full = await panel("#idle-dialog .modal__dialog");
    check("D6", "on a phone (390px) a dialog (the idle warning, md) fills the screen", Boolean(full) && full.l === 0 && full.t === 0 && full.w === 390 && full.h >= 840, j(full));
    await p.ctx.close();
  }

  // ------------------------------------------------------------ M. months ------------------------------------------------------------
  if (ONLY.includes("M")) {
    const RAW = /(?<![\d-])20\d\d-(0[1-9]|1[0-2])(?![\d-])/;
    const PAGES = [["fin", "payroll/payroll-run.html"], ["fin", "payroll/payslips.html"], ["fin", "payroll/payroll-inputs.html"], ["fin", "finance/budgets.html"], ["fin", "dashboard/finance.html"],
      ["admin", "payroll/salary-structure.html"], ["emp", "payroll/payslip-view.html"], ["hr", "recognition/recognition.html"], ["admin", "reports/reports.html"]];
    for (const [who, page] of PAGES) {
      const n = await make(who); await go(n, page, 1100);
      const raw = await n.t.evaluate((src) => { const re = new RegExp(src); const out = []; const w = document.createTreeWalker(document.querySelector("main") ?? document.body, NodeFilter.SHOW_TEXT);
        for (let x = w.nextNode(); x; x = w.nextNode()) { const e = x.parentElement; if (!e || e.closest("input, textarea, select, code, [hidden]") || !e.getClientRects().length) continue; const m = x.textContent.match(re); if (m) out.push(`${e.tagName.toLowerCase()}: ${x.textContent.trim().slice(0, 60)}`); }
        return out.slice(0, 5); }, RAW.source);
      check(`M.${page}`, `${page}: months read "Dec 2026", never the stored "2026-12"`, raw.length === 0, j(raw));
      await n.ctx.close();
    }
  }

  // ------------------------------------------------------------ W. the sweep's summary ------------------------------------------------------------
  if (ONLY.includes("W")) {
    const f = path.join(ROOT, "test-artifacts", "rd2", "summary.json");
    const s = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : null;
    check("W1", "the sweep ran: every route, light and dark, 1440 and 390, two accents (test-artifacts/rd2/summary.json)", Boolean(s) && s.shots >= s.routes * 8 && s.routes > 100, j(s && { routes: s.routes, shots: s.shots }));
    for (const k of ["hscroll", "clipped", "overlap", "errors", "contrast", "legacy", "month", "hex"]) check(`W.${k}`, `the sweep flagged no ${k}`, Boolean(s) && (s.flags?.[k] ?? -1) === 0, j(s?.flags?.[k]));
  }
}
