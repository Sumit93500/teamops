// The React app's sidebar and search lists (L2): config/nav.js's NAV and OTHER_PAGES (the old site's, unchanged) plus the
// app's own pages. Offices joins the Attendance section for everyone (offices:view is everyone's self-service; the L1
// ruling); My locations sits in Time & Attendance (MG1) and is linked from My profile. The app's own pages aren't in
// config/routes.js, so canOpenPage() doesn't know them: openable() lets anyone signed in open them.
import { NAV, OTHER_PAGES } from "../../../assets/js/config/nav.js";
import { canOpenPage } from "../../../assets/js/core/guard.js";
import { can } from "../../../assets/js/core/rbac.js";
import { OFFICES, MY_LOCATIONS, ABOUT, APPEARANCE, RATES_RULES, LEAVE_POLICY_PAGE, MAIL_OUTBOX, MY_VISITS, TEAM_VISITS, VISIT_PAGE, PLACE_REQUEST } from "../routes.js";
import { isManager } from "../../../assets/js/data/reporting.js";
import { getCurrentUserId } from "../../../assets/js/core/auth.js";
import { isPlaceholder } from "./placeholders.js";
import { ASSET_NAV_PERMISSION, isAssetPage, mayOpenAssetPage } from "./assetAccess.js";   // AS2
import { IT_NAV, isItPage, mayOpenItPage } from "./itAccess.js";   // IT2
import { COMPLETE_DETAILS } from "../routes.js";
import { PEOPLE_ITEMS, PAYROLL_ITEMS, AREA_IMPORT_ITEMS, isImportPage, mayOpenImportPage } from "./importAccess.js";   // I1, I2
import { TASK_ITEMS, isTaskPage, mayOpenTaskPage } from "./taskAccess.js";   // TD1
import { ATT_ITEMS, isAttPage, mayOpenAttPage } from "./attendanceAccess.js";   // AT1
import { ATT_REQUESTS, ROSTER, BULK_ATTENDANCE } from "../routes.js";   // AT1
import { PETTY_CASH, BUDGETS, PAYROLL_INPUTS } from "../routes.js";   // TE1; PY1
import { MONEY_ITEMS, isMoneyPage, mayOpenMoneyPage } from "./moneyAccess.js";
import { LETTERS } from "../routes.js";   // CH1
import { PEOPLE_PAGE_ITEMS, isPeoplePage, mayOpenPeoplePage } from "./peopleAccess.js";
import { CD1_ITEMS, isCd1Page, mayOpenCd1Page } from "./cd1Access.js";   // CD1
import { AD1_ITEMS, isAd1Page, mayOpenAd1Page } from "./ad1Access.js";   // AD1
import { AD2_ITEMS, isAd2Page, mayOpenAd2Page } from "./ad2Access.js";   // AD2
import { MD1_ITEMS, isMd1Page, mayOpenMd1Page } from "./md1Access.js";   // MD1
import { FT1_ITEMS, isFt1Page, mayOpenFt1Page } from "./ft1Access.js";   // FT1
import { PL1_NAV, isPl1Page, mayOpenPl1Page } from "./pl1Access.js";   // PL1
import { POLICIES } from "../routes.js";   // PL1
import { REPORT_CATALOG, ERROR_LOG, WORKFLOWS, NOTIFICATIONS_ADMIN, ATTENDANCE_SOURCES, MY_NOTIFICATIONS, MASTER_DATA, CONNECTED_APPS, masterListPage, masterListOf } from "../routes.js";
import { CALENDAR, DIRECTORY, ORG_CHART, REPORTS_PAGE, ONBOARDING, MY_ONBOARDING, EXITS, DOCUMENTS } from "../routes.js";
import { OX1_ITEMS, isOx1Page, mayOpenOx1Page } from "./ox1Access.js";   // OX1
import { HD1_ITEMS, isHd1Page, mayOpenHd1Page } from "./hd1Access.js";   // HD1
import { HELPDESK_QUEUE, LEARNING, PERFORMANCE } from "../routes.js";
import { PM1_ITEMS, isPm1Page, mayOpenPm1Page } from "./pm1Access.js";   // PM1
import { EN1_ITEMS, isEn1Page, mayOpenEn1Page } from "./en1Access.js";   // EN1
import { RECOGNITION, ENGAGEMENT } from "../routes.js";
import { RC1_ITEMS, isRc1Page, mayOpenRc1Page } from "./rc1Access.js";   // RC1
import { RECRUITMENT, OLD_CANDIDATES, MY_OPENINGS, MY_INTERVIEWS, MY_REFERRALS } from "../routes.js";
import { LIST_KEYS, listLabel } from "../../../assets/js/data/master-data.js";   // RT3: the Masters group lists every master
import { ANNOUNCEMENTS, HELP, MY_TODO, TEAM_TASKS, IT_DASHBOARD, IT_REQUESTS, IT_MINE, IT_NEW, IT_LICENCES, IT_OFFBOARDING, IT_REVIEW, IMPORT_EMPLOYEES, IMPORT_HISTORY, EXPORT_PAY,
  IMPORT_ASSETS, IMPORT_STOCK, IMPORT_LICENCES, IMPORT_LEAVE, IMPORT_ATTENDANCE, EXPORT_DATA } from "../routes.js";   // SD1

const PIN = "M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5";
const OFFICES_ITEM = { label: "Offices", icon: "pin", iconPath: PIN, href: OFFICES, permission: "offices:view" };
// MG1: My locations for everyone (locations:set-own is everyone's self-service), next to Attendance requests
const MY_LOCATIONS_ITEM = { label: "My locations", icon: "pin", iconPath: PIN, href: MY_LOCATIONS, permission: "locations:set-own" };
// F2: placeholder pages are left out (a group left empty goes too)
// CV1: My visits for everyone (visits:request); Team visits for HR and Admin (visits:view-all) and for a manager (alsoForReports)
const MY_VISITS_ITEM = { label: "My visits", icon: "pin", iconPath: PIN, href: MY_VISITS, permission: "visits:request" };
const TEAM_VISITS_ITEM = { label: "Team visits", icon: "pin", iconPath: PIN, href: TEAM_VISITS, permission: "visits:view-all", alsoForReports: true };
// AS2: the Assets & inventory pages are real again; each shows for the AS1 / IT1 permission its page needs (shell/assetAccess.js), not the old Admin-only ones
// IT2: Complete details joins that group for assets:manage; the IT desk is a group of its own, right after it
const COMPLETE_ITEM = { label: "Complete details", icon: "tag", href: COMPLETE_DETAILS, permission: "assets:manage" };
const withAssetPermissions = (g) => (g.group === "Assets & inventory" ? { ...g, items: [...g.items.map((i) => (ASSET_NAV_PERMISSION[i.href] ? { ...i, permission: ASSET_NAV_PERMISSION[i.href] } : i)), COMPLETE_ITEM] } : g);
const withDesk = (list) => list.flatMap((g) => (g.group === "Assets & inventory" ? [g, IT_NAV] : [g]));
// I2: each area's import page (and Export data in System) at the end of its group, once the groups are made (the IT desk's included)
// (Offices stays last in Attendance, as ruled in L1: the import goes before it)
const withAreaImports = (g) => (!AREA_IMPORT_ITEMS[g.group] ? g : { ...g, items: [...g.items.filter((i) => i.href !== OFFICES), ...AREA_IMPORT_ITEMS[g.group], ...g.items.filter((i) => i.href === OFFICES)] });
// I1: Import employees and Import history after Users in People; Export pay details at the end of Payroll (each for its permission)
const withImports = (g) => (g.group === "People" ? { ...g, items: g.items.flatMap((i) => (i.href === "users/users-list.html" ? [i, ...PEOPLE_ITEMS] : [i])) }
  : g.group === "Payroll" ? { ...g, items: [...g.items, ...PAYROLL_ITEMS] } : g.group === "Requests & expenses" ? { ...g, items: [...TASK_ITEMS, ...g.items] } : g);   // TD1: My to-do, Team tasks
const BASE_NAV = withDesk(NAV.map((g) => (g.group === "Attendance" ? { ...g, items: [...g.items, MY_VISITS_ITEM, TEAM_VISITS_ITEM, OFFICES_ITEM] } : g)).map(withAssetPermissions).map(withImports)).map(withAreaImports)
  .map((g) => ({ ...g, items: g.items.filter((i) => !isPlaceholder(i.href) && i.href !== "attendance/mark-attendance.html") })).filter((g) => g.items.length > 0);   // CI1: Mark attendance is gone (check in is on the dashboard)
// SD1 (2026-11-28): the sidebar by area. Every item keeps its own label, icon and permission (the rules above); only its group
// changes: Main, My work (your own pages), Time & Attendance (the team's days, leave, visits, tasks, shifts), Money, People, IT & Assets,
// System. Announcements (announcements:view, everyone) and Help (everyone signed in) join Main. A group with nothing the person may open
// is not drawn (Sidebar.jsx). SD1_GROUPS lists every page by its href; UNPLACED (a check) is any old item left out.
const HELP_ICON = "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01";
const MY_WORK_ICON = "M9 11l3 3 8-8M20 12v6a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h9";
const ANNOUNCEMENTS_ITEM = { label: "Announcements", icon: "megaphone", href: ANNOUNCEMENTS, permission: "announcements:view" };
const HELP_ITEM = { label: "Help", icon: "help", iconPath: HELP_ICON, href: HELP, permission: "dashboard:view" };
export const SD1_GROUPS = [
  { group: "Main", icon: "dashboard", hrefs: ["@landing", "requests/approvals-inbox.html", ANNOUNCEMENTS, RECOGNITION, ENGAGEMENT, DOCUMENTS, REPORTS_PAGE, HELP] },   // CD1: Reports; OX1: Documents; EN1: Recognition, Engagement
  { group: "My work", icon: "requests", iconPath: MY_WORK_ICON, hrefs: [MY_TODO, MY_ONBOARDING, "attendance/my-attendance.html", "leave/my-leave.html", MY_VISITS,
    "requests/my-requests.html", "requests/claim-expense.html", "payroll/payslips.html", "inventory/my-assets.html", IT_MINE, IT_NEW, MY_INTERVIEWS, MY_REFERRALS] },   // RC1: My interviews, My referrals
  { group: "Time & Attendance", icon: "attendance", hrefs: [CALENDAR, "attendance/team-attendance.html", ATT_REQUESTS, MY_LOCATIONS, ROSTER, BULK_ATTENDANCE, "leave/leave-approvals.html", "leave/team-leave.html", TEAM_VISITS, TEAM_TASKS,
    "attendance/shifts.html", ATTENDANCE_SOURCES, IMPORT_ATTENDANCE, IMPORT_LEAVE, OFFICES] },   // AD2: Attendance sources
  { group: "Money", icon: "payroll", hrefs: ["payroll/payroll-run.html", PAYROLL_INPUTS, "payroll/salary-structure.html", "finance/tax-deductions.html", "finance/expenses.html", PETTY_CASH, BUDGETS, EXPORT_PAY] },   // TE1: Petty cash, Budgets; PY1: Payroll inputs
  { group: "People", icon: "people", hrefs: [DIRECTORY, ORG_CHART, "users/users-list.html", "users/departments.html", "access/designations.html", "access/roles-list.html", LETTERS, RECRUITMENT, MY_OPENINGS, ONBOARDING, EXITS, HELPDESK_QUEUE, LEARNING, PERFORMANCE, IMPORT_EMPLOYEES, IMPORT_HISTORY] },   // CH1: Letters; OX1: Onboarding, Exit; HD1: Helpdesk, Learning; PM1: Performance; RC1: Recruitment, My openings
  { group: "IT & Assets", icon: "assets", hrefs: [IT_DASHBOARD, IT_REQUESTS, IT_LICENCES, IT_OFFBOARDING, IT_REVIEW, "inventory/items.html", "inventory/asset-assignment.html",
    "inventory/stock-movements.html", "inventory/vendors.html", COMPLETE_DETAILS, IMPORT_ASSETS, IMPORT_STOCK, IMPORT_LICENCES] },
  { group: "System", icon: "system", hrefs: ["system/settings.html", MASTER_DATA, CONNECTED_APPS, WORKFLOWS, NOTIFICATIONS_ADMIN, EXPORT_DATA, REPORT_CATALOG, "system/audit-log.html", ERROR_LOG] },   // AD1; AD2: Approval workflows, Notifications; MD1: Master data
];
const BASE_ITEMS = BASE_NAV.flatMap((g) => g.items);
const itemFor = (href) => PL1_NAV[href] ?? (isFt1Page(href) ? FT1_ITEMS[0] : isMd1Page(href) ? MD1_ITEMS[0] : isRc1Page(href) ? RC1_ITEMS.find((i) => i.href === href) : isAd2Page(href) ? AD2_ITEMS.find((i) => i.href === href) : isAd1Page(href) ? AD1_ITEMS.find((i) => i.href === href) : isEn1Page(href) ? EN1_ITEMS.find((i) => i.href === href) : isPm1Page(href) ? PM1_ITEMS[0] : isHd1Page(href) ? HD1_ITEMS.find((i) => i.href === href) : isOx1Page(href) ? OX1_ITEMS.find((i) => i.href === href) : isCd1Page(href) ? CD1_ITEMS.find((i) => i.href === href) : href === ANNOUNCEMENTS ? ANNOUNCEMENTS_ITEM : href === HELP ? HELP_ITEM : href === MY_LOCATIONS ? MY_LOCATIONS_ITEM : ATT_ITEMS.find((i) => i.href === href) ?? MONEY_ITEMS.find((i) => i.href === href) ?? PEOPLE_PAGE_ITEMS.find((i) => i.href === href) ?? BASE_ITEMS.find((i) => i.href === href));   // AT1: its own pages; TE1 the Money ones; CH1 Letters
// RT3: SD1's areas stay for each page's colour and icon (shell/pageLook.js), so no page changes colour with the sidebar
export const LOOK_NAV = SD1_GROUPS.map(({ hrefs, ...g }) => ({ ...g, items: hrefs.map(itemFor).filter(Boolean) })).filter((g) => g.items.length > 0);
export const UNPLACED = BASE_ITEMS.filter((i) => !SD1_GROUPS.some((g) => g.hrefs.includes(i.href))).map((i) => i.href);
// RT3 (2026-12-20): the sidebar by MODULE, the same groups for every role; each item keeps its own label, icon and permission (the rules above),
// so a person sees only the pages they may open and a group left empty is not drawn. Home is not collapsible. Masters: the hub ("All masters"),
// then every master list, each one click away on its own page (RD2-fix: system/master-data/<key>.html; was the hub's ?list=<key>, and
// Departments and Designations their old pages, which the list's page links to). Offices stays in Time (its list is in Masters too).
const ME_ICON = "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21a8 8 0 0 1 16 0";
const TEAM_ICON = "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75";
const TIME_ICON = "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M12 6v6l4 2";
const PAY_ICON = "M2 6h20v12H2zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M6 12h.01M18 12h.01";
const ASSET_ICON = "M21 16V8l-9-5-9 5v8l9 5 9-5zM3.3 7 12 12l8.7-5M12 22V12";
const LEARN_ICON = "M2 4h7a3 3 0 0 1 3 3v14a2 2 0 0 0-2-2H2zM22 4h-7a3 3 0 0 0-3 3v14a2 2 0 0 1 2-2h8z";
const REPORT_ICON = "M3 3v18h18M7 15l4-4 3 3 5-6";
const MASTER_ICON = "M12 3l9 5-9 5-9-5zM3 12l9 5 9-5M3 16l9 5 9-5";
const SETUP_ICON = "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6M4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4";
const LIST_ICON = "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01";
export const masterListHref = (key) => masterListPage(key);   // RD2-fix: every list on its own page
const masterItem = (href) => (href === MASTER_DATA ? { ...MD1_ITEMS[0], label: "All masters", findAs: "Master data" }
  : masterListOf(href) ? { label: listLabel(masterListOf(href)), icon: "list", iconPath: LIST_ICON, href, permission: MD1_ITEMS[0].permission, masterList: masterListOf(href) }
  : itemFor(href));
export const RT3_GROUPS = [
  { group: "Home", icon: "dashboard", fixed: true, hrefs: ["@landing", "requests/approvals-inbox.html", MY_TODO] },
  { group: "Me", iconPath: ME_ICON, hrefs: ["attendance/my-attendance.html", "leave/my-leave.html", MY_VISITS, MY_LOCATIONS, "requests/my-requests.html", "requests/claim-expense.html",
    "payroll/payslips.html", DOCUMENTS, "inventory/my-assets.html", IT_MINE, IT_NEW, MY_ONBOARDING, MY_INTERVIEWS, MY_REFERRALS], labels: { [DOCUMENTS]: "My documents" } },   // RD2: the label only
  { group: "My team", iconPath: TEAM_ICON, hrefs: ["attendance/team-attendance.html", "leave/team-leave.html", TEAM_VISITS, TEAM_TASKS, MY_OPENINGS] },
  // RD2 (addendum): People keeps the people work; Company takes the company-wide pages (out of People and Help); same items, routes and gating
  { group: "People", icon: "people", hrefs: [DIRECTORY, ORG_CHART, RECRUITMENT, ONBOARDING, EXITS, LETTERS, PERFORMANCE, IMPORT_EMPLOYEES, IMPORT_HISTORY] },
  { group: "Company", icon: "megaphone", hrefs: [ANNOUNCEMENTS, RECOGNITION, ENGAGEMENT, POLICIES, LEARNING] },
  // RD2: Offices here (company/offices.html, the map) and in Masters (master-data/offices.html) are different routes: both kept, this one renamed
  { group: "Time", iconPath: TIME_ICON, hrefs: [CALENDAR, ATT_REQUESTS, ROSTER, "leave/leave-approvals.html", BULK_ATTENDANCE, "attendance/shifts.html", ATTENDANCE_SOURCES, IMPORT_ATTENDANCE, IMPORT_LEAVE, OFFICES], labels: { [OFFICES]: "Office locations" } },
  { group: "Pay", iconPath: PAY_ICON, hrefs: ["payroll/payroll-run.html", PAYROLL_INPUTS, "payroll/salary-structure.html", "finance/tax-deductions.html", "finance/expenses.html", PETTY_CASH, BUDGETS, EXPORT_PAY] },
  { group: "Assets and IT", iconPath: ASSET_ICON, hrefs: [IT_DASHBOARD, IT_REQUESTS, IT_LICENCES, IT_OFFBOARDING, IT_REVIEW, "inventory/items.html", "inventory/asset-assignment.html",
    "inventory/stock-movements.html", "inventory/vendors.html", COMPLETE_DETAILS, IMPORT_ASSETS, IMPORT_STOCK, IMPORT_LICENCES] },
  { group: "Help", iconPath: LEARN_ICON, hrefs: [HELP, HELPDESK_QUEUE, ABOUT] },   // RD2: was "Help and Learning"; Policies and Learning moved to Company; About (everyone)
  { group: "Reports", iconPath: REPORT_ICON, hrefs: [REPORTS_PAGE, REPORT_CATALOG, EXPORT_DATA] },
  { group: "Masters", iconPath: MASTER_ICON, hrefs: [MASTER_DATA] },   // POLISH-1 (D7): the 17 lists open from the hub's cards (and search), not one by one here
  { group: "Setup", iconPath: SETUP_ICON, hrefs: ["users/users-list.html", "access/roles-list.html", "system/audit-log.html", ERROR_LOG, CONNECTED_APPS, "system/settings.html", WORKFLOWS, NOTIFICATIONS_ADMIN] },   // Policies join later
];
// POLISH-1 (D7): every sidebar item its own line icon (24 px, stroke): the pages that shared one with another item get their own here
export const ITEM_ICONS = {
  "it/review.html": "M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6zM9 12l2 2 4-4",
  "it/new.html": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M12 8v8M8 12h8",
  "attendance/team-attendance.html": "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-1a6 6 0 0 1 9-5.2M17 14v3l2 1M17 22a5 5 0 1 0 0-10 5 5 0 0 0 0 10",
  "attendance/requests.html": "M12 21a9 9 0 1 1 9-9M12 7v5l3 2M16 21l5-5-2-2-5 5v2z",
  "leave/team-leave.html": "M3 9h18M8 3v4M16 3v4M5 5h14a2 2 0 0 1 2 2v4M3 7v12a2 2 0 0 0 2 2h5M16 17a2 2 0 1 0 0-4 2 2 0 0 0 0 4M13 21a3 3 0 0 1 6 0",
  "leave/leave-approvals.html": "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M3 10h18M8 3v4M16 3v4M9 15l2 2 4-4",
  "account/my-locations.html": "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
  "visits/team-visits.html": "M6 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4M18 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4M8 17h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7",
  "company/offices.html": "M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4",
  "it/mine.html": "M3 5h18v11H3zM8 20h8M12 16v4M9 10l2 2 4-4",
  "engagement/engagement.html": "M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10",
  "finance/expenses.html": "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6M9 16h3",
  "it/requests.html": "M3 13h5l1 3h6l1-3h5M5 5h14l2 8v6H3v-6z",
  "system/audit-log.html": "M4 6h10M4 12h7M4 18h6M16.5 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M19 16l2.5 2.5",
  "it/dashboard.html": "M4 19a9 9 0 1 1 16 0M12 14l4-5M12 15a1 1 0 1 0 0-2",
  "inventory/asset-assignment.html": "M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8",
  "tasks/team.html": "M3 6h9M3 12h7M3 18h5M17 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6M13 20a4 4 0 0 1 8 0",
  "attendance/bulk.html": "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 17l2 2 4-4",
  "it/offboarding.html": "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M3 21v-1a6 6 0 0 1 12 0v1M16 11h6",
  "recruitment/job-openings.html": "M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 7h18v6H3zM3 13v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6M12 12v2",
  "help/policies.html": "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5",
  "attendance/import-corrections.html": "M21 12a9 9 0 1 1-9-9M12 7v5l3 2M17 3v6M14 6l3 3 3-3",
  "leave/import-balances.html": "M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2M3 10h18M12 13v5M9.5 15.5 12 18l2.5-2.5",
  "inventory/import-assets.html": "M3 8l9-5 9 5v8l-9 5-9-5zM12 8v6M9 11l3 3 3-3",
  "inventory/import-stock.html": "M4 4h16v4H4zM5 8v12h14V8M12 11v6M9.5 14.5 12 17l2.5-2.5",
  "it/import-licences.html": "M15 7a2 2 0 1 1 4 0 2 2 0 0 1-4 0M17 9v4l-2 2 2 2-2 2M3 12h8M8 9l3 3-3 3",
  "system/export-data.html": "M12 8c4.4 0 8-1.3 8-3s-3.6-3-8-3-8 1.3-8 3 3.6 3 8 3M4 5v14c0 1.7 3.6 3 8 3M20 5v7M17 19h6M20 16l3 3-3 3",
  "inventory/complete-details.html": "M9 4h6v3H9zM9 5H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-3M9 14l2 2 4-4",
};
export const APP_NAV = RT3_GROUPS.map(({ hrefs, labels = {}, ...g }) => ({ ...g, items: hrefs.map(masterItem).filter(Boolean).map((i) => (labels[i.href] ? { ...i, label: labels[i.href] } : i)).map((i) => (ITEM_ICONS[i.href] ? { ...i, iconPath: ITEM_ICONS[i.href] } : i)) })).filter((g) => g.items.length > 0);
// RT3: every page SD1 placed is in a module group (a check: empty)
export const RT3_UNPLACED = SD1_GROUPS.flatMap((g) => g.hrefs).filter((h) => !RT3_GROUPS.some((g) => g.hrefs.includes(h)));
// POLISH-1 (D7): the master lists' own pages, found by the menu search and Ctrl K (openable: HR and Admin, as the hub)
const MASTER_LIST_PAGES = LIST_KEYS.map((k) => ({ label: listLabel(k), group: "Masters", href: masterListHref(k) }));
export const APP_OTHER_PAGES = [...MASTER_LIST_PAGES, ...OTHER_PAGES.filter((p) => p.href !== WORKFLOWS && p.href !== MY_NOTIFICATIONS && p.href !== OLD_CANDIDATES), { label: "My notifications", group: "My account", href: MY_NOTIFICATIONS }, { label: "Appearance", group: "My account", href: APPEARANCE },   // MG1: My locations is in the sidebar now
  { label: "Rates and rules", group: "Payroll", href: RATES_RULES }, { label: "Leave policy", group: "Leave", href: LEAVE_POLICY_PAGE },
  { label: "Mail outbox", group: "System", href: MAIL_OUTBOX }, { label: "Visit", group: "Attendance", href: VISIT_PAGE }, { label: "Petty cash", group: "Money", href: PETTY_CASH }, { label: "Budgets", group: "Money", href: BUDGETS }, { label: "Letters", group: "People", href: LETTERS }].filter((p) => !isPlaceholder(p.href));   // E1: found by search, linked from a profile's Account card; F2: no placeholder
const APP_OWN = [OFFICES, MY_LOCATIONS, ABOUT, APPEARANCE, MY_VISITS, VISIT_PAGE, HELP, PLACE_REQUEST];   // SD1: Help; CI2: the place requests
// Rates and rules: Finance and Admin; Leave policy: HR and Admin. They are searched for and linked, not in the sidebar.
export const mayOpenRates = () => can("tax:view") || can("payroll-rules:verify");
export const mayOpenLeavePolicy = () => can("leave:approve") || can("leave-policy:edit");
export const mayOpenOutbox = () => can("accounts:unlock");
export const mayOpenTeamVisits = () => can("visits:view-all") || isManager(getCurrentUserId());
export const openable = (href) => (isPl1Page(href) ? mayOpenPl1Page(href) : isFt1Page(href) ? mayOpenFt1Page(href) : isMd1Page(href) ? mayOpenMd1Page(href) : isRc1Page(href) ? mayOpenRc1Page(href) : isAd2Page(href) ? mayOpenAd2Page(href) : isAd1Page(href) ? mayOpenAd1Page(href) : isEn1Page(href) ? mayOpenEn1Page(href) : isPm1Page(href) ? mayOpenPm1Page(href) : isHd1Page(href) ? mayOpenHd1Page(href) : isOx1Page(href) ? mayOpenOx1Page(href) : isCd1Page(href) ? mayOpenCd1Page(href) : isAttPage(href) ? mayOpenAttPage(href) : isMoneyPage(href) ? mayOpenMoneyPage(href) : isPeoplePage(href) ? mayOpenPeoplePage(href) : isAssetPage(href) ? mayOpenAssetPage(href) : isImportPage(href) ? mayOpenImportPage(href) : isTaskPage(href) ? mayOpenTaskPage(href) : isItPage(href) ? mayOpenItPage(href) : href === RATES_RULES ? mayOpenRates() : href === LEAVE_POLICY_PAGE ? mayOpenLeavePolicy() : href === MAIL_OUTBOX ? mayOpenOutbox() : href === TEAM_VISITS ? mayOpenTeamVisits() : APP_OWN.includes(href) || canOpenPage(href));