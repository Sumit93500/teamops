// TE1: travel and expenses in the app (docs/travel-expenses.md). The data layer decides everything (data/travel.js, data/advances.js,
// data/mileage.js, data/expense-settings.js, data/budgets.js); these only draw it.
//   TRIP_FLOW / ADVANCE_FLOW   a trip or an advance waiting for this person (the Approvals inbox, the card, the bell): the resolver's approver,
//                              then Finance
//   TripsTab / AdvancesTab     the Claim expense page's tabs: your trips (ask for one, cancel before it starts, close after), your advances
//                              (ask for one; the ledger: issued, settled, balance); Finance also pays out and records money given back
//   ClaimExtras                the claim form's kind (an expense, mileage or fuel), its trip and advance, the estimate against the claimed
//   SettingsCard               the travel and expense settings (Finance, Admin): editable defaults, not legal figures
// Flags never stop anything: "Above policy", "Over estimate" and "Over budget" are shown with their figures.
import { TallyButton } from "./tally.jsx";   // TL1
import { useState } from "react";
import { getUser } from "../../../assets/js/data/store.js";
import { requestTrip, decideTrip, cancelTrip, closeTrip, mayCloseTrip, tripsFor, getTrip, tripStatus, policyFlags, claimedAgainst, estimateOf, tripDays, needsFinance,
  claimableTrips, mayRequestTrip, LINE_KEYS, LINE_WORDS, TRIP_STATUS } from "../../../assets/js/data/travel.js";
import { requestAdvance, decideAdvance, cancelAdvance, payAdvance, recordRecovery, advancesFor, allAdvances, getAdvance, settlementOf, ledgerOf, openAdvancesOf,
  mayManageAdvances, mayRequestAdvance, ADVANCE_STATUS, STATE_WORDS, PAY_MODES } from "../../../assets/js/data/advances.js";
import { expenseSettings, setExpenseSettings, mayChangeExpenseSettings, TRAVEL_MODES, MODE_WORDS, TIERS } from "../../../assets/js/data/expense-settings.js";
import { VEHICLES, mileageAmount, fuelInMonth } from "../../../assets/js/data/mileage.js";
import { budgetFlagFor } from "../../../assets/js/data/budgets.js";
import { formatDay, nameOf } from "../../../assets/js/ui/leave-view.js";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { Card, Pill } from "../components/Layout.jsx";
import { Field, Input, Select, TextArea, Kv } from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import Modal from "../components/Modal.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "./Toast.jsx";
import { rupees } from "./payroll.jsx";
import { Link } from "react-router-dom";
import { recoveryView } from "../../../assets/js/data/advance-recovery.js";   // PY1
import { monthWords } from "../../../assets/js/data/pay-inputs-store.js";
import { pageUrl, PAYROLL_INPUTS } from "../routes.js";
import "../design/travel.css";
import { StatusPill } from "../components/StatusPill.jsx";
import { Select as KitSelect } from "../components/Kit.jsx";   // RD2 (addendum 3): the one field select

const today = () => officeNow().date;
const datesOf = (t) => (t.start === t.end ? formatDay(t.start) : `${formatDay(t.start)} to ${formatDay(t.end)}`);
const TRIP_TONE = { "waiting-manager": "info", "waiting-finance": "info", approved: "success", "in-trip": "success", closed: "", rejected: "danger", cancelled: "" };
const ADV_TONE = { "waiting-manager": "info", "waiting-finance": "info", approved: "warning", paid: "success", rejected: "danger", cancelled: "" };
const STATE_TONE = { "not-paid": "", open: "info", "to-recover": "warning", settled: "success" };
// a flag chip: the words, the figures in its title
export const Flag = ({ kind = "warning", children, title, id }) => <span className="te-flag" data-tone={kind} title={title} id={id}>{children}</span>;

// ---------- the inbox and the card ----------
export const tripTitle = (t) => `Trip: ${nameOf(t.userId)}`;
export function tripDetails(t) {
  const flags = policyFlags(t);
  return `${t.from} to ${t.to}, ${datesOf(t)}, estimate ${rupees(estimateOf(t))}${t.advance ? `, advance ${rupees(t.advance)}` : ""}${t.status === "waiting-finance" ? ", Finance stage" : ""}${flags.length ? `. Above policy: ${flags.map((f) => f.code).join(", ")}` : ""}`;
}
export const tripItem = (id) => { const t = getTrip(id); return t ? { ...t, status: t.status.startsWith("waiting") ? "pending" : t.status } : null; };
export const tripRows = (t) => {
  const flags = policyFlags(t);
  return [["Purpose", t.purpose], ["Where", `${t.from} to ${t.to}`], ["Dates", `${datesOf(t)} (${tripDays(t)} ${tripDays(t) === 1 ? "day" : "days"})`], ["Travel by", MODE_WORDS[t.mode] ?? t.mode],
    ["Estimate", `${rupees(estimateOf(t))}: ${LINE_KEYS.filter((k) => t.lines[k]).map((k) => `${LINE_WORDS[k]} ${rupees(t.lines[k])}`).join(", ")}`],
    ...(t.advance ? [["Advance", rupees(t.advance)]] : []), ["Stage", t.status === "waiting-finance" ? "Finance" : needsFinance(t) ? "Manager, then Finance" : "Manager"],
    ...(flags.length ? [["Above policy", flags.map((f) => f.words).join(". ")]] : [])];
};
export const TRIP_FLOW = {
  decide: (id, actorUserId, _role, action, note) => decideTrip(id, actorUserId, action === "approve" ? "approve" : "reject", note ?? ""),
  describe: (t) => `${nameOf(t.userId)}: ${t.purpose}, ${t.from} to ${t.to}, ${datesOf(t)}, estimate ${rupees(estimateOf(t))}`,
  noteId: "trip-note",
  labels: { title: "Reject the trip", placeholder: "The employee sees this", question: "Approve this trip?", rejected: "Trip rejected.",
    approved: (r) => (r.record.status === "waiting-finance" ? "Approved. It goes to Finance next." : r.record.advanceId ? "Trip approved. Its advance waits for Finance's payout." : "Trip approved.") },
};
export const advanceTitle = (a) => `Advance: ${nameOf(a.userId)}`;
export const advanceDetails = (a) => `${rupees(a.amount)}: ${a.reason}${a.tripId ? ` (${a.tripId})` : ""}${a.status === "waiting-finance" ? ", Finance stage" : ""}`;
export const advanceItem = (id) => { const a = getAdvance(id); return a ? { ...a, status: a.status.startsWith("waiting") ? "pending" : a.status } : null; };
export const advanceRows = (a) => [["Amount", rupees(a.amount)], ["Reason", a.reason], ...(a.tripId ? [["Trip", a.tripId]] : []), ["Stage", a.status === "waiting-finance" ? "Finance" : "Manager, then Finance"],
  ["Their advances", (() => { const l = ledgerOf(a.userId); return `Issued ${rupees(l.issued)}, settled ${rupees(l.settled)}, still out ${rupees(l.balance)}`; })()]];
export const ADVANCE_FLOW = {
  decide: (id, actorUserId, _role, action, note) => decideAdvance(id, actorUserId, action === "approve" ? "approve" : "reject", note ?? ""),
  describe: (a) => `${nameOf(a.userId)}: advance of ${rupees(a.amount)} (${a.reason})`,
  noteId: "advance-note",
  labels: { title: "Reject the advance", placeholder: "The employee sees this", question: "Approve this advance?", rejected: "Advance rejected.",
    approved: (r) => (r.record.status === "waiting-finance" ? "Approved. It goes to Finance next." : "Advance approved. Record the payout on Claim expense, Advances.") },
};

// ---------- the trip form ----------
function TripForm({ onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const s = expenseSettings();
  const [f, setF] = useState({ purpose: "", from: "", to: "", start: "", end: "", mode: s.modes[0] ?? "train", lines: { travel: "", stay: "", allowance: "", other: "" }, advance: "" });
  const [error, setError] = useState(null);
  const err = (k) => (error?.field === k ? error.error : null);
  const set = (k) => (e) => { setF((x) => ({ ...x, [k]: e.target.value })); setError(null); };
  const setLine = (k) => (e) => { setF((x) => ({ ...x, lines: { ...x.lines, [k]: e.target.value } })); setError(null); };
  const draft = { ...f, lines: Object.fromEntries(LINE_KEYS.map((k) => [k, Number(f.lines[k]) || 0])) };
  const est = estimateOf(draft);
  const flags = f.start && f.end && f.end >= f.start && f.to ? policyFlags(draft) : [];
  const save = (e) => {
    e.preventDefault();
    const r = requestTrip(userId, f);
    if (!r.ok) { setError(r); document.getElementById(`trip-${r.field ?? "purpose"}`)?.focus(); return; }
    bump();
    toast(`Trip ${r.record.id} sent: it goes to ${needsFinance(r.record) ? "your manager, then Finance" : "your manager"}.${r.flags.length ? " Some lines are above the policy: they are flagged, not refused." : ""}`, "success");
    onDone();
  };
  return (
    <form id="trip-form" className="ds-stack" noValidate onSubmit={save}>
      <div className="ds-form-grid">
        <Field id="trip-purpose" label="Purpose" required full error={err("purpose")}><Input id="trip-purpose" type="text" maxLength={120} value={f.purpose} error={err("purpose")} onChange={set("purpose")} /></Field>
        <Field id="trip-from" label="From (city)" required error={err("from")}><Input id="trip-from" type="text" maxLength={40} value={f.from} error={err("from")} onChange={set("from")} /></Field>
        <Field id="trip-to" label="To (city)" required error={err("to")}><Input id="trip-to" type="text" maxLength={40} value={f.to} error={err("to")} onChange={set("to")} /></Field>
        <Field id="trip-start" label="Start" required error={err("start")}><Input id="trip-start" type="date" min={today()} value={f.start} error={err("start")} onChange={set("start")} /></Field>
        <Field id="trip-end" label="End" required error={err("end")}><Input id="trip-end" type="date" min={f.start || today()} value={f.end} error={err("end")} onChange={set("end")} /></Field>
        <Field id="trip-mode" label="Travel by" required error={err("mode")}>
          <Select id="trip-mode" value={f.mode} error={err("mode")} onChange={set("mode")} options={TRAVEL_MODES.map((m) => [m, `${MODE_WORDS[m]}${s.modes.includes(m) ? "" : " (above policy)"}`])} />
        </Field>
        {LINE_KEYS.map((k) => (
          <Field key={k} id={`trip-line-${k}`} label={`${LINE_WORDS[k]} (₹)`} error={err(`line-${k}`)}>
            <Input id={`trip-line-${k}`} type="text" inputMode="numeric" value={f.lines[k]} error={err(`line-${k}`)} onChange={setLine(k)} />
          </Field>
        ))}
        <Field id="trip-advance" label="Advance (₹), optional" hint="Paid by Finance before you go; set against your claims after" error={err("advance")}>
          <Input id="trip-advance" type="text" inputMode="numeric" value={f.advance} error={err("advance")} onChange={set("advance")} />
        </Field>
      </div>
      <p className="te-sum" id="trip-estimate" role="status">{`Estimate ${rupees(est)}. ${est > s.financeLimit || Number(f.advance) > 0 ? "Your manager, then Finance decides it." : "Your manager decides it."}`}</p>
      {flags.length > 0 && <ul className="te-flags" id="trip-policy">{flags.map((x) => <li key={x.code}><Flag title={x.words}>Above policy</Flag> {x.words}</li>)}</ul>}
    </form>
  );
}

// ---------- Trips ----------
export function TripsTab() {
  const { userId } = useSession();
  const toast = useToast();
  const confirm = useConfirm();
  const [open, setOpen] = useState(false);
  const d = useData(() => ({ trips: tripsFor(userId).reverse().map((t) => ({ ...t, shown: tripStatus(t), flags: policyFlags(t), against: claimedAgainst(t), budget: budgetFlagFor("trip", t.id) })), may: mayRequestTrip(userId), today: today() }), [userId]);
  const cancel = async (t) => {
    if (!(await confirm({ message: `Cancel trip ${t.id}?\n${t.from} to ${t.to}, ${datesOf(t)}.`, confirmLabel: "Cancel trip", danger: true }))) return;
    const r = cancelTrip(t.id, userId); if (!r.ok) { toast(r.error, "danger"); return; }
    bump(); toast("Trip cancelled.", "success");
  };
  const close = (t) => { const r = closeTrip(t.id, userId); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast("Trip closed.", "success"); };
  const columns = [
    { key: "id", label: "Trip", render: (t) => <span className="te-cell"><strong>{t.id}</strong><small>{t.purpose}</small></span> },
    { key: "where", label: "Where and when", render: (t) => <span className="te-cell"><span>{`${t.from} to ${t.to}`}</span><small>{datesOf(t)}</small></span> },
    { key: "estimate", label: "Estimate", num: true, render: (t) => rupees(estimateOf(t)) },
    { key: "claimed", label: "Claimed", num: true, render: (t) => rupees(t.against.claimed) },
    { key: "status", label: "Status", render: (t) => (
      <span className="te-chips"><StatusPill value={t.shown} keep><Pill tone={TRIP_TONE[t.shown]}>{TRIP_STATUS[t.shown] ?? t.shown}</Pill></StatusPill>
        {t.flags.length > 0 && <Flag title={t.flags.map((f) => f.words).join(". ")}>Above policy</Flag>}
        {t.against.over && <Flag kind="danger" title={`Claimed ${rupees(t.against.claimed)} against ${rupees(t.against.estimate)} (more than ${t.against.pct}% over)`}>Over estimate</Flag>}
        {t.budget && <Flag kind="danger" title={t.budget.words}>Over budget</Flag>}</span>) },
    { key: "actions", label: "Actions", actions: true, render: (t) => (
      <span className="te-actions">
        {["waiting-manager", "waiting-finance", "approved"].includes(t.status) && t.start > d.today && <button type="button" className="ds-btn ds-btn--sm" data-cancel-trip={t.id} onClick={() => cancel(t)}>Cancel</button>}
        {mayCloseTrip(userId, t, d.today) && <button type="button" className="ds-btn ds-btn--sm" data-close-trip={t.id} onClick={() => close(t)}>Close</button>}
      </span>) },
  ];
  return (
    <div className="ds-stack" id="trips-tab">
      <Card id="my-trips" title="Your trips" meta={d.trips.length ? `${d.trips.length} ${d.trips.length === 1 ? "trip" : "trips"}` : undefined}
        actions={d.may ? <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="trip-new" onClick={() => setOpen(true)}>Request a trip</button> : null}>
        <p className="te-lead">Ask before you go: your manager decides (then Finance for an advance or a large estimate). Claims for the trip are linked to it on the Claims tab.</p>
        <Table bare columns={columns} rows={d.trips} rowKey={(t) => t.id} empty="No trips yet." tableId="trips-table" />
      </Card>
      <Modal open={open} onClose={() => setOpen(false)} id="trip-modal" title="Request a trip" desc="Where, when, how and what it should cost."
        footer={<><button type="button" className="ds-btn" onClick={() => setOpen(false)}>Cancel</button><button type="submit" form="trip-form" className="ds-btn ds-btn--primary" id="trip-send">Send</button></>}>
        {open && <TripForm onDone={() => setOpen(false)} />}
      </Modal>
    </div>
  );
}

// ---------- Advances ----------
function AdvanceForm({ onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const [f, setF] = useState({ amount: "", reason: "" });
  const [error, setError] = useState(null);
  const err = (k) => (error?.field === k ? error.error : null);
  const save = (e) => {
    e.preventDefault();
    const r = requestAdvance(userId, f);
    if (!r.ok) { setError(r); document.getElementById(`advance-${r.field ?? "amount"}`)?.focus(); return; }
    bump(); toast(`Advance ${r.record.id} sent: your manager, then Finance decides it.`, "success"); onDone();
  };
  return (
    <form id="advance-form" className="ds-form-grid" noValidate onSubmit={save}>
      <Field id="advance-amount" label="Amount (₹)" required error={err("amount")}><Input id="advance-amount" type="text" inputMode="numeric" value={f.amount} error={err("amount")} onChange={(e) => { setF({ ...f, amount: e.target.value }); setError(null); }} /></Field>
      <Field id="advance-reason" label="Reason" required full error={err("reason")}><TextArea id="advance-reason" rows={2} maxLength={200} value={f.reason} error={err("reason")} onChange={(e) => { setF({ ...f, reason: e.target.value }); setError(null); }} /></Field>
    </form>
  );
}
// PY1: what pay has paid back and when the next instalment is due (data/advance-recovery.js)
const payBackWords = (v) => (v ? [v.recovered > 0 && `${rupees(v.recovered)} taken from pay in ${v.instalments.length} ${v.instalments.length === 1 ? "instalment" : "instalments"}`, v.next && `${rupees(v.next.amount)} from ${monthWords(v.next.month)}'s pay`].filter(Boolean).join("; ") : "");
// Finance: a payout or money given back; mode "pay" | "recover"
function MoneyForm({ advance, mode, onDone }) {
  const { userId } = useSession();
  const toast = useToast();
  const s = mode === "recover" ? settlementOf(advance) : null;
  const [f, setF] = useState({ amount: s ? String(s.balance) : "", date: today(), mode: "bank", reference: "" });
  const [error, setError] = useState(null);
  const err = (k) => (error?.field === k ? error.error : null);
  const set = (k) => (e) => { setF({ ...f, [k]: e.target.value }); setError(null); };
  const save = (e) => {
    e.preventDefault();
    const r = mode === "pay" ? payAdvance(advance.id, userId, f) : recordRecovery(advance.id, userId, f);
    if (!r.ok) { setError(r); if (!r.field) toast(r.error, "danger"); return; }
    bump(); toast(mode === "pay" ? `${advance.id} paid out.` : `Recorded ${rupees(Number(f.amount))} given back.`, "success"); onDone();
  };
  return (
    <form id="money-form" className="ds-form-grid" noValidate onSubmit={save}>
      {mode === "recover" && <Field id="money-amount" label="Amount given back (₹)" required error={err("amount")}><Input id="money-amount" type="text" inputMode="numeric" value={f.amount} error={err("amount")} onChange={set("amount")} /></Field>}
      <Field id="money-date" label={mode === "pay" ? "Paid on" : "Given back on"} required error={err("date")}><Input id="money-date" type="date" max={today()} value={f.date} error={err("date")} onChange={set("date")} /></Field>
      <Field id="money-mode" label="How" required error={err("mode")}><Select id="money-mode" value={f.mode} onChange={set("mode")} options={Object.entries(PAY_MODES)} /></Field>
      <Field id="money-reference" label="Reference" hint={f.mode === "bank" && mode === "pay" ? "The bank reference (UTR)" : "Optional"} error={err("reference")}><Input id="money-reference" type="text" maxLength={60} value={f.reference} error={err("reference")} onChange={set("reference")} /></Field>
    </form>
  );
}
export function AdvancesTab() {
  const { userId } = useSession();
  const toast = useToast();
  const [open, setOpen] = useState(null);   // "ask" | { advance, mode }
  const d = useData(() => {
    const finance = mayManageAdvances(userId);
    const all = finance ? allAdvances() : [];
    return { mine: advancesFor(userId).reverse().map((a) => ({ ...a, s: settlementOf(a), back: payBackWords(recoveryView(userId, a.id)) })), ledger: ledgerOf(userId), may: mayRequestAdvance(userId), finance,
      toPay: all.filter((a) => a.status === "approved" && a.userId !== userId), out: all.filter((a) => a.status === "paid").map((a) => ({ ...a, s: settlementOf(a) })).filter((a) => a.s.balance > 0) };
  }, [userId]);
  const cancel = (a) => { const r = cancelAdvance(a.id, userId); if (!r.ok) { toast(r.error, "danger"); return; } bump(); toast("Advance cancelled.", "success"); };
  const state = (a) => (a.status === "paid" ? <Pill tone={STATE_TONE[a.s.state]}>{STATE_WORDS[a.s.state]}</Pill> : <StatusPill value={a.status} keep><Pill tone={ADV_TONE[a.status]}>{ADVANCE_STATUS[a.status]}</Pill></StatusPill>);
  const mine = [
    { key: "id", label: "Advance", render: (a) => <span className="te-cell"><strong>{a.id}</strong><small>{a.reason}</small></span> },
    { key: "amount", label: "Amount", num: true, render: (a) => rupees(a.amount) },
    { key: "trip", label: "Trip", render: (a) => a.tripId ?? "—" },
    { key: "status", label: "Status", render: state },
    { key: "settled", label: "Set against claims", num: true, render: (a) => (a.status === "paid" ? rupees(a.s.settled) : "—") },
    { key: "left", label: "Still out", num: true, render: (a) => (a.status === "paid" ? <span className="te-cell"><span>{rupees(a.s.balance)}</span>{a.back && <small data-pay-back={a.id}>{a.back}</small>}</span> : "—") },
    { key: "actions", label: "Actions", actions: true, render: (a) => (["waiting-manager", "waiting-finance"].includes(a.status) ? <button type="button" className="ds-btn ds-btn--sm" data-cancel-advance={a.id} onClick={() => cancel(a)}>Cancel</button> : null) },
  ];
  const finCols = (pay) => [
    { key: "id", label: "Advance", render: (a) => <span className="te-cell"><strong>{a.id}</strong><small>{nameOf(a.userId)}</small></span> },
    { key: "amount", label: "Amount", num: true, render: (a) => rupees(a.amount) },
    ...(pay ? [{ key: "why", label: "Reason", render: (a) => a.reason }] : [
      { key: "paid", label: "Paid out", render: (a) => formatDay(a.payout.date) },
      { key: "left", label: "Still out", num: true, render: (a) => rupees(a.s.balance) },
      { key: "state", label: "Status", render: (a) => <span className="te-chips">{state(a)}{a.s.old && <Flag kind="danger" title={`Paid ${a.s.daysOut} days ago, ${rupees(a.s.balance)} still out`}>Old balance</Flag>}</span> }]),
    { key: "actions", label: "Actions", actions: true, render: (a) => <button type="button" className="ds-btn ds-btn--sm" data-money={a.id} onClick={() => setOpen({ advance: a, mode: pay ? "pay" : "recover" })}>{pay ? "Pay out" : "Record money given back"}</button> },
  ];
  return (
    <div className="ds-stack" id="advances-tab">
      <Card id="my-advances" title="Your advances" actions={d.may ? <button type="button" className="ds-btn ds-btn--primary ds-btn--sm" id="advance-new" onClick={() => setOpen("ask")}>Ask for an advance</button> : null}>
        <Kv id="advance-ledger" rows={[["Issued", rupees(d.ledger.issued)], ["Settled", rupees(d.ledger.settled)], ["Still out", rupees(d.ledger.balance)]]} />
        <p className="te-lead">An advance is set against the claims linked to it once they are approved: what the claims come to beyond it is paid with the claim; an advance left over is to be given back, or taken back from your pay in instalments if Finance sets that up. It then shows here.</p>
        <Table bare columns={mine} rows={d.mine} rowKey={(a) => a.id} empty="No advances yet." tableId="advances-table" />
      </Card>
      {d.finance && (
        <>
          <Card id="advances-to-pay" title="To pay out" meta={`${d.toPay.length} waiting`}><Table bare columns={finCols(true)} rows={d.toPay} rowKey={(a) => a.id} empty="Nothing to pay out." tableId="advances-pay-table" /></Card>
          <Card id="advances-out" title="Money still out" meta={`${d.out.length} ${d.out.length === 1 ? "advance" : "advances"}`} actions={<TallyButton kind="advances" className="ds-btn ds-btn--sm" />}>
            <p className="te-lead">An advance paid out more than {expenseSettings().advanceOldDays} days ago with money still out is flagged. To take one back from pay, set a plan under <Link to={`${pageUrl(PAYROLL_INPUTS)}?tab=advances`}>Payroll inputs</Link>.</p>
            <Table bare columns={finCols(false)} rows={d.out} rowKey={(a) => a.id} empty="No money is out." tableId="advances-out-table" />
          </Card>
        </>
      )}
      <Modal open={open === "ask"} onClose={() => setOpen(null)} id="advance-modal" title="Ask for an advance" desc="Your manager, then Finance decides it; Finance pays it out."
        footer={<><button type="button" className="ds-btn" onClick={() => setOpen(null)}>Cancel</button><button type="submit" form="advance-form" className="ds-btn ds-btn--primary" id="advance-send">Send</button></>}>
        {open === "ask" && <AdvanceForm onDone={() => setOpen(null)} />}
      </Modal>
      <Modal open={Boolean(open?.advance)} onClose={() => setOpen(null)} id="money-modal" title={open?.mode === "pay" ? `Pay out ${open?.advance?.id ?? ""}` : `Money given back: ${open?.advance?.id ?? ""}`}
        desc={open?.advance ? `${nameOf(open.advance.userId)}, ${rupees(open.advance.amount)}` : ""}
        footer={<><button type="button" className="ds-btn" onClick={() => setOpen(null)}>Cancel</button><button type="submit" form="money-form" className="ds-btn ds-btn--primary" id="money-save">Save</button></>}>
        {open?.advance && <MoneyForm key={open.advance.id + open.mode} advance={open.advance} mode={open.mode} onDone={() => setOpen(null)} />}
      </Modal>
    </div>
  );
}

// ---------- the claim form's own part ----------
export const CLAIM_KINDS = { expense: "An expense", mileage: "Mileage (own car or bike)", fuel: "Fuel" };
export const blankExtras = () => ({ kind: "expense", tripId: "", advanceId: "", vehicle: "car", km: "", from: "", to: "", odometerStart: "", odometerEnd: "", litres: "" });
export function ClaimExtras({ value, onChange, amount, error, date }) {
  const { userId } = useSession();
  const d = useData(() => ({ trips: claimableTrips(userId), advances: openAdvancesOf(userId), s: expenseSettings() }), [userId]);
  const set = (k) => (e) => onChange({ ...value, [k]: e.target.value });
  const err = (k) => (error?.field === k ? error.message : null);
  const trip = d.trips.find((t) => t.id === value.tripId) ?? null;
  const kmN = Number(value.km);
  const mileage = value.kind === "mileage" && kmN > 0 ? mileageAmount(kmN, value.vehicle, d.s) : null;
  const adding = value.kind === "mileage" ? mileage ?? 0 : amount ?? 0;
  const against = trip ? claimedAgainst(trip, d.s) : null;
  const after = against ? against.claimed + adding : 0;
  const overAfter = against ? after > Math.floor(against.estimate * (100 + d.s.overEstimatePct) / 100) : false;
  const fuelLeft = value.kind === "fuel" ? Math.max(0, d.s.fuelCap - fuelInMonth(userId, date || today())) : null;
  return (
    <div className="form-grid te-extras" id="claim-extras">
      <div className="form-field">
        <label className="form-label form-label--required" htmlFor="claim-kind">What you claim</label>
        <KitSelect className="select" id="claim-kind" value={value.kind} onChange={set("kind")}>{Object.entries(CLAIM_KINDS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</KitSelect>
        {err("kind") && <span className="form-error" id="claim-kind-error">{err("kind")}</span>}
      </div>
      <div className="form-field">
        <label className="form-label" htmlFor="claim-trip">For a trip</label>
        <KitSelect className="select" id="claim-trip" value={value.tripId} onChange={set("tripId")}><option value="">No trip</option>{d.trips.map((t) => <option key={t.id} value={t.id}>{`${t.id}: ${t.from} to ${t.to}, ${formatDay(t.start)}`}</option>)}</KitSelect>
        {err("trip") && <span className="form-error" id="claim-trip-error">{err("trip")}</span>}
      </div>
      {d.advances.length > 0 && (
        <div className="form-field">
          <label className="form-label" htmlFor="claim-advance">Against an advance</label>
          <KitSelect className="select" id="claim-advance" value={value.advanceId} onChange={set("advanceId")}><option value="">{trip?.advanceId ? "The trip's advance" : "No advance"}</option>{d.advances.map((a) => <option key={a.id} value={a.id}>{`${a.id}, ${rupees(a.amount)}${a.tripId ? ` (${a.tripId})` : ""}`}</option>)}</KitSelect>
          <span className="form-hint">Once the claim is approved, the advance is set against it.</span>
        </div>
      )}
      {value.kind === "mileage" && (
        <>
          <div className="form-field"><label className="form-label form-label--required" htmlFor="claim-vehicle">Vehicle</label>
            <KitSelect className="select" id="claim-vehicle" value={value.vehicle} onChange={set("vehicle")}>{Object.entries(VEHICLES).map(([k, l]) => <option key={k} value={k}>{`${l}, ${rupees(d.s.mileageRate[k])} a km`}</option>)}</KitSelect></div>
          <div className="form-field"><label className="form-label form-label--required" htmlFor="claim-km">Distance (km)</label>
            <input className="input" id="claim-km" type="text" inputMode="decimal" value={value.km} onChange={set("km")} aria-describedby={err("km") ? "claim-km-error" : "claim-km-amount"} />
            <span className="form-hint" id="claim-km-amount">{mileage ? `${rupees(mileage)} at ${rupees(d.s.mileageRate[value.vehicle])} a km` : "km × the rate for the vehicle"}</span>
            {err("km") && <span className="form-error" id="claim-km-error">{err("km")}</span>}</div>
          <div className="form-field"><label className="form-label form-label--required" htmlFor="claim-from">From</label><input className="input" id="claim-from" type="text" maxLength={60} value={value.from} onChange={set("from")} />{err("from") && <span className="form-error">{err("from")}</span>}</div>
          <div className="form-field"><label className="form-label form-label--required" htmlFor="claim-to">To</label><input className="input" id="claim-to" type="text" maxLength={60} value={value.to} onChange={set("to")} />{err("to") && <span className="form-error">{err("to")}</span>}</div>
          <div className="form-field"><label className="form-label" htmlFor="claim-odo-start">Odometer at the start</label><input className="input" id="claim-odo-start" type="text" inputMode="numeric" value={value.odometerStart} onChange={set("odometerStart")} /></div>
          <div className="form-field"><label className="form-label" htmlFor="claim-odo-end">Odometer at the end</label><input className="input" id="claim-odo-end" type="text" inputMode="numeric" value={value.odometerEnd} onChange={set("odometerEnd")} />{err("odometerEnd") && <span className="form-error">{err("odometerEnd")}</span>}</div>
        </>
      )}
      {value.kind === "fuel" && (
        <div className="form-field"><label className="form-label form-label--required" htmlFor="claim-litres">Litres</label>
          <input className="input" id="claim-litres" type="text" inputMode="decimal" value={value.litres} onChange={set("litres")} />
          <span className="form-hint" id="claim-fuel-left">{`Fuel is capped at ${rupees(d.s.fuelCap)} a month: ${rupees(fuelLeft)} left this month. A receipt is needed.`}</span>
          {err("litres") && <span className="form-error">{err("litres")}</span>}</div>
      )}
      {against && (
        <p className="form-field--full te-sum" id="claim-estimate" role="status">
          {`Trip estimate ${rupees(against.estimate)}; claimed so far ${rupees(against.claimed)}; with this claim ${rupees(after)}.`}
          {overAfter && <> <Flag kind="danger" id="claim-over-estimate" title={`More than ${d.s.overEstimatePct}% over the estimate`}>Over estimate</Flag> It can still be sent: it is flagged for your manager and Finance.</>}
        </p>
      )}
    </div>
  );
}

// ---------- the settings (Finance, Admin) ----------
const csv = (l) => l.join(", ");
export function SettingsCard() {
  const { userId } = useSession();
  const toast = useToast();
  const may = mayChangeExpenseSettings(userId);
  const saved = useData(() => expenseSettings(), []);
  const start = () => ({ financeLimit: String(saved.financeLimit), overEstimatePct: String(saved.overEstimatePct), advanceOldDays: String(saved.advanceOldDays), fuelCap: String(saved.fuelCap), pettyCap: String(saved.pettyCap),
    pettyLowPct: String(saved.pettyLowPct), car: String(saved.mileageRate.car), bike: String(saved.mileageRate.bike), cityA: csv(saved.cities.A), cityB: csv(saved.cities.B), modes: [...saved.modes],
    ...Object.fromEntries(TIERS.flatMap((t) => [[`${t}daily`, String(saved.tiers[t].daily)], [`${t}hotel`, String(saved.tiers[t].hotel)]])) });
  const [f, setF] = useState(null);
  const [error, setError] = useState(null);
  if (!may) return null;
  const v = f ?? start();
  const set = (k) => (e) => { setF({ ...v, [k]: e.target.value }); setError(null); };
  const num = (s) => (String(s).trim() === "" ? NaN : Number(s));
  const save = (e) => {
    e.preventDefault();
    const r = setExpenseSettings(userId, { financeLimit: num(v.financeLimit), overEstimatePct: num(v.overEstimatePct), advanceOldDays: num(v.advanceOldDays), fuelCap: num(v.fuelCap), pettyCap: num(v.pettyCap),
      pettyLowPct: num(v.pettyLowPct), mileageRate: { car: num(v.car), bike: num(v.bike) }, cities: { A: v.cityA.split(","), B: v.cityB.split(",") }, modes: v.modes,
      tiers: Object.fromEntries(TIERS.map((t) => [t, { daily: num(v[`${t}daily`]), hotel: num(v[`${t}hotel`]) }])) });
    if (!r.ok) { setError(r); document.getElementById(`set-${r.field}`)?.focus(); return; }
    setF(null); bump(); toast(r.changed ? "Travel and expense settings saved." : "Nothing changed.", "success");
  };
  const err = (k) => (error?.field === k ? error.error : null);
  const box = (k, label, hint) => <Field key={k} id={`set-${k}`} label={label} hint={hint} error={err(k)}><Input id={`set-${k}`} type="text" inputMode="numeric" value={v[k]} error={err(k)} onChange={set(k)} /></Field>;
  return (
    <Card id="expense-settings" title="Travel and expense settings" meta="Finance, Admin">
      <form className="ds-stack" noValidate onSubmit={save}>
        <p className="ds-note" id="settings-defaults">These are this company's own editable defaults, not legal or tax figures. A trip or a claim above them is flagged, never refused (fuel stays within its monthly cap).</p>
        <div className="ds-form-grid">
          {box("financeLimit", "Finance also decides trips above (₹)")}{box("overEstimatePct", "Over estimate after (%)")}{box("advanceOldDays", "Advance flagged after (days)")}
          {box("car", "Mileage, car (₹ a km)")}{box("bike", "Mileage, bike (₹ a km)")}{box("fuelCap", "Fuel cap a month (₹)")}
          {box("pettyCap", "Petty cash voucher needs Finance above (₹)")}{box("pettyLowPct", "New fund's low mark (% of the float)")}
        </div>
        <div className="table-wrap"><table className="table te-tiers" data-export-exempt="the travel policy's tiers (a settings form)" data-filter-exempt="the travel policy's tiers (a settings form)">
          <caption className="sr-only">Daily allowance and hotel cap by city tier</caption>
          <thead><tr><th scope="col">City tier</th><th scope="col">Daily allowance (₹)</th><th scope="col">Hotel a night (₹)</th></tr></thead>
          <tbody>{TIERS.map((t) => (
            <tr key={t}><th scope="row">{`Tier ${t}`}</th>
              {["daily", "hotel"].map((k) => <td key={k}><input className="input input--sm" id={`set-tier-${t}-${k}`} aria-label={`Tier ${t}: ${k === "daily" ? "daily allowance" : "hotel a night"}`} value={v[`${t}${k}`]} onChange={set(`${t}${k}`)} />{err(`tier-${t}-${k}`) && <span className="form-error">{err(`tier-${t}-${k}`)}</span>}</td>)}
            </tr>))}</tbody>
        </table></div>
        <div className="ds-form-grid">
          <Field id="set-cities-A" label="Tier A cities" full hint="Separated by commas" error={err("cities-A")}><Input id="set-cities-A" type="text" value={v.cityA} error={err("cities-A")} onChange={set("cityA")} /></Field>
          <Field id="set-cities-B" label="Tier B cities" full hint="Any other city is tier C" error={err("cities-B")}><Input id="set-cities-B" type="text" value={v.cityB} error={err("cities-B")} onChange={set("cityB")} /></Field>
        </div>
        <fieldset className="te-modes" id="set-modes"><legend className="form-label">Allowed ways to travel</legend>
          {TRAVEL_MODES.map((m) => <label key={m} className="ds-check"><input type="checkbox" data-mode={m} checked={v.modes.includes(m)} onChange={() => { setF({ ...v, modes: v.modes.includes(m) ? v.modes.filter((x) => x !== m) : [...v.modes, m] }); setError(null); }} />{MODE_WORDS[m]}</label>)}
          {err("modes") && <span className="form-error">{err("modes")}</span>}
        </fieldset>
        <div className="ds-form-actions"><button type="submit" className="ds-btn ds-btn--primary" id="settings-save">Save settings</button></div>
      </form>
    </Card>
  );
}
export { getUser as travelUser };