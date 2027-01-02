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
                          NotBuilt, Tabs, Reason), Charts (NoData; Round C block 3 removed ColumnChart and BarRows), Modal, Confirm, Decision;
                          D2a's: Layout (PageHeader, Card, HeroCard, KpiCard, Pill), TileLink (QA-FIX2: a stat tile's link), Controls (FilterBar, DateRange,
                          FilterSelect, FilterSearch, SelectField, Segmented, Toggle, IconButton, DownloadMenu), icons;
                          D2b's charts/ (FlowArea, ModernBars, DonutList, IndiaMap: Round C block 3 names; drawing in lazy chunks, see charts.md)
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
- **Bundle:** what loads first is one 1,090 kB file (L1; 1,013 kB at D2b); the charts' drawing (hand-built SVG since CH2, 14 kB; Recharts' chunk was 418 kB) and the map (179 kB) load on first use. Route-level code splitting is planned for round 27.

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
- **hd1:** HD1's helpdesk, knowledge base, learning and the two layout fixes (A who opens what; T a ticket from raising to closing, internal notes, grievances and anonymous tickets; P the knowledge base and its suggestions; H HR's queue; L courses, assignments, certificates and the training record; B the bell and the inbox; R Nova's button and the My requests tabs on a phone; X the review set at 1280 and 412, light and dark; Z errors); `tests/live/react/hd1.mjs`, and `tests/live/hd1.mjs` for the data layer. See [helpdesk-learning.md](helpdesk-learning.md).
- **pm1:** PM1's Performance page (A who sees which tab; G goals from a draft to approved, suggestions, progress and the tree; C cycles; O 1:1s and private notes; F feedback, public praise and requests; S the self-review and its reopening; B the bell, the inbox and the card; R reports, search, the profile and reminders; K keyboard and phone; X the review set at 1280 and 412, light and dark; Z errors); `tests/live/react/pm1.mjs`, and `tests/live/pm1.mjs` for the data layer. See [performance-1.md](performance-1.md).
- **pm2:** PM2's part of the Performance page (M the manager review; S who reads a self-review; C calibration, the lock and the release; R results and appeals; T 360 feedback; P improvement plans; N recommendations; B the bell, the inbox, the search, reports, My to-do and profiles; K keyboard and phone; X the review set at 1280 and 412, light and dark; Z errors); `tests/live/react/pm2.mjs`, and `tests/live/pm2.mjs` for the data layer. See [performance-2.md](performance-2.md).
- **en1:** EN1's Recognition and Engagement pages (S surveys, the bell and HR's results; Q polls and the dashboard's one card; R the wall and values; G the suggestion box; E events and the calendar layer; K keyboard and phone; X the review set at 1280 and 412, light and dark; Z errors); `tests/live/react/en1.mjs`, and `tests/live/en1.mjs` for the data layer. See [engagement.md](engagement.md).
- **ad1:** AD1's report catalog and audit log (C the catalog and what turning a report off does; V saved views and the export row; A the audit log, filters, panel and CSV; I the inbox counts; B the calendar's today number; K keyboard and phone; X the review set at 1280 and 412, light and dark; Z errors); `tests/live/react/ad1.mjs`, and `tests/live/ad1.mjs` for the data rules.
- **ad2:** AD2's Admin pages (G who opens what; W approval workflows and rejecting under a request's own rules; N the Admin's and a person's notifications, and the bell; S the Settings sections; T attendance sources and the CSV import; X the review set at 1280 and 412, light and dark; Z errors); `tests/live/react/ad2.mjs`, and `tests/live/ad2.mjs` for the data rules.
- **Since RT1 (restyle sweep 1):** the look is new (tokens, shell, dashboards' banner, controls, tables): see [design.md](design.md) "Restyle sweep 1". Moved pins marked RT1: prefs A1, f1 C5, sd2 M4 / M9.
- **py2:** PY2's payment, settlements and arrears, the data made by the repo's own data layer (N who sees what; R Reset demo data; L the loss-of-pay note; P payment and the downloaded file; S a settlement from the exit plan to paid, and its print; A arrears; B bonuses; X the review set at 1280 and 412, light and dark, and its contrast; Z errors); `tests/live/react/py2.mjs`, and `tests/live/py2.mjs` for the data rules. See [payroll-payment-settlement.md](payroll-payment-settlement.md).
- **md1:** MD1's Master data page (G who may open it and the sidebar link; L the list cards and the panel; E add, change, switch off and delete an entry; D the department cycle and head rules; I the import dry run and apply; Q the Data quality tab; S the Seed pack tab; K keyboard and focus; V the review set at 1280 and 412, light and dark, and its contrast; X errors); `tests/live/react/md1.mjs`, and `tests/live/md1.mjs` for the data rules. See [master-data.md](master-data.md).
- **py1:** PY1's payroll inputs, the data made by the repo's own data layer (N who opens what; P PF and ESI; O overtime; A advances; I one-time items; B referral bonuses; E increments; V the run page; S the payslip and its print; X the review set at 1280 and 412, light and dark; Z errors); `tests/live/react/py1.mjs`, and `tests/live/py1.mjs` for the data rules. See [payroll-inputs.md](payroll-inputs.md).
- **rc1:** RC1's recruitment, the data made by the repo's own data layer (N who opens what; A openings from asking to the last approval; B the board, the table and the candidate; I interviews, the calendar and blind scorecards; D the offer, the joiner draft, the employee form and the letter; F referrals; S the settings; G search, reports and notifications; X the review set at 1280 and 412, light and dark; Z errors); `tests/live/react/rc1.mjs`, and `tests/live/rc1.mjs` for the data rules. See [recruitment.md](recruitment.md).
- **ox1:** OX1's onboarding, exit, documents and announcements, each scene's data made by the repo's own data layer in a child process (A who opens what; O Onboarding; M My onboarding; E the resignation, the exit plan and Complete exit; D Documents; N Announcements; B the bell and the dashboard never showing the same list; F the employment fields; X the review set at 1280 and 412, light and dark; Z no page or console errors).
- **cd1:** CD1's calendar, directory, org chart, search and reports, each scene's data made by the repo's own data layer in a child process (C the Calendar: month grid, a teammate's leave only as Away, the type for the manager, layers, the day panel, the keys, HR's birthday switch, the list by day at 412; D the Directory: no personal detail, no inactive person or HR filters or export for an employee, HR's export file, "Reports to" opens the manager's card, a profile link only where it may open; O the Org chart: levels 1 and 2 open, the keys, search expands and highlights, Show only my line, Expand all; S the header search: groups, nothing the person may not open, keys, recent searches per person, Ctrl+K; R Reports: the list by permission, a run with filters, the table, the CSV, saved filters, a page an employee may not open; X 22 screens at 412 and 1280, light and dark; Z errors); `tests/live/react/cd1.mjs`, and `tests/live/cd1.mjs` for the data layer. See [calendar-directory-reports.md](calendar-directory-reports.md).
- **ci1:** CI1's Check in / Check out button on the dashboard hero, each scene's data made by the repo's own data layer in a child process (A the button, the one-time rounded location, Check out with the time so far, B no Mark attendance page, C homes and client visits and the review card, D a self-only employee dashboard, E My to-do on every role, F the sidebar kept mounted and its scroll, G the back link on child pages only, H the device limit, X the review set, Z contrast); `tests/live/react/ci1.mjs`, and `tests/live/ci1.mjs` for the data layer.
- **at1:** AT1's attendance requests, roster and bulk attendance, each scene's data made by the repo's own data layer in a child process (A who opens which page and the Time & Attendance group, B a day fix through the form and its refusals, C deciding: the manager, HR's override with a note, self-approval, a manager outside the relation, a payroll month approved since, a visit found at the decision, the late marks recomputed, D a swap that waits for the teammate's consent then the manager, the roster following, E the inbox, bell, card and Do next count, F the roster's scope, cells, week and month, G bulk attendance's preview, confirm and Cancel, H Mark attendance only when today needs a punch and once per dashboard, X 12 screen states at 412, 768 and 1280, light and dark, Z contrast). See [attendance-requests.md](attendance-requests.md).
- **rt2:** RT2's look, read by meaning, never by pixels (U derive(): 300 random colours and the extremes made readable, light and dark, and the head script agreeing; W no white surface in app/src; C the colour chooser, the top bar dropdown and the Appearance page; S the sidebar per role: pins, the accordion, the rail, every page still reachable; M the motion rules; D no white surface as drawn, on six pages).
- **back:** RT2's Back (C every detail, edit and create page shows "Back to ...", 44 px, first in the tab order; J a dashboard tile to a detail page and back; L a list's search, filter, page and scroll come back; D a deep link goes to the parent; S after Save, back to the origin and the form not reopened; F a changed form asks before leaving; K its name and the keyboard; R reduced motion; P Find a page's recent pages; W admin, hr, fin and emp at 1280 and 412).
- **ft1:** FT1's gaps, each scene's data made by the repo's own data layer in a child process (G who opens Connected apps and the sidebar
  link; A the catalog, Connect in demo mode with no secret field, Disconnect, the history; T ticket ids shown as HD-0042 in the queue, the
  ticket, the Back label and search, with or without the zeros, and the copy button; S the salary fields on a new Payslip and pay ticket, the
  Salary chip and the payslip link for a handler; X asset recovery on the exit plan: marking, the gate on Complete exit, HR's waiver with a
  reason, never the leaver; N the notice card: grade days, last day, the countdown, a waiver or buyout by HR, the person's own line; R reports:
  the catalog groups and an export; M Master data's one-line descriptions; V the review set at 1280 and 412, light and dark, no sideways
  scroll; E errors); `tests/live/react/ft1.mjs`, and `tests/live/ft1.mjs` for the data rules. See [ft1-gaps.md](ft1-gaps.md) and
  [connected-apps.md](connected-apps.md).
- **Since FT1:** the parked Settlements and Pay recommendations pills are checked on a page (status.mjs, 20 of 20 modules). Moved pins marked
  FT1: shell D (Connected apps), i1 / i2 A6, te1 S5, ch1 S3 (171 permissions in 66 modules), cd1 R7 (HR's report groups), py2 S19 (the asset
  gate), and the data suites' permission and report counts.
- **rt3:** RT3 (H the RULE 1 hook blocks python -c and python - and lets a script file run; L the look audit over every page in light and dark,
  zero findings past the documented exceptions, Back below the top level, the motion layer; P 412 tab strips with an edge fade and the picked
  tab in view, a long email cut and whole on a tap; O Nova in the phone's top bar over nothing, the desktop hint only on hover; F the sidebar's
  fade once a session; A ticket ids padded in the audit log, the row keeping HD-n; G the gratuity-years setting; V the eight RT2 screens and
  Team leave at 1280 and 412; E errors); `tests/live/react/rt3.mjs`. side.mjs M checks the sidebar by module against `rt3-nav.json` (the
  pages per role before the regrouping), and `tests/live/py2.mjs` S9 the notice and gratuity rulings. See [design.md](design.md), RT3.
- **pl1:** PL1 (P the list: the published policies that apply, the count, area pills, search; A "I have read and agree": one row for the
  version, the pill, the audit row; L the lifecycle: a draft, publish, edit as a new version while the published one stays word for word, the
  history, the reader asked again, retire; G who manages: only HR and the Admin, on the page and in the store; K the policy link on the seven
  pages, opening the policy, and none at all with no published policy (retired, or only a draft), none on a dashboard; C the copyright on the
  sign-in page and in the sidebar, LICENSE and the notices, About this app; R the two reports, the CSV's audit row, the audit log; Q the payslip
  on one A4 page and the link never printed; V 14 screens at 1280 and 412, light and dark; E errors); `tests/live/react/pl1.mjs`. See
  [policies.md](policies.md).
- **rt4a:** RT4a (P the September and November 2026 payslips each on one A4 page, and the policy chip, Nova and the Documents line never
  printed; D the Documents line opens the Policy Library's pending / acknowledged view, nothing stored, the two reports' distinct titles;
  L the location rules in the data layer: offices in review on fresh data, block refuses a check-in with no usable or an outside reading,
  (RD2-D: no location or outside refused in every mode, check-out too), stored settings read and kept byte for byte, placeCheck; W Check where I am on the card before any check-in, the
  2-minute reuse, block's refusal with the regularisation link, the Offices page's mode lines; T Do next on the five dashboards at 1280 and
  412, light and dark: 6 tiles at most, two columns, equal heights, the accent, no destination twice, Payroll run · draft; N Nova on a phone
  at 412, 360 and 320, the screen-only band, NovaMark on the button, panel, sign-in, About and favicon, its states, reduced motion, 4.5:1 on
  every accent; V voice: no support, blocked, no microphone, nothing heard, offline, never started, Test microphone; B the phone top bar at 412
  and 360; S 13 changed screens at 1280 and 412, light and dark; E errors); `tests/live/react/rt4a.mjs`. See [design.md](design.md), RT4a.
- **rt4b:** RT4b (T every shared Table in the source and on 117 pages as Admin, HR and an employee has Filters and Export or a stated
  reason, every hand-drawn table its two reasons; X Excel (real numbers, dates, the Indian money format, a frozen header), CSV (BOM, CRLF,
  the rows and columns shown), PDF (title, filters, date and who, the rupee sign, "Page x of y", the © footer on every page), one
  export-created audit row with no data, the PDF libraries loaded only when asked, a column the viewer can't see never exported; R a report
  for each of the 67 modules, the Reports page grouped by the sidebar's modules, search and saved filters, every report a full table; P the
  payslip's and the settlement's Download PDF on one A4 page, and print; F the Approvals filters (type, people, text, days), chips, "N of
  M", the export following them, remembered per person, role safety for a manager and an employee, the phone's bottom sheet with nothing
  over its buttons; N Nova stepping aside on a phone (scroll, a focused field, reduced motion) and NovaMark's states (ROUNDB: the orb and the N again); D Do next never
  an empty card; B the check-in banner (ROUNDB: v2; ROUNDC: v3): the aurora and its colours by the office time, the worked time (ROUNDC, in place of the hours ring: counts up,
  amber "Not checked in yet", once a minute, muted when out), the button's breathe, the check-in moment once, hidden tab, reduced motion, no new height,
  4.5:1 in every part of the day and state, transform and opacity only; S 14 changed screens at 1280 and 412, light and dark; E errors); `tests/live/react/rt4b.mjs`. See [design.md](design.md), RT4b.
- **roundb:** Round B, RT4c and CE1 (H the sidebar's head: the OfficeOS mark and name to the Dashboard, the role chip, no company name or
  headcount, the rail's mark only; U one user card: face, name, email cut short and whole on hover or tap, the Sign out icon button, the
  rail's menu and Esc, the phone drawer; T the open-page tabs: Dashboard pinned and never closable or draggable, every page a tab, the row
  sticky under the top bar, reopen with the query and the scroll, the 9th closing the least recently used, closing the shown tab, middle
  click, arrows / Home / End, Tab options with its count, keyboard and Close all, per person, a page the person can't open never a tab,
  the unsaved-changes guard, none at 412 and the row at 900; C Columns: the count, hide and show, one always shown, remembered, Reset, the
  export following, the status chips; O one Export on Directory and Audit log with the module's CSV and its audit row; M My attendance, My
  leave and the place requests on the shared Table, cards at 412; V Nova never resting on Approve or Reject at 412 and 360, nothing
  pressable under it at the end of Approvals; B celebrations: 29 February, joined this year, no wedding date, the switch, the hide flag,
  sharing off, never a year or an age, the card on all five dashboards and none when empty or switched off, the wish sheet, its rules,
  edit and delete, the banner, the wall and the bell, 3 days, the confetti once a day and never under reduced motion, the audit row
  without the note, the profile and form fields, the phone sheet; S 52 changed screens at 1280 / 900 / 412, light and dark; E errors);
  `tests/live/react/roundb.mjs`. See [design.md](design.md), Round B, and [calendar-directory-reports.md](calendar-directory-reports.md#celebrations-ce1).
- **ch2 (Round C, CH2: one chart layer):** A an asset's book value drawn as a line; L hand-built SVG, no Recharts, grid, baseline, rounded
  data ends, a pattern per series, 3:1 marks and 4.5:1 labels for three accents light and dark; F compact Indian money axis (₹2.5 L), full
  grouping in words and tables, one-decimal percent, short dates; T tooltips on hover, focus, arrows and tap, each a row of the chart's
  table, never a row a date range hides; D draw-in once per chart per session when in view, transform / rt2-draw only, paused when the tab
  is hidden, none under reduced motion, no layout jump; E the loading skeleton and "No data for this period" with the next step; C the
  chart card (title, subtitle, period chip, Export of the chart's own figures, one audit row); K the KPI tiles' sparkline and delta chip;
  H the heat grids (My attendance's own days, HR's people on leave per day: the store's counts, no names; keyboard; 412); P phone; S 24
  screens; `tests/live/react/ch2.mjs`. Mutants: a raw money axis fails F1, a tooltip fed every row fails T5. See [charts.md](charts.md#ch2-round-c-2026-12-24-one-chart-layer).
  Block 3: W FlowArea (the band check, the peak tooltip, the table, keys, all zero, sparse, layered, draw-in and halo), O DonutList
  (geometry, centre, list, hover and keys, one part, all zero, nine parts, money, draw-in), Q the scan (every page as five roles: only
  the shared charts, no old class, every chart named and tabled). Mutants: a cardinal spline fails W1; the centre without a slice fails
  O1; the tooltip naming the next department fails O2 and O3.
- **banner3 (Round C, the check-in banner v3):** V the aurora (10, 13 and 16 s loops, 40 to 60 s once out, about 35 percent of the width,
  colour at 0.8 or more, the greeting at 4.5:1 in every part of the day, light and dark, at 1280 and 412); L the rising lights (twelve,
  3 to 7 px, at most 0.6, 5 to 9 s, moving on the first paint, four and slower once out); B the shift bar (block 1, in place of the live clock:
  its geometry in node for 0 min, mid-day, a full day, over midnight and a late or early check-in; on the page the labels, the segment
  drawn in once, the late stripes, the tick, the NOW dot and its ring, once a minute, a night shift, none on a day off, 20 px at most,
  full width on a phone; the worked time's and the labels' contrast in V6); W the worked time ("0h 28m", "worked today", the count-up, once a minute, "Not checked in yet" in amber, muted once
  out, nothing on a day off, under the greeting on a phone, one sentence for screen readers, the check-in moment); M motion (the pixels
  differ between 0 s and 4 s with motion on, identical with reduced motion, paused in a hidden tab, transform and opacity only, no loop
  on a pressed element); G the Motion line in Settings; S 18 screens; `tests/live/react/banner3.mjs`. Mutants: the fields' animation
  removed fails V1; the segment ignoring the check-in time and the NOW dot at the wrong place fail B (block 1).
- **festivals (Round C, block 2, the festival themes):** T the table (every row's dates or a fixed date, the brief's 2026 and 2027 dates,
  Good Friday from Easter, spread only on moon-sighted days, a look, a priority and a palette on each); W when, in node (the lead-up and
  the day, Diwali and Holi from the table, Eid's spread, a year with no date, two at once, the switches, the company's own holidays); B on
  the page (the greeting, the chip, the festival set and the decoration on 21 to 26 Dec 2026 and in 2027; every role on Christmas Day;
  check-in unchanged; the day's greeting whole at 1280, 1440 and 412); R the switch off, one festival off, the Motion setting still wins;
  C contrast on 13 palettes, light and dark; M motion; G the Settings card (an Admin's; the stored shape, the audit rows; HR has none);
  S 20 screens; E no errors; `tests/live/react/festivals.mjs`. Mutants: the theme 4 days early fails T and W; the wrong year fails T and
  W; the switch ignored fails W and R; the company's holidays ignored fails W and B. See [festivals.md](festivals.md). See [design.md](design.md), the check-in banner v3.
- **clip2 (Round C fixes, no text clipped inside a word):** S the sidebar's head for Admin, HR, Finance, Manager, Employee and a made-up longest role label at 900 to 1920,
  light and dark, open and the rail ("OfficeOS" on one line and whole, the role chip whole beside or under it, never over the toggle); G the greeting at 900, 1024,
  1100, 1280 and 412 on a plain day, Christmas and Janmashtami ("Happy Janmashtami, Priya"): whole, the worked time never over it, the banner no taller at 1280 and 412,
  one column at 1024; W the sweep (the 4 dashboards, Approvals, Directory, Audit log, Reports, Settings, Help, My attendance, My leave, Payslips as the five roles at
  900, 1024, 1100, 1280, 1618: no clipped text, broken word, element wider than its card or sideways scroll; the ellipses that are meant are listed as INTENT); X 16 screens;
  E no errors; `tests/live/react/clip2.mjs`. Mutants: the sidebar's head fix removed fails S; the greeting's one-column rule removed fails G; (and the swatch fix removed fails W).
  The rule is in [design.md](design.md#no-text-clipped-inside-a-word-round-c-fixes-2026-12-25).
- **tabs2 (Round C, the open-page tabs):** O the Tab options chevron only while the tabs overflow (3 tabs at 1440: none and its width
  not reserved; 8 at 900: the chevron, the Open tabs list with the page shown marked, Close all, the active tab in view, the fade at
  the clipped edge, no layout shift; a resize measures again; back to 3: gone); M the tab's own menu (right-click, Shift+F10, the
  context-menu key, a long press; arrows, Esc back to the tab; Close tab, Close other tabs, Close all tabs; the Dashboard's Close tab
  disabled; the unsaved-changes guard; nothing new stored); S 6 screens; `tests/live/react/tabs2.mjs`. Mutant: the chevron always
  drawn fails O1, O4 and O5. See [design.md](design.md), the open-page tabs.
- **zorder (Round C fix, the stacking order):** P Appearance, the bell, the account menu and the search list at 900, 1280 and 1618 px with
  2 and 8 tabs: the popup's top inside corners and its band over the tab row hit the popup (never `.otabs`), it is wholly inside the
  window, the tab row beside it still hits the tab row, and the order is the token scale's (P0); H 1366 x 650: each popup ends at least
  16 px above the window's bottom, with its own scroll; S 16 screens (each popup with 8 tabs, 1618 x 900 and 1366 x 650, light and
  dark); E no error; `tests/live/react/zorder.mjs`. Mutant: the old order (the tab row back at `--z-sticky`) fails P. See
  [design.md](design.md), the stacking order.
- **nv2 (Round C NV2, Nova acts and the Help page):** I the `answerProvider` interface (provider.js and [nova.md](nova.md)); A each
  action (check in, leave, a to-do, IT and HR tickets, mark read, open a page; approve and reject as a manager) shows a Confirm card,
  stores nothing until Confirm, Cancel changes nothing, Confirm writes through the store and adds one `nova-action` audit row (the
  action's name only); D own data, charts by asking, policies, who is on leave by role, another person's net pay refused (English and
  Hinglish); C chips by page; H 30 Hindi and Hinglish phrasings; V voice Stop, status, Test microphone, not-secure said; P the Help
  page's Ask Nova, topics, 20 guides, Did this help? (No opens a filled-in Helpdesk ticket, nothing sent); L the accent Confirm card,
  soft chips, the phone's bottom sheet; S screens; E no error; `tests/live/react/nv2.mjs`. Mutants: an action run without Confirm fails
  A; Nova answering another person's net pay fails D. See [nova.md](nova.md).
- **status:** RT2's one status (M each module's stored values as Pending / Approved / Denied / Withdrawn / Expired; U each module's page draws the shared pill; T the filter chips, sorting by status, the three looks; O other places: dashboards, the bell, the request-state shots).
- **tl1 (TL1, the Tally-compatible export):** P the pure module (`assets/js/data/tally-export.js`: paise, Round Off, the financial
  year, escaping, numbers and GUIDs from the record alone); D the store over real records (every kind of voucher balanced in four
  styles, the same bytes twice, Alter and Cancel under the same GUIDs, a range equal to the sum of its parts, an unmapped ledger stops
  the file, no bank number, PAN, phone or email in a file, the history without XML, 173 permissions); X the files read by the
  browser's own XML parser; U the buttons, the Preview, the reconciliation, the downloads; C the Settings card; W who may; S 24
  screens and reduced motion; Z no page error; `tests/live/react/tl1.mjs` (SAMPLES=1 writes [samples](samples)). Six mutants, all
  caught. See [tally.md](tally.md).
- **tl2 (TL2, import from Tally by file):** P the reader (`assets/js/data/tally-import.js`: UTF-8 and UTF-16, wrong, empty, cut short and
  oversize files, 20,001 vouchers, a DOCTYPE or an entity refused, 400 damaged files); R the comparison (number first, then GUID, a paisa
  apart, imported twice); D the store (Apply keeps names only, one history of 200, the audit rows, 173 permissions); U the masters sheet, the
  mapping's list and warning, the departments; C the comparison sheet and its CSV; W who may; S 24 screens and reduced motion; Z no page error;
  `tests/live/react/tl2.mjs` (SAMPLES=1 writes [samples](samples); the data is tl1's fixture). Three mutants, all caught. See
  [tally.md](tally.md).
- **finr (FIN, the hand-test findings; fin.mjs stays the Finance parity harness):** D the data (the leave rules and their defaults, short
  leave once a month with no balance used, the 60-day claim rule and Late claim, Request cancellation for leave and claims, approverName,
  task delete rights and who completed a task, joinee-only onboarding tasks, the worked-out last day, the asset in My assets, decision notices
  read once, a far check-out taken and flagged); G the forms guard (`tests/live/react/forms-guard.mjs`: no private override, every Modal's
  actions in the fixed footer, also rt3 H4); B the five first screens, cards that open, the approvals block, numbers that open their rows; P
  the lists (session-only filters, the sort arrow and a phone's Sort, category tabs, rows that open, the history tab) and the pages of items
  C and D; F every sheet at 1280, 1024 and 412 in a 700 px window, light and dark; N every decision reaches its requester (the declined
  withdrawal's notice, row and pill); W the banner follows a chosen accent with the festival's decorations moving, contrast for every swatch;
  S 48 screens; E no page error; `tests/live/react/finr.mjs`. Eleven mutants, all caught (notes/fin-wip/scripts/mutants.py).
- **qafix (QA-FIX, the 29 Dec UAT findings #35-#49):** D the data (one leave balance read everywhere; open requests = My requests'
  Pending tab; messages with "20 Jan 2027", never an ISO day; the expense policy's numbers from the rules' settings; the audit trail of
  every leave, claim, correction and shift step through one helper; the resignation's two stages, also with nobody on the route; the local
  day of a moment; escalation names the original approver during a delegation; an issue from the register closes the open asset request;
  "who has left" only when true); B the pages (the earned balance alike on the dashboard, My leave and Apply leave; Open requests = Needs
  you; Apply leave's own field errors; the Updates panel's cancellation; the policy card; 375 px pages of every role and the Settings page
  at 320 to 390 px; HR's inbox and "Waiting for HR"; the praise's local day on the Recognition wall; the audit log's new entries; the
  take-back dialog's words); B0 no page error; `tests/live/react/qafix.mjs`.
- **qafix2 (QA-FIX2, clickable stat tiles, #50-#54, #58):** D the data (#50 days as dayText; the Waiting for approval line); X in node (the
  grades seed and the notice code that reads it, no pay changed; the list cards' last change and uses; phones with no apostrophe in CSV and
  .xlsx; Hide sensitive details by role and its audit event; each validation rule good and bad; the import's checks; Data quality's stored
  failures; the seeded bank sets); B the dashboards' tiles (targets, role gating, keyboard, hover, dark, reduced motion, 375 px); M Master
  data's cards, Data quality and Seed pack, the export dialog, the employee form's errors; I the idle sign-out on a fake clock (warning,
  sign-out, activity, Stay signed in, two tabs, a sleeping tab, the setting, unsaved forms, an old page); `tests/live/react/qafix2.mjs`.
- **rd1 (RD1, the redesign foundation, sidebar, workspace tabs, Admin home):** U the pure rules in node (`app/src/data/rhythm.js`:
  arrivals, not in yet, chips, trends with gaps, week bars, filters, payroll steps; `app/src/shell/tabList.js`: tab keys, max 8, dirty
  tabs kept, close and the neighbour, restore); R the data layer on the seed (attendance reminders: who may nudge, overdue only, once per
  30 minutes, one audit row; the payroll state; joined this month); B the pages (every widget on real data, every link openable, the
  chips against Team attendance, F1-F8 on the page, Nudge and the person's bell, inline Approve against the Approvals page, Today / Week
  kept per session, Live on focus, the tabs, the sidebar 252 / 76 per person and RT3's gating for five roles, the phone's bar and sheet,
  contrast for six accents light and dark, reduced motion); screenshots to `test-artifacts/rd1/`; `tests/live/react/rd1.mjs`.
- **RD1 files.** `components/Kit.jsx` (the shared pieces), `ui/AdminHome.jsx` (the Admin home), `data/rhythm.js` (pure) and
  `data/rhythmData.js` (its reads), `shell/BottomBar.jsx` (the phone's bar), `shell/tabList.js` (the tabs' rules), `shell/dirtyState.js`
  (unsaved changes, shared by the guards and the tabs), `design/rd1.css` (tokens and the look, imported last); in assets/js the additive
  `data/attendance-reminders.js`. See [design.md](design.md) RD1 and [redesign-inventory.md](redesign-inventory.md).
- **rd2 (RD2, the redesign on every other page):** V the coverage file against the router; A the role homes from real data; H every
  link on a home opens for that role, a tile a link only where it may; S the sidebar's groups, renames and folds; C light mode's accent
  touch for six accents (4.5:1) and dark as RD1; T the table pattern on 5 pages; F the validation messages unchanged; D a destructive
  confirm and the idle warning; M "Dec 2026" months; W the sweep's summary; P the phone home order at 390 x 844 per role (addendum 4);
  K the dropdowns (addendum 3: no native select outside ui/Select.jsx, open / close, keys, search, tick, form value, flip up, sheet,
  in a dialog and a table, light / dark / two accents); `tests/live/react/rd2.mjs` (with `rd2-more.mjs`, `rd2-forms.json`).
- **rd2fix (RD2-fix):** A the sidebar's accordion (shut by default per role, the page's group open, toggle, one at a time, kept after a
  reload, the keyboard, the rail and the phone's More sheet unaffected); C the arrivals chart's ticks and end labels (no overlap at 1440,
  1024 and 390, the table's labels, contrast light / dark x six accents, hidden while the phone chart is shut); L the dropdown's look and
  the light tint; M the 17 master list pages (table, back link, breadcrumb, ?list= redirect, unknown list, roles, tabs, 390, light / dark);
  `tests/live/react/rd2fix.mjs`. MasterListPage in `pages/MasterData.jsx`, routes from `masterListPage` in `routes.js`.
- **rd2d (RD2-D, the punch rules):** A one toggle button and today's sessions; B the location on every punch (denied, off, outside:
  refused in words with the regularisation link, nothing stored); C before the window and after the shift's end, the Admin too; D a
  session open at the end; E the phone; `tests/live/react/rd2d.mjs`. The data layer's cases: `tests/live/rd2d.mjs` (3 time zones).
- **polish1 (POLISH-1):** N Nova is never hidden (NAV-FIX 1; was: covers no control at 390 and 859): every
  role's home and pages with a Save bar at 1025, 1366, 1440 and 390, whole inside the window, above the bars, a click opens it; R the rail, its flyouts (every page, no Show all; open at once, a safe
  path to the panel, the list scrolling under its title: ADMIN-HOME-FIX 5b; icon to icon swaps and stays, and a pointer at rest on an icon gets
  its panel: CI-FIX R16, R17), keys and reachability per role; I one icon per
  item; D sign-in states (attempts left, the lock's countdown, caps lock, resend timer); A the Demo tools reset (typed RESET); E the
  error boundary (sessionStorage officeos:test-crash); F the phone filters; T the date picker; B the workspace tabs; H Settings' sections
  and dropdown; K the Admin home (ADMIN-HOME-FIX: Today's rhythm first and inside the first screen at 1440 x 900, Your day the right-hand
  card, Your day first at 390; no "N behind expected" banner); `tests/live/react/polish1.mjs`. In the CI set. POLISH-2 added, in the same
  file: C contrast in both themes; S the workspace's tabs; E also the error log; U old addresses still open; L small text; J the home layout
  (every role at 390, 1024, 1440 and 1920: the order of priorities, no card over another, no gap over 48 px, columns level, no jump while it
  loads); P one check for each item of part H (demo data, one empty state, loading shapes, compact rows, notes, receipts, numbers, the page
  header, red and amber, the skip link, the focus ring, the tour).
- **POLISH-2 files.** `ui/HomeLayout.jsx` + `design/homelayout.css`: the one layout of every role home; a home gives a list of cards with a
  priority, a size and maybe a pin, and `place()` (pure) puts them in a main area and a right rail. `ui/number.js`: the one way to write a
  number (`grouped` 9,62,717; `rupees`, `rupeesWhole`, `rupeesShort` ₹9.6 L and ₹3.4 Cr); never `toLocaleString` or a new `Intl.NumberFormat`
  in a page. `components/Skeleton.jsx` + `design/skeleton.css`: the loading shapes, also `#boot` in `index.html`. `components/Clamp.jsx`: a
  note in two lines, all of it in its title. `ui/rowDensity.js` + `design/tables2.css`: Compact rows, the header that stays in view.
  `design/pagehead.css`: the page header, the quiet Overdue chip, amber and red. `ui/tour.js` + `ui/Tour.jsx`: the first-visit tour (it does
  not open by itself in an automated browser). `components/EmptyState.jsx` (`EmptyState`, `EmptyLine`): the only two ways to say "nothing here".
  `pages/ErrorLog.jsx` + `assets/js/data/error-log.js`: what went wrong in this browser, for the Admin. `tools/typecheck.py` refuses a name that does not
  exist in `app/src`.
- **a11y (POLISH-1):** the axe-core scan (tests/package.json) of 6 pages in light and dark at 1440 and sign-in at 390; fails on any
  serious or critical finding and writes a11y.json; `tests/live/react/a11y.mjs`, [accessibility.md](accessibility.md). In the CI set.
- **RD2 files.** `ui/RoleHome.jsx` (the role homes), `data/homeData.js` (their reads), `design/rd2.css` (the look, after rd1.css); the
  sidebar's groups in `shell/appNav.js` and `shell/Sidebar.jsx`; the one dropdown, FieldSelect in `ui/Select.jsx` (Kit's Select). RD2-D: `assets/js/data/punch-window.js` (new), `data/check-in.js`,
  `data/saved-places.js`, `ui/CheckInPanel.jsx`. See [design.md](design.md) RD2 and [check-in.md](check-in.md).
- **QA-FIX decisions.** "Open" on the employee dashboard means exactly My requests' Pending tab (leave, corrections, claims, asset and IT
  requests still waiting for a decision), read from one list (`app/src/data/myRequests.js`) by the Open requests card, Needs you and the
  sidebar count. A date shown from a stored moment is its local calendar day (`data/day-text.js` `localDayOf`); a stored YYYY-MM-DD day
  is shown as it is. Only Apply leave and Change password relied on the browser's own required-field tooltip; both now name each missing
  field under it.
- **node_modules:** `tools/modules_guard.py` (see [../CLAUDE.md](../CLAUDE.md)); `tests/live/modguard.mjs`.
