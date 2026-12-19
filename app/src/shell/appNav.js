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
import { REPORT_CATALOG, WORKFLOWS, NOTIFICATIONS_ADMIN, ATTENDANCE_SOURCES, MY_NOTIFICATIONS, MASTER_DATA, CONNECTED_APPS } from "../routes.js";
import { CALENDAR, DIRECTORY, ORG_CHART, REPORTS_PAGE, ONBOARDING, MY_ONBOARDING, EXITS, DOCUMENTS } from "../routes.js";
import { OX1_ITEMS, isOx1Page, mayOpenOx1Page } from "./ox1Access.js";   // OX1
import { HD1_ITEMS, isHd1Page, mayOpenHd1Page } from "./hd1Access.js";   // HD1
import { HELPDESK_QUEUE, LEARNING, PERFORMANCE } from "../routes.js";
import { PM1_ITEMS, isPm1Page, mayOpenPm1Page } from "./pm1Access.js";   // PM1
import { EN1_ITEMS, isEn1Page, mayOpenEn1Page } from "./en1Access.js";   // EN1
import { RECOGNITION, ENGAGEMENT } from "../routes.js";
import { RC1_ITEMS, isRc1Page, mayOpenRc1Page } from "./rc1Access.js";   // RC1
import { RECRUITMENT, OLD_CANDIDATES, MY_OPENINGS, MY_INTERVIEWS, MY_REFERRALS } from "../routes.js";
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
  { group: "System", icon: "system", hrefs: ["system/settings.html", MASTER_DATA, CONNECTED_APPS, WORKFLOWS, NOTIFICATIONS_ADMIN, EXPORT_DATA, REPORT_CATALOG, "system/audit-log.html"] },   // AD1; AD2: Approval workflows, Notifications; MD1: Master data
];
const BASE_ITEMS = BASE_NAV.flatMap((g) => g.items);
const itemFor = (href) => (isFt1Page(href) ? FT1_ITEMS[0] : isMd1Page(href) ? MD1_ITEMS[0] : isRc1Page(href) ? RC1_ITEMS.find((i) => i.href === href) : isAd2Page(href) ? AD2_ITEMS.find((i) => i.href === href) : isAd1Page(href) ? AD1_ITEMS[0] : isEn1Page(href) ? EN1_ITEMS.find((i) => i.href === href) : isPm1Page(href) ? PM1_ITEMS[0] : isHd1Page(href) ? HD1_ITEMS.find((i) => i.href === href) : isOx1Page(href) ? OX1_ITEMS.find((i) => i.href === href) : isCd1Page(href) ? CD1_ITEMS.find((i) => i.href === href) : href === ANNOUNCEMENTS ? ANNOUNCEMENTS_ITEM : href === HELP ? HELP_ITEM : href === MY_LOCATIONS ? MY_LOCATIONS_ITEM : ATT_ITEMS.find((i) => i.href === href) ?? MONEY_ITEMS.find((i) => i.href === href) ?? PEOPLE_PAGE_ITEMS.find((i) => i.href === href) ?? BASE_ITEMS.find((i) => i.href === href));   // AT1: its own pages; TE1 the Money ones; CH1 Letters
export const APP_NAV = SD1_GROUPS.map(({ hrefs, ...g }) => ({ ...g, items: hrefs.map(itemFor).filter(Boolean) })).filter((g) => g.items.length > 0);
export const UNPLACED = BASE_ITEMS.filter((i) => !SD1_GROUPS.some((g) => g.hrefs.includes(i.href))).map((i) => i.href);
export const APP_OTHER_PAGES = [...OTHER_PAGES.filter((p) => p.href !== WORKFLOWS && p.href !== MY_NOTIFICATIONS && p.href !== OLD_CANDIDATES), { label: "My notifications", group: "My account", href: MY_NOTIFICATIONS }, { label: "Appearance", group: "My account", href: APPEARANCE },   // MG1: My locations is in the sidebar now
  { label: "Rates and rules", group: "Payroll", href: RATES_RULES }, { label: "Leave policy", group: "Leave", href: LEAVE_POLICY_PAGE },
  { label: "Mail outbox", group: "System", href: MAIL_OUTBOX }, { label: "Visit", group: "Attendance", href: VISIT_PAGE }, { label: "Petty cash", group: "Money", href: PETTY_CASH }, { label: "Budgets", group: "Money", href: BUDGETS }, { label: "Letters", group: "People", href: LETTERS }].filter((p) => !isPlaceholder(p.href));   // E1: found by search, linked from a profile's Account card; F2: no placeholder
const APP_OWN = [OFFICES, MY_LOCATIONS, ABOUT, APPEARANCE, MY_VISITS, VISIT_PAGE, HELP, PLACE_REQUEST];   // SD1: Help; CI2: the place requests
// Rates and rules: Finance and Admin; Leave policy: HR and Admin. They are searched for and linked, not in the sidebar.
export const mayOpenRates = () => can("tax:view") || can("payroll-rules:verify");
export const mayOpenLeavePolicy = () => can("leave:approve") || can("leave-policy:edit");
export const mayOpenOutbox = () => can("accounts:unlock");
export const mayOpenTeamVisits = () => can("visits:view-all") || isManager(getCurrentUserId());
export const openable = (href) => (isFt1Page(href) ? mayOpenFt1Page(href) : isMd1Page(href) ? mayOpenMd1Page(href) : isRc1Page(href) ? mayOpenRc1Page(href) : isAd2Page(href) ? mayOpenAd2Page(href) : isAd1Page(href) ? mayOpenAd1Page(href) : isEn1Page(href) ? mayOpenEn1Page(href) : isPm1Page(href) ? mayOpenPm1Page(href) : isHd1Page(href) ? mayOpenHd1Page(href) : isOx1Page(href) ? mayOpenOx1Page(href) : isCd1Page(href) ? mayOpenCd1Page(href) : isAttPage(href) ? mayOpenAttPage(href) : isMoneyPage(href) ? mayOpenMoneyPage(href) : isPeoplePage(href) ? mayOpenPeoplePage(href) : isAssetPage(href) ? mayOpenAssetPage(href) : isImportPage(href) ? mayOpenImportPage(href) : isTaskPage(href) ? mayOpenTaskPage(href) : isItPage(href) ? mayOpenItPage(href) : href === RATES_RULES ? mayOpenRates() : href === LEAVE_POLICY_PAGE ? mayOpenLeavePolicy() : href === MAIL_OUTBOX ? mayOpenOutbox() : href === TEAM_VISITS ? mayOpenTeamVisits() : APP_OWN.includes(href) || canOpenPage(href));