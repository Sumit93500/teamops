# The React app (`app/`)

**Stack:** Vite 8, React 19.3, React Router 7. `npm run dev`, `npm run build`, `npm run preview`.

## Shape

```text
app/src/main.jsx          imports assets/css/style.css, then design/tokens.css + design/shell.css (D2a), mounts the router
app/src/router.jsx        every page on its old URL behind RequireRoute; PORTED maps a page to its component, else NotPorted;
                          /pages/company/about.html (About, D2a), /pages/company/offices.html (Offices, L1) and /gallery
                          are the app's own
app/src/routes.js         ALL_PAGES from config/routes.js + the 7 public pages; ABOUT; pageUrl("leave/holidays.html")
app/src/design/           tokens.css (the design system's tokens, see design.md), shell.css
app/src/data/             bus.js (version counter), hooks.js (useData, useAction, useSession, useCan), company.js (the
                          company's details: Settings, the shell, About, the tab title and the payslip read them)
app/src/shell/            Shell, Sidebar (rail + flyouts), Topbar (search, bell, theme menu), phone drawer, Brand (the
                          company's mark, "Powered by OfficeOS")
app/src/components/       the round 4 components: Table, Basics (StatCard, Badge, PersonCell, Stepper, EmptyState,
                          NotBuilt, Tabs, Reason), Charts (ColumnChart, BarRows, NoData), Modal, Confirm, Decision;
                          D2a's: Layout (PageHeader, Card, HeroCard, KpiCard, Pill), Controls (FilterBar, DateRange,
                          FilterSelect, FilterSearch, SelectField, Segmented, Toggle, IconButton, DownloadMenu), icons;
                          D2b's charts/ (AreaChart, BarChart, DonutChart, IndiaMap; drawing in lazy chunks, see charts.md)
app/src/pages/            one component per page
app/src/ui/               Frame, Toast, phone.jsx (phone cards), ApprovalCard (bell + card), perm.js, sample.js,
                          Nodes.jsx (the old-helper bridge, still used on the round 6-9 pages until round 23b)
```

## Rules the rounds follow

- **Parity first.** A ported page shows the same text, controls, rows, toasts and exports as the old page, as every role, at 412 and 1280 px, light and dark.
- **From D2 on, pixels follow the design system, not the old site.** Text, behaviour and role access still match the old pages. The pixel reference is the app's own baseline, recorded after D2a (`Target/tools/react/xbase.mjs`). See [design.md](design.md).
- **The data layer is imported, never copied.** Writes go through the stores' own functions.
- **Components first.** Pages use the round 4 components. The bridge to old DOM helpers (`ui/Nodes.jsx`) is used only where parity needs it, and each use is listed.
- **Sample pages are JSX components, not raw HTML** (`?raw` only for a large static table, listed). Ten pages are faithful samples.
- **Scope is frozen per round.** New ideas go to the parking lot (outside the repo).

## Status (2026-12-07)

- **Ported:** 45 of the old site's 55 pages; Mark attendance is retired (CI1: the dashboard's Check in / Check out); the other 9
  are samples (approval workflows, delegation, notifications, sessions, job openings, candidates, reports, audit log, backup). L1 ported the four users pages (list, form, profile, departments) straight into the design system:
  same text, behaviour and role access as the old pages, new look. The form adds the employee's office and home check-in; the
  profile adds check-in places and devices (Admin reset).
- **New screens (L1):** Offices (everyone reads; an Admin adds branches, edits, deactivates, moves people; the position from
  this device or typed), Settings' Company profile (Admin), About with the overview, mission and offices; the sign-in and
  error pages end with "© <year> <company> · Powered by OfficeOS".
- **New screens (L2):** My locations (`/pages/account/my-locations.html`: your office, your homes set once, change requests, history),
  location changes in the approvals inbox, card, bell, sidebar count and Admin dashboard (`app/src/data/waiting.js`), My devices
  and check-in places on My profile, and Offices in the sidebar's Attendance section for every role (`app/src/shell/appNav.js`).
- **L3:** Mark attendance in the design system with the place check (Check-In From, Use my location, distance and radius, the
  device, one big button, a flagged check-out asked first); a Place column, Flagged badge and filter on My attendance and Team
  attendance; the HR dashboard's Flagged check-ins.
- **L4:** Mark attendance passes the chosen place to the store (the record names it; overlapping places no longer mislabel);
  HR's read-only Location changes tab in the approvals inbox (no buttons, no count); Team attendance's Export with Place and
  Flagged columns.
- **S1:** the desktop sidebar collapses and expands (expanded from 1280 px by default, collapsed below; the choice is
  remembered and applied before the first paint). See [design.md](design.md#shell-and-branding).
- **The repo's layout (O1, 2026-11-13):** unchanged. `assets/`, `pages/`, `app/`, `tests/`, `tools/`, `docs/`, `_templates/` and
  the root `index.html` stay where they are: the harnesses, the gate, the baselines and the live site read these paths. The
  old static site retires at cutover (round 28); the final layout is decided then. Notes, shots and the round tooling
  live outside the repo, in the workspace (its `README.md` maps the folders).
- **A1:** appearance preferences in one store (theme, accent, density, text size, sidebar default, motion), saved per
  person, synced between the header's menu, the new Appearance page (for everyone) and Settings > Appearance, and across
  tabs; applied before the first paint. See [design.md](design.md#appearance-preferences-a1).
- **A2:** a person with nothing saved starts at the defaults (the theme follows the device), not at the previous person's
  theme and accent; the old browser-wide keys carry over once, to whoever is signed in at the first load after the update.
- **P4a (2026-11-14):** the pay screens use the new engine from the statutory rules start month (Settings > Payroll, default 2026-11; months before it are exactly as they were). Payslip and payslip view (template earnings, PF / ESI / PT / LWF / TDS, the regime, "Rules as of", the Unverified note, the employer contributions box for the person themself and anyone with payslips:view, never a manager's view of a report); the salary page (the components table is the salary templates, with Admin edits; a person's template, cost to company, regime and old-regime declaration); the payroll run (State, PF, ESI, PT, LWF, TDS, Employer cost, statutory totals, challans still samples); the tax page and My payslips (how this year's TDS is worked out, Compare regimes); the new Rates and rules page (`/pages/payroll/rates-rules.html`: Finance reads, Admin verifies and adds dated rows). See [payroll.md](payroll.md#p4a).
- **P4b (2026-11-14):** the leave screens use the tenure policy from its own start date (Leave policy page, default 2026-12-01; before it every leave page is as it was): My leave (band badge, accrual to date, carry-forward and encashment, loss of pay, how it is worked out), Apply for leave (what a request takes beyond the balance, asked before sending), Team leave (Band column, the policy's balances), Leave approvals (Pay column), the new Leave policy page (HR reads, Admin edits, sets the start date, closes a leave year) and the band on the profile and the user form. See [leave.md](leave.md#p4b).
- **P5 (2026-11-14):** the rules are binding. Approved months read the frozen snapshot and say **Final**; other months say **Draft, not final** (payroll run, payslip view, the tax explanation's months, the cost-to-company card); Apply for leave asks before sending days beyond the balance as loss of pay, and the approvals' Pay column shows on every tab; **My tax declaration** on My payslips and Tax & deductions (draft, submit, locked, closed), and Finance's **Declarations to verify** on Tax & deductions (verify, unlock, cutoff). The role editor's Finance group lists Tax declarations. See [payroll.md](payroll.md#p5-2026-11-14-the-rules-are-binding).
- **SH1 (2026-11-15):** shift-based attendance (see [shifts.md](shifts.md)): the Shifts page (was a sample), the profile's Shift card and history, shift and overtime columns, shift and office filters, Swap shift and Complete day on Team attendance, the shift path on Mark attendance, "Your shift" on the dashboards and My attendance, overtime in the approvals (an eighth kind), comp-off in My leave.
- **E1b (2026-11-15):** `accounts:disable` (the Admin's: enable / disable a sign-in; unlock only unlocks), demo mode as one setting (`config/demo.js`, see [accounts.md](accounts.md#demo-mode-e1b)), and the names on Team attendance and Team leave link to the person's profile for HR / Admin and for a manager's direct reports.
- **E1 (2026-11-14):** sign-in accounts (Sign in, Forgot password, Reset password, Set password in the design system; salted PBKDF2 hashes, single-use hashed links, lockout, a must-change guard on every route, the Mail outbox, Admin and HR help on the profile; see [accounts.md](accounts.md)) and the whole employee record on the profile and My profile, in the form's sections, with field-level access, masking and Show, history, change requests and completeness (see [employee-record.md](employee-record.md)); the Appearance tab on the account pages; Change password is real.
- **F1 (2026-11-14):** the bell opens after every page change (it stopped after the first one until a reload: the old shell's cleanup cleared the new shell's card host); its open state is one store, it closes on Esc, a press outside and a page change, focus back on it. HR's and Finance's dashboards draw real charts (HR: leave requests per month for 6 months; Finance: monthly payroll cost and departments) and every chart follows the person's accent (one chart theme). Mark attendance on the Admin, HR and Finance dashboards, with the place check's answer in words; the Admin checks in from any active office (`attendance:any-office`); the user form lists the active offices; the date presets gain Last month.
- **L5:** Team attendance's export says why a day is flagged ("Yes: checked out from a different place"), "No" otherwise.
- **E0:** the Add / Edit employee form by sections (Personal, Contact, Employment, Pay and tax, Role and access, Review),
  per-section checks, a leave guard, the profile's Edit links into a section. The same fields, rules and permissions; the
  fields a complete form still needs are listed in the workspace's notes/react-parking-lot.md (E1).
- **AS2 (2026-11-22):** the five inventory pages (Inventory with one asset's page, Asset assignment, Stock movements, Vendors, My assets), "Request an asset" and "Request return" through the IT desk, and the old inventory imported into the new register and ledger; see [assets.md](assets.md). Nothing is left to port.
- **Bundle:** what loads first is one 1,090 kB file (L1; 1,013 kB at D2b); the charts' drawing (Recharts, 418 kB) and the map (179 kB) load on first use. Route-level code splitting is planned for round 27.

## Checks

See [../tests/TEST-CATALOG.md](../tests/TEST-CATALOG.md).
- **smoke:** every route plus About, as every role and signed out.
- **parity harnesses:** one per page group, old page against new route (text, controls, behaviour).
- **gallery:** the components in both themes, with the design foundation's components and their keyboard use.
- **rest:** the other pages as they were ported (Settings, sessions, reports, backup, audit and the rest), with the ruled differences (the company profile, the Payroll settings card).
- **design:** the company branding, About, the sign-in and error pages, and reduced motion.
- **charts:** the D2b charts and map in the gallery (cases, keyboard, phone taps, zoom, table) and the Admin headcount chart.
- **users:** E0's sectioned form (S: sections, checks, Review, Create, Edit at a section, the leave guard, 412 / 1280,
  contrast); L1's users pages against the old ones (role access, every cell, field and flow, read by meaning, not by CSS), and the
  new screens: offices (with a mocked device location), company profile, About, the public pages' footer, keyboard, 412 / 1280.
- **att3:** L3's check-in with a place, mocked locations in three time zones, devices, places, flagged check-outs, the views;
  L4's chosen place with overlapping places (C) and Team attendance's Export (X).
- **locs:** L2's new screens: My locations (set once, change, cancel, with a mocked location), location changes decided by an
  Admin (inbox, card, bell, counts, dashboard), HR and managers deciding none, HR's read-only Location changes tab (V, L4),
  My devices, keyboard, 412 / 1280, light and dark.
- **leave4:** P4b's leave screens under the tenure policy (the band badge and the exact anniversary day, the cards, loss of pay, Apply for leave's question, the approvals Pay column, Team leave's Band column, the Leave policy page: edit, start date, history, Close leave year; the profile and form; before the start date the pages are as they were).
- **pay4:** P4a's pay screens under the new statutory rules (payslip with the employer box and who sees it, the start-month boundary, payslips list and the tax explanation, payroll run, salary templates / CTC / regime / declaration, Rates and rules: filters, verify, add a row, Settings > Payroll, keyboard, contrast).
- **p5:** P5's binding rules as every role (R: run Final / Draft and the approve refusals, S: payslip and payslips, C: cost to company, L: apply with and without loss of pay, approvals' Pay, D: declarations for the employee, Finance, a manager, the cutoff, K: keyboard, W: 412 / 1280 light and dark, E: contrast). Its state comes from `p5-state.js` (the app's own data modules).
- **prefs:** A1's appearance preferences (sync, tabs, per person, sizes measured, reset, no flash, blocked storage, contrast), and A2's (N: two people on one browser, the carry-over once, defaults for a new person, the device's theme).
- **side:** S1's collapsible sidebar (defaults, toggle, memory, no flash, labels on focus, roles, keyboard, layout, contrast).
- **sh1:** SH1's shifts (R who opens Shifts, S the Shifts page, A assigning and the profile's Shift card, M Mark attendance on a night shift, D dashboards, T team attendance's columns, filters, swap and Complete day, O overtime approvals, L comp-off, K, C, W, X).
- **e1:** E1's accounts and record (L sign in, N a new employee, F forgot and reset, R an Admin's help, D what each role's page holds, P own edits and a request, M account pages, A wording, T storage scans, K, E, W, X).
- **f1:** F1's fixes (B: the bell through 30+ open / close cycles across page changes at 1440, 1280 and 1024 as every role, sign out and in, rapid clicks, a card, blocked storage, another tab; H: HR's and Finance's charts with real values; C: chart colours per accent and theme, colour vision; M: Mark attendance on every dashboard; P: the place check's words; O: every office for the Admin and the user form; D: the date presets at month and year ends in three zones; K, E, W, X).

They live in `tests/live/react/` and run with `python tools/run-tests.py --react`, which launches Playwright's bundled Chromium (headless). **Tests use bundled Chromium, never system Edge, because Edge triggers Windows account lockouts.** Install it once with `node tests/node_modules/playwright-core/cli.js install chromium`. All pixel baselines from CI1 on (`Target/baselines/CI1`, recorded again on 2026-12-07) are from bundled Chromium; baselines of earlier rounds were drawn by Edge and will differ in antialiasing.

The repo run compares against the repo's old pages, so it leaves out the sections where a round gave the new page "No data in this range." and the old page has nothing: attendance's Y (my attendance's earlier months) and payroll's R and V (payroll run, payslip view). Rounds 9b, 11 and 13c ran those against a reference tree with the new wording, outside the repo.

## F2 (2026-11-15)

- Sign-in pages (`AuthPages.jsx`, `design/auth.css`): a brand panel (the company's mark and name from its profile, a product line, three points; 960 px and wider) beside the sign-in card; the demo's accounts in their own quiet section under the card (demo mode only); the footer "© year company · Powered by OfficeOS". Forgot, reset and set-password share the layout.
- Counters (`app/src/data/counts.js`, `countText`): "11 people" with nothing filtered, "Showing 4 of 11 people" with a filter or search on, "Showing 1–10 of 14" for a page of a longer list.
- Placeholder pages (`app/src/shell/placeholders.js`): out of every role's navigation and search; their URLs show `Rebuilding.jsx` ("This section is being rebuilt." and Back to dashboard). A control with nothing behind it (`NotBuilt`) isn't drawn. The list, by planned round, is in the workspace's notes/react-parking-lot.md.
- Lockout requests in the inbox, the bell and the Admin dashboard; the users list's Locked badge and filter; the profile's lock banner. The profile's Not added groups; the bank fields in the profile and the employee form.
- Checks: `tests/live/react/f2.mjs` (L sign-in, J joiner, O counters, P rebuilt sections and the wording grep, U lockout, B and F bank details, K, C, W, X). The parity harnesses read the counters by their numbers and read past the placeholder items F2 took away.

## Client and official visits (CV1, 2026-11-16)

My visits, Team visits and the Visit page (`visits/my-visits.html`, `visits/team-visits.html`, `visits/visit.html?id=`) are the app's own pages (`app/src/pages/MyVisits.jsx`, `TeamVisits.jsx`, `VisitDetail.jsx`, framed by `app/src/ui/OwnPage.jsx`); the shared pieces are `app/src/ui/visits.jsx` (status pill, the On-site chip, the request / assign / accept-without-location dialogs, the dashboards' visit card), `ui/VisitPunch.jsx` (removed in CI1: the dashboard's Check in panel does the visit check-in) (Mark attendance's third choice, "Client / official visit") and `app/src/design/visits.css` (tokens only). My visits is in everyone's sidebar, Team visits in a manager's, HR's and the Admin's; visits waiting for a decision join the inbox, the card, the bell and the sidebar count (`app/src/data/waiting.js`). The On-site chip shows in My attendance, Team attendance (an "On a visit" tab) and Mark attendance's recent punches. Data and rules: [attendance.md](attendance.md).
- Checks: `tests/live/react/cv1.mjs` (A my visits, B team visits and assigning, C Mark attendance, D the day everywhere, E a same-day visit, F location denied or unavailable, G the visit page, H keyboard, S the sidebar, C2 contrast, W widths and shots, X). `shell.mjs` and `req.mjs` read the app's own sidebar items and the inbox's Visit type past.

## CV1c (2026-11-22)

- **Wide tables** (`app/src/design/wide-tables.css`): a table that scrolls sideways inside its card shows an edge shadow where there is more; Team attendance (`table--team`) fits its card at 768, 1024, 1280 and 1440 (This week, Overtime and Department leave as the card narrows, by container query; the CSV export reads the rows, not the screen); `table--tight` trims the padding of the tables that only just overflowed; six pages whose side card sat beside a wide table now stack it below under 1440 px (`grid-main-aside--wide`).
- **Polish** (`app/src/design/polish.css`, `visits.css`): found by looking at every visit screen in 412, 768 and 1280, light and dark (the list and result are in the workspace's `notes/react-parking-lot.md`). Tick boxes and the toast's close button are 32 px on a phone, the calendar's key wraps, a visit day's calendar cell keeps three lines of its place, dialogs' descriptions sit clear of their first field.
- **A visit day nobody checked in on:** the dashboards' flag, Team visits' tab and Complete day for it ([attendance.md](attendance.md)). Checks: `tests/live/react/cv1c.mjs` (A the flag, D Team visits, N the visit page, K keyboard, T the table at five widths, W, C contrast, X).
- **fs1:** FS1's stored files (U the claim form's picker, R the rules in the page, V who sees the claim's file, P the photo, D document files, S sign-out and a change of person, I no IndexedDB, N no demo words, K keyboard, W widths, C contrast, X); see [files.md](files.md). fin, req and shell read past the "Entered as text" label and the receipt picker (marked FS1).
- **as2:** AS2's asset and inventory screens (A who may open each of the five pages and what the sidebar lists, I Inventory and its columns by role, D one asset's page and its depreciation, X the buttons an asset's state and the person's permissions allow, S Stock movements, V Vendors, M My assets, Request an asset and Request return, P the profile's Assets card and Reset demo data, F the flows on one asset, K keyboard, W widths, C contrast, E errors); see [assets.md](assets.md). smoke, shell, req and f2 read past the one change AS2 makes to what they compare: the five pages are real, HR and Finance open four of them, My requests has the IT type.
- **it2:** IT2's IT desk screens and the rulings (A who may open each page, I the IT dashboard, L the requests list and its filters, R one request and the buttons offered, N the forms, F a new employee's sign-in details end to end and shown once, B break-glass, W the IT approvals in the inbox, bell, sidebar and Admin dashboard, M My IT requests and the bell's updates, Q licences and costs, O offboarding, V the review trail, K the old asset-request chain closed, H HR's reset, C Complete details, X widths, Z keyboard and contrast); see [it-desk.md](it-desk.md). as2, smoke, shell, req and f2 read past what IT2 changes (the five asset pages' request wording, HR's count of permissions).
- **i1:** I1's import and export screens (A who may open each page and what the sidebar, the Users list and the roles pages show, U the upload step: templates, wrong type, over 2 MB, empty, drag and drop, C the check, F confirm and done, D a double click, T a stale check, H the Import history, E the export dialog and Finance's pay export, K keyboard, X 18 screens and states at 412, 768 and 1280 in light and dark, Z contrast); see [import-export.md](import-export.md).
- **td1:** TD1's to-do screens (A who may open each page and what the sidebar lists, P a personal task's words in no page, dashboard, inbox or bell for anyone but its owner, U the Personal tab, W work tasks end to end, D the dashboards' card and Team tasks, B the bell, K keyboard, X 14 screens and states at 412, 768 and 1280 in light and dark, Z contrast); see [todo.md](todo.md).
- **i2:** I2's import pages and Export data (A who may open each page, the sidebar's new items, the Export data cards per role and the roles list's counts, F each form through the shared wizard: templates, the check's problems in words, Confirm, Done and what was stored, H the Import history's generic file names and an I2 entry's details, E the export dialog's dates, a refused range, the files' names and masking, the full numbers only with pii:view, X no sideways scroll and no ISO date or record id in a message at 412, 768 and 1280, light and dark, on 22 screens and states, Z contrast).
- **sd1:** SD1's shell and dashboards (N the sidebar's groups per role, folding kept per person and the current group open, Find a page with / and Ctrl+/, S the top bar's search: pages, people by name and department, the person's own requests, Esc, B the bell's announcements, C every dashboard's greeting, numbers, Do next tiles (each role's main pages one click away) and Needs you, D the IT desk's numbers moving with no reload when requests change, here, in another tab and on focus, T the to-do's sections, quick add, tabs and its rules, A announcements posted, pinned, taken down and their bell, H Help per role, L the demo shortcuts for every role and gone when DEMO_MODE is off, X no sideways scroll and no ISO date or record id at 412, 768 and 1280, light and dark, on 18 screens and states, Z contrast).
- **nova:** NOVA's assistant (L the sign-in page's IT shortcut adding the demo's IT person once, O the button on every signed-in page and not on sign in, the panel, focus in and back, Esc, the announcing log, G the greeting and quick replies per role, Q answers from the person's own records and a page opened by name, P another person's salary and personal tasks refused, A a change only after Confirm, M the phone's full-screen panel, S the chat gone on sign out, R another person never sees it, X no sideways scroll and no ISO date or record id at 412, 768 and 1280, light and dark, on 6 states, Z contrast). See [nova.md](nova.md).
- **sd2:** SD2's page headers, dashboards, motion and Nova (A the greeting on exactly one route per role and PageHeaders elsewhere, C one action one place and three announcements at most, G the grid's rows and its 768 and 412 orders, K the numbers' colours and rings and a count-up that shows only the final value, M no running animation with motion off, reduced or switched off by the person, only transform and opacity in motion.css and 600 ms at most, no layout shift, the ambient loops resting in a hidden tab, N Nova's orb, label, panel, side panel, suggestion cards, typing row, Shift+Enter and phone, X the review set at 412, 768 and 1280, light and dark, Z contrast). Every harness now runs with motion off (`tests/live/edge/lib/local-fonts.mjs`). See [motion.md](motion.md).
- **qf1:** QF1's Mark attendance without the location and My to-do on every dashboard, each scene's data made by the repo's own data layer in a child process (A one press checks in and out, the page never asks the browser for the location, not even with it blocked or missing, from the hero, through Nova, on the old path before the shift rules, a client visit unchanged; M nothing blocks: no place set, 2,000 km away; B My to-do once in Do next for Admin, HR, Finance, an employee, a manager and the IT person, its counts and red overdue count, one Needs you row per overdue / due-today task opening that task, no destination twice, every pill of the base still there, the grid's columns as the base's at 412, 768 and 1280; X 6 dashboards and 4 Mark attendance states at 412, 768 and 1280, light and dark; Z contrast). See [attendance.md](attendance.md).
- **ci2:** CI2's several check-ins a day and saved places, each scene's data made by the repo's own data layer in a child process (A the
  hero's Today timeline and total, the shift card and late note inside the hero, Check in again, a second press within a minute ignored, My
  attendance and Team attendance's first in / last out / total / sessions; B the picker by keyboard and ARIA, the extra office, the bottom
  sheet at 412; C Home's first capture and HR's check; D outside the radius; E a location change end to end; F a temporary place; G HR's
  settings and extra offices; X the new screens at 1280 and 412, light and dark; Z contrast and errors).
- **mg1:** MG1's approvals, each scene's data made by the repo's own data layer in a child process (A the employee form's People
  manager switch and the profile's Approver line, B delegation: the card, the delegate's marks and chips, the read-only card, HR's
  Delegations, C escalation: the marks, both approvers, the bell, Approval rules, D the CI2 rulings at 1280 and 412, E My locations in
  the sidebar, X the review set at 1280 and 412, light and dark, Z contrast and errors); `tests/live/react/mg1.mjs`, and
  `tests/live/mg1.mjs` for the data layer. See [approvals.md](approvals.md).
- **ci3:** TE1 part 0, each scene's data made by the repo's own data layer in a child process (H the compact hero on every role at 1280
  and 412 with and without sessions: heights, one line each, ONE button, the summary by the keyboard; T the temporary home: the switch's
  words, the form, Check in from between its dates, the first capture, HR's review card, one at a time, End; R the MG1 rulings; X the
  review set at 1280 and 412, light and dark; Z errors); `tests/live/react/ci3.mjs`, and `tests/live/ci3.mjs` for the data layer. See
  [check-in.md](check-in.md).
- **te1:** TE1's travel and expenses (J a trip asked, approved by the manager and Finance in the inbox and the card, paid out, claimed;
  A advances; M mileage and fuel; P petty cash; B budgets; S who sees what; X the review set; Z errors); `tests/live/react/te1.mjs`, and
  `tests/live/te1.mjs` for the data layer. See [travel-expenses.md](travel-expenses.md).
- **ch1:** CH1's core HR (A the inbox's decided trips and advances, Claim expense's breadcrumb gone; H job history: the timeline, the
  record dialog now and later, cancel, who sees it, a change applied when the app loads on its day; C change requests old -> new; D
  letters: the page, the defaults, refused placeholders, missing values, issue, print, void, the person's own card; R reminders: the
  dashboard card, the bell, dismiss, the rules card; S who sees what; X the review set; Z errors); `tests/live/react/ch1.mjs`, and
  `tests/live/ch1.mjs` for the data layer. See [core-hr.md](core-hr.md).
- **fx1:** FX1's fixes and Nova voice, with fake `SpeechRecognition` and `speechSynthesis` injected by `addInitScript` (F the employee form's edits in Job history; M and L the one home radius and the laptop hint; I the inbox's this-week stats; V Nova voice: the mic, Listening, Esc, Listen, settings, languages, the notice, the Admin switch, a blocked mic; N Nova as before; X 28 screens at 412 and 1280, light and dark; Z errors); `tests/live/react/fx1.mjs`, and `tests/live/fx1.mjs` for the data layer. See [nova.md](nova.md).
- **rs1:** RS1's regional shifts and overtime (M My attendance: a night as one row "(night)", overtime with its rate, the approved part, the flag chips; T Team attendance: the Overtime column, the chips, the export's trailing columns; R the Regions and overtime card: an office's pack, editing a pack, the checks, Reset to default, the longest session; X 16 screens at 412 and 1280, light and dark; Z errors); `tests/live/react/rs1.mjs`, and `tests/live/rs1.mjs` for the data layer. See [regional-shifts.md](regional-shifts.md).
- **ox1:** OX1's onboarding, exit, documents and announcements, each scene's data made by the repo's own data layer in a child process (A who opens what; O Onboarding; M My onboarding; E the resignation, the exit plan and Complete exit; D Documents; N Announcements; B the bell and the dashboard never showing the same list; F the employment fields; X the review set at 1280 and 412, light and dark; Z no page or console errors).
- **cd1:** CD1's calendar, directory, org chart, search and reports, each scene's data made by the repo's own data layer in a child process (C the Calendar: month grid, a teammate's leave only as Away, the type for the manager, layers, the day panel, the keys, HR's birthday switch, the list by day at 412; D the Directory: no personal detail, no inactive person or HR filters or export for an employee, HR's export file, "Reports to" opens the manager's card, a profile link only where it may open; O the Org chart: levels 1 and 2 open, the keys, search expands and highlights, Show only my line, Expand all; S the header search: groups, nothing the person may not open, keys, recent searches per person, Ctrl+K; R Reports: the list by permission, a run with filters, the table, the CSV, saved filters, a page an employee may not open; X 22 screens at 412 and 1280, light and dark; Z errors); `tests/live/react/cd1.mjs`, and `tests/live/cd1.mjs` for the data layer. See [calendar-directory-reports.md](calendar-directory-reports.md).
- **ci1:** CI1's Check in / Check out button on the dashboard hero, each scene's data made by the repo's own data layer in a child process (A the button, the one-time rounded location, Check out with the time so far, B no Mark attendance page, C homes and client visits and the review card, D a self-only employee dashboard, E My to-do on every role, F the sidebar kept mounted and its scroll, G the back link on child pages only, H the device limit, X the review set, Z contrast); `tests/live/react/ci1.mjs`, and `tests/live/ci1.mjs` for the data layer.
- **at1:** AT1's attendance requests, roster and bulk attendance, each scene's data made by the repo's own data layer in a child process (A who opens which page and the Time & Attendance group, B a day fix through the form and its refusals, C deciding: the manager, HR's override with a note, self-approval, a manager outside the relation, a payroll month approved since, a visit found at the decision, the late marks recomputed, D a swap that waits for the teammate's consent then the manager, the roster following, E the inbox, bell, card and Do next count, F the roster's scope, cells, week and month, G bulk attendance's preview, confirm and Cancel, H Mark attendance only when today needs a punch and once per dashboard, X 12 screen states at 412, 768 and 1280, light and dark, Z contrast). See [attendance-requests.md](attendance-requests.md).
- **node_modules:** `tools/modules_guard.py` (see [../CLAUDE.md](../CLAUDE.md)); `tests/live/modguard.mjs`.
