// PY1: the tabs of the Payroll inputs page (pages/PayrollInputs.jsx, docs/payroll-inputs.md): PF and ESI per person, overtime in pay, paying advances back,
// one-time items, referral bonuses that are due, and salary proposals from approved recommendations. The data modules (data/pf-applicability.js, pay-overtime.js,
// advance-recovery.js, pay-items.js, pay-increments.js) decide what may be read and done; nothing here filters by permission or works out pay.
import { TallyButton } from "./tally.jsx";   // TL1
import { useState } from "react";
import { PF_MODES, PF_REASONS, PF_ADVICE, pfSettingsList, setPfMode } from "../../../assets/js/data/pf-applicability.js";
import { CAP_MAX, overtimeSettings, eligibilityList, setOvertimeSwitch, setOvertimeCap, setOvertimeEligible } from "../../../assets/js/data/pay-overtime.js";
import { PLAN_MONTHS_DEFAULT, PLAN_MONTHS_MAX, recoverySettings, recoveryTable, setRecoveryPlan, stopRecovery, skipMonth, setRecoveryLimit } from "../../../assets/js/data/advance-recovery.js";
import { ITEM_KINDS, ADDABLE_KINDS, ITEM_STATUS, payItems, referralsDue, addPayItem, addReferralBonus, decidePayItem, cancelPayItem } from "../../../assets/js/data/pay-items.js";
import { incrementsFor, proposeFromRecommendation } from "../../../assets/js/data/pay-increments.js";
import { firstOpenMonth, monthChoices, monthWords, maySetPay, isPayFinance, active } from "../../../assets/js/data/pay-inputs-store.js";
import { getAllUsers } from "../../../assets/js/data/store.js";
import { departmentName, formatDay } from "../../../assets/js/ui/leave-view.js";
import { Card } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { FilterBar, FilterSelect, FilterSearch } from "../components/Controls.jsx";
import { Field, Input, Select, Switch, TextArea } from "../components/Form.jsx";
import Modal from "../components/Modal.jsx";
import Table from "../components/Table.jsx";
import { useData, useSession } from "../data/hooks.js";
import { useConfirm } from "../components/Confirm.jsx";
import { RecommendedBonuses } from "./pay-arrears.jsx";   // PY2
import { bonusesFor } from "../../../assets/js/data/pay-increments.js";
import { Tag, useDo, Decide, History, dayOf, plural, rupees } from "./rec-parts.jsx";
import "../design/py1.css";
import { StatusPill } from "../components/StatusPill.jsx";

const months = () => monthChoices(12).map((m) => [m, monthWords(m)]);
const ICON = { item: "M4 5h16v14H4zM8 9h8M8 13h5", gift: "M4 9h16v11H4zM12 9v11M4 13h16M12 9c-4 0-5-5-2-5 2 0 2 5 2 5s0-5 2-5c3 0 2 5-2 5", up: "M4 17l6-6 4 4 6-8M15 7h5v5" };
const who = (r, sub) => <span className="te-cell"><strong>{r.name}</strong><small>{sub}</small></span>;

// A dialog with a form: fields(f, put, err) draws them, act(f) answers with a store's result
function FormDialog({ id, title, desc, submit, start, act, done, onClose, children, after }) {
  const run = useDo();
  const [f, setF] = useState(start), [error, setError] = useState(null);
  const put = (patch) => { setF((s) => ({ ...s, ...patch })); setError(null); };
  const err = (k) => (error?.field === k ? error.error : null);
  const send = (e) => {
    e.preventDefault();
    const r = act(f);
    if (!r.ok && r.field) { setError(r); document.getElementById(`${id}-${r.field}`)?.focus(); return; }
    if (run(r, done(f))) onClose();
  };
  return (
    <Modal open onClose={onClose} id={id} title={title} desc={desc} size="sm"
      footer={<><button type="button" className="ds-btn" onClick={onClose}>Cancel</button><button type="submit" form={`${id}-form`} className="ds-btn ds-btn--primary" id={`${id}-save`}>{submit}</button></>}>
      <form id={`${id}-form`} className="ds-stack" noValidate onSubmit={send}>{children(f, put, err)}</form>
      {after}
    </Modal>
  );
}
const MonthField = ({ id, label = "From", value, onChange, error, hint }) => <Field id={id} label={label} required error={error} hint={hint}><Select id={id} value={value} onChange={(e) => onChange(e.target.value)} options={months()} error={error} /></Field>;
const Past = ({ id, rows }) => rows.length > 0 && <div className="pi-past"><h3 className="perf-h3">So far</h3><History id={id} rows={rows} /></div>;

// ---------- PF and ESI ----------
const PF_DOM = { automatic: "neutral", none: "alert", voluntary: "approvals" };
function PfDialog({ p, onClose }) {
  const { userId } = useSession();
  return (
    <FormDialog id="pf" title={`PF and ESI: ${p.name}`} submit="Save" onClose={onClose} start={() => ({ mode: p.mode, reason: "", words: "", from: firstOpenMonth() })}
      act={(f) => setPfMode(userId, p.userId, f)} done={(f) => `${p.name}: ${PF_MODES[f.mode].toLowerCase()} from ${monthWords(f.from)}.`}
      after={<Past id="pf-history" rows={p.history.map((e, i) => ({ key: i, words: `${PF_MODES[e.mode]} from ${monthWords(e.from)}`, meta: `${e.byName}, ${dayOf(e.setAt)}`, text: e.reason }))} />}>
      {(f, put, err) => (
        <>
          <Field id="pf-mode" label="What applies" required error={err("mode")} hint={f.mode === "automatic" ? "The rules decide, as for everyone." : f.mode === "voluntary" ? "For someone the rules skip, such as an intern. PF is on their wages; ESI still follows its wage limit." : "No PF and no ESI, from the person or the company."}>
            <Select id="pf-mode" value={f.mode} onChange={(e) => put({ mode: e.target.value })} options={Object.entries(PF_MODES)} error={err("mode")} />
          </Field>
          {f.mode === "none" && <Field id="pf-reason" label="Why" required error={err("reason")} hint="HR and Finance see this. The person doesn't."><Select id="pf-reason" placeholder="Choose a reason" value={f.reason} onChange={(e) => put({ reason: e.target.value })} options={Object.entries(PF_REASONS)} error={err("reason")} /></Field>}
          {f.mode === "none" && f.reason === "other" && <Field id="pf-words" label="In a few words" required error={err("words")}><Input id="pf-words" type="text" maxLength={200} value={f.words} onChange={(e) => put({ words: e.target.value })} error={err("words")} /></Field>}
          <MonthField id="pf-from" value={f.from} onChange={(from) => put({ from })} error={err("from")} />
          <p className="pi-advice" id="pf-advice" data-dom="leave">{PF_ADVICE}</p>
        </>
      )}
    </FormDialog>
  );
}
export function PfTab() {
  const { userId } = useSession();
  const [open, setOpen] = useState(null), [f, setF] = useState({ q: "", mode: "" });
  const list = useData(() => pfSettingsList(userId) ?? [], [userId]);
  const rows = list.filter((p) => (!f.mode || p.mode === f.mode || p.next?.mode === f.mode) && (!f.q || p.name.toLowerCase().includes(f.q.toLowerCase())));
  const columns = [
    { key: "name", label: "Person", sort: (p) => p.name, render: (p) => who(p, [departmentName(p.department), p.employmentType].filter(Boolean).join(", ")) },
    { key: "mode", label: "PF and ESI", render: (p) => <span className="rc-stack"><Tag dom={PF_DOM[p.mode]}>{PF_MODES[p.mode]}</Tag>{p.next && <small>{`${PF_MODES[p.next.mode]} from ${monthWords(p.next.from)}`}</small>}</span> },
    { key: "reason", label: "Why", render: (p) => p.reason || p.next?.reason || "—" },
    { key: "from", label: "Since", render: (p) => (p.from ? monthWords(p.from) : "—") },
    { key: "actions", label: "Actions", actions: true, render: (p) => (p.mayChange ? <button type="button" className="ds-btn ds-btn--sm" data-pf={p.userId} onClick={() => setOpen(p)}>Change</button> : null) },
  ];
  return (
    <>
      <FilterBar label="Filter people" active={Boolean(f.q || f.mode)} onClearAll={() => setF({ q: "", mode: "" })}>
        <FilterSearch label="Find" placeholder="Name" value={f.q} onChange={(q) => setF({ ...f, q })} />
        <FilterSelect label="PF and ESI" value={f.mode} onChange={(mode) => setF({ ...f, mode })} options={Object.entries(PF_MODES).map(([value, label]) => ({ value, label }))} />
      </FilterBar>
      <Card id="pf-card" title="PF and ESI, per person" meta={plural(rows.length, "person", "people")} footer={maySetPay(userId) ? null : <span className="ds-card__meta">HR changes these.</span>}>
        <Table bare tableId="pf-table" columns={columns} rows={rows} rowKey={(p) => p.userId} rowProps={(p) => ({ "data-user-id": p.userId })} empty="Nobody matches." />
      </Card>
      {open && <PfDialog p={open} onClose={() => setOpen(null)} />}
    </>
  );
}

// ---------- overtime ----------
function EligibleDialog({ p, onClose }) {
  const { userId } = useSession();
  return (
    <FormDialog id="ot" title={`Overtime pay: ${p.name}`} submit="Save" onClose={onClose} start={() => ({ eligible: p.eligible ? "no" : "yes", reason: "", from: firstOpenMonth() })}
      act={(f) => setOvertimeEligible(userId, p.userId, { ...f, eligible: f.eligible === "yes" })} done={(f) => `${p.name} ${f.eligible === "yes" ? "can" : "can't"} be paid overtime from ${monthWords(f.from)}.`}
      after={<Past id="ot-history" rows={p.history.map((e, i) => ({ key: i, words: `${e.eligible ? "Paid overtime" : "Not paid overtime"} from ${monthWords(e.from)}`, meta: `${e.byName}, ${dayOf(e.setAt)}`, text: e.reason }))} />}>
      {(f, put, err) => (
        <>
          <Field id="ot-eligible" label="Can be paid overtime" required error={err("eligible")}><Select id="ot-eligible" value={f.eligible} onChange={(e) => put({ eligible: e.target.value })} options={[["yes", "Yes"], ["no", "No"]]} error={err("eligible")} /></Field>
          {f.eligible === "no" && <Field id="ot-reason" label="Why" required error={err("reason")}><TextArea id="ot-reason" rows={2} maxLength={200} value={f.reason} onChange={(e) => put({ reason: e.target.value })} error={err("reason")} /></Field>}
          <MonthField id="ot-from" value={f.from} onChange={(from) => put({ from })} error={err("from")} />
        </>
      )}
    </FormDialog>
  );
}
export function OvertimeTab() {
  const { userId } = useSession();
  const run = useDo();
  const [open, setOpen] = useState(null), [q, setQ] = useState(""), [only, setOnly] = useState("");
  const d = useData(() => ({ set: overtimeSettings(), list: eligibilityList(userId) ?? [] }), [userId]);
  const [cap, setCap] = useState(null), [error, setError] = useState(null);
  const finance = isPayFinance(userId), hr = maySetPay(userId), value = cap ?? String(d.set.capHours ?? "");
  const turn = (on) => { const r = setOvertimeSwitch(userId, on); run(r, on ? `Overtime is paid from ${monthWords(r.record?.from ?? firstOpenMonth())}.` : "Overtime isn't paid any more."); };
  const saveCap = (e) => { e.preventDefault(); const r = setOvertimeCap(userId, value); if (!r.ok && r.field) { setError(r.error); document.getElementById("ot-cap")?.focus(); return; } if (run(r, r.changed === false ? "Nothing changed." : "Limit saved.")) setCap(null); };
  const rows = d.list.filter((p) => (!q || p.name.toLowerCase().includes(q.toLowerCase())) && (!only || (only === "no") === !p.eligible));
  const columns = [
    { key: "name", label: "Person", sort: (p) => p.name, render: (p) => who(p, departmentName(p.department)) },
    { key: "eligible", label: "Paid overtime", render: (p) => <span className="rc-stack"><Tag dom={p.eligible ? "money" : "neutral"}>{p.eligible ? "Yes" : "No"}</Tag>{p.next && <small>{`${p.next.eligible ? "Yes" : "No"} from ${monthWords(p.next.from)}`}</small>}</span> },
    { key: "reason", label: "Why not", render: (p) => p.reason || p.next?.reason || "—" },
    { key: "actions", label: "Actions", actions: true, render: (p) => (p.mayChange ? <button type="button" className="ds-btn ds-btn--sm" data-ot={p.userId} onClick={() => setOpen(p)}>Change</button> : null) },
  ];
  return (
    <>
      <div className="rc-two">
        <Card id="ot-switch-card" title="Overtime in pay" meta={d.set.enabled ? `On since ${monthWords(d.set.from)}` : "Off"}>
          <Switch id="ot-on" label="Pay overtime" checked={d.set.enabled} disabled={!finance} onChange={turn} describedBy="ot-on-hint" />
          <p className="ds-field__helper" id="ot-on-hint">{`${d.set.enabled ? "Only approved overtime is paid, once a month." : `When it is on, approved overtime is paid once a month, from ${monthWords(firstOpenMonth())}.`}${finance ? "" : " Finance changes this."}`}</p>
          <p className="pi-formula">Monthly gross ÷ the hours on that month&apos;s shifts × approved hours × the region&apos;s rate for the day.</p>
        </Card>
        <Card id="ot-cap-card" title="Limit a month" meta={d.set.capHours ? `${d.set.capHours} hours` : "No limit"}>
          <form className="pi-inline" noValidate onSubmit={saveCap}>
            <Field id="ot-cap" label="Most hours paid to one person" error={error} hint={hr ? "Leave it empty for no limit." : "HR changes this."}><Input id="ot-cap" type="number" min={1} max={CAP_MAX} inputMode="numeric" disabled={!hr} value={value} onChange={(e) => { setCap(e.target.value); setError(null); }} error={error} /></Field>
            {hr && <button type="submit" className="ds-btn" id="ot-cap-save">Save limit</button>}
          </form>
        </Card>
      </div>
      <FilterBar label="Filter people" active={Boolean(q || only)} onClearAll={() => { setQ(""); setOnly(""); }}>
        <FilterSearch label="Find" placeholder="Name" value={q} onChange={setQ} />
        <FilterSelect label="Paid overtime" value={only} onChange={setOnly} options={[{ value: "yes", label: "Yes" }, { value: "no", label: "No" }]} />
      </FilterBar>
      <Card id="ot-card" title="Who can be paid overtime" meta={plural(rows.length, "person", "people")}><Table bare tableId="ot-table" columns={columns} rows={rows} rowKey={(p) => p.userId} rowProps={(p) => ({ "data-user-id": p.userId })} empty="Nobody matches." /></Card>
      {open && <EligibleDialog p={open} onClose={() => setOpen(null)} />}
    </>
  );
}

// ---------- advances ----------
export const planWords = (plan) => (!plan ? "No plan yet" : `${rupees(plan.amount)} a month${plan.mode === "months" ? `, over ${plural(plan.months, "month")}` : ""}, from ${monthWords(plan.from)}`);
const advancePast = (a) => [...a.instalments.map((i) => (i.settlement ? { at: "9999", words: `${rupees(i.amount)} taken in the final settlement`, meta: i.settlement } : { at: i.runMonth, words: `${rupees(i.amount)} taken in ${monthWords(i.runMonth)}`, meta: "Payroll run approved" })),
  ...a.skipped.map((s) => ({ at: s.month, words: `${monthWords(s.month)} skipped`, meta: "", text: s.reason }))].sort((x, y) => (x.at < y.at ? 1 : -1)).map((x, key) => ({ ...x, key }));
function PlanDialog({ a, onClose }) {
  const { userId } = useSession();
  return (
    <FormDialog id="plan" title={`Pay back ${a.advanceId}`} desc={`${a.name}, ${rupees(a.balance)} still out`} submit="Save plan" onClose={onClose}
      start={() => ({ mode: a.plan?.mode ?? "months", months: String(a.plan?.months ?? PLAN_MONTHS_DEFAULT), amount: String(a.plan?.mode === "amount" ? Math.min(a.plan.amount, a.balance) : ""), from: firstOpenMonth() })}
      act={(f) => setRecoveryPlan(userId, a.advanceId, f)} done={(f) => `${a.advanceId} is paid back from ${monthWords(f.from)}.`} after={<Past id="plan-history" rows={advancePast(a)} />}>
      {(f, put, err) => (
        <>
          <Field id="plan-mode" label="How" required error={err("mode")}><Select id="plan-mode" value={f.mode} onChange={(e) => put({ mode: e.target.value })} options={[["months", "Over a number of months"], ["amount", "A fixed amount a month"]]} /></Field>
          {f.mode === "months" ? <Field id="plan-months" label="Months" required error={err("months")} hint={Number(f.months) >= 1 ? `About ${rupees(Math.ceil(a.balance / Math.floor(Number(f.months))))} a month` : undefined}><Input id="plan-months" type="number" min={1} max={PLAN_MONTHS_MAX} inputMode="numeric" value={f.months} onChange={(e) => put({ months: e.target.value })} error={err("months")} /></Field>
            : <Field id="plan-amount" label="Amount a month (₹)" required error={err("amount")}><Input id="plan-amount" type="number" min={1} max={a.balance} inputMode="numeric" value={f.amount} onChange={(e) => put({ amount: e.target.value })} error={err("amount")} /></Field>}
          <MonthField id="plan-from" value={f.from} onChange={(from) => put({ from })} error={err("from")} />
        </>
      )}
    </FormDialog>
  );
}
function SkipDialog({ a, onClose }) {
  const { userId } = useSession();
  return (
    <FormDialog id="skip" title={`Skip a month for ${a.advanceId}`} desc={`${a.name}. Nothing is taken that month; the rest stays as it is.`} submit="Skip the month" onClose={onClose} start={() => ({ month: a.next?.month ?? firstOpenMonth(), reason: "" })}
      act={(f) => skipMonth(userId, a.advanceId, f)} done={(f) => `${monthWords(f.month)} is skipped.`}>
      {(f, put, err) => (
        <>
          <MonthField id="skip-month" label="Month" value={f.month} onChange={(month) => put({ month })} error={err("month")} />
          <Field id="skip-reason" label="Why" required error={err("reason")}><TextArea id="skip-reason" rows={2} maxLength={200} value={f.reason} onChange={(e) => put({ reason: e.target.value })} error={err("reason")} /></Field>
        </>
      )}
    </FormDialog>
  );
}
export function AdvancesPayTab() {
  const { userId } = useSession();
  const run = useDo(), confirm = useConfirm();
  const [open, setOpen] = useState(null), [limit, setLimit] = useState(null), [error, setError] = useState(null);
  const d = useData(() => ({ list: recoveryTable(userId) ?? [], pct: recoverySettings().limitPct }), [userId]);
  const value = limit ?? String(d.pct);
  const saveLimit = (e) => { e.preventDefault(); const r = setRecoveryLimit(userId, value); if (!r.ok && r.field) { setError(r.error); document.getElementById("limit")?.focus(); return; } if (run(r, r.changed === false ? "Nothing changed." : "Limit saved.")) setLimit(null); };
  const stop = async (a) => { if (await confirm({ message: `Stop taking ${a.advanceId} from ${a.name}'s pay?\n${rupees(a.balance)} stays out.`, confirmLabel: "Stop", cancelLabel: "Keep the plan", danger: true })) run(stopRecovery(userId, a.advanceId), "Nothing more is taken from pay."); };
  const columns = [
    { key: "id", label: "Advance", sort: (a) => a.advanceId, render: (a) => <span className="te-cell"><strong>{a.advanceId}</strong><small>{a.name}</small></span> },
    { key: "balance", label: "Still out", num: true, sort: (a) => a.balance, render: (a) => <span className="te-cell"><span>{rupees(a.balance)}</span><small>{`of ${rupees(a.amount)}`}</small></span> },
    { key: "recovered", label: "Taken from pay", num: true, sort: (a) => a.recovered, render: (a) => <span className="te-cell"><span>{rupees(a.recovered)}</span>{a.instalments.length > 0 && <small>{plural(a.instalments.length, "instalment")}</small>}</span> },
    { key: "plan", label: "Plan", render: (a) => planWords(a.plan) },
    { key: "next", label: "Next", render: (a) => (a.next ? <Tag dom="leave">{`${rupees(a.next.amount)} in ${monthWords(a.next.month)}`}</Tag> : a.balance === 0 ? <Tag dom="money">Paid back</Tag> : "—") },
    { key: "actions", label: "Actions", actions: true, render: (a) => (a.mayChange && a.balance > 0 ? (
      <span className="rc-actions">
        <button type="button" className={`ds-btn ds-btn--sm${a.plan ? "" : " ds-btn--primary"}`} data-plan={a.advanceId} onClick={() => setOpen({ a, what: "plan" })}>{a.plan ? "Change plan" : "Set a plan"}</button>
        {a.plan && <button type="button" className="ds-btn ds-btn--sm" data-skip={a.advanceId} onClick={() => setOpen({ a, what: "skip" })}>Skip a month</button>}
        {a.plan && <button type="button" className="ds-btn ds-btn--sm" data-stop={a.advanceId} onClick={() => stop(a)}>Stop</button>}
      </span>) : null) },
  ];
  return (
    <>
      <Card id="limit-card" title="Limit on what is taken" meta={`${d.pct}% of the pay left after tax`}>
        <form className="pi-inline" noValidate onSubmit={saveLimit}>
          <Field id="limit" label="Percent of the pay left" required error={error} hint="One-time deductions and advances together never take more than this, and pay never goes below zero. What doesn't fit stays out."><Input id="limit" type="number" min={1} max={100} inputMode="numeric" value={value} onChange={(e) => { setLimit(e.target.value); setError(null); }} error={error} /></Field>
          <button type="submit" className="ds-btn" id="limit-save">Save limit</button>
        </form>
      </Card>
      <Card id="recovery-card" title="Advances" meta={plural(d.list.length, "advance")} actions={<TallyButton kind="advances" className="ds-btn ds-btn--sm" />} footer={<span className="ds-card__meta">An instalment counts as paid back when that month&apos;s run is approved, not before.</span>}>
        <Table bare tableId="recovery-table" columns={columns} rows={d.list} rowKey={(a) => a.advanceId} rowProps={(a) => ({ "data-advance": a.advanceId })} empty="No money is out." />
      </Card>
      {open?.what === "plan" && <PlanDialog a={open.a} onClose={() => setOpen(null)} />}
      {open?.what === "skip" && <SkipDialog a={open.a} onClose={() => setOpen(null)} />}
    </>
  );
}

// ---------- one-time items ----------
const ITEM_DOM = { waiting: "leave", approved: "approvals", paid: "money", rejected: "alert", cancelled: "neutral" };
export function ItemDialog({ onClose }) {
  const { userId } = useSession();
  const people = useData(() => getAllUsers().filter((u) => active(u.id) && u.id !== userId).map((u) => [u.id, u.name]).sort((a, b) => a[1].localeCompare(b[1])), [userId]);
  return (
    <FormDialog id="item" title="Add a one-time item" desc="Someone else in Finance approves it, then that month's run takes it." submit="Send for approval" onClose={onClose}
      start={() => ({ userId: "", month: firstOpenMonth(), kind: "", side: "", amount: "", reason: "" })} act={(f) => addPayItem(userId, f)} done={() => "Sent for approval."}>
      {(f, put, err) => {
        const deduction = (ITEM_KINDS[f.kind]?.side ?? f.side) === "deduction";
        return (
          <>
            <Field id="item-userId" label="Person" required error={err("userId")}><Select id="item-userId" placeholder="Choose a person" value={f.userId} onChange={(e) => put({ userId: e.target.value })} options={people} error={err("userId")} /></Field>
            <Field id="item-kind" label="What it is" required error={err("kind")} hint={f.kind === "reimbursement" ? "Not taxed." : undefined}><Select id="item-kind" placeholder="Choose one" value={f.kind} onChange={(e) => put({ kind: e.target.value })} options={ADDABLE_KINDS.map((k) => [k, ITEM_KINDS[k].name])} error={err("kind")} /></Field>
            {f.kind === "other" && <Field id="item-side" label="Added or taken" required error={err("side")}><Select id="item-side" placeholder="Choose one" value={f.side} onChange={(e) => put({ side: e.target.value })} options={[["earning", "Added to pay"], ["deduction", "Taken from pay"]]} error={err("side")} /></Field>}
            <MonthField id="item-month" label="Month" value={f.month} onChange={(month) => put({ month })} error={err("month")} />
            <Field id="item-amount" label="Amount (₹)" required error={err("amount")}><Input id="item-amount" type="number" min={1} inputMode="numeric" value={f.amount} onChange={(e) => put({ amount: e.target.value })} error={err("amount")} /></Field>
            <Field id="item-reason" label="Reason" required={deduction} error={err("reason")} hint="Shown on the payslip."><TextArea id="item-reason" rows={2} maxLength={200} value={f.reason} onChange={(e) => put({ reason: e.target.value })} error={err("reason")} /></Field>
          </>
        );
      }}
    </FormDialog>
  );
}
export function ItemsTab() {
  const { userId } = useSession();
  const run = useDo(), confirm = useConfirm();
  const [f, setF] = useState({ state: "", month: "", q: "" });
  const list = useData(() => payItems(userId) ?? [], [userId]);
  if (!list.length) return <Card id="items-card"><EmptyState icon={ICON.item} title="No one-time items yet" text="A bonus, a fine or anything else for one person and one month." /></Card>;
  const cancel = async (i) => { if (await confirm({ message: `Cancel ${i.id}?\n${i.label}, ${rupees(i.amount)}, ${i.name}`, confirmLabel: "Cancel the item", cancelLabel: "Keep it", danger: true })) run(cancelPayItem(userId, i.id), "Item cancelled."); };
  const rows = list.filter((i) => (!f.state || i.status === f.state) && (!f.month || i.month === f.month) && (!f.q || `${i.name} ${i.id} ${i.label}`.toLowerCase().includes(f.q.toLowerCase())));
  return (
    <>
      <FilterBar label="Filter items" active={Boolean(f.state || f.month || f.q)} onClearAll={() => setF({ state: "", month: "", q: "" })}>
        <FilterSearch label="Find" placeholder="Name, number or kind" value={f.q} onChange={(q) => setF({ ...f, q })} />
        <FilterSelect label="State" value={f.state} onChange={(state) => setF({ ...f, state })} options={[...new Set(list.map((i) => i.status))].map((s) => ({ value: s, label: ITEM_STATUS[s] }))} />
        <FilterSelect label="Month" value={f.month} onChange={(month) => setF({ ...f, month })} options={[...new Set(list.map((i) => i.month))].sort().map((m) => ({ value: m, label: monthWords(m) }))} />
      </FilterBar>
      {rows.length === 0 && <p className="ds-hint">No item matches.</p>}
      <ul className="rc-list" id="items-list">
        {rows.map((i, n) => (
          <li className="rc-row" key={i.id} data-item={i.id} data-dom={i.side === "earning" ? "money" : "alert"} style={{ "--i": n }}>
            <span className="rc-row__main">
              <strong>{`${i.label}, ${i.name}`}</strong>
              <small>{`${i.id}, ${monthWords(i.month)}, added by ${i.addedByName}${i.decidedByName && i.status !== "cancelled" ? `, ${i.status === "rejected" ? "not approved" : "approved"} by ${i.decidedByName}` : ""}`}</small>
              {i.reason && <small>{i.reason}</small>}
              {i.note && <small>{`Note: ${i.note}`}</small>}
              {i.taken !== undefined && <small>{`${rupees(i.taken)} was taken: the limit left out the rest`}</small>}
              {i.missed && <small className="pi-missed">This month&apos;s run is done without it. Cancel it and add it again for a later month.</small>}
            </span>
            <span className="rc-row__tags">
              <strong className="pi-amount" data-side={i.side}>{`${i.side === "earning" ? "+" : "−"} ${rupees(i.amount)}`}</strong>
              {i.settlement ? <Tag dom={ITEM_DOM[i.status]}>{`In settlement ${i.settlement}`}</Tag> : <StatusPill value={i.status} keep><Tag dom={ITEM_DOM[i.status]}>{ITEM_STATUS[i.status]}</Tag></StatusPill>}
              {i.late && <Tag dom="alert">Late</Tag>}
              {i.mayDecide && <Decide id={i.id.toLowerCase()} what={i.id} act={(decision, text) => decidePayItem(userId, i.id, decision, text)} />}
              {i.mayCancel && <button type="button" className="ds-btn ds-btn--sm" data-cancel-item={i.id} onClick={() => cancel(i)}>Cancel item</button>}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

// ---------- referral bonuses ----------
export function BonusesTab() {
  const { userId } = useSession();
  const run = useDo();
  const list = useData(() => referralsDue(userId) ?? [], [userId]), month = firstOpenMonth();
  const recommended = useData(() => (bonusesFor(userId) ?? []).length, [userId]);   // PY2
  if (!list.length) return recommended ? <RecommendedBonuses /> : <Card id="bonuses-card"><EmptyState icon={ICON.gift} title="No bonus is due" text="Referral bonuses that are due and bonuses HR approved show here." /></Card>;
  const columns = [
    { key: "name", label: "Referred by", sort: (f) => f.name, render: (f) => who(f, `${f.id}, candidate ${f.candidateId}`) },
    { key: "amount", label: "Bonus", num: true, sort: (f) => f.amount, render: (f) => rupees(f.amount) },
    { key: "due", label: "Due since", sort: (f) => f.dueOn, render: (f) => formatDay(f.dueOn, true) },
    { key: "actions", label: "Actions", actions: true, render: (f) => (f.canAdd ? <button type="button" className="ds-btn ds-btn--sm ds-btn--primary" data-bonus={f.id} onClick={() => run(addReferralBonus(userId, f.id, month), "Added. Someone else in Finance approves it under One-time items.")}>{`Add to ${monthWords(month)}`}</button> : <small>{f.userId === userId ? "Someone else adds yours" : "They have left"}</small>) },
  ];
  return <><Card id="bonuses-card" title="Referral bonuses due" meta={plural(list.length, "bonus", "bonuses")}><Table bare tableId="bonuses-table" columns={columns} rows={list} rowProps={(f) => ({ "data-referral": f.id })} /></Card><RecommendedBonuses /></>;
}

// ---------- increments ----------
const PROPOSAL = { pending: ["leave", "Waiting for an Admin"], approved: ["money", "Approved"], rejected: ["alert", "Not approved"], withdrawn: ["neutral", "Withdrawn"] };
function ProposeDialog({ r, onClose }) {
  const { userId } = useSession();
  return (
    <FormDialog id="propose" title={`New salary for ${r.name}`} desc="An Admin decides it. Nothing changes until then." submit="Send for approval" onClose={onClose} start={() => ({ gross: String(r.low), month: firstOpenMonth() })}
      act={(f) => proposeFromRecommendation(userId, r.id, { gross: Number(f.gross), effectiveFrom: `${f.month}-01` })} done={(f) => `${r.name}'s new salary, ${rupees(Number(f.gross))} a month from ${monthWords(f.month)}, is waiting for an Admin's approval.`}>
      {(f, put, err) => (
        <>
          <Field id="propose-gross" label="Monthly gross (₹)" required error={err("gross")} hint={`${rupees(r.low)} to ${rupees(r.high)}: ${r.percentFrom}% to ${r.percentTo}% on ${rupees(r.gross)}. This is ${((Number(f.gross) / r.gross - 1) * 100).toFixed(1)}% more.`}><Input id="propose-gross" type="number" min={r.low} max={r.high} inputMode="numeric" value={f.gross} onChange={(e) => put({ gross: e.target.value })} error={err("gross")} /></Field>
          <MonthField id="propose-effectiveFrom" label="Takes effect from" value={f.month} onChange={(month) => put({ month })} error={err("effectiveFrom")} />
        </>
      )}
    </FormDialog>
  );
}
export function IncrementsTab() {
  const { userId } = useSession();
  const [open, setOpen] = useState(null);
  const list = useData(() => incrementsFor(userId) ?? [], [userId]);
  if (!list.length) return <Card id="increments-card"><EmptyState icon={ICON.up} title="No approved recommendations" text="An increment or a promotion shows here once HR has approved it." /></Card>;
  const columns = [
    { key: "name", label: "Person", sort: (r) => r.name, render: (r) => who(r, [r.kind === "promotion" ? "Promotion" : "Increment", r.cycle].filter(Boolean).join(", ")) },
    { key: "percent", label: "Range", render: (r) => (r.percentFrom === null ? "No range" : `${r.percentFrom}% to ${r.percentTo}%`) },
    { key: "gross", label: "Gross now", num: true, render: (r) => (r.gross === null ? "—" : rupees(r.gross)) },
    { key: "to", label: "Would be", num: true, render: (r) => (r.low === null ? "—" : `${rupees(r.low)} to ${rupees(r.high)}`) },
    { key: "proposal", label: "Proposal", render: (r) => (r.proposal ? <span className="rc-stack"><StatusPill value={r.proposal.status} keep><Tag dom={PROPOSAL[r.proposal.status]?.[0]}>{PROPOSAL[r.proposal.status]?.[1] ?? r.proposal.status}</Tag></StatusPill><small>{r.proposal.id}</small></span> : "None yet") },
    { key: "actions", label: "Actions", actions: true, render: (r) => (r.canPropose ? <button type="button" className="ds-btn ds-btn--sm ds-btn--primary" data-propose={r.id} onClick={() => setOpen(r)}>Create salary proposal</button> : null) },
  ];
  return (
    <>
      <Card id="increments-card" title="Approved by HR" meta={plural(list.length, "recommendation")} footer={<span className="ds-card__meta">Finance makes the proposal, and an Admin decides it on Salary structure.</span>}><Table bare tableId="increments-table" columns={columns} rows={list} rowProps={(r) => ({ "data-recommendation": r.id })} /></Card>
      {open && <ProposeDialog r={open} onClose={() => setOpen(null)} />}
    </>
  );
}