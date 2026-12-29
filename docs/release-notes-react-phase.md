# Release notes: the React phase (November to December 2026)

For the people who will use, run or take over OfficeOS: what the React phase delivered, what is still a demo, and what comes next. The
round-by-round record is in [DECISIONS.md](../DECISIONS.md) and [react-app.md](react-app.md); the tests are in
[tests/TEST-CATALOG.md](../tests/TEST-CATALOG.md).

## In one paragraph

OfficeOS moved from static HTML pages to one React app (`app/`, React 19, React Router 7, Vite 8) on the same URLs and the same browser
data, so nobody lost a record. Then it grew into a full HR, attendance, leave, pay, assets, IT and helpdesk system for an Indian company
of a few hundred people, with six roles (Admin, HR, Finance, IT, a manager, an employee), 173 permissions in 67 modules, an audit trail of
every change, and Nova, an assistant that answers from the person's own data and acts only after they press Confirm. It still runs
entirely in the browser: the backend is the next stage ([cutover-checklist.md](cutover-checklist.md)).

## What's new, by area

| area | what people get |
|---|---|
| Sign-in and accounts | Sign-in pages with the company's brand; temporary passwords and set-password links, password rules and a strength meter, lockout, forgot password, disabling a sign-in, an account's history on the profile (E1, E1b, IT1, IT2) |
| The shell | A sidebar grouped by area with pins and Find a page, search across pages and people, open-page tabs, Back that returns to where you came from, light and dark, an accent colour, reduced motion, per-person preferences kept (SD1, RT1-RT4, Round B) |
| Dashboards | One per role: greeting banner, check-in, Needs you, Do next, the team's day, charts with tables (SD2, CD1, CH1, CH2) |
| Attendance | Check in and out from an office, home or a client visit with location rules per office (Review or Block), corrections, shifts, regional calendars, bulk tools for HR (L0-L5, AT1, CI1-CI3, RS1) |
| Leave | Apply, cancel, balances, approvals by the right manager with delegation, team calendars, leave policy settings (P1-P5, QF1) |
| Pay | Salary structures, pay rules, payroll runs, payslips, tax declarations, arrears, final settlement, payment files, reconciliation (PY1, PY2, PM1, PM2, RC1); a Tally-compatible export of payroll, payments, advances, settlements and claims, by file, and an import by file that reads Tally's ledgers and compares its Day Book ([tally.md](tally.md), TL1, TL2) |
| Money | Expense claims, travel, mileage, petty cash, advances, budgets (F1, F2, FS1) |
| People | Employee records with masked sensitive fields and change requests, onboarding and exit, documents, recruitment, performance, engagement, learning (CV1, OX1, EN1, TE1, MG1) |
| Assets and IT | Asset register, requests, stock, licences, the IT desk with its own role and review trail (AS1, AS2, IT1, IT2, I1, I2) |
| Help | A helpdesk for HR questions (HD1), the Policy Library with versions and acknowledgements (PL1), and in Round C a Help page with Ask Nova, 20 step-by-step guides and "Did this help?" |
| Admin | Users and roles, permissions per person, master data, connected apps (demo), audit and reports, data quality, a seed pack (AD1, AD2, MD1, FT1) |
| Nova | Answers about your own leave, attendance, tasks, pay, tickets and policies; charts by asking; Hindi and Hinglish; voice where the browser supports it; and, since Round C, actions (check in, apply for leave, raise a ticket, approve a request and more), each only after Confirm and each on the audit trail ([nova.md](nova.md)) |

## FIN: what the hand test changed (December 2026)

The last React round fixed what a full hand test found, across every role:

- **Dashboards.** Each role's first screen shows its own work: the Admin approvals and headcount, HR joiners and leavers, leave and
  attendance exceptions, Finance claims waiting and payments, IT open requests and assets to assign, an employee their requests and leave
  balance. Approvers see what waits for them under the greeting. Every card opens its page, and a number opens the rows behind it with
  Export. The banner's shift bar is gone (the check-in time is a chip), and a festival banner keeps the person's own accent if they chose one.
- **Lists.** Category tabs over mixed lists, filters and sort kept for the browser session only, a visible sort arrow (and a Sort control on
  a phone), rows that open on a click or Enter, and an Approved and rejected history on Approvals with Export. On a screen under 1440 px
  My requests shows its progress card under the list, as Approvals does.
- **Leave, attendance and requests.** Leave rules in Settings (half days off unless switched on, one 2-hour short leave a month, claims up to
  60 days back marked "Late claim"), a cleaner leave page, "Waiting for <name>" on every request, Request cancellation after an approval
  (leave and claims), a flag on a check-out far from the check-in point that never blocks it, and the daily log as a table.
- **Every decision reaches the requester** in the bell, with the approver's name and the reason; a declined resignation withdrawal stays on
  the Resignation card.
- **Tasks and people.** Only whoever assigned a task deletes it, a done task keeps who finished it, Overdue shows to both; a joinee's own
  onboarding tasks are theirs to complete; the resignation form works out the last working day.
- **Forms.** Every pop-up keeps its title and buttons on screen with only the middle scrolling, the page behind stays still, and every field
  has one border, focus ring, error and disabled look. A Help icon sits in the top bar.

## QA-FIX: the 29 Dec UAT pass (December 2026)

Fifteen findings (#35 to #49) fixed at their cause:

- **One number, one place.** Every leave balance comes from `data/leave-balance.js` (My leave, the employee dashboard, Apply leave and
  Nova). "Open requests" and "N of your requests wait" read one list, My requests' Pending tab (`app/src/data/myRequests.js`). The
  dashboard's Updates panel reads the bell's own notices, cancellations included.
- **Dates.** Messages write days as the pages do ("29 Dec 2026", `data/day-text.js`), and a stored moment is shown on its local calendar
  day, never its UTC one (`localDayOf`).
- **Forms.** Apply leave and Change password name each missing field under it, like every other form, instead of the browser's tooltip.
- **Expense policy card.** It reads the claim window and the receipt threshold from the settings the rules use: "Warned above ₹500 without
  a receipt", claims up to 60 days back (marked late after 30).
- **Audit log.** Leave, claims, attendance corrections and shift assignments write who, what and when at every step, through one helper
  (`data/request-audit.js`), next to the asset, delegation and resignation entries that were already there.
- **Approvals.** A resignation always goes manager, then HR: "Waiting for HR" after the first approval, Approved only after HR's. An
  escalated request keeps naming the original approver while a delegation is active.
- **Assets.** Issuing an asset from Inventory or Asset assignment closes the person's open asset request for that kind of asset (done,
  with the tag). The take-back dialog says "who has left" only when it is true.
- **Phones.** At 375 px no page scrolls sideways: tab strips scroll inside themselves, filter bars and Settings rows fit their card.

## Quality

- Every React page has a harness that drives it in a real browser as every role that sees it, reading meaning (words, attributes,
  stored records), plus screenshots in light and dark, laptop and phone. Round C's full run is recorded in
  [tests/RESULTS.csv](../tests/RESULTS.csv).
- The old static site's suites still run against the same data layer, so the data rules never changed behind anyone's back.
- Accessibility: WCAG contrast for text, fields and charts; every chart has a table and a name; keyboard access; reduced motion honoured.
- Privacy by design: Nova and every page read only what the signed-in person may see; another person's pay is never answered.

## Still a demo (see the cutover checklist)

- All data lives in this browser's storage; demo mode signs in the sample people with a shared password.
- Email, messaging, bank files and connected apps record the intent only; nothing is sent. The Tally export makes files the accountant
  imports, and import from Tally is by file; live sync arrives with the Tally connector in the backend phase.
- Bank, PAN and other sensitive fields are masked on screen but not encrypted at rest.
- Policy templates and payroll rates need legal and tax review before real use.

## Size

The app's main script is about 3.3 MB (about 0.97 MB gzipped). The PDF tools, the India map and the third-party notices load on their
own only when a page needs them. Splitting the main script by route (planned on 2026-11-12) is not done yet.

## What's next

The backend stage: accounts and sessions on a server, encrypted sensitive fields, real email and messaging, then the cutover in
[cutover-checklist.md](cutover-checklist.md).
