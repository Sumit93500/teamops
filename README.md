# TeamOps (OfficeOS)

[![CI](https://github.com/Sumit93500/teamops/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Sumit93500/teamops/actions/workflows/ci.yml)

**[Live demo](https://teamops-eh3c.onrender.com/)**: press a role card on the sign-in page (the first load can take a moment). It serves the static
site from this repo; the React app in `app/` draws the same pages at the same addresses and runs locally ([Run it](#run-it)) until the
[cutover](docs/cutover-checklist.md).

| Roles | Permissions | Modules | Test suites | Checks in their last runs |
|---|---|---|---|---|
| 5: Admin, HR Manager, Finance Manager, Employee, IT (and Manager, for anyone with a team) | 173 | 67 | 301 | 37,900 |

(Roles and permissions: [docs/rbac.md](docs/rbac.md). Suites and checks: [tests/TEST-CATALOG.md](tests/TEST-CATALOG.md), written by `tools/gen-docs.py`.)

TeamOps is an internal operations app for a small company: people records, attendance, leave, payroll, expenses, assets and the IT desk,
approvals, reports and access control, in one place, with each role seeing only what it needs. Inside the app it calls itself OfficeOS.
It exists to show how these everyday HR and operations jobs can feel calm and quick to use. Today it is a **front-end demo**: every record
lives in your browser, seeded with a fictional company (Northwind Technologies), and there is no backend yet.

| Admin home, light | Admin home, dark |
|---|---|
| ![The Admin home in the light theme](docs/img/admin-desktop-light.png) | ![The Admin home in the dark theme](docs/img/admin-desktop-dark.png) |

| Phone home, light | Phone home, dark |
|---|---|
| <img src="docs/img/phone-home-light.png" alt="The home page on a phone, light theme" width="300"> | <img src="docs/img/phone-home-dark.png" alt="The home page on a phone, dark theme" width="300"> |

(The images are the design references the React app is built to.)

## A 2-minute demo

1. **Sign in as Admin.** Open the sign-in page (`/pages/auth/login.html`) and press the **Admin** card under Demo accounts (Aarav Mehta).
   You land on the **Admin home** (`/pages/dashboard/admin.html`): your day, Today's rhythm (who is in, late, on leave), Not in yet with
   Nudge, Needs you with inline Approve, and this month's payroll.
2. **Decide a request.** Open **Approvals** (`/pages/requests/approvals-inbox.html`), press **Review** on a leave request and approve it.
   The requester's balance and their bell update at once.
3. **Add a person.** Open **Users** (`/pages/users/users-list.html`), press **Add employee** (`/pages/users/user-form.html`), fill in a
   name, email and department, and save. The new person appears in the list and can be picked in every other page.
4. **Run payroll.** Open **Payroll run** (`/pages/payroll/payroll-run.html`): the month's gross, deductions and net per person, worked
   out from salaries, attendance and leave.
5. **Be an employee.** Sign out from the account menu, then press the **Employee** card (Arjun Kapoor). On his home, check in, then open
   **Apply for leave** (`/pages/leave/apply-leave.html`), pick the dates with the date picker and send the request.
6. **Make it yours.** Open **Appearance** (`/pages/account/appearance.html`) and pick one of six accent colours, or your own, and light,
   dark or match device. As Admin, **Settings** (`/pages/system/settings.html`) holds the company profile and, while demo mode is on,
   **Demo tools** (reset the demo data, after typing RESET).

## Roles and what each sees

| Role | Lands on | Sees and does |
|---|---|---|
| **Admin** (Aarav Mehta) | Admin home | Everything: people, roles and permissions, settings, audit log, every approval, payroll, reports |
| **HR Manager** (Priya Nair) | HR home | People records, onboarding and exits, attendance and leave for everyone, leave policy, documents, the help desk |
| **Finance Manager** (Kabir Shah) | Finance home | Payroll runs and payslips, expenses and petty cash, tax, the Tally-compatible export and import |
| **Employee** (Arjun Kapoor) | Employee home | Their own attendance, leave, payslips, expenses, assets, requests and profile |
| **IT** (Kunal Bhatia, added when picked) | IT home | IT requests, access, assets, licences, offboarding tasks |

"Manager" is not a role: anyone with people reporting to them (Sneha Rao, the **Manager** card) also decides their team's requests and
sees their team's attendance. In the code there are five roles and 173 permissions in 67 modules: [docs/rbac.md](docs/rbac.md).

## How it is built

```mermaid
flowchart LR
  subgraph Browser
    subgraph Pages["Same URLs: /pages/&lt;area&gt;/&lt;page&gt;.html"]
      S["Static site<br/>pages/ + assets/js/pages<br/>(live today)"]
      R["React app<br/>app/src (Vite + React)<br/>shell, pages, components"]
    end
    subgraph JS["assets/js (shared by both)"]
      C["config/<br/>roles, permissions,<br/>routes, nav, demo"]
      K["core/<br/>auth, rbac, guard,<br/>storage, idle"]
      D["data/<br/>stores and rules<br/>(attendance, leave, payroll ...)"]
      U["ui/<br/>formatting, csv,<br/>icons"]
    end
    LS[("localStorage<br/>officeos:* keys<br/>(per browser)")]
  end
  S --> C & K & D & U
  R --> C & K & D & U
  D --> K
  K --> LS
  D --> LS
```

- **Two front ends, one data layer.** The static site (`index.html`, `pages/`, `assets/`) is what the live site serves today. The React app
  (`app/`) draws the same pages on the same URLs and imports the static site's `assets/js` unchanged, so both read and write the same
  stores under the same keys. See [ARCHITECTURE.md](ARCHITECTURE.md).
- **config** says who may do what (roles, permissions, routes, the navigation, the demo switch); **core** signs in, checks permissions
  (`can()`), guards pages and reads and writes storage; **data** holds every store and rule (attendance, shifts, leave, payroll, expenses,
  assets, the IT desk, ...); **ui** formats and exports.
- The record shapes are in `assets/js/data/types.js` (JSDoc) and every stored key in [docs/data-shapes.md](docs/data-shapes.md).

## What is demo and what is real

| Part | Today | What "real" needs |
|---|---|---|
| Where data lives | In this browser's localStorage, per browser and per device. Clearing site data, or another browser, starts again from the seed. | A backend and a database |
| Sign-in | Demo sign-in: the role cards, or any demo work email with the demo password shown on the page. Passwords you set are salted and hashed (PBKDF2) but stored in the browser. | Real accounts and sessions on a server |
| Permissions | Checked in the browser (`can()`, the page guard). They shape what you see; anyone with dev tools could change their own copy. | The same checks on the server, for every read and write |
| Email, SMS, messaging | Shown in an in-app Mail outbox and the bell; nothing leaves the browser | A mail and messaging provider |
| Payments, bank files, Tally | Files you download (bank file, Tally-compatible export, payslip PDFs); nothing is sent | The provider's API, after a review |
| Payroll and tax rules | Worked out in the browser from the configured rules, for a demo | A payroll and legal review before real pay |
| The company and its people | Fictional (Northwind Technologies) | Your own data, imported |

## Demo mode: one build-time switch

Demo mode is **on** by default and is one setting, `assets/js/config/demo.js` (`DEMO.mode`). While it is on the sign-in page shows the demo
accounts and the demo password, and Settings shows Demo tools. A build with `OFFICEOS_DEMO=off` (or `OFFICEOS_DEMO_OFF=1`) turns it off at
build time: no demo cards, no password text, no Demo tools are drawn, and the demo password is not in the built files
(`app/vite.config.js`, the `demoSwitch` plugin):

```bash
cd app
OFFICEOS_DEMO=off npx vite build     # PowerShell: $env:OFFICEOS_DEMO = "off"; npx vite build
```

Do not turn it off until real sign-in and sign-up work: the cutover checklist says so
([docs/cutover-checklist.md](docs/cutover-checklist.md), section 1).

## Known limitations

- No backend: data is per browser; two people never see each other's changes unless they use the same browser.
- Permissions are enforced in the browser only (see the table above).
- No real email, SMS or payment; files are downloaded instead.
- The static pages and the React app live side by side until the cutover ([docs/cutover-checklist.md](docs/cutover-checklist.md)).
- Payroll cut-off days are fixed (7 days back; a month opens on the 8th); making them a company setting is in the backlog.
- Open test issues and their reasons: [docs/known-issues.md](docs/known-issues.md). Accessibility scan results:
  [docs/accessibility.md](docs/accessibility.md).

## Run it

**Static site:** serve the repo root over HTTP (ES modules don't load from `file://`):

```bash
python -m http.server 8000
# then open http://localhost:8000/
```

**React app** (Node 22.12 or newer):

```bash
cd app
npm ci
npm run dev        # http://localhost:5173/
npm run build      # app/dist
```

## Test it

```bash
tests/run.cmd          # Windows
sh tests/run.sh        # macOS / Linux
```

Both call `python tools/run-tests.py`: the live suites in three time zones, with `passed / failed (total)` per area. Add `--react` to also
build `app/` and run the React harnesses (Playwright's bundled Chromium). Every push and pull request to `main` runs a fast set on GitHub
Actions (`.github/workflows/ci.yml`): the build and the checks listed in [docs/testing.md](docs/testing.md), which also says how long each
takes. Every suite is in [tests/TEST-CATALOG.md](tests/TEST-CATALOG.md) and each round's totals in [tests/RESULTS.csv](tests/RESULTS.csv).

## Folders

```text
index.html          the static site's entry (sends you to sign-in or your dashboard)
pages/              the static pages, by area (attendance, leave, payroll, finance, requests, inventory, users, access, ...)
assets/js/          config/ (roles, permissions, routes, nav, demo), core/ (auth, rbac, guard, storage),
                    data/ (the stores and rules, types.js), ui/ (DOM helpers), pages/ (one script per static page), app.js
assets/css/         tokens, base, layout, components, page styles
app/                the React app (src/pages, src/components, src/shell, src/ui, src/data, src/design)
docs/               one short note per area, the cutover checklist, testing, accessibility, known issues, the code graph
tests/              live/ (suites and React harnesses), archive/ (frozen baselines), cases/, the catalog, results
tools/              run-tests.py, ci-tests.py, gen-docs.py, check-docs.py, graph.py, data-shapes.py, ...
```

All of the docs are in [docs/](docs/); every decision so far is in [DECISIONS.md](DECISIONS.md), and notes for agent sessions in
[CLAUDE.md](CLAUDE.md).

## Author
- Sumit Yadav
- GitHub: @Sumit93500
- LinkedIn: https://linkedin.com/in/sumit-yadav-423016317
