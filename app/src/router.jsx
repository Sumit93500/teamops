// Every page keeps its old URL, /pages/<area>/<page>.html, behind the same guard as before (RequireRoute).
// A page not ported yet opens as NotPorted; the sign-in and error pages are PublicPage (round 3). "/" opens the
// role's landing page, or sign in.
// E1: every route sits under AccountGate: someone who must change their password (a temporary one) goes to Set password
// whatever URL they open, and a person whose sign-in was disabled is signed out at the next check (any page change or
// store change, another tab's included). Sign in, Forgot password and Reset password are the app's own pages now
// (pages/AuthPages.jsx); Set password and the Admin's Mail outbox are new.
import { useEffect } from "react";
import { createBrowserRouter, Navigate, Outlet, useLocation } from "react-router-dom";
import { isTopLevel } from "./shell/backNav.js";   // RT2
import RequireRoute from "./RequireRoute.jsx";
import NotPorted from "./NotPorted.jsx";
import MyLeave from "./pages/MyLeave.jsx";
import PublicPage from "./pages/PublicPage.jsx";
import Gallery from "./pages/Gallery.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import EmployeeDashboard from "./pages/EmployeeDashboard.jsx";
import HrDashboard from "./pages/HrDashboard.jsx";
import FinanceDashboard from "./pages/FinanceDashboard.jsx";
import { ShellHost } from "./shell/ShellHost.jsx";   // CI1
import MyAttendance from "./pages/MyAttendance.jsx";
import TeamAttendance from "./pages/TeamAttendance.jsx";
import Shifts from "./pages/Shifts.jsx";
import Regularization from "./pages/Regularization.jsx";
import ApplyLeave from "./pages/ApplyLeave.jsx";
import LeaveApprovals from "./pages/LeaveApprovals.jsx";
import TeamLeave from "./pages/TeamLeave.jsx";
import Holidays from "./pages/Holidays.jsx";
import PayrollRun from "./pages/PayrollRun.jsx";
import Payslips from "./pages/Payslips.jsx";
import PayslipView from "./pages/PayslipView.jsx";
import SalaryStructure from "./pages/SalaryStructure.jsx";
import Expenses from "./pages/Expenses.jsx";
import TaxDeductions from "./pages/TaxDeductions.jsx";
import ApprovalsInbox from "./pages/ApprovalsInbox.jsx";
import MyRequests from "./pages/MyRequests.jsx";
import ClaimExpense from "./pages/ClaimExpense.jsx";
import RolesList from "./pages/RolesList.jsx";
import RoleEditor from "./pages/RoleEditor.jsx";
import Designations from "./pages/Designations.jsx";
import MyProfile from "./pages/MyProfile.jsx";
import ChangePassword from "./pages/ChangePassword.jsx";
import Settings from "./pages/Settings.jsx";
import About from "./pages/About.jsx";
import Offices from "./pages/Offices.jsx";
import MyLocations from "./pages/MyLocations.jsx";
import Appearance from "./pages/Appearance.jsx";
import RatesRules from "./pages/RatesRules.jsx";
import LeavePolicy from "./pages/LeavePolicy.jsx";
import UsersList from "./pages/UsersList.jsx";
import UserForm from "./pages/UserForm.jsx";
import UserProfile from "./pages/UserProfile.jsx";
import Departments from "./pages/Departments.jsx";
import MyVisits from "./pages/MyVisits.jsx";   // CV1
import TeamVisits from "./pages/TeamVisits.jsx";
import VisitDetail from "./pages/VisitDetail.jsx";
import PlaceRequest from "./pages/PlaceRequest.jsx";   // CI2
import Rebuilding from "./pages/Rebuilding.jsx";   // F2
import Announcements from "./pages/Announcements.jsx";   // SD1
import Help from "./pages/Help.jsx";   // SD1
import Policies from "./pages/Policies.jsx";   // PL1
import { POLICIES } from "./routes.js";   // PL1
import MyAssets from "./pages/MyAssets.jsx";   // AS2: the five inventory pages, restored
import Inventory from "./pages/Inventory.jsx";
import AssetAssignment from "./pages/AssetAssignment.jsx";
import StockMovements from "./pages/StockMovements.jsx";
import Vendors from "./pages/Vendors.jsx";
import ItDashboard from "./pages/ItDashboard.jsx";   // IT2: the IT desk's pages
import ItRequests from "./pages/ItRequests.jsx";
import ItRequest from "./pages/ItRequest.jsx";
import ItNew from "./pages/ItNew.jsx";
import MyItRequests from "./pages/MyItRequests.jsx";
import Licences from "./pages/Licences.jsx";
import Offboarding from "./pages/Offboarding.jsx";
import ItReview from "./pages/ItReview.jsx";
import ImportEmployees from "./pages/ImportEmployees.jsx";   // I1
import ImportHistory from "./pages/ImportHistory.jsx";
import ExportPay from "./pages/ExportPay.jsx";
import { ImportAssets, ImportStock, ImportLicences, ImportLeave, ImportAttendance } from "./pages/ImportPages.jsx";   // I2
import ExportData from "./pages/ExportData.jsx";   // I2
import MyTodo from "./pages/MyTodo.jsx";   // TD1
import AttendanceRequests from "./pages/AttendanceRequests.jsx";   // AT1
import Roster from "./pages/Roster.jsx";
import BulkAttendance from "./pages/BulkAttendance.jsx";
import { ATT_REQUESTS, ROSTER, BULK_ATTENDANCE } from "./routes.js";
import PettyCash from "./pages/PettyCash.jsx";   // TE1
import Budgets from "./pages/Budgets.jsx";
import { PETTY_CASH, BUDGETS } from "./routes.js";
import PayrollInputs from "./pages/PayrollInputs.jsx";   // PY1
import { PAYROLL_INPUTS, SETTLEMENT } from "./routes.js";
import Settlement from "./pages/Settlement.jsx";   // PY2
import Letters from "./pages/Letters.jsx";   // CH1
import { LETTERS } from "./routes.js";
import Calendar from "./pages/Calendar.jsx";   // CD1
import Onboarding from "./pages/Onboarding.jsx";   // OX1
import Ticket from "./pages/Ticket.jsx";   // HD1
import HelpdeskQueue from "./pages/HelpdeskQueue.jsx";
import Learning from "./pages/Learning.jsx";
import Performance from "./pages/Performance.jsx";   // PM1
import OnboardingPlan from "./pages/OnboardingPlan.jsx";
import MyOnboarding from "./pages/MyOnboarding.jsx";
import Exits from "./pages/Exits.jsx";
import ExitPlan from "./pages/ExitPlan.jsx";
import Documents from "./pages/Documents.jsx";
import { ONBOARDING, ONBOARDING_PLAN, MY_ONBOARDING, EXITS, EXIT_PLAN, DOCUMENTS } from "./routes.js";
import { HELPDESK_TICKET, HELPDESK_QUEUE, LEARNING, PERFORMANCE } from "./routes.js";   // HD1; PM1
import { RECOGNITION, ENGAGEMENT } from "./routes.js";   // EN1
import Recognition from "./pages/Recognition.jsx";
import Engagement from "./pages/Engagement.jsx";
import Recruitment from "./pages/Recruitment.jsx";   // RC1
import RecruitmentOpening from "./pages/RecruitmentOpening.jsx";
import Candidate from "./pages/Candidate.jsx";
import RecruitmentOffer from "./pages/RecruitmentOffer.jsx";
import { MyOpenings, MyInterviews, MyReferrals } from "./pages/MyRecruitment.jsx";
import { RECRUITMENT, OLD_CANDIDATES, MY_OPENINGS, MY_INTERVIEWS, MY_REFERRALS, OPENING, CANDIDATE, OFFER } from "./routes.js";
import Directory from "./pages/Directory.jsx";
import OrgChart from "./pages/OrgChart.jsx";
import Reports from "./pages/Reports.jsx";
import ReportCatalog from "./pages/ReportCatalog.jsx";   // AD1
import ApprovalWorkflows from "./pages/ApprovalWorkflows.jsx";   // AD2
import MyNotifications from "./pages/MyNotifications.jsx";
import NotificationSettings from "./pages/NotificationSettings.jsx";
import AttendanceSources from "./pages/AttendanceSources.jsx";
import MasterData, { MasterListPage } from "./pages/MasterData.jsx";   // MD1; RD2-fix: a list's own page
import { NOTIFICATIONS_ADMIN, ATTENDANCE_SOURCES, MASTER_DATA, masterListPage } from "./routes.js";
import { LIST_KEYS } from "../../assets/js/data/master-data.js";   // RD2-fix
import ConnectedApps from "./pages/ConnectedApps.jsx";   // FT1
import ConnectedApp from "./pages/ConnectedApp.jsx";
import { CONNECTED_APPS, CONNECTED_APP } from "./routes.js";
import AuditLog from "./pages/AuditLog.jsx";
import { REPORT_CATALOG, ERROR_LOG } from "./routes.js";
import ErrorLog from "./pages/ErrorLog.jsx";   // POLISH-2 (E)
import { CALENDAR, DIRECTORY, ORG_CHART, REPORTS_PAGE } from "./routes.js";
import TeamTasks from "./pages/TeamTasks.jsx";
import CompleteDetails from "./pages/CompleteDetails.jsx";
import { isPlaceholder } from "./shell/placeholders.js";
import { Login, ForgotPassword, ResetPassword, SetPassword, SET_PASSWORD } from "./pages/AuthPages.jsx";
import MailOutbox, { MAIL_OUTBOX } from "./pages/MailOutbox.jsx";
import { sessionAllowed, mustChangePassword } from "../../assets/js/data/credentials.js";
import { IT_DASHBOARD, IT_REQUESTS, IT_REQUEST, IT_NEW, IT_MINE, IT_LICENCES, IT_OFFBOARDING, IT_REVIEW, COMPLETE_DETAILS, IMPORT_EMPLOYEES, IMPORT_HISTORY, EXPORT_PAY, MY_TODO, TEAM_TASKS } from "./routes.js";
import { IMPORT_ASSETS, IMPORT_STOCK, IMPORT_LICENCES, IMPORT_LEAVE, IMPORT_ATTENDANCE, EXPORT_DATA, HELP } from "./routes.js";   // I2, SD1
import { ALL_PAGES, PUBLIC_PAGES, pageUrl, ABOUT, OFFICES, MY_LOCATIONS, APPEARANCE, RATES_RULES, LEAVE_POLICY_PAGE, MY_VISITS, TEAM_VISITS, VISIT_PAGE, PLACE_REQUEST } from "./routes.js";
import { useSession, signOutNow } from "./data/hooks.js";

const PORTED = {
  "leave/my-leave.html": MyLeave,
  "dashboard/admin.html": AdminDashboard,
  "dashboard/employee.html": EmployeeDashboard,
  "dashboard/hr.html": HrDashboard,
  "dashboard/finance.html": FinanceDashboard,
  "attendance/mark-attendance.html": MarkRedirect,   // CI1: the page is gone: check in and out are on the dashboard
  "attendance/my-attendance.html": MyAttendance,
  "attendance/shifts.html": Shifts,   // SH1: built (was a sample page)
  "attendance/team-attendance.html": TeamAttendance,
  "attendance/regularization.html": Regularization,
  "leave/apply-leave.html": ApplyLeave,
  "leave/leave-approvals.html": LeaveApprovals,
  "leave/team-leave.html": TeamLeave,
  "leave/holidays.html": Holidays,
  "payroll/payroll-run.html": PayrollRun,
  "payroll/payslips.html": Payslips,
  "payroll/payslip-view.html": PayslipView,
  "payroll/salary-structure.html": SalaryStructure,
  "finance/expenses.html": Expenses,
  "finance/tax-deductions.html": TaxDeductions,
  "requests/approvals-inbox.html": ApprovalsInbox,
  "requests/my-requests.html": MyRequests,
  "requests/claim-expense.html": ClaimExpense,
  "access/roles-list.html": RolesList,
  "access/role-editor.html": RoleEditor,
  "access/designations.html": Designations,
  "account/my-profile.html": MyProfile,
  "account/change-password.html": ChangePassword,
  "system/settings.html": Settings,
  "system/audit-log.html": AuditLog,   // AD1: the real log (was a placeholder)
  "access/approval-workflows.html": ApprovalWorkflows,   // AD2: real pages again (were placeholders)
  "account/notifications.html": MyNotifications,
  // L1: the users pages, built in the design system
  "users/users-list.html": UsersList,
  "users/user-form.html": UserForm,
  "users/user-profile.html": UserProfile,
  "users/departments.html": Departments,
  // AS2: the inventory pages, on the AS1 register and stock ledger
  "inventory/my-assets.html": MyAssets,
  "inventory/items.html": Inventory,
  "inventory/asset-assignment.html": AssetAssignment,
  "inventory/stock-movements.html": StockMovements,
  "inventory/vendors.html": Vendors,
  "announcements/announcements.html": Announcements,   // SD1: restored
};

// CI1: the old Mark attendance route opens the person's own dashboard, where the Check in / Check out button is
function MarkRedirect() {
  const { role } = useSession();
  return <Navigate to={pageUrl(role?.landing ?? "auth/login.html")} replace />;
}

function Home() {
  const { role, user } = useSession();
  return <Navigate to={pageUrl(role && user ? role.landing : "auth/login.html")} replace />;
}

const AUTH_PAGES = { "auth/login.html": Login, "auth/forgot-password.html": ForgotPassword, "auth/reset-password.html": ResetPassword };

function pageElement(page) {
  if (AUTH_PAGES[page]) { const Page = AUTH_PAGES[page]; return <Page />; }
  if (PUBLIC_PAGES.includes(page)) return <PublicPage page={page} />;
  if (isPlaceholder(page)) return <Rebuilding page={page} />;   // F2: one neutral page for every placeholder
  const Page = PORTED[page];
  return Page ? <Page /> : <NotPorted page={page} />;
}

function AccountGate() {
  const { session, user, userId } = useSession();
  const { pathname } = useLocation();
  const open = pathname === pageUrl(SET_PASSWORD) || PUBLIC_PAGES.some((p) => pathname === pageUrl(p));
  const disabled = Boolean(session && userId && !sessionAllowed(userId));
  // the session ends once the sign-in page shows (ending it before the navigation is done would let the page being left
  // send them to sign in again, without the reason)
  const onLogin = pathname === pageUrl("auth/login.html");
  useEffect(() => { if (disabled && onLogin) signOutNow(); }, [disabled, onLogin]);
  if (disabled && !onLogin) return <Navigate to={`${pageUrl("auth/login.html")}?reason=disabled`} replace />;
  if (!open && user && mustChangePassword(user.id)) return <Navigate to={pageUrl(SET_PASSWORD)} replace />;
  return <ShellHost />;   // CI1: the shell is drawn here once, the page inside it
}

export const router = createBrowserRouter([{ element: <AccountGate />, children: [
  { path: "/", element: <Home /> },
  { path: "/index.html", element: <Home /> },   // POLISH-2 (A2): the old site's entry file, in bookmarks
  { path: pageUrl(SET_PASSWORD), element: <SetPassword /> },   // E1: a new employee's link, or the first sign-in's new password
  { path: pageUrl(MAIL_OUTBOX), element: <MailOutbox /> },   // E1: the demo's Mail outbox (Admin)
  { path: "/gallery", element: <Gallery /> },   // round 4's component gallery (not a product page)
  { path: pageUrl(ABOUT), element: <About /> },   // D2a: the company's About page, for anyone signed in
  { path: pageUrl(OFFICES), element: <Offices /> },   // L1: the offices, for anyone signed in
  { path: pageUrl(MY_LOCATIONS), element: <MyLocations /> },   // L2: your check-in places, for anyone signed in
  { path: pageUrl(APPEARANCE), element: <Appearance /> },   // A1: your appearance, for anyone signed in
  { path: pageUrl(MY_VISITS), element: <MyVisits /> },   // CV1: your client / official visits, for anyone signed in
  { path: pageUrl(TEAM_VISITS), element: <TeamVisits /> },   // CV1: the team's visits (a manager, HR, Admin)
  { path: pageUrl(VISIT_PAGE), element: <VisitDetail /> },   // CV1: one visit and its punch trail
  { path: pageUrl(PLACE_REQUEST), element: <PlaceRequest /> },   // CI2: temporary places and location changes, for anyone signed in
  { path: pageUrl(RATES_RULES), element: <RatesRules /> },   // P4a: the statutory rates and rules (Finance reads, Admin verifies)
  { path: pageUrl(LEAVE_POLICY_PAGE), element: <LeavePolicy /> },   // P4b: the tenure leave policy (HR reads, Admin edits)
  { path: pageUrl(IT_DASHBOARD), element: <ItDashboard /> },   // IT2: the IT desk (each page carries its own guard: ui/OwnPage.jsx)
  { path: pageUrl(IT_REQUESTS), element: <ItRequests /> },
  { path: pageUrl(IT_REQUEST), element: <ItRequest /> },
  { path: pageUrl(IT_NEW), element: <ItNew /> },
  { path: pageUrl(IT_MINE), element: <MyItRequests /> },
  { path: pageUrl(IT_LICENCES), element: <Licences /> },
  { path: pageUrl(IT_OFFBOARDING), element: <Offboarding /> },
  { path: pageUrl(IT_REVIEW), element: <ItReview /> },
  { path: pageUrl(COMPLETE_DETAILS), element: <CompleteDetails /> },   // IT2: the imported assets that still lack details
  { path: pageUrl(IMPORT_EMPLOYEES), element: <ImportEmployees /> },   // I1: imports and exports
  { path: pageUrl(IMPORT_HISTORY), element: <ImportHistory /> },
  { path: pageUrl(EXPORT_PAY), element: <ExportPay /> },
  { path: pageUrl(IMPORT_ASSETS), element: <ImportAssets /> },   // I2: the next imports, Export data
  { path: pageUrl(IMPORT_STOCK), element: <ImportStock /> },
  { path: pageUrl(IMPORT_LICENCES), element: <ImportLicences /> },
  { path: pageUrl(IMPORT_LEAVE), element: <ImportLeave /> },
  { path: pageUrl(IMPORT_ATTENDANCE), element: <ImportAttendance /> },
  { path: pageUrl(EXPORT_DATA), element: <ExportData /> },
  { path: pageUrl(HELP), element: <Help /> },   // SD1
  { path: pageUrl(POLICIES), element: <Policies /> },   // PL1: the Policy Library (its own guard: policies:read)
  { path: pageUrl(ATT_REQUESTS), element: <AttendanceRequests /> },   // AT1: attendance requests, the roster, bulk attendance
  { path: pageUrl(ROSTER), element: <Roster /> },
  { path: pageUrl(BULK_ATTENDANCE), element: <BulkAttendance /> },
  { path: pageUrl(PETTY_CASH), element: <PettyCash /> },   // TE1: petty cash and budgets (each page carries its own guard)
  { path: pageUrl(BUDGETS), element: <Budgets /> },
  { path: pageUrl(SETTLEMENT), element: <Settlement /> },   // PY2 (the page says it isn't yours)
  { path: pageUrl(PAYROLL_INPUTS), element: <PayrollInputs /> },   // PY1 (the page carries its own guard)
  { path: pageUrl(LETTERS), element: <Letters /> },   // CH1: letters, templates and HR's rules (the page carries its own guard)
  { path: pageUrl(CALENDAR), element: <Calendar /> },   // CD1: calendar, directory, org chart, reports (each page carries its own guard)
  { path: pageUrl(DIRECTORY), element: <Directory /> },
  { path: pageUrl(ORG_CHART), element: <OrgChart /> },
  { path: pageUrl(REPORTS_PAGE), element: <Reports /> },
  { path: pageUrl(REPORT_CATALOG), element: <ReportCatalog /> },   // AD1
  { path: pageUrl(ERROR_LOG), element: <ErrorLog /> },   // POLISH-2 (E): the page carries its own guard
  { path: pageUrl(NOTIFICATIONS_ADMIN), element: <NotificationSettings /> },   // AD2
  { path: pageUrl(ATTENDANCE_SOURCES), element: <AttendanceSources /> },
  { path: pageUrl(MASTER_DATA), element: <MasterData /> },
  ...LIST_KEYS.map((list) => ({ path: pageUrl(masterListPage(list)), element: <MasterListPage key={list} list={list} /> })),   // RD2-fix: an unknown list falls to "*" (404)
  { path: pageUrl(CONNECTED_APPS), element: <ConnectedApps /> },   // FT1
  { path: pageUrl(CONNECTED_APP), element: <ConnectedApp /> },
  { path: pageUrl(ONBOARDING), element: <Onboarding /> },   // OX1: onboarding, exit, documents (each page carries its own guard)
  { path: pageUrl(ONBOARDING_PLAN), element: <OnboardingPlan /> },
  { path: pageUrl(MY_ONBOARDING), element: <MyOnboarding /> },
  { path: pageUrl(EXITS), element: <Exits /> },
  { path: pageUrl(EXIT_PLAN), element: <ExitPlan /> },
  { path: pageUrl(DOCUMENTS), element: <Documents /> },
  { path: pageUrl(HELPDESK_TICKET), element: <Ticket /> },   // HD1: helpdesk and learning (each page carries its own guard)
  { path: pageUrl(HELPDESK_QUEUE), element: <HelpdeskQueue /> },
  { path: pageUrl(LEARNING), element: <Learning /> },
  { path: pageUrl(PERFORMANCE), element: <Performance /> },   // PM1
  { path: pageUrl(RECOGNITION), element: <Recognition /> },   // EN1
  { path: pageUrl(ENGAGEMENT), element: <Engagement /> },
  { path: pageUrl(RECRUITMENT), element: <Recruitment /> },   // RC1: recruitment (each page carries its own guard)
  { path: pageUrl(OLD_CANDIDATES), element: <Navigate to={`${pageUrl(RECRUITMENT)}?tab=candidates`} replace /> },
  { path: pageUrl(MY_OPENINGS), element: <MyOpenings /> },
  { path: pageUrl(MY_INTERVIEWS), element: <MyInterviews /> },
  { path: pageUrl(MY_REFERRALS), element: <MyReferrals /> },
  { path: pageUrl(OPENING), element: <RecruitmentOpening /> },
  { path: pageUrl(CANDIDATE), element: <Candidate /> },
  { path: pageUrl(OFFER), element: <RecruitmentOffer /> },
  { path: pageUrl(MY_TODO), element: <MyTodo /> },   // TD1: the to-do
  { path: pageUrl(TEAM_TASKS), element: <TeamTasks /> },
  ...ALL_PAGES.map((page) => ({ path: pageUrl(page), element: <RequireRoute page={page}>{pageElement(page)}</RequireRoute> })),
  { path: "*", element: <Navigate to={pageUrl("errors/404.html")} replace /> },
] }]);

// RT2: the routed pages and which are top-level (no Back), read by tests/live/react/back.mjs for its coverage count
if (typeof window !== "undefined") window.__officeosPages = () => router.routes[0].children.map((c) => c.path).filter((p) => p?.startsWith("/pages/")).map((p) => ({ page: p.slice(7), top: isTopLevel(p.slice(7)) }));
