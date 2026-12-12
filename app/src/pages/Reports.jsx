// Reports (CD1): the app's own page at /pages/reports/reports.html, in the sidebar's Main group, for anyone who may run at least one report. The list is
// grouped (People, Attendance, Leave, Money, Documents) and holds only the reports this person's permissions allow (data/reports.js reportsFor); a
// manager sees the team reports for their direct reports. Open one (?id=) for its filters, the result table (the Table component), a CSV of the same
// columns in the same order, and "Save these filters" (kept per person). The Admin's report catalog (a later round) will use the same engine.
import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { reportsFor, runReport, reportCsv, savedFilters, saveFilters, clearSavedFilters, cleanFilters, REPORT_GROUPS } from "../../../assets/js/data/reports.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { Field, Input } from "../components/Form.jsx";
import { FilterSelect } from "../components/Controls.jsx";
import { EmptyState } from "../components/Basics.jsx";
import Table from "../components/Table.jsx";
import { downloadFile } from "../ui/impex.jsx";
import "../design/perf.css";   // PM1: .rep-tone
import { useToast } from "../ui/Toast.jsx";
import { minutesText } from "../../../assets/js/data/overtime.js";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { REPORTS_PAGE, pageUrl } from "../routes.js";
import "../design/cd1.css";

const TONE_DOM = { good: "money", warn: "leave", bad: "alert" };   // PM1
const cell = (type, v) => (v === "" || v == null ? "" : type === "money" ? `₹${Number(v).toLocaleString("en-IN")}` : type === "minutes" ? minutesText(v) : type === "date" ? formatDay(v, true) : String(v));

function Run({ id }) {
  const { userId } = useSession();
  const toast = useToast();
  const def = useData(() => reportsFor(userId).find((r) => r.id === id) ?? null, [userId, id]);
  const saved = useData(() => savedFilters(userId, id), [userId, id]);
  const [f, setF] = useState(null);
  const filters = f ?? (def ? cleanFilters(def, saved ?? {}) : {});
  const result = useData(() => (def ? runReport(userId, id, filters) : null), [userId, id, JSON.stringify(filters)]);
  useEffect(() => { setF(null); }, [id]);
  if (!def) return <EmptyState title="That report isn't available to you" text="Pick one from the list." to={pageUrl(REPORTS_PAGE)} linkText="All reports" />;
  const set = (k) => (v) => setF({ ...filters, [k]: v });
  const csv = () => { const r = reportCsv(userId, id, filters); if (!r.ok) { toast(r.error, "error"); return; } downloadFile({ name: r.name, mime: "text/csv;charset=utf-8", text: r.text }); toast(`Exported ${r.count} ${r.count === 1 ? "row" : "rows"}.`, "success"); };
  const save = () => { const r = saveFilters(userId, id, filters); if (!r.ok) { toast(r.error, "error"); return; } bump(); toast("Filters saved for this report.", "success"); };
  const clear = () => { clearSavedFilters(userId, id); bump(); setF(null); toast("Saved filters cleared.", "success"); };
  const columns = def.columns.map((c) => ({ key: c.key, label: c.label, num: c.type === "number" || c.type === "money" || c.type === "minutes", sort: (r) => (c.type === "text" ? r[c.key] ?? "" : r[c.key] ?? 0), render: (r) => (c.tone && r[c.key] ? <span className="rep-tone" data-dom={TONE_DOM[c.tone]}><i aria-hidden="true" />{cell(c.type, r[c.key])}</span> : cell(c.type, r[c.key])) }));   // PM1: a coloured dot beside a count that has a tone
  return (
    <>
      <PageHeader title={def.title} subtitle={def.about} back={null}
        actions={<><Link className="ds-btn" id="rep-all" to={pageUrl(REPORTS_PAGE)}>All reports</Link><button type="button" className="ds-btn" id="rep-export" disabled={!result?.ok} onClick={csv}>Export CSV</button></>} />
      <Card id="rep-filters" title="Filters" meta={<Pill tone="info">{def.scope === "your team" ? "Your team" : "Everyone"}</Pill>}>
        <form className="cd-filters" onSubmit={(e) => e.preventDefault()}>
          {def.filters.map((x) => x.type === "date"
            ? <Field key={x.key} id={`rep-${x.key}`} label={x.label}><Input id={`rep-${x.key}`} type="date" value={filters[x.key] ?? ""} onChange={(e) => set(x.key)(e.target.value)} /></Field>
            : <FilterSelect key={x.key} label={x.label} value={filters[x.key] ?? ""} onChange={set(x.key)} options={x.options.filter((o) => o.value)} allLabel={x.options[0]?.label ?? "All"} />)}
          <div className="cd-filters__actions">
            <button type="button" className="ds-btn" id="rep-save" onClick={save}>Save these filters</button>
            {saved && <button type="button" className="ds-btn" id="rep-clear" onClick={clear}>Clear saved</button>}
          </div>
        </form>
      </Card>
      {result?.ok ? <Table title={`${result.rows.length} ${result.rows.length === 1 ? "row" : "rows"}`} columns={columns} rows={result.rows} rowKey={(r) => JSON.stringify(r)} pageSize={10} empty="Nothing in this report for these filters." tableId="rep-table" />
        : <p className="cd-note" role="alert" id="rep-error">{result?.error}</p>}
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
      {id ? <Run id={id} /> : (
        <>
          <PageHeader title="Reports" subtitle="Run a report over the people and records you may see." />
          {REPORT_GROUPS.filter((g) => list.some((r) => r.group === g)).map((g) => (
            <section key={g} className="cd-group" aria-labelledby={`rep-g-${g}`}>
              <h2 className="cd-group__title" id={`rep-g-${g}`}>{g}</h2>
              <div className="cd-reports">
                {list.filter((r) => r.group === g).map((r) => (
                  <Link key={r.id} className="cd-report" data-report={r.id} to={`${pageUrl(REPORTS_PAGE)}?id=${r.id}`}>
                    <span className="cd-report__title">{r.title}</span><span className="cd-report__about">{r.about}</span>
                    <span className="cd-report__scope">{r.scope === "your team" ? "Your team" : "Everyone"}</span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </>
      )}
    </OwnPage>
  );
}