# Check in and Check out (CI1, CI2)

Built in CI1 (2026-12-07). One **Check in / Check out** button on the dashboard hero replaces the Mark attendance page. Additive on the
data side: `data/direct-punch.js` (QF1) and the visits (CV1) still write; `data/check-in.js` chooses between them and adds the punch's
source and the optional location. Nothing stored before CI1 changes.

CI2 (2026-12-07) lets a day hold **several check-ins** (sessions), adds **saved places** (Home and Temporary places, captured at the first
check-in there and checked by HR), **location change requests**, HR's **check-in settings** and **extra offices**, and the shared picker
(`ui/Select.jsx`). See [CI2](#ci2-several-check-ins-a-day-and-saved-places) below.

## RD2-D: the punch rules (2026-12-31)

Approved by Sumit: the one behaviour change of round RD2. The services enforce it (`data/check-in.js`, `data/punch-window.js`,
`data/saved-places.js` `judgePunch(..., strict)`), so it holds for every role, the Admin included, and for Nova's check-in and check-out.

**How it worked before RD2-D** (read from the code on 2026-12-31):

1. Sessions (CI2): one button; a day kept `sessions[]`, `checkIn` = the first in, `checkOut` = the last out; a stamp-less record read as one session.
2. Window: only the FIRST check-in of a day was limited (the shift's opening to its end); later sessions and every check-out were not.
3. Location: optional. Modes Record / Review (the default) let a punch through with no reading or outside the radius, flagged; only Block refused, and only a check-in.
4. Visits: a punch with no usable reading (or one worse than 200 m) was stored "location not available" for the manager's OK.
5. Missed check-out: an open session stayed open (no auto close); an earlier day showed "You didn't check out on ..." and was fixed by a regularization.
6. Off days: a holiday, weekly off or approved leave refused the first check-in in its own words; no shift meant the General rules.

**The rules now:**

- **R1 Sessions.** Unchanged: ONE toggle button (Check in, Check out, Check in again), today's sessions and their total under it.
- **R2 Location on every punch.** No usable reading (denied, unavailable, timed out) refuses the punch, check-in AND check-out, office, home,
  temporary place and client visit ("Turn on location to check in here, or ask for a regularisation.", code `no-location`). Outside the
  place's radius is refused in **every** place mode ("You are 320 m outside Head office. ...", code `outside`). A visit reading worse than
  200 m is refused (`inaccurate`). Nothing is stored on a refusal (a visit or a new client is made only after the reading passes). The
  rounded location is stored with each punch and its session. The device rules (the limit, the shared-device flag) are as before. The place
  modes are kept (settings and data) but no longer let a punch through; their one-line help says so.
- **R3 The window.** `punchWindow`: from the shift's early check-in allowance (`earliestCheckInMin`, else 60 minutes) before its start, to
  the shift's END; a night shift ends the next morning. It applies to every punch: before it the button is disabled with "Check-in opens at
  HH:MM."; after it with "Your shift ended at HH:MM. If you missed a check-out, ask for a fix." (the link opens Attendance requests).
- **R4 An open session at the end** is not closed. The card says closed (Check out disabled, the same words); the day is fixed by a
  regularization, which now accepts today's missed check-out once the shift's window has closed (before, "You can still check out today").
  The next day it is the usual "You didn't check out on ..." line.
- **R5 Daily figures from the sessions.** Already so since CI2 (late from the first check-in, worked = the sessions' sum,
  `data/shift-engine.js` `classifyDay`, `data/attendance-store.js` `gapMinutes`); every consumer reads those days, so no figure changes for
  stored data. What changes is only what can be punched from now on (no check-out after the shift's end).
- **R6 As before:** a holiday, a weekly off and approved leave keep their own refusal (checked before the window); a person with no shift of
  their own is on General (09:30 to 18:30, from 08:30); days under the old rules (before the shift rules start date) keep the old time checks; the location rule (R2) holds for every punch.

Files: `assets/js/data/punch-window.js` (new), `data/check-in.js`, `data/saved-places.js`, `data/place-settings.js` (help lines),
`data/attendance-store.js` (today's missed check-out), `data/nova-actions.js`, `app/src/ui/CheckInPanel.jsx`. Tests: `tests/live/rd2d.mjs`
(the rules on the data layer, 3 time zones) and `tests/live/react/rd2d.mjs` (the card).

## What the person sees

- **Where:** the hero of the person's own home dashboard (every role). One button, in one place: Do next doesn't repeat it, and there is no
  Mark attendance item in the sidebar, the menu search or Help.
- **Check in from** (a list): the person's places (`placesFor`: their Head or Branch office, then the extra offices HR added (CI2); the Admin,
  who holds `attendance:any-office`, every active office), **Home** only when HR has turned on working from home for them, today's approved
  **Temporary places** (CI2), and **Client visit**.
- **Client visit:** a client from the list (`data/clients.js` `CLIENTS`: five demo clients, not part of `data/users.js`), or **Another client**
  with a typed name. A typed name is saved as a **provisional** client (`status: "review"`) and flagged: the person's manager and HR / the Admin
  (`visits:view-all`) see it through `clientsToReview()` and settle it with `confirmClient()`. If today already has a visit of the person's, that
  visit is used and the list isn't shown.
- **Then Check out:** the same button, with the working time so far ("7h 05m so far", moving each minute) and where it started.
- **After the check-out:** "Checked out at 5:05 PM. Wrong time? Ask for a fix" (the existing AT1 day-fix flow, Attendance requests).
- **A missing check-out** (an earlier day left open, within 7 days): "You didn't check out on 8 Dec 2026. Ask for a fix", with the same link.
  Today's check-in still works.
- A day with nothing to punch (a weekly off, a holiday, leave) has no button; the chip says where the day stands.

## The location

- Read **once, on the press** of Check in or Check out (`app/src/ui/readLocation.js`): never on load, never on a timer, never in a watch.
  The short notice is on screen next to the button: "Your location is read once to record where you checked in."
- **Never blocked (before RD2-D; see [RD2-D](#rd2-d-the-punch-rules-2026-12-31): now a punch with no usable reading is refused).** A denied permission, a browser without location, an error or an 8-second wait all give no reading, and the punch is made
  and stored as `location not captured` (`checkInLocationNote`). A visit punch with no usable reading (or one worse than 200 m) is stored as
  "location not available" with that reason: it waits for the manager's OK, as CV1 always did.
- **Rounded before it is stored:** 3 decimals (about 110 m) and the accuracy to the nearest 10 m (`roundCoord`, `locationFields`). The exact
  position is never stored.

## The source of a punch

Every punch has a source: `manual`, `mobile`, `biometric` or `integration` (`PUNCH_SOURCES`). A web check-in or check-out is `manual`,
written as `checkInSource` / `checkOutSource` on the attendance record (the record's own `source` field already means "punch" or "seed" and is
untouched). A record with no such field, every record made before CI1, **reads as `manual`**: `punchSourceOf(record, side)` derives it at read
time and writes nothing, so a dump of the existing records is byte-identical.

## Files

| file | what |
|---|---|
| `assets/js/data/check-in.js` | `punchSourceOf`, `roundCoord`, `locationFields`, `checkInChoices`, `punchStatus`, `choiceRefusal`, `missedCheckOut`, `checkInFrom`, `checkOutNow`, `soFar` |
| `assets/js/data/clients.js` | `CLIENTS`, `clientsList`, `findClient`, `addProvisionalClient`, `clientsToReview`, `confirmClient` |
| `assets/js/data/direct-punch.js` (additive) | `checkInDirect` and `checkOutDirect` take a last argument `{ source, location }`, carried on the stamp |
| `assets/js/data/attendance-store.js` (additive) | `stampFields` writes `checkInSource`, `checkInLat`, `checkInLng`, `checkInAccuracyM`, `checkInLocationNote` (and `checkOut...`) only when the stamp has them |
| `app/src/ui/CheckInPanel.jsx`, `app/src/ui/readLocation.js`, `app/src/design/checkin.css` | the panel, the one-time reading |
| `app/src/ui/DashFrame.jsx` | the hero draws the panel while today needs a punch |
| `app/src/shell/ShellHost.jsx` | keeps the shell mounted between pages (below) |
| `app/src/shell/backLinks.js`, `app/src/shell/BackLink.jsx`, `app/src/design/backlink.css` | the shared back link (below) |

## The old route

`/pages/attendance/mark-attendance.html` opens the person's own dashboard. `attendance:mark` is kept: it is what lets a person check in at
all (the hero's panel, the old site's page and its route use it). CI1 left the count at 142; CI2 made it 145 (`places:*`, below).

## The sidebar

- **Kept mounted.** `ShellHost` (the router's layout) draws the shell once; each page's `Frame` / `OwnPage` draws a `ShellSlot` that tells the
  host the page, title and back target and draws only its content. A page on its own (a test) still draws the whole shell.
- **Scroll.** The sidebar keeps its scroll position (also in `NAV_SCROLL`, so a sidebar drawn again starts there). On a page change the
  current item is brought into view **only when it is out of view** (`revealActive`), by a plain jump, so rapid clicks can't queue
  animations or fight each other.

## The back link

A **child page** is reached from a parent page: a detail, an edit, a sub-page. `PageHeader` shows "Back to <parent>" above the title on those
pages and never on a page opened from the sidebar (`sidebarPages()` is checked before the list, so a sidebar page can't get one). The label
names the real parent.

| child page | parent named |
|---|---|
| Apply for leave | My leave |
| Add / edit employee (`users/user-form.html`) | Users |
| Employee profile | Users |
| Role editor | Roles & permissions |
| Change password | My profile |
| My locations | My profile |
| Visit | My visits (the person's own) or Team visits |
| IT request | My IT requests (the person's own) or IT requests |

Left as they were: the payslip's own back button (an older header), Holidays, Rates and rules and Leave policy (each is reached from more than
one page, or only by search).

## Checks

`tests/live/ci1.mjs` (the data layer, three time zones) and `tests/live/react/ci1.mjs` (the screens). CI2: `tests/live/ci2.mjs` and
`tests/live/react/ci2.mjs`. MG1's rulings on CI2: `tests/live/mg1.mjs` (section F) and `tests/live/react/mg1.mjs` (zones D and E).

## FX1: one home radius, and the laptop hint

- **One number.** HR's Home radius (Settings, Check-in settings; `data/place-settings.js` `radius.home`, 100 m by default, 20 to 1000) is
  the only home radius. `data/locations-store.js` `homeRadiusM()` reads it (whole metres, in range) and `placesFor` uses it; 150 m
  (`HOME_RADIUS_M`, still exported) is only the fallback if the stored value can't be read. My locations' Permanent home card (the
  sentence "Check-ins count within N m of it" and the Radius row) reads the same function, so the card, HR's setting and the check
  agree. What changed: the card said 150 m and the old store judged homes at 150 m; both now follow HR's setting, so by default a home
  is judged at 100 m, not 150 m. No stored record was changed (a saved home keeps no radius of its own).
- **Laptop hint.** Under a rough-reading warning (a reading worse than 100 m) the Permanent home card and its change form show one
  plain line: "On a laptop the reading is often rough. Open Google Maps, right-click your place, copy the two numbers and paste them
  here." No link. The Temporary home form takes no reading (its place is saved at the first check-in), so it has no hint.
- Checks: `tests/live/fx1.mjs` (section C), `tests/live/react/fx1.mjs` (sections M and L).

## MG1: the CI2 rulings

Ruled after CI2 and built in MG1 (2026-12-08):

1. **My locations** has no Temporary home card. A temporary place is asked for instead (below); the permanent Home card shows only
   while no Home is saved. Requests and history stay readable on the page.
2. **IT** has no generic close (Cancel) on a location-change request: it ends by pinning the new point or asking for a capture, or is
   cancelled on its own page (`data/it-desk.js` refuses the generic close too).
3. **Nova** says "Check in on your dashboard." when someone hasn't checked in.
4. **Asking for a temporary place:** the check-in picker has a footer, "Need another place? Ask for a temporary place" (`places:request`),
   that opens the request page (`ui/Select.jsx` takes a `footer`: Tab moves into it, Esc closes the list; in the 412 sheet it follows the
   list). My locations has an "Ask for a temporary place" button with a line on how it works.
5. **My locations** is in the sidebar under Time & Attendance, after Attendance requests. It left the app's other pages and lost its back
   link; Find a page finds it once; the sidebar keeps its scroll. The request page keeps its back link (to My locations).

The other 13 choices in CI2's parking section stay as chosen. Who approves a temporary place or a location change is now the MG1 route
([approvals.md](approvals.md)).

## CI3 (TE1 part 0): the compact hero and the temporary home

Built in TE1 (2026-12-08).

**The hero**, on every role's dashboard: the greeting on one line; the role, the date and the chips on one line; the check-in card is the
shift on one line (its full words in a tooltip) with a **Late** chip, the picker and the ONE button side by side, and, once there are
sessions, a summary line ("N sessions, Xh Ym so far") whose chevron opens the day's timeline (closed at first, animated, keyboard
accessible: a button with `aria-expanded`; the closed part is inert). At most 210 px tall at 1280 with no session, 250 px with the
summary, 385 px at 412 (440 px with the page's own buttons under the greeting); nothing scrolls sideways. (Round C: 20 px more at every
size for the shift bar; at 412 the worked-time line and the status chip of Round B's banner had already passed the old 360.) The last check-out line moved inside the timeline. The page's own buttons (Export,
Add employee) sit under the greeting while the card shows, so the greeting is never cut short.

**The temporary home** (`data/saved-places.js` `setTemporaryHome`, `endTemporaryHome`, `currentTemporaryHome`):

1. HR's switch on the employee form reads "Work from home allowed (Home and Temporary home)"; both count as working from home.
2. **My locations, Set a temporary home** (only with the switch): a name, the start (today or later), the end (at most 180 days after it:
   HR's **Longest temporary home** setting, 1 to 365, in the check-in settings) and a reason. **No manager approval**: it is approved
   at once (origin "self"). One at a time (one on or still to come; an older request still waiting counts). It is never edited; **End**
   makes today its last day (one not started is cancelled).
3. It shows in **Check in from** only between its dates, as "Not saved yet, will be captured". The first check-in there captures it
   (50 m or better, 5 decimals) and HR's review card lists it, as for Home. Moving it later is a location change request.
4. The picker's footer reads "Need a PG or another place? Set a temporary home" (only with the switch) and opens the form.
5. Audited: `place-temporary-set`, `place-temporary-ended`. The request page keeps location changes only ("Ask for a change to a
   saved location"); the resolver's `places` kind reads **Location changes**.

**The MG1 rulings:** ESCALATION_FROM kept; My locations has no back link or breadcrumb; the old escalation sample card left as it is; the
inbox hides a chip whose count is 0 (All stays); the profiles show a Temporary home line only when one is on or to come. Every suite and
harness was run with the clock moved to 2026-12-14 (after the seed's items start to escalate): all pass, so no clock needed pinning.

Checks: `tests/live/ci3.mjs` (the data layer, three time zones) and `tests/live/react/ci3.mjs` (H the hero on every role at 1280 and
412, T the temporary home, R the rulings, X the review set, Z errors).

## CI2: several check-ins a day and saved places

Built in CI2 (2026-12-07). Additive on the data side: records made before CI2 are never rewritten, and the dump of the existing reads is
byte-identical in India time, UTC and Los Angeles.

### Sessions

A day record may carry `sessions[]`, oldest first:

| field | what |
|---|---|
| `in`, `out` | "HH:MM"; `out` is null while the session is open |
| `placeType` | `head`, `branch`, `client`, `home` or `temporary` |
| `placeRef`, `placeName` | `head`, `branch`, `office:<id>`, `home`, `temp:PL-n` or `visit:V-n`; the name as it read at the punch |
| `checkInSource`, `checkOutSource` | `manual`, `mobile`, `biometric`, `integration` |
| `lat`, `lng`, `outLat`, `outLng` | the reading rounded to 3 decimals (about 110 m); null when none |
| `accuracyM`, `outAccuracyM` | to the nearest 10 m |
| `distanceM`, `outDistanceM` | metres from the place, worked out from the **full-precision** reading, which is never stored |
| `radiusM`, `outsideByM` | the place's radius, and how far outside it (only when the mode flags it) |
| `deviceId`, `flags` | the device; `outside-place`, `no-location`, `place-rejected` and the device flags |

The record's own `checkIn` is the **first** in and `checkOut` the **last** out (null while a session is open), so every older reader keeps
working. A record with no `sessions` (every record made before CI2, and a stamp-less first check-in from the old site) reads as one session.
A client visit's own punches are mirrored as a session only on a day that already has a record (a visit-only day stays as it was).

### The adapter: hours, late and early leave

`data/day-sessions.js` (pure: no storage, no clock): `sessionsOf`, `openSessionOf`, `gapMinutes`, `sessionMinutes`, `daySummary`.

- **Worked** = the sum of the sessions; the gaps between them are not worked (nor overtime).
- **Late** is judged on the **first** check-in; **early leave** on the **last** check-out.

The consumers of hours, late and early leave, each through that rule:

| consumer | how |
|---|---|
| `data/attendance-store.js` (the old rules' day: `dayFor`, `monthFor`, the tables, payroll's attendance) | `minutesWorked` = first in to last out less `gapMinutes(record)`; late on `record.checkIn` (the first in); `day.sessions` from `daySummary` for a record that has them |
| `data/shift-engine.js` `classifyDay` (the shift rules' day, through `data/shift-days.js`, which passes `sessions`) | the gaps (shift-aware over midnight) are not worked; a gap already taken counts as the break; overtime excludes gaps after the shift's end; late on the first in, early on `checkOut` (the last out) |
| `data/check-in.js` `todaySessions` (the hero's Today timeline and total), `punchStatus` (the open session's own check-in), `missedCheckOut` (per session) | `daySummary`, `openSessionOf` |
| `data/attendance-requests.js` (a late-arrival fix per session), `app/src/ui/sessionsList.js` (the tables' sessions list) | `sessionsOf` |
| `data/night-fix.js` | unchanged: it reads `checkIn` / `checkOut`, which stay the first in and the last out |

### Punch rules

- No check-in while a session is open; no check-out without one.
- A second press within **60 s** of the last punch (same or next minute) is ignored, said in plain words; a visit punch the manager rejected
  doesn't count.
- At most **8 sessions** a day: HR's setting (1 to 20).
- The device limit and `attendance:mark` still apply to every session.
- A forgotten check-out uses the correction flow, per session (Attendance requests: "Which check-in?").
- The day is the **shift's day** (RS1): a night shift's sessions belong to the date it starts on, the time worked is the sum of the
  sessions (gaps not worked) and late is judged on the first check-in; a day shift is the calendar day as before. A session open 16 h
  (HR's setting) reads "Forgot to check out", read time only. See [regional-shifts.md](regional-shifts.md).

### Places

| type | offered when | radius | mode (default) |
|---|---|---|---|
| Head office, Branch office | the person's own office, plus the extra offices HR adds (Users, the user form) | each office's own, or HR's | Review (RT4a; Record before, and kept where it is stored) |
| Client visit | `visits:request` (CV1's rules, unchanged) | none | none |
| Home (one per person) | HR turned it on for them (audited) | 100 m | Review |
| Temporary place | asked by the employee, approved by the manager; only from its first to its last day | 100 m | Review |

- **Record** keeps the distance only; **Review** flags the session ("Outside the place by X m", or `no-location`); **Block** refuses a
  check-in outside the radius and (RT4a) a check-in with **no usable location** (missing, denied, or not a real position): "Turn on location
  to check in here, or ask for a regularisation.", with the link to Attendance requests on the card. A **check-out** was never refused, only
  flagged. **RD2-D:** a punch outside the radius or with no usable location is now refused in every mode, check-outs included. HR's Offices page shows one plain line for each mode (`MODE_WHAT` in `data/place-settings.js`).
- **Fresh data (RT4a):** offices start in **Review** (`DEFAULT_SETTINGS.mode.office`). Settings already stored are read as they are and are
  never rewritten, so an install that saved Record keeps Record.
- **Check where I am (RT4a):** a pin button in the check-in card's row, between the place picker and Check in (named "Check where I am" for
  screen readers and as its tooltip, so the card keeps TE1's compact height). Pressed by the person, never on its own: the location is read
  once and a line above the row says, in its colour, "Inside Head office, 40 m", "320 m outside Head office" (with what the mode will do),
  "Location off or not available", or that a home has no saved point yet. Nothing is stored. A Check in or Check out within 2 minutes
  (`WHERE_FRESH_MS`) uses that reading; later the press reads again. The privacy line: "Your location is read only on a press, to record your
  check-in." (`NOTICE_WHERE`; `placeCheck()` in `data/check-in.js`, `placeWhere()` in `data/saved-places.js`.)
- **The first check-in** at Home or a Temporary place saves its point: the reading must be good to **50 m** or better; the point is kept at
  **5 decimals**, marked a first capture, and waits for HR's check.
- **HR's check** (Team attendance, "New locations to check"): HR or an Admin confirms or rejects (with a reason); the manager sees their
  reports' read only. A rejection voids the place (its point is cleared; it is shown but can't be used) and flags every session that used it.
- **Nobody edits a saved place directly.** A point is written only by the first capture, by completing an approved change, or by IT / an Admin
  (`places:manage`), never for themselves; each waits for HR's check.

### Location change requests

The employee asks (Check-in place requests, `account/place-request.html`, a child of My locations) -> the manager approves in the Approvals
inbox (HR or an Admin for someone nobody manages) -> an IT desk request (`place-change`) opens -> IT pins the new point, or arms a capture at
the next check-in there for **7 days** (it then lapses: "ask again") -> the new point waits for HR's check. One open request per place. Each
step is in the audit trail (`place-change-requested`, `-approved`, `-rejected`, `place-changed`, `place-change-armed`, `place-captured`,
`place-confirmed`, `place-rejected`). HR may name one department whose people may also complete changes (from the request's own page).

### HR's settings

Offices page, "Check-in settings" (`users:edit`): the most sessions a day, the radius and mode per type, who completes location changes.
Saved and audited (`place-settings-changed`).

### The picker

`app/src/ui/Select.jsx`: a listbox button with arrows, Home / End, Page Up / Down, Enter, Esc and type-ahead (timed by the key event);
`aria-activedescendant`; each option's icon in its area colour, a hint line and a tick on the chosen one; `motion.css` entry; dark mode; a
bottom sheet at 412 px. The list is drawn on `document.body` (fixed, flipping up near the bottom), so a card can't clip it. Used by the
check-in picker; the other native selects are listed in the parking lot.

### Permissions

`places:request` and `places:approve` (everyone; approve works through the manager relation), `places:manage` (IT, the Admin): 142 -> 145
in 51 modules. See [rbac.md](rbac.md).

### Files (CI2)

| file | what |
|---|---|
| `assets/js/data/day-sessions.js` | the adapter (above) |
| `assets/js/data/saved-places.js` | Home and Temporary places, `judgePunch`, `saveCapture`, the review, `editPlace`, temporary places, change requests, the inbox's items |
| `assets/js/data/place-settings.js` | HR's settings, extra offices, `mayManagePlaces` |
| `assets/js/data/check-in.js` | the picker's choices with types and hints, sessions in `punchStatus` / `todaySessions`, the 60 s rule |
| `assets/js/data/attendance-store.js`, `shift-punch.js`, `direct-punch.js`, `shift-engine.js`, `shift-days.js` (additive) | sessions on write; the gaps in the hours |
| `assets/js/data/locations-store.js`, `it-desk.js`, `it-rules.js`, `audit-trail.js`, `attendance-requests.js`, `nova.js` (additive) | extra offices in `placesFor`; the `place-change` IT request; the audit kinds; a fix per session; Nova's wording |
| `app/src/ui/CheckInPanel.jsx`, `ui/Select.jsx`, `ui/places.jsx`, `ui/sessionsList.js`, `pages/PlaceRequest.jsx` | the hero, the picker, the review card, settings, extra offices, My places, the change panel, the request page |

### CI2 data shape (for a backend)

```
attendance record   { ..., checkIn (first in), checkOut (last out | null), sessions?: [session] }
session             { in, out|null, placeType, placeRef, placeName, checkInSource, checkOutSource, lat, lng, accuracyM, distanceM,
                      outLat, outLng, outAccuracyM, outDistanceM, radiusM, outsideByM, deviceId, flags[] }
"officeos:saved-places"   { version 1, nextPlace, nextChange, places: [place], changes: [change] }
place               { id "PL-n", userId, type "home"|"temporary", name, lat, lng (5 dp | null), accuracyM, state "pending"|"approved"|"saved"|
                      "voided"|"declined"|"cancelled", from, to, reason, managerId, stage, capturedAt,
                      review null | { how "first-capture"|"pinned", status "waiting"|"confirmed"|"rejected", at, by, note }, history[] }
change              { id "PC-n", userId, placeId, placeType, placeName, reason, status "waiting-manager"|"waiting-it"|"armed"|"done"|"rejected"|
                      "cancelled" (read as "expired" once armedUntil has passed), managerId, stage, itRequestId, armedUntil,
                      from {lat,lng}|null, to {lat,lng}|null, note, createdAt, history[] }
"officeos:place-settings" { version 1, maxSessions 8, radius { office null, home 100, temporary 100 }, mode { office "review" (RT4a; "record" before), home "review",
                      temporary "review" }, manageDepartment null, extras { "<userId>": [officeId] } }
```
