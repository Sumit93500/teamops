// Directory (CD1): the app's own page at /pages/users/directory.html, in the sidebar's People group, for everyone signed in. Search and filters
// (department, office, designation; employment type, status and "Include inactive" for HR and the Admin only), the people as a sortable, paged
// table (cards on a phone) with name, designation, department, office, who they report to and their work email (OX1: the card has the work phone). Active people only; HR and the
// Admin may include inactive ones. Personal details never appear (data/directory.js fixes what a row holds). A name opens the person's card; the
// card links to their profile only when this viewer may open it. "Reports to" opens the manager's card. CSV export: HR and the Admin.
import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { directoryRows, directoryChoices, directoryColumns, directoryCsv, mayIncludeInactive, mayExportDirectory, STATUS_WORDS } from "../../../assets/js/data/directory.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { FilterBar, FilterSelect, FilterSearch } from "../components/Controls.jsx";
import { Switch, Person } from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import { downloadFile } from "../ui/impex.jsx";
import { logEvent } from "../../../assets/js/data/audit-trail.js";   // Round B: the export's audit row
import { useToast } from "../ui/Toast.jsx";
import { useData, useSession } from "../data/hooks.js";
import { DIRECTORY, pageUrl } from "../routes.js";
import { PROFILE_PAGE } from "../../../assets/js/data/search-data.js";
import "../design/cd1.css";

const NONE = { q: "", department: "", office: "", designation: "", employmentType: "", includeInactive: false };

function PersonCard({ row, onClose, onPerson }) {
  return (
    <Card id="dir-card" title="Person" actions={<button type="button" className="ds-btn" id="dir-card-close" onClick={onClose}>Close</button>}>
      <div className="cd-card" data-person={row.id}>
        <Person name={row.name} sub={row.designation} xl />
        <dl className="kv cd-card__kv">
          <div className="kv__row"><dt>Department</dt><dd>{row.department || "Not set"}</dd></div>
          <div className="kv__row"><dt>Office</dt><dd>{row.office || "Not set"}</dd></div>
          <div className="kv__row"><dt>Reports to</dt><dd>{row.managerId ? <button type="button" className="cd-linkbtn" data-manager={row.managerId} onClick={() => onPerson(row.managerId)}>{row.manager}</button> : "No one"}</dd></div>
          <div className="kv__row"><dt>Work email</dt><dd>{row.email ? <a href={`mailto:${row.email}`}>{row.email}</a> : "Not set"}</dd></div>
          <div className="kv__row"><dt>Work phone</dt><dd>{row.workPhone ? <a href={`tel:${row.workPhone.replace(/[^+\d]/g, "")}`}>{row.workPhone}</a> : "Not set"}</dd></div>
          {row.status && <div className="kv__row"><dt>Status</dt><dd>{STATUS_WORDS[row.status] ?? row.status}</dd></div>}
        </dl>
        {row.linkable && <Link className="ds-btn ds-btn--primary" id="dir-profile" to={`${pageUrl(PROFILE_PAGE)}?id=${encodeURIComponent(row.id)}`}>Open profile</Link>}
      </div>
    </Card>
  );
}

export default function Directory() {
  const { userId } = useSession();
  const toast = useToast();
  const [params, setParams] = useSearchParams();
  const [f, setF] = useState({ ...NONE, q: params.get("q") ?? "" });
  const personId = params.get("person");
  const set = (k) => (v) => setF((cur) => ({ ...cur, [k]: v }));
  const d = useData(() => ({
    rows: directoryRows(userId, f) ?? [], all: directoryRows(userId, { includeInactive: true }) ?? [], choices: directoryChoices(userId), hr: mayIncludeInactive(userId),
    may: mayExportDirectory(userId), cols: directoryColumns(userId),
  }), [userId, f.q, f.department, f.office, f.designation, f.employmentType, f.includeInactive]);
  const card = personId ? d.all.find((r) => r.id === personId) ?? d.rows.find((r) => r.id === personId) : null;
  useEffect(() => { document.getElementById("dir-card")?.scrollIntoView({ block: "nearest" }); }, [personId]);
  const openPerson = (id) => setParams((p) => { const n = new URLSearchParams(p); n.set("person", id); return n; }, { replace: false });
  const closeCard = () => setParams((p) => { const n = new URLSearchParams(p); n.delete("person"); return n; });
  const active = Object.entries(f).some(([k, v]) => v !== NONE[k]);
  // Round B: ONE Export, the table's menu (HR and the Admin: exportWhen); its CSV is the directory's own file, of the rows and columns shown
  const exportCsv = (shown = null, keys = null) => {
    const hidden = keys ? columns.map((c) => c.key).filter((k) => !keys.includes(k)) : [];
    const r = directoryCsv(userId, f, { ids: shown ? shown.map((x) => x.id) : null, hidden });
    if (!r.ok) { toast(r.error, "error"); return; }
    downloadFile({ name: r.name, mime: "text/csv;charset=utf-8", text: r.text });
    try { logEvent({ actorId: userId, kind: "export-created", detail: `dir-table: csv, ${r.count} ${r.count === 1 ? "row" : "rows"}` }); } catch { /* the file is saved */ }
    toast(`Exported ${r.count} ${r.count === 1 ? "person" : "people"}.`, "success");
  };

  const columns = [
    { key: "name", label: "Name", sort: (r) => r.name, render: (r) => <button type="button" className="cd-linkbtn cd-name" data-person={r.id} onClick={() => openPerson(r.id)}>{r.name}</button> },
    { key: "designation", label: "Designation", sort: (r) => r.designation },
    { key: "department", label: "Department", sort: (r) => r.department },
    { key: "office", label: "Office", sort: (r) => r.office },
    { key: "manager", label: "Reports to", sort: (r) => r.manager, render: (r) => (r.managerId ? <button type="button" className="cd-linkbtn" data-manager={r.managerId} onClick={() => openPerson(r.managerId)}>{r.manager}</button> : <span className="text-muted">No one</span>) },
    { key: "email", label: "Work email", sort: (r) => r.email, render: (r) => (r.email ? <a href={`mailto:${r.email}`}>{r.email}</a> : "") },
    ...(d.hr ? [{ key: "employmentType", label: "Employment type", sort: (r) => r.employmentType },
      { key: "status", label: "Status", sort: (r) => r.status, render: (r) => <Pill tone={r.status === "inactive" ? "neutral" : r.status === "on-leave" ? "warning" : "success"}>{STATUS_WORDS[r.status] ?? r.status}</Pill> }] : []),
  ];

  return (
    <OwnPage page={DIRECTORY} title="Directory">
      <PageHeader title="Directory" subtitle="Find people at work: who they are, where they sit and who they report to." />
      {card && <PersonCard row={card} onClose={closeCard} onPerson={openPerson} />}
      <FilterBar label="Directory filters" active={active} onClearAll={() => setF({ ...NONE })}
        end={d.hr ? <Switch id="dir-inactive" label="Include inactive people" checked={f.includeInactive} onChange={set("includeInactive")} /> : null}>
        <FilterSearch label="Search" value={f.q} onChange={set("q")} placeholder="Name, role, email, work phone" />
        <FilterSelect label="Department" value={f.department} onChange={set("department")} options={d.choices.departments.map((x) => ({ value: x.code, label: x.name }))} allLabel="All departments" />
        <FilterSelect label="Office" value={f.office} onChange={set("office")} options={d.choices.offices} allLabel="All offices" />
        <FilterSelect label="Designation" value={f.designation} onChange={set("designation")} options={d.choices.designations} allLabel="All designations" />
        {d.hr && <FilterSelect label="Employment type" value={f.employmentType} onChange={set("employmentType")} options={d.choices.employmentTypes} allLabel="All types" />}
      </FilterBar>
      <Table title={`${d.rows.length} ${d.rows.length === 1 ? "person" : "people"}`} columns={columns} rows={d.rows} rowKey={(r) => r.id} pageSize={10} empty="No one matches." tableId="dir-table" exportWhen={d.may}
        csvExport={{ id: "dir-export", run: (shown, keys) => exportCsv(shown, keys) }} />
    </OwnPage>
  );
}