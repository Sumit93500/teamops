// Error log (POLISH-2, step E): the Admin's page at /pages/system/error-log.html (the audit log's own permission, Admins only). What went wrong in
// this browser, newest first: filter, a row's detail, copy one row or all shown, and Clear behind a typed confirmation. Data: data/error-log.js.
import { useState } from "react";
import { errorRows, clearErrors, mayOpenErrorLog, SOURCES, MAX } from "../../../assets/js/data/error-log.js";
import { getUser } from "../../../assets/js/data/store.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { localDay } from "../../../assets/js/data/approvers.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { Kv } from "../components/Form.jsx";
import { FilterBar, FilterSelect, FilterSearch } from "../components/Controls.jsx";
import Modal from "../components/Modal.jsx";
import Table from "../components/Table.jsx";
import { useToast } from "../ui/Toast.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { ERROR_LOG } from "../routes.js";
import "../design/ad1.css";

const CLEAR_WORD = "CLEAR";
const when = (iso) => `${formatDay(localDay(iso), true)}, ${new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}`;
const who = (r) => (r.userId ? getUser(r.userId)?.name ?? r.userId : "Not signed in");
const asText = (r) => [`${r.id}  ${r.at}  ${SOURCES[r.source]}`, `Page: ${r.route}`, `Person: ${r.userId ?? "not signed in"}`, `Build: ${r.build}`, r.message, r.stack].filter(Boolean).join("\n");

function Content() {
  const { userId } = useSession();
  const toast = useToast();
  const [f, setF] = useState({ q: "", source: "", route: "" });
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState(null);
  const [clearing, setClearing] = useState(false);
  const [typed, setTyped] = useState("");
  const data = useData(() => errorRows(userId, f), [userId, JSON.stringify(f)]);
  if (!data.ok) return null;
  const set = (k) => (v) => { setF((x) => ({ ...x, [k]: v })); setPage(1); };
  const active = Boolean(f.q || f.source || f.route);
  const copy = async (rows, words) => { try { await navigator.clipboard.writeText(rows.map(asText).join("\n\n")); toast(words, "success"); } catch { toast("Couldn't copy: open the error and select its text.", "error"); } };
  const shut = () => { setClearing(false); setTyped(""); };
  const clear = (e) => {
    e.preventDefault();
    if (typed.trim() !== CLEAR_WORD) return;
    const r = clearErrors(userId);
    toast(r.ok ? `${r.removed} ${r.removed === 1 ? "error" : "errors"} cleared.` : r.error, r.ok ? "success" : "error");
    shut(); setPage(1); bump();
  };
  const columns = [
    { key: "at", label: "When", sort: (r) => r.at, render: (r) => <span className="al-when">{when(r.at)}</span> },
    { key: "message", label: "What happened", sort: (r) => r.message, render: (r) => <span className="al-detail">{r.message}</span> },
    { key: "source", label: "Kind", sort: (r) => SOURCES[r.source], render: (r) => <Pill>{SOURCES[r.source]}</Pill> },
    { key: "route", label: "Page", sort: (r) => r.route, render: (r) => <span className="al-detail">{r.route}</span> },
    { key: "who", label: "Person", sort: who, render: who },
    { key: "open", label: "Actions", actions: true, render: (r) => <button type="button" className="ds-btn el-open" data-row={r.id} aria-label={`Open the error: ${r.message}, ${when(r.at)}`} onClick={() => setOpen(r)}>Open</button> },
  ];
  return (
    <div className="al-page">
      <PageHeader title="Error log" subtitle={`What went wrong in this browser. The newest ${MAX} are kept; nothing is sent anywhere.`} back={null}
        actions={data.total > 0 ? <>
          <button type="button" className="ds-btn" id="el-copy" disabled={!data.rows.length} onClick={() => copy(data.rows, `${data.rows.length} ${data.rows.length === 1 ? "error" : "errors"} copied.`)}>Copy all shown</button>
          <button type="button" className="ds-btn ds-btn--danger" id="el-clear" onClick={() => setClearing(true)}>Clear log</button>
        </> : null} />
      {data.total > 0 && (
        <Card id="el-filters" title="Filters" meta={<Pill tone="info">{data.rows.length} of {data.total} errors</Pill>}>
          <FilterBar label="Error log filters" active={active} onClearAll={() => { setF({ q: "", source: "", route: "" }); setPage(1); }}>
            <FilterSelect label="Kind" value={f.source} onChange={set("source")} options={Object.entries(SOURCES).map(([value, label]) => ({ value, label }))} allLabel="All kinds" />
            <FilterSelect label="Page" value={f.route} onChange={set("route")} options={data.routes.map((r) => ({ value: r, label: r }))} allLabel="All pages" />
            <FilterSearch label="Words" value={f.q} onChange={set("q")} placeholder="In the message, the page or the id" />
          </FilterBar>
        </Card>
      )}
      <Table title="Errors" columns={columns} rows={data.rows} pageSize={10} page={page} onPageChange={setPage} tableId="el-table" rowProps={(r) => ({ "data-error": r.id })} empty={data.total ? "No error matches these filters." : "No errors recorded. When a page fails to open or a script stops, it is listed here."} />
      <Modal open={Boolean(open)} onClose={() => setOpen(null)} title={open?.message ?? ""} id="el-panel" guard={false}
        footer={<><button type="button" className="ds-btn" id="el-copy-one" onClick={() => copy([open], "Error copied.")}>Copy</button><button type="button" className="ds-btn ds-btn--primary" onClick={() => setOpen(null)}>Close</button></>}>
        {open && <>
          <Kv id="el-panel-kv" rows={[["When", when(open.at)], ["Kind", SOURCES[open.source]], ["Page", open.route], ["Person", open.userId ? `${who(open)} (${open.userId})` : "Not signed in"], ["Build", open.build || "—"], ["Row", open.id]]} />
          {open.stack ? <pre className="el-stack" tabIndex={0} aria-label="Where it happened">{open.stack}</pre> : null}
        </>}
      </Modal>
      <Modal open={clearing} onClose={shut} title="Clear the error log?" id="el-clear-dialog" guard={false}
        footer={<><button type="button" className="ds-btn" onClick={shut}>Keep it</button><button type="submit" form="el-clear-form" className="ds-btn ds-btn--danger" id="el-clear-go" disabled={typed.trim() !== CLEAR_WORD}>Clear log</button></>}>
        <form id="el-clear-form" className="stack" onSubmit={clear}>
          <p className="ds-hint">All {data.total} errors recorded in this browser are removed. This can't be undone; copy them first if someone still needs them.</p>
          <div className="ds-field">
            <label className="ds-field__label" htmlFor="el-clear-word">Type {CLEAR_WORD} to confirm</label>
            <input className="input" id="el-clear-word" autoComplete="off" spellCheck={false} value={typed} onChange={(e) => setTyped(e.target.value)} />
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function ErrorLog() {
  const { userId } = useSession();
  return <OwnPage page={ERROR_LOG} title="Error log" allowed={mayOpenErrorLog(userId)}><Content /></OwnPage>;
}
