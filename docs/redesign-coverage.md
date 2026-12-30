# Redesign coverage (RD2)

Every route the React router serves (app/src/router.jsx: its paths, the PORTED old URLs, config/routes.js and the public pages), with
where the RD1/RD2 redesign stands on it. Written by `notes/rd2-wip/scripts/coverage.py` from the router; a later session continues
from this file: a route is **done** only after the sweep (light and dark, 1440 px and 390 px, two accents) flagged nothing on it.

Statuses: **todo**, **done**, **exempt** (with the reason), **not done** (with the reason).

Counts: exempt 4, todo 123 (of 127).

| route | page | area | status | notes |
|---|---|---|---|---|
| `/` | Home | - | exempt (a redirect to the role's landing page; nothing drawn) |  |
| `/gallery` | Gallery | - | exempt (round 4's component gallery for developers, not a product page) |  |
| `access/approval-workflows.html` | ApprovalWorkflows | access | todo |  |
| `access/delegation.html` | Rebuilding | access | todo |  |
| `access/designations.html` | Designations | access | todo |  |
| `access/role-editor.html` | RoleEditor | access | todo |  |
| `access/roles-list.html` | RolesList | access | todo |  |
| `account/appearance.html` | Appearance | account | todo |  |
| `account/change-password.html` | ChangePassword | account | todo |  |
| `account/my-locations.html` | MyLocations | account | todo |  |
| `account/my-onboarding.html` | MyOnboarding | account | todo |  |
| `account/my-profile.html` | MyProfile | account | todo |  |
| `account/notifications.html` | MyNotifications | account | todo |  |
| `account/place-request.html` | PlaceRequest | account | todo |  |
| `account/sessions.html` | Rebuilding | account | todo |  |
| `announcements/announcements.html` | Announcements | announcements | todo |  |
| `attendance/attendance-sources.html` | AttendanceSources | attendance | todo |  |
| `attendance/bulk.html` | BulkAttendance | attendance | todo |  |
| `attendance/import-corrections.html` | ImportAttendance | attendance | todo |  |
| `attendance/mark-attendance.html` | MarkRedirect | attendance | exempt (CI1: a redirect to the person's home, where Check in is) |  |
| `attendance/my-attendance.html` | MyAttendance | attendance | todo |  |
| `attendance/regularization.html` | Regularization | attendance | todo |  |
| `attendance/requests.html` | AttendanceRequests | attendance | todo |  |
| `attendance/roster.html` | Roster | attendance | todo |  |
| `attendance/shifts.html` | Shifts | attendance | todo |  |
| `attendance/team-attendance.html` | TeamAttendance | attendance | todo |  |
| `auth/forgot-password.html` | AuthPages | auth | todo |  |
| `auth/login.html` | AuthPages | auth | todo |  |
| `auth/reset-password.html` | AuthPages | auth | todo |  |
| `auth/set-password.html` | SetPassword | auth | todo |  |
| `auth/two-factor.html` | AuthPages | auth | todo |  |
| `calendar/calendar.html` | Calendar | calendar | todo |  |
| `company/about.html` | About | company | todo |  |
| `company/offices.html` | Offices | company | todo |  |
| `dashboard/admin.html` | AdminDashboard | dashboard | todo |  |
| `dashboard/employee.html` | EmployeeDashboard | dashboard | todo |  |
| `dashboard/finance.html` | FinanceDashboard | dashboard | todo |  |
| `dashboard/hr.html` | HrDashboard | dashboard | todo |  |
| `documents/documents.html` | Documents | documents | todo |  |
| `engagement/engagement.html` | Engagement | engagement | todo |  |
| `errors/403.html` | PublicPage | errors | todo |  |
| `errors/404.html` | PublicPage | errors | todo |  |
| `errors/500.html` | PublicPage | errors | todo |  |
| `finance/budgets.html` | Budgets | finance | todo |  |
| `finance/expenses.html` | Expenses | finance | todo |  |
| `finance/petty-cash.html` | PettyCash | finance | todo |  |
| `finance/tax-deductions.html` | TaxDeductions | finance | todo |  |
| `help/help.html` | Help | help | todo |  |
| `help/policies.html` | Policies | help | todo |  |
| `helpdesk/queue.html` | HelpdeskQueue | helpdesk | todo |  |
| `helpdesk/ticket.html` | Ticket | helpdesk | todo |  |
| `inventory/asset-assignment.html` | AssetAssignment | inventory | todo |  |
| `inventory/complete-details.html` | CompleteDetails | inventory | todo |  |
| `inventory/import-assets.html` | ImportAssets | inventory | todo |  |
| `inventory/import-stock.html` | ImportStock | inventory | todo |  |
| `inventory/items.html` | Inventory | inventory | todo |  |
| `inventory/my-assets.html` | MyAssets | inventory | todo |  |
| `inventory/stock-movements.html` | StockMovements | inventory | todo |  |
| `inventory/vendors.html` | Vendors | inventory | todo |  |
| `it/dashboard.html` | ItDashboard | it | todo |  |
| `it/import-licences.html` | ImportLicences | it | todo |  |
| `it/licences.html` | Licences | it | todo |  |
| `it/mine.html` | MyItRequests | it | todo |  |
| `it/new.html` | ItNew | it | todo |  |
| `it/offboarding.html` | Offboarding | it | todo |  |
| `it/request.html` | ItRequest | it | todo |  |
| `it/requests.html` | ItRequests | it | todo |  |
| `it/review.html` | ItReview | it | todo |  |
| `learning/learning.html` | Learning | learning | todo |  |
| `leave/apply-leave.html` | ApplyLeave | leave | todo |  |
| `leave/holidays.html` | Holidays | leave | todo |  |
| `leave/import-balances.html` | ImportLeave | leave | todo |  |
| `leave/leave-approvals.html` | LeaveApprovals | leave | todo |  |
| `leave/leave-policy.html` | LeavePolicy | leave | todo |  |
| `leave/my-leave.html` | MyLeave | leave | todo |  |
| `leave/team-leave.html` | TeamLeave | leave | todo |  |
| `payroll/export-pay.html` | ExportPay | payroll | todo |  |
| `payroll/payroll-inputs.html` | PayrollInputs | payroll | todo |  |
| `payroll/payroll-run.html` | PayrollRun | payroll | todo |  |
| `payroll/payslip-view.html` | PayslipView | payroll | todo |  |
| `payroll/payslips.html` | Payslips | payroll | todo |  |
| `payroll/rates-rules.html` | RatesRules | payroll | todo |  |
| `payroll/salary-structure.html` | SalaryStructure | payroll | todo |  |
| `payroll/settlement.html` | Settlement | payroll | todo |  |
| `people/exit-plan.html` | ExitPlan | people | todo |  |
| `people/exits.html` | Exits | people | todo |  |
| `people/import-employees.html` | ImportEmployees | people | todo |  |
| `people/import-history.html` | ImportHistory | people | todo |  |
| `people/onboarding-plan.html` | OnboardingPlan | people | todo |  |
| `people/onboarding.html` | Onboarding | people | todo |  |
| `performance/performance.html` | Performance | performance | todo |  |
| `recognition/recognition.html` | Recognition | recognition | todo |  |
| `recruitment/candidate.html` | Candidate | recruitment | todo |  |
| `recruitment/candidates.html` | Navigate | recruitment | exempt (a redirect to Job openings' candidates) |  |
| `recruitment/job-openings.html` | Recruitment | recruitment | todo |  |
| `recruitment/my-interviews.html` | MyInterviews | recruitment | todo |  |
| `recruitment/my-openings.html` | MyOpenings | recruitment | todo |  |
| `recruitment/my-referrals.html` | MyReferrals | recruitment | todo |  |
| `recruitment/offer.html` | RecruitmentOffer | recruitment | todo |  |
| `recruitment/opening.html` | RecruitmentOpening | recruitment | todo |  |
| `reports/reports.html` | Reports | reports | todo |  |
| `requests/approvals-inbox.html` | ApprovalsInbox | requests | todo |  |
| `requests/claim-expense.html` | ClaimExpense | requests | todo |  |
| `requests/my-requests.html` | MyRequests | requests | todo |  |
| `system/audit-log.html` | AuditLog | system | todo |  |
| `system/backup.html` | Rebuilding | system | todo |  |
| `system/connected-app.html` | ConnectedApp | system | todo |  |
| `system/connected-apps.html` | ConnectedApps | system | todo |  |
| `system/export-data.html` | ExportData | system | todo |  |
| `system/mail-outbox.html` | MailOutbox | system | todo |  |
| `system/master-data.html` | MasterData | system | todo |  |
| `system/notifications.html` | NotificationSettings | system | todo |  |
| `system/report-catalog.html` | ReportCatalog | system | todo |  |
| `system/reports.html` | Rebuilding | system | todo |  |
| `system/settings.html` | Settings | system | todo |  |
| `tasks/my-todo.html` | MyTodo | tasks | todo |  |
| `tasks/team.html` | TeamTasks | tasks | todo |  |
| `users/departments.html` | Departments | users | todo |  |
| `users/directory.html` | Directory | users | todo |  |
| `users/letters.html` | Letters | users | todo |  |
| `users/org-chart.html` | OrgChart | users | todo |  |
| `users/user-form.html` | UserForm | users | todo |  |
| `users/user-profile.html` | UserProfile | users | todo |  |
| `users/users-list.html` | UsersList | users | todo |  |
| `visits/my-visits.html` | MyVisits | visits | todo |  |
| `visits/team-visits.html` | TeamVisits | visits | todo |  |
| `visits/visit.html` | VisitDetail | visits | todo |  |
