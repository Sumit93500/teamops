// Master data (MD1): the Admin's and HR's page at /pages/system/master-data.html (shell/md1Access.js; docs/master-data.md). Three tabs: Lists (a card per shared
// list; open one to see its entries, how many records use each, and add, rename, switch off, import, export), Data quality (HR and Admin: what is missing on
// the active employees; read only) and Seed pack (Admin: the company's setup as one file). Data: data/master-data.js, md-quality.js, md-seedpack.js, which
// check everything again. Lists that records keep by name are fixed in the app and shown read only.
import { rupees } from "../ui/number.js";   // POLISH-2 (H6)
import { useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";   // RT3: ?list= (RD2-fix: now redirects to the list's own page)
import { getAllUsers } from "../../../assets/js/data/store.js";
import { listLabel, LIST_KEYS, listCards, entriesOf, addEntry, changeEntry, setStatus, deleteEntry, choicesFor, exportList, previewImport, applyImport, mayOpenHub, mayEditList, mayImport,
  mayOpenQuality, maySeedPack, maySeeBands, IMPORT_TEMPLATES, FIXED_NOTE, LABEL_MAX, DESC_MAX } from "../../../assets/js/data/master-data.js";
import { dataQuality } from "../../../assets/js/data/md-quality.js";
import { buildSeedPack, checkSeedPack, SEED_WARNING } from "../../../assets/js/data/md-seedpack.js";
import OwnPage from "../ui/OwnPage.jsx";
import Modal from "../components/Modal.jsx";
import Table from "../components/Table.jsx";
import { Tabs } from "../components/Basics.jsx";
import { PageHeader, Pill } from "../components/Layout.jsx";
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useToast } from "../ui/Toast.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { downloadFile } from "../ui/impex.jsx";
import { MASTER_DATA, masterListPage, pageUrl } from "../routes.js";
import { TileLink, tileTarget } from "../components/TileLink.jsx";   // QA-FIX2 (D1): each list card opens its list
import { masterListHref } from "../shell/appNav.js";
import { dayText, localDayOf } from "../../../assets/js/data/day-text.js";
import "../design/ad2.css";
import "../design/md1.css";
import "../design/ft1.css";   // FT1: the card's one-line description

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
// QA-FIX2 (D4): "30 Dec 2026, Priya Nair", or "No changes yet"
const lastText = (c) => (c.lastChange ? `Last change: ${dayText(localDayOf(c.lastChange))}${c.lastBy ? `, ${c.lastBy}` : ""}` : "No changes yet");
// QA-FIX2 (D1): a card opens its list; RD2-fix (item 4): the list's own page, system/master-data/<key>.html, where the role may open it
const cardHref = (key) => tileTarget(pageUrl(masterListHref(key)));
const usedText = (n) => `Used by ${n} ${n === 1 ? "record" : "records"}`;
const money = (n) => (n == null ? "" : rupees(n));
const linkOf = (href) => { const [path, query] = href.split("?"); return pageUrl(path) + (query ? `?${query}` : ""); };
const GROUPS = [["people", "People lists"], ["company", "Company lists"]];
// RD2-fix: the two lists that also have a page of their own (before RD2-fix the card and the sidebar opened those); the list's page links to it
const FULL_PAGES = { departments: ["users/departments.html", "Heads, the tree and who works where are on the", "Departments page"],
  designations: ["access/designations.html", "Each designation's people and description are on the", "Designations page"] };
const ADDABLE = ["departments", "grades", "cost-centres"];

function EntryDialog({ list, row, userId, onClose, saved }) {
  const adding = !row;
  const [f, setF] = useState(() => ({
    code: "", label: row?.label ?? "", description: row?.description ?? "", parentCode: row?.fields.parentCode ?? "", headId: row?.fields.headId ?? "", costCentreId: row?.fields.costCentreId ?? "",
    gradeId: row?.fields.gradeId ?? "", level: row?.fields.level ?? "", bandMin: row?.fields.bandMin ?? "", bandMax: row?.fields.bandMax ?? "",
  }));
  const [error, setError] = useState(null);
  const bands = maySeeBands(userId), people = useData(() => getAllUsers().filter((u) => u.status !== "inactive").map((u) => [u.id, u.name]), []);
  const set = (k) => (e) => { const v = e.target.value; setF((s) => ({ ...s, [k]: v })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const submit = (e) => {
    e.preventDefault();
    let input;
    if (list === "designations") input = { gradeId: f.gradeId };
    else if (list === "offices") input = { label: f.label };
    else {
      input = { label: f.label, description: f.description };
      if (list === "departments") Object.assign(input, { parentCode: f.parentCode, headId: f.headId, costCentreId: f.costCentreId });
      if (list === "grades") Object.assign(input, { level: f.level, ...(bands ? { bandMin: f.bandMin, bandMax: f.bandMax } : {}) });
    }
    const r = adding ? addEntry(userId, list, { ...input, code: f.code }) : changeEntry(userId, list, row.id, input);
    if (!r.ok) { setError(r); document.getElementById(`md-f-${r.field}`)?.focus(); return; }
    saved(r, adding);
  };
  const title = adding ? "Add an entry" : list === "designations" ? `Grade for ${row.label}` : `Change ${row.label}`;
  return (
    <Modal open onClose={onClose} id="md-modal" title={title}
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form="md-form" className="ds-btn ds-btn--primary" id="md-save">{adding ? "Add" : "Save"}</button></>}>
      <form id="md-form" className="a2-form" noValidate onSubmit={submit}>
        {adding && <Field id="md-f-code" label="Code" required error={err("code")} hint="Capital letters, digits and dashes. It is set now and never changes."><Input id="md-f-code" value={f.code} maxLength={12} error={err("code")} onChange={set("code")} /></Field>}
        {!adding && list !== "designations" && <p className="a2-help">{`Code ${row.code}: it never changes.`}</p>}
        {list !== "designations" && <Field id="md-f-label" label="Name" required error={err("label")}><Input id="md-f-label" value={f.label} maxLength={LABEL_MAX} error={err("label")} onChange={set("label")} /></Field>}
        {list !== "designations" && list !== "offices" && <Field id="md-f-description" label="Description" error={err("description")}><TextArea id="md-f-description" rows={2} maxLength={DESC_MAX} value={f.description} error={err("description")} onChange={set("description")} /></Field>}
        {list === "departments" && <>
          <Field id="md-f-parentCode" label="Parent department" error={err("parentCode")}><Select id="md-f-parentCode" placeholder="None" options={choicesFor("departments", f.parentCode).filter(([c]) => c !== row?.code)} value={f.parentCode} error={err("parentCode")} onChange={set("parentCode")} /></Field>
          <Field id="md-f-headId" label="Head of department" error={err("headId")} hint="An active person."><Select id="md-f-headId" placeholder="None" options={people} value={f.headId} error={err("headId")} onChange={set("headId")} /></Field>
          <Field id="md-f-costCentreId" label="Cost centre" error={err("costCentreId")}><Select id="md-f-costCentreId" placeholder="None" options={choicesFor("cost-centres", row?.fields.costCentreId)} value={f.costCentreId} error={err("costCentreId")} onChange={set("costCentreId")} /></Field>
        </>}
        {list === "designations" && <Field id="md-f-gradeId" label="Grade" error={err("gradeId")}><Select id="md-f-gradeId" placeholder="No grade" options={choicesFor("grades", row?.fields.gradeId)} value={f.gradeId} error={err("gradeId")} onChange={set("gradeId")} /></Field>}
        {list === "grades" && <>
          <Field id="md-f-level" label="Level" required error={err("level")}><Input id="md-f-level" type="number" min="1" max="30" value={f.level} error={err("level")} onChange={set("level")} /></Field>
          {bands ? <div className="a2-two">
            <Field id="md-f-bandMin" label="Band: lowest a month (₹)" error={err("bandMin")}><Input id="md-f-bandMin" type="number" min="0" value={f.bandMin ?? ""} error={err("bandMin")} onChange={set("bandMin")} /></Field>
            <Field id="md-f-bandMax" label="Band: highest a month (₹)" error={err("bandMax")}><Input id="md-f-bandMax" type="number" min="0" value={f.bandMax ?? ""} error={err("bandMax")} onChange={set("bandMax")} /></Field>
          </div> : <p className="a2-help">Salary bands are seen and changed by HR and Finance only.</p>}
        </>}
      </form>
    </Modal>
  );
}

function ImportDialog({ list, userId, onClose, done }) {
  const [text, setText] = useState(null), [check, setCheck] = useState(null), [error, setError] = useState(null);
  const choose = async (e) => {
    const file = e.target.files?.[0];
    setCheck(null); setError(null); setText(null);
    if (!file) return;
    const t = await file.text(), r = previewImport(userId, list, t);
    if (!r.ok) { setError(r.error); return; }
    setText(t); setCheck(r);
  };
  const apply = () => {
    const r = applyImport(userId, list, text, check.token);
    if (!r.ok) { setError(r.error); setCheck(null); document.getElementById("md-file")?.focus(); return; }
    done(r);
  };
  const ready = check ? check.counts.new + check.counts.changed : 0;
  return (
    <Modal open onClose={onClose} id="md-import" size="lg" guard={false} title="Import a list from a file" desc="The file is checked first. Nothing is written until you say so. Nothing is ever deleted and a code never changes."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="button" className="ds-btn ds-btn--primary" id="md-import-apply" disabled={!ready} onClick={apply}>{ready ? `Apply ${plural(ready, "row")}` : "Apply"}</button></>}>
      <div className="a2-form">
        <Field id="md-file" label="CSV file" hint="Columns: code, label, description (and level, bandMin, bandMax for grades; parent for departments)."><div className="ds-control"><input id="md-file" type="file" accept=".csv,text/csv" onChange={choose} /></div></Field>
        <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm a2-start" id="md-template" onClick={() => downloadFile({ name: `master-data-${list}-example.csv`, mime: "text/csv;charset=utf-8", text: IMPORT_TEMPLATES[list] })}>Download an example</button>
        {error && <p className="ds-note ds-note--danger" role="alert" id="md-import-error">{error}</p>}
        {check && (
          <div id="md-check" role="status">
            <p className="a2-check"><Pill tone="success">{`${check.counts.new} new`}</Pill><Pill tone="info">{`${check.counts.changed} changed`}</Pill><Pill>{`${check.counts.unchanged} unchanged`}</Pill>{check.counts.refused > 0 && <Pill tone="warning">{`${check.counts.refused} refused`}</Pill>}<span className="a2-help">Nothing has been written yet.</span></p>
            <div className="a2-scroll" tabIndex={0} role="region" aria-label="Rows of the file"><table className="a2-table" id="md-rows" data-export-exempt="the rows of a file being imported, shown only to check it" data-filter-exempt="the rows of a file being imported, shown only to check it"><thead><tr><th scope="col">Row</th><th scope="col">Code</th><th scope="col">Name</th><th scope="col">Result</th></tr></thead>
              <tbody>{check.rows.slice(0, 100).map((r) => <tr key={r.row} data-result={r.result}><td>{r.row}</td><td>{r.code}</td><td>{r.label}</td><td>{r.result === "refused" ? <span className="a2-bad">{`Refused: ${r.reason}`}</span> : r.result}</td></tr>)}</tbody></table></div>
          </div>
        )}
      </div>
    </Modal>
  );
}

function ListPanel({ list, card, userId, own = false }) {   // RD2-fix: own, on the list's own page (its header has the title)
  const toast = useToast(), confirm = useConfirm();
  const rows = useData(() => entriesOf(userId, list) ?? [], [userId, list]);
  const [dialog, setDialog] = useState(null);
  const close = () => setDialog(null);
  const edit = card.editable, addable = edit && ADDABLE.includes(list);
  const act = (r, ok) => { if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast(ok, "success"); };
  const turn = (e) => act(setStatus(userId, list, e.id, e.status !== "active"), e.status === "active" ? `${e.label} is switched off. It stays on old records.` : `${e.label} is on again.`);
  const remove = async (e) => { if (!(await confirm({ message: `Delete ${e.label}?\nIt has never been used. Its code is never used again.`, confirmLabel: "Delete", danger: true }))) return; act(deleteEntry(userId, list, e.id), `${e.label} deleted.`); };
  const download = () => { const r = exportList(userId, list); if (!r.ok) { toast(r.error, "danger"); return; } downloadFile({ name: r.name, mime: "text/csv;charset=utf-8", text: r.text }); bump(); toast(`${plural(r.count, "row")} exported.`, "success"); };
  const details = (e) => {
    const x = e.fields;
    if (list === "departments") return [x.parent && `Parent ${x.parent}`, x.head && `Head ${x.head}`, x.costCentre && `Cost centre ${x.costCentre}`].filter(Boolean).join(", ");
    if (list === "designations") return [`Department ${x.department}`, x.grade && `Grade ${x.grade}`].filter(Boolean).join(", ");
    if (list === "grades") return [x.level != null && `Level ${x.level}`, x.bandMin != null && `${money(x.bandMin)} to ${money(x.bandMax)} a month`].filter(Boolean).join(", ");
    if (list === "offices") return [x.type === "head" ? "Head office" : "Branch", x.state, x.region && `Region ${x.region}`].filter(Boolean).join(", ");
    return "";
  };
  const columns = [
    { key: "code", label: "Code", render: (e) => <code className="md-code">{e.code}</code> },
    { key: "label", label: "Name", csv: (e) => e.label, render: (e) => <span className="a2-name"><strong>{e.label}</strong>{(e.description || details(e)) && <span>{e.description || details(e)}</span>}{e.description && details(e) && <span>{details(e)}</span>}</span> },
    { key: "status", label: "Status", render: (e) => (e.fixed && list !== "designations" ? <Pill>Built in</Pill> : <Pill tone={e.status === "active" ? "success" : ""}>{e.status === "active" ? "Active" : "Inactive"}</Pill>) },
    { key: "used", label: "Used by", num: true, render: (e) => (e.used === 0 ? <span className="a2-help">Not used</span> : <span className="md-used">{e.usedBy.filter((u) => u.count > 0).map((u) => <Link key={u.where} to={linkOf(u.href)}>{`${u.where} ${u.count}`}</Link>)}</span>) },
    { key: "act", label: "Actions", actions: true, render: (e) => (!edit ? <span className="a2-help">{e.fixed ? "Read only" : ""}</span> : (
      <span className="a2-actions">
        {(list === "designations" || !e.fixed) && <button type="button" className="ds-btn ds-btn--sm" data-change={e.id} aria-label={`${list === "designations" ? "Set the grade of" : "Change"} ${e.label}`} onClick={() => setDialog({ row: e })}>{list === "designations" ? "Grade" : "Change"}</button>}
        {list !== "designations" && !e.fixed && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-status={e.id} aria-label={`${e.status === "active" ? "Switch off" : "Switch on"} ${e.label}`} onClick={() => turn(e)}>{e.status === "active" ? "Switch off" : "Switch on"}</button>}
        {e.canDelete && <button type="button" className="ds-btn ds-btn--ghost ds-btn--sm" data-delete={e.id} aria-label={`Delete ${e.label}`} onClick={() => remove(e)}>Delete</button>}
      </span>)) },
  ];
  return (
    <section className="md-panel" id="md-panel" aria-label={card.label}>
      <div className="md-panel__head">
        <div>{!own && <h2 className="md-panel__title">{card.label}</h2>}<p className="a2-help">{card.how}</p></div>
        <span className="a2-actions">
          {addable && <button type="button" className="ds-btn ds-btn--primary" id="md-add" onClick={() => setDialog({ row: null })}>Add an entry</button>}
          {card.importable && <button type="button" className="ds-btn" id="md-import-open" onClick={() => setDialog({ import: true })}>Import</button>}
          <button type="button" className="ds-btn" id="md-export" onClick={download}>Export CSV</button>
        </span>
      </div>
      {list === "offices" && <p className="ds-note">Offices are added on the <Link to={pageUrl("company/offices.html")}>Offices page</Link>: an office needs its place on the map.</p>}
      {own && FULL_PAGES[list] && tileTarget(pageUrl(FULL_PAGES[list][0])) && <p className="ds-note" id="md-full-page">{FULL_PAGES[list][1]} <Link to={pageUrl(FULL_PAGES[list][0])}>{FULL_PAGES[list][2]}</Link>.</p>}
      <Table title={plural(rows.length, "entry", "entries")} columns={columns} rows={rows} pageSize={10} tableId="md-table" rowProps={(e) => ({ "data-entry": e.id, "data-off": e.status === "active" ? undefined : "1" })} />
      {dialog && !dialog.import && <EntryDialog list={list} row={dialog.row} userId={userId} onClose={close} saved={(r, adding) => { bump(); close(); toast(adding ? "Entry added." : r.changed === false ? "Nothing changed." : "Saved.", "success"); }} />}
      {dialog?.import && <ImportDialog list={list} userId={userId} onClose={close} done={(r) => { close(); bump(); toast(`${r.counts.new} added, ${r.counts.changed} changed${r.counts.refused ? `, ${r.counts.refused} refused` : ""}.`, r.counts.refused ? "warning" : "success"); }} />}
    </section>
  );
}

function Lists({ userId }) {
  const cards = useData(() => listCards(userId) ?? [], [userId]);
  // RD2-fix (item 4): a card opens its list's own page; no panel under the cards
  return (
    <div className="md-lists">
      {GROUPS.map(([g, title]) => (
        <section key={g} aria-label={title}>
          <h2 className="md-group">{title}</h2>
          <div className="md-cards">
            {cards.filter((c) => c.group === g).map((c) => (
              <CardLink key={c.key} c={c} />
            ))}
          </div>
        </section>
      ))}
      <p className="a2-help">{FIXED_NOTE}</p>
    </div>
  );
}

// QA-FIX2 (D1-D5): one link per card (TileLink), badge "Built in" or "Editable", the last change with who, a "Used by N records" hint
function CardLink({ c }) {
  const href = cardHref(c.key);
  const about = c.key === "designations" ? `${c.about ? `${c.about} ` : ""}Link each designation to a grade here.` : c.about;
  return (
    <div className={`md-card${href ? " is-link" : ""}`} data-list={c.key}>
      <span className="md-card__top"><strong>{c.label}</strong><Pill tone={c.fixed ? "" : "success"}>{c.fixed ? "Built in" : "Editable"}</Pill></span>
      {about && <span className="md-card__about">{about}</span>}
      <span className="md-card__nums"><span><b>{c.count}</b> {c.count === 1 ? "entry" : "entries"}</span>
        <span className="md-card__use" data-uses={c.uses} data-hint={usedText(c.uses)} title={usedText(c.uses)}><b>{c.inUse}</b> in use</span></span>
      <span className="md-card__last">{lastText(c)}</span>
      {href && <TileLink to={href} label={c.label} />}
    </div>
  );
}

function Quality({ userId }) {
  const q = useData(() => dataQuality(userId), [userId]);
  if (!q) return null;
  return (
    <div className="md-quality" id="md-quality">
      <p className="a2-help">{`Worked out now from ${plural(q.activePeople, "active employee")}. Nothing here changes any data; fix each item on the screen it links to.`}</p>
      <ul className="md-q-list">
        {q.sections.map((s) => (
          <li key={s.id} className="md-q" data-q={s.id} data-count={s.count}>
            <div className="md-q__top"><Pill tone={s.count ? "warning" : "success"}>{s.count}</Pill><strong>{s.label}</strong></div>
            <p className="a2-help">{s.fix} <Link to={pageUrl(s.href)}>Open</Link></p>
            {s.people && s.count > 0 && <details><summary>{`Show ${plural(s.count, "person", "people")}`}</summary><ul className="md-q__people">{s.people.map((p) => <li key={p.id}>{p.name}</li>)}</ul></details>}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SeedPack({ userId }) {
  const toast = useToast();
  const [last, setLast] = useState(null), [checked, setChecked] = useState(null);
  const make = () => {
    const r = buildSeedPack(userId);
    if (!r.ok) { toast(r.error, "danger"); return; }
    downloadFile({ name: r.name, mime: "application/json", text: r.text }); bump();
    setLast({ text: r.text, counts: r.counts, name: r.name, on: r.pack?.createdOn ?? null }); setChecked(null); toast("Seed pack downloaded.", "success");
  };
  const check = (text) => setChecked(checkSeedPack(text));
  const pick = async (e) => { const f = e.target.files?.[0]; if (f) check(await f.text()); };
  return (
    <div className="md-seed" id="md-seed">
      <p className="ds-note ds-note--warning" id="md-seed-warning">{SEED_WARNING}</p>
      <p className="a2-help">One JSON file with the company's setup: the master data lists, the settings that define the company, and who may do what. It holds no employees, no records, no files, no bank details and no passwords.</p>
      <p className="a2-actions"><button type="button" className="ds-btn ds-btn--primary" id="md-seed-make" onClick={make}>Download the seed pack</button>
        {last && <button type="button" className="ds-btn" id="md-seed-check-last" onClick={() => check(last.text)}>Check the one just downloaded</button>}</p>
      <Field id="md-seed-file" label="Check a seed pack file" hint="Reads the file again: the version, the counts and that no person's data is in it."><div className="ds-control"><input id="md-seed-file" type="file" accept=".json,application/json" onChange={pick} /></div></Field>
      {last && <p className="a2-help" id="md-seed-counts">{`${last.on ? `The seed pack of ${dayText(localDayOf(last.on))}` : "The seed pack"}: ${plural(last.counts.entries, "entry", "entries")} in ${plural(last.counts.lists, "list")}, ${plural(last.counts.settings, "setting")}, ${plural(last.counts.roles, "role")}.`}</p>}
      {checked && (checked.ok
        ? <p className="ds-note ds-note--success" role="status" id="md-seed-result">{`The pack is sound: version ${checked.schemaVersion}, ${checked.counts.entries} entries, every count matches.`}</p>
        : <div className="ds-note ds-note--danger" role="alert" id="md-seed-result"><strong>The pack has problems</strong><ul>{checked.problems.map((p) => <li key={p}>{p}</li>)}</ul></div>)}
    </div>
  );
}

function Content() {
  const { userId } = useSession();
  const tabs = [{ label: "Lists", key: "lists" }, ...(mayOpenQuality(userId) ? [{ label: "Data quality", key: "quality" }] : []), ...(maySeedPack(userId) ? [{ label: "Seed pack", key: "seed" }] : [])];
  const [tab, setTab] = useState(0);
  const key = tabs[Math.min(tab, tabs.length - 1)].key;
  return (
    <div className="a2-page md-page">
      <PageHeader title="Master data" subtitle="The company's shared lists" back={null} />
      <Tabs tabs={tabs.map((t) => ({ label: t.label }))} active={tab} onChange={setTab} />
      <div role="tabpanel" className="md-body" data-tab={key}>
        {key === "lists" && <Lists userId={userId} />}
        {key === "quality" && <Quality userId={userId} />}
        {key === "seed" && <SeedPack userId={userId} />}
      </div>
    </div>
  );
}

export default function MasterData() {
  const { userId } = useSession();
  // RD2-fix (item 4): the old address of a list (?list=<key>) goes to the list's own page, replacing this entry; an unknown key, the 404 page
  const [params] = useSearchParams(), listParam = params.get("list");
  if (listParam) return <Navigate to={pageUrl(LIST_KEYS.includes(listParam) ? masterListPage(listParam) : "errors/404.html")} replace />;
  return <OwnPage page={MASTER_DATA} title="Master data" allowed={mayOpenHub(userId)}><Content /></OwnPage>;
}

// RD2-fix (item 4, approved): a master list on its own page, system/master-data/<list>.html: "All masters" back to the hub, the breadcrumb
// (Masters / the list), the title, QA-FIX2's badge, the last change and how many records use it, then the hub's own list (ListPanel: the
// table, Add, Change, Switch off, Delete, Import, Export, the same checks). Who may open it is the hub's rule.
export function MasterListPage({ list }) {
  const { userId } = useSession();
  const card = useData(() => (listCards(userId) ?? []).find((c) => c.key === list) ?? null, [userId, list]);
  const title = listLabel(list) ?? "Master data";
  return (
    <OwnPage page={masterListPage(list)} title={title} allowed={mayOpenHub(userId)}>
      {card && (
        <div className="a2-page md-page md-page--list" data-list={list}>
          <PageHeader title={card.label} subtitle={card.about} back={{ to: pageUrl(MASTER_DATA), label: "Master data", text: "All masters" }}
            breadcrumb={[{ label: "Masters", to: pageUrl(MASTER_DATA) }, { label: card.label }]} />
          <p className="md-list-meta" id="md-list-meta"><Pill tone={card.fixed ? "" : "success"}>{card.fixed ? "Built in" : "Editable"}</Pill>
            <span>{lastText(card)}</span><span>{usedText(card.uses)}</span></p>
          <ListPanel list={list} card={card} userId={userId} own />
        </div>
      )}
    </OwnPage>
  );
}