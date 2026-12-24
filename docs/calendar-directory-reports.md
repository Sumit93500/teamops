# Calendar, directory, org chart, search and reports (CD1)

Built in CD1 (2026-12-11). Additive: no stored record is rewritten, no existing page is changed except the sidebar's lists, the header search
and the audit trail's kinds, and the old static site is untouched. **No new permission** (160 in 58 modules): each page and report uses one
that already exists.

**Files:** `assets/js/data/calendar.js`, `directory.js`, `org-chart.js`, `search-data.js`, `reports.js`; `audit-trail.js` (the kind
`calendar-setting-changed`). Screens: `app/src/pages/Calendar.jsx`, `Directory.jsx`, `OrgChart.jsx`, `Reports.jsx`, `app/src/design/cd1.css`,
`app/src/shell/cd1Access.js`, `searchResults.js`, `Search.jsx`, `appNav.js` (the sidebar). Tests: `tests/live/cd1.mjs` (3 time zones),
the React harness `tests/live/react/cd1.mjs`; 12 mutants, all caught.

## Who may open what

| page | URL | who |
|---|---|---|
| Calendar | `calendar/calendar.html` | everyone who sees a dashboard (`dashboard:view`) |
| Directory | `users/directory.html` | the same |
| Org chart | `users/org-chart.html` | the same |
| Reports | `reports/reports.html` | whoever may run at least one report (see below); an employee sees no link |

The old placeholder `system/reports.html` is left as it was.

## Calendar

Layers: Leave, Holidays, Birthdays and anniversaries, Trips, Client visits and Week off (by the person's region), company events (EN1) and Interviews (RC1: only for whoever is on the panel, and recruiters). Month and week views, at
most 62 days a read.

- **Scope** (what the person may read about whom): *self* sees their own items in full; *types* (a holder of `users:view`, or the person's
  manager) sees the type, e.g. "Casual leave"; *away* (a teammate: same department, same manager, or the viewer's own manager) sees only
  "Away", "On a trip" or "Out of office"; anyone else is not shown. Work from home is not shown to colleagues.
- **Not yet approved:** a pending or rejected request is shown only to its owner and to its approvers (the manager and holders of
  `approvals:settings`).
- **Birthdays and anniversaries** appear only while the company switch is on (default off). HR and the Admin (`holidays:manage`) change it;
  the change is audited as `calendar-setting-changed`.
- Keyboard: arrows move between days, Enter opens the day panel, Esc closes it. Reduced motion is honoured. On a phone the month is a list by
  day.

## Celebrations (CE1)

`assets/js/data/celebrations.js`, shown by `app/src/ui/celebrations.jsx` on every role's dashboard (Round B, 2026-12-24).

- **Occasions:** the birthday (`dob`), the work anniversary (`dateOfJoining`, from the first full year: "N years at work") and the wedding
  anniversary (`marriageDate`, optional, shown only when entered AND `shareMarriage` is true; default false). 29 February falls on
  28 February in a year that isn't a leap year. A birth year, a wedding year or an age is never shown.
- **The switch:** the company switch above (`calendarSettings().showBirthdays`) governs everything: off, nothing anywhere (card, banner,
  wall, bell). A person may hide their own (`hideCelebrations`), and is then shown to no one.
- **Who:** only people the viewer can see in the directory, today and the next 7 days (`celebrationsFor(viewer, date)`), the viewer left
  out (their own day has its banner).
- **Wishes:** a quick wish (6 or 7 chips with emoji, by occasion) and/or a note of 200 characters at most, plain text; never to oneself;
  one per sender, person, occasion and day (a repeat changes nothing and says so); only on the day; seen only by the person wished and the
  sender; on the person's wall until 3 days after the day; the sender may edit or delete their own. Never who did not wish. Each wish
  leaves the audit row `wish-sent` (the sender, the person and the occasion, never the note). No permission of its own.
- **Fields:** My Profile's Celebrations card (the person's own) and the HR employee form's Personal section (`users:edit`).

## Directory

Name, designation, department, office, who the person reports to, the work email and the work phone (OX1). HR (`users:view`) also sees employment type and
status. **No personal detail:** no personal phone or email, address, date of birth, bank detail, ID or pay. The record's `phone` is the
person's own contact and is never listed; `workPhone` (OX1, set by HR) is, also in the CSV after Work email and in the people search. Only active people are listed; HR may
include inactive ones. A name links to the profile only where the person may open it (`profileLinkable`), otherwise it opens the directory
card. The CSV is for holders of `export:employees` (HR, Admin).

## Org chart

Built from the reporting manager (`managerOf`). A person is placed once, so a loop in the data cannot hang the page: the people left over
once the roots are placed are shown as a root marked as a loop. At most 12 levels; people below are counted ("N more"), not drawn. Levels 1
and 2 are open, the rest collapsed; the keys expand and collapse; searching expands the way to a match and highlights it; "Show only my
line" shows the way up to the top and the people under the viewer. A phone shows an indented list. Print has its own style.

## Search

The header search (and Ctrl+K) groups its results: **People** (the directory's fields), **Pages** (only pages the person may open),
**My requests** (their own leave, corrections, claims, asset and IT requests, trips, advances and letters), **For approval** (what waits for
their decision: `waitingFor`, so an approver sees it and nobody else), and for HR and the Admin **Employees** (anyone on record) and
**Letters**. **Candidates** (RC1) are found only by recruiters, the hiring manager of their opening and their interviewers. Each group is built from what the person may see, not fetched wide and filtered. Arrows, Enter and Esc work; a short debounce;
the match is highlighted; "No results" when nothing matches. **Recent searches:** the last 5 per person, newest first, cleared by the person.
The "/" key stays the sidebar's "Find a page" (SD1).

## Reports engine

`data/reports.js`. A definition is `{ id, title, group, permission, alsoForReports?, about, columns: [{ key, label, type }], filters:
[{ key, label, type }], run(filters, viewer, scope) -> rows }`. **Who runs it and over whom:** a holder of the report's `permission` runs it
over everyone it covers; a person who only has direct reports runs the reports marked `alsoForReports` over those reports (the scope is a
`Set` of their ids). Anyone else gets "You can't run this report." The default period is the 1st of the month to today; a period is at most
366 days. The CSV has the columns in the definition's order, a BOM first; a saved view (AD1) picks a subset and order of them, and each export
writes one audit row. The Admin can turn a report off, mark it recommended or rename its group's heading, never change who runs it
([admin-reports-audit.md](admin-reports-audit.md)).

| report | group | permission | manager's team |
|---|---|---|---|
| Headcount | People | `users:view` | no |
| Joiners and leavers | People | `users:view` | no |
| Job history changes | People | `users:view` | no |
| Attendance summary | Attendance | `attendance:view-all` | yes |
| Overtime by person | Attendance | `attendance:view-all` | yes |
| Leave balances | Leave | `leave:approve` | yes |
| Expenses by category and department | Money | `expenses:view` | no |
| Trips over estimate and over budget | Money | `advances:manage` | no |
| Petty cash by fund | Money | `pettycash:view` | no |
| Letters issued | Documents | `letters:issue` | no |
| Company document acknowledgements (OX1; RT4a: was "Policy acknowledgements", id `policy-acknowledgements` kept) | Documents | `documents:manage` | no |

"Save these filters" keeps the filters per person and report. The Admin's report catalog, the column picker and saved views
came in AD1. **Later rounds:** building a new report from the screen, Excel and drill-down.

## Stored keys

`officeos:calendar-settings` `{ version: 1, showBirthdays, setBy, setAt }`; `officeos:search-recent:<userId>` `{ version: 1, list }`;
`officeos:report-filters:<userId>` `{ version: 1, byReport: { <reportId>: { <filter>: text } } }`. Nothing else is stored: the calendar,
directory, org chart and reports read the existing stores.

CE1 (Round B): `officeos:celebration-profile` `{ version: 1, people: { <employeeId>: { marriageDate, shareMarriage, hideCelebrations,
setBy, setAt } } }` (kept apart from the user records, so none is rewritten; a person missing has none); `officeos:wishes` `{ version: 1,
nextNum, list: [{ id "WS-n", toId, fromId, occasion, day, text, quick, at }] }`; `officeos:celebrated:<employeeId>` "YYYY-MM-DD" (the
confetti's day); `officeos:celebration-banner:<employeeId>` "YYYY-MM-DD" (the banner dismissed for that day).
