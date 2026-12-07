# Attendance requests, the roster and bulk attendance (AT1)

Built in AT1 (2026-11-29). Four pieces on the existing engines: a **day fix** (regularization) an employee asks for, **shift change
requests** (another shift, or a swap with a teammate), the **roster**, and **bulk attendance** for HR. Additive: the old site and its
correction path are unchanged.

## Files

| file | what |
|---|---|
| `assets/js/data/attendance-requests.js` | day fixes: `requestDayFix`, `dayFixProblem`, `decideDayFix`, `cancelDayFix`, `dayFixRole`, `pendingDayFixesFor`, `dayFixesVisibleTo`, `getDayFix` |
| `assets/js/data/shift-requests.js` | shift changes and swaps: `requestShiftChange`, `answerSwap`, `decideShiftChange`, `cancelShiftChange`, `shiftChangeRole`, `pendingShiftDecisionsFor`, `pendingSwapConsentsFor`, `shiftRequestsVisibleTo`, `teammatesOf` |
| `assets/js/data/roster.js` | `rosterFor`, `rosterScope`, `weekStart`, `monthDays` (read-only) |
| `assets/js/data/attendance-bulk.js` | `bulkPreview`, `bulkMark`, `bulkPeople`, `bulkBatches` |
| `assets/js/data/attendance-store.js` (additive) | `openCorrectionFor`, `addDayFix`, `updateDayFix`, `dayFixApplyProblem`, `applyDayFix`; `correctionProblem` takes `ignoreRequestId` |
| `assets/js/data/shift-assignments.js` (additive) | `swapProblem`: `swapShift`'s checks without writing |
| `assets/js/data/leave-store.js` (additive) | `approveRecordedLeave`: HR approves a leave request it just made for someone |
| `app/src/pages/AttendanceRequests.jsx`, `Roster.jsx`, `BulkAttendance.jsx`, `app/src/ui/attreq.jsx`, `app/src/design/at1.css` | the screens |
| `app/src/shell/attendanceAccess.js` | who opens each page; the sidebar items |

## A day fix (regularization)

- **What can be asked:** a wrong check-in time (earlier than the one recorded, on a day marked late), a missed check-in, a missed
  check-out, or both (the check-in and the check-out in one request). A reason of 3 to 200 characters is required.
- **Own only:** a person asks for their own days; a request naming someone else is refused.
- **Refused:** the future; older than the 7-day window (as a person's own correction always was: pay settles a day once it closes);
  before joining; a day in an approved payroll month; a visit day (its own punches count); a day whose times are sample data (no stored
  record); a day off or a leave day with no check-in; a second open request for the same day (any correction, old or new).
- **The shift decides the day** from the shift rules' start date (1 Dec 2026): its weekly off, whether the day was late, and when
  check-in closes (`data/shift-days.js shiftDayFor`).
- **Who decides, in one step:** the person's manager by the relation (`data/reporting.js managerOf`, read when deciding). HR or an
  Admin (`attendance:approve`) may decide any request; while a manager could decide, that is an override and needs a note. Nobody
  decides their own. A rejection needs a note.
- **Approving** checks the payroll month, the visit and the day again, then writes the corrected times through the I2 corrections path
  (`applyDayFix`: `correctionProblem`, then `applyCorrection`). Status, hours and the late-mark policy follow on the next read, so a
  corrected late arrival stops counting as a late mark at once.
- **Where it lives:** in the corrections list, marked `at1`. So everything that reads a waiting correction sees it: pay holds the day's
  settlement while it waits, a late mark waits, My attendance shows Pending, the search finds it.
- **Audit:** `day-fix-requested`, `-approved`, `-rejected`, `-cancelled` (an override says "HR override").

## Shift change requests

- **A change:** another shift on one date. **A swap:** the two teammates exchange shifts on one date; a teammate is someone with the
  same manager.
- **Consent first:** a swap waits for the teammate's Agree before anyone can decide it (nobody can skip that, HR included). Decline ends
  it.
- **Who decides:** the asker's manager; HR or an Admin (`shifts:assign`) for anyone, an override (with a note) while a manager could
  decide. Nobody decides a request they are part of.
- **Refused:** before the shift rules' start date or in the past; an approved payroll month; leave (approved or waiting) or a visit on
  the day, for either person; the same shift; an overlap with the day before or after (`swapProblem`); a second open request for the
  date.
- **The result** is written through `swapShift` (one row per person, both checked before either is written), so the engine, the day,
  lateness and late marks follow.
- **Audit:** `shift-change-requested`, `shift-swap-agreed`, `shift-swap-declined`, `shift-change-approved`, `-rejected`, `-cancelled`.

## The roster

People by day, a week (Monday to Sunday) or a month, read-only. Each day is a colour-coded shift chip (the name and its times), or the
weekly off, a closed holiday, approved leave or a visit. Who appears: yourself, your manager, your teammates and your own reports; HR
and the Admin (`attendance:view-all`) everyone, with department, office and name filters. 25 people a page; 250 people read in well
under a second.

## Bulk attendance (`attendance:bulk-mark`, HR and the Admin)

A date, what to mark, who (a department, an office or people) and a reason. **Preview** lists each person: what the day reads now and
what marking does, or why it can't. **Confirm** asks once more in words; only then is anything written, and only if the preview is
still what it was (a token). One audit entry for the batch (`attendance-bulk-marked`); the batch is kept.

- **Present:** the shift's start and end become the check-in and check-out (today: the check-in only), through the corrections engine,
  with all its refusals. A day already checked in is left as it is.
- **Absent:** an absence is never stored; a day with no check-in reads absent once it is over. So Absent only confirms days that already
  read absent, and refuses a day with a check-in (a recorded punch is never removed here), a leave day, a day off and today.
- **Leave:** an approved leave of the chosen type through the leave store's own checks (the balance; no loss of pay is accepted for
  someone), approved by the marker.

## The hero's Check in / Check out (SD2, reworked in CI1)

CI1 removed the Mark attendance page: the hero's one button is the Check in / Check out panel (see [check-in.md](check-in.md)). It is
shown only when today still needs a punch: not on a day off (holiday, weekend, weekly off) or a day of leave. It is shown while checked in
(the check-out), on a working day and on a visit day (Client visit), and after the check-out as "Checked out at 5:05 PM. Wrong time? Ask for a
fix". The chip says where the day stands: "Checked out 6:10 PM", "On leave", "Weekly off", "Holiday: Diwali". One action, one place: the hero only.

**The correction flow is the answer to a wrong or missing check-out.** A check-in left open on an earlier day is said in the hero ("You
didn't check out on 8 Dec 2026") and both it and a wrong time link to Attendance requests, where the person asks for a day fix (a missed
check-out, or a wrong check-in time). Nothing about the day fix changed in CI1. A wrong check-out time still can't be corrected (AT1 ruling
item 2).

## Where it shows

The Time & Attendance group (Attendance requests, Roster, Bulk attendance); the approvals inbox, the bell and the card (day fixes as
corrections; shift changes and swap consents as two new kinds in `app/src/data/waiting.js`); the dashboards' Needs you count and Do
next pills (Attendance requests with your open requests, Roster, Bulk attendance for HR); the Regularization page (day fixes listed
with the older corrections; HR decides one waiting for a manager as an override).

## Checks

`tests/live/at1.mjs` (3 time zones) and `tests/live/react/at1.mjs`; the mutants are listed in DECISIONS.md (AT1).
