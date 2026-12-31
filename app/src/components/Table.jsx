// Table: the old pages' card table in one component: a toolbar (title, the search filter, extra controls, Export),
// the table (sortable headings as the old sort buttons: th.is-sortable[aria-sort] > button.sort-btn with ▲/▼, and on a
// phone "Sort by" before the button, as ui/phone.js), the phone cards (ui/phone.jsx: labels, parts, Details), and the pager
// (10 a page by default).
//   columns: [{ key, label, num?, actions?, className?, hidden?, cellProps?: (row) => attributes (data-csv: the old exporter's
//   value), sort?: (row) => value, render?: (row) => node, csv?: (row) => value }]
//   rows: the data; rowKey(row); filter: the search box's placeholder (searches each row's text, as ui/table-filter.js);
//   exportName: the file name (csv-export.js downloadCsv); empty: what an empty table says (a row spanning the table); emptyTo
//   { to, label }: its action, drawn only when the person may open that page (POLISH-2 H3).
// The old pages' own layout (round 10): bare draws only the table and its pager, for a page that draws the card, its
// header and toolbar itself; page + onPageChange make the pager the page's own (an old page went back to page 1 on a
// new tab or search); rowProps(row) gives a row its attributes. oldExport: the table carries data-export-name and the
// page's [data-export] button exports it with the old exporter (csv-export.js initExports): its csvRows get the whole
// filtered list drawn by these same rows into a detached tbody, so the file is what the old page wrote, byte for byte.
// RT4b: EVERY table has Filters and Export, built in here (components/TableTools.jsx), so every page gets them the same way:
//   Filters   one field per column, its kind from the column (ui/tableFilters.js): contains, a checkbox list of the values present, a search-and-
//             pick of people, a from-to of numbers or dates; a column may set filter ("text" | "choice" | "people" | "range" | "date" | false)
//             and filterValue(row). The lists hold only values from the rows given (the rows the page lets this person see). Chips, "12 of 87",
//             one Clear; remembered per person per table (localStorage officeos:filters:<employeeId>:<table>).
//   Export    Excel, PDF and CSV of exactly what is shown: the rows the filters, search and sort leave (every page), the columns shown, each
//             cell as drawn for this person (ui/tableExport.js); an audit row export-created. exportWhen={false} keeps a page's own permission
//             gate (the Export button is then not drawn); an oldExport table's CSV is still the old exporter's file.
//   exportExempt / filterExempt  "<reason>": a table that must not have one (the reason is required, and listed by tests/live/react/rt4b.mjs).
//   csvExport  { id, run(rowsShown, columnKeys) }: a module's own CSV writer behind the menu's CSV (Reports: data/reports.js reportCsvFrom)
//   filterKey  the table's name for the remembered filters (else tableId, exportName, the title or the page and the headings)
//   totals     true (every number column) or [keys]: a totals row under the rows shown; loading: placeholder rows while the data comes
//   Bare tables get the two buttons in a strip of their own above the table; a titled table in its toolbar (Filters before Export).
// Round B (RT4c): Columns ("Columns 8": a checkbox per column, Reset, at least one stays; per person per table in officeos:cols:<employeeId>:<table>;
//   the exports and the totals follow the columns shown; columnsExempt turns it off; POLISH-2 (H5): its panel also has "Compact rows"), between Filters and Export; and quick status chips above
//   a table with a Status column (one per status with its count, StatusPill's colours; a press filters through the Filters' status field, another
//   clears it; a column may say statusChips: false).
import { grouped } from "../ui/number.js";   // POLISH-2 (H6)
import { createContext, useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import { useLocation } from "react-router-dom";
import Pagination from "../ui/Pagination.jsx";
import { usePhone, cardColumns, MoreButton } from "../ui/phone.jsx";
import { csvRows, exportTableAsCsv } from "../../../assets/js/ui/csv-export.js";
import { load, save, remove } from "../../../assets/js/core/storage.js";   // the Columns choice only; FIN: filters, sort and search are session-only
import { CsvExport, decisionOf } from "./StatusPill.jsx";   // RT2
import { ExportMenu, FiltersButton, FilterChips, ColumnsButton, StatusQuick, SortControl } from "./TableTools.jsx";   // FIN: SortControl   // RT4b; Round B: Columns, status chips
import { kindOf, cellText, optionsFor, applyFilters, chipsOf, activeCount, storageKey, cleanState, labelText, numOf, filterable, sessionLoad, sessionSave, sessionRemove, viewKey, cleanView } from "../ui/tableFilters.js";
import { exportTable, moneyValue, INR } from "../ui/tableExport.js";
import { useSession } from "../data/hooks.js";
import { EmptyLine } from "./EmptyState.jsx";   // POLISH-2 (H3)
import { SkeletonRows } from "./Skeleton.jsx";   // POLISH-2 (H4)
import Clamp from "./Clamp.jsx";   // POLISH-2 (H5)
import { compactRows, setCompactRows, applyRows } from "../ui/rowDensity.js";
import "../design/tables2.css";
import { logEvent } from "../../../assets/js/data/audit-trail.js";

const text = (v) => (v == null ? "" : String(v));
// POLISH-2 (H5): a notes-like column's plain words stand in two lines (Clamp); clamp: true | false on a column says it outright
const NOTES = /reason|note|descri|purpose|message|comment|remark|detail|summary|justif/i;
function cellNode(c, row) {
  const v = c.render ? c.render(row) : text(row[c.key]);
  return typeof v === "string" && v.length > 40 && c.clamp !== false && !c.actions && (c.clamp || NOTES.test(`${c.key} ${typeof c.label === "string" ? c.label : ""}`)) ? <Clamp>{v}</Clamp> : v;
}
const tdClass = (c) => [(c.num || c.autoNum) && "table__num", c.actions && "table__actions", c.className].filter(Boolean).join(" ") || undefined;
const slug = (s) => String(s ?? "").toLowerCase().replace(/\d+/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// RT4b: what an export writes from a drawn cell: the page's data-csv, else its visible text (avatars, icons and hidden parts left out)
const SKIP = ".avatar, .reason, svg, [hidden], [aria-hidden='true'], .table__more, .table__sort-label";
function drawnText(cell) {
  if (cell.dataset.csv !== undefined) return cell.dataset.csv;
  const parts = [];
  const walker = cell.ownerDocument.createTreeWalker(cell, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (node.parentElement.closest(SKIP)) continue;
    const t = node.textContent.replace(/\s+/g, " ").trim();
    if (t) parts.push(t);
  }
  return parts.join(" ");
}

// FIN (B10): a row that opens its request: a click anywhere on it, or Enter while it has the focus, except on a control inside it
const INSIDE = "button, a, input, select, textarea, label, summary, [role='button'], [role='menuitem'], [contenteditable='true'], .tx-noopen";
function Row({ row, columns, cols, rowProps, onRowOpen, rowLabel }) {
  const [open, setOpen] = useState(false);
  const extra = rowProps ? rowProps(row) : {};
  const opens = onRowOpen ? {
    tabIndex: 0, "data-row-open": "", title: rowLabel ? rowLabel(row) : "Open",
    onClick: (e) => { if (!e.target.closest(INSIDE) && !window.getSelection?.()?.toString()) onRowOpen(row); },
    onKeyDown: (e) => { if (e.key === "Enter" && e.target === e.currentTarget) { e.preventDefault(); onRowOpen(row); } },
  } : {};
  return (
    <tr {...cols.row()} {...extra} {...opens} className={[extra.className, open && cols.moreAt >= 0 && "is-open", onRowOpen && "tx-row--open"].filter(Boolean).join(" ") || undefined}>
      {columns.map((c, i) => (
        <td key={c.key} className={tdClass(c)} hidden={c.hidden || undefined} {...cols.cell(i)} {...(c.cellProps ? c.cellProps(row) : {})}>
          {cellNode(c, row)}
          {i === cols.moreAt && <MoreButton open={open} onToggle={() => setOpen(!open)} />}
        </td>
      ))}
    </tr>
  );
}

// Round B: true while a row is drawn off the page for an export (a cell that moves live DOM nodes in, as My attendance's, draws a copy instead)
export const TableDetached = createContext(false);

// The rows as table rows (DOM nodes) for the old exporter: drawn by Row into a tbody of their own, read, then let go.
// RT4b: forOld false draws them as the person sees them (StatusPill's own words), for the shared export.
function detachedRows(list, columns, rowKey, rowProps, forOld = true) {
  const tbody = document.createElement("tbody");
  const root = createRoot(tbody);
  const flat = cardColumns(columns.map((c) => c.label), false);
  flushSync(() => root.render(<TableDetached.Provider value><CsvExport.Provider value={forOld}>{list.map((r) => <Row key={rowKey(r)} row={r} columns={columns} cols={flat} rowProps={rowProps} />)}</CsvExport.Provider></TableDetached.Provider>));
  const out = [...tbody.children];
  setTimeout(() => root.unmount());
  return out;
}

// RT4b: the remembered filters of one table for one person. FIN (B7): for this browser session only (sessionStorage); the old
// localStorage values are never read or written.
function useTableFilters(key, userId, kinds, enabled) {
  const sk = storageKey(userId, key);
  const [state, setState] = useState(() => (enabled ? cleanState(sessionLoad(sk), kinds) : {}));
  const loaded = useRef(sk);
  useEffect(() => { if (loaded.current !== sk) { loaded.current = sk; setState(enabled ? cleanState(sessionLoad(sk), kinds) : {}); } }, [sk]);   // another person, another table
  const write = (next) => { setState(next); if (!enabled) return; if (activeCount(next)) sessionSave(sk, next); else sessionRemove(sk); };
  return [state, write];
}

// Round B (RT4c): the columns this person hid in one table ("officeos:cols:<employeeId>:<table>": [column key]); never all of them
const colsKey = (userId, key) => `cols:${userId ?? "anyone"}:${key}`;
function useColumnChoice(key, userId, choosable) {
  const sk = colsKey(userId, key);
  const clean = (v) => { const off = Array.isArray(v) ? v.filter((k) => choosable.includes(k)) : []; return off.length >= choosable.length ? [] : off; };
  const [off, setOff] = useState(() => clean(load(sk)));
  const loaded = useRef(sk);
  useEffect(() => { if (loaded.current !== sk) { loaded.current = sk; setOff(clean(load(sk))); } }, [sk]);   // eslint-disable-line react-hooks/exhaustive-deps
  const write = (next) => { const v = clean(next); setOff(v); if (v.length) save(sk, v); else remove(sk); };
  return [off, write];
}
// a column that holds the rows' status (its key or its heading), for the quick status chips
const isStatusCol = (c) => !c.actions && c.statusChips !== false && (c.key === "status" || /^status$/i.test(labelText(c)));

export default function Table({ title, columns, rows, rowKey = (r) => r.id, filter, exportName, pageSize = 10, empty = "Nothing to show.", tools, initialSort = null,
  bare = false, page: pageProp, onPageChange, rowProps, oldExport = false, pager = true, extraRows = null, tbodyId, tableClass = "table", tableId,
  exportExempt, filterExempt, exportWhen = true, filterKey, exportTitle, totals = null, loading = false, csvExport = null, columnsExempt = false,
  onRowOpen = null, rowLabel = null, emptyTo = null }) {
  const [query, setQueryRaw] = useState("");
  const [sort, setSortRaw] = useState(initialSort);   // { key, dir: "ascending" | "descending" }
  const [ownPage, setOwnPage] = useState(1);
  const page = pageProp ?? ownPage, setPage = onPageChange ?? setOwnPage;
  const phone = usePhone();
  const { userId, user } = useSession();
  const { pathname } = useLocation();

  // RT4b: each column's words per row (what it draws), its filter kind, and money columns aligned right
  const texts = useMemo(() => Object.fromEntries(columns.map((c) => [c.key, filterable(c) || c.num ? rows.map((r) => cellText(c, r)) : []])), [rows, columns]);
  const cols2 = useMemo(() => columns.map((c) => {
    const t = texts[c.key] ?? [], filled = t.filter((x) => x && x !== "—");
    const money = !c.actions && filled.length > 0 && filled.every((x) => moneyValue(x) !== null);   // drawn as ₹ amounts: money in the files too
    return money ? { ...c, autoNum: !c.num, moneyCol: true } : c;
  }), [columns, texts]);
  const kinds = useMemo(() => Object.fromEntries(columns.map((c) => [c.key, kindOf(c, texts[c.key])]).filter(([, k]) => k)), [columns, texts]);
  const key = filterKey ?? tableId ?? exportName ?? (typeof title === "string" && slug(title) ? slug(title) : `${slug(pathname)}-${slug(columns.map(labelText).join(" ")).slice(0, 60)}`);
  const canFilter = !filterExempt && Object.keys(kinds).length > 0;
  // FIN (B7): the sort and the search, kept for this session per person per table (none kept for a table nobody may filter or search)
  const sortable = columns.filter((c) => c.sort).map((c) => c.key);
  const vk = viewKey(userId, key);
  const keepView = canFilter || Boolean(filter) || sortable.length > 0;
  const viewRef = useRef(null);
  if (viewRef.current !== vk) {
    viewRef.current = vk;
    const v = keepView ? cleanView(sessionLoad(vk), sortable) : { sort: null, q: "" };
    if (v.sort || v.q) { if (v.sort && v.sort !== sort) setSortRaw(v.sort); if (filter && v.q !== query) setQueryRaw(v.q); }
  }
  const keep = (next) => { if (!keepView) return; if (next.sort || next.q) sessionSave(vk, next); else sessionRemove(vk); };
  const setSort = (f) => setSortRaw((s) => { const n = typeof f === "function" ? f(s) : f; keep({ sort: n, q: filter ? query : "" }); return n; });
  const setQuery = (q) => { setQueryRaw(q); keep({ sort, q }); };
  const [fstate, setFstate] = useTableFilters(key, userId, kinds, canFilter);
  const active = canFilter ? activeCount(fstate) : 0;
  const cols = cardColumns(columns.map((c) => c.label), phone);
  // Round B: the Columns chooser (the shown columns draw, total and export) and the status chips
  const choosable = useMemo(() => columns.filter((c) => !c.hidden && !c.actions && labelText(c) !== "" && labelText(c) !== "Actions").map((c) => c.key), [columns]);
  const [offCols, setOffCols] = useColumnChoice(key, userId, choosable);
  const colsShown = useMemo(() => (offCols.length ? cols2.map((c) => (offCols.includes(c.key) ? { ...c, hidden: true } : c)) : cols2), [cols2, offCols]);
  const canChoose = !columnsExempt && choosable.length >= 2;
  const [compact, setCompact] = useState(() => compactRows(userId));   // POLISH-2 (H5): compact rows, one choice for every table
  useEffect(() => { setCompact(compactRows(userId)); applyRows(userId); }, [userId]);

  const filtered = useMemo(() => (active ? applyFilters(rows, columns, fstate) : rows), [rows, columns, fstate, active]);
  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const textOf = (r) => columns.map((c) => text(c.csv ? c.csv(r) : c.sort ? c.sort(r) : r[c.key])).join(" ").toLowerCase();
    let list = q ? filtered.filter((r) => textOf(r).includes(q)) : filtered;
    const col = sort && columns.find((c) => c.key === sort.key);
    if (col?.sort) {
      list = [...list].sort((a, b) => {
        const x = col.sort(a), y = col.sort(b);
        const d = typeof x === "number" && typeof y === "number" ? x - y : text(x).localeCompare(text(y), "en", { numeric: true });
        return sort.dir === "ascending" ? d : -d;
      });
    }
    return list;
  }, [filtered, columns, query, sort]);
  const pages = Math.max(1, Math.ceil(shown.length / pageSize));
  const current = Math.min(Math.max(1, page), pages);
  const visible = pager ? shown.slice((current - 1) * pageSize, current * pageSize) : shown;

  const tableRef = useRef(null);
  const latest = useRef(null);
  latest.current = () => detachedRows(shown, columns, rowKey, rowProps);
  useEffect(() => { if (oldExport && exportName && tableRef.current) csvRows(exportName, () => latest.current()); }, [oldExport, exportName]);

  const toggleSort = (key2) => { setSort((s) => ({ key: key2, dir: s?.key === key2 && s.dir === "ascending" ? "descending" : "ascending" })); setPage(1); };

  // RT4b: the filters
  const fields = useMemo(() => (canFilter ? columns.filter((c) => kinds[c.key]).map((c) => ({ c, kind: kinds[c.key], options: kinds[c.key] === "choice" || kinds[c.key] === "people" ? optionsFor(c, rows) : [] })) : []), [canFilter, columns, kinds, rows]);
  const setOne = (k, f) => { setFstate({ ...fstate, [k]: f }); setPage(1); };
  const dropOne = (k) => { const next = { ...fstate }; delete next[k]; setFstate(next); setPage(1); };
  const clearAll = () => { setFstate({}); setPage(1); };
  const chips = canFilter ? chipsOf(columns, fstate) : [];

  // RT4b: the export: the shown columns (no action column), every row the filters, search and sort leave, as drawn for this person
  const canExport = !exportExempt && exportWhen;
  const doExport = async (format) => {
    const keep = colsShown.filter((c) => !c.actions && !c.hidden && labelText(c) !== "" && labelText(c) !== "Actions");
    const name = exportName ?? tableId ?? key;
    const heading = exportTitle ?? (typeof title === "string" && title ? title : document.querySelector("main h1, h1")?.textContent?.trim() || name);
    const words = [...(query.trim() ? [`Search: "${query.trim()}"`] : []), ...chips.map((ch) => ch.text)];
    if (format === "csv" && csvExport) { csvExport.run(shown, keep.map((c) => c.key)); return; }   // a module's own CSV writer (and its own audit row), fed the rows left
    if (format === "csv" && oldExport && exportName && tableRef.current) {
      const n = exportTableAsCsv(tableRef.current, exportName);
      try { logEvent({ actorId: userId, kind: "export-created", detail: `${exportName}: csv, ${n} ${n === 1 ? "row" : "rows"}` }); } catch { /* the file is saved */ }
      return;
    }
    const trs = detachedRows(shown, keep, rowKey, rowProps, false);
    const body = trs.map((tr) => [...tr.children].map(drawnText));
    await exportTable({ name, title: heading, header: keep.map(labelText), rows: body, types: keep.map((c) => c.type ?? (c.moneyCol ? "money" : undefined)), filters: words, viewer: user?.name ?? "", format, actorId: userId });
  };

  // RT4b: a totals row of the number columns, over every row shown
  const totalKeys = totals === true ? colsShown.filter((c) => c.num || c.autoNum).map((c) => c.key) : Array.isArray(totals) ? totals : [];
  const totalRow = totalKeys.length > 0 && shown.length > 0 && (
    <tfoot className="table__totals">
      <tr>{colsShown.map((c, i) => {
        if (i === 0) return <th key={c.key} scope="row" hidden={c.hidden || undefined}>Total</th>;
        if (!totalKeys.includes(c.key)) return <td key={c.key} hidden={c.hidden || undefined} />;
        const t = shown.map((r) => cellText(c, r));
        const money = t.some((x) => moneyValue(x) !== null);
        const sum = t.reduce((s, x) => s + (numOf(x) ?? 0), 0);
        return <td key={c.key} className="table__num" hidden={c.hidden || undefined} data-total={c.key}>{money ? INR(Math.round(sum * 100) / 100) : grouped(sum)}</td>;
      })}</tr>
    </tfoot>
  );

  const exemptMarks = { "data-export-exempt": exportExempt || undefined, "data-filter-exempt": filterExempt || undefined,
    "data-export-off": !exportExempt && !exportWhen ? "permission" : undefined };   // the page's own permission keeps Export away from this person
  const statusCol = canFilter ? columns.find((c) => isStatusCol(c) && kinds[c.key] === "choice") ?? null : null;
  const statusItems = useMemo(() => {
    if (!statusCol) return [];
    const counts = new Map();
    for (const v of texts[statusCol.key] ?? []) if (v && v !== "—") counts.set(v, (counts.get(v) ?? 0) + 1);
    return counts.size > 8 ? [] : [...counts].map(([value, count]) => ({ value, count, tone: decisionOf(value) ?? "other" }));
  }, [statusCol, texts]);
  const picked = statusCol && fstate[statusCol.key]?.in?.length === 1 ? fstate[statusCol.key].in[0] : null;
  const pickStatus = (v) => (picked === v ? dropOne(statusCol.key) : setOne(statusCol.key, { kind: "choice", in: [v] }));
  const colList = canChoose ? columns.filter((c) => choosable.includes(c.key)).map((c) => ({ key: c.key, label: labelText(c), on: !offCols.includes(c.key) })) : [];
  const toggleCol = (k) => setOffCols(offCols.includes(k) ? offCols.filter((x) => x !== k) : [...offCols, k]);
  const toolButtons = (canFilter || canExport || canChoose || (phone && sortable.length > 0)) && (
    <>
      {canFilter && <FiltersButton fields={fields} state={fstate} setOne={setOne} clear={clearAll} active={active} total={rows.length} shownCount={shown.length} />}
      {phone && sortable.length > 0 && <SortControl list={columns.filter((c) => c.sort && !offCols.includes(c.key)).map((c) => ({ key: c.key, label: labelText(c) }))} sort={sort} onSort={(s) => { setSort(s); setPage(1); }} />}
      {canChoose && <ColumnsButton list={colList} onToggle={toggleCol} onReset={() => setOffCols([])} changed={offCols.length > 0} compact={compact} onCompact={(on) => { setCompact(on); setCompactRows(userId, on); }} />}
      {canExport && <ExportMenu onExport={doExport} count={shown.length} disabled={loading} csvId={csvExport?.id} />}
    </>
  );
  const emptyText = loading ? null : active && !shown.length && rows.length ? "No rows match these filters." : query ? "No matches." : empty;
  const tall = !pager && visible.length > 15;

  const body = (
    <>
      {bare && toolButtons && <div className="tx-bar tx-bar--strip" data-tx={key}>{toolButtons}</div>}
      {statusItems.length > 0 && <StatusQuick items={statusItems} picked={picked} onPick={pickStatus} label={labelText(statusCol)} />}
      {canFilter && <FilterChips chips={chips} onRemove={dropOne} onClear={clearAll} shownCount={shown.length} total={rows.length} />}
      <div className={`table-wrap${tall ? " tx-wrap--tall" : ""}`}>
        <table className={tableClass} id={tableId} ref={tableRef} data-export-name={oldExport ? exportName : undefined} data-tx-table={key} aria-busy={loading ? "true" : undefined} {...exemptMarks} {...cols.table}>
          <thead>
            <tr>
              {colsShown.map((c) => {
                const sorted = sort?.key === c.key ? sort.dir : undefined;
                const cls = [tdClass(c), c.sort && "is-sortable"].filter(Boolean).join(" ") || undefined;
                return (
                  <th key={c.key} className={cls} hidden={c.hidden || undefined} aria-sort={c.sort ? sorted ?? "none" : undefined} {...cols.th()}>
                    {c.sort && phone && <span className="table__sort-label" aria-hidden="true">Sort by</span>}
                    {c.sort ? (
                      <button className="sort-btn" type="button" onClick={() => toggleSort(c.key)}>
                        {c.label} {sorted && <span aria-hidden="true">{sorted === "ascending" ? "▲" : "▼"}</span>}
                      </button>
                    ) : c.label}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody id={tbodyId}>
            {loading
              ? <SkeletonRows columns={colsShown} rows={Math.min(5, pageSize)} />
              : visible.length
                ? visible.map((r) => <Row key={rowKey(r)} row={r} columns={colsShown} cols={cols} rowProps={rowProps} onRowOpen={onRowOpen} rowLabel={rowLabel} />)
                : empty === null && !query && !active ? null : <tr className="tx-empty-row"><td className="text-muted" colSpan={columns.length}>{typeof emptyText === "string" && emptyText ? <EmptyLine as="div" to={emptyTo?.to} linkText={!query && !active ? emptyTo?.label : undefined} action={active > 0 && !shown.length && rows.length > 0 ? <button type="button" className="tx-clear tx-clear--inline" onClick={clearAll}>Clear filters</button> : null}>{emptyText}</EmptyLine> : emptyText}</td></tr>}
            {extraRows}
          </tbody>
          {totalRow}
        </table>
      </div>
      {pager && <Pagination totalItems={shown.length} pageSize={pageSize} currentPage={current} onPageChange={setPage} />}
    </>
  );
  if (bare) return body;
  return (
    <section className="card">
      <div className="table__toolbar">
        {title && <h3 className="card__title">{title}</h3>}
        {filter && <input className="input input--search" type="search" placeholder={filter} aria-label={filter} value={query}
          onChange={(e) => { setQuery(e.target.value); setPage(1); }} />}
        {tools}
        {toolButtons && <div className="tx-bar" data-tx={key}>{toolButtons}</div>}
      </div>
      {body}
    </section>
  );
}
