# Onboarding, exit, documents and announcements (OX1)

Built in OX1 (2026-12-12). Additive: no stored record is rewritten, `data/users.js` is unchanged and the old static site is untouched. Three new
permissions (163 in 61 modules): `onboarding:manage`, `exit:manage`, `documents:manage`, for HR and the Admin. Announcements keep the
permissions they had (`announcements:view`, `announcements:create`).

**Files (`assets/js/data/`):** `checklists.js` (templates and the rules of a task), `onboarding.js`, `exits.js`, `company-documents.js`,
`my-documents.js`, `audience.js` (who a document or an announcement is for), `stored-file.js` (a file kept in a record), `announcements.js`
(extended). **Screens (`app/src/`):** `pages/Onboarding.jsx`, `OnboardingPlan.jsx`, `MyOnboarding.jsx`, `Exits.jsx`, `ExitPlan.jsx`,
`Documents.jsx`, `Announcements.jsx`; `ui/checklists.jsx`, `ui/resignation.jsx`, `ui/exitflow.jsx`; `shell/ox1Access.js`; `design/ox1.css`.
**Tests:** `tests/live/ox1.mjs` (3 time zones) and `tests/live/react/ox1.mjs`.

## Who may open what

| page | URL | who |
|---|---|---|
| Onboarding | `people/onboarding.html` | `onboarding:manage` |
| Onboarding plan | `people/onboarding-plan.html?id=` | the same; an owner of one of its tasks (their tasks only) |
| My onboarding | `account/my-onboarding.html` | a person who has a plan |
| Exit | `people/exits.html` | `exit:manage` |
| Exit plan | `people/exit-plan.html?id=` | the same; an owner of one of its tasks (their tasks only, no settlement, no interview) |
| Documents | `documents/documents.html` | everyone who sees a dashboard; the Manage tab needs `documents:manage` |
| Announcements | `announcements/announcements.html` | `announcements:view`; posting needs `announcements:create` |
| Resignation | a card on My requests | every person, for themselves |

Nobody runs their own onboarding or exit plan, decides their own resignation or clears their own HR, IT or Finance task.

## Employment fields

`probationEnd`, `confirmationDate`, `contractEnd` and `workPhone` on the employee record; a record without them reads as before. HR sets them
on the employee form (Employment, and Contact details for the work phone). Each real change is one applied row in the job history, as FX1's
fields are. The dates are read by the person, HR and their manager; the profile lists each one only once it is set. The work phone is in the Directory, its CSV (after Work email) and the
people search; the personal phone is in none of them. The CH1 reminders for them are on: probation ending 15 days before, contract ending 30,
confirmation due 7; a rule HR saved before wins.

## Checklist templates

One store and one set of rules for both kinds. A template is a name, an optional department and employment type, and tasks: what, who does it
(HR, IT, manager, employee; Finance too for an exit), days from the joining date or the last working day (-90 to 180), required or not, and a
kind (task, document, asset; for an exit also interview and settlement). **General joiner**, **Intern joiner** and **General exit** are
defaults in the code: they are stored only when HR first saves a change. A plan copies its template's tasks, so a later change of the template
never changes a plan already started.

**A task:** `open -> done`, or `open -> skipped` (optional tasks only, HR only, with a reason); HR may open one again. A required task is never
skipped. Who owns it is worked out when it is read: the employee; their reporting manager now (HR when they have none); whoever holds the
team's permission (`it:requests-handle`, `advances:manage`, `onboarding:manage` or `exit:manage`), the Admins only when nobody else does.
An owner marks their own task done; HR may mark any. Open tasks show in the owner's inbox (type Task) and bell, and link to the plan.

## Onboarding

HR starts a plan for an active person whose joining date is still to come or at most 60 days back; one plan each. The page shows progress bars,
"Joining this week" (Monday to Sunday) and the overdue count. Document tasks link to Documents, asset tasks to the asset assignment page.

**Plan:** `open -> complete` by itself when every required task is done (audit `onboarding-completed`); opening a required task again opens the
plan. Nothing here creates a login or touches pay: the backend creates accounts at cutover.

## Exit

QA-FIX (2026-12-29): a resignation always goes manager, then HR. An approval at the manager stage, by the manager, an Admin, or HR when
nobody is on the route, moves it to `waiting-hr` ("Waiting for HR", in HR's inbox); only HR's approval makes it `approved`. The requester's
bell says the first approval "goes on to the next approver".


**Resignation:** `waiting-manager -> waiting-hr -> approved -> completed`, or `rejected`, or `withdrawn`. The person gives a reason from the
list and proposes the last working day; the default is today plus the notice period for their employment type (30 days each until HR changes
it). The first approver is the resolver's (`approverFor(person, "exit")`, SLA 2 working days, with escalation and delegation as for every
kind: [approvals.md](approvals.md)), then HR. With nobody on the route HR decides once. Both stages are decided in the Approvals inbox. HR may
set the last working day after approval; the plan's open tasks move with it. Withdrawing is free until it is approved; after that, and before
the last working day, it asks HR, who agrees or declines with a note.

**Exit plan:** `open -> complete`, `open -> scheduled -> complete`, or `cancelled` (a withdrawal agreed). HR starts it from a template once the
resignation is approved. Three kinds of task have a rule of their own: the asset return waits until the register shows nothing with the
person; the exit interview and the final settlement are done by saving them.

- **Exit interview:** a reason, five ratings from 1 to 5, comments. Read by `exit:manage` holders only, never by the person, their manager
  or Finance. The audit trail records that it was saved, not what it says.
- **Final settlement:** a record only (last day, notice served, leave balance days, advances to recover, a note), filled in from the leave
  account and the open advances. Since PY2 the money is worked out from it in a
  settlement statement, which HR and then Finance approve: [payroll-payment-settlement.md](payroll-payment-settlement.md). Once that is approved the last working day can't
  move and the resignation can't be withdrawn. An unpaid settlement doesn't stop Complete exit; the plan shows where it stands.

**Complete exit** needs every required task done and no withdrawal waiting. On or after the last working day the person becomes inactive
through `store.js deactivateUser` (never deleted), the job history gets a row, and the chosen letters (relieving, experience; CH1's templates)
are issued. Before that day the plan is `scheduled` and closes by itself when the app next loads on or after it. If the record lacks something
a letter needs (a joining date, say), the card says so before HR completes it.

### Asset recovery (FT1)

The exit plan's **Asset recovery** card lists the leaver's assets live from the asset register (`assets/js/data/exit-recovery.js`): the ones they
hold now, and the ones handed back since they resigned. Each row reads **Returned**, **Not returned**, **Damaged** or **Lost**, with the date and
who recorded it.

- HR running the exit, or an owner of the plan's asset task (IT), records them; never the leaver (also when the leaver is HR), never anyone else.
- Returned and Damaged go through the register's own return (`assets:issue`, IT and the Admin): HR without it is told IT records the return.
  Damaged is a return in poor condition; Lost is a mark only, the register keeps the asset issued. Not returned takes a Lost mark back.
- HR waives an asset with a reason (5 to 300 characters; audited without the words) or takes the waiver back.
- **The gate:** Complete exit refuses until every asset is Returned or waived, and names the ones that aren't. The asset task now also passes
  when the only assets left are waived. The existing checks (required tasks, a withdrawal waiting) stay and come first.
- A Damaged or Lost asset may carry an amount to recover: a note for the final settlement, not taken from pay. "Add as a deduction" makes it a
  PY2 one-time deduction (`addPayItem`, kind other) for whoever may add pay items; Finance approves it like any other.

### Notice period (FT1)

- **By grade:** HR sets days per MD1 grade on the Exit page (Notice period by grade, 0 to 180, empty = the employment type's). A person's grade
  is their designation's. A NEW resignation takes the grade's days when set, else the employment type's; one already sent keeps the days it
  stored. Audited as `exit-settings-changed`.
- **The countdown:** calendar days from today to the last working day, worked out when read: on the exit plan's Notice period card, in the
  Exit list's Last day cell and on the person's own Resignation card. Served = the days from the resignation to the last working day; short =
  the notice days less that.
- **Waiver or buyout:** HR (`exit:manage`) records either for some or all of the shortfall, with a reason, while the resignation is live; never
  on their own; one at a time; taken back the same way. Audited (`exit-notice-waived`, `exit-notice-bought-out`, `exit-notice-cleared`) with
  ids and days, never the reason's words. The leaver sees what was decided, not why.
- The money stays PY2's: the settlement statement charges the shortfall unless HR waives the notice line on the statement; the plan's
  settlement card names the waiver or buyout so HR can follow it. The notice shortfall rate and the gratuity-years setting are parked (no ruling).

## Documents

**Company documents:** title, category, audience, an optional "I have read and understood", and versions. A version has an effective date, a
note and a file; the current one is the newest whose date has come. Old versions are kept for HR; a reader gets the current one of the
documents for their audience. An **acknowledgement** is for one person and one version, with its time, so a new version asks again. HR sees who
has and has not read it (the Manage tab, and the report "Company document acknowledgements" in Reports, `documents:manage`; RT4a renamed it from "Policy acknowledgements", id kept) and may remind those who have
not: one line in their bell, no email, one unread reminder per document at a time. An archived document is gone for readers and kept for HR.

**My documents:** a person's own files with a type and an optional expiry date. The person adds and removes them; `users:view` holders (HR, the
Admin) may open them, and each time is in the audit trail. A manager without `users:view` may not. They are never in the directory, the search, the
calendar or a report. One that expires within 30 days is a reminder for the person and HR.

**Files are kept as data URLs in the record**, PDF, JPG or PNG (read from the first bytes), 1 MB at most; a bigger one is refused in words.
This is for the demo only: browser storage holds about 5 MB in all. The backend will keep real files and give a link in place of `data`.

## Announcements

A post has an audience (everyone, a department or an office), an importance (normal, important, urgent), and optionally a pin, a start and an
end date and "ask each person to confirm". **States:** `draft -> live`, or `scheduled -> live -> expired`; `ended` when it is taken down. A
draft is its author's alone. An edit of a published post keeps the old title and text in its `history`.

A person sees only posts for their audience. Opening the page marks them read; the poster sees "42 of 60 read" (and confirmed) over the
audience now, the poster left out, each person once. The dashboard card shows the latest three, pinned first; the bell shows only how many
are new, never the list.

## From an accepted offer (RC1)

When a candidate accepts an offer, Recruitment makes a **joiner draft**: the name, designation, department, office, joining date and hiring manager. It is
not a person: no account, no employee ID. HR (`onboarding:manage`) sees it at the top of the Onboarding page under **Accepted offers**.

1. **Create employee** opens the employee form filled in from the draft (`users/user-form.html?joiner=JD-n`). HR completes it and saves as usual.
2. The draft then says **Employee created** and can't be used again.
3. **Start onboarding** opens the usual dialog with that person chosen (`?start=<userId>`).

See [recruitment.md](recruitment.md).

## Stored keys

All version 1, prefix `officeos:`.

| key | holds |
|---|---|
| `onboarding-templates` | `{ next, list: [{ id "OT-n", kind, name, appliesTo, tasks, active, setBy, setAt }] }` (both kinds) |
| `onboarding-plans` | `{ next, list: [{ id "OP-n", userId, templateId, templateName, baseDate, startedBy, startedAt, status, completedAt, tasks }] }` |
| `exit-requests` | `{ next, notice, list: [{ id "RS-n", userId, reason, note, lastDay, askedLastDay, noticeDays, status, appliedOn, requestedAt, withdrawal, history }] }` |
| `exit-plans` | `{ next, list: [{ id "XP-n", requestId, userId, templateId, templateName, baseDate, startedBy, startedAt, status, completedBy, completedAt, letters, lettersIssued, settlement, tasks }] }` |
| `exit-interviews` | `{ list: [{ planId, userId, reason, ratings, comments, by, at }] }` |
| `exit-asset-recovery` (FT1) | `{ marks: [{ planId, assetId, state "lost" \| "damaged" \| "returned" \| "cleared", on, by, at, amount, note, itemId }], waivers: [{ planId, assetId, by, at, reason, cancelled }] }` |
| `notice-by-grade` (FT1) | `{ map: { <grade id>: days }, history: [{ at, by, gradeId, days }] }` |
| `exit-notice-actions` (FT1) | `{ next, list: [{ id "NA-n", requestId, userId, kind "waiver" \| "buyout", days, reason, by, at, cancelled }] }` |
| `company-documents` | `{ next, list: [{ id "CD-n", title, category, audience, ackRequired, archived, addedBy, addedAt, versions: [{ n, effective, note, file, addedBy, addedAt }] }] }` |
| `doc-acknowledgements` | `{ next, list: [{ docId, version, userId, at }], nudges: [{ id "DN-n", docId, version, userId, by, at, read }] }` |
| `my-documents:<userId>` | `{ next, list: [{ id "MD-n", type, title, expiresOn, file, addedAt }] }` |
| `announcement-reads:<userId>` | `{ read: { <postId>: time }, confirmed: { <postId>: time } }` |
| `announcements` (existing) | a post may now also have `importance`, `needsConfirm`, `startsOn`, `draft`, `history` |

A task in a plan is `{ id "T1", title, ownerRole, offset, due, required, kind, state, by, at, note }`; a file is `{ name, mime, size, data }`.

## Not here

An exit HR starts without a resignation, and the end of a contract as an exit: see the parking lot.
