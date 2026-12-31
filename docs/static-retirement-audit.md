# Static pages: the retirement audit (POLISH-2, step A1)

Written by `python tools/static-audit.py`; run it again after any change to the pages, the router or the traced map.

## Result

- **55 static pages; 55 have a React route on the same URL.** None is without one.
- **None may be moved yet.** Every page is held by at least the first reason below:
  1. **The live site is still these files.** Render publishes the repo root ([deploy.md](deploy.md)); checked 2026-12-31, the live sign-in
     page is `pages/auth/login.html` with `assets/js/pages/login.js`. A push to main without `pages/` takes the live site down.
     The ruling of 2026-11-11 (DECISIONS.md) sets the order: cut over, tag `static-final`, remove `pages/` a week later.
  2. **The React build reads every page.** `app/vite.config.js` (`virtual:page-meta`) takes each page's title, breadcrumb and shell flag from
     its HTML at build time.
  3. **135 live suites open them** (traced), among them the payroll suites, frozen until the payroll test of 8 January; the React
     parity harnesses open them as the old site they compare with.
- **The 4 exempt routes** ([redesign-coverage.md](redesign-coverage.md)): `/` and `/gallery` have no page under `pages/` (the root `index.html` is the live
  site's entry); `attendance/mark-attendance.html` and `recruitment/candidates.html` are redirects in the app. None needs its static page once
  the app is live.

## What to do, in order, to retire them

1. Cut over the Render service to `app/` ([cutover-checklist.md](cutover-checklist.md), [deploy.md](deploy.md)); tag `static-final`.
2. Write the page titles the build reads into a file in `app/` (one JSON made from today's pages), so the build no longer reads `pages/`.
3. After the payroll test, port the store checks that only run through a static page, then move the page suites.
4. Move `pages/`, `assets/js/pages/` and the static-only `assets/js/ui` files to `_retired/`, run everything, then delete.

## Page by page

Live suites are named up to six; the count is the full number (the traced run of 2026-12-29, 3961717).
**covered** means the app serves the same URL with a built page, a redirect or the agreed neutral page. Text, behaviour and role access were
compared page by page by the parity harnesses in the rounds that ported them (docs/react-app.md); this audit did not compare features again.

| page | script | React route | covered | live suites that open it | React harnesses that name it | now |
|---|---|---|---|---|---|---|
| `access/approval-workflows.html` | pages/approval-workflows.js | yes | yes | 23: adjacent, assetreq, authnotes, backlog, chain, claims ... | 3 | keep: live site, 23 suites, build titles |
| `access/delegation.html` | - | the neutral Rebuilding page (F2) | yes (the old page is only a sample) | 17: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 2 | keep: live site, 17 suites, build titles |
| `access/designations.html` | - | yes | yes | 16: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 3 | keep: live site, 16 suites, build titles |
| `access/role-editor.html` | pages/role-editor.js | yes | yes | 20: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 3 | keep: live site, 20 suites, build titles |
| `access/roles-list.html` | pages/roles-list.js | yes | yes | 16: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 6 | keep: live site, 16 suites, build titles |
| `account/change-password.html` | pages/change-password.js | yes | yes | 19: acctpages, adjacent, authnotes, backlog, claims, cleanup ... | 3 | keep: live site, 19 suites, build titles |
| `account/my-profile.html` | pages/my-profile.js | yes | yes | 26: adjacent, authnotes, backlog, bellphone, cardbell, chain ... | 24 | keep: live site, 26 suites, build titles |
| `account/notifications.html` | - | yes | yes | 21: acctpages, adjacent, assetreq, authnotes, backlog, claims ... | 3 | keep: live site, 21 suites, build titles |
| `account/sessions.html` | - | the neutral Rebuilding page (F2) | yes (the old page is only a sample) | 17: acctpages, adjacent, authnotes, backlog, claims, cleanup ... | 2 | keep: live site, 17 suites, build titles |
| `announcements/announcements.html` | - | yes | yes | 18: adjacent, authnotes, backlog, boards, claims, cleanup ... | 5 | keep: live site, 18 suites, build titles |
| `attendance/mark-attendance.html` | pages/mark-attendance.js | redirect to the person's home (CI1), where Check in is | yes (redirect) | 24: adjacent, authnotes, backlog, cells, claims, cleanup ... | 6 | keep: live site, 24 suites, build titles |
| `attendance/my-attendance.html` | pages/my-attendance.js | yes | yes | 32: adjacent, authnotes, backlog, chain, chartdata, claims ... | 21 | keep: live site, 32 suites, build titles |
| `attendance/regularization.html` | pages/regularization.js | yes | yes | 26: absence, adjacent, approvals, authnotes, backlog, cells ... | 4 | keep: live site, 26 suites, build titles |
| `attendance/shifts.html` | - | yes | yes | 16: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 4 | keep: live site, 16 suites, build titles |
| `attendance/team-attendance.html` | pages/team-attendance.js | yes | yes | 32: adjacent, admdash, authnotes, backlog, cells, chartdata ... | 24 | keep: live site, 32 suites, build titles |
| `auth/forgot-password.html` | - | yes | yes | 18: adjacent, authnotes, authpages, backlog, claims, cleanup ... | 7 | keep: live site, 18 suites, build titles |
| `auth/login.html` | pages/login.js | yes | yes | 25: adjacent, appearance, authnotes, backlog, claims, cleanup ... | 57 | keep: live site, 25 suites, build titles |
| `auth/reset-password.html` | pages/reset-password.js | yes | yes | 17: adjacent, authnotes, authpages, backlog, claims, cleanup ... | 5 | keep: live site, 17 suites, build titles |
| `auth/two-factor.html` | pages/two-factor.js | yes | yes | 17: adjacent, authnotes, authpages, backlog, claims, cleanup ... | 3 | keep: live site, 17 suites, build titles |
| `dashboard/admin.html` | pages/admin-dashboard.js | yes | yes | 42: adjacent, admdash, adminguard, appearance, approvals, authnotes ... | 48 | keep: live site, 42 suites, build titles |
| `dashboard/employee.html` | pages/employee-dashboard.js | yes | yes | 35: adjacent, adminguard, appearance, assetreq, authnotes, backlog ... | 58 | keep: live site, 35 suites, build titles |
| `dashboard/finance.html` | pages/finance-dashboard.js | yes | yes | 29: adjacent, appearance, approvals, authnotes, backlog, cardbell ... | 33 | keep: live site, 29 suites, build titles |
| `dashboard/hr.html` | pages/hr-dashboard.js | yes | yes | 37: adjacent, adminguard, appearance, approvals, authnotes, backlog ... | 45 | keep: live site, 37 suites, build titles |
| `errors/403.html` | - | yes | yes | 15: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 16 | keep: live site, 15 suites, build titles |
| `errors/404.html` | - | yes | yes | 15: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 13 | keep: live site, 15 suites, build titles |
| `errors/500.html` | - | yes | yes | 15: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 3 | keep: live site, 15 suites, build titles |
| `finance/expenses.html` | pages/expenses.js | yes | yes | 22: adjacent, approvals, authnotes, backlog, chartdata, claims ... | 11 | keep: live site, 22 suites, build titles |
| `finance/tax-deductions.html` | pages/tax-deductions.js | yes | yes | 23: adjacent, authnotes, backlog, chartdata, claims, cleanup ... | 6 | keep: live site, 23 suites, build titles |
| `inventory/asset-assignment.html` | pages/asset-assignment.js | yes | yes | 27: adjacent, approvals, assetpages, assetreq, authnotes, backlog ... | 4 | keep: live site, 27 suites, build titles |
| `inventory/items.html` | pages/items.js | yes | yes | 21: adjacent, authnotes, backlog, boards, chartdata, claims ... | 8 | keep: live site, 21 suites, build titles |
| `inventory/my-assets.html` | pages/my-assets.js | yes | yes | 20: adjacent, assetpages, assetreq, authnotes, backlog, claims ... | 3 | keep: live site, 20 suites, build titles |
| `inventory/stock-movements.html` | pages/stock-movements.js | yes | yes | 18: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 6 | keep: live site, 18 suites, build titles |
| `inventory/vendors.html` | pages/vendors.js | yes | yes | 17: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 2 | keep: live site, 17 suites, build titles |
| `leave/apply-leave.html` | pages/apply-leave.js | yes | yes | 23: adjacent, appearance, authnotes, backlog, chain, claims ... | 19 | keep: live site, 23 suites, build titles |
| `leave/holidays.html` | pages/holidays.js | yes | yes | 23: adjacent, approvals, authnotes, backlog, claims, cleanup ... | 3 | keep: live site, 23 suites, build titles |
| `leave/leave-approvals.html` | pages/leave-approvals.js | yes | yes | 29: adjacent, approvals, authnotes, backlog, cells, chain ... | 12 | keep: live site, 29 suites, build titles |
| `leave/my-leave.html` | pages/my-leave.js | yes | yes | 22: adjacent, approvals, authnotes, backlog, chain, chartdata ... | 23 | keep: live site, 22 suites, build titles |
| `leave/team-leave.html` | pages/team-leave.js | yes | yes | 16: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 10 | keep: live site, 16 suites, build titles |
| `payroll/payroll-run.html` | pages/payroll-run.js | yes | yes | 31: absence, adjacent, authnotes, backlog, claims, cleanup ... | 15 | keep: live site, frozen payroll suites, 31 suites, build titles |
| `payroll/payslip-view.html` | pages/payslip-view.js | yes | yes | 26: absence, adjacent, authnotes, backlog, claims, cleanup ... | 10 | keep: live site, frozen payroll suites, 26 suites, build titles |
| `payroll/payslips.html` | pages/payslips.js | yes | yes | 23: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 14 | keep: live site, frozen payroll suites, 23 suites, build titles |
| `payroll/salary-structure.html` | pages/salary-structure.js | yes | yes | 26: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 8 | keep: live site, frozen payroll suites, 26 suites, build titles |
| `recruitment/candidates.html` | - | redirect to Recruitment's Candidates tab (RC1) | yes (redirect) | 18: adjacent, authnotes, backlog, boards, claims, cleanup ... | 3 | keep: live site, 18 suites, build titles |
| `recruitment/job-openings.html` | - | yes | yes | 17: adjacent, authnotes, backlog, boards, claims, cleanup ... | 4 | keep: live site, 17 suites, build titles |
| `requests/approvals-inbox.html` | pages/approvals-inbox.js | yes | yes | 34: adjacent, approvals, assetreq, authnotes, backlog, boards ... | 40 | keep: live site, 34 suites, build titles |
| `requests/claim-expense.html` | pages/claim-expense.js | yes | yes | 18: adjacent, appearance, authnotes, backlog, claims, cleanup ... | 11 | keep: live site, 18 suites, build titles |
| `requests/my-requests.html` | pages/my-requests.js | yes | yes | 21: adjacent, assetreq, authnotes, backlog, claims, cleanup ... | 18 | keep: live site, 21 suites, build titles |
| `system/audit-log.html` | - | yes | yes | 16: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 10 | keep: live site, 16 suites, build titles |
| `system/backup.html` | - | the neutral Rebuilding page (F2) | yes (the old page is only a sample) | 16: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 2 | keep: live site, 16 suites, build titles |
| `system/reports.html` | - | the neutral Rebuilding page (F2) | yes (the old page is only a sample) | 16: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 4 | keep: live site, 16 suites, build titles |
| `system/settings.html` | pages/settings.js | yes | yes | 19: adjacent, appearance, authnotes, backlog, claims, cleanup ... | 19 | keep: live site, 19 suites, build titles |
| `users/departments.html` | pages/departments.js | yes | yes | 19: adjacent, authnotes, backlog, claims, cleanup, consistency ... | 4 | keep: live site, 19 suites, build titles |
| `users/user-form.html` | pages/user-form.js | yes | yes | 35: accesscard, adjacent, adminguard, authnotes, backlog, claims ... | 23 | keep: live site, 35 suites, build titles |
| `users/user-profile.html` | pages/user-profile.js | yes | yes | 50: accesscard, adjacent, assetpages, authnotes, backlog, chain ... | 25 | keep: live site, 50 suites, build titles |
| `users/users-list.html` | pages/users-list.js | yes | yes | 27: adjacent, appearance, assetreq, authnotes, backlog, claims ... | 23 | keep: live site, 27 suites, build titles |

## assets/js/ui

- **Shared with the React app or the data layer (keep after the cutover too), 19:** `asset-request-view.js`, `attendance-view.js`, `csv-export.js`, `expense-view.js`, `icons.js`, `inventory-view.js`, `leave-decision.js`, `leave-view.js`, `modal.js`, `money.js`, `otp.js`, `password-toggle.js`, `pii.js`, `salary-change-view.js`, `sidebar.js`, `theme.js`, `toast.js`, `topbar.js`, `waiting.js`.
- **Static pages only (goes with them), 13:** `approval-card.js`, `chart.js`, `dropdown.js`, `idle-watch.js`, `menu-toggle.js`, `pagination.js`, `phone.js`, `placeholder.js`, `rail.js`, `search.js`, `stats.js`, `table-filter.js`, `tabs.js`.
- `assets/js/pages/` (every file) and `assets/js/app.js`: static pages only; nothing in `app/src` or the data layer imports them.
- `assets/css/`: `app/src/main.jsx` imports `style.css`, so it stays.
