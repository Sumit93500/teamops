// usage: node errlog.mjs   (run through PowerShell with $env:TZ set for the time-zone runs)
// POLISH-2 (step E): data/error-log.js, the in-app error log. ./js is the build. Clock fixed at Tue 6 Oct 2026 10:00 local.
//   A  a row: its fields, the short stack, no personal data (query, email, long number), a read writes nothing
//   B  the newest 200 kept; a loop writes once; it never throws, whatever it is given or however storage fails
//   C  who may read and clear: Admins only (the audit log's own permission; no new one)
//   D  the filters; clear; Reset demo data takes it away
let NOW = 0;
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } };
NOW = new RealDate(2026, 9, 6, 10, 0, 0).getTime();
const mem = new Map(); let full = false;
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { if (full) throw new Error("QuotaExceededError"); mem.set(k, String(v)); }, removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
console.warn = () => {}; console.error = () => {};

const E = await import("./js/data/error-log.js");
const R = await import("./js/config/roles.js");
const D = await import("./js/data/demo-reset.js");
console.log(`TZ=${process.env.TZ ?? "(system)"}`);
let passed = 0, failed = 0;
const check = (n, label, cond, detail = "") => { cond ? passed++ : failed++; console.log(`${cond ? "PASS" : "FAIL"}  ${String(n).padEnd(5)} ${label}${detail !== "" ? `  -> ${detail}` : ""}`); };
const section = (t) => console.log(`\n--- ${t} ---`);
const j = JSON.stringify;
const AARAV = "EMP-1001", PRIYA = "EMP-1003", KABIR = "EMP-1008", SNEHA = "EMP-1029", ARJUN = "EMP-1105", KEY = "officeos:error-log";
const rows = () => JSON.parse(mem.get(KEY) ?? '{"records":[]}').records;
const err = (message, lines = 12) => Object.assign(new Error(message), { stack: `Error: ${message}\n${Array.from({ length: lines }, (_, i) => `    at fn${i} (https://office.example.com/assets/index-a1.js?v=9:${i + 1}:20)`).join("\n")}` });

section("A. A row");
check("A1", "with nothing recorded a read gives no rows and writes nothing", E.errorRows(AARAV).ok && E.errorRows(AARAV).rows.length === 0 && !mem.has(KEY), j([...mem.keys()]));
const r = E.recordError({ error: err("Cannot read 'name' of null"), route: "/pages/users/user-profile.html?id=EMP-1042#pay", userId: ARJUN, build: "abc1234", source: "page" });
check("A2", "a row holds id, at, route, message, stack, userId, build and source, and nothing else", r.ok && j(Object.keys(r.record).sort()) === j(["at", "build", "id", "message", "route", "source", "stack", "userId"]), j(Object.keys(r.record ?? {})));
check("A3", "the id is ER-1, the time is now, the build and source as given", r.record.id === "ER-1" && r.record.at === new RealDate(NOW).toISOString() && r.record.build === "abc1234" && r.record.source === "page");
check("A4", "the route has lost its query and hash (they can name a person)", r.record.route === "/pages/users/user-profile.html", r.record.route);
check("A5", `the stack is its first ${E.STACK_LINES} lines, without the site's address or a query`, r.record.stack.split("\n").length === E.STACK_LINES && !/example\.com|\?v=|https?:/.test(r.record.stack) && r.record.stack.startsWith("at fn0 (/assets/index-a1.js:1:20)"), j(r.record.stack.split("\n")[0]));
NOW += 10000;
const p = E.recordError({ message: "Could not mail priya.nair@northwind.in on +91 98765 43210", stack: "at a (priya.nair@northwind.in)", route: "/x", userId: null });
check("A6", "an email address and a long number are blanked in the message and the stack", p.record.message === "Could not mail [email] on [number]" && !/@/.test(p.record.stack), j(p.record));
NOW += 10000;
check("A7", "a very long message is cut", E.recordError({ message: "x".repeat(5000), route: "/y" }).record.message.length === E.MESSAGE_MAX);

section("B. Limits");
for (let i = 0; i < 230; i++) { NOW += 10000; E.recordError({ message: `fault ${i}`, route: "/z", userId: AARAV }); }
check("B1", `the newest ${E.MAX} are kept, the oldest go, and an id is never used again`, rows().length === E.MAX && rows().at(-1).message === "fault 229" && rows()[0].message === "fault 30" && new Set(rows().map((x) => x.id)).size === E.MAX, j([rows().length, rows()[0]?.message]));
NOW += 10000; const many = Array.from({ length: 50 }, () => E.recordError({ message: "loop", route: "/z" }).ok);
check("B2", "the same error on the same page 50 times at once is written once", many.filter(Boolean).length === 1 && rows().filter((x) => x.message === "loop").length === 1);
NOW += E.REPEAT_MS;
check("B3", "and once more after the pause", E.recordError({ message: "loop", route: "/z" }).ok && rows().filter((x) => x.message === "loop").length === 2);
const odd = [undefined, null, {}, { error: null }, { error: "a string" }, { error: 42 }, { error: { message: { deep: 1 } } }, { message: "" }, { source: "constructor", message: "s" }];
let threw = 0; for (const o of odd) { NOW += 10000; try { E.recordError(o ?? undefined); } catch { threw++; } }
check("B4", "it never throws, whatever it is given; an unknown source reads as reported", threw === 0 && rows().every((x) => Object.hasOwn(E.SOURCES, x.source) && x.message), j(rows().slice(-3)));
full = true; let ok = null; NOW += 10000; try { ok = E.recordError({ message: "storage is full" }); } catch { ok = "threw"; } full = false;
check("B5", "nor when storage is full: it says it could not", ok !== "threw" && ok.ok === false, j(ok));

section("C. Who");
const before = j(rows());
for (const [who, id] of [["HR", PRIYA], ["Finance", KABIR], ["a manager", SNEHA], ["an employee", ARJUN], ["nobody", null], ["an unknown id", "EMP-9999"]]) {
  const a = E.errorRows(id), c = E.clearErrors(id);
  check(`C-${who}`, `${who} can neither read nor clear it`, !E.mayOpenErrorLog(id) && !a.ok && !a.rows && !c.ok && j(rows()) === before, j([a, c]));
}
check("C2", "an Admin can", E.mayOpenErrorLog(AARAV) && E.errorRows(AARAV).ok);
check("C3", "no permission was added for it", !j(R).includes("error-log") && !Object.values(R.ROLES ?? {}).some((x) => (x.permissions ?? []).some((q) => /error/.test(q))));

section("D. Filters, clear, reset");
const all = E.errorRows(AARAV);
check("D1", "newest first, with the total and the pages it happened on", all.rows[0].at >= all.rows.at(-1).at && all.total === rows().length && all.routes.includes("/z"), j([all.total, all.routes]));
check("D2", "words, kind and page filter together", E.errorRows(AARAV, { q: "FAULT 229" }).rows.length === 1 && E.errorRows(AARAV, { source: "page" }).rows.every((x) => x.source === "page") && E.errorRows(AARAV, { route: "/z", q: "loop" }).rows.length === 2 && E.errorRows(AARAV, { route: "/nowhere" }).rows.length === 0);
const n = rows().length, c = E.clearErrors(AARAV);
check("D3", "Clear empties it and says how many went", c.ok && c.removed === n && !mem.has(KEY) && E.errorRows(AARAV).rows.length === 0, j(c));
E.recordError({ message: "after the clear", route: "/z" });
check("D4", "it is written again afterwards", rows().length === 1);
check("D5", "Reset demo data takes it away with everything else", D.leftBehind().includes("officeos:error-log") || !D.keptKey("officeos:error-log"));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
