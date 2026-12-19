// Petty cash (TE1): the app's own page at /pages/finance/petty-cash.html, in the sidebar's Money group. Finance (pettycash:view) sees every
// fund, and with pettycash:manage sets funds up, approves vouchers above the cap and tops funds up to their float; a fund's custodian sees
// their own fund and records vouchers, asks for a top-up and counts the cash each month. data/petty-cash.js decides everything; every
// change is audited; the vouchers export as a file through the existing export (data/export-records.js "pettycash").
import { useState } from "react";
import { getAllDepartments } from "../../../assets/js/data/store.js";
import { getOffices } from "../../../assets/js/data/offices-store.js";
import { fundsVisibleTo, vouchersOf, topupsOf, countsOf, balanceOf, lowMarkOf, fundScopeWords, setFund, recordVoucher, decideVoucher, askTopup, decideTopup, reconcile, countedIn,
  vouchersWaiting, topupsWaiting, mayManagePetty, mayViewAllPetty, mayOpenPetty, isCustodian, custodianChoices, VOUCHER_CATEGORIES } from "../../../assets/js/data/petty-cash.js";
import { expenseSettings } from "../../../assets/js/data/expense-settings.js";
import { budgetFlagFor } from "../../../assets/js/data/budgets.js";
import { formatDay, nameOf } from "../../../assets/js/ui/leave-view.js";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { PETTY_CASH } from "../routes.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { Field, Input, Select, TextArea } from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import Modal from "../components/Modal.jsx";
import { useToast } from "../ui/Toast.jsx";
import { useDecision, DecisionButtons } from "../components/Decision.jsx";
import { ExportDialog } from "../ui/impex.jsx";
import { rupees } from "../ui/payroll.jsx";
import { Flag } from "../ui/travel.jsx";
import "../design/travel.css";
import { StatusPill } from "../components/StatusPill.jsx";

const today = () => officeNow().date;
const STATUS = { recorded: ["Recorded", "success"], "waiting-finance": ["Waiting for Finance", "info"], rejected: ["Rejected", "danger"] };
const TOP = { pending: ["Waiting for Finance", "info"], approved: ["Topped up", "success"], rejected: ["Refused", "danger"] };

function FundForm({ fund, onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const [f, setF] = useState(fund ? { name: fund.name, scope: fund.scope, code: fund.code, float: String(fund.float), custodianId: fund.custodianId, lowPct: String(fund.lowPct) }
    : { name: "", scope: "department", code: "", float: "", custodianId: "", lowPct: String(expenseSettings().pettyLowPct) });
  const [error, setError] = useState(null);
  const err = (k) => (error?.field === k ? error.error : null);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value, ...(k === "scope" ? { code: "" } : {}) }); setError(null); };
  const save = (e) => {
    e.preventDefault();
    const r = setFund(userId, { ...(fund ? { id: fund.id } : {}), ...f, lowPct: Number(f.lowPct) });
    if (!r.ok) { setError(r); if (!r.field) toast(r.error, "danger"); document.getElementById(`fund-${r.field}`)?.focus(); return; }
    bump(); toast(fund ? "Fund saved." : `Fund ${r.record.id} set up with ${rupees(r.record.float)}.`, "success"); onDone();
  };
  const places = f.scope === "department" ? getAllDepartments().map((d) => [d.code, d.name]) : getOffices().map((o) => [o.id, o.name]);
  return (
    <form id="fund-form" className="ds-form-grid" noValidate onSubmit={save}>
      <Field id="fund-name" label="Name" required full error={err("name")}><Input id="fund-name" type="text" maxLength={60} value={f.name} error={err("name")} onChange={set("name")} /></Field>
      <Field id="fund-scope" label="For" required error={err("scope")}><Select id="fund-scope" value={f.scope} onChange={set("scope")} options={[["department", "A department"], ["office", "An office"]]} /></Field>
      <Field id="fund-code" label={f.scope === "department" ? "Department" : "Office"} required error={err("code")}><Select id="fund-code" value={f.code} placeholder="Choose" error={err("code")} onChange={set("code")} options={places} /></Field>
      <Field id="fund-float" label="Float (₹)" required hint="What the fund is topped up to" error={err("float")}><Input id="fund-float" type="text" inputMode="numeric" value={f.float} error={err("float")} onChange={set("float")} /></Field>
      <Field id="fund-lowPct" label="Low mark (% of the float)" hint="A top-up is asked for by itself there" error={err("lowPct")}><Input id="fund-lowPct" type="text" inputMode="numeric" value={f.lowPct} error={err("lowPct")} onChange={set("lowPct")} /></Field>
      <Field id="fund-custodianId" label="Custodian" required full error={err("custodianId")}><Select id="fund-custodianId" value={f.custodianId} placeholder="Choose" error={err("custodianId")} onChange={set("custodianId")} options={custodianChoices().map((u) => [u.id, u.name])} /></Field>
    </form>
  );
}

function VoucherForm({ fund, onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const cap = expenseSettings().pettyCap;
  const [f, setF] = useState({ date: today(), category: "", amount: "", note: "", receipt: "" });
  const [error, setError] = useState(null);
  const err = (k) => (error?.field === k ? error.error : null);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setError(null); };
  const save = (e) => {
    e.preventDefault();
    const r = recordVoucher(userId, fund.id, f);
    if (!r.ok) { setError(r); if (!r.field) toast(r.error, "danger"); document.getElementById(`voucher-${r.field}`)?.focus(); return; }
    bump();
    const flag = budgetFlagFor("voucher", r.record.id);
    toast(`${r.record.id} ${r.record.status === "waiting-finance" ? `is above ${rupees(cap)}: it waits for Finance's approval.` : "recorded."}${r.topup ? " The fund is low: a top-up is asked for." : ""}${flag ? ` ${flag.words}.` : ""}`, "success");
    onDone();
  };
  return (
    <form id="voucher-form" className="ds-form-grid" noValidate onSubmit={save}>
      <Field id="voucher-date" label="Date" required error={err("date")}><Input id="voucher-date" type="date" max={today()} value={f.date} error={err("date")} onChange={set("date")} /></Field>
      <Field id="voucher-category" label="Category" required error={err("category")}><Select id="voucher-category" value={f.category} placeholder="Choose" error={err("category")} onChange={set("category")} options={Object.entries(VOUCHER_CATEGORIES)} /></Field>
      <Field id="voucher-amount" label="Amount (₹)" required hint={`Above ${rupees(cap)} needs Finance's approval first`} error={err("amount")}><Input id="voucher-amount" type="text" inputMode="numeric" value={f.amount} error={err("amount")} onChange={set("amount")} /></Field>
      <Field id="voucher-receipt" label="Receipt" hint="What the bill is called, for example bill-118.pdf"><Input id="voucher-receipt" type="text" maxLength={80} value={f.receipt} onChange={set("receipt")} /></Field>
      <Field id="voucher-note" label="What it was for" required full error={err("note")}><TextArea id="voucher-note" rows={2} maxLength={200} value={f.note} error={err("note")} onChange={set("note")} /></Field>
    </form>
  );
}

function CountForm({ fund, onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const book = balanceOf(fund.id);
  const [f, setF] = useState({ date: today(), counted: "", note: "" });
  const [error, setError] = useState(null);
  const err = (k) => (error?.field === k ? error.error : null);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setError(null); };
  const diff = /^\d+$/.test(f.counted) ? Number(f.counted) - book : null;
  const save = (e) => {
    e.preventDefault();
    const r = reconcile(userId, fund.id, f);
    if (!r.ok) { setError(r); if (!r.field) toast(r.error, "danger"); document.getElementById(`count-${r.field}`)?.focus(); return; }
    bump(); toast(r.record.difference === 0 ? "Counted: the cash matches the book." : `Counted: ${rupees(Math.abs(r.record.difference))} ${r.record.difference < 0 ? "short" : "over"}, noted.`, "success"); onDone();
  };
  return (
    <form id="count-form" className="ds-form-grid" noValidate onSubmit={save}>
      <p className="form-field--full te-sum" id="count-book">{`The book says ${rupees(book)}.`}{diff !== null && diff !== 0 && ` The count is ${rupees(Math.abs(diff))} ${diff < 0 ? "short" : "over"}: say why.`}</p>
      <Field id="count-date" label="Counted on" required error={err("date")}><Input id="count-date" type="date" max={today()} value={f.date} error={err("date")} onChange={set("date")} /></Field>
      <Field id="count-counted" label="Cash counted (₹)" required error={err("counted")}><Input id="count-counted" type="text" inputMode="numeric" value={f.counted} error={err("counted")} onChange={set("counted")} /></Field>
      <Field id="count-note" label="Note" full hint="Needed when the count differs from the book" error={err("note")}><TextArea id="count-note" rows={2} maxLength={200} value={f.note} error={err("note")} onChange={set("note")} /></Field>
    </form>
  );
}

const VOUCHER_FLOW = {
  decide: (id, actorUserId, _role, action, note) => decideVoucher(actorUserId, id, action === "approve" ? "approve" : "reject", note ?? ""),
  describe: (v) => `${v.id}: ${rupees(v.amount)} ${VOUCHER_CATEGORIES[v.category] ?? v.category}, ${v.note}`,
  noteId: "voucher-note-reject",
  labels: { title: "Reject the voucher", placeholder: "The custodian sees this", question: "Approve this voucher?", approved: "Voucher approved: taken from the fund.", rejected: "Voucher rejected." },
};
const TOPUP_FLOW = {
  decide: (id, actorUserId, _role, action, note) => decideTopup(actorUserId, id, action === "approve" ? "approve" : "reject", note ?? ""),
  describe: (t) => `${t.id}: top up ${t.fundName} to its float`,
  noteId: "topup-note",
  labels: { title: "Refuse the top-up", placeholder: "The custodian sees this", question: "Top the fund up to its float?", approved: (r) => `Topped up: the fund holds ${rupees(r.balance)} again.`, rejected: "Top-up refused." },
};

function FundCard({ fund, me, finance, onOpen }) {
  const toast = useToast();
  const book = balanceOf(fund.id), low = book <= lowMarkOf(fund), month = today().slice(0, 7);
  const vouchers = vouchersOf(fund.id).reverse(), tops = topupsOf(fund.id).reverse(), counts = countsOf(fund.id).reverse();
  const keeper = isCustodian(me, fund);
  const ask = () => { const r = askTopup(me, fund.id); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast("Top-up asked for: Finance tops the fund up to its float.", "success"); };
  const vcols = [
    { key: "id", label: "Voucher", render: (v) => <span className="te-cell"><strong>{v.id}</strong><small>{formatDay(v.date)}</small></span> },
    { key: "what", label: "What", render: (v) => <span className="te-cell"><span>{VOUCHER_CATEGORIES[v.category]}</span><small>{v.note}</small></span> },
    { key: "amount", label: "Amount", num: true, render: (v) => rupees(v.amount) },
    { key: "status", label: "Status", render: (v) => { const b = v.status === "recorded" ? budgetFlagFor("voucher", v.id) : null; return <span className="te-chips"><StatusPill value={v.status} keep><Pill tone={STATUS[v.status][1]}>{STATUS[v.status][0]}</Pill></StatusPill>{b && <Flag kind="danger" title={b.words}>Over budget</Flag>}</span>; } },
  ];
  return (
    <Card id={`fund-${fund.id}`} title={fund.name} meta={fundScopeWords(fund)}
      actions={<span className="te-actions">
        {keeper && fund.active && <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" data-voucher-new={fund.id} onClick={() => onOpen({ kind: "voucher", fund })}>Record a voucher</button>}
        {keeper && fund.active && <button type="button" className="ds-btn ds-btn--sm" data-topup-ask={fund.id} onClick={ask}>Ask for a top-up</button>}
        {(keeper || finance) && fund.active && <button type="button" className="ds-btn ds-btn--sm" data-count={fund.id} onClick={() => onOpen({ kind: "count", fund })}>Count the cash</button>}
        {finance && <button type="button" className="ds-btn ds-btn--sm" data-fund-edit={fund.id} onClick={() => onOpen({ kind: "fund", fund })}>Edit</button>}
      </span>}>
      <div className="te-fund__money">
        <span className="te-fund__book" data-book={fund.id}>{rupees(book)}</span>
        <span>{`of ${rupees(fund.float)} float; custodian ${nameOf(fund.custodianId)}`}</span>
        {low && <Flag kind="danger" title={`At or below its low mark of ${rupees(lowMarkOf(fund))} (${fund.lowPct}%)`}>Low</Flag>}
        {!countedIn(fund.id, month) && <Flag title="No count recorded this month">Not counted this month</Flag>}
        {!fund.active && <Pill>Closed</Pill>}
      </div>
      <div className="te-bar" data-low={String(low)} aria-hidden="true"><span style={{ width: `${Math.max(0, Math.min(100, Math.round((book / fund.float) * 100)))}%` }} /></div>
      <Table bare columns={vcols} rows={vouchers} rowKey={(v) => v.id} empty="No vouchers yet." tableId={`vouchers-${fund.id}`} pageSize={5} />
      {tops.length > 0 && <p className="te-lead" data-topups={fund.id}>{`Top-ups: ${tops.slice(0, 3).map((t) => `${t.id} ${TOP[t.status][0].toLowerCase()}${t.amount ? ` (${rupees(t.amount)})` : ""}`).join("; ")}`}</p>}
      {counts.length > 0 && <p className="te-lead" data-counts={fund.id}>{`Last count ${formatDay(counts[0].date)}: ${rupees(counts[0].counted)} against the book's ${rupees(counts[0].book)}${counts[0].difference ? ` (${counts[0].note})` : ", matching"}.`}</p>}
    </Card>
  );
}

function Content() {
  const { userId } = useSession();
  const toast = useToast();
  const [open, setOpen] = useState(null);   // { kind: "fund" | "voucher" | "count", fund? } | "export"
  const voucherFlow = useDecision(VOUCHER_FLOW), topupFlow = useDecision(TOPUP_FLOW);
  const d = useData(() => {
    const finance = mayManagePetty(userId);
    const funds = fundsVisibleTo(userId);
    const names = new Map(funds.map((f) => [f.id, f.name]));
    return { funds, finance, all: mayViewAllPetty(userId), vouchers: finance ? vouchersWaiting().map((v) => ({ ...v, fundName: names.get(v.fundId) ?? v.fundId })) : [],
      tops: finance ? topupsWaiting().map((t) => ({ ...t, fundName: names.get(t.fundId) ?? t.fundId, book: balanceOf(t.fundId), float: funds.find((f) => f.id === t.fundId)?.float ?? 0 })) : [] };
  }, [userId]);
  const close = () => setOpen(null);
  const waitCols = [
    { key: "id", label: "Voucher", render: (v) => <span className="te-cell"><strong>{v.id}</strong><small>{`${v.fundName}, ${formatDay(v.date)}`}</small></span> },
    { key: "what", label: "What", render: (v) => <span className="te-cell"><span>{VOUCHER_CATEGORIES[v.category]}</span><small>{v.note}</small></span> },
    { key: "amount", label: "Amount", num: true, render: (v) => rupees(v.amount) },
    { key: "by", label: "By", render: (v) => nameOf(v.by) },
    { key: "actions", label: "Actions", actions: true, render: (v) => <DecisionButtons permission="pettycash:manage" onReject={() => voucherFlow.reject(v)} onApprove={() => voucherFlow.approve(v)} /> },
  ];
  const topCols = [
    { key: "id", label: "Top-up", render: (t) => <span className="te-cell"><strong>{t.id}</strong><small>{t.fundName}</small></span> },
    { key: "why", label: "Why", render: (t) => (t.why === "low" ? "At its low mark" : `Asked by ${nameOf(t.askedBy)}`) },
    { key: "add", label: "Adds", num: true, render: (t) => rupees(Math.max(0, t.float - t.book)) },
    { key: "actions", label: "Actions", actions: true, render: (t) => <DecisionButtons permission="pettycash:manage" labels={["Refuse", "Top up"]} onReject={() => topupFlow.reject(t)} onApprove={() => topupFlow.approve(t)} /> },
  ];
  const TITLES = { fund: open?.fund ? `Edit ${open.fund.name}` : "Set up a fund", voucher: `Record a voucher: ${open?.fund?.name ?? ""}`, count: `Count the cash: ${open?.fund?.name ?? ""}` };
  return (
    <>
      <PageHeader title="Petty cash" subtitle={d.all ? "Every fund: its book, vouchers, top-ups and counts" : "The fund you keep"}
        actions={<span className="te-actions">
          {d.all && <button type="button" className="ds-btn" id="petty-export" onClick={() => setOpen("export")}>Export vouchers</button>}
          {d.finance && <button type="button" className="ds-btn ds-btn--primary" id="fund-new" onClick={() => setOpen({ kind: "fund" })}>Set up a fund</button>}
        </span>} />
      <div className="ds-stack">
        {d.finance && (d.vouchers.length > 0 || d.tops.length > 0) && (
          <>
            {d.vouchers.length > 0 && <Card id="petty-vouchers-waiting" title="Vouchers above the cap" meta={`${d.vouchers.length} waiting`}><Table bare columns={waitCols} rows={d.vouchers} rowKey={(v) => v.id} tableId="petty-wait-table" /></Card>}
            {d.tops.length > 0 && <Card id="petty-topups-waiting" title="Top-ups asked for" meta={`${d.tops.length} waiting`}><Table bare columns={topCols} rows={d.tops} rowKey={(t) => t.id} tableId="petty-top-table" /></Card>}
          </>
        )}
        {d.funds.length === 0 ? <Card id="petty-none" title="No funds yet"><p className="te-lead">{d.finance ? "Set up a fund for an office or a department: its float, its custodian and its low mark." : "No fund is kept by you."}</p></Card>
          : <div className="te-funds" id="petty-funds">{d.funds.map((f) => <FundCard key={f.id} fund={f} me={userId} finance={d.finance} onOpen={setOpen} />)}</div>}
      </div>
      <Modal open={Boolean(open && open !== "export")} onClose={close} id="petty-modal" title={open && open !== "export" ? TITLES[open.kind] : ""}
        footer={<><button type="button" className="ds-btn" onClick={close}>Cancel</button><button type="submit" form={`${open?.kind}-form`} className="ds-btn ds-btn--primary" id="petty-save">Save</button></>}>
        {open?.kind === "fund" && <FundForm fund={open.fund} onDone={close} />}
        {open?.kind === "voucher" && <VoucherForm fund={open.fund} onDone={close} />}
        {open?.kind === "count" && <CountForm fund={open.fund} onDone={close} />}
      </Modal>
      {open === "export" && <ExportDialog open onClose={close} module="pettycash" userId={userId} matching={null} total={0} filters="" title="Export petty cash vouchers" sensitiveColumns={false}
        range={{ from: `${today().slice(0, 8)}01`, to: today(), max: "At most a year." }} onDone={(r) => toast(`Downloaded ${r.name} (${r.rows} ${r.rows === 1 ? "row" : "rows"}).`, "success")} />}
      {voucherFlow.modal}
      {topupFlow.modal}
    </>
  );
}

export default function PettyCash() {
  const { userId } = useSession();
  return <OwnPage page={PETTY_CASH} title="Petty cash" allowed={mayOpenPetty(userId)}><Content /></OwnPage>;
}