# Performance, part 2: manager review, calibration, results, 360, improvement plans, recommendations (PM2)

Built in PM2 (2026-12-14) on top of [performance-1.md](performance-1.md). Additive: no stored record is rewritten, `data/users.js` is unchanged
and the old static site is untouched. **No new permission** (167 in 64 modules): HR's part is `performance:manage`, which HR and the Admin hold.

**Files (`assets/js/data/`):** `manager-reviews.js`, `perf-stages.js` (dates, lock, release), `calibration.js`, `review-results.js` (results and
appeals), `peer-360.js`, `improvement-plans.js`, `pay-recommendations.js`. **Screens (`app/src/`):** `pages/Performance.jsx` with
`ui/managerreview.jsx`, `ui/calibration.jsx`, `ui/results.jsx`, `ui/peer360.jsx`, `ui/plans.jsx`, `ui/recommend.jsx`; `design/perf2.css`.
**Tests:** `tests/live/pm2.mjs` (3 time zones) and `tests/live/react/pm2.mjs`.

## Who sees what

"Manager" is the one who reviews the person (see below), or who led them when the manager review began. A manager further up is not one.

| | the person | their manager | a manager further up | HR (`performance:manage`) |
|---|---|---|---|---|
| self-review | their own | once submitted | no | from calibration, opened one by one, each opening audited |
| manager review, draft | no | its author only | no | no, and not that one exists |
| manager review, submitted | no | its author | no | from calibration |
| rating the manager gave | never | its author | no | from calibration |
| rating after calibration | the final one, after release | after the lock, with the reason of the last change | no | yes |
| calibration history | never | no | no | yes |
| result | after release | after release | no | yes |
| appeal | their own | yes | no | yes, never their own as HR |
| 360 | after release | after the window closes | no | after the window closes, in calibration |
| improvement plan | once HR approved it | yes | no | yes, never their own as HR |
| recommendation | **never** | after the lock | no | after the lock |

- **Further up:** totals of the teams below (My team, **Teams below yours**), never a name in them. Ratings only after the lock and only for a team
  with three rated people or more, because a smaller one would give a rating away.
- **HR about HR:** somebody who holds `performance:manage` is the person, never HR, in everything about themselves. Another holder acts.
- Colleagues and Finance see nothing of this part.

## Manager review

`?tab=team&review=<user>&cycle=<cycle>`, from the first to the last day of the cycle's manager phase.

- A rating and a comment for each competency and each approved goal, an overall rating, strengths, development areas, and "Ready for" (no change,
  promotion, role change, improvement plan to discuss). The person's submitted self-review is beside the form.
- The overall rating goes in the cycle's step: whole numbers, or halves or tenths when HR picks that on the cycle (`step`).
- **Who reviews:** the person's manager on the first day of the phase, read from the job history, so a later move doesn't change it. HR may set
  another people manager or someone in HR until the review is sent (audited). Nobody manages them: HR sets someone. Nobody reviews themselves.
- **States:** `draft` -> `submitted`. Submitting locks it. The person isn't told.
- HR sees how many are submitted. Before calibration it sees no names with a status.

## Calibration

`?tab=calibration`, for HR. **States of a cycle after the reviews** (worked out when read, the cycle's own record is untouched):

| state | from |
|---|---|
| dates set | HR sets the first and the last day, after the manager phase |
| reached | the first day has come and the manager phase is over |
| locked | HR locks it: ratings are read only |
| released | it is locked, and the release day came or HR released early |

- The board lists the submitted reviews with filters by department, reviewer and office, and draws the ratings as bars with the same numbers in a
  table beside them. A rating between two steps counts with the upper one from the half on (3.5 with 4).
- A rating changes only with a reason. The manager's own rating is never overwritten: each change is a row with from, to, reason, who and when.
- Unlocking needs a reason and is audited. After the release there is no unlock.

## Results

The release day is HR's; "Release now" does it early and can't be undone. Nothing is released before the lock, even when the day has come.

- The person reads: the final rating, the ratings and comments on competencies and goals, strengths, development areas, and a table comparing their
  own ratings, the 360 and the manager's. Nothing says that a rating was changed.
- They **acknowledge** it, and may **disagree** once a cycle in their own words.
- **Appeal:** `waiting` -> `kept` or `changed`, by HR with a reason the person reads. It goes straight to HR (kind `appeal`, 5 working days, then it
  is marked late). Whoever wrote the review doesn't decide it while another holder can.
- **Past reviews:** on My performance, on My profile, on the person's profile for the manager of each time and HR, and for a manager on My team
  (**Released reviews**).

## 360 feedback

HR turns it on for a cycle with two days. The person names up to 8 colleagues, and may add their reports and their manager; at least three people
besides the manager. Their manager approves the list or changes it (HR when nobody manages them), and HR may add someone. Only people on the approved
list are asked. The manager gets no form: their ratings come from the manager review, under their name.

**How it stays anonymous**

- Who answered is in a key of its own (`perf-360-responders`), read for one thing: so a person isn't asked twice.
- Nothing is shown before the window has closed, and a closed window never opens again: two readings would show who answered in between.
- Nothing is shown under **three answers** ("Not enough responses yet", without a number). An average needs three ratings of that competency.
- Comments are sorted by their words. No day, no order of arrival. The audit row names neither the person who answered nor the one it is about.

The responder key exists for an audit of the data itself. **It is readable by anybody who can open the browser's storage**, as all of this app's
data is until the backend holds it.

## Improvement plans

A reason, goals with a measure and a due day, checkpoints, the support offered, 30, 60 or 90 days.

| from | to | by |
|---|---|---|
| (none) | `proposed` | the direct manager |
| (none) | `active` | HR, which needs no approval |
| `proposed` | `active` or `declined` | HR; declining needs a reason (kind `pip`, 2 working days, then late) |
| `proposed` | `withdrawn` | whoever proposed it |
| `active` | `closed` (successful, extended, unsuccessful) | HR, with a reason |

- Approved after its first day, every date moves on by the same number of days.
- The person first hears of it when it is `active`: a section **Plan** on My performance. They acknowledge it and may add a note.
- The manager records a checkpoint from its day on. HR does it when nobody manages the person.
- A plan is in no search result (HR's neither), directory, calendar or reminder. The one report is a count.

## Recommendation

After the lock the reviewer may attach one to a person's review: no change, an increment, a promotion or a bonus, with a percent range or an amount,
and why. **States:** `sent` -> `approved`, `changed` (HR's own numbers beside the manager's) or `rejected`.

It is a record: no salary, payroll or job record is read or changed. Since PY1, whoever may propose a salary
(`salary:edit`: Finance) reads an increment or a promotion **after HR approved it**: the percents and who it is for, never the note or the reason, and never their own.
They can make a salary proposal from it, and an Admin decides that. Since PY2 an approved **bonus** is shown to Finance (`payroll:create`) the same way, and a one-time
item can be made from it. The person still never sees one. See [payroll-inputs.md](payroll-inputs.md).

## Inbox, bell, My to-do

- Appeals and proposed plans are in HR's inbox as "Appeal: name" and "Improvement plan: name", without their words, and open on Performance. Neither can
  be handed on in a delegation.
- The bell counts: reviews to write, 360 lists, 360 forms, results to read, answers to an appeal, a plan to acknowledge, recommendations.
- Open 1:1 actions show as one line with a count on My to-do, not in the bell.
- **Goals (changed from PM1):** once a goal has moved up to HR, the manager it left can't decide it any more.

## Reports

| report | who | rows |
|---|---|---|
| Rating distribution | HR, from calibration | a cycle and department, with how many people per rating |
| Review completion | HR by department; a manager their team, and the teams below as totals | submitted and not |
| 360 status | HR | lists sent and approved, answers asked for, answers |
| Appeals | HR | by state |
| Plans | HR | by state |

No report names a reviewed person or carries a word of a review, an answer, an appeal or a plan. The viewer's own is left out.

## Stores

All are version 1 and absent until the first save.

```
officeos:perf-manager-reviews  { version, next, reviewers { "<PC id>:<user id>": { id, by, at } }, list: [{ id "MR-n", cycleId, userId, reviewerId,
                                 managerId, competencies { id: { rating, comment } }, goals { id: { rating, comment } }, overall, strengths,
                                 development, readyFor none | promotion | role-change | pip, status, savedAt, submittedOn, submittedAt,
                                 history [{ at, by, what }] }] }
officeos:perf-calibration      { version, cycles { "<PC id>": { from, to, lockedAt, lockedBy, adjustments [{ id "AD-n", userId, from, to, reason, by,
                                 at }], history [{ at, by, what, note }] } } }
officeos:perf-releases         { version, next, cycles { "<PC id>": { releaseOn, releasedAt, releasedBy, history [{ at, by, what }], people
                                 { "<user id>": { ackAt, appeal { id "AP-n", on, at, note, status, rating, reason, decidedBy, decidedAt, seenAt }
                                 | null } } } } }
officeos:perf-360              { version, next, cycles { "<PC id>": { from, to, by, at } }, lists [{ id "PN-n", cycleId, userId, people [{ id, as
                                 peer | report | manager, by }], status waiting | approved, sentAt, decidedBy, decidedAt }], answers [{ id (random),
                                 listId, competencies { id: { rating, comment } } }] }
officeos:perf-360-responders   { version, map { "<answer id>": { by, at } } }
officeos:perf-plans            { version, next, list: [{ id "IP-n", userId, proposedBy, reason, support, days, startOn, endOn, goals [{ id, title,
                                 measure, due }], checkpoints [{ id, on, note, result on-track | needs-work | null, by, at }], status, requestedOn,
                                 requestedAt, decidedBy, decidedAt, decision, ackAt, personNote, outcome { result, reason, by, at } | null,
                                 history [{ at, by, what }] }] }
officeos:perf-recommendations  { version, next, list: [{ id "RC-n", cycleId, userId, by, kind none | increment | promotion | bonus, percentFrom,
                                 percentTo, amount, note, status, final { kind, percentFrom, percentTo, amount } | null, reason, decidedBy,
                                 decidedAt, savedAt, history [{ at, by, what }] }] }
officeos:perf-cycles           a cycle may carry step (0.5 or 0.1); absent means whole numbers
```

**Audit kinds (27):** ids and states only, never words and never a rating. They carry no person in `userId`, because that list is read by more
people than the review is. The one exception is `perf-self-review-opened`, which says whose self-review HR opened. `perf-` review-submitted,
reviewer-set, self-review-opened, calibration-dates, rating-calibrated, calibration-locked, calibration-unlocked, release-set, released,
result-acknowledged, appeal-sent, appeal-decided, 360-opened, 360-list-sent, 360-list-approved, 360-list-added, 360-answered, plan-proposed,
plan-started, plan-declined, plan-withdrawn, plan-acknowledged, plan-noted, plan-checkpoint, plan-closed, recommendation-sent,
recommendation-decided.

**For the backend:** this app checks these rules in the browser. A server has to apply the same scope when it answers. Three need care: who answered a
360 is never joined to an answer in any reply; the person's result is built field by field, without the calibration; a recommendation is never in an
answer to the person it is about.
