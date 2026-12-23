// PY2: the Arrears tab of Payroll inputs (Finance) and the bonuses HR recommended (docs/payroll-payment-settlement.md). data/pay-arrears.js and data/pay-increments.js work the amounts out.
import { useState } from "react";
import { arrearsFor, addArrears } from "../../../assets/js/data/pay-arrears.js";
import { bonusesFor, addRecommendedBonus } from "../../../assets/js/data/pay-increments.js";
import { ITEM_STATUS } from "../../../assets/js/data/pay-items.js";
import { firstOpenMonth, monthWords } from "../../../assets/js/data/pay-inputs-store.js";
import { Card } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import Table from "../components/Table.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { AskDialog } from "./it.jsx";
import { Tag, useDo, plural, rupees } from "./rec-parts.jsx";
import "../design/py2.css";

const CLOCK = "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l-3 2";
const SKIPPED = { open: "Its run isn't approved yet", "no-salary": "No salary on file then", "not-in-run": "Not in that run" };
function ArrearsCard({ a }) {
  const { userId } = useSession();
  const run = useDo(), confirm = useConfirm(), t = a.totals;
  const add = async (each) => {
    const n = each ? a.months.filter((m) => m.net > 0).length : 1;
    if (await confirm({ message: `Add ${rupees(t.net)} to ${a.name}'s pay as ${n === 1 ? "one item" : `${n} items`}?\nSomeone else in Finance approves it, then ${monthWords(firstOpenMonth())}'s run pays it.`, confirmLabel: "Add" })) run(addArrears(userId, a.proposalId, { each }), "Added. Someone else in Finance approves it under One-time items.");
  };
  return (
    <Card id={`arrears-${a.proposalId.toLowerCase()}`} title={a.name} meta={`${a.proposalId}: ${rupees(a.newGross)} a month, ${t.net > 0 ? `${rupees(t.net)} ` : ""}${a.from === a.to ? `owed for ${monthWords(a.from)}` : `owed from ${monthWords(a.from)} to ${monthWords(a.to)}`}`}>
      <div className="ds-stack">
        <div className="pp-scroll" tabIndex={0} role="region" aria-label={`Arrears for ${a.name}, scrolls sideways`}>
          <table className="pp-table" data-arrears={a.proposalId} data-export-exempt="one arrears proposal's statement" data-filter-exempt="one arrears proposal's statement">
            <thead><tr>{["Month", "Paid then", "Should be", "Difference", "PF", "ESI", "PT", "Owed"].map((h, i) => <th scope="col" className={i ? "num" : undefined} key={h}>{h}</th>)}</tr></thead>
            <tbody>{a.months.map((m) => (m.status === "approved" ? (
              <tr key={m.month} data-month={m.month}><th scope="row"><span className="te-cell"><span>{monthWords(m.month)}</span><small>{m.how}</small></span></th>{[m.oldPaid, m.newPaid, m.gross, m.pf, m.esi, m.pt, m.net].map((v, i) => <td className="num" key={i}>{rupees(v)}</td>)}</tr>
            ) : <tr key={m.month} data-month={m.month}><th scope="row">{monthWords(m.month)}</th><td colSpan={7} className="pp-none">{SKIPPED[m.status]}</td></tr>))}</tbody>
            <tfoot><tr><th scope="row">Total</th><td /><td />{[t.gross, t.pf, t.esi, t.pt, t.net].map((v, i) => <td className="num" key={i}>{rupees(v)}</td>)}</tr></tfoot>
          </table>
        </div>
        {a.items.length > 0 ? <p className="rc-tags">{a.items.map((i) => <Tag dom={i.status === "paid" ? "money" : i.status === "approved" ? "approvals" : "leave"} key={i.id}>{`${i.id}, ${rupees(i.amount)}: ${ITEM_STATUS[i.status]}`}</Tag>)}</p>
          : a.canAdd ? <div className="rc-actions"><button type="button" className="ds-btn ds-btn--primary" data-add-arrears={a.proposalId} onClick={() => add(false)}>Add as one item</button>{a.months.filter((m) => m.net > 0).length > 1 && <button type="button" className="ds-btn" data-add-each={a.proposalId} onClick={() => add(true)}>Add one item a month</button>}</div>
            : <p className="ds-hint">{a.open.length ? `${monthWords(a.open[0])}'s run has to be approved first.` : "Nothing is owed."}</p>}
      </div>
    </Card>
  );
}
export function ArrearsTab() {
  const { userId } = useSession();
  const list = useData(() => arrearsFor(userId) ?? [], [userId]);
  if (!list.length) return <Card id="arrears-card"><EmptyState icon={CLOCK} title="No arrears" text="They show here when an approved salary change says arrears are owed from an earlier month. Set that on Salary structure." /></Card>;
  return <>{list.map((a) => <ArrearsCard key={a.proposalId} a={a} />)}<p className="ds-hint">Approved runs never change. The tax on arrears is taken when they are paid.</p></>;
}

export function RecommendedBonuses() {
  const { userId } = useSession();
  const run = useDo(), [open, setOpen] = useState(null);
  const list = useData(() => bonusesFor(userId) ?? [], [userId]), month = firstOpenMonth();
  if (!list.length) return null;
  const columns = [
    { key: "name", label: "Person", sort: (r) => r.name, render: (r) => <span className="te-cell"><strong>{r.name}</strong>{r.cycle && <small>{r.cycle}</small>}</span> },
    { key: "range", label: "Approved", num: true, render: (r) => (r.low === null ? "—" : <span className="te-cell"><span>{r.low === r.high ? rupees(r.low) : `${rupees(r.low)} to ${rupees(r.high)}`}</span>{r.amount === null && <small>{`${r.percentFrom}% to ${r.percentTo}% of ${rupees(r.gross)} a month`}</small>}</span>) },
    { key: "item", label: "One-time item", render: (r) => (r.item ? <Tag dom={r.item.status === "paid" ? "money" : "approvals"}>{`${r.item.id}: ${ITEM_STATUS[r.item.status]}`}</Tag> : "None yet") },
    { key: "actions", label: "Actions", actions: true, render: (r) => (r.canAdd ? <button type="button" className="ds-btn ds-btn--sm ds-btn--primary" data-recommended={r.id} onClick={() => setOpen(r)}>Create one-time item</button> : null) },
  ];
  return (
    <>
      <Card id="recommended-card" title="Bonuses approved by HR" meta={plural(list.length, "bonus", "bonuses")}><Table bare tableId="recommended-table" columns={columns} rows={list} rowProps={(r) => ({ "data-recommendation": r.id })} /></Card>
      {open && <AskDialog id="recommended" size="sm" title={`Bonus for ${open.name}`} desc={`Someone else in Finance approves it, then ${monthWords(month)}'s run pays it.`} submitLabel="Send for approval" onClose={() => setOpen(null)}
        fields={[{ name: "amount", label: "Amount (₹)", required: true, value: String(open.low), hint: open.low === open.high ? "The amount HR approved." : `${rupees(open.low)} to ${rupees(open.high)}.` }]}
        run={(v) => addRecommendedBonus(userId, open.id, { amount: String(v.amount).trim() === "" ? NaN : Number(v.amount) })} onDone={(r) => run(r, "Sent for approval.")} />}
    </>
  );
}