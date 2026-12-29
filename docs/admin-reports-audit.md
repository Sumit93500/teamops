# Report catalog and audit log (AD1)

Built 2026-12-15, "Admin restore 1". Two pages in the sidebar's System group, saved report views, and an audit row for every report export.
No new permission: 168 in 65 modules (Admin 163, HR 98, Finance 75, Employee 42, IT 57). The old static site is unchanged.

## Who may open what

| page or action | needs | held by |
|---|---|---|
| Report catalog (`system/report-catalog.html`) and every change on it | `settings:edit` | Admin |
| Saving a view of a report | being able to run that report | whoever the report allows |
| Audit log (`system/audit-log.html`) | `audit:view` | Admin, HR (grantable by override) |
| The whole log (Admin, permission and unknown rows too) | `audit:view` and `settings:edit` | Admin |
| Audit log CSV | `audit:view`, `users:view` and `reports:export` | Admin, HR |

## Report catalog

Lists every definition in `data/reports.js`, so a report added later appears by itself: title and what it shows, the permission that owns
it, its group, who can run it today (role names and the number of people, with managers who run it over their team counted apart) and when
its catalog settings last changed, read from the audit rows.

- **Shown** (on by default). Off: the report leaves the Reports page and search for everyone, `runReport` answers "This report is turned
  off.", and it cannot be exported, have filters saved or have views saved. Its saved views and filters are kept.
- **Recommended**: a star on the Reports page.
- **Group names**: the heading shown, at most 40 characters and unique. Empty restores the built-in name. The definition's group is unchanged.

The catalog cannot change a report's permission or scope; both stay in code, and the page says so.

## Report views

On a report, "Columns and views" opens a dialog: pick a subset of the report's own columns, order them, give the set a name and, if wanted,
share it with a role. A view holds settings only (column keys and filter values), never a row. The table and the CSV follow it.

- A view can use only the report's own columns, once each. A column the report does not offer is never written to the CSV.
- A view is run for the person looking, so their own permission and scope apply: a manager using HR's view still sees only their team.
- Seen by its owner and, when shared, by people with that role, in both cases only while they can run the report.
- Only the owner changes or deletes it, an Admin included.

## Export log

Every report CSV writes one audit row: the viewer, the report id and the row count. Never the data.

## Audit log

Reads the one audit store (`data/audit-trail.js`). Nothing on the page or in its module edits or deletes a row.

- Columns: when, who, whom it concerns, the action's plain name (a kind the code does not know shows its raw name) with its area, and the
  stored detail exactly. A button opens a row in a panel with the kind and the row id.
- Filters: date range (the last 7 days by default, by local day), who, whom it concerns, kind (grouped by area, or a whole area) and words
  in the action or detail. Newest first, 10 to a page.
- Areas: People, Sign-in, Attendance, Leave, Money, Documents, Performance, Engagement, Helpdesk and learning, Assets and IT, Tasks and
  news, Admin, Other.
- **What a person without `settings:edit` sees:** only rows about a person, of a known kind, outside the Admin area. The page says the view
  is limited. Changes to roles and permissions are not audited at all today, so no filter for them exists.
- Opening the page writes `audit-viewed` with the filters used, never a result. Words searched for are recorded only as "a text search".
  The row is written once when the page opens, not on each filter change.
- The CSV holds the filtered rows the viewer may see and writes `audit-exported` with the row count and filters.
- **Log check:** the number of rows, the first and last time, and days between them with no rows. Information only: a quiet day is normal,
  and this is not a check against tampering.

## Stored keys

| key (under `officeos:`) | shape |
|---|---|
| `report-catalog-settings` | `{ version: 1, disabled: [reportId], groupNames: { group: label }, recommended: [reportId], setBy, setAt }` |
| `report-views` | `{ version: 1, next, list: [{ id "RV-n", reportId, name, columns: [key], filters: { key: text }, shareWith: role or null, ownerId, savedAt }] }` |

Neither is written until someone uses it. No existing record is rewritten.

## New audit kinds

QA-FIX (2026-12-29): requests log every step through one helper, `data/request-audit.js` `auditRequest(res, { kind, actorId, step })`,
called from the stores' own action handlers once the change is saved (it never fails the action): `leave-sent`, `leave-approved` (the
step: "Manager step approved; now with HR", or "; final"), `leave-rejected`, `leave-withdrawn`; `claim-sent`, `claim-approved`,
`claim-rejected`, `claim-paid`, `claim-cancelled`; `correction-requested`, `correction-approved`, `correction-rejected`,
`correction-cancelled`; `shift-assigned`, `shift-assignment-ended`, `shift-assignment-cancelled`. The log's areas: `leave-` under Leave,
`claim-` under Money, `correction-` under Attendance. Asset issue and take-back, delegation set and ended, and the resignation's steps
were logged already.


| kind | detail |
|---|---|
| `report-disabled`, `report-enabled`, `report-recommended`, `report-unrecommended` | `report <id>` |
| `report-group-renamed` | `group <group>` |
| `report-view-saved`, `report-view-deleted` | `view <RV-n> of report <id>` |
| `report-view-shared` | `view <RV-n> of report <id> shared with <role>` |
| `report-exported` | `report <id>: <n> rows` |
| `audit-viewed` | the filters |
| `audit-exported` | `<n> rows; <filters>` |

## For the backend

The browser build enforces these rules in its data functions only; anyone holding the browser's storage can read or change it. The server
must enforce the report's permission and scope on every run and export, ownership of views, and an append-only audit log.

## Checks

`tests/live/ad1.mjs` (data rules, three time zones) and `tests/live/react/ad1.mjs` (screens, keyboard, 412 px, light and dark).
