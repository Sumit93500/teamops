// Budgets (TE1): the app's own page at /pages/finance/budgets.html, in the sidebar's Money group (budgets:manage: Finance; the Admin).
// A budget per department and category for a month (data/budgets.js); spending is the approved claims, the approved trips not yet claimed and the
// recorded petty cash vouchers. Over-budget items are flagged, never blocked. The travel and expense policy (data/expense-settings.js)
// is edited here too (travel:settings), in SettingsCard.
import { useState } from "react";
import { getAllDepartments } from "../../../assets/js/data/store.js";
import { budgetAndSpent, overBudgetItems, budgetsOf, setBudget, mayManageBudgets, BUDGET_CATEGORIES, BUDGET_KEYS } from "../../../assets/js/data/budgets.js";
import { formatDay, monthName } from "../../../assets/js/ui/leave-view.js";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { BUDGETS } from "../routes.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card } from "../components/Layout.jsx";
import { Field, Input } from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import { useToast } from "../ui/Toast.jsx";
import { rupees } from "../ui/payroll.jsx";
import { Flag, SettingsCard } from "../ui/travel.jsx";
import "../design/travel.css";

const KIND = { claim: "Claim", trip: "Trip", voucher: "Voucher" };
// "2026-12" -> "December 2026"
const monthWords = (ym) => `${monthName(Number(ym.slice(5, 7)))} ${ym.slice(0, 4)}`;

function BudgetGrid({ month, me }) {
  const toast = useToast();
  const depts = getAllDepartments();
  const set = budgetsOf(month);
  const [draft, setDraft] = useState({});
  const [error, setError] = useState(null);
  const key = (d, c) => `${d}|${c}`;
  const value = (d, c) => draft[key(d, c)] ?? (set[d]?.[c] ?? "").toString();
  const changed = Object.entries(draft).filter(([k, v]) => { const [d, c] = k.split("|"); return v !== (set[d]?.[c] ?? "").toString(); });
  const save = (e) => {
    e.preventDefault();
    for (const [k, v] of changed) {
      const [d, c] = k.split("|");
      const r = setBudget(me, month, d, c, v.trim() === "" ? null : v.trim());
      if (!r.ok) { setError({ k, error: r.error }); document.getElementById(`budget-${d}-${c}`)?.focus(); bump(); return; }
    }
    setError(null); setDraft({}); bump();
    toast(changed.length ? `Saved ${changed.length} ${changed.length === 1 ? "budget" : "budgets"} for ${monthWords(month)}.` : "Nothing changed.", "success");
  };
  return (
    <form id="budget-form" noValidate onSubmit={save}>
      <div className="table-wrap">
        <table className="table te-budget" id="budget-grid" data-export-exempt="the budget form: one amount to type per department and category" data-filter-exempt="the budget form: one amount to type per department and category">
          <caption className="sr-only">{`Budgets for ${monthWords(month)}, in rupees, by department and category`}</caption>
          <thead><tr><th scope="col">Department</th>{BUDGET_KEYS.map((c) => <th scope="col" key={c}>{BUDGET_CATEGORIES[c]}</th>)}</tr></thead>
          <tbody>
            {depts.map((d) => (
              <tr key={d.code}>
                <th scope="row">{d.name}</th>
                {BUDGET_KEYS.map((c) => {
                  const id = `budget-${d.code}-${c}`, bad = error?.k === key(d.code, c);
                  return (
                    <td key={c}>
                      <label className="sr-only" htmlFor={id}>{`${d.name}, ${BUDGET_CATEGORIES[c]} (₹)`}</label>
                      <Input id={id} type="text" inputMode="numeric" placeholder="None" value={value(d.code, c)} error={bad ? error.error : null}
                        onChange={(e) => { setDraft({ ...draft, [key(d.code, c)]: e.target.value }); setError(null); }} />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {error && <p className="form-error" role="alert" id="budget-error">{error.error}</p>}
      <div className="te-actions" style={{ marginTop: "var(--ds-space-3)" }}>
        <button type="submit" className="ds-btn ds-btn--primary" id="budget-save" disabled={changed.length === 0}>Save budgets</button>
      </div>
    </form>
  );
}

function Content() {
  const { userId } = useSession();
  const [month, setMonth] = useState(() => officeNow().date.slice(0, 7));
  const d = useData(() => ({ rows: budgetAndSpent(month), over: overBudgetItems(month) }), [month]);
  const names = new Map(getAllDepartments().map((x) => [x.code, x.name]));
  const cols = [
    { key: "dept", label: "Department", render: (r) => names.get(r.dept) ?? r.dept },
    { key: "category", label: "Category", render: (r) => BUDGET_CATEGORIES[r.category] },
    { key: "budget", label: "Budget", num: true, render: (r) => (r.budget === null ? "None" : rupees(r.budget)) },
    { key: "spent", label: "Spent", num: true, render: (r) => rupees(r.spent) },
    { key: "left", label: "Left", num: true, render: (r) => (r.budget === null ? "" : r.over ? <span className="te-over">{`${rupees(r.over)} over`}</span> : rupees(r.budget - r.spent)) },
  ];
  const overCols = [
    { key: "id", label: "Item", render: (i) => <span className="te-cell"><strong>{`${KIND[i.kind]} ${i.id}`}</strong><small>{`${i.words}, ${formatDay(i.date)}`}</small></span> },
    { key: "where", label: "Budget", render: (i) => `${names.get(i.dept) ?? i.dept}, ${BUDGET_CATEGORIES[i.category]}` },
    { key: "amount", label: "Amount", num: true, render: (i) => rupees(i.amount) },
    { key: "over", label: "Over by", num: true, render: (i) => <Flag kind="danger" title={`${rupees(i.spentAfter)} against ${rupees(i.budget)}`}>{rupees(i.over)}</Flag> },
  ];
  const total = d.rows.reduce((a, r) => ({ budget: a.budget + (r.budget ?? 0), spent: a.spent + r.spent }), { budget: 0, spent: 0 });
  return (
    <>
      <PageHeader title="Budgets" subtitle="Each department's budget by category, against what is spent. Going over is flagged, never blocked." />
      <div className="ds-stack">
        <div className="te-month">
          <Field id="budget-month" label="Month"><Input id="budget-month" type="month" value={month} onChange={(e) => { if (/^\d{4}-\d{2}$/.test(e.target.value)) setMonth(e.target.value); }} /></Field>
        </div>
        <Card id="budget-spent" title="Budget and spent" meta={`${rupees(total.spent)} spent of ${rupees(total.budget)} budgeted`}>
          <Table bare columns={cols} rows={d.rows} rowKey={(r) => `${r.dept}|${r.category}`} empty="No budget set and nothing spent this month." tableId="budget-spent-table" pageSize={20} />
        </Card>
        <Card id="budget-over" title="Over budget" meta={`${d.over.length} ${d.over.length === 1 ? "item" : "items"}`}>
          <Table bare columns={overCols} rows={d.over} rowKey={(i) => `${i.kind}-${i.id}`} empty="Nothing is over budget this month." tableId="budget-over-table" />
        </Card>
        <Card id="budget-set" title={`Set budgets for ${monthWords(month)}`} meta="Leave a box empty for no budget">
          <BudgetGrid key={month} month={month} me={userId} />
        </Card>
        <SettingsCard />
      </div>
    </>
  );
}

export default function Budgets() {
  const { userId } = useSession();
  return <OwnPage page={BUDGETS} title="Budgets" allowed={mayManageBudgets(userId)}><Content /></OwnPage>;
}