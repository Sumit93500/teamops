// Import from Tally, by file (TL2; docs/tally.md). ImportBlock is the part of the Tally settings card (whoever holds settings:edit): a masters file's
// ledgers and cost centres, shown first and kept only on Apply, and the Day Book compared with our own vouchers. ReconcileSheet is also opened from the
// Export range Preview (whoever may export). The file is read in this browser and never kept: Apply stores names only, and a comparison leaves one line
// of counts in the history. Reading: data/tally-import.js; storing and who may: data/tally-store.js, which checks again.
import { useMemo, useState } from "react";
import { applyTallyMasters, compareWithTally, mayExportTally, tallyMasters, tallySpan } from "../../../assets/js/data/tally-store.js";
import { COMPARE_STATE, CSV_HEADINGS, FILE_MAX, compareRows, parseTally } from "../../../assets/js/data/tally-import.js";
import { periodChoices, periodOf } from "../../../assets/js/data/tally-export.js";
import { toCsv } from "../../../assets/js/data/csv.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { downloadFile, stamp } from "./impex.jsx";
import { Field } from "../components/Form.jsx";
import { Pill } from "../components/Layout.jsx";
import Modal from "../components/Modal.jsx";
import Table from "../components/Table.jsx";
import { Period, inrPaise } from "./tally.jsx";
import "../design/tl2.css";

export const IMPORT_NOTE = "Import is by file. Live sync arrives with the Tally connector in the backend phase.";
const many = (n, one, more = `${one}s`) => `${n.toLocaleString("en-IN")} ${n === 1 ? one : more}`;
const FIRST = 10;   // ledgers shown before Apply
const TONE = { differs: "warning", missing: "danger", matched: "success", only: "" };
const LEDGER_COLUMNS = [
  { key: "name", label: "Ledger", render: (l) => <span className="tl-ledger">{l.name}</span> },
  { key: "parent", label: "Parent group", render: (l) => <span className="tl-ledger">{l.parent || "—"}</span> },
];
// the voucher first and its result second: on a phone the card then shows both amounts, with nothing under Details (ui/phone.jsx)
const RESULT_COLUMNS = [
  { key: "voucher", label: "Voucher", render: (r) => <span className="tl-ledger">{r.number || "No number"}<small>{[r.type, r.date && formatDay(r.date, true)].filter(Boolean).join(", ")}</small>{r.note && <small className="ti-why">{r.note}</small>}</span> },
  { key: "result", label: "Result", render: (r) => <Pill tone={TONE[r.status]}>{COMPARE_STATE[r.status]}</Pill> },
  { key: "ours", label: "HRMS", num: true, render: (r) => (r.ours === null ? "—" : inrPaise(r.ours)) },
  { key: "theirs", label: "Tally", num: true, render: (r) => (r.theirs === null ? "—" : inrPaise(r.theirs)) },
];

// the file, read here: { name, read } or an error in words. want: which part this sheet needs
function FileField({ id, label, hint, onRead }) {
  const [busy, setBusy] = useState(false);
  const choose = async (e) => {
    const f = e.target.files?.[0];
    if (!f) { onRead(null); return; }
    setBusy(true);
    let read;
    try { read = f.size > FILE_MAX ? { ok: false, error: "This file is over 5 MB. Export a shorter period, or one list at a time." } : parseTally(new Uint8Array(await f.arrayBuffer())); } catch { read = { ok: false, error: "This file couldn't be read. Choose it again." }; }
    setBusy(false);
    onRead({ name: f.name, read });
  };
  return <Field id={id} label={label} hint={busy ? "Reading the file." : hint}><div className="ds-control ti-file"><input id={id} type="file" accept=".xml,.csv,text/xml,application/xml,text/csv" aria-describedby={`${id}-hint`} aria-busy={busy || undefined} onChange={choose} /></div></Field>;
}
function Warnings({ list, id }) {
  return list.length > 0 && <div className="ds-note ds-note--warning" id={id}><ul>{list.map((w) => <li key={w}>{w}</li>)}</ul></div>;
}

function MastersSheet({ onClose }) {
  const { userId } = useSession(), toast = useToast(), [file, setFile] = useState(null), [error, setError] = useState("");
  const before = useData(() => tallyMasters(userId), [userId]), read = file?.read.ok ? file.read : null, some = Boolean(read && (read.ledgers.length || read.costCentres.length));
  const wrong = error || (file && !file.read.ok ? file.read.error : read && !some ? `This file has ${many(read.vouchers.length, "voucher")} and no ledgers. Compare a Day Book instead, or choose a file with the list of ledgers.` : "");
  const what = some ? [read.ledgers.length && many(read.ledgers.length, "ledger"), read.costCentres.length && many(read.costCentres.length, "cost centre")].filter(Boolean).join(" and ") : "";
  const replaced = some && before ? [read.ledgers.length && before.ledgers.length && many(before.ledgers.length, "ledger"), read.costCentres.length && before.costCentres.length && many(before.costCentres.length, "cost centre")].filter(Boolean).join(" and ") : "";
  const apply = () => {
    const r = applyTallyMasters(userId, read);
    if (!r.ok) { setError(r.error); return; }
    bump(); toast(`${what} kept from Tally.`, "success"); onClose();
  };
  return (
    <Modal open onClose={onClose} id="tally-masters-sheet" phoneSheet size="lg" guard={false} title="Read ledgers and cost centres" desc="The file is shown here first. Nothing is stored until you apply it, and the file itself is never kept."
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="button" className="ds-btn ds-btn--primary" id="tally-masters-apply" disabled={!some} onClick={apply}>{some ? `Apply ${what}` : "Apply"}</button></>}>
      <FileField id="tally-masters-file" label="Masters file from Tally" hint={`XML from Tally, or a CSV with the headings ${CSV_HEADINGS.ledgers.join(" and ")}, or ${CSV_HEADINGS.costCentres[0]}. Up to 5 MB.`} onRead={(f) => { setFile(f); setError(""); }} />
      {wrong && <p className="ds-note ds-note--danger" role="alert" id="tally-masters-error">{wrong}</p>}
      {some && (
        <div className="ti-read" id="tally-masters-read" role="status">
          <div className="tl-sum">
            <div><small>Ledgers</small><strong id="tally-masters-ledgers">{read.ledgers.length.toLocaleString("en-IN")}</strong></div>
            <div><small>Cost centres</small><strong id="tally-masters-centres">{read.costCentres.length.toLocaleString("en-IN")}</strong></div>
            <span className="tl-chips"><Pill>{`${read.format}, ${read.encoding}`}</Pill><Pill tone="info">Not stored yet</Pill></span>
          </div>
          {read.company && <p className="tl-company">From the Tally company <strong>{read.company}</strong></p>}
          {replaced && <p className="ds-note" id="tally-masters-replaces">{`This replaces the ${replaced} read before.`}</p>}
          <Warnings list={read.warnings} id="tally-masters-warnings" />
          {read.ledgers.length > 0 && <Table bare pager={false} columnsExempt exportExempt="the first rows of a file being read, shown only to check it" filterExempt="the first rows of a file being read, shown only to check it" tableId="tally-masters-first" tableClass="table ti-first" columns={LEDGER_COLUMNS} rows={read.ledgers.slice(0, FIRST)} rowKey={(l) => l.name} />}
          {read.ledgers.length > FIRST && <p className="ds-field__helper">{`The first ${FIRST} of ${read.ledgers.length.toLocaleString("en-IN")} ledgers.`}</p>}
          {read.costCentres.length > 0 && <p className="ti-centres" id="tally-masters-names"><strong>Cost centres: </strong>{read.costCentres.slice(0, 20).join(", ")}{read.costCentres.length > 20 ? ` and ${read.costCentres.length - 20} more` : ""}</p>}
        </div>
      )}
      <details className="tl-steps ti-how"><summary>How to export it from Tally</summary>
        <ol><li>Press Alt+G (Go To), open List of Accounts, choose Ledgers and press Enter.</li><li>Press Alt+E (Export), Current, then C (Configure). Set File Format to XML (Data Interchange).</li><li>Press Esc, then E (Send). Tally writes Master.xml in its own folder.</li></ol>
        <p>Tally&apos;s documentation doesn&apos;t show how cost centres are written in that file, so bring them as a CSV with the heading Cost centre.</p></details>
    </Modal>
  );
}

export function ReconcileSheet({ onClose, start = null }) {
  const { userId } = useSession(), [period, setPeriod] = useState(() => start ?? { kind: "year", key: periodOf("year", todayLocal()) });
  const span = useData(() => tallySpan(userId, "range"), [userId]), [file, setFile] = useState(null), [result, setResult] = useState(null), [error, setError] = useState(""), [only, setOnly] = useState(null);
  const range = useMemo(() => { const day = `${period.key.slice(0, 4)}-${period.kind === "year" ? "04" : period.key.slice(5, 7)}-01`; return periodChoices(period.kind, day, day)[0]; }, [period]);
  const read = file?.read.ok ? file.read : null, some = Boolean(read?.vouchers.length);
  const wrong = error || (file && !file.read.ok ? file.read.error : read && !some ? `This file has ${read.ledgers.length ? many(read.ledgers.length, "ledger") : many(read.costCentres.length, "cost centre")} and no vouchers. Export the Day Book for this period.` : "");
  const fresh = () => { setResult(null); setError(""); setOnly(null); };
  const compare = () => {
    const r = compareWithTally(userId, read, { from: range.from, to: range.to });
    if (!r.ok) { setError(r.error); return; }
    setError(""); setOnly(null); setResult(r); bump();
  };
  const csv = () => downloadFile({ name: `tally-compared-${range.from}-to-${range.to}.csv`, mime: "text/csv;charset=utf-8", text: toCsv(compareRows(result)) });
  const rows = result ? (only ? result.rows.filter((r) => r.status === only) : result.rows).map((r, i) => ({ ...r, id: `${r.status}-${r.number}-${i}` })) : [];
  return (
    <Modal open onClose={onClose} id="tally-compare-sheet" phoneSheet size="lg" guard={false} title="Compare with Tally" desc="Our vouchers beside a Day Book exported from Tally. The result is shown here and isn't stored."
      footer={<>{result && <button type="button" className="ds-btn" id="tally-compare-csv" onClick={csv}>Download CSV</button>}<button type="button" className="ds-btn ds-btn--primary" id="tally-compare" disabled={!some} onClick={compare}>Compare</button></>}>
      <Period kind="range" value={period} span={span} onChange={(v) => { setPeriod(v); fresh(); }} />
      <FileField id="tally-daybook-file" label="Day Book from Tally, for the same dates" hint="XML from Tally, or a CSV with the headings Date, Voucher number, Voucher type and Amount. Up to 5 MB." onRead={(f) => { setFile(f); fresh(); }} />
      {wrong && <p className="ds-note ds-note--danger" role="alert" id="tally-compare-error">{wrong}</p>}
      {some && !result && !wrong && <p className="ds-note" role="status" id="tally-compare-read">{`${many(read.vouchers.length, "voucher")} read (${read.format}, ${read.encoding})${read.company ? ` from ${read.company}` : ""}. Press Compare.`}</p>}
      {some && <Warnings list={read.warnings} id="tally-compare-warnings" />}
      {result && (
        <div className="ti-read" id="tally-compare-result">
          <div className="ti-tiles" role="group" aria-label="Show one result">
            {Object.entries(COMPARE_STATE).map(([k, label]) => (
              <button key={k} type="button" className="ti-tile" data-tile={k} aria-pressed={only === k} disabled={!result.counts[k]} onClick={() => setOnly(only === k ? null : k)}><small>{label}</small><strong>{result.counts[k].toLocaleString("en-IN")}</strong></button>
            ))}
          </div>
          <p className="ti-total" role="status" id="tally-compare-total">{result.counts.differs + result.counts.missing === 0 && result.counts.matched > 0 ? "Everything exported here is in Tally with the same amount. " : ""}HRMS <strong>{inrPaise(result.ours)}</strong>, Tally <strong>{inrPaise(result.theirs)}</strong>{result.ours !== result.theirs && <>, a difference of <strong>{inrPaise(Math.abs(result.ours - result.theirs))}</strong></>}.
            {result.counts.only > 0 && ` ${many(result.counts.only, "voucher")} only in Tally (${inrPaise(result.only)}) ${result.counts.only === 1 ? "isn't" : "aren't"} counted.`}{result.outside > 0 && ` ${many(result.outside, "voucher")} dated outside ${range.name} left out.`}{result.hidden > 0 && ` ${many(result.hidden, "voucher")} of a kind you can't export left out.`}</p>
          <Table bare columnsExempt exportExempt="Download CSV writes the whole result with exact paise" filterExempt="the four result buttons above filter it" tableId="tally-compare-table" tableClass="table ti-result" columns={RESULT_COLUMNS} rows={rows} rowKey={(r) => r.id} rowProps={(r) => ({ "data-result": r.status, "data-number": r.number })} empty="No vouchers on either side for these dates." />
        </div>
      )}
      <details className="tl-steps ti-how"><summary>How to export the Day Book from Tally</summary>
        <ol><li>Press Alt+G (Go To) and open Day Book. Press Alt+F2 and set the same dates as above.</li><li>Press Alt+E (Export), Current, then C (Configure). Set Type of Vouchers to All Vouchers and File Format to XML (Data Interchange).</li><li>Press Esc, then E (Send). Tally writes DayBook.xml in its own folder.</li></ol></details>
    </Modal>
  );
}

// In the Tally settings card. masters: what was applied last, or null
export function ImportBlock({ masters }) {
  const { userId } = useSession(), [sheet, setSheet] = useState(null), may = useData(() => mayExportTally(userId), [userId]);
  return (
    <section className="ti-block" id="tally-import" aria-labelledby="tally-import-title">
      <h3 className="tl-h" id="tally-import-title">Import from Tally</h3>
      <p className="tl-lead" id="tally-import-note">{IMPORT_NOTE}</p>
      <div className="ti-ways">
        <div className="ti-way">
          <strong>Ledgers and cost centres</strong>
          <p id="tally-masters-now">{masters ? `${many(masters.ledgers.length, "ledger")} and ${many(masters.costCentres.length, "cost centre")}${masters.company ? ` from ${masters.company}` : ""}, read ${stamp(masters.at)} by ${masters.byName}.` : "Read Tally's own names, so the mapping above offers them and warns about one that isn't there."}</p>
          <button type="button" className="ds-btn" id="tally-masters-open" onClick={() => setSheet("masters")}>{masters ? "Read a newer file" : "Read a masters file"}</button>
        </div>
        {may && <div className="ti-way">
          <strong>Day Book</strong>
          <p>After the import in Tally, check that every voucher arrived with the same amount.</p>
          <button type="button" className="ds-btn" id="tally-compare-open" onClick={() => setSheet("compare")}>Compare with the Day Book</button>
        </div>}
      </div>
      {sheet === "masters" && <MastersSheet onClose={() => setSheet(null)} />}
      {sheet === "compare" && <ReconcileSheet onClose={() => setSheet(null)} />}
    </section>
  );
}

// "5 of 8 departments matched", under the cost centre switch
export function DepartmentsMatched({ match }) {
  return <p className={`ds-note ${match.unmatched.length ? "ds-note--warning" : "ds-note--success"}`} id="tally-departments"><strong>{`${match.matched.length} of ${match.total} departments matched`}</strong>{match.unmatched.length ? ` with a cost centre in Tally. Not in your Tally list: ${match.unmatched.join(", ")}.` : " with a cost centre in Tally."}</p>;
}