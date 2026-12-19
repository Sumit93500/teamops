# RBAC

**Files:** `assets/js/config/roles.js`, `config/permissions.js`, `config/routes.js`, `core/rbac.js`, `core/guard.js`, `core/auth.js`, `data/reporting.js`.

## Roles

| key | label | permissions | landing page | Data scope (as the pages word it) |
|---|---|---|---|---|
| admin | Admin | 163 of 168 (not the three `files` ones nor `export:expenses`: FS1 and I2, held back with the expense files; nor `helpdesk:grievances`, HD1) | dashboard/admin.html | All records |
| hr | HR Manager | 98 | dashboard/hr.html | All records |
| fin | Finance Manager | 75 | dashboard/finance.html | All finance records |
| emp | Employee | 42 (self-service) | dashboard/employee.html | Own records, plus your direct reports if you manage people |
| it | IT | 57 (IT1: nobody seeded) | dashboard/employee.html | Own records, plus IT requests, licences and the asset register |

Roles come from the configuration: they can't be created, edited or deleted in the app (the roles pages say so).

## Permissions

- `module:action` strings, 65 modules, 168 in all (167 before EN1, 166 before PM1, 163 before HD1, 160 before OX1, 155 before CH1, 147 before TE1, 145 before MG1, 142 before CI2, 141 before AT1, 130 before I2, 126 before TD1, 122 before I1, 114 before IT1, 105 before AS1, 102 before FS1, 98 before CV1, 94 before SH1, 93 before E1b, 91 before E1, 90 before F1, 88 before P5, 86 before P4, 79 before L0). F1 (2026-11-14) added `attendance:any-office`: check in from any active office, not only your own (the Admin only, through every permission; not overridable), so Admin 91 and the others unchanged. P5 (2026-11-14) added the module `declarations`: `declarations:submit-own` (everyone, self-service: fill in and submit your own tax declaration) and `declarations:manage` (Finance and the Admin: edit anyone's, verify and lock, unlock, set the cutoff). Managers get neither for their team, so Admin 90, HR 49, Finance 42, Employee 24. P4 (2026-11-14) moved `payroll-rules:verify` (the Rates and rules page: verify a row, add a dated row) and `leave-policy:edit` (the Leave policy page: edit the numbers, close a leave year) here from their data modules: Admin only, not overridable, so Admin 88, HR 48, Finance 40, Employee 23.
- Examples: `payroll:create` (prepare a run), `payroll:approve`, `salary:view`, `dashboard:finance`, `users:delete` (Admin only), `pii:view` (bank account and PAN).
- A page needs one permission (`config/routes.js`). A control on a page needs its own, through `data-permission="..."` on the static pages and `perm()` / `useCan()` in the React app.

## Engagement (EN1)

EN1 (2026-12-14) added one module with one permission (see [engagement.md](engagement.md)): `engagement:manage` (surveys and their results, polls for
any audience, the company values, the suggestion box, company events), held by HR and the Admin, not overridable. 167 -> 168 in 65 modules:
Admin 163, HR 98, Finance 75, Employee 42, IT 57. It never names who sent an anonymous answer or suggestion, or who voted for what. Answering,
voting, recognition and RSVP need no permission: they follow the audience. A manager may poll their own direct reports.

## Performance part 2 (PM2)

PM2 (2026-12-14) added **no permission**: still 167 in 64 modules, the roles' counts unchanged. Calibration, the lock, the release, appeals,
improvement plans and recommendations are HR's work on the same cycles, so `performance:manage` covers them (see
[performance-2.md](performance-2.md)). The manager's side follows the relation: who led the person when the manager review began. Nobody uses
`performance:manage` on themselves. Finance has no access to recommendations yet.

## Performance (PM1)

PM1 (2026-12-12) added one module with one permission (see [performance-1.md](performance-1.md)): `performance:manage` (review cycles, company
goals, reading sent goals and where self-reviews stand, the three reports), held by HR and the Admin alike, not overridable. 166 -> 167 in 64
modules: Admin 162, HR 97, Finance 75, Employee 42, IT 57. It gives no way to a private note, a 1:1's content, private feedback or a
self-review's answers. Goals, 1:1s, feedback and self-reviews need no permission: the person and their direct manager.

## Helpdesk and learning (HD1)

HD1 (2026-12-12) added two modules (see [helpdesk-learning.md](helpdesk-learning.md)): `helpdesk:manage` (the HR queue, replies, internal notes,
help articles, due times, canned replies), `helpdesk:grievances` (see and work Grievance tickets; HR only, held back from the Admin) and
`learning:manage` (courses, assignments, confirmations). None is overridable. 163 -> 166 in 63 modules: Admin 161, HR 96, Finance 75, Employee
42, IT 57. Raising a ticket, rating it, enrolling and finishing a course need no permission; a manager's view of their team's mandatory
training comes from the relation.

## Onboarding, exit and documents (OX1)

OX1 (2026-12-12) added three modules with one permission each, for HR and the Admin (see [onboarding-exit-documents.md](onboarding-exit-documents.md)):
`onboarding:manage` (templates, plans, every task), `exit:manage` (resignations after the manager, exit plans, interviews, settlements, Complete
exit) and `documents:manage` (company documents, who has read them, reminders). None is overridable. 160 -> 163 in 61 modules: Admin 159,
HR 93, Finance 75, Employee 42, IT 57. Everything a person does for themselves (their own tasks, resignation, acknowledgement and documents)
needs no permission: the relation decides. Announcements keep `announcements:view` and `announcements:create`. Other people's own documents
open with `users:view`.

## Core HR (CH1)

CH1 (2026-12-09) added three modules (see [core-hr.md](core-hr.md)): `employment` (`employment:history`, every role: see a job history,
your own, your direct reports' as their manager, anyone's for HR and the Admin; recording a change is `users:edit`), `letters`
(`letters:view-own`, every role: your own issued letters; `letters:manage`, HR: the templates; `letters:issue`, HR: issue and void) and
`reminders` (`reminders:manage`, HR: the rules and everyone's reminders). None is overridable. 155 -> 160 in 58 modules: Admin 156,
HR 90, Finance 75, Employee 42, IT 57.

## Calendar, directory, org chart, search and reports (CD1)

**No new permission** (still 160 in 58 modules). The Calendar, Directory and Org chart open with `dashboard:view`; what a person sees on them
is cut by relationship, not by permission (see [calendar-directory-reports.md](calendar-directory-reports.md)): a colleague sees only
"Away", a request not yet approved is shown only to its owner and approvers, the directory holds no personal detail. The Reports page opens
for anyone who may run at least one report: each report names an existing permission (`users:view`, `attendance:view-all`, `leave:approve`,
`expenses:view`, `advances:manage`, `pettycash:view`, `letters:issue`), and a manager with direct reports also runs the attendance, overtime
and leave-balance reports over those reports only. The birthday switch on the calendar is `holidays:manage`; the directory CSV is
`export:employees`.

## Travel and expenses (TE1)

TE1 (2026-12-08) added four modules (see [travel-expenses.md](travel-expenses.md)): `travel` (`travel:request` and `travel:approve`, every
role: ask for a trip, decide one as the manager the MG1 route names; `travel:settings`, Finance: the travel and expense policy), `advances`
(`advances:request`, every role; `advances:manage`, Finance: the Finance stage of a trip or an advance, the payout, money given back),
`pettycash` (`pettycash:view` and `pettycash:manage`, Finance; a fund's custodian keeps their own fund without them) and `budgets`
(`budgets:manage`, Finance). 147 -> 155 in 55 modules: Admin 151, HR 85, Finance 73, Employee 40, IT 55.

## Sign-in accounts (E1)

E1 (2026-11-14) added the module `accounts` (see [accounts.md](accounts.md)): `accounts:reset` (Admin and HR: issue someone a reset link or a new temporary password; HR not for an Admin) and `accounts:unlock` (Admin: unlock, disable or enable someone's sign-in). Neither is overridable. Admin 93, HR 50, Finance 42, Employee 24.

The employee record's field rules (who sees, edits and reveals each field) are in `config/employee-fields.js` and `data/employee-record.js`, see [employee-record.md](employee-record.md). The React app also opens a profile to a manager (their direct reports) and Finance; the old site's guard is unchanged.

E1b (2026-11-15) added `accounts:disable` (Admin only, not overridable: stop or allow someone's sign-in); `accounts:unlock` now only unlocks. Admin 94, HR 50, Finance 42, Employee 24.

## Shifts and overtime (SH1)

SH1 (2026-11-15) added `shifts:view`, `shifts:assign` and `shifts:swap-team` to the module `shifts` (beside `shifts:manage`), and the module `overtime` with `overtime:approve`. Everyone holds `shifts:view`, `shifts:swap-team` and `overtime:approve` (self-service: they act only on your direct reports, so only a manager uses them; HR and the Admin decide overtime for people without a manager); HR and the Admin hold `shifts:manage` and `shifts:assign`. None is overridable. Admin 98, HR 54, Finance 45, Employee 27. See [shifts.md](shifts.md). The old site's role editor lists the new module under "Other" (as accounts was, ruled).

## Visits (CV1)

CV1 (2026-11-16) added the module `visits`: `visits:request` (ask for a visit; everyone), `visits:approve` (decide a visit; everyone holds it, and it acts on direct reports only: HR and the Admin decide for people without a manager, as overtime does), `visits:assign` (put a visit on people; everyone holds it: a manager for direct reports, HR and the Admin for anyone) and `visits:view-all` (every visit; HR and the Admin). None is overridable. 98 -> 102 in 43 modules; Admin 102, HR 58, Finance 48, Employee 30. See [attendance.md](attendance.md).

## Stored files (FS1)

FS1 (2026-11-22) added the module `files`: `files:view-expense` (HR, Finance), `files:view-documents` (HR, Finance: bank and tax proof only) and `files:manage-documents` (HR). The Admin role does **not** hold the three (`ADMIN_HELD_BACK`, a ruling item), so the Admin is no longer "every permission": 102 of 105. None is overridable. 102 -> 105 in 44 modules; Admin 102, HR 61, Finance 50, Employee 30. See [files.md](files.md).

## The IT desk (IT1)

IT1 (2026-11-22) added the role `it` (label IT; the designation "IT Engineer" carries it; nobody is seeded with it) and the module `it` (see [it-desk.md](it-desk.md)): `it:requests-create` (everyone), `it:requests-handle`, `it:licences-manage`, `it:account-prepare`, `it:offboard` (IT), `it:approve` and `it:activity-review` (the Admin), `it:licences-view-costs` (Finance, Admin). The IT role also holds AS1's custodian permissions (`assets:manage`, `assets:issue`, `assets:maintain`, `vendors:manage`, `stock:move`; the Admin keeps them as the documented override) and `assets:view-all`, `stock:view`; never a pay, bank, tax, leave-approval, attendance-edit, people, file, account or approval permission. None is overridable. 114 -> 122 in 47 modules; Admin 119, HR 64, Finance 56, Employee 31, IT 42. HR keeps `accounts:reset` for people who already have a sign-in; a new employee's first sign-in details come from IT's approved new-account request (or an Admin's direct flow).

IT2 (2026-11-23) took `accounts:reset` away from HR (HR 64 to 63; the Admin keeps it): HR's "reset password" asks IT, an Admin's direct reset is flagged on the IT review trail, and a sensitive request about or raised by the only Admin is approved by them with a written reason (break-glass); see [it-desk.md](it-desk.md). No permission was added (122 in 47 modules).

## The to-do (TD1)

TD1 (2026-11-24) added the module `tasks` (see [todo.md](todo.md)): `tasks:own` (everyone), `tasks:assign` and `tasks:view-team` (everyone, through the manager relation, as visits), `tasks:view-all` (HR, Admin). None is overridable; a personal task is private to its owner and no permission reaches it. 126 -> 130 in 50 modules: Admin 127, HR 70, Finance 60, Employee 34, IT 45.

## Imports and exports (I1, I2)

I1 (2026-11-23) added the modules `import` and `export` (see [import-export.md](import-export.md)): `import:employees`, `import:history-view` and `export:employees` (HR, Admin), `export:employees-pay` (Finance; the Admin through every permission). The pattern is `import:<form>` / `export:<module>`; IT, managers and employees hold none; none is overridable. 122 -> 126 in 49 modules: Admin 123, HR 66, Finance 57, Employee 31, IT 42. A file's full Aadhaar, bank account and PAN numbers need `pii:view` and an audited choice.

I2 (2026-11-28) added eleven more in the same modules: `import:assets`, `import:stock-opening`, `import:licences` (IT; the Admin), `import:leave-balances`, `import:attendance-corrections`, `export:leave`, `export:attendance`, `export:visits`, `export:tasks` (HR; the Admin), `export:expenses` (Finance only: held back from the Admin with the expense files, `ADMIN_HELD_BACK`) and `export:payroll` (Finance, HR; the Admin). None is overridable. 130 -> 141 in 50 modules: Admin 137, HR 77, Finance 62, Employee 34, IT 48.

## Attendance requests (AT1)

AT1 (2026-11-29) added `attendance:bulk-mark` (HR and the Admin: mark many people present, absent or on leave for one date, after a preview and a confirm; see [attendance-requests.md](attendance-requests.md)). Not overridable. 141 -> 142 in 50 modules: Admin 138, HR 78, Finance 62, Employee 34, IT 48. Nothing else was added: a day fix is asked for with `attendance:regularize` and decided by the person's manager (the relation) or HR / an Admin (`attendance:approve`); a shift change or swap is asked for with `shifts:view` and decided by the manager or `shifts:assign`; the roster opens with `shifts:view` and shows everyone with `attendance:view-all`.

## Check-in places (CI2)

CI2 (2026-12-07) added the module `places` (see [check-in.md](check-in.md)): `places:request` (everyone: ask for a temporary place or a change
to a saved location), `places:approve` (everyone, used through the manager relation as `visits:approve` is: a person's manager decides, HR
or an Admin when nobody manages them) and `places:manage` (IT and the Admin: pin a new location or ask for a capture; HR may also name one
department whose people may complete them). None is overridable. 142 -> 145 in 51 modules: Admin 141, HR 80, Finance 64, Employee 36, IT 51.
Confirming or rejecting a newly saved location, HR's check-in settings and someone's extra offices use `users:edit` (HR, the Admin).

## Approvals (MG1)

MG1 (2026-12-08) added two actions to the `approvals` module (see [approvals.md](approvals.md)): `approvals:delegate` (every role: hand on
your own approvals for a while; only a people manager can) and `approvals:settings` (HR and the Admin: the approval rules, every delegation,
and a delegation set for someone, with a note). Neither is overridable. 145 -> 147 in 51 modules: Admin 143, HR 82, Finance 65, Employee 37,
IT 52. Who decides a manager stage is no longer only the stored manager: the nearest flagged people manager up the chain, their delegate,
or after the SLA the next one up, then HR; the people-manager flag itself is set with `users:edit`.

## Assets and stock (AS1)

AS1 (2026-11-22) added nine permissions for the assets and inventory data layer (see [assets.md](assets.md)): `assets:view-all` (HR, Finance), `assets:view-values` (Finance), `assets:manage`, `assets:issue`, `assets:maintain`, `vendors:manage` and the new module `stock` with `stock:view` (HR, Finance) and `stock:move`, and the new module `depreciation` with `depreciation:configure` (Finance). The Admin holds all nine. `assets:manage`, `assets:issue`, `assets:maintain`, `vendors:manage` and `stock:move` are the custodian's: the Admin's only until the IT round's role. `assets:view-own` (everyone, already there) also opens the register's own rows. None is overridable. A manager gets no asset access to the team. 105 -> 114 in 46 modules; Admin 111, HR 63, Finance 54, Employee 30. The role editors list `stock` and `depreciation` under "Other".

## Offices and locations (round 14, in the main list since L0)

Round 14 added seven permissions for its data layer. L0 moved them into `PERMISSIONS`, so the role editor shows them (group "Offices & locations") and the roles list counts them:

| permission | who |
|---|---|
| `offices:view` | everyone (self-service) |
| `offices:manage` | Admin |
| `company:edit` | Admin |
| `locations:set-own` | everyone holds it (self-service); HR's home-eligible flag decides whether it can be used |
| `locations:review` | Admin |
| `devices:view-own` | everyone (self-service) |
| `devices:reset` | Admin |

- `hasPermission(user, permission)` (`config/roles.js`) is now the same check as `permissionsOf(user).includes(permission)`. `LOCATION_PERMISSIONS` and `LOCATION_GRANTS` remain as the round-14 subset.
- None is overridable. Managers get nothing extra.
- L2: only `locations:review` (an Admin) sees and decides location changes in the inbox; HR and managers don't. Offices is in the sidebar for everyone (`offices:view`).

## The check

- `can(permission)` checks the signed-in person's record: their role's permissions with their per-person overrides (round 11R).
- The session holds who is signed in. Since round R6 the role is read from the person's record, not chosen at sign-in.
- **Rules a store enforces itself:**
  - only an Admin may give someone the Admin role (directly, or through a designation that carries it);
  - there is always an Admin;
  - nobody decides their own request.

## Managers

- A manager is anyone a direct report's request would reach: `managerOf()` / `directReportsOf()` / `isManager()` in `data/reporting.js`, the same rule as the approval chains' manager stage.
- Direct reports only. Someone stops being a manager while on leave or inactive; their reports' requests then go to HR.
- Managers see their direct reports' attendance and leave (Manager scoping, 2026-11-09). They don't see pay, assets or exports.

## Report catalog and audit log (AD1)

AD1 (2026-12-15) added no permission: 168 in 65 modules (Admin 163, HR 98, Finance 75, Employee 42, IT 57). The report catalog needs
`settings:edit` (Admin). The audit log opens with `audit:view` (Admin, HR); the whole log needs `settings:edit` too, so HR sees only rows about
a person outside the Admin area; its CSV also needs `users:view` and `reports:export`. A saved report view never changes who may run a report
or over whom. See [admin-reports-audit.md](admin-reports-audit.md).

## Workflows, notifications, settings and attendance sources (AD2)

AD2 (2026-12-15) added no permission: 168 in 65 modules (Admin 163, HR 98, Finance 75, Employee 42, IT 57). Approval workflows, Notifications,
Attendance sources and the Dates and money and Sign-in settings need `settings:edit` (Admin); Company details needs `company:edit` (Admin).
My notifications is everyone's, for themselves. `approvals:settings` (HR, Admin) now sets only the longest delegation. The app's Approval workflows
page no longer uses the old site's `workflows:view`. See [admin-settings.md](admin-settings.md).

## Recruitment (RC1)

RC1 (2026-12-15) added `recruitment:manage`: 168 -> **169** in 65 modules (the module is the old site's). Admin 164, HR 99; Finance 75, Employee 42
and IT 57 as before. It opens the Recruitment page, and it is the "HR" stage of an opening and of an offer. It can't be given to one person. The hiring manager, the
interviewers and the referrer have no permission: they read by what they are to the record. Finance (`budgets:manage`) decides the last stage.
Joiner drafts need `onboarding:manage`. See [recruitment.md](recruitment.md).

## Payroll inputs (PY1)

PY1 (2026-12-16) added `payroll:settings`: 169 -> **170** in 65 modules. Admin 165, HR 100; Finance 75, Employee 42 and IT 57 as before. It lets HR set PF and ESI
applicability, the overtime limit and who can be paid overtime, and add one-time items. It can't be given to one person. Finance uses `payroll:create`,
`advances:manage` and `salary:edit`. See [payroll-inputs.md](payroll-inputs.md).

## Payroll payment, settlements and arrears (PY2)

PY2 (2026-12-16) added no permission: still **170** in 65 modules. `payroll:create` (Finance, the Admin) pays a run, makes bank files, decides a settlement after HR, and adds
arrears and bonuses. `exit:manage` (HR, the Admin) builds settlements, waives notice and decides first; `payroll:settings` sets which leave is paid out. Keeping the duties
apart is a rule on the records, not a permission. Nobody pays, decides or sees their own before it is approved. See [payroll-payment-settlement.md](payroll-payment-settlement.md).

## Not built yet

- Custom roles; editing a role.
- Delegation: the page is a sample.
- A backend check. Every check runs in the browser, so this is a demo, not security.
- The old site's static inventory pages still use their own permissions (`inventory:*`, `assets:assign`, `assets:view`, `vendors:view`). The React pages (AS2, 2026-11-22) use the AS1 ones instead: My assets `assets:view-own`; Inventory, Asset assignment and Vendors `assets:view-all`; Stock movements `stock:view` (see [assets.md](assets.md)). So HR and Finance open four of them in the app where the old pages send them to 403, and an employee given only `inventory:view`, `assets:view` or `vendors:view` still does not open them. No permission was added or moved: 122 in 47 modules, as after IT1.

## Connected apps (FT1)

FT1 (2026-12-19) added `integrations:manage`: 170 -> **171** in **66** modules. Admin 166; HR 100, Finance 75, Employee 42 and IT 57 as before.
The Admin only, not overridable per person: open Connected apps, connect, change the non-secret settings of and disconnect an outside app, and run
the Connected apps status report. See [connected-apps.md](connected-apps.md). FT1's other parts use existing permissions: asset recovery and the
notice (`exit:manage`; recording a return `assets:issue`), salary tickets (`helpdesk:manage`; the payslip link `payslip:view-own` or
`payslips:view`), the new reports (each module's own, listed in [ft1-gaps.md](ft1-gaps.md)).

## Master data (MD1)

MD1 added no permission: still **170** in 65 modules. The Master data page opens with `settings:edit` (Admin) or `departments:edit` (HR, Admin). Departments need `departments:edit`; grades and a designation's grade
need `designations:edit`; offices `offices:manage`; cost centres `settings:edit`. A grade's salary band is seen and changed only with `payroll:settings` or `payroll:create` (HR, Finance, Admin), never by a manager or an employee.
The Data quality tab needs `users:edit`; the Seed pack tab `settings:edit`. See [master-data.md](master-data.md).
