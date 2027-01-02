# Architecture

## Layers

```text
assets/js/config   roles.js, permissions.js, routes.js, nav.js      what exists and who may do what
assets/js/core     auth.js, rbac.js, guard.js, storage.js, paths.js the session, can(), page guards, localStorage
assets/js/data     *-store.js (records) + rule files (payroll.js, expenses.js, inventory.js, holidays.js, chart-data.js ...)
assets/js/ui       DOM helpers for the static pages (tables, charts, dialogs, phone cards, exports)
assets/js/pages    one script per static page
pages/*.html       the static pages                              app/src   the React app, on the same URLs
```

Nothing in `config/`, `core/`, `data/` or `ui/` touches `window`, `document` or localStorage when it is imported; every DOM or storage access is inside a function. That is why the React app can import them as they are.

## The data layer (`assets/js/data`)

- **Stores keep records in localStorage** under `officeos:<key>`, through `data/collection.js`: `{ version, nextNum, records }`. A missing or older box is seeded again.
- **Reads return deep copies**, so a caller can't change a record by accident.
- **Writes validate, save and return a result**: `{ ok, record }` or `{ ok: false, error, field }`. A page shows `error` under `field`.
- **Derived figures are never stored.** Leave balances, attendance status, a stock level and a month's pay are worked out from the records on each read, so they can't drift. Approved payroll runs are the exception: they fix their figures.
- **Rules are plain functions with no storage and no clock:** `payroll.js` (earnings, PF, professional tax, TDS), `expenses.js` (categories, approval stages), `inventory.js`, `holidays.js` (date maths in UTC on whole days), `asset-rules.js` and `depreciation.js` (AS1: the asset lifecycle, stock and depreciation in exact paise; see [docs/assets.md](docs/assets.md)).
- **No store has a change event.** The React app adds one (below).
- **Every stored key** (localStorage and sessionStorage), what writes it and its first shape, and the audit trail's kinds are listed in
  [docs/data-shapes.md](docs/data-shapes.md), made by `tools/data-shapes.py`; `tools/check-docs.py` flags a key it doesn't list.
- **Existing records and settings are never rewritten.** A field a newer round adds is missing from an older record, and missing means
  "none".

Area notes: [docs/attendance.md](docs/attendance.md), [docs/shifts.md](docs/shifts.md), [docs/leave.md](docs/leave.md), [docs/payroll.md](docs/payroll.md), [docs/expenses.md](docs/expenses.md), [docs/assets.md](docs/assets.md), [docs/charts.md](docs/charts.md).

## How the React app uses it

`app/src/data/` wraps the stores; it doesn't replace them.
- `bus.js`: a version counter. A successful write bumps it, and a `storage` event from another tab does too.
- `hooks.js`:
  - `useData(read, deps)` re-reads through the store's own function whenever the version changes;
  - `useAction(write)` calls the store's write unchanged and bumps the bus when it worked;
  - `useSession()` and `useCan(permission)` read `core/auth.js` and `core/rbac.js`.

Pages import the stores directly (`../../../assets/js/data/...`). Vite bundles them, with `fs.allow: [".."]`. See [docs/react-app.md](docs/react-app.md).

## RBAC

- **Five roles** (`config/roles.js`): Admin, HR Manager, Finance Manager, Employee and IT (IT1; nobody holds it in the seed).
- **173 permissions** in 67 modules (`config/permissions.js`), each a `module:action` string. Admin holds 168 (all but the three `files` ones, `export:expenses` and `helpdesk:grievances`: FS1, I2, HD1), HR 102, Finance 76, Employee 43 and IT 58 (PL1 added `policies:read` for everyone and `policies:manage` for HR and the Admin, see [docs/policies.md](docs/policies.md); Round C added none; FT1 added `integrations:manage`, see [docs/connected-apps.md](docs/connected-apps.md); PY1 `payroll:settings`; RC1 `recruitment:manage`; EN1 added `engagement`, see [docs/engagement.md](docs/engagement.md); PM1 added `performance`, see [docs/performance-1.md](docs/performance-1.md) and, for PM2, which added none, [docs/performance-2.md](docs/performance-2.md); HD1 added `helpdesk` and `learning`, see [docs/helpdesk-learning.md](docs/helpdesk-learning.md); OX1 added `onboarding`, `exit` and `documents`, see [docs/onboarding-exit-documents.md](docs/onboarding-exit-documents.md); CH1 added `employment`, `letters` and `reminders`, see [docs/core-hr.md](docs/core-hr.md); TE1 added `travel`, `advances`, `pettycash` and `budgets`, see [docs/travel-expenses.md](docs/travel-expenses.md); MG1 added `approvals:delegate` and `approvals:settings`, see [docs/approvals.md](docs/approvals.md); CI2 added the `places` module, see [docs/check-in.md](docs/check-in.md); AT1 added `attendance:bulk-mark`; TD1 added the `tasks` module, see [docs/todo.md](docs/todo.md); I1 added the `import` and `export` modules, see [docs/import-export.md](docs/import-export.md); IT1 added the `it` module and the IT role, see [docs/it-desk.md](docs/it-desk.md); AS1 added nine for the assets and inventory data layer, with the modules `stock` and `depreciation`; FS1 added the `files` module, CV1 added the four `visits` ones, F1 added `attendance:any-office`, E1 `accounts:reset` and `accounts:unlock`, SH1 the shift and overtime ones).
- **`can(permission)`** (`core/rbac.js`) checks the signed-in person's permissions on record: their role's, plus any per-person overrides. It is the only check pages use.
- **Each page needs one permission** (`config/routes.js`, 48 signed-in pages). `core/guard.js` sends a person without it to 403. The React app's `RequireRoute` does the same.
- **Being a manager is a relationship, not a role.** Someone is a manager when a request from a direct report would reach them (`data/reporting.js`, `managerFor()` in `leave-store.js`). Managers see their direct reports' attendance and leave, and decide the manager stage of their requests. Direct reports only.

More: [docs/rbac.md](docs/rbac.md).

## Routes

Every page keeps its URL, `/pages/<area>/<page>.html`, in both sites. `config/routes.js` names each page and the permission it needs. `config/nav.js` builds the sidebar and search from the same keys. Seven pages need no sign-in: login, forgot and reset password, two-factor, and the 403, 404 and 500 pages.

## Charts

Each chart's numbers come from one function in `data/chart-data.js` that returns `{ title, unit, labels, series: [{ name, values }], marks?, period?, empty, emptyReason }`. Values are plain numbers; drawing them (bars, words, money) is the page's job. A chart with nothing in range has `empty: true` and shows "No data in this range." See [docs/charts.md](docs/charts.md).

Since CH2 (Round C) the React app draws every chart with its own shared components in `app/src/components/charts/` (no chart
library in the drawing path), each with its table and accessible name.

## The shell (POLISH-1)

- **Sidebar:** the slim rail is the default on a computer (`shell/navWide.js`, `index.html`'s head script); the expanded list only when
  the person chose it. `shell/RailNav.jsx` draws the rail's sections, flyouts and keyboard; `shell/appNav.js` keeps one icon per item
  (`ITEM_ICONS`). Masters (the hub) is the first page of Setup, in the
  rail's Reports and setup panel too (NAV-FIX 1); the 17 list pages are reached from it and from Find a page.
- **Errors:** `components/ErrorBoundary.jsx` wraps the page outlet in `ShellHost.jsx`: a page that throws shows a message and a Reload
  button while the sidebar and top bar keep working.
- **Demo switch:** one build-time switch, `app/vite.config.js`'s demoSwitch (`OFFICEOS_DEMO=off` or `OFFICEOS_DEMO_OFF=1`), sets
  `config/demo.js` off: no role cards, no shared password, no Settings > Demo tools.
- **Shared controls:** `ui/DateInput.jsx` (a calendar beside the real date input, which stays the value's owner); `FilterBar` folds its
  filters behind one button on a phone; `html[data-dense]` gives eight dense pages a sticky table header.
- **Types:** `assets/js/data/types.js` holds JSDoc typedefs for the main records; the stores reference them in comments only.

## Nova

Nova, the assistant (`app/src/nova/`), has no network and no language model: `data/nova.js` answers by rules over the signed-in
person's own records, through the same functions and permission checks the pages use. It reaches the app through one documented
interface, `answerProvider` in `app/src/nova/provider.js`, which a real assistant can replace later. Since NV2 (Round C) it can act
(`data/nova-actions.js`), each action only after the person presses Confirm and through the store's own write, with a `nova-action`
audit row; and it reads Hindi and Hinglish (`data/nova-hindi.js`). See [docs/nova.md](docs/nova.md).

## Deploy

- **The live static site** is a Render static site (`teamops-eh3c.onrender.com`) that publishes the repo root. Render's build filter ignores `app/**`, so a push that changes only `app/` doesn't redeploy it.
- **The React app** builds with `npm ci && npm run build` in `app/` into `app/dist`. At cutover (round 28) the same service switches to publish it.
- **Cloudflare** in front may serve a cached HTML page for up to 5 minutes after a deploy.

See [docs/deploy.md](docs/deploy.md).

## The rule for data rounds

The React rounds change only `app/`; `assets/` and `pages/` stay byte for byte as they were, and each round proves it by hash. A round that must change the data layer (a "data round": 5, 14, 17–20) changes `assets/js` **additively only**: new fields, functions and stores, with every existing record and behaviour kept, because the live static site still runs on it. Those rounds run the full suite set before and after.
