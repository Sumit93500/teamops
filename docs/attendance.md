# Attendance

**Files:** `assets/js/data/attendance-store.js` (records, corrections, the rules), `data/approval-chain.js`, `data/holidays.js`. (`data/attendance.js` is an old demo file nothing imports.)

## What is stored

Only what happened is stored: who, which day, the punch times, office or home, where the record came from, and any times a correction replaced. Status, hours and lateness are worked out on every read, from the rules plus weekends, holidays, approved leave and the user list. So a new holiday or an approved leave changes a day without rewriting any record.

## Rules (`ATTENDANCE_RULES`)

| rule | value |
|---|---|
| shift | 09:30–18:30 |
| check-in opens | 08:30; it closes at the day's end (round 14F) |
| late | after 09:45 (15 minutes' grace) |
| half day / absent | under 8 h worked is a half day; under 4 h is absent |
| late-mark penalty | every 3rd late mark in a month costs a half day's pay |
| corrections | a past day can be corrected (late arrival, missed check-in or check-out) within 7 days |

A day's status is one of: present, late, half-day, absent, on-leave, holiday, weekend, not-yet, no-data, not-joined, left.

## Corrections (regularization)

A correction goes to the person's manager, then HR (`approval-chain.js`). With no manager on file it starts at HR, and nobody decides their own. An unexplained absence is deducted from pay only once its 7-day window has closed (round 8D).

**AT1 (the React app):** My attendance and Attendance requests ask for a **day fix** instead (`data/attendance-requests.js`): one step, the manager by the relation or HR / an Admin, refused in an approved payroll month, on a visit day and on a day of sample times, and written through the I2 corrections path. The old site keeps the request above. See [attendance-requests.md](attendance-requests.md), with the roster, shift change requests and bulk attendance.

**AT1 (the React app):** My attendance and Attendance requests ask for a **day fix** instead (`data/attendance-requests.js`): one step, the manager by the relation or HR / an Admin, refused in an approved payroll month, on a visit day and on a day of sample times, and written through the I2 corrections path. The old site keeps the request above. See [attendance-requests.md](attendance-requests.md), with the roster, shift change requests and bulk attendance.

**AT1 (the React app):** My attendance and Attendance requests ask for a **day fix** instead (`data/attendance-requests.js`): one step, the manager by the relation or HR / an Admin, refused in an approved payroll month, on a visit day and on a day of sample times, and written through the I2 corrections path. The old site keeps the request above. See [attendance-requests.md](attendance-requests.md), with the roster, shift change requests and bulk attendance.

## Who sees what

Everyone sees their own attendance. HR and Admin see everyone's (`attendance:view-all`); managers see their direct reports'.

## Where a check-in comes from (round 14, data only)

`checkIn(userId, mode, stamp)` and `checkOut(userId, stamp)` take an optional stamp. Without it they write exactly what they wrote before. Since L3 the React Mark attendance always checks in and out through `checkInAt()` / `checkOutAt()` in `data/locations-store.js`, which make the stamp after two checks:

1. **The place:** `checkPlace()` must say ok (the employee's office, or a home if they're allowed one).
2. **The device:** at most 2 per employee.

The record then carries `checkInPlace`, `checkInDistanceM`, `checkInDeviceId` (and the same three for the check-out), plus `flagged` / `flagReasons`:

- `place-changed`: checked out somewhere other than where they checked in;
- `device-changed`: checked out on another device;
- `shared-device`: the device is registered to someone else too.

`checkInRefusal()` / `checkOutRefusal()` answer "would this be refused?" without writing. See [locations.md](locations.md).

> **CI1 (2026-12-07):** the Mark attendance page below is gone: the dashboard hero's Check in / Check out button replaces it (see [check-in.md](check-in.md)). This section is kept as history.

## Mark attendance with a place (L3, the React app)

> **QF1 (2026-11-30): no location.** Check in and Check out now record the punch with ONE press through `data/direct-punch.js`
> (`checkInDirect`, `checkOutDirect`): the page never asks the browser for the location (no reading, no permission prompt), works
> out no distance, and nobody is refused for where they are. The bullets below marked *(before QF1)* describe L3 to F1 and no longer
> apply; the place check itself (`checkInAt`, `checkOutAt`, `judgePlace`) is unchanged in the data layer and simply not called.
>
> - **Check-In From** stays: the person says where they work from (their office, every active office for the Admin, a home when
>   home-eligible). It sets office or work from home, and the record names that place, with no distance. Nobody with no place
>   set is refused: they check in as office work, with no place named.
> - **The line under it:** "Your location isn't read. Check in records the time and Head office." ("...and your home."; with no
>   place: "...No place is set for you, so this counts as office work."); while checked in: "Your location isn't read. Check out
>   records the time." The options list the places' names, without radii.
> - **The button** is on as soon as the attendance rules and the device allow it. The device check stays (the limit still refuses;
>   a shared device is still flagged).
> - **Check-out** keeps the check-in's own place (Check-Out From is fixed to it), so it is never flagged `place-changed` and never
>   asked first; a different or shared device is still flagged.
> - **What relied on the location, and what happened to it:** the place check that allowed or blocked a check-in (inside the
>   radius, the 100 m accuracy rule, denied / missing location): no longer applied, the check-in is allowed without it; the
>   distance shown on today's card and in the Place column / export: blank for new punches, kept for stored ones; the
>   `place-changed` flag: no longer raised by Mark attendance, stored flags kept and still shown; the "at the place / not allowed"
>   words, Use my location and the flagged-place notice: removed from the page. A client visit (CV1, `ui/VisitPunch.jsx`) still reads
>   the location, unchanged. Nova's "Have I checked in?" now says "Check in with one press on the Mark attendance page."
> - The privacy line (Mark attendance, My locations, Offices): "Your location is read only when you press Use my location,
>   never in the background." (true on each: a client visit, a home on My locations, an office's position on Offices)

- **Check-In From:** only the places this person may check in from (`placesFor`): their office (head office or branch) and, when HR turned home check-in on, the homes they've set. A home means work from home; the office means office. The Admin (`attendance:any-office`, F1) also has every other active office, and the check is made against the one chosen.
- *(before QF1)* **Use my location:** the browser's position, read once when pressed. The line under it says the check's answer with the place's real name, the distance and, when outside, the radius (F1): "You are 40 m from Head office, check-in allowed" or "You are 2.3 km from Head office (limit 150 m), check-in not allowed" (metres under 1 km, else km to one decimal; check-out the same). A reading less accurate than 100 m asks to try again; a denied permission and a browser without location say what to do.
- **The device:** "Registered device", "New device" (checking in registers it, N of 2 used), or "Device limit reached" (ask an Admin). A device registered to someone else too checks in, flagged.
- *(before QF1)* **The button:** one big Check in (or Check out), enabled only when the reading is inside the chosen place and the device is allowed. Every refusal the store gives is said in plain words.
- *(before QF1)* **Check-out from another place:** a "Flagged" notice before pressing, and a question before it's done; the day is flagged `place-changed`.
- *(before QF1)* **The chosen place is enforced (L4):** the page passes the chosen place to `checkInAt()`, which checks that place only, and the record names it. With an office and a home that overlap, the place chosen is the one stamped. Check-Out From shows the check-in's place; a check-out inside it counts there and isn't flagged, one outside it is judged at the nearest of your places (flagged when it differs, asked first).
- Today's card shows where you checked in and out from, with the distance; the recent punches show the place.
- *(before QF1)* The privacy line: "Your location is read only when you check in or out, never in the background."

## Where check-ins came from, in the views (L3)

- **My attendance:** a Place column (icon and name, the distance, the check-out's place when it differs), a Flagged badge beside the status, and "Flagged only".
- **Team attendance:** the same column and badge, and a "Flagged only" filter. A manager still sees only their direct reports (`teamScope`).
- **Team attendance's Export (L4):** the file has the Place in words ("Head office, 40 m; out: Permanent home, 0 m", empty when none was recorded), the Status without the flag, and a Flagged column after it. Since L5 the Flagged cell gives the reason from the store's reason codes: "Yes: checked out from a different place" (`place-changed`), "Yes: checked out from a different device" (`device-changed`), "Yes: shared device" (`shared-device`), several joined with "; ", a code without wording as it is, and "No" otherwise (`app/src/data/stamps.js` `flaggedCell`). It follows the page's filters and tab, every page of them. The file is made from a copy of the table with that extra column, so the page's table and phone cards are unchanged.
- **HR dashboard:** Flagged check-ins, the last 7 days (with `attendance:view-all`): who, the day, the places and why.
- The stamps are read from the saved records (`app/src/data/stamps.js`); a day without one says "Not recorded".

## Shifts (SH1)

From the shift rules start date (default 2026-12-01) each day is read by the person's shift (the every-3rd late-mark rule stays, as a dated, Admin-editable policy): see [shifts.md](shifts.md). Before it everything above holds exactly. The old site keeps these rules and its sample Shifts page.

## Client and official visits (CV1, 2026-11-16)

A person works at a client's or another place for a day or more. Data: `assets/js/data/visits-store.js` (the saved visits and their per-day punches), `assets/js/data/visits.js` (asking, assigning, deciding, cancelling, checking in and out, what waits, who is on site today), `assets/js/data/visit-days.js` (how a visit day reads; `assets/js/data/shift-days.js` hands each day to it) and the permissions `visits:request`, `visits:approve`, `visits:assign`, `visits:view-all` (see [rbac.md](rbac.md)).

- **Asking and assigning.** A person asks for a visit (kind, place, purpose, up to 31 days, from today, from the shift rules start date, not before their joining date); their manager decides it (HR or an Admin for someone with no manager now). A manager (direct reports), HR or an Admin assigns a visit to one or more people: it starts approved, and if any one person can't have it nothing is saved. A visit can't overlap approved leave or another visit; a weekly off or holiday inside a range is left out unless the assigner allows it. A same-day visit starts at once and its approval follows; rejected, the day goes back to the ordinary rules. A visit can be cancelled before anything is punched.
- **Checking in and out.** Location is required for both, and there is no 150 m office rule. A reading worse than 200 m is refused; one over 100 m is accepted and flagged as low accuracy. Where the browser gives no location the person says so with a reason; the approver's explicit OK (with a note) makes the day count.
- **The day.** An approved visit day with a valid check-in reads **On-site / Client visit**: present, never late, never absent, never overtime, and a FULL day whatever the hours (CV1b: the hours are shown, never a reason for a half day). With the shift rules (from 1 Dec 2026) no check-in yet reads **Visit not started** (flagged; not absent; after the day it is incomplete for HR). Days without a visit are untouched.
- **Where.** Mark attendance (third choice "Client / official visit"), My visits, Team visits, the visit's own page (the punch trail with an Open in maps link), the approvals inbox, the bell, the dashboards' "On site today", My attendance and Team attendance (the chip, the "On a visit" tab).
- **Night shift's next-morning fix.** `assets/js/data/night-fix.js`: a missed check-out on a night shift's start date is judged against the shift day: the time is read as the next morning and may be as late as the shift's end plus a window (default 6 hours; HR and the Admin set it). The form shows the shift and a "next day" label. Day shifts are judged as before.

### Visits in the current rules and the numbers (CV1b, 2026-11-16)

- **Before the shift rules start.** A visit can be asked for on any date from today. `assets/js/data/attendance-store.js` `deriveDay` hands every day to `oldDayWithVisit` (`assets/js/data/visit-days.js`): a day with an approved visit and a valid check-in reads **present** (never late, never absent, no loss of pay in payroll's old path); every other day comes back as the same object, so every existing month is byte for byte what it was. A visit day with no check-in is still read by the old rules (an absence after its correction window).
- **Incomplete and Complete day.** A check-in with no check-out is flagged Incomplete after the day (not absent, no loss of pay) until HR or an Admin completes it (`completeVisitDay`: a check-out time, or the day marked full or half, with a reason; never their own visit; a manager cannot; audited as visit-day-completed). Only a day HR marked half is a half day.
- **Location unavailable.** The punch waits for the person's approver as its own approval kind (`visitLocations`): the inbox, the bell and the approval card (Accept with a note, Reject with a reason: `okVisitLocation`, `rejectVisitLocation`); Reject takes the punch back so they check in again with a location. Team visits and the visit page show the same card.
- **Every count sees a visit day.** All the attendance counts read days through `deriveDay`: the Admin dashboard's Present today and attendance-rate chart, the HR dashboard (Shifts today's In), Team attendance (stats, tabs, department chart), My attendance (the month, the chart) and the Employee dashboard (Days present), plus payroll's old path. The shift views (`data/shift-days.js`) count `onSite` in `daysWorked`.
- **The night-shift window.** Shifts > Check-out correction for night shifts (shifts:manage: HR, Admin): whole hours from 1 to 12, default 6 (`setNightFixHours`, `nightFixHours`); it changes what Request fix accepts.

### A visit day nobody checked in on (CV1c, 2026-11-22)

- **Before HR acts.** An approved visit day with no punch at all reads as it always did: an absence in the current rules (deducted once its 7-day window has closed), "Visit not started" under the shift rules (flagged, not absent, no loss of pay).
- **Complete day works for it too** (`completeVisitDay` in `assets/js/data/visits.js`): HR or an Admin marks the day **full or half** with a reason (3 to 200 characters), audit-logged (`visit-day-completed`, "no check-in, marked full"); there is no check-out time to add; the day must be over; a manager cannot; nobody completes their own visit. The decision is stored on the day (`days[date] = { in: null, out: null, decision }`), and a decided day counts as started, so the visit can't be cancelled afterwards. After it the day reads present (current rules) or on-site (shift rules), or half-day, with no punches (`data/visit-days.js`: `oldDayWithVisit` and `overlayVisit`). Any day with a visit and no decision is returned as before, so every existing month is byte for byte what it was (the dump of 11e1b7a, 860 records at two clocks in 3 zones, with and without visits).
- **The flag.** `visitDaysNoCheckIn(viewerId, now)` lists those days (past, approved / in-progress / completed visits, nothing punched, no decision), oldest first, for HR and the Admin only (`attendance:approve` and `attendance:view-all`; never their own visit): the dashboards' card "Approved visit, no check-in" (count, six names, "Complete them") and Team visits' banner and "No check-in" tab (`?tab=no-check-in`), each row with Complete day. Checks: `tests/live/visitnone.mjs` (3 zones), `tests/live/react/cv1c.mjs`.

## Not built yet

- The old site's Mark attendance has no place check (the React app does). F1 removed its "Location check" card, whose only line said location and network checks weren't part of the demo.
- **Mark attendance on every dashboard (F1):** the Admin, HR and Finance dashboards have the Employee dashboard's Mark attendance in their headers (a secondary button beside the page's own main action); a manager has the Employee dashboard's.

## The employment period (F2, 2026-11-15)

`assets/js/data/employment-period.js`: `employmentPeriod(person)` = { from: the joining date, to: the exit date, away: periods away }, `employmentState(person, date)` (before / during / after), `joinsOn(person, today)`. Nothing is expected, counted or shown as absent before joining or after exit: those days read "Not yet joined" / left. Someone added in the employee form with the joining date left empty joins on the day they are added (the form sends today's date; `addUser` itself is unchanged, the data layer additive), so they never inherit earlier history. A future joiner's Mark attendance says "Joins on 1 Dec 2026" and check-in stays off until that day. The seeded people's existing attendance, leave and pay are byte-identical (dumped in 3 zones). Checks: `tests/live/employment.mjs`.
