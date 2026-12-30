// Payroll inputs (PY1): the app's own page at /pages/payroll/payroll-inputs.html, in Money, for HR (payroll:settings) and Finance (payroll:create). What the next
// run takes besides the salaries, one tab each (?tab=). HR sees PF and ESI, overtime and the one-time items; Finance sees every tab. docs/payroll-inputs.md
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { firstOpenMonth, monthWords, maySetPay, isPayFinance } from "../../../assets/js/data/pay-inputs-store.js";
import { pfSettingsList } from "../../../assets/js/data/pf-applicability.js";
import { overtimeSettings } from "../../../assets/js/data/pay-overtime.js";
import { recoveryTable } from "../../../assets/js/data/advance-recovery.js";
import { payItems } from "../../../assets/js/data/pay-items.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader } from "../components/Layout.jsx";
import { StatStrip, StatCard } from "../components/Basics.jsx";
import { Segmented } from "../components/Controls.jsx";
import { useData, useSession } from "../data/hooks.js";
import { PfTab, OvertimeTab, AdvancesPayTab, ItemsTab, ItemDialog, BonusesTab, IncrementsTab } from "../ui/pay-inputs.jsx";
import { SettlementsTab } from "../ui/settlement.jsx";   // PY2
import { ArrearsTab } from "../ui/pay-arrears.jsx";
import { plural, rupees } from "../ui/rec-parts.jsx";
import { PAYROLL_INPUTS, pageUrl } from "../routes.js";
const piTab = (k) => `${pageUrl(PAYROLL_INPUTS)}?tab=${k}`;   // QA-FIX2: a stat tile opens the tab it counts

const TABS = [["pf", "PF and ESI", PfTab], ["overtime", "Overtime", OvertimeTab], ["advances", "Advances", AdvancesPayTab, true], ["items", "One-time items", ItemsTab], ["bonuses", "Bonuses", BonusesTab, true], ["increments", "Increments", IncrementsTab, true], ["arrears", "Arrears", ArrearsTab, true], ["settlements", "Settlements", SettlementsTab]];   // PY2: Arrears, Settlements; Bonuses also has the ones HR approved
const ICON = { month: "M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2", shield: "M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z", clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 7v5l3 2", item: "M4 5h16v14H4zM8 9h8M8 13h5", money: "M3 7h18v10H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5" };

function Content() {
  const { userId } = useSession();
  const [params, setParams] = useSearchParams(), [adding, setAdding] = useState(false);
  const finance = isPayFinance(userId), tabs = TABS.filter(([, , , financeOnly]) => !financeOnly || finance);
  const d = useData(() => {
    const pf = pfSettingsList(userId) ?? [], items = payItems(userId) ?? [], out = recoveryTable(userId);
    return { month: firstOpenMonth(), pf: pf.filter((p) => p.mode !== "automatic").length, waiting: items.filter((i) => i.status === "waiting"), ot: overtimeSettings(), out: out && out.reduce((s, a) => s + a.balance, 0), plans: (out ?? []).filter((a) => a.plan && a.balance > 0).length };
  }, [userId]);
  const tab = tabs.find(([k]) => k === params.get("tab")) ?? tabs[0], Tab = tab[2];
  return (
    <>
      <PageHeader title="Payroll inputs" subtitle={`What the payroll run takes besides salaries. Changes count from ${monthWords(d.month)}.`}
        actions={<button type="button" className="ds-btn ds-btn--primary" id="item-add" onClick={() => setAdding(true)}>Add a one-time item</button>} />
      <div className="ds-stack">
        <StatStrip label="Key numbers">
          <StatCard icon={ICON.item} dom="leave" id="pi-waiting" label="Items waiting" value={String(d.waiting.length)} to={piTab("items")} note={d.waiting.length ? rupees(d.waiting.reduce((s, i) => s + i.amount, 0)) : ""} />
          {d.out !== null ? <StatCard icon={ICON.money} dom="money" id="pi-out" label="Advances still out" value={rupees(d.out)} to={piTab("advances")} note={d.plans === 0 ? "None taken from pay" : `${plural(d.plans, "plan")} set`} /> : <StatCard icon={ICON.month} dom="money" id="pi-month" label="Next month to run" value={monthWords(d.month)} />}
          <StatCard icon={ICON.clock} dom="approvals" id="pi-overtime" label="Overtime in pay" value={d.ot.enabled ? "On" : "Off"} to={piTab("overtime")} note={d.ot.capHours ? `Up to ${d.ot.capHours} hours a month` : ""} />
          <StatCard icon={ICON.shield} dom="tasks" id="pi-pf" label="PF set by hand" value={String(d.pf)} to={piTab("pf")} note={d.pf === 0 ? "Everyone is automatic" : ""} />
        </StatStrip>
        <div className="perf-sections"><Segmented label="Payroll inputs" value={tab[0]} onChange={(t) => setParams({ tab: t })} options={tabs.map(([value, label]) => ({ value, label }))} /></div>
        <Tab />
      </div>
      {adding && <ItemDialog onClose={() => setAdding(false)} />}
    </>
  );
}

export default function PayrollInputs() {
  const { userId } = useSession();
  return <OwnPage page={PAYROLL_INPUTS} title="Payroll inputs" allowed={maySetPay(userId) || isPayFinance(userId)}><Content /></OwnPage>;
}