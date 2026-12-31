# Redesign coverage (RD2)

Every route the React router serves (app/src/router.jsx: its paths, the PORTED old URLs, config/routes.js and the public pages), with
where the RD1/RD2 redesign stands on it. Written by `notes/rd2-wip/scripts/coverage.py` from the router; a later session continues
from this file: a route is **done** only after the sweep (light and dark, 1440 px and 390 px, two accents) flagged nothing on it.

Statuses: **todo**, **done**, **exempt** (with the reason), **not done** (with the reason).

Counts: done 123, exempt 4 (of 127).

Addendum 3 (the field select, ui/Select.jsx, Kit's Select): native select count before = 50, after = 0 (the one left is the Select
component's own, under its pill).

Addendum 4 (the phone home order): on every role's home with attendance, Your day is the first card after the greeting at 390 x 844 (DOM order =
what a phone shows), Check in / Check out in the first screen; the Admin's Today's rhythm compact on a phone; Nova smaller, above the bar.

| route | page | area | status | notes |
|---|---|---|---|---|
| `/` | Home | - | exempt (a redirect to the role's landing page; nothing drawn) |  |
| `/gallery` | Gallery | - | exempt (round 4's component gallery for developers, not a product page) |  |
| `access/approval-workflows.html` | ApprovalWorkflows | access | done | sweep 2026-12-31: 8 shots, 0 flags |
| `access/delegation.html` | Rebuilding | access | done | sweep 2026-12-31: 8 shots, 0 flags |
| `access/designations.html` | Designations | access | done | sweep 2026-12-31: 8 shots, 0 flags |
| `access/role-editor.html` | RoleEditor | access | done | sweep 2026-12-31: 8 shots, 0 flags |
| `access/roles-list.html` | RolesList | access | done | sweep 2026-12-31: 8 shots, 0 flags |
| `account/appearance.html` | Appearance | account | done | sweep 2026-12-31: 8 shots, 0 flags |
| `account/change-password.html` | ChangePassword | account | done | sweep 2026-12-31: 8 shots, 0 flags |
| `account/my-locations.html` | MyLocations | account | done | sweep 2026-12-31: 8 shots, 0 flags |
| `account/my-onboarding.html` | MyOnboarding | account | done | sweep 2026-12-31: 8 shots, 0 flags |
| `account/my-profile.html` | MyProfile | account | done | sweep 2026-12-31: 8 shots, 0 flags |
| `account/notifications.html` | MyNotifications | account | done | sweep 2026-12-31: 8 shots, 0 flags |
| `account/place-request.html` | PlaceRequest | account | done | sweep 2026-12-31: 8 shots, 0 flags |
| `account/sessions.html` | Rebuilding | account | done | sweep 2026-12-31: 8 shots, 0 flags |
| `announcements/announcements.html` | Announcements | announcements | done | sweep 2026-12-31: 8 shots, 0 flags |
| `attendance/attendance-sources.html` | AttendanceSources | attendance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `attendance/bulk.html` | BulkAttendance | attendance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `attendance/import-corrections.html` | ImportAttendance | attendance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `attendance/mark-attendance.html` | MarkRedirect | attendance | exempt (CI1: a redirect to the person's home, where Check in is) |  |
| `attendance/my-attendance.html` | MyAttendance | attendance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `attendance/regularization.html` | Regularization | attendance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `attendance/requests.html` | AttendanceRequests | attendance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `attendance/roster.html` | Roster | attendance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `attendance/shifts.html` | Shifts | attendance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `attendance/team-attendance.html` | TeamAttendance | attendance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `auth/forgot-password.html` | AuthPages | auth | done | sweep 2026-12-31: 8 shots, 0 flags |
| `auth/login.html` | AuthPages | auth | done | sweep 2026-12-31: 8 shots, 0 flags |
| `auth/reset-password.html` | AuthPages | auth | done | sweep 2026-12-31: 8 shots, 0 flags |
| `auth/set-password.html` | SetPassword | auth | done | sweep 2026-12-31: 8 shots, 0 flags |
| `auth/two-factor.html` | AuthPages | auth | done | sweep 2026-12-31: 8 shots, 0 flags |
| `calendar/calendar.html` | Calendar | calendar | done | sweep 2026-12-31: 8 shots, 0 flags |
| `company/about.html` | About | company | done | sweep 2026-12-31: 8 shots, 0 flags |
| `company/offices.html` | Offices | company | done | sweep 2026-12-31: 8 shots, 0 flags |
| `dashboard/admin.html` | AdminDashboard | dashboard | done | sweep 2026-12-31: 8 shots, 0 flags |
| `dashboard/employee.html` | EmployeeDashboard | dashboard | done | sweep 2026-12-31: 8 shots, 0 flags |
| `dashboard/finance.html` | FinanceDashboard | dashboard | done | sweep 2026-12-31: 8 shots, 0 flags |
| `dashboard/hr.html` | HrDashboard | dashboard | done | sweep 2026-12-31: 8 shots, 0 flags |
| `documents/documents.html` | Documents | documents | done | sweep 2026-12-31: 8 shots, 0 flags |
| `engagement/engagement.html` | Engagement | engagement | done | sweep 2026-12-31: 8 shots, 0 flags |
| `errors/403.html` | PublicPage | errors | done | sweep 2026-12-31: 8 shots, 0 flags |
| `errors/404.html` | PublicPage | errors | done | sweep 2026-12-31: 8 shots, 0 flags |
| `errors/500.html` | PublicPage | errors | done | sweep 2026-12-31: 8 shots, 0 flags |
| `finance/budgets.html` | Budgets | finance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `finance/expenses.html` | Expenses | finance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `finance/petty-cash.html` | PettyCash | finance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `finance/tax-deductions.html` | TaxDeductions | finance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `help/help.html` | Help | help | done | sweep 2026-12-31: 8 shots, 0 flags |
| `help/policies.html` | Policies | help | done | sweep 2026-12-31: 8 shots, 0 flags |
| `helpdesk/queue.html` | HelpdeskQueue | helpdesk | done | sweep 2026-12-31: 8 shots, 0 flags |
| `helpdesk/ticket.html` | Ticket | helpdesk | done | sweep 2026-12-31: 8 shots, 0 flags |
| `inventory/asset-assignment.html` | AssetAssignment | inventory | done | sweep 2026-12-31: 8 shots, 0 flags |
| `inventory/complete-details.html` | CompleteDetails | inventory | done | sweep 2026-12-31: 8 shots, 0 flags |
| `inventory/import-assets.html` | ImportAssets | inventory | done | sweep 2026-12-31: 8 shots, 0 flags |
| `inventory/import-stock.html` | ImportStock | inventory | done | sweep 2026-12-31: 8 shots, 0 flags |
| `inventory/items.html` | Inventory | inventory | done | sweep 2026-12-31: 8 shots, 0 flags |
| `inventory/my-assets.html` | MyAssets | inventory | done | sweep 2026-12-31: 8 shots, 0 flags |
| `inventory/stock-movements.html` | StockMovements | inventory | done | sweep 2026-12-31: 8 shots, 0 flags |
| `inventory/vendors.html` | Vendors | inventory | done | sweep 2026-12-31: 8 shots, 0 flags |
| `it/dashboard.html` | ItDashboard | it | done | sweep 2026-12-31: 8 shots, 0 flags |
| `it/import-licences.html` | ImportLicences | it | done | sweep 2026-12-31: 8 shots, 0 flags |
| `it/licences.html` | Licences | it | done | sweep 2026-12-31: 8 shots, 0 flags |
| `it/mine.html` | MyItRequests | it | done | sweep 2026-12-31: 8 shots, 0 flags |
| `it/new.html` | ItNew | it | done | sweep 2026-12-31: 8 shots, 0 flags |
| `it/offboarding.html` | Offboarding | it | done | sweep 2026-12-31: 8 shots, 0 flags |
| `it/request.html` | ItRequest | it | done | sweep 2026-12-31: 8 shots, 0 flags |
| `it/requests.html` | ItRequests | it | done | sweep 2026-12-31: 8 shots, 0 flags |
| `it/review.html` | ItReview | it | done | sweep 2026-12-31: 8 shots, 0 flags |
| `learning/learning.html` | Learning | learning | done | sweep 2026-12-31: 8 shots, 0 flags |
| `leave/apply-leave.html` | ApplyLeave | leave | done | sweep 2026-12-31: 8 shots, 0 flags |
| `leave/holidays.html` | Holidays | leave | done | sweep 2026-12-31: 8 shots, 0 flags |
| `leave/import-balances.html` | ImportLeave | leave | done | sweep 2026-12-31: 8 shots, 0 flags |
| `leave/leave-approvals.html` | LeaveApprovals | leave | done | sweep 2026-12-31: 8 shots, 0 flags |
| `leave/leave-policy.html` | LeavePolicy | leave | done | sweep 2026-12-31: 8 shots, 0 flags |
| `leave/my-leave.html` | MyLeave | leave | done | sweep 2026-12-31: 8 shots, 0 flags |
| `leave/team-leave.html` | TeamLeave | leave | done | sweep 2026-12-31: 8 shots, 0 flags |
| `payroll/export-pay.html` | ExportPay | payroll | done | sweep 2026-12-31: 8 shots, 0 flags |
| `payroll/payroll-inputs.html` | PayrollInputs | payroll | done | sweep 2026-12-31: 8 shots, 0 flags |
| `payroll/payroll-run.html` | PayrollRun | payroll | done | sweep 2026-12-31: 8 shots, 0 flags |
| `payroll/payslip-view.html` | PayslipView | payroll | done | sweep 2026-12-31: 8 shots, 0 flags |
| `payroll/payslips.html` | Payslips | payroll | done | sweep 2026-12-31: 8 shots, 0 flags |
| `payroll/rates-rules.html` | RatesRules | payroll | done | sweep 2026-12-31: 8 shots, 0 flags |
| `payroll/salary-structure.html` | SalaryStructure | payroll | done | sweep 2026-12-31: 8 shots, 0 flags |
| `payroll/settlement.html` | Settlement | payroll | done | sweep 2026-12-31: 8 shots, 0 flags |
| `people/exit-plan.html` | ExitPlan | people | done | sweep 2026-12-31: 8 shots, 0 flags |
| `people/exits.html` | Exits | people | done | sweep 2026-12-31: 8 shots, 0 flags |
| `people/import-employees.html` | ImportEmployees | people | done | sweep 2026-12-31: 8 shots, 0 flags |
| `people/import-history.html` | ImportHistory | people | done | sweep 2026-12-31: 8 shots, 0 flags |
| `people/onboarding-plan.html` | OnboardingPlan | people | done | sweep 2026-12-31: 8 shots, 0 flags |
| `people/onboarding.html` | Onboarding | people | done | sweep 2026-12-31: 8 shots, 0 flags |
| `performance/performance.html` | Performance | performance | done | sweep 2026-12-31: 8 shots, 0 flags |
| `recognition/recognition.html` | Recognition | recognition | done | sweep 2026-12-31: 8 shots, 0 flags |
| `recruitment/candidate.html` | Candidate | recruitment | done | sweep 2026-12-31: 8 shots, 0 flags |
| `recruitment/candidates.html` | Navigate | recruitment | exempt (a redirect to Job openings' candidates) |  |
| `recruitment/job-openings.html` | Recruitment | recruitment | done | sweep 2026-12-31: 8 shots, 0 flags |
| `recruitment/my-interviews.html` | MyInterviews | recruitment | done | sweep 2026-12-31: 8 shots, 0 flags |
| `recruitment/my-openings.html` | MyOpenings | recruitment | done | sweep 2026-12-31: 8 shots, 0 flags |
| `recruitment/my-referrals.html` | MyReferrals | recruitment | done | sweep 2026-12-31: 8 shots, 0 flags |
| `recruitment/offer.html` | RecruitmentOffer | recruitment | done | sweep 2026-12-31: 8 shots, 0 flags |
| `recruitment/opening.html` | RecruitmentOpening | recruitment | done | sweep 2026-12-31: 8 shots, 0 flags |
| `reports/reports.html` | Reports | reports | done | sweep 2026-12-31: 8 shots, 0 flags |
| `requests/approvals-inbox.html` | ApprovalsInbox | requests | done | sweep 2026-12-31: 8 shots, 0 flags |
| `requests/claim-expense.html` | ClaimExpense | requests | done | sweep 2026-12-31: 8 shots, 0 flags |
| `requests/my-requests.html` | MyRequests | requests | done | sweep 2026-12-31: 8 shots, 0 flags |
| `system/error-log.html` | ErrorLog | system | done | POLISH-2 E: built on the RD2 page, table and dialogs |
| `system/audit-log.html` | AuditLog | system | done | sweep 2026-12-31: 8 shots, 0 flags |
| `system/backup.html` | Rebuilding | system | done | sweep 2026-12-31: 8 shots, 0 flags |
| `system/connected-app.html` | ConnectedApp | system | done | sweep 2026-12-31: 8 shots, 0 flags |
| `system/connected-apps.html` | ConnectedApps | system | done | sweep 2026-12-31: 8 shots, 0 flags |
| `system/export-data.html` | ExportData | system | done | sweep 2026-12-31: 8 shots, 0 flags |
| `system/mail-outbox.html` | MailOutbox | system | done | sweep 2026-12-31: 8 shots, 0 flags |
| `system/master-data.html` | MasterData | system | done | sweep 2026-12-31: 8 shots, 0 flags |
| `system/master-data/departments.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/designations.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/grades.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/offices.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/cost-centres.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/employment-types.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/document-types.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/company-document-categories.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/exit-reasons.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/rejection-reasons.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/expense-categories.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/leave-types.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/holiday-regions.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/helpdesk-categories.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/competencies.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/course-categories.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/master-data/announcement-importance.html` | MasterListPage | system | done | RD2-fix: the list's own page; rd2fix M3, M10 |
| `system/notifications.html` | NotificationSettings | system | done | sweep 2026-12-31: 8 shots, 0 flags |
| `system/report-catalog.html` | ReportCatalog | system | done | sweep 2026-12-31: 8 shots, 0 flags |
| `system/reports.html` | Rebuilding | system | done | sweep 2026-12-31: 8 shots, 0 flags |
| `system/settings.html` | Settings | system | done | sweep 2026-12-31: 8 shots, 0 flags |
| `tasks/my-todo.html` | MyTodo | tasks | done | sweep 2026-12-31: 8 shots, 0 flags |
| `tasks/team.html` | TeamTasks | tasks | done | sweep 2026-12-31: 8 shots, 0 flags |
| `users/departments.html` | Departments | users | done | sweep 2026-12-31: 8 shots, 0 flags |
| `users/directory.html` | Directory | users | done | sweep 2026-12-31: 8 shots, 0 flags |
| `users/letters.html` | Letters | users | done | sweep 2026-12-31: 8 shots, 0 flags |
| `users/org-chart.html` | OrgChart | users | done | sweep 2026-12-31: 8 shots, 0 flags |
| `users/user-form.html` | UserForm | users | done | sweep 2026-12-31: 8 shots, 0 flags |
| `users/user-profile.html` | UserProfile | users | done | sweep 2026-12-31: 8 shots, 0 flags |
| `users/users-list.html` | UsersList | users | done | sweep 2026-12-31: 8 shots, 0 flags |
| `visits/my-visits.html` | MyVisits | visits | done | sweep 2026-12-31: 8 shots, 0 flags |
| `visits/team-visits.html` | TeamVisits | visits | done | sweep 2026-12-31: 8 shots, 0 flags |
| `visits/visit.html` | VisitDetail | visits | done | sweep 2026-12-31: 8 shots, 0 flags |
