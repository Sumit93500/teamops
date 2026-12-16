// TE1: who may open the app's own Money pages. The pages draw their own guard (ui/OwnPage.jsx allowed) from the same rule; the sidebar and the
// search use these too. The data functions check the permissions again.
//   Petty cash   pettycash:view (Finance; the Admin), or the custodian of a fund (data/petty-cash.js mayOpenPetty)
//   Budgets      budgets:manage (Finance; the Admin)
//   Final settlement   PY2: everyone signed in: the page shows one only to HR, Finance and, once approved, the person
//   Payroll inputs   PY1: payroll:settings (HR) or payroll:create (Finance); the Admin holds both
import { can } from "../../../assets/js/core/rbac.js";
import { getCurrentUserId } from "../../../assets/js/core/auth.js";
import { mayOpenPetty } from "../../../assets/js/data/petty-cash.js";
import { PETTY_CASH, BUDGETS, PAYROLL_INPUTS, SETTLEMENT } from "../routes.js";
import { maySetPay } from "../../../assets/js/data/pay-inputs-store.js";   // PY1

const custodian = (userId) => Boolean(userId) && mayOpenPetty(userId);
export const MONEY_PAGES = { [PETTY_CASH]: () => can("pettycash:view") || custodian(getCurrentUserId()), [BUDGETS]: () => can("budgets:manage"), [PAYROLL_INPUTS]: () => can("payroll:create") || can("payroll:settings"), [SETTLEMENT]: () => Boolean(getCurrentUserId()) };
export const isMoneyPage = (page) => Object.hasOwn(MONEY_PAGES, page);
export const mayOpenMoneyPage = (page) => isMoneyPage(page) && MONEY_PAGES[page]();

const CASH_ICON = "M3 7h18v10H3zM12 14.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M6 10v4M18 10v4";
const BUDGET_ICON = "M12 3v9h9M12 3a9 9 0 1 0 9 9M15 3.5A9 9 0 0 1 20.5 9H15z";
const INPUTS_ICON = "M4 7h10M18 7h2M4 17h2M10 17h10M16 9.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5M8 19.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5";
// the sidebar items (shell/appNav.js puts them in Money, after Expenses). alsoIf: Petty cash also shows for a fund's custodian.
export const MONEY_ITEMS = [
  { label: "Petty cash", icon: "wallet", iconPath: CASH_ICON, href: PETTY_CASH, permission: "pettycash:view", alsoIf: custodian },
  { label: "Budgets", icon: "chart", iconPath: BUDGET_ICON, href: BUDGETS, permission: "budgets:manage" },
  { label: "Payroll inputs", icon: "payroll", iconPath: INPUTS_ICON, href: PAYROLL_INPUTS, permission: "payroll:create", alsoIf: (userId) => maySetPay(userId) },   // PY1
];