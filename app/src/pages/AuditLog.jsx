// Audit log (AD1): the real page at /pages/system/audit-log.html (audit:view, the old route). Who did what and when, read from the one audit
// store (data/audit-log.js): filters (dates, default the last 7 days; who; whom it concerns; kind by area; words), newest first, a panel with a
// row's full detail, a CSV (HR and the Admin) and a "log check" card (information only). Opening it writes one "audit-viewed" row. Nothing on the
// page edits or deletes a row.
import { useEffect, useRef, useState } from "react";
import { auditRows, logCheck, recordAuditView, auditCsv, mayExportAudit, AREAS } from "../../../assets/js/data/audit-log.js";
import { formatDay, todayIso } from "../../../assets/js/ui/leave-view.js";
import { localDay } from "../../../assets/js/data/approvers.js";
import Frame from "../ui/Frame.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { Field, Kv } from "../components/Form.jsx";
import { DateRange, FilterBar, FilterSelect, FilterSearch, rangeFor } from "../components/Controls.jsx";
import Modal from "../components/Modal.jsx";
import Table from "../components/Table.jsx";
import { usePhone } from "../ui/phone.jsx";
import { downloadFile } from "../ui/impex.jsx";
import { useToast } from "../ui/Toast.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { ticketLabel } from "../../../assets/js/data/helpdesk.js";
import "../design/ad1.css";
import { Select } from "../components/Kit.jsx";   // RD2 (addendum 3): the one field select

const PAGE = "system/audit-log.html";
// each area's colour, the app's domain colours (design/surface.css)
const DOM = { People: "it", "Sign-in": "alert", Attendance: "attendance", Leave: "leave", Money: "money", Documents: "tasks", Performance: "approvals", Engagement: "approvals", "Helpdesk and learning": "tasks", "Assets and IT": "it", "Tasks and news": "tasks", Admin: "alert", Other: "neutral" };
const clock = (iso) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
const when = (iso) => `${formatDay(localDay(iso), true)}, ${clock(iso)}`;
const Area = ({ area }) => <span className="al-area" data-dom={DOM[area] ?? "neutral"}>{area}</span>;
// RT3: a helpdesk ticket id in a row's text is shown as people see it everywhere else (HD-0042); the row itself keeps HD-42
const shown = (text) => (text ? String(text).replace(/\bHD-\d+\b/g, (id) => ticketLabel(id)) : text);

function KindSelect({ value, onChange, kinds }) {
  return (
    <Field id="al-kind" label="Kind">
      <div className="ds-control ds-control--select">
        <Select id="al-kind" value={value} onChange={(e) => onChange(e.target.value)}>
          <option value="">All kinds</option>
          {AREAS.filter((a) => kinds.some((k) => k.area === a)).map((a) => (
            <optgroup key={a} label={a}>
              <option value={`area:${a}`}>All of {a}</option>
              {kinds.filter((k) => k.area === a).map((k) => <option key={k.value} value={k.value}>{k.label}</option>)}
            </optgroup>
          ))}
        </Select>
      </div>
    </Field>
  );
}

function LogCheck({ check }) {
  const shown = check.gaps.slice(-6).reverse();
  return (
    <Card id="al-check" title="Log check" meta="Information only">
      <Kv rows={[["Rows", String(check.rows)], ["First", check.first ? when(check.first) : "None yet"], ["Last", check.last ? when(check.last) : "None yet"],
        ["Days with no rows", check.gaps.length ? `${check.gaps.length} between the first and the last (latest: ${shown.map((d) => formatDay(d, true)).join(", ")})` : "None"]]} />
      <p className="al-note">A day with no rows can simply be a day when nothing happened. This is not a check against tampering.</p>
    </Card>
  );
}

function Content() {
  const { userId } = useSession();
  const toast = useToast();
  const today = todayIso();
  const start = () => ({ range: { preset: "7d", ...rangeFor("7d", today) }, actorId: "", userId: "", kind: "", q: "" });
  const [f, setF] = useState(start);
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const phone = usePhone();
  const set = (k) => (v) => { setF((x) => ({ ...x, [k]: v })); setPage(1); };
  const filters = { from: f.range.from, to: f.range.to, actorId: f.actorId, userId: f.userId, kind: f.kind, q: f.q };
  const data = useData(() => auditRows(userId, filters), [userId, JSON.stringify(filters)]);
  const check = useData(() => logCheck(userId), [userId]);
  const canExport = mayExportAudit(userId);
  // opening the page is itself written down, once
  const logged = useRef(false);
  useEffect(() => { if (logged.current) return; logged.current = true; recordAuditView(userId, filters); bump(); }, []);   // eslint-disable-line react-hooks/exhaustive-deps
  if (!data.ok) return null;
  // Round B: ONE Export, the table's menu (exportWhen); its CSV is the audit log's own file (and its audit-exported row), of the rows and columns shown
  const csv = (shownRows = null, keys = null) => { const r = auditCsv(userId, filters, Date.now(), { ids: shownRows ? shownRows.map((x) => x.id) : null, hidden: keys ? ["at", "actor", "person", "label", "detail"].filter((k) => !keys.includes(k)) : [] }); if (!r.ok) { toast(r.error, "error"); return; } downloadFile({ name: r.name, mime: "text/csv;charset=utf-8", text: r.text }); bump(); toast(`Exported ${r.count} ${r.count === 1 ? "row" : "rows"}.`, "success"); };
  const active = f.range.preset !== "7d" || Boolean(f.actorId || f.userId || f.kind || f.q);
  const columns = [
    { key: "at", label: "When", sort: (r) => r.at, render: (r) => <span className="al-when">{when(r.at)}</span> },
    { key: "actor", label: "Who", sort: (r) => r.actor, render: (r) => r.actor },
    { key: "person", label: "Whom it concerns", sort: (r) => r.person, render: (r) => r.person || "—" },
    { key: "label", label: "Action", sort: (r) => r.label, render: (r) => <span className="al-action"><Area area={r.area} />{shown(r.label)}</span> },
    { key: "detail", label: "Detail", render: (r) => <span className="al-detail">{shown(r.detail) || "—"}</span> },
    { key: "open", label: "Actions", actions: true, render: (r) => <button type="button" className="ds-btn al-open" data-row={r.id} aria-label={`Open the row: ${r.label}, ${when(r.at)}`} onClick={() => setOpen(r)}>Open</button> },
  ];
  return (
    <div className="al-page">
      <PageHeader title="Audit log" subtitle="Who did what, and when. Rows can't be changed or deleted here." back={null} />
      {!data.full && <p className="al-note" id="al-limited">You see rows about people. Admin and settings changes are shown to Admins only.</p>}
      {check && <LogCheck check={check} />}
      <Card id="al-filters" title="Filters" meta={<Pill tone="info">{data.rows.length} of {data.total} rows</Pill>}>
        <FilterBar label="Audit log filters" active={active} onClearAll={() => { setF(start()); setPage(1); }}>
          <DateRange value={f.range} onChange={set("range")} today={today} />
          <FilterSelect label="Who" value={f.actorId} onChange={set("actorId")} options={data.options.actors} allLabel="Anyone" />
          <FilterSelect label="Whom it concerns" value={f.userId} onChange={set("userId")} options={data.options.people} allLabel="Anyone" />
          <KindSelect value={f.kind} onChange={set("kind")} kinds={data.options.kinds} />
          <FilterSearch label="Words" value={f.q} onChange={set("q")} placeholder="In the action or the detail" />
        </FilterBar>
      </Card>
      <Table title="Activity" columns={phone ? [columns[0], columns[3], columns[1], columns[2], columns[4], columns[5]] : columns} rows={data.rows} pageSize={10} page={page} onPageChange={setPage} tableId="al-table" exportWhen={canExport} csvExport={{ id: "al-export", run: (rows, keys) => csv(rows, keys) }} empty="No rows for these filters." rowProps={(r) => ({ "data-kind": r.kind })} />
      <Modal open={Boolean(open)} onClose={() => setOpen(null)} title={open?.label ?? ""} id="al-panel" guard={false}
        footer={<button type="button" className="ds-btn ds-btn--primary" onClick={() => setOpen(null)}>Close</button>}>
        {open && <Kv id="al-panel-kv" rows={[["When", when(open.at)], ["Who", open.actor], ["Whom it concerns", open.person || "—"], ["Area", <Area key="a" area={open.area} />], ["Kind", <code key="k" className="al-code">{open.kind}</code>], ["Row", open.id], ["Detail", <span key="d" className="al-detail al-detail--full">{shown(open.detail) || "—"}</span>]]} />}
      </Modal>
    </div>
  );
}

export default function AuditLog() {
  useSession();   // drawn again when the person changes
  return <Frame page={PAGE}><Content /></Frame>;
}