# Approval workflows, notifications, Settings sections and attendance sources (AD2)

Built 2026-12-15, "Admin restore 2". Three Admin pages (**Approval workflows** and **Notifications** in the System group, **Attendance sources** in
Time & Attendance), **My notifications** for everyone under My account, and five new sections on the Settings page. No new permission: 168 in 65
modules.

## Who

| what | needs | who has it |
|---|---|---|
| Approval workflows, Notifications, Attendance sources, Dates and money, Sign-in | `settings:edit` | Admin |
| Company details | `company:edit` | Admin |
| My notifications | signed in | everyone, for themselves |
| The longest delegation (the inbox's Approval rules card) | `approvals:settings` | HR, Admin |

Every data function checks again. HR could change the working days on the inbox card before AD2; now only an Admin does, on one page.

## Approval workflows

`data/workflow-settings.js`. The table's rows, words and steps come from the resolver (`APPROVAL_KINDS`, `KIND_WORDS` and `KIND_INFO` in
`data/approvers.js`); this module has no list of its own, so a new kind shows up by itself.

| rule | allowed | default |
|---|---|---|
| `slaDays` working days to answer | 1 to 15 | the kind's own ([approvals.md](approvals.md)) |
| `escalateTo` where it goes when late | `manager` (the next one up, then HR), `hr` (`finance` for expense claims), `admin` | `manager` |
| `reminderPct` when the bell marks it "Due soon" | 25 to 90 % of those days, at least one day | 50 |
| `delegation` the approver may hand it on | yes, no | yes |
| `rejectNeedsComment` | yes, no | yes |

- **Locked:** `appeal` and `pip` (HR alone decides them) `offer` (RC1: always HR, then Finance), `payitem` (PY1: always Finance) and `settlement` (PY2: always HR, then Finance). An edit or a reset is refused, and the page shows a padlock and the reason.
- **Only requests sent afterwards.** From a kind's first change on, the store that makes a request keeps the rules in force on it, in a new field
  `workflow` (the five rules above). `routeFor` reads them there. A request without the field keeps the old rule (`approval-rules`, else the code's
  default), and nothing stored is rewritten. Before a kind's first change nothing is added to a request, so records made without any change look
  exactly as before AD2. A goal gets its rules when it is sent for approval, not as a draft.
- **An Admin as the target:** the first active Admin who is neither the requester nor the one who was late; nobody left means the kind's fallback.
- **Reset to default** puts the five rules back to the code's and stays in the history.
- The due soon mark is worked out when the bell is read. Nothing is stored and nothing is sent.

## Notifications

`data/notification-settings.js`. The events are the sources the bell has today:

- **Always on** (no switch, whatever is stored): approvals waiting for you, openings and offers to approve (RC1), settlements to approve (PY2), locked accounts, onboarding and exit tasks, requests that moved up.
- **Optional:** due soon marks, IT request updates, task updates, announcements, helpdesk replies, surveys, performance updates, documents to read,
  people reminders; and from Recruitment (RC1) interviews, scorecards due, and decided openings and offers; and from Payroll (PY2) settlement approved and failed payments.

The Admin turns an optional one off for everyone; a person mutes it for themselves. `bellOn(userId, eventId)` is the one question the bell and its
badge ask. Notices are still written, the pages and the Approvals inbox don't change. **Counts only** folds the optional sections into one counted
line each. New polls and "approved" or "rejected" decisions raise no bell item in this build, so they aren't in the list. E-mail comes with the server:
`channels` is there for it and holds only `bell`.

## Settings sections

`data/company-settings.js`, one stored key a section, defaults until someone saves.

| section | fields | used by |
|---|---|---|
| Company details | short name, address, employee ID prefix, logo (JPG or PNG, 1 MB, `checkFile`) | the sidebar, the sign-in and public pages, About, payslips |
| Working week, dates and money | week start, financial year start, date and number format, currency, time zone | About shows the last two and the financial year; the rest is kept for the server |
| Sign-in and passwords | shortest password, password age, idle time, lock after, two-step | the idle time signs people out (QA-FIX2 #58, below); the rest are settings only until real sign-in |
| Data kept, About this app | read only | |

The company name, overview and mission stay in Company profile; regions, holidays and shifts stay under Shifts; pay rules, Nova and Appearance keep
their own cards.

## Attendance sources

`data/attendance-sources.js`. A screen and a data shape: **no device connects in this build**, so `lastSyncAt` stays null.

- **Kinds:** web check-in (built in, always on, not stored), `mobile`, `kiosk`, `biometric`, `network`, `file`.
- **Key:** the first three get a 64-character key, shown once. Only its SHA-256 is stored. A new key replaces the old one at once.
- **Matching:** by employee ID, or by the person's employee code.
- **Remove** keeps the row (`removedAt`), its ID is never used again, and the attendance it brought in stays.
- **Import a file** (CSV, only into a `file` source that is on): columns Employee, Date, Time, In/Out; one In and at most one Out for a person's day.
  The check lists what is ready and what is left out, and writes nothing. Adding repeats the whole check and is refused if anything changed since.
  Left out: an unknown or inactive person, a day before joining or still to come, a day off, leave or visit, a day with attendance or a waiting
  correction, an approved payroll month, an Out without an In, and the importer's own attendance. An existing record is never overwritten.
- The days are written through the attendance store's own check-in and check-out, tagged `checkInSource` / `checkOutSource` `"import:AS-n"`, with the
  Admin named in the record's history.

## Master data (MD1)

The System group's **Master data** page shows the company's shared lists, how many records use each entry, a Data quality report for HR and the Admin, and the Admin's Seed pack (the company's setup as one JSON file).
No new permission. The Seed pack reads the settings above as stored; the company logo's file is left out. See [master-data.md](master-data.md).

## Stored keys (all `officeos:`, version 1)

```
workflow-settings          { list: [{ kind, slaDays, escalateTo, reminderPct, delegation, rejectNeedsComment,
                                      history: [{ at, by, from, to, reset? }] }] }
notification-settings      { events: { [eventId]: { bell, locked } }, channels: ["bell"], setBy, setAt }
notification-prefs:<user>  { muted: [eventId], bellMode: "list" | "count" }
company-settings           { values: { shortName, address, idPrefix, logo: { name, mime, data } | null }, setBy, setAt }
format-settings            { values: { weekStart, dateFormat, numberFormat, currency, timeZone, fyStart }, setBy, setAt }
security-settings          { values: { minPassword, passwordDays, idleMinutes, lockAfter, twoFactor }, setBy, setAt }   (idleMinutes 15 when not saved)
last-activity              the time of the last activity in any tab (ms), core/idle.js (QA-FIX2 #58)
idle-notice                the minutes of an idle sign-out, read once by the sign-in page
attendance-sources         { next, list: [{ id: "AS-n", name, kind, officeId | null, mapping: { by: "employee-id" | "code", note },
                                      enabled, keyHash | null, lastSyncAt: null, lastError: "", createdAt, createdBy, removedAt | null,
                                      imports: [{ at, by, days, people }] }] }
```

## Audit

`workflow-changed`, `workflow-reset`, `notification-setting-changed`, `notification-prefs-changed`, `company-settings-changed` (field names, never
values), `attendance-source-added`, `attendance-source-changed`, `attendance-source-key-changed`, `attendance-source-removed`,
`attendance-source-imported`. All are in the Admin area of the audit log. No key, hash or logo is written to it.

## Checks

`tests/live/ad2.mjs` (data rules, three time zones) and `tests/live/react/ad2.mjs` (screens, keyboard, 412 px, light and dark).

## Idle sign-out (QA-FIX2 #58, 2026-12-30)

What was wrong: "Sign out when idle for" was saved and never read (company-settings.js kept the whole section "settings only"); nothing watched
activity or signed anyone out. Now:

- `assets/js/core/idle.js` holds the rules: the limit from Settings (5 to 120 minutes; 15 when not set), the last activity in `officeos:last-activity`
  (and in memory) so every tab shares one idle clock, the state (`ok`, `warn` in the last 60 s, `out`), the sign-out and the one-time notice.
- Activity is a mouse move (to a new place), key press, click, scroll or touch. The idle time is checked every second and on focus, on the tab
  becoming visible, on load, on a route change, on each data change and on another tab's activity, because browsers slow background tabs' timers.
- 60 s before the limit a dialog says "You will be signed out in 60 s because of no activity" and counts down, with "Stay signed in"; any activity
  closes it. A page with unsaved form changes is named in it.
- At the limit the session is cleared (React: `signOutNow`, which also drops recent pages, file links and the Nova chat), the page is replaced
  by the sign-in page (nothing typed is kept; unload prompts are skipped) and it says once "You were signed out after N minutes without activity."
- Where: `app/src/shell/IdleGuard.jsx` (mounted by the shell on every signed-in page, every role), `assets/js/ui/idle-watch.js` (the old
  pages, started by app.js; not under jsdom), the notice on both sign-in pages. The data bus ignores the activity key.
- Checks: `tests/live/react/qafix2.mjs` block I, on Playwright's fake clock.
