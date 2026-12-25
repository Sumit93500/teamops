// Settings > Integrations > Tally (TL1; docs/tally.md), for whoever holds settings:edit (the Admin): the company's name in Tally, the voucher style, cost
// centres, provisions, and the ledger each of our items goes to. "Check" lists what has no ledger, what shares one and what was added since the last save.
// Below: the import steps for the accountant and the history of what was exported (never the files). Honest: this makes files; nothing is sent to Tally.
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { maySetTally, saveTallyConfig, tallyCheck, tallyConfig, tallyDepartments, tallyHistory, tallyMasters, tallyRows, TALLY_KIND, HISTORY_MAX } from "../../../assets/js/data/tally-store.js";
import { NAME_MAX, TALLY_GROUPS, TALLY_STYLES } from "../../../assets/js/data/tally-export.js";
import { matchDepartments } from "../../../assets/js/data/tally-import.js";   // TL2
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { inrPaise } from "../ui/tally.jsx";
import { DepartmentsMatched, ImportBlock } from "../ui/tally-import.jsx";   // TL2
import { stamp } from "../ui/impex.jsx";
import { Card } from "../components/Layout.jsx";
import { Field, Input, Select, Switch } from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import "../design/tl1.css";

export const LIVE_NOTE = "Live sync arrives with the Tally connector in the backend phase.";
const HISTORY_COLUMNS = [
  { key: "at", label: "When", sort: (r) => r.at, render: (r) => stamp(r.at) },
  { key: "what", label: "What", render: (r) => <span className="tl-ledger">{TALLY_KIND[r.kind] ?? r.kind}<small>{r.ref}</small>{r.counts && <small>{`${r.counts.matched} matched, ${r.counts.differs} differ, ${r.counts.missing} missing`}</small>}</span> },
  { key: "by", label: "By", render: (r) => r.byName },
  { key: "vouchers", label: "Vouchers", num: true, sort: (r) => r.vouchers, render: (r) => r.vouchers },
  { key: "total", label: "Total", num: true, sort: (r) => r.total ?? 0, render: (r) => (r.total == null ? "—" : inrPaise(Math.round(r.total * 100))) },
];

// TL2: Tally's own ledger names, offered while typing
const Known = memo(function Known({ names }) { return <datalist id="tally-known">{names.map((n) => <option key={n} value={n} />)}</datalist>; });

function Steps({ departments, costCentres }) {
  return (
    <details className="tl-steps" id="tally-steps">
      <summary>Import steps for your accountant</summary>
      <ol>
        <li>Back up the company in Tally, then open it. Its name must be exactly the one above.</li>
        <li>Set the Journal and Payment voucher types to manual numbering (or automatic with manual override), so Tally keeps our voucher numbers.</li>
        {costCentres && <li>{`Create a cost centre for each department, under Primary Cost Category: ${departments.join(", ")}. Turn on cost centres for the expense ledgers.`}</li>}
        <li>Import the ledgers file first: Gateway of Tally, Import Data, Masters (in TallyPrime: Alt+O, Masters). For ledgers you already have, choose to ignore duplicates.</li>
        <li>Import the vouchers file: Gateway of Tally, Import Data, Vouchers (in TallyPrime: Alt+O, Transactions).</li>
        <li>Before importing a file again, or a changes file, set &quot;Overwrite voucher when a voucher with same GUID exists&quot; to Yes in the import configuration.</li>
        <li>Compare the trial balance with the Reconciliation tab of the export.</li>
      </ol>
      <p>Tally&apos;s HTTP server isn&apos;t needed for a file import.</p>
    </details>
  );
}

function Check({ result }) {
  const { unmapped, duplicates, fresh } = result;
  if (!unmapped.length && !duplicates.length && !fresh.length) return <p className="ds-note ds-note--success" role="status" id="tally-check-result">Every item has its own ledger.</p>;
  return (
    <div className={`ds-note ${unmapped.length ? "ds-note--danger" : "ds-note--warning"}`} role="status" id="tally-check-result">
      {unmapped.length > 0 && <div data-check="unmapped"><strong>No ledger, so an export that needs it is stopped:</strong><ul>{unmapped.map((r) => <li key={r.key}>{r.label}</li>)}</ul></div>}
      {duplicates.length > 0 && <div data-check="duplicates"><strong>The same ledger for more than one item (fine if you mean it):</strong><ul>{duplicates.map((d) => <li key={d.name}>{`${d.name}: ${d.rows.map((r) => r.label).join("; ")}`}</li>)}</ul></div>}
      {fresh.length > 0 && <div data-check="new"><strong>New since you last saved, on the suggested ledger for now:</strong><ul>{fresh.map((r) => <li key={r.key}>{`${r.label}${r.name ? `: ${r.name}` : ""}`}</li>)}</ul></div>}
    </div>
  );
}

export default function TallySettings() {
  const { userId } = useSession(), toast = useToast(), [params] = useSearchParams(), box = useRef(null);
  const may = useData(() => maySetTally(userId), [userId]);
  const d = useData(() => ({ config: tallyConfig(), rows: tallyRows(), history: tallyHistory(userId) ?? [], departments: tallyDepartments(), masters: tallyMasters(userId) }), [userId]);
  const names = useMemo(() => d.masters?.ledgers.map((l) => l.name) ?? [], [d.masters?.at, d.masters?.ledgers.length]), known = useMemo(() => new Set(names.map((n) => n.toLowerCase())), [names]);   // TL2
  const absent = (name) => known.size > 0 && Boolean(name.trim()) && !known.has(name.trim().toLowerCase());
  const [draft, setDraft] = useState({}), [ledgers, setLedgers] = useState({}), [error, setError] = useState(null), [checked, setChecked] = useState(null);
  const asked = params.get("section") === "tally";
  useEffect(() => { if (asked && may) box.current?.scrollIntoView({ block: "start", behavior: "instant" }); }, [asked, may]);
  if (!may) return null;
  const v = { ...d.config, ...draft }, rows = d.rows.map((r) => ({ ...r, ...ledgers[r.key] })), lost = rows.filter((r) => absent(r.name) && (!r.provision || v.provisions)), dirty = Object.keys(draft).length + Object.keys(ledgers).length > 0;
  const put = (patch) => { setDraft((x) => ({ ...x, ...patch })); setError(null); setChecked(null); };
  const map = (r, patch) => { setLedgers((x) => ({ ...x, [r.key]: { name: r.name, group: r.group, ...x[r.key], ...patch } })); setError(null); setChecked(null); };
  const save = (e) => {
    e.preventDefault();
    const r = saveTallyConfig(userId, { ...draft, ledgers });
    if (!r.ok) { setError(r); return; }
    setDraft({}); setLedgers({}); setError(null); setChecked(null); bump();
    toast(r.changed ? "Tally settings saved." : "Nothing changed.", "success");
  };
  const check = () => setChecked(tallyCheck({ ...v, ledgers: Object.keys(d.config.ledgers).length || Object.keys(ledgers).length ? { ...Object.fromEntries(d.rows.filter((r) => !r.fresh).map((r) => [r.key, { name: r.name, group: r.group }])), ...Object.fromEntries(Object.entries(ledgers).map(([k, l]) => [k, { name: l.name.trim(), group: l.group }])) } : {} }));
  const columns = [
    { key: "item", label: "Our item", render: (r) => <span className="tl-ledger">{r.label}{r.fresh && !ledgers[r.key] && <small>New: on the suggested ledger</small>}{r.provision && <small>Used only with provisions on</small>}</span> },
    { key: "name", label: "Ledger in Tally", render: (r) => <><Input id={`tally-l-${r.key}`} aria-label={`Ledger in Tally for ${r.label}`} list={known.size ? "tally-known" : undefined} autoComplete="off" maxLength={NAME_MAX} value={r.name} error={!r.name.trim() ? "none" : undefined} {...(absent(r.name) ? { "aria-describedby": `tally-a-${r.key}` } : {})} placeholder="No ledger yet" onChange={(e) => map(r, { name: e.target.value })} />{absent(r.name) && <small className="ti-absent" id={`tally-a-${r.key}`}>Not found in your Tally list</small>}</> },
    { key: "group", label: "Parent group", render: (r) => <Select id={`tally-g-${r.key}`} aria-label={`Parent group for ${r.label}`} value={r.group} options={TALLY_GROUPS} onChange={(e) => map(r, { group: e.target.value })} /> },
  ];
  return (
    <div ref={box} className="tl-anchor">
      <Card id="tally-settings" title="Integrations: Tally" meta="Admin only">
        <p className="tl-lead">A Tally-compatible export for companies that keep their books in TallyPrime. Payroll, payments, advances, settlements and approved claims become vouchers in a file your accountant imports. <span id="tally-live-note">{LIVE_NOTE}</span></p>
        <form onSubmit={save} noValidate id="tally-form">
          <div className="tl-grid">
            <Field id="tally-company" label="Company name in Tally" error={error?.field === "company" ? error.error : undefined} hint="Exactly as it is written in Tally."><Input id="tally-company" hint="x" maxLength={NAME_MAX} value={v.company} onChange={(e) => put({ company: e.target.value })} /></Field>
            <Field id="tally-style" label="Salary vouchers" hint="One for each person shows names and amounts in Tally."><Select id="tally-style" hint="x" value={v.style} options={Object.entries(TALLY_STYLES)} onChange={(e) => put({ style: e.target.value })} /></Field>
          </div>
          <div className="tl-switches">
            <Switch id="tally-cost" label="Cost centres by department" checked={v.costCentres} describedBy="tally-cost-hint" onChange={(on) => put({ costCentres: on })} />
            <p className="ds-field__helper" id="tally-cost-hint">Splits each expense by department. The departments must be cost centres in Tally first; import one voucher to check before the rest.</p>
            {d.masters?.costCentres.length > 0 && <DepartmentsMatched match={matchDepartments(d.departments, d.masters.costCentres)} />}
            <Switch id="tally-provisions" label="Monthly provisions" checked={v.provisions} describedBy="tally-provisions-hint" onChange={(on) => put({ provisions: on })} />
            <p className="ds-field__helper" id="tally-provisions-hint">Adds a journal for the gratuity set aside each month. The app has no monthly bonus figure, so bonus isn&apos;t included.</p>
          </div>
          <h3 className="tl-h">Ledger mapping</h3>
          {names.length > 0 && <Known names={names} />}
          {lost.length > 0 && <p className="ds-note ds-note--warning" id="tally-absent"><strong>{`${lost.length} ${lost.length === 1 ? "ledger" : "ledgers"} not found in your Tally list:`}</strong>{` ${lost.map((r) => r.name.trim()).join(", ")}. Pick one from the list, or import the ledgers file so Tally creates ${lost.length === 1 ? "it" : "them"}.`}</p>}
          <Table bare columnsExempt exportExempt="a form: each row is a field to fill in" filterExempt="a form: each row is a field to fill in" tableId="tally-map" tableClass="table tl-map" columns={columns} rows={rows} rowKey={(r) => r.key} rowProps={(r) => ({ "data-item": r.key })} />
          {error && error.field !== "company" && <p className="ds-note ds-note--danger" role="alert" id="tally-save-error">{error.error}</p>}
          {checked && <Check result={checked} />}
          <div className="tl-actions">
            <button type="button" className="ds-btn" id="tally-check" onClick={check}>Check</button>
            <button type="submit" className="ds-btn ds-btn--primary" id="tally-save" disabled={!dirty && !d.rows.some((r) => r.fresh)}>Save Tally settings</button>
          </div>
        </form>
        <Steps departments={d.departments} costCentres={v.costCentres} />
        <ImportBlock masters={d.masters} />
        <h3 className="tl-h" id="tally-history-title">Exported and compared so far</h3>
        <Table bare tableId="tally-history" exportName="tally-exports" columns={HISTORY_COLUMNS} rows={d.history} rowProps={(r) => ({ "data-export": r.id })} empty="Nothing has been exported to Tally yet." />
        <p className="ds-field__helper">{`The last ${HISTORY_MAX} exports and comparisons. The files themselves are never kept.`}</p>
      </Card>
    </div>
  );
}