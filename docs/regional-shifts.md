# Regional shifts and overtime (RS1)

Built in RS1 (2026-12-11). Additive: no stored record is rewritten, SH1's shift engine, check-in and overtime approval are unchanged, pay
is unchanged (since PY1 payroll can pay the approved minutes at these rates, off until Finance turns it on: [payroll-inputs.md](payroll-inputs.md)), and the old static site is untouched. No new permission (160 in 58 modules).

**Files:** `assets/js/data/region-settings.js` (the region packs and which office uses which), `assets/js/data/overtime.js` (regular and
overtime minutes and the day's flags, read only), `assets/js/data/day-sessions.js` (new exports: `MAX_SESSION_MIN`, `sessionSpans`,
`shiftDaySummary`, `forgotCheckOut`), `audit-trail.js` (the kind `region-settings-changed`), `export-records.js` (five trailing columns).
Screens: `app/src/ui/regions.jsx` (the "Regions and overtime" card on the Shifts page), `app/src/ui/overtime.js` (the overtime cell and
the flag chips), `app/src/design/rs1.css`, `MyAttendance.jsx`, `TeamAttendance.jsx`. Tests: `tests/live/rs1.mjs` (3 time zones; 14
mutants, all caught), the React harness `tests/live/react/rs1.mjs`.

## The shift-day

A day belongs to its **shift's start date** (this was already SH1's rule for night shifts, and RS1 checks it again through the
dashboard's own punch):

- A night shift (22:00 to 07:00) checked in on Thu 10 Dec at 22:05 and out on Fri 11 Dec at 06:58 is **one day, 10 Dec**: the check-out
  closes the 10th's session and nothing is opened for the 11th. My attendance shows it as one row, "Thu, 10 Dec (night)".
- **Several sessions** in one shift-day (a break in the night: out 02:00, back 02:30, out 08:10) are sessions of the same start date. The
  time worked is the **sum of the sessions**; the gaps between them are not worked. Late is judged on the **first** check-in only.
- **A check-in into the next shift-day while the previous session is open** is refused, "You're checked in for Wednesday's Night shift:
  check out first.", while the open night can still be checked out (until 4 h after its end, SH1's window). After that window the old
  day is SH1's "incomplete" (HR completes it) and the next check-in is allowed: refusing longer would lock the person out.
- **Forgot to check out:** a session still open **16 h** after its check-in (HR's setting "Longest session", 4 to 24 h) shows "Forgot to
  check out" on the day. Read time only: nothing is closed or written, and it never blocks the next check-in.
- A day shift is the calendar day exactly as before.

`shiftDaySummary(record, shape)` reads a record on its shift-day: each session's in and out as minutes from the start date's midnight (a
night's first check-in before the shift opens is the next morning; each later time rolls forward), and returns `{ spans, count,
workedMinutes (closed sessions only), gapMinutes, longestGap, firstInRel, lastOutRel, open }`.

## Region packs

A **pack** is one region's overtime and rest rules. Three are built in. They are **editable defaults, not legal advice** (the card says
so): HR checks them against their contracts and the local law.

| | India | UK | US |
|---|---|---|---|
| weekly off | Sunday | Saturday, Sunday | Saturday, Sunday |
| overtime after | the shift's own length (a day) | the shift's own length (a day) | 40 h in the week (no daily overtime) |
| smallest overtime counted | 30 min | 30 min | 0 |
| rate: working day / weekly off / holiday | 2 / 2 / 2 | 1 / 1 / 1 | 1.5 / 1.5 / 1 |
| rest between shifts | none | 11 h (a flag) | none |
| break | none | 20 min after 6 h (a flag) | none |
| daily maximum | none | none | none |
| weekly maximum | 48 h (a flag) | 48 h (a flag) | none |

**An office with no pack uses India.** A person's office on a date is the office named by their Work location on that date
(`employmentOn`), else the office they check in at (`officeIdOf`: the head office by default).

**The card "Regions and overtime"** (Shifts page, `shifts:manage`: HR and the Admin): each office with a pack choice; each pack's rules in
words, Edit (a form: name, weekly off, the minute fields, the three rates) and Reset to default (asks first); the longest session in
hours. Checks: whole minutes in each field's range (daily overtime 60 to 1440, weekly 600 to 6000, smallest 0 to 240, rest 60 to 1440,
break due after 60 to 720, break 5 to 120, maxima 60 to 1440 and 600 to 6000), a daily OR a weekly threshold (not both), a break rule
with both its numbers, rates 1 to 4 (up to two decimals), at least one working day, a name of 2 to 40 characters. Every change is audited
(`region-settings-changed`, "Region and overtime rules changed").

## Overtime of a day

`overtimeFor(userId, date)` reads one shift-day; nothing is written.

- **kind:** a closed company holiday is `holiday`; the pack's weekly off is `weeklyOff`; else `weekday`.
- **weekday:** overtime is the time worked above the daily threshold (the pack's `dailyOtAfterMin`, else the shift's own length). A pack
  with a weekly threshold and no daily one (US) counts the week (Monday to Sunday): a day's overtime is the part of the week's weekday
  minutes above the threshold that the day adds.
- **weekly off and holiday:** every worked minute is overtime.
- **smallest overtime:** overtime under `minOtMin` is 0 (30 min counts, 29 doesn't).
- **rate:** the pack's rate for the kind. `regularMin` = worked - overtime.
- **approvedMin:** the part covered by an **approved** SH1 overtime decision for that date (min of the two); 0 without one.
- **flags** (never blocking): "Forgot to check out" (danger), "Less than 11 h rest" (from the previous shift-day's last check-out to this
  one's first check-in), "Break not taken" (worked more than the break's due time with no gap of the break's length and no scheduled
  break that long), "Over the daily maximum", "Over the weekly maximum" (the week's worked minutes so far).

SH1's own overtime (the approval card, `overtimeOf`) is unchanged; RS1's number is shown beside the rules that made it.

## The screens

- **My attendance:** the Overtime column shows the overtime with its rate ("45m ×2"), the approved part and the regular time; the flags
  are chips beside the status; a night shift reads "Thu, 10 Dec (night)". On a phone a flagged day puts its status and chips on their own
  line.
- **Team attendance** (and HR's view of it): the Overtime column and the flag chips.
- **Exports** gain trailing columns only, every old column unchanged and first: Team attendance's file (after its last old column,
  "Flagged") and the Attendance record export (Export data) each add "Regular hours", "Overtime (region rules)", "Overtime rate",
  "Overtime approved", "Overtime flags". The old Overtime column keeps SH1's
  number.

## RS1 data shape (for the backend)

**Store** `officeos:region-settings` (absent until HR changes something; removed again when everything is back to the defaults):

```
{ version: 1,
  offices: { "<officeId>": "india" | "uk" | "us" },      // only offices NOT on India
  packs:   { "<packId>": pack },                           // only packs HR edited (whole), never a default
  maxSessionMin?: 240..1440,                               // only when not 960
  setBy: "<userId>", setAt: "<ISO time>" }
pack = { name, weeklyOff: [0..6], dailyOtAfterMin: n|null, weeklyOtAfterMin: n|null, minOtMin: n,
         otRate: { weekday, weeklyOff, holiday }, dailyRestMin: n|null, breakAfterMin: n|null, breakMin: n|null,
         maxDailyMin: n|null, weeklyMaxMin: n|null }      // minutes; rates 1..4
```

No attendance record changes shape: a shift-day is the record of its start date (`attendance` records as SH1 / CI2 write them, with
`sessions[]`).

**Functions** (all read only):

- `packOn(userId, date)` -> `{ id, officeId, ...pack }`; `officePack(officeId)` -> pack id (India when none); `maxSessionMin()` -> minutes.
- `overtimeFor(userId, date, { now }?)` -> `{ date, kind, workedMin, regularMin, overtimeMin, rate, approvedMin, flags: [{ key, label,
  tone }], night, sessions, open, packId, packName, shiftName, officeId, userId, firstInAbs, lastOutAbs, weekRegularAfter,
  weekWorkedAfter }` or null (unknown person or date).
- `overtimeForRange(userId, from, to, { now }?)` -> [day]; `overtimeForWeek(userId, weekStart, { now }?)` -> `{ userId, weekStart,
  weekEnd, days, workedMin, regularMin, overtimeMin, approvedMin, flags }` (Monday to Sunday).
- `overtimeOfDay(input)` is the pure rule (no storage, no clock).
- Flag keys: `forgot`, `rest`, `break`, `daily-max`, `weekly-max`.
- Writes (`shifts:manage`): `setOfficePack(actor, officeId, packId)`, `setPack(actor, packId, fields)`, `resetPack(actor, packId)`,
  `setMaxSessionHours(actor, hours)`; each returns `{ ok }` or `{ ok: false, error, field? }` and logs `region-settings-changed`.

**Permissions:** none added; `shifts:manage` (HR, the Admin) manages the packs. 160 permissions in 58 modules.
