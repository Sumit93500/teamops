// The Tally-compatible export's button and its Preview sheet (TL1; docs/tally.md). TallyButton draws nothing for someone who may not export that kind
// (payroll:export; export:expenses for claims). The sheet shows every voucher as debits and credits, the totals per ledger to hold against Tally's trial
// balance, what stops a download (a ledger with no name, a voucher that doesn't balance) and, when something exported before has changed or gone, the
// file that alters or cancels it. Nothing is sent: the files are downloaded and imported in Tally by hand. Data: data/tally-store.js, which checks again.
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { makeTallyFile, mayTally, maySetTally, tallyPreview, tallySpan } from "../../../assets/js/data/tally-store.js";
import { PERIODS, VOUCHER_STATE, periodChoices, periodOf, reconcileRows } from "../../../assets/js/data/tally-export.js";
import { toCsv } from "../../../assets/js/data/csv.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { downloadFile } from "./impex.jsx";
import { ReconcileSheet } from "./tally-import.jsx";   // TL2
import { EmptyState, Reason } from "../components/Basics.jsx";
import { Segmented } from "../components/Controls.jsx";
import { Field, Select } from "../components/Form.jsx";
import { Pill } from "../components/Layout.jsx";
import Modal from "../components/Modal.jsx";
import Table from "../components/Table.jsx";
import { pageUrl } from "../routes.js";
import "../design/tl1.css";

export const inrPaise = (paise) => `₹${(paise / 100).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const dayWords = (day) => formatDay(day, true);
const many = (n, one, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;
const STATE_TONE = { new: "info", same: "", changed: "warning" };
const SHOWN = 10;   // vouchers drawn at first, and with each "Show more"
const TITLE = { payroll: "Export the run to Tally", settlement: "Export the settlement to Tally", advances: "Export advances to Tally", claims: "Export expense claims to Tally", range: "Export a date range to Tally" };
const LINE_COLUMNS = [
  { key: "ledger", label: "Ledger", render: (e) => <span className={`tl-ledger${e.paise < 0 ? " tl-ledger--credit" : ""}`}>{e.name || <em className="tl-none">{`${e.label}: no ledger`}</em>}{e.costs && <small>{e.costs.map((c) => `${c.name} ${inrPaise(Math.abs(c.paise))}`).join(", ")}</small>}</span> },
  { key: "debit", label: "Debit", num: true, render: (e) => (e.paise > 0 ? inrPaise(e.paise) : "") },
  { key: "credit", label: "Credit", num: true, render: (e) => (e.paise < 0 ? inrPaise(-e.paise) : "") },
];
const RECON_COLUMNS = [
  { key: "ledger", label: "Ledger", render: (r) => <span className="tl-ledger">{r.name || <em className="tl-none">No ledger</em>}<small>{r.group}</small></span> },
  { key: "debit", label: "Debit", num: true, render: (r) => (r.debit ? inrPaise(r.debit) : "") },
  { key: "credit", label: "Credit", num: true, render: (r) => (r.credit ? inrPaise(r.credit) : "") },
];
// a line under a table, by hand: the shared totals row rounds to rupees, and here the paise matter
const Totals = ({ debit, credit, id }) => <tr className="tl-total" id={id}><td>Total</td><td className="table__num">{inrPaise(debit)}</td><td className="table__num">{inrPaise(credit)}</td></tr>;

function Voucher({ v }) {
  const credit = v.entries.reduce((s, e) => s - (e.paise < 0 ? e.paise : 0), 0);
  return (
    <article className="tl-voucher" data-voucher={v.number} data-state={v.state} aria-label={`Voucher ${v.number}`}>
      <header className="tl-voucher__head">
        <div><strong className="tl-voucher__no">{v.number}</strong><span className="tl-voucher__meta">{`${v.type}, ${dayWords(v.date)}`}</span></div>
        <span className="tl-chips"><Pill tone={STATE_TONE[v.state]}>{VOUCHER_STATE[v.state]}</Pill>{v.balanced ? <Pill tone="success">Balanced</Pill> : <Pill tone="danger">Not balanced</Pill>}</span>
      </header>
      <p className="tl-voucher__words">{v.narration}</p>
      {v.problem && <p className="ds-note ds-note--danger">{v.problem}</p>}
      <Table bare pager={false} columnsExempt exportExempt="a voucher's own lines: the Tally file is the export" filterExempt="a voucher's few lines" tableClass="table tl-lines" columns={LINE_COLUMNS} rows={v.entries}
        rowKey={(e) => e.item} rowProps={(e) => ({ "data-entry": e.item })} extraRows={<Totals debit={v.total} credit={credit} />} />
    </article>
  );
}

export function Period({ kind, value, onChange, span }) {
  const today = todayLocal(), choices = useMemo(() => periodChoices(value.kind, span?.first ?? today, span && span.last > today ? span.last : today), [value.kind, span?.first, span?.last, today]);
  return (
    <div className="tl-period">
      <Field id="tally-period-kind" label="Period"><Select id="tally-period-kind" value={value.kind} options={Object.entries(PERIODS)} onChange={(e) => onChange({ kind: e.target.value, key: periodOf(e.target.value, span?.last ?? today) })} /></Field>
      <Field id="tally-period" label={kind === "range" ? "Everything dated in" : "Dated in"}><Select id="tally-period" value={value.key} options={choices.map((c) => [c.key, c.name])} onChange={(e) => onChange({ ...value, key: e.target.value })} /></Field>
    </div>
  );
}

function Sheet({ kind, reference, onClose, onCompare }) {
  const { userId } = useSession(), toast = useToast(), ranged = !reference;
  const span = useData(() => (ranged ? tallySpan(userId, kind) : null), [userId, kind]);
  const [period, setPeriod] = useState(() => ({ kind: "year", key: periodOf("year", todayLocal()) }));
  const [tab, setTab] = useState("vouchers"), [shown, setShown] = useState(SHOWN), [error, setError] = useState("");
  const scope = useMemo(() => {
    if (!ranged) return { kind, ref: reference };
    const c = periodChoices(period.kind, `${period.key.slice(0, 4)}-${period.kind === "year" ? "04" : period.key.slice(5, 7)}-01`, `${period.key.slice(0, 4)}-${period.kind === "year" ? "04" : period.key.slice(5, 7)}-01`)[0];
    return { kind, from: c.from, to: c.to, name: c.name };
  }, [kind, reference, period, ranged]);
  const p = useData(() => tallyPreview(userId, scope), [userId, scope]);
  if (!p) return null;
  const debit = p.ledgers.reduce((s, r) => s + r.debit, 0), credit = p.ledgers.reduce((s, r) => s + r.credit, 0), balanced = !p.broken.length && debit === credit, moved = p.changes + p.cancels.length;
  const get = (what) => {
    const r = makeTallyFile(userId, scope, what);
    if (!r.ok) { setError(r.error); return; }
    setError("");
    downloadFile({ name: r.name, mime: "application/xml;charset=utf-8", text: r.text });
    bump();
    toast(what === "ledgers" ? `${many(r.count, "ledger")} downloaded. Import this file first.` : `${many(r.count, "voucher")} downloaded.`, "success");
  };
  const csv = () => downloadFile({ name: `tally-reconciliation-${(scope.ref ?? `${scope.from}-to-${scope.to}`).toLowerCase()}.csv`, mime: "text/csv;charset=utf-8", text: toCsv(reconcileRows(p.ledgers)) });
  return (
    <Modal open onClose={onClose} id="tally-sheet" phoneSheet size="lg" guard={false} title={TITLE[kind]} desc="Tally-compatible export: check it here, download the file, and import it in Tally."
      footer={<>
        <button type="button" className="ds-btn" id="tally-ledgers" disabled={Boolean(p.why || p.unmapped.length)} onClick={() => get("ledgers")}>Download ledgers (.xml)</button>
        {moved > 0 && <button type="button" className="ds-btn" id="tally-changes" disabled={!p.ready} onClick={() => get("changes")}>Download changes (.xml)</button>}
        <button type="button" className="ds-btn ds-btn--primary" id="tally-vouchers" disabled={!p.ready || p.fresh + p.exportedBefore === 0} onClick={() => get("vouchers")}>Download vouchers (.xml)</button>
      </>}>
      {ranged && <Period kind={kind} value={period} span={span} onChange={(v) => { setPeriod(v); setShown(SHOWN); setError(""); }} />}
      {error && <p className="ds-note ds-note--danger" role="alert" id="tally-error">{error}</p>}
      {p.why ? <EmptyState title="Nothing to export yet" text={p.why} /> : (
        <>
          <div className="tl-sum" id="tally-sum">
            <div><small>Vouchers</small><strong id="tally-count">{p.count}</strong></div>
            <div><small>Total</small><strong id="tally-total">{inrPaise(p.total)}</strong></div>
            <span className="tl-chips">{p.count > 0 && (balanced ? <Pill tone="success" id="tally-balanced">Balanced</Pill> : <Pill tone="danger" id="tally-balanced">Not balanced</Pill>)}
              {p.exportedBefore > 0 && <Pill>{`${p.exportedBefore} exported before`}</Pill>}{p.changes > 0 && <Pill tone="warning">{`${p.changes} changed since export`}</Pill>}{p.cancels.length > 0 && <Pill tone="danger">{`${p.cancels.length} to cancel`}</Pill>}</span>
          </div>
          <p className="tl-company">{p.company ? <>For the Tally company <strong>{p.company}</strong></> : "No Tally company name is set, so the file goes into the company open in Tally."}</p>
          {p.unmapped.length > 0 && (
            <div className="ds-note ds-note--danger" role="alert" id="tally-unmapped"><strong>{`${many(p.unmapped.length, "item")} with no ledger in Tally, so nothing can be downloaded yet:`}</strong>
              <ul>{p.unmapped.map((r) => <li key={r.key}>{r.label}</li>)}</ul>
              {maySetTally(userId) ? <Link to={`${pageUrl("system/settings.html")}?section=tally`} onClick={onClose}>Open the Tally settings</Link> : <span>An Admin can add them in Settings, Integrations.</span>}
            </div>)}
          {p.exportedBefore > 0 && <p className="ds-note" id="tally-again">{`${many(p.exportedBefore, "voucher")} here ${p.exportedBefore === 1 ? "was" : "were"} exported before and ${p.exportedBefore === 1 ? "hasn't" : "haven't"} changed. The file has the same numbers and IDs. Before importing it again, set "Overwrite voucher when a voucher with same GUID exists" to Yes in Tally's import configuration.`}</p>}
          {moved > 0 && (
            <div className="ds-note ds-note--warning" id="tally-moved"><strong>{[p.changes && `${many(p.changes, "voucher")} changed since export`, p.cancels.length && `${many(p.cancels.length, "voucher")} no longer in the records`].filter(Boolean).join(", ")}.</strong> The changes file alters or cancels them in Tally under the same numbers, so nothing is added twice.
              {p.cancels.length > 0 && <ul>{p.cancels.map((c) => <li key={c.guid} data-cancel={c.number}>{`Cancel ${c.number}, ${dayWords(c.was)}`}</li>)}</ul>}</div>)}
          {p.notes.map((n) => <p key={n} className="ds-note tl-note">{n}</p>)}
          <Segmented label="Preview" value={tab} onChange={setTab} options={[{ value: "vouchers", label: "Vouchers" }, { value: "ledgers", label: "Reconciliation" }]} />
          {p.count === 0 ? <EmptyState title="No vouchers here" text={ranged ? `Nothing approved or paid is dated in ${scope.name}.` : "There is nothing to post."} /> : tab === "vouchers" ? (
            <div className="tl-list" id="tally-list">
              {p.vouchers.slice(0, shown).map((v) => <Voucher key={v.guid} v={v} />)}
              {p.count > shown && <button type="button" className="ds-btn tl-more" id="tally-more" onClick={() => setShown(shown + SHOWN)}>{`Show ${Math.min(SHOWN, p.count - shown)} more of ${p.count}`}</button>}
            </div>
          ) : (
            <div className="tl-recon" id="tally-recon">
              <div className="tl-recon__top"><p>What these vouchers add to each ledger. Compare it with the trial balance in Tally after the import.</p>{kind === "range" && <button type="button" className="ds-btn ds-btn--sm" id="tally-compare-from" onClick={() => onCompare(period)}>Compare with the Day Book</button>}<button type="button" className="ds-btn ds-btn--sm" id="tally-csv" onClick={csv}>Download CSV</button></div>
              <Table bare pager={false} columnsExempt exportExempt="Download CSV above writes this table with the parent groups and exact paise" filterExempt="one row a ledger, read as a whole" tableId="tally-recon-table" tableClass="table tl-lines" columns={RECON_COLUMNS} rows={p.ledgers}
                rowKey={(r) => r.name} rowProps={(r) => ({ "data-ledger": r.name })} extraRows={<Totals id="tally-recon-total" debit={debit} credit={credit} />} />
            </div>
          )}
        </>
      )}
    </Modal>
  );
}

// kind: "payroll" (reference: the month) | "settlement" (reference: FS-n) | "advances" | "claims" | "range". blocked: why it can't be used now, in words
export function TallyButton({ kind, reference = null, label = "Export to Tally", id = "tally-export", className = "btn", blocked = "" }) {
  const { userId } = useSession(), [open, setOpen] = useState(false), [compare, setCompare] = useState(null);   // compare (TL2): the period to hold against Tally's Day Book
  const may = useData(() => mayTally(userId, kind), [userId, kind]);
  if (!may) return null;
  return (
    <>
      <button type="button" className={className} id={id} disabled={Boolean(blocked)} title={blocked || undefined} aria-describedby={blocked ? `${id}-why` : undefined} onClick={() => setOpen(true)}>{label}</button>
      {blocked && <Reason id={`${id}-why`} text={blocked} />}
      {open && <Sheet kind={kind} reference={reference} onClose={() => setOpen(false)} onCompare={(period) => { setOpen(false); setCompare(period); }} />}
      {compare && <ReconcileSheet start={compare} onClose={() => setCompare(null)} />}
    </>
  );
}