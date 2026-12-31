// Every page keeps its old URL: /pages/<area>/<page>.html. config/routes.js (the permission each page needs)
// and config/nav.js (the sidebar and search) name pages by that same key, so they are reused unchanged.
import { ROUTES } from "../../assets/js/config/routes.js";

// The pages anyone may open, signed in or not (core/guard.js keeps the same list, not exported).
export const PUBLIC_PAGES = [
  "auth/login.html", "auth/forgot-password.html", "auth/reset-password.html", "auth/two-factor.html",
  "errors/403.html", "errors/404.html", "errors/500.html",
];

// All 55 pages: the 48 routed ones and the 7 public ones.
export const ALL_PAGES = [...Object.keys(ROUTES), ...PUBLIC_PAGES];

// The About page (D2a): the app's own, not one of the 55 old pages; anyone signed in may open it.
export const ABOUT = "company/about.html";

// The Offices page (L1): also the app's own; everyone signed in may open it (offices:view is everyone's self-service).
export const OFFICES = "company/offices.html";

// My locations (L2): the app's own; everyone signed in may open it (home places need HR's home check-in switch).
export const MY_LOCATIONS = "account/my-locations.html";

// Appearance (A1): the app's own; everyone signed in may open it (Settings, where Admins also find it, is Admins' only).
export const APPEARANCE = "account/appearance.html";

// Rates and rules (P4a): the app's own; the dated statutory rows, their sources and who verified them. Admin (verifies, adds
// rows) and Finance (reads): payroll-rules:verify or tax:view.
export const RATES_RULES = "payroll/rates-rules.html";

// Leave policy (P4b): the app's own; the tenure leave policy by band. Admin edits, HR reads (leave-policy:edit or leave:approve).
export const LEAVE_POLICY_PAGE = "leave/leave-policy.html";

// Mail outbox (E1): the app's own; what OfficeOS would email (sign-in details, reset links). Admin only (accounts:unlock).
export const MAIL_OUTBOX = "system/mail-outbox.html";

// Visits (CV1): the app's own pages. My visits: everyone signed in; Team visits: managers, HR and Admin (isManager or visits:view-all);
// Visit: one visit, for the person, their manager, HR and Admin (the page says who can't see it).
export const MY_VISITS = "visits/my-visits.html";
export const TEAM_VISITS = "visits/team-visits.html";
export const VISIT_PAGE = "visits/visit.html";

// Check-in place requests (CI2): the app's own page, for anyone signed in; a child of My locations. ?id=PC-n opens one location change.
export const PLACE_REQUEST = "account/place-request.html";

// The IT desk (IT2): the app's own pages. The dashboard, the requests list and the licences: IT and the Admin (it:requests-handle or it:approve;
// licences it:licences-manage or it:licences-view-costs); one request: whoever may see it; raising a request and My IT requests: everyone;
// Offboarding: it:offboard or the Admin; the review trail: it:activity-review (the Admin). Complete details: assets:manage.
export const IT_DASHBOARD = "it/dashboard.html";
export const IT_REQUESTS = "it/requests.html";
export const IT_REQUEST = "it/request.html";
export const IT_NEW = "it/new.html";
export const IT_MINE = "it/mine.html";
export const IT_LICENCES = "it/licences.html";
export const IT_OFFBOARDING = "it/offboarding.html";
export const IT_REVIEW = "it/review.html";
export const COMPLETE_DETAILS = "inventory/complete-details.html";
// TD1: the to-do (shell/taskAccess.js): My to-do for everyone, Team tasks for managers, HR and the Admin
export const MY_TODO = "tasks/my-todo.html";
export const TEAM_TASKS = "tasks/team.html";
// I1: imports and exports (shell/importAccess.js): Import employees (import:employees), Import history (import:history-view), Export pay
// details (export:employees-pay)
export const IMPORT_EMPLOYEES = "people/import-employees.html";
export const IMPORT_HISTORY = "people/import-history.html";
export const EXPORT_PAY = "payroll/export-pay.html";
// I2: the next imports (each in its area's folder) and Export data (shell/importAccess.js)
export const IMPORT_ASSETS = "inventory/import-assets.html";
export const IMPORT_STOCK = "inventory/import-stock.html";
export const IMPORT_LICENCES = "it/import-licences.html";
export const IMPORT_LEAVE = "leave/import-balances.html";
export const IMPORT_ATTENDANCE = "attendance/import-corrections.html";
export const EXPORT_DATA = "system/export-data.html";
// SD1: Announcements is the old page's route (config/routes.js, announcements:view), now a real page; Help is the app's own (everyone signed in)
export const ANNOUNCEMENTS = "announcements/announcements.html";
export const HELP = "help/help.html";
// PL1: the Policy Library (pages/Policies.jsx, shell/pl1Access.js): everyone with policies:read
export const POLICIES = "help/policies.html";
// AT1: the app's own attendance pages (shell/attendanceAccess.js): Attendance requests (everyone: a day fix, a shift change, the team's to decide),
// Roster (shifts:view: everyone, by the relation), Bulk attendance (attendance:bulk-mark: HR, Admin)
export const ATT_REQUESTS = "attendance/requests.html";
export const ROSTER = "attendance/roster.html";
export const BULK_ATTENDANCE = "attendance/bulk.html";
// TE1: the app's own Money pages (shell/moneyAccess.js): Petty cash (pettycash:view, or a fund's custodian), Budgets (budgets:manage)
export const PETTY_CASH = "finance/petty-cash.html";
export const BUDGETS = "finance/budgets.html";
export const SETTLEMENT = "payroll/settlement.html";   // PY2: one final settlement (?id=): HR, Finance, and the person once it is approved
export const PAYROLL_INPUTS = "payroll/payroll-inputs.html";   // PY1: HR and Finance (shell/moneyAccess.js, docs/payroll-inputs.md)
// CH1: the app's own People page (shell/peopleAccess.js): Letters (letters:issue or letters:manage: HR; the Admin)
export const LETTERS = "users/letters.html";

// CD1: the app's own Calendar (Time & Attendance), Directory and Org chart (People), Reports (Main): shell/cd1Access.js
export const CALENDAR = "calendar/calendar.html";
export const DIRECTORY = "users/directory.html";
export const ORG_CHART = "users/org-chart.html";
export const REPORTS_PAGE = "reports/reports.html";
// AD1: the Admin's report catalog (settings:edit; shell/ad1Access.js). The audit log is the old route system/audit-log.html
export const REPORT_CATALOG = "system/report-catalog.html";
export const ERROR_LOG = "system/error-log.html";   // POLISH-2 (E): what went wrong in this browser, for an Admin
// AD2 (shell/ad2Access.js): Approval workflows and My notifications take back the old routes; Notifications (the Admin's) and Attendance sources are new
export const WORKFLOWS = "access/approval-workflows.html";
export const MY_NOTIFICATIONS = "account/notifications.html";
export const NOTIFICATIONS_ADMIN = "system/notifications.html";
export const ATTENDANCE_SOURCES = "attendance/attendance-sources.html";
export const MASTER_DATA = "system/master-data.html";   // MD1: shell/md1Access.js, docs/master-data.md
// RD2-fix (item 4, approved): each master list on its own page, /pages/system/master-data/<list>.html (the hub's old ?list=<list> redirects there)
export const MASTER_LIST_PREFIX = "system/master-data/";
export const masterListPage = (list) => `${MASTER_LIST_PREFIX}${list}.html`;
export const masterListOf = (page) => (typeof page === "string" && page.startsWith(MASTER_LIST_PREFIX) && page.endsWith(".html") ? page.slice(MASTER_LIST_PREFIX.length, -5) : null);
// FT1: Connected apps (System; integrations:manage, the Admin only; shell/ft1Access.js, docs/connected-apps.md) and one app's page (?app=)
export const CONNECTED_APPS = "system/connected-apps.html";
export const CONNECTED_APP = "system/connected-app.html";

// OX1: the app's own pages (shell/ox1Access.js): Onboarding and Exit (People: onboarding:manage, exit:manage), one plan each (?id=; whoever has a
// task in it), My onboarding (My work: while the person has a plan) and Documents (Main: everyone)
export const ONBOARDING = "people/onboarding.html";
export const ONBOARDING_PLAN = "people/onboarding-plan.html";
export const MY_ONBOARDING = "account/my-onboarding.html";
export const EXITS = "people/exits.html";
export const EXIT_PLAN = "people/exit-plan.html";
export const DOCUMENTS = "documents/documents.html";

// "leave/holidays.html" -> "/pages/leave/holidays.html"
export const pageUrl = (key) => `/pages/${key}`;
// HD1: the app's own pages (shell/hd1Access.js, docs/helpdesk-learning.md): one helpdesk ticket (?id=), HR's queue (helpdesk:manage), Learning (everyone)
export const HELPDESK_TICKET = "helpdesk/ticket.html";
export const HELPDESK_QUEUE = "helpdesk/queue.html";
export const LEARNING = "learning/learning.html";
// PM1: Performance (shell/pm1Access.js, docs/performance-1.md): everyone signed in; the team and cycles tabs have their own rules
export const PERFORMANCE = "performance/performance.html";
// RC1: recruitment (shell/rc1Access.js, docs/recruitment.md). Recruitment keeps the old page's address; the old Candidates address opens its Candidates tab
export const RECRUITMENT = "recruitment/job-openings.html";
export const OLD_CANDIDATES = "recruitment/candidates.html";
export const MY_OPENINGS = "recruitment/my-openings.html";
export const MY_INTERVIEWS = "recruitment/my-interviews.html";
export const MY_REFERRALS = "recruitment/my-referrals.html";
export const OPENING = "recruitment/opening.html";
export const CANDIDATE = "recruitment/candidate.html";
export const OFFER = "recruitment/offer.html";
export const RECOGNITION = "recognition/recognition.html";   // EN1
export const ENGAGEMENT = "engagement/engagement.html";
