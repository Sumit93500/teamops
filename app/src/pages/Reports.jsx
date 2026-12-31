// Reports (CD1): the app's own page at /pages/reports/reports.html, in the sidebar's Main group, for anyone who may run at least one report. The list is
// grouped (People, Attendance, Leave, Money, Documents) and holds only the reports this person's permissions allow (data/reports.js reportsFor); a
// manager sees the team reports for their direct reports. Open one (?id=) for its filters, the result table (the Table component), a CSV of the same
// columns in the same order, and "Save these filters" (kept per person). AD1: the Admin's catalog can turn a report off, mark it recommended (a
// star here) or rename a group; a view (chosen columns and filters, shareable with a role) is picked in the filters card (ui/reportviews.jsx).
import { rupees } from "../ui/number.js";   // POLISH-2 (H6)
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { reportsFor, runReport, reportCsvFrom, savedFilters, saveFilters, clearSavedFilters, cleanFilters } from "../../../assets/js/data/reports.js";
import { downloadFile } from "../ui/impex.jsx";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { Field, Input } from "../components/Form.jsx";
import { FilterSelect } from "../components/Controls.jsx";
import { EmptyState } from "../components/Basics.jsx";
import Table from "../components/Table.jsx";
// RT4b: a report's export is its table's (Excel, PDF, CSV; components/Table.jsx)
import "../design/perf.css";   // PM1: .rep-tone
import { useToast } from "../ui/Toast.jsx";
import { minutesText } from "../../../assets/js/data/overtime.js";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { viewsFor } from "../../../assets/js/data/report-views.js";   // AD1
import ViewsDialog from "../ui/reportviews.jsx";
import "../design/ad1.css";
import { REPORTS_PAGE, pageUrl } from "../routes.js";
import "../design/cd1.css";
import { groupReports, groupOf, moduleOf, moduleWords } from "../shell/reportModules.js";   // RT4b
import { storageKey } from "../ui/tableFilters.js";
import { load, save, remove } from "../../../assets/js/core/storage.js";

const TONE_DOM = { good: "money", warn: "leave", bad: "alert" };   // PM1
const cell = (type, v) => (v === "" || v == null ? "" : type === "money" ? rupees(v) : type === "minutes" ? minutesText(v) : type === "date" ? formatDay(v, true) : String(v));

function Run({ id }) {
  const { userId } = useSession();
  const toast = useToast();
  const def = useData(() => reportsFor(userId).find((r) => r.id === id) ?? null, [userId, id]);
  const saved = useData(() => savedFilters(userId, id), [userId, id]);
  const [f, setF] = useState(null);
  const filters = f ?? (def ? cleanFilters(def, saved ?? {}) : {});
  const result = useData(() => (def ? runReport(userId, id, filters) : null), [userId, id, JSON.stringify(filters)]);
  const views = useData(() => viewsFor(userId, id), [userId, id]);   // AD1
  const [cols, setCols] = useState(null);   // the chosen column keys, in order (null: all of them)
  const [viewId, setViewId] = useState("");
  const [dialog, setDialog] = useState(false);
  useEffect(() => { setF(null); setCols(null); setViewId(""); setDialog(false); }, [id]);
  if (!def) return <EmptyState title="That report isn't available to you" text="Pick one from the list." to={pageUrl(REPORTS_PAGE)} linkText="All reports" />;
  const set = (k) => (v) => setF({ ...filters, [k]: v });
  const applyView = (v) => { setViewId(v?.id ?? ""); setCols(v ? v.columns : null); setF(v ? cleanFilters(def, v.filters) : null); };
  const chosen = views.find((v) => v.id === viewId) ?? null;
  const shownColumns = cols ? cols.map((k) => def.columns.find((c) => c.key === k)).filter(Boolean) : def.columns;
  const save = () => { const r = saveFilters(userId, id, filters); if (!r.ok) { toast(r.error, "error"); return; } bump(); toast("Filters saved for this report.", "success"); };
  const clear = () => { clearSavedFilters(userId, id); bump(); setF(null); toast("Saved filters cleared.", "success"); };
  // RT4b: the table's CSV is the report's own file (data/reports.js reportCsvFrom: raw values, one report-exported row) from the rows the
  // table shows (its filters and search applied) and the columns shown; Excel and PDF are the table's own (export-created)
  const csvOf = (rows, keys) => { const r = reportCsvFrom(userId, id, rows, keys); if (!r.ok) { toast(r.error, "error"); return; } downloadFile({ name: r.name, mime: "text/csv;charset=utf-8", text: r.text }); toast(`Exported ${r.count} ${r.count === 1 ? "row" : "rows"}.`, "success"); bump(); };
  const columns = (shownColumns.length ? shownColumns : def.columns).map((c) => ({ key: c.key, label: c.label, type: c.type === "minutes" ? "text" : c.type, filter: c.type === "number" || c.type === "money" ? "range" : c.type === "date" ? "date" : undefined, num: c.type === "number" || c.type === "money" || c.type === "minutes", sort: (r) => (c.type === "text" ? r[c.key] ?? "" : r[c.key] ?? 0), render: (r) => (c.tone && r[c.key] ? <span className="rep-tone" data-dom={TONE_DOM[c.tone]}><i aria-hidden="true" />{cell(c.type, r[c.key])}</span> : cell(c.type, r[c.key])) }));   // PM1: a coloured dot beside a count that has a tone
  return (
    <>
      <PageHeader title={def.title} subtitle={def.about} back={null}
        actions={<Link className="ds-btn" id="rep-all" to={pageUrl(REPORTS_PAGE)}>All reports</Link>} />{/* RT4b: Export is the table's own (Excel, PDF, CSV) */}
      <Card id="rep-filters" title="Filters" meta={<Pill tone="info">{def.scope === "your team" ? "Your team" : "Everyone"}</Pill>}>
        <form className="cd-filters" onSubmit={(e) => e.preventDefault()}>
          {views.length > 0 && <FilterSelect label="View" value={viewId} onChange={(v) => applyView(views.find((x) => x.id === v) ?? null)} allLabel="Standard"
            options={views.map((v) => ({ value: v.id, label: v.mine ? v.name : `${v.name} (from ${v.ownerName})` }))} />}
          {def.filters.map((x) => x.type === "date"
            ? <Field key={x.key} id={`rep-${x.key}`} label={x.label}><Input id={`rep-${x.key}`} type="date" value={filters[x.key] ?? ""} onChange={(e) => set(x.key)(e.target.value)} /></Field>
            : <FilterSelect key={x.key} label={x.label} value={filters[x.key] ?? ""} onChange={set(x.key)} options={x.options.filter((o) => o.value)} allLabel={x.options[0]?.label ?? "All"} />)}
          <div className="cd-filters__actions">
            <button type="button" className="ds-btn" id="rep-views" onClick={() => setDialog(true)}>Columns and views</button>
            <button type="button" className="ds-btn" id="rep-save" onClick={save}>Save these filters</button>
            {saved && <button type="button" className="ds-btn" id="rep-clear" onClick={clear}>Clear saved</button>}
          </div>
        </form>
      </Card>
      {result?.ok ? <Table title={`${result.rows.length} ${result.rows.length === 1 ? "row" : "rows"}`} columns={columns} rows={result.rows} rowKey={(r) => JSON.stringify(r)} pageSize={10} empty="Nothing in this report for these filters." tableId="rep-table"
          exportName={id} exportTitle={def.title} filterKey={`report-${id}`} csvExport={{ id: "rep-export", run: csvOf }} />
        : <p className="cd-note" role="alert" id="rep-error">{result?.error}</p>}
      {dialog && <ViewsDialog userId={userId} reportId={id} columns={def.columns} chosen={cols} filters={filters} view={chosen?.mine ? chosen : null}
        onClose={() => setDialog(false)} onUse={(keys) => { setCols(keys); setDialog(false); }}
        onSaved={(v) => { setViewId(v.id); setCols(v.columns); setF(cleanFilters(def, v.filters)); setDialog(false); }} onDeleted={() => { applyView(null); setDialog(false); }} />}
    </>
  );
}

export default function Reports() {
  const { userId } = useSession();
  const [params] = useSearchParams();
  const id = params.get("id");
  const list = useData(() => reportsFor(userId), [userId]);
  return (
    <OwnPage page={REPORTS_PAGE} title="Reports" allowed={list.length > 0}>
      {id ? <Run id={id} /> : <ReportList userId={userId} list={list} />}
    </OwnPage>
  );
}

// RT4b: the list, module by module in the sidebar's order and colours (shell/reportModules.js), with a search, filters (module, who it covers)
// and saved filters (kept per person, as a table's are: officeos:filters:<employeeId>:reports-list). Only the reports this person may run.
const LIST_KEY = "reports-list";
function ReportList({ userId, list }) {
  const toast = useToast();
  const sk = storageKey(userId, LIST_KEY);
  const [saved, setSaved] = useState(() => load(sk));
  const [q, setQ] = useState(saved?.q ?? "");
  const [group, setGroup] = useState(saved?.group ?? "");
  const [scope, setScope] = useState(saved?.scope ?? "");
  const words = q.trim().toLowerCase();
  const groups = groupReports(list);
  const shown = groupReports(list.filter((r) => (!words || `${r.title} ${r.about} ${moduleWords(moduleOf(r))}`.toLowerCase().includes(words))
    && (!group || groupOf(r) === group) && (!scope || (scope === "team" ? r.scope === "your team" : r.scope !== "your team"))));
  const count = shown.reduce((n, g) => n + g.reports.length, 0);
  const keep = () => { const v = { q: q.trim(), group, scope }; save(sk, v); setSaved(v); toast("These filters are saved for the reports list.", "success"); };
  const forget = () => { remove(sk); setSaved(null); setQ(""); setGroup(""); setScope(""); toast("Saved filters cleared.", "success"); };
  const idOf = (g) => `rep-g-${g.replace(/[^A-Za-z0-9]+/g, "-")}`;
  return (
    <>
      <PageHeader title="Reports" subtitle="Run a report over the people and records you may see. Every report opens as a table you can filter and export." />
      <section className="card rep-find" id="rep-find" aria-label="Find a report">
        <div className="rep-find__row">
          <div className="ds-field ds-field--search rep-find__search">
            <label className="ds-field__label" htmlFor="rep-search">Search</label>
            <input className="tx-input" id="rep-search" type="search" placeholder="Find a report…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <FilterSelect label="Module" value={group} onChange={setGroup} allLabel="Every module" options={groups.map((g) => ({ value: g.group, label: `${g.group} (${g.reports.length})` }))} />
          <FilterSelect label="Covers" value={scope} onChange={setScope} allLabel="Everyone and your team" options={[{ value: "all", label: "Everyone" }, { value: "team", label: "Your team" }]} />
          <div className="rep-find__actions">
            <button type="button" className="ds-btn" id="rep-list-save" onClick={keep}>Save these filters</button>
            {saved && <button type="button" className="ds-btn" id="rep-list-clear" onClick={forget}>Clear saved</button>}
          </div>
        </div>
        <p className="rep-find__count" id="rep-count" role="status">{count === list.length ? `${list.length} ${list.length === 1 ? "report" : "reports"}` : `${count} of ${list.length} reports`}</p>
      </section>
      {shown.length === 0 && <EmptyState title="No report matches" text="Try other words, or clear the filters." />}
      {shown.map((g) => (
        <section key={g.group} className="cd-group rep-mod" data-dom={g.dom} data-group={g.group} aria-labelledby={idOf(g.group)}>
          <h2 className="cd-group__title rep-mod__title" id={idOf(g.group)}><span className="rep-mod__dot" aria-hidden="true" />{g.group}<span className="rep-mod__n">{g.reports.length}</span></h2>
          <div className="cd-reports">
            {g.reports.map((r) => (
              <Link key={r.id} className="cd-report rep-card" data-report={r.id} data-module={moduleOf(r) ?? ""} to={`${pageUrl(REPORTS_PAGE)}?id=${r.id}`}>
                <span className="rep-card__module">{moduleWords(moduleOf(r) ?? r.group)}{r.groupLabel ? ` · ${r.groupLabel}` : ""}</span>
                <span className="cd-report__title">{r.title}</span>{r.recommended && <span className="al-recommended"><span aria-hidden="true">★</span> Recommended</span>}<span className="cd-report__about">{r.about}</span>
                <span className="cd-report__scope">{r.scope === "your team" ? "Your team" : "Everyone"}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}