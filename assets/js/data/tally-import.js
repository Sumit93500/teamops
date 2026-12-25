// data/tally-import.js (TL2, 2026-12-25): files exported from Tally, read (docs/tally.md, "Import from Tally"). Pure functions only: no page, no storage, no
// network, no clock. data/tally-store.js keeps what a person applies; app/src/ui/tally-import.jsx shows it first.
//   parseTally(bytes)       -> { ok, format "XML" | "CSV", encoding "UTF-8" | "UTF-16", company, ledgers: [{ name, parent }], costCentres: [name],
//                               vouchers: [{ date "YYYY-MM-DD" | null, number, type, guid, remoteId, total (paise) | null, narration }], warnings: [sentence] }
//                              or { ok: false, error }: too big, empty, another kind of file, an encoding that isn't UTF-8 or UTF-16, cut short, too many vouchers
//   compareVouchers(...)    our vouchers beside Tally's: by voucher number first, then by GUID; the amounts to the paisa
//   matchDepartments(...)   which departments are cost centres in Tally, in any case
// The XML reader is our own and small on purpose: elements, attributes, text, CDATA and the five built-in entities. A DOCTYPE or an entity of the file's own is
// refused before anything is read, so a file can't make this page open another file or an address.
// Only what Tally's own pages show is read (docs/tally.md lists the addresses). They show no cost centre record and no headings for a text export, so
// cost centres, and lists typed in a spreadsheet, come in a CSV with the headings in CSV_HEADINGS.
import { cleanText, amountText } from "./tally-export.js";
import { parseCsv } from "./csv.js";

export const FILE_MAX = 5 * 1024 * 1024, VOUCHER_MAX = 20000, LEDGER_MAX = 5000;
export const CSV_HEADINGS = { ledgers: ["Ledger name", "Parent group"], costCentres: ["Cost centre"], vouchers: ["Date", "Voucher number", "Voucher type", "Amount", "GUID", "Narration"] };
const DEPTH_MAX = 100, NAME_LONGEST = 200;
class Unreadable extends Error {}
const stop = (message) => { throw new Unreadable(message); };
const count = (n) => n.toLocaleString("en-IN");
const many = (n, one, more = `${one}s`) => `${count(n)} ${n === 1 ? one : more}`;

// ---------- the bytes ----------
const NOT_TEXT = "This file isn't UTF-8 or UTF-16 text. Export it from Tally again as XML (Data Interchange).";
// UTF-16 with or without its mark (a "<" beside a zero byte), or UTF-8 -> { text, encoding }
export function decodeTally(bytes) {
  const b = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  if (b.length > FILE_MAX) stop("This file is over 5 MB. Export a shorter period, or one list at a time.");
  if (!b.length) stop("This file is empty.");
  if (b[0] === 0x50 && b[1] === 0x4b) stop("This is an Excel or zip file. Export from Tally as XML (Data Interchange), or save the sheet as CSV UTF-8.");
  if (b[0] === 0x25 && b[1] === 0x50 && b[2] === 0x44 && b[3] === 0x46) stop("This is a PDF. Export from Tally as XML (Data Interchange).");
  const little = b[0] === 0xff && b[1] === 0xfe, big = b[0] === 0xfe && b[1] === 0xff, kind = little || (b[0] && !b[1] && b.length > 1) ? "utf-16le" : big || (!b[0] && b[1]) ? "utf-16be" : "utf-8";
  if (kind !== "utf-8" && b.length % 2) stop("The file ends in the middle of a character. It may be cut short: export it again.");
  let text;
  try { text = new TextDecoder(kind, { fatal: true }).decode(b); } catch { stop(NOT_TEXT); }
  if (text.includes("\u0000")) stop(NOT_TEXT);
  if (!text.trim()) stop("This file is empty.");
  return { text, encoding: kind === "utf-8" ? "UTF-8" : "UTF-16" };
}

// ---------- the XML ----------
const NAMED = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'" };
const CUT = "The file stops before its end. It may be cut short: export it from Tally again.";
// calls on.open(name, attributes), on.text(text) and on.close(name), names in capitals. Anything that isn't plain, closed XML stops it with a sentence.
export function readXml(s, on) {
  const open = [], where = (at) => `line ${count(s.slice(0, at).split("\n").length)}`;
  const broken = (at) => stop(`This isn't well-formed XML (${where(at)}). Export it from Tally again.`);
  const plain = (raw, at) => (raw.includes("&") ? raw.replace(/&(?:#(\d{1,7})|#x([0-9a-f]{1,6})|([^;&<\s]{1,60}));|&/gi, (all, dec, hex, name) => {
    if (dec || hex) { const c = dec ? Number(dec) : Number.parseInt(hex, 16); return c <= 0x10ffff ? String.fromCodePoint(c) : ""; }   // control characters go in cleanText
    if (name && Object.hasOwn(NAMED, name)) return NAMED[name];
    return name ? stop(`This file uses an entity of its own (&${name.slice(0, 20)};), which isn't allowed. Nothing was read.`) : broken(at);
  }) : raw);
  let at = 0, done = false;
  while (at < s.length) {
    const lt = s.indexOf("<", at), words = s.slice(at, lt < 0 ? s.length : lt);
    if (words) { if (open.length) on.text(plain(words, at)); else if (words.trim()) { if (done) broken(at); else stop("This isn't a Tally XML file."); } }
    if (lt < 0) break;
    if (s.startsWith("<!--", lt)) { const e = s.indexOf("-->", lt + 4); if (e < 0) stop(CUT); at = e + 3; continue; }
    if (s.startsWith("<![CDATA[", lt)) { const e = s.indexOf("]]>", lt + 9); if (e < 0) stop(CUT); if (!open.length) broken(lt); on.text(s.slice(lt + 9, e)); at = e + 3; continue; }
    if (s[lt + 1] === "!") stop("This file has a DOCTYPE or an entity declaration, which isn't allowed. Nothing was read.");
    if (s[lt + 1] === "?") { const e = s.indexOf("?>", lt + 2); if (e < 0) stop(CUT); at = e + 2; continue; }
    let gt = lt + 1, quote = "";
    for (; gt < s.length; gt += 1) { const c = s[gt]; if (quote) { if (c === quote) quote = ""; } else if (c === "\"" || c === "'") quote = c; else if (c === ">") break; else if (c === "<") broken(lt); }
    if (gt >= s.length) stop(CUT);
    const body = s.slice(lt + 1, gt);
    if (body[0] === "/") {
      const name = body.slice(1).trim().toUpperCase();
      if (open.pop() !== name) broken(lt);
      on.close(name);
      if (!open.length) done = true;
    } else {
      const self = body.endsWith("/"), m = /^([^\s/"'=]+)([\s\S]*)$/.exec(self ? body.slice(0, -1) : body);
      if (!m || done) broken(lt);
      const attrs = {}, rest = m[2].replace(/\s+([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g, (_, k, a, b) => { attrs[k.toUpperCase()] = plain(a ?? b, lt); return ""; });
      if (rest.trim()) broken(lt);
      const name = m[1].toUpperCase();
      if (open.length >= DEPTH_MAX) stop("This file is nested too deeply to be a Tally export.");
      on.open(name, attrs, open.length);
      if (self) { on.close(name); if (!open.length) done = true; } else open.push(name);
    }
    at = gt + 1;
  }
  if (open.length) stop(CUT);
  if (!done) stop("This isn't a Tally XML file.");
}

// ---------- figures and days ----------
// "-1,234.50" -> -123450 paise; anything that isn't a plain amount with at most two decimals is null, never a guess
export function readPaise(text) {
  const m = /^(-?)(\d{1,13})(?:\.(\d{1,2})0*)?$/.exec(String(text).replace(/[,\s₹]/g, ""));
  return m ? (Number(m[2]) * 100 + Number((m[3] ?? "").padEnd(2, "0"))) * (m[1] ? -1 : 1) + 0 : null;
}
const real = (y, m, d) => { const t = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d))); return t.getUTCMonth() === Number(m) - 1 && t.getUTCDate() === Number(d) ? `${y}-${m}-${d}` : null; };
// Tally's YYYYMMDD, and in a CSV also YYYY-MM-DD and DD-MM-YYYY (or with slashes)
export function readDay(text) {
  const t = String(text).trim(), a = /^(\d{4})-?(\d{2})-?(\d{2})$/.exec(t), b = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(t);
  return a ? real(a[1], a[2], a[3]) : b ? real(b[3], b[2].padStart(2, "0"), b[1].padStart(2, "0")) : null;
}

// ---------- what is in the file ----------
const nameOf = (v) => cleanText(v).slice(0, NAME_LONGEST).trim();
const ENTRIES = new Set(["LEDGERENTRIES.LIST", "ALLLEDGERENTRIES.LIST"]);
function fromXml(text) {
  const out = { company: "", ledgers: [], costCentres: [], vouchers: [] }, others = new Map(), path = [];
  let words = "", ledger = null, voucher = null, entry = null;
  readXml(text, {
    open(name, attrs, depth) {
      if (depth === 0 && name !== "ENVELOPE") stop(`This isn't a Tally XML file: it starts with <${name.slice(0, 30).toLowerCase()}>, not <ENVELOPE>.`);
      const parent = path[path.length - 1];
      path.push(name); words = "";
      if (voucher) { if (ENTRIES.has(name) && path.length === voucher.depth + 2) entry = { depth: path.length - 1, amount: "" }; return; }
      if (ledger) return;
      if (name === "VOUCHER") {
        if (out.vouchers.length >= VOUCHER_MAX) stop(`This file has more than ${count(VOUCHER_MAX)} vouchers. Export a shorter period.`);
        voucher = { depth: path.length - 1, f: {}, type: attrs.VCHTYPE ?? "", remoteId: attrs.REMOTEID ?? "", debit: 0, credit: 0, entries: 0, bad: false };
      } else if (name === "LEDGER") ledger = { depth: path.length - 1, name: attrs.NAME ?? "", parent: "" };
      else if (parent === "TALLYMESSAGE") others.set(name, (others.get(name) ?? 0) + 1);
    },
    text(t) { words += t; },
    close(name) {
      const depth = path.length - 1, value = words;
      path.pop(); words = "";
      if (voucher) {
        if (entry) {
          if (depth === entry.depth + 1 && name === "AMOUNT") entry.amount = value;
          else if (depth === entry.depth) { const p = readPaise(entry.amount); voucher.entries += 1; if (p === null) voucher.bad = true; else if (p < 0) voucher.debit -= p; else voucher.credit += p; entry = null; }
        } else if (depth === voucher.depth + 1) voucher.f[name] ??= value;
        else if (depth === voucher.depth) {
          const f = voucher.f, alone = voucher.entries ? null : readPaise(f.AMOUNT ?? "");   // a debit is written with a minus (docs/tally.md)
          out.vouchers.push({ date: readDay(f.DATE ?? ""), number: nameOf(f.VOUCHERNUMBER), type: nameOf(f.VOUCHERTYPENAME || voucher.type), guid: nameOf(f.GUID || voucher.remoteId), remoteId: nameOf(voucher.remoteId),
            total: voucher.bad ? null : voucher.entries ? Math.max(voucher.debit, voucher.credit) : alone === null ? null : Math.abs(alone), narration: cleanText(f.NARRATION).slice(0, 500) });
          voucher = null;
        }
      } else if (ledger) {
        if (name === "NAME" && !ledger.name.trim()) ledger.name = value;   // <NAME>, or the first <NAME.LIST><NAME>
        else if (name === "PARENT" && depth === ledger.depth + 1) ledger.parent = value;
        else if (depth === ledger.depth) { out.ledgers.push({ name: nameOf(ledger.name), parent: nameOf(ledger.parent) }); ledger = null; }
      } else if (name === "SVCURRENTCOMPANY" && !out.company) out.company = nameOf(value);
    },
  });
  return { ...out, others };
}
function fromCsv(text) {
  const r = parseCsv(text.replace(/^\ufeff/, ""), { rows: VOUCHER_MAX });
  if (!r.ok) stop(r.error);
  const key = (c) => cleanText(c).toLowerCase(), head = (r.records[0]?.cells ?? []).map(key), at = (h) => head.indexOf(h.toLowerCase()), rows = r.records.slice(1).map((x) => (h) => x.cells[at(h)] ?? "");
  const out = { company: "", ledgers: [], costCentres: [], vouchers: [], others: new Map() }, [ledger, parent] = CSV_HEADINGS.ledgers, [centre] = CSV_HEADINGS.costCentres, [date, number, type, amount, guid, narration] = CSV_HEADINGS.vouchers;
  if (at(number) >= 0 && at(amount) >= 0 && at(date) >= 0) out.vouchers = rows.map((c) => { const p = readPaise(c(amount)); return { date: readDay(c(date)), number: nameOf(c(number)), type: nameOf(c(type)), guid: nameOf(c(guid)), remoteId: "", total: p === null ? null : Math.abs(p), narration: cleanText(c(narration)).slice(0, 500) }; });
  else if (at(ledger) >= 0) out.ledgers = rows.map((c) => ({ name: nameOf(c(ledger)), parent: nameOf(c(parent)) }));
  else if (at(centre) >= 0) out.costCentres = rows.map((c) => nameOf(c(centre)));
  else stop(`This CSV has none of the headings we read: ${Object.values(CSV_HEADINGS).map((h) => h.slice(0, 4).join(", ")).join("; or ")}.`);
  return out;
}
// each name once, in any case: the first one is kept
function once(list, name) {
  const seen = new Set();
  return list.filter((x) => { const k = name(x).toLowerCase(); if (!k || seen.has(k)) return false; seen.add(k); return true; });
}
export function parseTally(bytes) {
  try {
    const { text, encoding } = decodeTally(bytes), xml = /^\ufeff?\s*</.test(text), read = xml ? fromXml(text) : fromCsv(text), warnings = [];
    const ledgers = once(read.ledgers, (l) => l.name), costCentres = once(read.costCentres, (c) => c), { vouchers, others, company } = read;
    if (ledgers.length > LEDGER_MAX) stop(`This file has ${count(ledgers.length)} ledgers. Up to ${count(LEDGER_MAX)} can be read.`);
    if (costCentres.length > LEDGER_MAX) stop(`This file has ${count(costCentres.length)} cost centres. Up to ${count(LEDGER_MAX)} can be read.`);
    const centres = others.get("COSTCENTRE") ?? 0, skipped = [...others].filter(([k]) => k !== "COSTCENTRE");
    if (!ledgers.length && !costCentres.length && !vouchers.length) stop(centres ? "This file has cost centres only. Tally's documentation doesn't show how they are written in XML, so they aren't read: use a CSV with the heading Cost centre." : "There are no ledgers and no vouchers in this file.");
    const twice = read.ledgers.length + read.costCentres.length - ledgers.length - costCentres.length, days = vouchers.filter((v) => !v.date).length, sums = vouchers.filter((v) => v.total === null).length, unnamed = vouchers.filter((v) => !v.number).length;
    if (twice) warnings.push(`${many(twice, "row")} with no name, or a name already in the file, left out.`);
    if (centres) warnings.push(`${many(centres, "cost centre")} not read: Tally's documentation doesn't show how they are written in XML. Use a CSV with the heading Cost centre.`);
    if (skipped.length) warnings.push(`Also in the file and not needed: ${skipped.slice(0, 6).map(([k, n]) => `${count(n)} ${k.slice(0, 30).toLowerCase()}`).join(", ")}${skipped.length > 6 ? " and others" : ""}.`);
    if (days) warnings.push(`${many(days, "voucher")} with a date that can't be read.`);
    if (sums) warnings.push(`${many(sums, "voucher")} with an amount that can't be read.`);
    if (unnamed) warnings.push(`${many(unnamed, "voucher")} without a voucher number.`);
    if (xml && !company) warnings.push("The file doesn't name its company. Check that it is from the right one.");
    return { ok: true, format: xml ? "XML" : "CSV", encoding, company, ledgers, costCentres, vouchers, warnings };
  } catch (e) {
    if (e instanceof Unreadable) return { ok: false, error: e.message };
    throw e;
  }
}

// ---------- cost centres and departments ----------
export function matchDepartments(departments, costCentres) {
  const have = new Set(costCentres.map((c) => c.toLowerCase())), on = (d) => have.has(cleanText(d).toLowerCase());
  return { total: departments.length, matched: departments.filter(on), unmatched: departments.filter((d) => !on(d)) };
}

// ---------- our vouchers beside Tally's ----------
export const COMPARE_STATE = { matched: "Matched", differs: "Amount differs", missing: "Missing in Tally", only: "Only in Tally" };
const ORDER = ["differs", "missing", "matched", "only"];   // what needs a look comes first
// ours: [{ number, guid, type, date, total, state }] of the period; theirs: parseTally().vouchers. A Tally voucher is used once.
// -> { rows: [{ status, by "number" | "guid" | null, number, type, date, ours, theirs, note }], counts, ours, theirs (paise of what each side has here), outside }
export function compareVouchers(ours, theirs, { from, to }) {
  const low = (v) => String(v ?? "").toLowerCase(), byNumber = new Map(), byId = new Map(), used = new Set(), found = new Map();
  const put = (map, k, i) => { if (k) { if (map.has(k)) map.get(k).push(i); else map.set(k, [i]); } };
  theirs.forEach((t, i) => { put(byNumber, low(t.number), i); put(byId, low(t.guid), i); if (low(t.remoteId) !== low(t.guid)) put(byId, low(t.remoteId), i); });
  const take = (v, i, by) => { if (i !== undefined) { used.add(i); found.set(v, { t: theirs[i], by }); } };
  for (const v of ours) { const free = (byNumber.get(low(v.number)) ?? []).filter((i) => !used.has(i)); take(v, free.find((i) => low(theirs[i].type) === low(v.type)) ?? free[0], "number"); }
  for (const v of ours) if (!found.has(v)) take(v, (byId.get(low(v.guid)) ?? []).find((i) => !used.has(i)), "guid");
  const rows = ours.map((v) => {
    const f = found.get(v), base = { number: v.number, type: v.type, date: v.date, ours: v.total };
    if (!f) return { ...base, status: "missing", by: null, theirs: null, note: v.state === "new" ? "Not exported from here yet." : "" };
    const notes = [f.by === "guid" && `Its number in Tally is ${f.t.number || "empty"}.`, f.t.total === null && "Tally's amount can't be read.", f.t.date && f.t.date !== v.date && `Dated ${f.t.date.split("-").reverse().join("-")} in Tally.`, v.state === "changed" && "Changed here since it was exported."];
    return { ...base, status: f.t.total === v.total ? "matched" : "differs", by: f.by, theirs: f.t.total, note: notes.filter(Boolean).join(" ") };
  });
  const known = new Set(ours.flatMap((v) => [low(v.number), low(v.guid)]));
  let outside = 0;
  theirs.forEach((t, i) => {
    if (used.has(i)) return;
    if (t.date && (t.date < from || t.date > to)) { outside += 1; return; }
    rows.push({ status: "only", by: null, number: t.number, type: t.type, date: t.date, ours: null, theirs: t.total, note: known.has(low(t.number)) || known.has(low(t.guid)) ? "In Tally more than once: it may have been imported twice." : "" });
  });
  rows.sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || ((a.date ?? "") + a.number < (b.date ?? "") + b.number ? -1 : 1));
  const counts = Object.fromEntries(ORDER.map((k) => [k, rows.filter((r) => r.status === k).length])), sum = (k, list) => list.reduce((s, r) => s + (r[k] ?? 0), 0);
  return { rows, counts, ours: sum("ours", rows), theirs: sum("theirs", rows.filter((r) => r.status !== "only")), only: sum("theirs", rows.filter((r) => r.status === "only")), outside };
}
// a cell never starts with a minus (a spreadsheet file guards such cells with an apostrophe), so the difference is plain and the next column says which side is higher
const cell = (paise) => (paise === null ? "" : amountText(paise)), apart = (a, b) => (a === null || b === null || a === b ? ["", ""] : [cell(Math.abs(a - b)), a > b ? "HRMS" : "Tally"]);
export const compareRows = (r) => [["Result", "Voucher number", "Voucher type", "Date", "HRMS amount", "Tally amount", "Difference", "Higher in", "Note"],
  ...r.rows.map((x) => [COMPARE_STATE[x.status], x.number, x.type, x.date ?? "", cell(x.ours), cell(x.theirs), ...apart(x.ours, x.theirs), x.note]),
  ["Total", `${r.rows.length} vouchers`, "", "", cell(r.ours), cell(r.theirs), ...apart(r.ours, r.theirs), r.counts.only ? `Without the ${r.counts.only} only in Tally (${cell(r.only)}).` : ""]];