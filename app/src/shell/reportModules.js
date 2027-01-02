// shell/reportModules.js (RT4b): where each report sits on the Reports page: under the sidebar's module group (RT3_GROUPS, in the sidebar's
// order and with its colour, shell/pageLook.js GROUP_DOM) of the permission module it reports on (data/reports-ft1.js REPORT_COVERAGE, the first
// module that lists it); a report no module lists goes by its own group. Nothing here decides who may run a report (data/reports.js does).
import { REPORT_COVERAGE } from "../../../assets/js/data/reports-ft1.js";
import { RT3_GROUPS } from "./appNav.js";
import { GROUP_DOM } from "./pageLook.js";

// each permission module's sidebar group
const MODULE_GROUP = {
  dashboard: "Home", approvals: "Home", delegation: "Home", tasks: "Home",
  requests: "Me", profile: "Me", password: "Me", sessions: "Me", notifications: "Me", files: "Me", documents: "Me", payslip: "Me",
  users: "People", recruitment: "People", announcements: "Company", employment: "People", letters: "People", onboarding: "People", exit: "People",
  performance: "People", engagement: "Company", import: "People",   // RD2: announcements and engagement moved to the Company group
  attendance: "Time", leave: "Time", holidays: "Time", shifts: "Time", offices: "Time", locations: "Time", overtime: "Time", visits: "Time", places: "Time", "leave-policy": "Time",
  payroll: "Pay", payslips: "Pay", salary: "Pay", expenses: "Pay", tax: "Pay", declarations: "Pay", "payroll-rules": "Pay", travel: "Pay", advances: "Pay", pettycash: "Pay", budgets: "Pay",
  inventory: "Assets and IT", assets: "Assets and IT", vendors: "Assets and IT", stock: "Assets and IT", depreciation: "Assets and IT", it: "Assets and IT",
  helpdesk: "Help", learning: "Company", policies: "Company",   // RD2: "Help and Learning" is gone: Help keeps the helpdesk; Learning and Policies are in Company
  reports: "Reports", export: "Reports",
  departments: "Setup", designations: "Setup",   // NAV-FIX 1: Masters is in Setup
  roles: "Setup", pii: "Setup", workflows: "Setup", audit: "Setup", settings: "Setup", backup: "Setup", company: "Setup", devices: "Setup", accounts: "Setup",
  integrations: "Setup", reminders: "Setup",
};
const BY_REPORT_GROUP = { People: "People", Attendance: "Time", Leave: "Time", Money: "Pay", Documents: "Me", "Assets and IT": "Assets and IT", Admin: "Setup" };
const MODULE_WORDS = { "payroll-rules": "Payroll rules", "leave-policy": "Leave policy", pii: "Personal data", it: "IT", pettycash: "Petty cash" };
export const moduleWords = (m) => MODULE_WORDS[m] ?? String(m ?? "").replace(/-/g, " ").replace(/^./, (c) => c.toUpperCase());

// the first module whose coverage lists the report
const FIRST = (() => { const m = new Map(); for (const [mod, c] of Object.entries(REPORT_COVERAGE)) for (const id of c.reports ?? []) if (!m.has(id)) m.set(id, mod); return m; })();
export const moduleOf = (report) => FIRST.get(report.id) ?? null;
export const groupOf = (report) => MODULE_GROUP[moduleOf(report)] ?? BY_REPORT_GROUP[report.group] ?? "Reports";
export const GROUP_ORDER = RT3_GROUPS.map((g) => g.group);
export const groupDom = (group) => GROUP_DOM[group] ?? "accent";
// the reports, grouped in the sidebar's order: [{ group, dom, reports: [...] }] (groups with none left out)
export function groupReports(list) {
  return GROUP_ORDER.map((group) => ({ group, dom: groupDom(group), reports: list.filter((r) => groupOf(r) === group) })).filter((g) => g.reports.length > 0);
}