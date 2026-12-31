// Documents (OX1): the app's own page at /pages/documents/documents.html, in Main, for everyone signed in. Three tabs:
//   Company documents   the current version of each document for the person's audience: download, "I have read and understood"
//   My documents        the person's own files (only they add or remove); whoever holds users:view may open somebody's, and each opening is audited
//   Manage              documents:manage (HR; the Admin): add, change, new version, archive, who has not acknowledged, nudge
// Files are kept in the browser as data URLs of at most 1 MB until the backend stores real ones. Data: data/company-documents.js, my-documents.js.
// RT4a: the company's policies live in the Policy Library (help/policies.html): the Company documents tab opens with ONE line, "Policy
// acknowledgements", that opens its pending view (or its acknowledged view when nothing waits), instead of keeping a second list here.
import { useState } from "react";
import { ListCats } from "../ui/requestCats.jsx";   // FIN 6: the category tabs
import { Link, useSearchParams } from "react-router-dom";
import { policiesFor } from "../../../assets/js/data/policies.js";   // RT4a
import { openable } from "../shell/appNav.js";   // RT4a
import { companyDocumentsFor, allCompanyDocuments, companyFile, saveCompanyDocument, addDocumentVersion, setDocumentArchived, acknowledgeDocument, acknowledgementsOf, nudgeReaders, mayManageDocuments, DOC_CATEGORIES } from "../../../assets/js/data/company-documents.js";
import { myDocuments, myDocumentFile, peopleWithDocuments, addMyDocument, removeMyDocument, MY_DOC_TYPES, EXPIRING_DAYS } from "../../../assets/js/data/my-documents.js";
import { audienceChoices, audienceWords } from "../../../assets/js/data/audience.js";
import { dayNumber } from "../../../assets/js/data/holidays.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { formatSize } from "../../../assets/js/data/file-rules.js";
import { formatDay, localDateOf, nameOf } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { Tabs, EmptyState } from "../components/Basics.jsx";
import { Field, Input, Select, Switch } from "../components/Form.jsx";
import { FilterBar, FilterSearch, FilterSelect } from "../components/Controls.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { downloadFile } from "../ui/impex.jsx";
import { FilePicker, pickerHint } from "../ui/files.jsx";
import { Icon } from "../components/icons.jsx";
import { DOCUMENTS, POLICIES, pageUrl } from "../routes.js";
import "../design/ox1.css";
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)

const CAT_DOM = { Policy: "approvals", Handbook: "tasks", Form: "attendance", Guide: "it", Other: "neutral" };
const PAPER = "M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h6";
const bytesOf = (data) => Uint8Array.from(atob(String(data).split(",")[1] ?? ""), (c) => c.charCodeAt(0));
function useDownload() {
  const toast = useToast();
  return (r) => { if (!r.ok) { toast(r.error, "danger"); return; } downloadFile({ name: r.file.name, mime: r.file.mime, bytes: bytesOf(r.file.data) }); };
}
const fileText = (f) => `${f.name}, ${formatSize(f.size)}`;

// RT4a: the Policy Library's acknowledgements, one line: how many wait for the person, and the link to that view
const POLICY_LINE_ICON = "M6 2h9l5 5v15H6zM14 2v6h6M9 14l2 2 4-4";
function PolicyAcks() {
  const { userId } = useSession();
  const s = useData(() => { if (!openable(POLICIES)) return null; const l = policiesFor(userId); return { total: l.length, done: l.filter((p) => p.ackStatus === "acknowledged").length }; }, [userId]);
  if (!s || !s.total) return null;
  const waiting = s.total - s.done;
  return (
    <Link className="rt4a-docpol m-ring" id="docs-policy-acks" data-dom="growth" to={`${pageUrl(POLICIES)}?view=${waiting ? "pending" : "acknowledged"}`}>
      <span className="rt4a-docpol__icon" aria-hidden="true"><Icon d={POLICY_LINE_ICON} /></span>
      <span className="rt4a-docpol__text"><strong>Policy acknowledgements</strong>
        <small id="docs-policy-acks-words">{waiting ? `${waiting} of ${s.total} ${s.total === 1 ? "policy waits" : "policies wait"} for you to read and agree, in the Policy Library` : `All ${s.total} acknowledged, in the Policy Library`}</small></span>
      <span className="rt4a-docpol__go" aria-hidden="true">›</span>
    </Link>
  );
}

// ---------- company documents ----------
function CompanyTab() {
  const { userId } = useSession();
  const toast = useToast();
  const download = useDownload();
  const [q, setQ] = useState(""), [cat, setCat] = useState("");
  const list = useData(() => companyDocumentsFor(userId), [userId]);
  const shown = list.filter((d) => (!cat || d.category === cat) && d.title.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => (a.ackRequired && !a.acknowledgedAt ? 0 : 1) - (b.ackRequired && !b.acknowledgedAt ? 0 : 1));
  const ack = (d) => { const r = acknowledgeDocument(userId, d.id, d.current.n); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(`Recorded: you have read "${d.title}".`, "success"); };
  if (!list.length) return <div className="ds-stack"><PolicyAcks /><EmptyState title="No company documents yet." text="Policies, the handbook and forms show here once HR adds them." /></div>;
  return (
    <div className="ds-stack">
      <PolicyAcks />
      <FilterBar label="Document filters" active={Boolean(q || cat)} onClearAll={() => { setQ(""); setCat(""); }}>
        <FilterSearch label="Search" value={q} onChange={setQ} placeholder="Document title" />
        <FilterSelect label="Category" value={cat} onChange={setCat} options={DOC_CATEGORIES} allLabel="All categories" />
      </FilterBar>
      <ListCats id="documents" rows={list.filter((d) => d.title.toLowerCase().includes(q.trim().toLowerCase()))} catOf={(d) => d.category} value={cat} onChange={setCat} />{/* FIN 6: one state with the Category filter */}
      {!shown.length ? <EmptyLine className="ds-hint">No document matches.</EmptyLine> : (
        <ul className="ox-docs" id="company-docs">
          {shown.map((d) => {
            const due = d.ackRequired && !d.acknowledgedAt;
            return (
              <li className="ox-doc" key={d.id} data-doc={d.id} data-dom={CAT_DOM[d.category]} data-due={due ? "" : undefined}>
                <span className="ox-doc__icon" aria-hidden="true"><Icon d={PAPER} /></span>
                <div className="ox-doc__text"><h3 className="ox-doc__title">{d.title}</h3>
                  <p className="ox-doc__meta">{`${d.category}, version ${d.current.n}, from ${formatDay(d.current.effective, true)}. ${fileText(d.current.file)}`}</p>
                  {d.current.note && <p className="ox-doc__note">{d.current.note}</p>}
                  {d.acknowledgedAt && d.ackRequired && <p className="ox-doc__done"><Pill tone="success">{`Acknowledged ${formatDay(localDateOf(d.acknowledgedAt), true)}`}</Pill></p>}</div>
                <span className="ox-doc__actions">
                  <button type="button" className="ds-btn ds-btn--sm" aria-label={`Download ${d.title}`} onClick={() => download(companyFile(userId, d.id))}>Download</button>
                  {due && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" data-ack={d.id} aria-label={`I have read and understood ${d.title}`} onClick={() => ack(d)}>I have read and understood</button>}
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

// ---------- my documents ----------
function MyForm({ onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const [f, setF] = useState({ type: "", title: "", expiresOn: "" }), [file, setFile] = useState(null), [error, setError] = useState(null);
  const err = (k) => (error?.field === k ? error.error : null);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setError(null); };
  const save = (e) => {
    e.preventDefault();
    const r = addMyDocument(userId, f, file);
    if (!r.ok) { setError(r); document.getElementById(`mydoc-${r.field}`)?.focus(); return; }
    bump(); toast("Added. Only you, HR and the Admin can open it.", "success"); onDone();
  };
  return (
    <form id="mydoc-form" className="ds-stack" noValidate onSubmit={save}>
      <div className="ds-form-grid">
        <Field id="mydoc-type" label="What it is" required error={err("type")}><Select id="mydoc-type" placeholder="Choose" value={f.type} error={err("type")} options={MY_DOC_TYPES.map((x) => [x, x])} onChange={set("type")} /></Field>
        <Field id="mydoc-title" label="Name" hint="Optional, like Degree certificate." error={err("title")}><Input id="mydoc-title" maxLength={80} value={f.title} hint="Optional" error={err("title")} onChange={set("title")} /></Field>
        <Field id="mydoc-expiresOn" label="Expires" hint="Optional. You and HR are reminded 30 days before." error={err("expiresOn")}><Input id="mydoc-expiresOn" type="date" value={f.expiresOn} hint="Optional" error={err("expiresOn")} onChange={set("expiresOn")} /></Field>
      </div>
      <FilePicker id="mydoc-file" kind="my-document" label="File" required hint={pickerHint("my-document")} value={file} onChange={(v) => { setFile(v); setError(null); }} error={err("file")} />
    </form>
  );
}
function MyTab({ personId, setPerson }) {
  const { userId } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const download = useDownload();
  const [adding, setAdding] = useState(false);
  const owner = personId || userId, own = owner === userId;
  const d = useData(() => ({ list: myDocuments(userId, owner), people: peopleWithDocuments(userId) }), [userId, owner]);
  const today = todayLocal();
  const expiry = (x) => { if (!x.expiresOn) return null; const n = dayNumber(x.expiresOn) - dayNumber(today); return <Pill tone={n < 0 ? "danger" : n <= EXPIRING_DAYS ? "warning" : ""}>{`${n < 0 ? "Expired" : "Expires"} ${formatDay(x.expiresOn, true)}`}</Pill>; };
  const drop = async (x) => {
    if (!(await confirm({ message: `Remove this document?\n${x.title || x.type}: ${x.file.name}`, confirmLabel: "Remove", cancelLabel: "Keep it", danger: true }))) return;
    const r = removeMyDocument(userId, x.id); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast("Removed.", "success");
  };
  const close = () => setAdding(false);
  return (
    <div className="ds-stack">
      {d.people && (
        <FilterBar label="Whose documents" active={!own} onClearAll={() => setPerson("")}>
          <FilterSelect label="Person" value={own ? "" : owner} onChange={setPerson} options={d.people.filter((p) => p.id !== userId).map((p) => ({ value: p.id, label: `${p.name} (${p.count})` }))} allLabel="My own" />
        </FilterBar>
      )}
      <Card id="my-docs" title={own ? "My documents" : `${nameOf(owner)}'s documents`} meta={own ? "Only you, HR and the Admin can open these" : "Each time you open one is recorded"}
        actions={own ? <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="mydoc-add" onClick={() => setAdding(true)}>Add a document</button> : null}>
        {d.list === null ? <EmptyState title="These documents aren't yours to see." /> : !d.list.length ? <p className="ds-hint">{own ? "Nothing here yet. Add your ID proof, certificates or offer letter." : "Nothing here."}</p> : (
          <ul className="ox-list">
            {d.list.map((x) => (
              <li className="ox-row" key={x.id} data-mydoc={x.id}>
                <div className="ox-row__text"><strong>{x.title || x.type}</strong><small>{`${x.title ? `${x.type}. ` : ""}${fileText(x.file)}, added ${formatDay(localDateOf(x.addedAt), true)}`}</small></div>
                {expiry(x)}
                <span className="ox-row__actions">
                  <button type="button" className="ds-btn ds-btn--sm" aria-label={`Download ${x.title || x.type}`} onClick={() => { download(myDocumentFile(userId, owner, x.id)); if (!own) bump(); }}>Download</button>
                  {own && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" aria-label={`Remove ${x.title || x.type}`} onClick={() => drop(x)}>Remove</button>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      {adding && <Modal open onClose={close} id="mydoc-modal" title="Add a document" footer={<><button type="button" className="ds-btn" onClick={close}>Cancel</button><button type="submit" form="mydoc-form" className="ds-btn ds-btn--primary" id="mydoc-save">Add</button></>}><MyForm onDone={close} /></Modal>}
    </div>
  );
}

// ---------- manage ----------
// mode "new" (everything) | "edit" (what it is and who it is for) | "version" (a new file)
function ManageForm({ mode, doc, onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const [f, setF] = useState(() => ({ title: doc?.title ?? "", category: doc?.category ?? "Policy", audience: doc?.audience ?? "everyone", ackRequired: doc?.ackRequired ?? false, effective: todayLocal(), note: "" }));
  const [file, setFile] = useState(null), [error, setError] = useState(null);
  const err = (k) => (error?.field === k ? error.error : null);
  const put = (k, v) => { setF({ ...f, [k]: v }); setError(null); };
  const save = (e) => {
    e.preventDefault();
    const r = mode === "version" ? addDocumentVersion(userId, doc.id, f, file) : saveCompanyDocument(userId, { ...f, ...(mode === "edit" ? { id: doc.id } : {}) }, file);
    if (!r.ok) { setError(r); document.getElementById(`cdoc-${r.field}`)?.focus(); return; }
    bump();
    toast(mode === "version" ? `Version ${r.record.versions.length} added.${doc.ackRequired ? " People are asked to read it again from its date." : ""}` : mode === "edit" ? "Saved." : "Document added.", "success");
    onDone();
  };
  return (
    <form id="cdoc-form" className="ds-stack" noValidate onSubmit={save}>
      <div className="ds-form-grid">
        {mode !== "version" && <>
          <Field id="cdoc-title" label="Title" required full error={err("title")}><Input id="cdoc-title" maxLength={120} value={f.title} error={err("title")} onChange={(e) => put("title", e.target.value)} /></Field>
          <Field id="cdoc-category" label="Category" error={err("category")}><Select id="cdoc-category" value={f.category} options={DOC_CATEGORIES.map((x) => [x, x])} onChange={(e) => put("category", e.target.value)} /></Field>
          <Field id="cdoc-audience" label="Who it is for" error={err("audience")}><Select id="cdoc-audience" value={f.audience} options={audienceChoices()} onChange={(e) => put("audience", e.target.value)} /></Field>
        </>}
        {mode !== "edit" && <>
          <Field id="cdoc-effective" label="Takes effect" required error={err("effective")}><Input id="cdoc-effective" type="date" value={f.effective} error={err("effective")} onChange={(e) => put("effective", e.target.value)} /></Field>
          <Field id="cdoc-note" label="What changed" hint="Optional, shown under the title." error={err("note")}><Input id="cdoc-note" maxLength={200} value={f.note} hint="Optional" error={err("note")} onChange={(e) => put("note", e.target.value)} /></Field>
        </>}
      </div>
      {mode !== "version" && <Switch id="cdoc-ack" label={'Ask each person to confirm "I have read and understood"'} checked={f.ackRequired} onChange={(v) => put("ackRequired", v)} />}
      {mode !== "edit" && <FilePicker id="cdoc-file" kind="company-document" label="File" required hint={pickerHint("company-document")} value={file} onChange={(v) => { setFile(v); setError(null); }} error={err("file")} />}
      {error && !error.field && <p className="form-error" role="alert">{error.error}</p>}
    </form>
  );
}
function Readers({ doc, onClose }) {
  const { userId } = useSession();
  const toast = useToast();
  const s = useData(() => acknowledgementsOf(userId, doc.id), [userId, doc.id]);
  const [tab, setTab] = useState(0);
  if (!s) return null;
  const waiting = s.people.filter((p) => !p.at), read = s.people.filter((p) => p.at), rows = tab === 0 ? waiting : read;
  const nudge = () => { const r = nudgeReaders(userId, doc.id); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(r.sent ? `${r.sent} ${r.sent === 1 ? "person has" : "people have"} a new item in their bell.` : "Everyone waiting already has a reminder in their bell.", "success"); };
  return (
    <Modal open onClose={onClose} id="readers-modal" title={doc.title} desc={`Version ${s.version}: ${s.done} of ${s.total} have acknowledged it`}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Close</button><button type="button" className="ds-btn ds-btn--primary" id="doc-nudge" disabled={!waiting.length} onClick={nudge}>Remind in their bell</button></>}>
      <Tabs pill active={tab} onChange={setTab} tabs={[{ label: "Not yet", count: String(waiting.length) }, { label: "Acknowledged", count: String(read.length) }]} />
      <ul className="ox-people" id="readers-list">{rows.map((p) => <li key={p.id}><span>{p.name}</span>{p.at && <small>{formatDay(localDateOf(p.at), true)}</small>}</li>)}{!rows.length && <li><span className="ds-hint">{tab === 0 ? "Everyone has." : "Nobody yet."}</span></li>}</ul>
    </Modal>
  );
}
function ManageTab() {
  const { userId } = useSession();
  const toast = useToast();
  const download = useDownload();
  const [open, setOpen] = useState(null);   // { mode: "new" | "edit" | "version" | "readers", doc }
  const d = useData(() => (allCompanyDocuments(userId) ?? []).map((x) => ({ ...x, acks: x.ackRequired && x.current ? acknowledgementsOf(userId, x.id) : null })), [userId]);
  const archive = (x) => { const r = setDocumentArchived(userId, x.id, !x.archived); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(x.archived ? "Back in use." : "Archived: nobody sees it now.", "success"); };
  const close = () => setOpen(null);
  const TITLE = { new: "Add a document", edit: "Edit the document", version: `New version: ${open?.doc?.title ?? ""}` };
  return (
    <Card id="manage-docs" title="All company documents" meta={String(d.length)} actions={<button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="cdoc-add" onClick={() => setOpen({ mode: "new" })}>Add a document</button>}>
      {!d.length ? <EmptyLine className="ds-hint">None yet. Add a policy, the handbook or a form.</EmptyLine> : (
        <ul className="ox-list">
          {d.map((x) => (
            <li className="ox-row ox-row--doc" key={x.id} data-manage={x.id}>
              <div className="ox-row__text"><strong>{x.title}</strong>
                <small>{`${x.category}, for ${audienceWords(x.audience).toLowerCase() === "everyone" ? "everyone" : audienceWords(x.audience)}, ${x.current ? `version ${x.current}` : `starts ${formatDay(x.versions.at(-1).effective, true)}`}`}</small>
                <details className="ox-versions"><summary>{`${x.versions.length} ${x.versions.length === 1 ? "version" : "versions"}`}</summary>
                  <ul>{x.versions.map((v) => <li key={v.n}><span>{`Version ${v.n}, from ${formatDay(v.effective, true)}${v.note ? `: ${v.note}` : ""}`}</span><button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" aria-label={`Download version ${v.n} of ${x.title}`} onClick={() => download(companyFile(userId, x.id, v.n))}>Download</button></li>)}</ul>
                </details></div>
              {x.archived ? <Pill>Archived</Pill> : x.acks && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-readers={x.id} aria-label={`Who has read ${x.title}`} onClick={() => setOpen({ mode: "readers", doc: x })}>{`${x.acks.done} of ${x.acks.total} read`}</button>}
              <span className="ox-row__actions">
                {!x.archived && <button type="button" className="ds-btn ds-btn--sm" data-version={x.id} aria-label={`New version of ${x.title}`} onClick={() => setOpen({ mode: "version", doc: x })}>New version</button>}
                {!x.archived && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" aria-label={`Edit ${x.title}`} onClick={() => setOpen({ mode: "edit", doc: x })}>Edit</button>}
                <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" aria-label={`${x.archived ? "Use again" : "Archive"} ${x.title}`} onClick={() => archive(x)}>{x.archived ? "Use again" : "Archive"}</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {open && open.mode !== "readers" && <Modal open onClose={close} id="cdoc-modal" size="lg" title={TITLE[open.mode]} footer={<><button type="button" className="ds-btn" onClick={close}>Cancel</button><button type="submit" form="cdoc-form" className="ds-btn ds-btn--primary" id="cdoc-save">{open.mode === "edit" ? "Save" : "Add"}</button></>}><ManageForm mode={open.mode} doc={open.doc} onDone={close} /></Modal>}
      {open?.mode === "readers" && <Readers doc={open.doc} onClose={close} />}
    </Card>
  );
}

function Content() {
  const { userId } = useSession();
  const [params, setParams] = useSearchParams();
  const manage = useData(() => mayManageDocuments(userId), [userId]);
  const keys = ["company", "mine", ...(manage ? ["manage"] : [])];
  const tab = Math.max(0, keys.indexOf(params.get("tab") ?? "company"));
  const go = (key, person = "") => setParams({ ...(key === "company" ? {} : { tab: key }), ...(person ? { person } : {}) }, { replace: true });
  return (
    <>
      <PageHeader title="Documents" subtitle="Company policies and forms, and your own papers" />
      <div className="ds-stack">
        <Tabs active={tab} onChange={(i) => go(keys[i])} tabs={[{ label: "Company documents" }, { label: "My documents" }, ...(manage ? [{ label: "Manage" }] : [])]} />
        {keys[tab] === "company" && <CompanyTab />}
        {keys[tab] === "mine" && <MyTab personId={params.get("person") ?? ""} setPerson={(p) => go("mine", p)} />}
        {keys[tab] === "manage" && <ManageTab />}
      </div>
    </>
  );
}
export default function Documents() {
  return <OwnPage page={DOCUMENTS} title="Documents"><Content /></OwnPage>;
}