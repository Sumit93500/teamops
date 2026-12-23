// PY2: the Payment tab of the payroll run page (pages/PayrollRun.jsx, docs/payroll-payment-settlement.md): who is paid, the bank files, and what came back. Finance and the Admin only.
// data/payroll-payments.js decides who may do what, makes the file and masks every account number; the full number is only ever inside the downloaded file.
import { useState } from "react";
import { PAY_STATE, makeBankFile, downloadBankFile, markPaid, markFilePaid, markFailed, holdPayment, releasePayment } from "../../../assets/js/data/payroll-payments.js";
import { monthWords } from "../../../assets/js/data/pay-inputs-store.js";
import { todayLocal } from "../../../assets/js/data/approvers.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { Card } from "../components/Layout.jsx";
import { StatStrip, StatCard } from "../components/Basics.jsx";
import { FilterBar, FilterSelect, FilterSearch } from "../components/Controls.jsx";
import Table from "../components/Table.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useSession } from "../data/hooks.js";
import { downloadFile } from "./impex.jsx";
import { AskDialog } from "./it.jsx";
import { Tag, useDo, dayOf, plural, rupees } from "./rec-parts.jsx";
import "../design/py1.css";
import "../design/py2.css";

const STATE_DOM = { "not-sent": "neutral", "in-file": "leave", paid: "money", failed: "alert", held: "tasks", nothing: "neutral", covered: "approvals" };
const ICON = { pay: "M3 7h18v10H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5", done: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M8 12l3 3 5-6", file: "M6 3h8l4 4v14H6zM14 3v4h4M9 13h6M9 17h6", stop: "M12 9v4M12 17h.01M12 3l9 16H3z" };
const sum = (list) => list.reduce((s, r) => s + r.amount, 0);
// what stands beside the state: the day, the reason, the file
function more(r) {
  if (r.state === "paid") return `On ${formatDay(r.paidOn, true)}, ${r.reference}`;
  if (r.state === "in-file") return r.fileId;
  if (r.state === "failed") return r.failedReason;
  if (r.state === "held") return r.heldReason;
  if (r.state === "covered") return r.coveredBy;
  return "";
}

// The question a payment action asks. what: { kind "paid" | "file" | "failed" | "hold", row?, file? }
function PayDialog({ what, month, last, onClose }) {
  const { userId } = useSession();
  const run = useDo();
  const { kind, row, file } = what, target = row ? `${row.name}, ${rupees(row.amount)}` : "";
  const paidFields = [{ name: "reference", label: "Bank reference", required: true, maxLength: 60, hint: "From the bank. It is never shown on a payslip." }, { name: "paidOn", label: "Paid on", kind: "date", required: true, value: todayLocal() }];
  const reason = [{ name: "reason", label: "Reason", kind: "textarea", required: true, maxLength: 200 }];
  const ASK = {
    paid: { title: "Mark as paid", desc: `${target}. This can't be undone.`, submitLabel: "Mark paid", fields: paidFields, run: (v) => markPaid(userId, month, [row.key], v), done: () => `${row.name} is marked paid.` },
    file: { title: `Mark ${file?.id} as paid`, desc: `Everyone still open in this file. This can't be undone.`, submitLabel: "Mark all paid", fields: paidFields, run: (v) => markFilePaid(userId, file.id, v), done: (r) => `${plural(r.count, "payment")} marked paid.${r.own ? " Someone else marks yours." : ""}` },
    failed: { title: "Mark as failed", desc: `${target}. It can go in the next file.`, submitLabel: "Mark failed", danger: true, fields: reason, run: (v) => markFailed(userId, month, row.key, v), done: () => `${row.name}'s payment is marked failed.` },
    hold: { title: "Hold this payment", desc: `${target}. It stays out of every file until you release it.${last ? " Nobody else is left to pay, so this finishes the run: its payments can't change after that." : ""}`, submitLabel: "Hold", danger: last, fields: reason, run: (v) => holdPayment(userId, month, row.key, v), done: () => `${row.name}'s payment is held.` },
  }[kind];
  return <AskDialog id="pay" size="sm" title={ASK.title} desc={ASK.desc} submitLabel={ASK.submitLabel} danger={ASK.danger} fields={ASK.fields} run={ASK.run} onDone={(r) => run(r, ASK.done(r))} onClose={onClose} />;
}

function FilesCard({ view, onMark }) {
  const { userId } = useSession();
  const run = useDo();
  const open = (f) => view.rows.filter((r) => r.state === "in-file" && r.fileId === f.id && !r.own).length;
  const again = async (f) => { const r = await downloadBankFile(userId, f.id); if (run(r, `${r.record?.id} downloaded again.`)) downloadFile({ name: r.name, mime: "text/csv;charset=utf-8", text: r.text }); };
  return (
    <Card id="pay-files" title="Bank files" meta={view.files.length ? plural(view.files.length, "file") : undefined}>
      {!view.files.length ? <p className="ds-hint">No file yet.</p> : (
        <div className="pp-scroll" tabIndex={0} role="region" aria-label="Bank files, scrolls sideways">
          <table className="pp-table" id="pay-files-table" data-export-exempt="the bank files of a run; each file downloads itself" data-filter-exempt="the bank files of a run; each file downloads itself">
            <thead><tr><th scope="col">File</th><th scope="col">Made</th><th scope="col" className="num">Payments</th><th scope="col" className="num">Total</th><th scope="col">Fingerprint</th><th scope="col">Actions</th></tr></thead>
            <tbody>
              {view.files.map((f) => (
                <tr key={f.id} data-file={f.id}>
                  <th scope="row">{f.id}</th>
                  <td><span className="te-cell"><span>{dayOf(f.at)}</span><small>{f.byName}</small></span></td>
                  <td className="num">{f.count}</td>
                  <td className="num">{rupees(f.total)}</td>
                  <td><code className="pp-hash" title={`SHA-256 ${f.hash}`}>{`${f.hash.slice(0, 12)}…`}</code></td>
                  <td><span className="rc-actions">
                    {open(f) > 0 && <button type="button" className="ds-btn ds-btn--sm ds-btn--primary" data-file-paid={f.id} onClick={() => onMark(f)}>Mark all paid</button>}
                    <button type="button" className="ds-btn ds-btn--sm" data-file-again={f.id} onClick={() => again(f)}>Download again</button>
                  </span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}

// view: paymentView(viewer, month)
export default function PaymentTab({ view }) {
  const { userId } = useSession();
  const run = useDo(), confirm = useConfirm();
  const [ask, setAsk] = useState(null), [busy, setBusy] = useState(false), [f, setF] = useState({ q: "", state: "" });
  const { month, rows, ready, noBank, paid } = view;
  const failed = rows.filter((r) => r.state === "failed"), held = rows.filter((r) => r.state === "held"), salaries = rows.filter((r) => r.kind === "salary"), openLeft = salaries.filter((r) => !["paid", "held", "nothing", "covered"].includes(r.state));
  const make = async () => {
    const left = noBank.length ? `\n${plural(noBank.length, "person is", "people are")} left out: no full bank details.` : "";
    if (!(await confirm({ message: `Make a bank file for ${plural(ready.count, "payment")}, ${rupees(ready.total)}?\nIt holds full account numbers. Keep it safe, and delete it once the bank has it.${left}`, confirmLabel: "Make and download" }))) return;
    setBusy(true);
    const r = await makeBankFile(userId, month);
    setBusy(false);
    if (run(r, `${r.record?.id} made: ${plural(r.record?.count ?? 0, "payment")}, ${rupees(r.record?.total ?? 0)}.`)) downloadFile({ name: r.name, mime: "text/csv;charset=utf-8", text: r.text });
  };
  const shown = rows.filter((r) => (!f.state || r.state === f.state) && (!f.q || r.name.toLowerCase().includes(f.q.toLowerCase())));
  const columns = [
    { key: "name", label: "Person", sort: (r) => r.name, render: (r) => <span className="te-cell"><strong>{r.name}</strong>{r.kind === "settlement" && <small>{`Settlement ${r.key}`}</small>}</span> },
    { key: "amount", label: "Net pay", num: true, sort: (r) => r.amount, render: (r) => <span className="pi-amount">{rupees(r.amount)}</span> },
    { key: "state", label: "Payment", sort: (r) => PAY_STATE[r.state], render: (r) => <span className="te-cell pp-state"><Tag dom={STATE_DOM[r.state]} data-state={r.state}>{PAY_STATE[r.state]}</Tag>{more(r) && <small>{more(r)}</small>}</span> },
    { key: "bank", label: "Bank account", render: (r) => <span className="te-cell"><span>{r.bank.masked ?? "None"}</span>{!r.bank.ok && <small className="pi-missed">{r.bank.why}</small>}</span> },
    { key: "actions", label: "Actions", actions: true, render: (r) => (r.mayMark || r.mayHold || r.mayRelease ? (
      <span className="rc-actions">
        {r.mayMark && <button type="button" className="ds-btn ds-btn--sm ds-btn--primary" data-paid={r.key} aria-label={`Mark ${r.name} paid`} onClick={() => setAsk({ kind: "paid", row: r })}>Paid</button>}
        {r.mayMark && <button type="button" className="ds-btn ds-btn--sm" data-failed={r.key} aria-label={`Mark ${r.name} failed`} onClick={() => setAsk({ kind: "failed", row: r })}>Failed</button>}
        {r.mayHold && <button type="button" className="ds-btn ds-btn--sm" data-hold={r.key} aria-label={`Hold ${r.name}'s payment`} onClick={() => setAsk({ kind: "hold", row: r })}>Hold</button>}
        {r.mayRelease && <button type="button" className="ds-btn ds-btn--sm" data-release={r.key} aria-label={`Release ${r.name}'s payment`} onClick={() => run(releasePayment(userId, month, r.key), `${r.name} can go in the next file.`)}>Release</button>}
      </span>) : r.own && r.state === "in-file" ? <small>Someone else marks yours</small> : null) },
  ];
  const states = [...new Set(rows.map((r) => r.state))];
  return (
    <div className="ds-stack" id="run-payment">
      <StatStrip label="Payment">
        <StatCard icon={ICON.pay} dom="money" id="pp-total" label="To pay" value={rupees(view.total.total)} note={plural(view.total.count, "payment")} />
        <StatCard icon={ICON.done} dom="approvals" id="pp-paid" label="Paid" value={rupees(view.paidSoFar.total)} note={`${view.paidSoFar.count} of ${view.total.count}`} ring={view.total.count ? view.paidSoFar.count / view.total.count : 0} />
        <StatCard icon={ICON.file} dom="leave" id="pp-ready" label="Ready for a file" value={rupees(ready.total)} note={plural(ready.count, "payment")} />
        <StatCard icon={ICON.stop} dom="alert" id="pp-stuck" label="Failed or held" value={String(failed.length + held.length)} note={failed.length + held.length ? rupees(sum([...failed, ...held])) : ""} />
      </StatStrip>
      {paid ? <p className="pi-advice" id="pay-locked" data-dom="money">{`${monthWords(month)} is paid, so its salaries can't change any more. Put a correction in a later month as a one-time item.`}</p> : null}
      <Card id="pay-people" title="Payments" meta={plural(rows.length, "payment")}
        actions={<button type="button" className="ds-btn ds-btn--primary" id="pay-make" disabled={busy || ready.count === 0} aria-describedby={ready.count === 0 ? "pay-why-not" : undefined} onClick={make}>Make a bank file</button>}
        footer={<span className="ds-card__meta">A file takes everyone not sent or failed who has full bank details. Nobody marks their own pay.</span>}>
        {ready.count === 0 && openLeft.length > 0 && <p className="ds-hint" id="pay-why-not">{openLeft.some((r) => r.state === "in-file") ? "Everyone who can be paid is in a file." : "Nobody left has full bank details."}</p>}
        <FilterBar label="Filter payments" active={Boolean(f.q || f.state)} onClearAll={() => setF({ q: "", state: "" })}>
          <FilterSearch label="Find" placeholder="Name" value={f.q} onChange={(q) => setF({ ...f, q })} />
          <FilterSelect label="Payment" value={f.state} onChange={(state) => setF({ ...f, state })} options={states.map((s) => ({ value: s, label: PAY_STATE[s] }))} />
        </FilterBar>
        <Table bare tableId="payments-table" columns={columns} rows={shown} rowKey={(r) => r.key} rowProps={(r) => ({ "data-payment": r.key })} empty="Nobody matches." />
      </Card>
      {noBank.length > 0 && (
        <Card id="pay-no-bank" title="No bank details" meta={plural(noBank.length, "person", "people")}>
          <ul className="pp-left">{noBank.map((p) => <li key={p.key}><strong>{p.name}</strong><span>{p.why}</span></li>)}</ul>
          <p className="ds-hint">They can't go in a file. Each person changes theirs on My profile, or HR does.</p>
        </Card>
      )}
      <FilesCard view={view} onMark={(file) => setAsk({ kind: "file", file })} />
      {ask && <PayDialog what={ask} month={month} last={ask.row?.kind === "salary" && openLeft.length === 1} onClose={() => setAsk(null)} />}
    </div>
  );
}