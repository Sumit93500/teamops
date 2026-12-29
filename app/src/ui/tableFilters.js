// ui/tableFilters.js (RT4b): the column filters every shared Table has (components/Table.jsx, its Filters button). Pure functions, so the
// same rules hold on screen, in the export and in the tests:
//   kindOf(column, texts)   a column's filter: column.filter when the page set one ("text" | "choice" | "people" | "range" | "date" | false),
//                           none for an action column, else from the column: numbers (column.num or money) a from-to, dates a from-to,
//                           people (Requested by, Employee, Owner, Person, Name ...) a search-and-pick, statuses and types (or a column of a
//                           few repeated values) a checkbox list, anything else "contains"
//   cellText(column, row)   the words a cell shows, read from what the column draws (never a value it doesn't draw)
//   optionsFor(column, rows)  the values present in THESE rows only: a list never offers a value the person can't already see
//   applyFilters(rows, columns, state) / chipsOf(columns, state) / activeCount(state)
//   storageKey(employeeId, table) -> "filters:<employeeId>:<table>" (core/storage.js adds "officeos:")
import { DECISION_LABEL, decisionOf, StatusPill } from "../components/StatusPill.jsx";
import { moneyValue, numberValue, dateValue } from "./tableExport.js";

const PEOPLE = /^(requested by|employee|person|people|owner|name|who|assigned to|assignee|manager|reviewer|holder|raised by|candidate|member|requester|approver|by|from)$/i;
const CHOICE = /\b(status|state|type|kind|category|stage|area|group|department|role|priority|mode|result|outcome|level|decision|source|reason|regime|band|method|scope)\b/i;
const words = (v) => String(v ?? "").replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

// The visible words of a drawn cell, without drawing it: strings and numbers, an element's children, a StatusPill's label; aria-hidden and
// hidden parts left out (an avatar's initials, an icon). A component is never called here (it may hold hooks): its children are read, then
// its plain props (label, text, value, title).
export function nodeText(n) {
  if (n == null || typeof n === "boolean") return "";
  if (typeof n === "string" || typeof n === "number") return String(n);
  if (Array.isArray(n)) return n.map(nodeText).filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  const p = n.props;
  if (!p) return "";
  if (p["aria-hidden"] === "true" || p["aria-hidden"] === true || p.hidden === true) return "";
  if (typeof n.type === "string" && /^(svg|img|input|select|textarea)$/.test(n.type)) return "";
  if (n.type === StatusPill) { const d = decisionOf(p.value, p.module); return d ? DECISION_LABEL[d] : nodeText(p.children) || words(p.value); }
  const inner = nodeText(p.children);
  if (inner || typeof n.type === "string") return inner;
  for (const k of ["label", "text", "value", "title", "name", "status"]) if (typeof p[k] === "string" || typeof p[k] === "number") return k === "status" ? words(p[k]) : String(p[k]);
  return "";
}
export function cellText(c, row) {
  if (c.filterValue) return String(c.filterValue(row) ?? "");
  let t = "";
  if (c.render) { try { t = nodeText(c.render(row)); } catch { t = ""; } }
  else t = row[c.key] == null ? "" : String(row[c.key]);
  if (!t && c.csv) t = String(c.csv(row) ?? "");
  return t.replace(/\s+/g, " ").trim();
}
export const labelText = (c) => (typeof c.label === "string" ? c.label : nodeText(c.label));
export const fLabel = (c) => c.filterLabel ?? labelText(c);   // a column may name its filter differently ("Request type")
export const filterable = (c) => !c.actions && c.filter !== false && !c.hidden && labelText(c) !== "" && labelText(c) !== "Actions";

export function kindOf(c, texts = []) {
  if (!filterable(c)) return null;
  if (typeof c.filter === "string") return c.filter;
  const label = labelText(c), filled = texts.filter((t) => t && t !== "—");
  if (c.num || (filled.length && filled.every((t) => moneyValue(t) !== null))) return "range";
  if (filled.length && filled.every((t) => dateValue(t) !== null)) return "date";
  if (PEOPLE.test(label)) return "people";
  if (CHOICE.test(label) || CHOICE.test(c.key ?? "")) return "choice";
  const distinct = new Set(filled);
  if (filled.length >= 4 && distinct.size <= 8 && distinct.size < filled.length && [...distinct].every((t) => t.length <= 28)) return "choice";
  return "text";
}
// a number from a cell's words: money, a plain number, or the first number in it ("3 days" -> 3)
export const numOf = (t) => moneyValue(t) ?? numberValue(t) ?? (/(-?\d[\d,]*(?:\.\d+)?)/.exec(String(t ?? ""))?.[1] ? Number(/(-?\d[\d,]*(?:\.\d+)?)/.exec(String(t))[1].replace(/,/g, "")) : null);

// the values present in the rows given (which are only ever the rows the page lets this person see), most frequent first
export function optionsFor(c, rows) {
  const m = new Map();
  for (const r of rows) { const t = cellText(c, r); if (t && t !== "—") m.set(t, (m.get(t) ?? 0) + 1); }
  return [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "en", { numeric: true })).map(([value, count]) => ({ value, count }));
}

const isSet = (f) => Boolean(f) && ((f.q ?? "").trim() !== "" || (f.in ?? []).length > 0 || (f.min ?? "") !== "" || (f.max ?? "") !== "" || (f.from ?? "") !== "" || (f.to ?? "") !== "");
export const activeCount = (state) => Object.values(state ?? {}).filter(isSet).length;
export function matches(c, f, row) {
  if (!isSet(f)) return true;
  const t = cellText(c, row);
  if (f.kind === "text") return t.toLowerCase().includes(f.q.trim().toLowerCase());
  if (f.kind === "choice" || f.kind === "people") return f.in.includes(t);
  if (f.kind === "range") { const n = numOf(t); if (n === null) return false; return (f.min === "" || f.min == null || n >= Number(f.min)) && (f.max === "" || f.max == null || n <= Number(f.max)); }
  if (f.kind === "date") { const d = dateValue(t) ?? dateValue(`${t} ${new Date().getFullYear()}`); if (!d) return false; return (!f.from || d >= f.from) && (!f.to || d <= f.to); }
  return true;
}
export function applyFilters(rows, columns, state) {
  const on = columns.filter((c) => isSet(state?.[c.key]));
  return on.length ? rows.filter((r) => on.every((c) => matches(c, state[c.key], r))) : rows;
}
const dmy = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][m - 1]} ${y}`; };
// one chip per active filter: { key, text } ("Request type: Leave, Expense", "Waiting: 2 to 5", "Date: from 1 Dec 2026")
export function chipsOf(columns, state) {
  return columns.filter((c) => isSet(state?.[c.key])).map((c) => {
    const f = state[c.key], l = fLabel(c), u = c.filterUnit ? ` ${c.filterUnit}` : "";
    const text = f.kind === "text" ? `${l}: contains "${f.q.trim()}"`
      : f.kind === "choice" || f.kind === "people" ? `${l}: ${f.in.length > 2 ? `${f.in.slice(0, 2).join(", ")} +${f.in.length - 2}` : f.in.join(", ")}`
      : f.kind === "range" ? `${l}: ${f.min !== "" && f.max !== "" ? `${f.min} to ${f.max}` : f.min !== "" ? `${f.min} or more` : `up to ${f.max}`}${u}`
      : `${l}: ${f.from && f.to ? `${dmy(f.from)} to ${dmy(f.to)}` : f.from ? `from ${dmy(f.from)}` : `until ${dmy(f.to)}`}`;
    return { key: c.key, text };
  });
}
export const storageKey = (employeeId, table) => `filters:${employeeId || "signed-out"}:${table}`;
// FIN (B7): a table's filters, sort and search last for the browser session only (sessionStorage "officeos:<key>"), never across reopening.
// The localStorage "officeos:filters:*" values RT4b wrote are ignored: never read, never rewritten, never removed.
const SESSION_PREFIX = "officeos:";
export function sessionLoad(key) {
  try { const raw = window.sessionStorage.getItem(SESSION_PREFIX + key); return raw == null ? null : JSON.parse(raw); } catch { return null; }
}
export function sessionSave(key, value) {
  try { window.sessionStorage.setItem(SESSION_PREFIX + key, JSON.stringify(value)); return true; } catch { return false; }
}
export function sessionRemove(key) {
  try { window.sessionStorage.removeItem(SESSION_PREFIX + key); } catch { /* nothing kept */ }
}
// FIN (B7): the sort and search of one table for one person, this session ("officeos:tableview:<employeeId>:<table>" { sort, q })
export const viewKey = (employeeId, table) => `tableview:${employeeId || "signed-out"}:${table}`;
export function cleanView(saved, sortable) {
  const out = { sort: null, q: "" };
  if (!saved || typeof saved !== "object") return out;
  const s = saved.sort;
  if (s && sortable.includes(s.key) && (s.dir === "ascending" || s.dir === "descending")) out.sort = { key: s.key, dir: s.dir };
  if (typeof saved.q === "string") out.q = saved.q.slice(0, 200);
  return out;
}
// a saved state, kept only for the columns this table has and the kinds they still are
export function cleanState(saved, kinds) {
  if (!saved || typeof saved !== "object") return {};
  return Object.fromEntries(Object.entries(saved).filter(([k, f]) => kinds[k] && f && typeof f.kind === "string" && isSet(f)));
}