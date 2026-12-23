// Attendance sources (AD2): the Admin's page at /pages/attendance/attendance-sources.html (settings:edit; shell/ad2Access.js). Where attendance can come
// from: web check-in (the app itself), devices that will connect when the server is running, and CSV files, which are loaded here: checked first
// (a dry run that writes nothing), then added. A device's key is shown once. Data: data/attendance-sources.js, which checks everything again.
import { useState } from "react";
import { sourcesFor, addSource, changeSource, newKey, removeSource, previewImport, applyImport, mayManageSources, SOURCE_KINDS, KEYED_KINDS, MAPPINGS, IMPORT_TEMPLATE, WEB } from "../../../assets/js/data/attendance-sources.js";
import { getOffices, getOffice } from "../../../assets/js/data/offices-store.js";
import { localDay } from "../../../assets/js/data/approvers.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import Modal from "../components/Modal.jsx";
import Table from "../components/Table.jsx";
import { PageHeader, Pill } from "../components/Layout.jsx";
import { Field, Input, Select, Switch } from "../components/Form.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useToast } from "../ui/Toast.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { downloadFile } from "../ui/impex.jsx";
import { ATTENDANCE_SOURCES } from "../routes.js";
import "../design/ad2.css";

const KIND_WORDS = { web: "This app", ...SOURCE_KINDS };
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

// add (row null) or change
function SourceDialog({ row, userId, onClose, saved }) {
  const [f, setF] = useState(() => ({ name: row?.name ?? "", kind: row?.kind ?? "", officeId: row?.officeId ?? "", mappingBy: row?.mapping.by ?? "employee-id", mappingNote: row?.mapping.note ?? "" }));
  const [error, setError] = useState(null), [busy, setBusy] = useState(false);
  const offices = useData(() => getOffices().map((o) => [o.id, o.name]), []);
  const set = (k) => (e) => { const v = e.target.value; setF((s) => ({ ...s, [k]: v })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const r = row ? changeSource(userId, row.id, { ...f, officeId: f.officeId || null }) : await addSource(userId, { ...f, officeId: f.officeId || null });
    setBusy(false);
    if (!r.ok) { setError(r); document.getElementById(`as-${r.field}`)?.focus(); return; }
    saved(r, row);
  };
  return (
    <Modal open onClose={onClose} id="as-modal" title={row ? `Change ${row.name}` : "Add a source"}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="as-form" className="ds-btn ds-btn--primary" disabled={busy}>{row ? "Save" : "Add source"}</button></>}>
      <form id="as-form" className="a2-form" noValidate onSubmit={submit}>
        <Field id="as-name" label="Name" required error={err("name")}><Input id="as-name" value={f.name} maxLength={70} error={err("name")} onChange={set("name")} placeholder="Front gate" /></Field>
        {row ? <p className="a2-help">{KIND_WORDS[row.kind]}</p> : <Field id="as-kind" label="Kind" required error={err("kind")}><Select id="as-kind" placeholder="Choose a kind" options={Object.entries(SOURCE_KINDS)} value={f.kind} error={err("kind")} onChange={set("kind")} /></Field>}
        <Field id="as-officeId" label="Office" error={err("officeId")}><Select id="as-officeId" placeholder="Every office" options={offices} value={f.officeId} error={err("officeId")} onChange={set("officeId")} /></Field>
        <Field id="as-mappingBy" label="People are matched by" error={err("mappingBy")}><Select id="as-mappingBy" options={Object.entries(MAPPINGS)} value={f.mappingBy} error={err("mappingBy")} onChange={set("mappingBy")} /></Field>
        <Field id="as-mappingNote" label="Note" error={err("mappingNote")} hint="For example, where the code is printed."><Input id="as-mappingNote" value={f.mappingNote} maxLength={220} error={err("mappingNote")} hint="x" onChange={set("mappingNote")} /></Field>
        {!row && KEYED_KINDS.includes(f.kind) && <p className="a2-help">You get a key for the device next. It is shown once.</p>}
      </form>
    </Modal>
  );
}

function KeyDialog({ made, onClose }) {
  const toast = useToast();
  const copy = async () => { try { await navigator.clipboard.writeText(made.key); toast("Key copied.", "success"); } catch { document.getElementById("as-key")?.select(); toast("Select the key and copy it.", "info"); } };
  return (
    <Modal open onClose={onClose} id="as-key-modal" guard={false} title={`Key for ${made.name}`} desc="Copy it now: it can't be shown again. If it is lost, make a new one."
      footer={<><button type="button" className="ds-btn" id="as-key-copy" onClick={copy}>Copy key</button><button type="button" className="ds-btn ds-btn--primary" onClick={onClose}>I've copied it</button></>}>
      <Field id="as-key" label="Device key"><Input id="as-key" className="a2-key" readOnly value={made.key} onFocus={(e) => e.target.select()} /></Field>
      <p className="a2-help">Only a scrambled copy is stored. Devices connect when the server is running.</p>
    </Modal>
  );
}

function ImportDialog({ source, userId, onClose, done }) {
  const [file, setFile] = useState(null), [check, setCheck] = useState(null), [error, setError] = useState(null), [busy, setBusy] = useState(false);
  const choose = async (e) => {
    const f = e.target.files?.[0];
    setCheck(null); setError(null); setFile(null);
    if (!f) return;
    setBusy(true);
    const it = { name: f.name, bytes: new Uint8Array(await f.arrayBuffer()) }, r = await previewImport(userId, source.id, it);
    setBusy(false);
    if (!r.ok) { setError(r.error); return; }
    setFile(it); setCheck(r);
  };
  const add = async () => {
    if (busy) return;
    setBusy(true);
    const r = await applyImport(userId, source.id, file, check.token);
    setBusy(false);
    if (!r.ok) { document.getElementById("as-file")?.focus(); setError(r.error); setCheck(null); return; }
    done(r);
  };
  return (
    <Modal open onClose={onClose} id="as-import" size="lg" guard={false} title={`Import into ${source.name}`} desc="The file is checked first. Nothing is added until you say so."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="button" className="ds-btn ds-btn--primary" id="as-import-add" disabled={!check?.days.length} onClick={add}>{check?.days.length ? `Add ${plural(check.days.length, "day")}` : "Add"}</button></>}>
      <div className="a2-form">
        <Field id="as-file" label="CSV file" hint={`Columns: Employee (${MAPPINGS[source.mapping.by]}), Date, Time, In/Out. One In and one Out for a person's day.`}>
          <div className="ds-control"><input id="as-file" type="file" accept=".csv,text/csv" aria-describedby="as-file-hint" onChange={choose} /></div>
        </Field>
        <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm a2-start" id="as-template" onClick={() => downloadFile({ name: "attendance-example.csv", mime: "text/csv;charset=utf-8", text: IMPORT_TEMPLATE })}>Download an example</button>
        {error && <p className="ds-note ds-note--danger" role="alert" id="as-import-error">{error}</p>}
        {check && (
          <div id="as-check" role="status">
            <p className="a2-check"><Pill tone="success">{`${plural(check.days.length, "day")} ready`}</Pill>{check.problems.length > 0 && <Pill tone="warning">{`${plural(check.problems.length, "row")} left out`}</Pill>}<span className="a2-help">Nothing has been added yet.</span></p>
            {check.days.length > 0 && (
              <div className="a2-scroll" tabIndex={0} role="region" aria-label="Days to add"><table className="a2-table" id="as-days" data-export-exempt="the rows of a file being imported, shown only to check it" data-filter-exempt="the rows of a file being imported, shown only to check it"><thead><tr><th scope="col">Person</th><th scope="col">Day</th><th scope="col">In</th><th scope="col">Out</th></tr></thead>
                <tbody>{check.days.slice(0, 50).map((d) => <tr key={`${d.userId}-${d.date}`}><td>{d.name}</td><td>{d.day}</td><td>{d.in}</td><td>{d.out ?? "None"}</td></tr>)}</tbody></table></div>
            )}
            {check.days.length > 50 && <p className="a2-help">{`And ${check.days.length - 50} more.`}</p>}
            {check.problems.length > 0 && <><h3 className="a2-h">Left out</h3><ul className="a2-problems" id="as-problems">{check.problems.slice(0, 50).map((p) => <li key={p.row}><strong>{`Row ${p.row}`}</strong>{`: ${p.text}`}</li>)}</ul></>}
          </div>
        )}
      </div>
    </Modal>
  );
}

function Content() {
  const { userId } = useSession();
  const toast = useToast(), confirm = useConfirm();
  const rows = useData(() => sourcesFor(userId) ?? [], [userId]);
  const [dialog, setDialog] = useState(null);   // { what: "add" | "change" | "key" | "import", row?, made? }
  const close = () => setDialog(null);
  const saved = (r, row) => { bump(); if (r.key) setDialog({ what: "key", made: { name: r.record.name, key: r.key } }); else { close(); toast(row ? (r.changed ? "Source saved." : "Nothing changed.") : "Source added.", "success"); } };
  const turn = (s, on) => { const r = changeSource(userId, s.id, { enabled: on }); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(on ? `${s.name} is on.` : `${s.name} is off. It takes nothing until you turn it on.`, "success"); };
  const rotate = async (s) => {
    if (!(await confirm({ message: `Make a new key for ${s.name}?\nThe key it uses now stops working at once.`, confirmLabel: "Make a new key", danger: true }))) return;
    const r = await newKey(userId, s.id);
    if (!r.ok) { toast(r.error, "danger"); return; }
    bump(); setDialog({ what: "key", made: { name: s.name, key: r.key } });
  };
  const remove = async (s) => {
    if (!(await confirm({ message: `Remove ${s.name}?\nAttendance it already brought in stays.`, confirmLabel: "Remove", danger: true }))) return;
    const r = removeSource(userId, s.id);
    if (!r.ok) { toast(r.error, "danger"); return; }
    bump(); toast(`${s.name} removed.`, "success");
  };
  const columns = [
    { key: "name", label: "Source", csv: (s) => `${s.name} ${KIND_WORDS[s.kind]}`, render: (s) => <span className="a2-name"><strong>{s.name}</strong><span>{KIND_WORDS[s.kind]}</span></span> },
    { key: "on", label: "Takes attendance", render: (s) => (s.builtIn ? <Pill tone="success">Always on</Pill> : <Switch id={`as-on-${s.id}`} label={<><span className="a2-sr">{`${s.name}: `}</span>{s.enabled ? "On" : "Off"}</>} checked={s.enabled} onChange={(v) => turn(s, v)} />) },
    { key: "office", label: "Office", render: (s) => (s.officeId ? getOffice(s.officeId)?.name ?? s.officeId : <span className="a2-days">Every office</span>) },
    { key: "by", label: "Matched by", render: (s) => (s.mapping ? <span className="a2-name"><span className="a2-strong">{MAPPINGS[s.mapping.by]}</span>{s.mapping.note && <span>{s.mapping.note}</span>}</span> : "Sign-in") },
    { key: "last", label: "Last sync", render: (s) => (s.builtIn ? "Live" : s.imports.length ? <span className="a2-name"><span className="a2-strong">Never</span><span>{`Last file ${formatDay(localDay(s.imports.at(-1).at), true)}, ${plural(s.imports.at(-1).days, "day")}`}</span></span> : s.lastError ? <span className="a2-bad">{s.lastError}</span> : "Never") },
    { key: "today", label: "Today", render: (s) => <span className="a2-days">{`${s.today.in} in, ${s.today.out} out`}</span> },
    { key: "act", label: "Actions", actions: true, render: (s) => (s.builtIn ? <span className="a2-help">Part of the app</span> : (
      <span className="a2-actions">
        {s.kind === "file" && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" data-import={s.id} disabled={!s.enabled} aria-label={`Import a file into ${s.name}`} onClick={() => setDialog({ what: "import", row: s })}>Import</button>}
        <button type="button" className="ds-btn ds-btn--sm" data-change={s.id} aria-label={`Change ${s.name}`} onClick={() => setDialog({ what: "change", row: s })}>Change</button>
        {s.hasKey && <button type="button" className="ds-btn ds-btn--sm" data-newkey={s.id} aria-label={`New key for ${s.name}`} onClick={() => rotate(s)}>New key</button>}
        <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-remove={s.id} aria-label={`Remove ${s.name}`} onClick={() => remove(s)}>Remove</button>
      </span>)) },
  ];
  return (
    <div className="a2-page">
      <PageHeader title="Attendance sources" subtitle="Where attendance comes from" back={null} actions={<button type="button" className="ds-btn ds-btn--primary" id="as-add" onClick={() => setDialog({ what: "add" })}>Add a source</button>} />
      <p className="ds-note" id="as-note">Devices connect when the server is running. Until then people check in on this app, and a file can be imported here.</p>
      <Table title={plural(rows.length, "source")} columns={columns} rows={rows} pageSize={10} tableId="as-table" rowProps={(s) => ({ "data-source": s.id, "data-off": s.enabled ? undefined : "1" })} />
      {dialog?.what === "add" && <SourceDialog row={null} userId={userId} onClose={close} saved={saved} />}
      {dialog?.what === "change" && <SourceDialog row={dialog.row} userId={userId} onClose={close} saved={saved} />}
      {dialog?.what === "key" && <KeyDialog made={dialog.made} onClose={close} />}
      {dialog?.what === "import" && <ImportDialog source={dialog.row} userId={userId} onClose={close} done={(r) => { close(); bump(); toast(`${plural(r.added, "day")} added.${r.skipped ? ` ${plural(r.skipped, "row")} left out.` : ""}${r.failed.length ? ` ${plural(r.failed.length, "day")} couldn't be saved.` : ""}`, r.failed.length ? "warning" : "success"); }} />}
    </div>
  );
}

export default function AttendanceSources() {
  const { userId } = useSession();
  return <OwnPage page={ATTENDANCE_SOURCES} title="Attendance sources" allowed={mayManageSources(userId)}><Content /></OwnPage>;
}