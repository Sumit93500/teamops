# FT1: the gap audit, and what was added (2026-12-19)

FT1 audited ten things the app was asked to have, then built only the parts that were partly there or missing. Data additions are **new keys
only**: no stored record is rewritten, and no route, id or permission name that existed changed. One new permission, `integrations:manage`:
**171 in 66 modules** (Admin 166, HR 100, Finance 75, Employee 42, IT 57).

## The audit (before FT1)

| item | state | where |
|---|---|---|
| Onboarding documents | exists; report missing | OX1 plans: a "document" task links to Documents (`assets/js/data/onboarding.js`, `assets/js/data/checklists.js`); My documents per person. Nothing reported who handed in what |
| Exit documents and letters | exists; exit report missing | `completeExit` in `assets/js/data/exits.js` issues the chosen relieving and experience letters (`assets/js/data/letters.js`); the letters-issued report covered every letter, none for exits only |
| Exit interview | exists | `saveInterview` in `assets/js/data/exits.js` (`exit:manage` only, never the person) |
| Asset recovery | partly | the exit's asset task waited until the person held no asset. No row per asset, no Damaged or Lost, no handler per row, no waiver, no recovery amount |
| Notice period | partly | notice days by employment type (30 each), the proposed last day, HR's Set last day; PY2's settlement charges a shortfall and HR can waive that line. Missing: days by grade, a countdown, a waiver or buyout on the resignation and exit pages |
| Tickets with an auto unique id | exists; display missing | `HD-n` from a counter that is never reused (a withdrawn ticket keeps its id). Shown as HD-7, found only by the raw id, no copy button |
| Salary-issue tickets | partly | the "Payslip and pay" category only: no sub-reason, no payslip, no Salary filter |
| Connected apps | missing | nothing |
| HR Masters | exists; card description missing | MD1's Master data hub: a card per list with a live count, in use and the last change; the one-line description was only in the opened panel |
| Reports for every module | partly | 32 definitions over 14 of 65 permission modules |
| RT2's two parked status pills | partly | Settlements and Pay recommendations already drew the shared StatusPill; the status harness parked them (their records need long fixtures) |

## What FT1 added

| item | what | data | doc |
|---|---|---|---|
| Connected apps | Admin > Connected apps: nine outside apps, their state, last sync, Set up / Manage, a page per app with Back. Demo mode records the intent only | `officeos:connected-apps` (new) | [connected-apps.md](connected-apps.md) |
| Ticket ids | HD-0042 wherever a ticket is shown (lists, the ticket, the bell, the inbox, the dashboard, the search); found with or without the zeros; a Copy id button. Stored ids stay HD-n | none | [helpdesk-learning.md](helpdesk-learning.md) |
| Salary tickets | a new "Payslip and pay" ticket may say what is wrong and which of the person's own payslips; a link opens it read only for whoever may already see it; a Salary chip on the queue | `salary { reason, month }` on NEW tickets only | [helpdesk-learning.md](helpdesk-learning.md) |
| Asset recovery | the Asset recovery card on an exit plan: the leaver's assets live from the register, Returned / Not returned / Damaged / Lost with the date and who, HR's waiver with a reason; Complete exit waits until each is returned or waived | `officeos:exit-asset-recovery` (new) | [onboarding-exit-documents.md](onboarding-exit-documents.md) |
| Notice period | days by grade (MD1's grades), the countdown on the exit plan, the Exit list and the person's Resignation card, HR's waiver or buyout of a shortfall with a reason | `officeos:notice-by-grade`, `officeos:exit-notice-actions` (new) | [onboarding-exit-documents.md](onboarding-exit-documents.md) |
| Reports | 23 new catalog reports in `assets/js/data/reports-ft1.js`; two new groups, Assets and IT and Admin. Every module now has a report or a stated reason | none | below |
| HR Masters | each card says in one line what its list is for | none | [master-data.md](master-data.md) |
| Status pills | the status harness covers Settlements and Pay recommendations with their own rounds' fixtures: 20 of 20 modules | none | [design.md](design.md) |

## Reports for every module

`REPORT_COVERAGE` in `assets/js/data/reports-ft1.js` lists every permission module: the reports that cover it, or why none should. The FT1
harness checks it: **modules with at least one report 46 of 46** (20 deliberate exceptions, each with its reason). RT4b closed the 20
exceptions (`assets/js/data/reports-rt4b.js`, 17 new reports; each line in `REPORT_COVERAGE` keeps the old reason in a comment): all 67 permission
modules have a report, every report opens as a table with Filters and Export (Excel, PDF and the report's own CSV), and the Reports page lists
them module by module in the sidebar's order and colours (`tests/live/react/rt4b.mjs` R). Each new report follows the
catalog's rules (`assets/js/data/reports.js`): the permission first, then the module's own scope, then whether the Admin turned it off; filters,
saved views, and a CSV export that writes ONE audit row with the report id and the row count, never data. Grievances and anonymous tickets keep
their redaction (counts only); HR's restriction rules are unchanged.

| module | reports (new in bold) |
|---|---|
| `dashboard` | none: screens built from the other modules' records; it keeps none of its own |
| `approvals`, `delegation` | **approval-delegations** |
| `users` | headcount, joiners-leavers, job-history |
| `pii` | none: a permission over fields (bank account, PAN), never put in a report |
| `departments` | **masters-usage**, headcount |
| `roles` | **people-by-role** |
| `designations` | **masters-usage** |
| `attendance` | attendance-summary, overtime |
| `leave` | leave-balances |
| `holidays` | **holiday-calendar** |
| `payroll` | payment-status, bank-files, settlements, arrears |
| `payslips`, `payslip` | payment-status |
| `salary` | arrears |
| `expenses` | expenses-by-category |
| `tax`, `declarations` | **tax-declarations** |
| `inventory` | none: the old static site's inventory pages (frozen); the app's stock and assets are in Stock on hand and Assets by state |
| `assets` | **assets-by-state**, **asset-recovery** |
| `vendors` | **vendors** |
| `recruitment` | hiring-funnel, time-to-hire, source-quality, offer-acceptance, open-positions |
| `announcements` | **announcement-reads** |
| `requests` | none: a person's own list; the requests are reported in their own modules |
| `workflows` | none: the approval rules themselves; what they route is reported in each module |
| `shifts` | **shift-coverage** |
| `reports` | none: the catalog itself |
| `audit` | none: the audit log page is its own filtered list with its own export |
| `settings`, `company` | none: settings and one company profile, not records |
| `backup` | none: files kept outside the records |
| `profile`, `password`, `sessions`, `notifications` | none: a person's own; never reported over others |
| `offices` | headcount |
| `locations`, `places` | **check-in-places** |
| `devices` | none: security data per person; resets are in the audit log |
| `payroll-rules` | none: the dated statutory rates, shown in full on their own page |
| `leave-policy` | none: settings; what they give is in Leave balances |
| `accounts` | **sign-in-accounts** |
| `overtime` | overtime |
| `visits` | **client-visits** |
| `files` | none: stored files belong to other records |
| `stock` | **stock-on-hand** |
| `depreciation` | none: category defaults; an asset's values are on its own page |
| `it` | **it-requests** |
| `import`, `export` | **import-export-history** |
| `tasks` | **work-tasks** |
| `travel`, `advances`, `budgets` | trips-over |
| `pettycash` | petty-cash-funds |
| `employment` | job-history |
| `letters` | letters-issued, **exit-documents** |
| `reminders` | none: reminder rules and people's own reminders |
| `onboarding` | **onboarding-documents** |
| `exit` | **exit-pipeline**, **asset-recovery**, **exit-documents** |
| `documents` | policy-acknowledgements |
| `helpdesk` | helpdesk-summary, **tickets-age-sla**, **salary-tickets** |
| `learning` | training-status |
| `performance` | goal-progress, self-review-completion, oneonone-cadence, rating-distribution, review-completion, status-360, appeals, improvement-plans |
| `engagement` | survey-participation, engagement-results |
| `integrations` | **connected-apps** |

The new reports and who may run them:

| report | title | group | needs |
|---|---|---|---|
| `exit-pipeline` | Exit pipeline (stage, last working day, notice countdown) | People | `exit:manage` |
| `asset-recovery` | Asset recovery pending | Assets and IT | `exit:manage` |
| `onboarding-documents` | Onboarding document status | Documents | `onboarding:manage` |
| `exit-documents` | Exit documents issued | Documents | `exit:manage` |
| `tickets-age-sla` | Tickets by category, age and SLA | People | `helpdesk:manage` |
| `salary-tickets` | Salary tickets by sub-reason | Money | `helpdesk:manage` |
| `connected-apps` | Connected apps status | Admin | `integrations:manage` |
| `masters-usage` | HR Masters usage (entries, in use, unused) | Admin | `departments:edit` |
| `approval-delegations` | Approval delegations | Admin | `approvals:settings` |
| `people-by-role` | People by role | Admin | `roles:manage` |
| `sign-in-accounts` | Sign-in accounts | Admin | `accounts:unlock` |
| `import-export-history` | Imports and exports | Admin | `import:history-view` |
| `tax-declarations` | Tax declarations | Money | `declarations:manage` |
| `assets-by-state` | Assets by state | Assets and IT | `assets:view-all` |
| `vendors` | Vendors | Assets and IT | `vendors:manage` |
| `stock-on-hand` | Stock on hand | Assets and IT | `stock:view` |
| `it-requests` | IT requests | Assets and IT | `it:requests-handle` |
| `shift-coverage` | Shift coverage | Attendance | `shifts:assign` |
| `check-in-places` | Check-in places | Attendance | `places:manage` |
| `client-visits` | Client visits | Attendance | `visits:view-all` |
| `holiday-calendar` | Holiday calendar | Leave | `holidays:manage` |
| `announcement-reads` | Announcement reads (the poster's own posts) | Documents | `announcements:create` |
| `work-tasks` | Work tasks | People | `tasks:view-all` |

## Parked

- PY2's two parked payroll items, the notice shortfall rate and the gratuity-years setting, have no ruling written down. Payroll maths is
  unchanged; HR's notice waiver or buyout is a record the settlement card shows, and HR waives the settlement's notice line there as before.

## Tests

`tests/live/ft1.mjs` (the data layer, three time zones), `tests/live/react/ft1.mjs` (the pages), and `tests/live/react/status.mjs` U (20 of 20).
Mutants, each caught: the exit gate removed, a secret field in the catalog, a secret-shaped value kept, a ticket id reused, the Connected apps
report opened to HR, anyone recording an exit's assets, grievances losing their redaction in a report, HR deciding their own notice.
