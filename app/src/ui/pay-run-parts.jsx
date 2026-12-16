// PY1: what the payroll inputs add to the run page and the payslip (docs/payroll-inputs.md).
//   VarianceCard     Finance only (data/pay-variance.js answers null to anybody else): who to look at before approving, the pay before and now, and where each flag
//                    comes from. Information: nothing here blocks the run.
//   AddedLinesCard   every line the inputs made in this run: the person, the amount, how it was worked out, its source
//   PayLine          a payslip line with how it was worked out under its name
import { Card } from "../components/Layout.jsx";
import Table from "../components/Table.jsx";
import { monthWords } from "../../../assets/js/data/pay-inputs-store.js";
import { Tag, plural, rupees } from "./rec-parts.jsx";
import "../design/py1.css";

const FLAG_DOM = { net: "alert", new: "approvals", leaving: "tasks", overtime: "leave", advance: "money", item: "approvals", short: "alert", pf: "neutral" };
const change = (r) => (r.before === null || r.before === r.net ? "" : `${r.net > r.before ? "+" : "−"} ${rupees(Math.abs(r.net - r.before))}${r.before > 0 ? `, ${((Math.abs(r.net - r.before) / r.before) * 100).toFixed(0)}%` : ""}`);
export function VarianceCard({ flags }) {
  if (!flags || !flags.rows.length) return null;
  const columns = [
    { key: "name", label: "Employee", sort: (r) => r.name, render: (r) => <strong>{r.name}</strong> },
    { key: "before", label: flags.against ? monthWords(flags.against) : "Before", num: true, sort: (r) => r.before ?? -1, render: (r) => (r.before === null ? "—" : rupees(r.before)) },
    { key: "net", label: "Net pay now", num: true, sort: (r) => r.net, render: (r) => <span className="te-cell"><span>{rupees(r.net)}</span>{change(r) && <small>{change(r)}</small>}</span> },
    { key: "flags", label: "What to look at", render: (r) => <ul className="pi-flags">{r.flags.map((f, i) => <li key={i} data-flag={f.key}><Tag dom={FLAG_DOM[f.key]}>{f.label}</Tag><small>{f.source}</small></li>)}</ul> },
  ];
  return (
    <Card id="run-variance" title="Variance" meta={plural(flags.rows.length, "person", "people")} footer={<span className="ds-card__meta">{`For Finance to look at; it never stops a run.${flags.against ? ` Net pay is compared with ${monthWords(flags.against)}, the last approved month.` : " No earlier month is approved yet, so no pay is compared."}`}</span>}>
      <Table bare tableId="variance-table" columns={columns} rows={flags.rows} rowKey={(r) => r.userId} rowProps={(r) => ({ "data-user-id": r.userId })} />
    </Card>
  );
}

// people: [{ userId, name, pay }]
export function AddedLinesCard({ people }) {
  const rows = people.flatMap((p) => [...(p.pay?.earnings ?? []).map((l) => ({ ...l, side: 1 })), ...(p.pay?.otherDeductions ?? []).map((l) => ({ ...l, side: -1 }))].map((l) => ({ ...l, id: `${p.userId}:${l.source}`, name: p.name, line: l.name })));
  if (!rows.length) return null;
  const columns = [
    { key: "name", label: "Employee", sort: (r) => r.name, render: (r) => <strong className="pi-amount">{r.name}</strong> },
    { key: "line", label: "Line", render: (r) => <Tag dom={r.side > 0 ? "money" : "alert"}>{r.line}</Tag> },
    { key: "amount", label: "Amount", num: true, sort: (r) => r.side * r.amount, render: (r) => <span className="pi-amount">{`${r.side > 0 ? "+" : "−"} ${rupees(r.amount)}`}</span> },
    { key: "how", label: "How it was worked out", render: (r) => r.how },
    { key: "source", label: "From", render: (r) => sourceWords(r.source) },
  ];
  return <Card id="run-inputs" title="Added and taken in this run" meta={plural(rows.length, "line")}><Table bare tableId="run-inputs-table" columns={columns} rows={rows} rowProps={(r) => ({ "data-source": r.source })} /></Card>;
}
export const sourceWords = (source) => (source === "overtime" ? "Approved overtime" : source.replace(/^item:/, "Item ").replace(/^referral:/, "Referral ").replace(/^advance:/, "Advance "));

export const PayLine = ({ line }) => (
  <div className="pay-line pay-line--input" data-source={line.source}><dt>{line.name}<small className="pay-line__how">{line.how}</small></dt><dd data-field={line.key}>{rupees(line.amount)}</dd></div>
);