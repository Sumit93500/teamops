# Performance, part 1: cycles, goals, 1:1s, feedback and self-reviews (PM1)

Built in PM1 (2026-12-12). Additive: no stored record is rewritten, `data/users.js` is unchanged and the old static site is untouched. One new
permission (167 in 64 modules): `performance:manage`, held by HR and the Admin, not overridable. Admin 162, HR 97, Finance 75, Employee 42, IT 57.
Everything else follows the relation: the person, and the manager they report to directly (`data/reporting.js` `managerOf`).

**Files (`assets/js/data/`):** `perf-cycles.js`, `perf-goals.js`, `one-on-ones.js`, `feedback.js`, `self-reviews.js`. **Screens (`app/src/`):**
`pages/Performance.jsx`; `ui/performance.jsx`, `ui/oneonones.jsx`, `ui/feedback.jsx`, `ui/selfreview.jsx`; `data/perfNews.js` (the bell's
counts); `shell/pm1Access.js`; `design/perf.css`. **Tests:** `tests/live/pm1.mjs` (3 time zones) and `tests/live/react/pm1.mjs`.

## The page

`performance/performance.html`, in the People group, open to everyone signed in.

| tab | who | what |
|---|---|---|
| My performance | everyone | Goals, Self-review, 1:1s, Feedback (`?section=`) |
| My team | someone with direct reports | a card a person, one person's goals and review (`?tab=team&person=`), team goals, feedback shared with them |
| Cycles | `performance:manage` | the cycles, company goals, the people in a cycle (`?tab=cycles&cycle=`) |

Links used elsewhere: `?goal=PG-n` opens one goal, `?section=ones&one=OO-n` one 1:1.

## HR and the Admin

Both hold `performance:manage` and may do the same: write cycles and company goals, read sent goals, read where each self-review stands, let one
be reopened, run the three reports. Neither reads a private note, a 1:1, private feedback or the content of a self-review, unless they are a
party to it or the person's direct manager. From calibration on they may open a submitted self-review, each opening audited (PM2).

## Cycles

Name, first and last day, four phases one after the other (goal setting, self-review, manager review, results), a scale of five ratings whose
names HR may change, 1 to 12 competencies (six are shipped), who is included (`data/audience.js`: everyone, a department, an office).

**States:** `draft` -> `open` -> `closed`. A draft may be deleted. Once open, who is included and the competencies stay as they are; the name,
the dates and the ratings' names may still change. Closed is read only, and so is everything inside it.

- Who is in a cycle is worked out when read: active, in the audience, and joined by that day.
- Two open cycles whose periods overlap can't share a person: opening the second is refused.
- Someone who joins after goal setting began gets 30 days from joining, inside the cycle.
- What happens in the manager review and results phases: [performance-2.md](performance-2.md). HR may let ratings go in halves or tenths (`step`, PM2).

## Goals

**Types:** company (`performance:manage`; everyone reads them), team (a manager; their direct reports read them), individual (the person). A goal
may be aligned to a company goal, an individual one also to the team's; the page draws them as a tree.

**Measure:** a number with a unit, yes or no, or judged in percent. **Weight:** 1 to 100. A person's weights should make 100: a warning while
goal setting is open, refused above 100 once it has closed.

**States of an individual goal**

| from | to | by |
|---|---|---|
| `draft` | `waiting` | the person sends it |
| `waiting` | `approved` | the approver |
| `waiting` | `draft` | the approver asks for changes with a comment, or the person takes it back |
| `waiting` with a suggestion | `approved` as changed, or `waiting` as it was | the person agrees or declines |
| `approved` | `waiting` | the person changes it while goal setting is open |
| `approved` | `completed` | progress at 100%: the person or their manager |
| `draft`, `waiting`, `approved` | `dropped` | the person while goal setting is open; the manager an approved goal, with a reason |

Company and team goals are `approved` at once.

- The approver comes from `data/approvers.js`, kind `goal`, 3 working days (see [approvals.md](approvals.md)). Nobody decides their own goal.
  Once it has moved up to HR, the manager it left can't decide it any more (PM2).
- After goal setting closes only the direct manager changes a goal, with a reason kept in its history. HR does it when nobody manages the person.
- Progress is written by the person: a day, a value, a note, an optional file (PDF, JPG or PNG up to 1 MB, through `checkFile`), and how it
  feels to them. The manager comments.

**Who reads an individual goal:** the person, their direct manager, `performance:manage`, and the approver while it waits (a delegate, or one
step up). Never a peer, never the manager's manager. A draft that isn't sent is the person's alone.

**The colour** is worked out when read and never stored. `p` is the progress in percent, `e` the percent of the time from the start to the due day
that has gone.

| measure | on track | at risk | behind |
|---|---|---|---|
| number, judged | `e - p` up to 10 | up to 25 | more, or past the due day |
| yes or no | `e` below 75 | 75 and over | past the due day |

At 100% it is on track. What the person says in an update is shown as their words and never decides the colour.

## 1:1s

Between a manager and a direct report: agenda, notes both read, actions with an owner and a due day, a next day, and how often (weekly,
fortnightly, monthly). **States:** `planned` -> `held` or `cancelled`.

- Only the two people read one. `performance:manage` reads who and which day for those held, nothing else.
- **Private notes** are in a key of their own for each person, `officeos:perf-private:<userId>`. The shared record never holds them, only
  their author reads them, and no audit row says that one exists.

## Feedback

Praise or constructive, with a competency as a tag, from anyone active to anyone active. The receiver always sees who wrote it.

| the giver picks | who reads it |
|---|---|
| Only the person | the giver and the receiver |
| The person and their manager | also the receiver's manager at that time, while they still manage them |
| Public praise (praise only) | everyone, until the person it is about hides it |

HR reads no private feedback. The audit rows name neither the receiver nor the words. A person may ask a colleague for feedback; the colleague
answers or declines.

The latest three public praises are on the dashboards' **Recognition** card; all of them are on the Recognition page ([engagement.md](engagement.md),
EN1), where a praise may name a company value. The bell shows a count only.

## Self-review

A rating and a comment for each competency and each approved goal, an overall comment and "What I want to grow in". **States:** `draft` ->
`submitted` -> (reopened) `draft`.

- Written during the self-review phase, or after it when reopened. A draft is the person's alone. Submitting locks it; the direct manager reads
  it from then. `performance:manage` reads the status only, until calibration (PM2). The form says so before the person submits.
- To change a submitted one the person asks with a reason; the manager or `performance:manage` allows or declines. It waits in the manager's
  inbox (HR's when nobody manages the person). Every step is audited.

## Reminders, inbox and bell

- `data/reminders.js`: **1:1 due** for the manager (the last one held is older than how often the pair chose) and **Self-review due** for the
  person (from 7 days before the phase ends until it is submitted). Both are worked out when read.
- The inbox and the bell list goals and reopening asks once each; they are decided on the goal or the review, not on the card.

## Reports

| report | who | rows |
|---|---|---|
| Goal progress by team | `performance:manage`; a manager their team | a person, with counts by colour |
| Self-review completion | `performance:manage` | a cycle and department, with counts by status |
| 1:1 cadence | `performance:manage` by department; a manager by person | held, and due |

None carries a goal's title, a note or a review's text.

## Stores

All are version 1 and absent until the first save.

```
officeos:perf-cycles             { version, next, list: [{ id "PC-n", name, start, end, phases { goals, self, manager, results: { from, to } },
                                   scale [{ value 1-5, label }], competencies [{ id, name, description }], audience, status, createdBy, createdAt,
                                   openedAt, closedAt, history [{ at, by, what }] }] }
officeos:perf-goals              { version, next, list: [{ id "PG-n", cycleId, type, ownerId, title, description, weight, measure { kind, target?, unit? },
                                   startOn, dueOn, alignedTo, status, submittedOn, submittedAt, decidedBy, proposal { by, at, note, values } | null,
                                   updates [{ id, on, at, by, value, note, says, attachment }], comments [{ id, by, at, text }],
                                   history [{ at, by, what, note }], createdAt }] }
officeos:perf-oneonones          { version, next, list: [{ id "OO-n", managerId, reportId, on, status, cadence, agenda [{ id, by, text }], notes, notesBy,
                                   notesAt, actions [{ id, title, ownerId, due, done, doneAt, by }], nextOn, createdBy, createdAt, heldAt }] }
officeos:perf-private:<userId>   { version, notes { "<1:1 id>": { text, at } } }
officeos:perf-feedback           { version, next, list: [{ id "FB-n", from, to, kind, tag, text, visibility person | manager | public, managerId, at, readAt,
                                   hidden, requestId }] }
officeos:perf-feedback-requests  { version, next, list: [{ id "FR-n", from, to, about, at, status open | answered | declined, feedbackId, answeredAt }] }
officeos:perf-self-reviews       { version, next, list: [{ id "SR-n", cycleId, userId, competencies { id: { rating, comment } }, goals { id: { rating,
                                   comment } }, overall, grow, status, savedAt, submittedOn, submittedAt, reopen { at, reason } | null, reopened,
                                   history [{ at, by, what }] }] }
```

**Audit kinds (27):** ids and states only, never words. `perf-cycle-` saved, opened, closed; `goal-` saved, sent, approved, changes-asked,
change-suggested, change-answered, changed-by-manager, progress, commented, completed, dropped; `oneonone-` planned, action, held, cancelled;
`feedback-` given, hidden, requested, declined; `self-review-` saved, submitted, reopen-asked, reopened, reopen-declined.

**For the backend:** this app checks the rules above in the browser, over data the browser holds. A server has to apply the same scope when it
answers: private notes only to their author, 1:1s to the two people, feedback by the visibility the giver picked, self-reviews by status and relation.

## Part 2

The manager's rating, calibration, results, anonymous 360 feedback, improvement plans and recommendations: [performance-2.md](performance-2.md).
