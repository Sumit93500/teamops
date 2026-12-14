# Engagement: pulse surveys, polls, recognition, suggestions, company events (EN1)

Built in EN1 (2026-12-14). Additive: no stored record is rewritten, `data/users.js` is unchanged and the old static site is untouched. **One new
permission**, `engagement:manage` (HR and the Admin, not overridable): 167 -> **168 in 65 modules** (Admin 163, HR 98, Finance 75, Employee 42,
IT 57). Everything else follows an audience or a relationship.

**Files (`assets/js/data/`):** `engagement-common.js`, `surveys.js`, `polls.js`, `company-values.js`, `recognition-wall.js`, `suggestions.js`,
`company-events.js`; `feedback.js` (a praise may name a company value). **Screens (`app/src/`):** `pages/Engagement.jsx` with `ui/surveys.jsx`,
`ui/polls.jsx`, `ui/suggestions.jsx`, `ui/events.jsx`; `pages/Recognition.jsx`; `design/en1.css`; `shell/en1Access.js`.
**Pages:** Recognition and Engagement, both under Main, for everyone signed in.
**Tests:** `tests/live/en1.mjs` (3 time zones) and `tests/live/react/en1.mjs`.

## Pulse surveys

HR writes a title, an introduction and up to 20 questions (rating 1 to 5, eNPS 0 to 10, yes/no, one choice, several choices, free text; each
optional or required), picks an audience (everyone, a department, an office) and the days it opens and closes. **States:** `draft` -> `open` ->
`closed`. A draft can be changed or deleted. A closed survey takes no answer and never opens again. "Opens later" and closing after the last
day are worked out when read.

A person answers once. Afterwards they see "You answered", never their text. A survey waiting for them is one counted line in the bell.

### Anonymity

Anonymous is the default. A survey that isn't anonymous says so on the form, and its results are still totals only.

- An answer has no user id and no time: only the survey's closing week, and a random id. The list is kept in id order.
- Who has answered is a list of its own. No read joins the two.
- A department or office is written on an answer only when at least 5 people of it are in the audience.
- No audit row is written for answering.
- Results exist for `engagement:manage` only, and only once the survey has closed. While it is open there is the overall count and rate.
- A group is shown from 5 answers. Smaller ones fold into "Other"; if "Other" would be 1 to 4, the smallest shown group joins it. The same rule
  holds question by question. Offices are offered only when every department and office cell is empty or 5 or more.
- A survey with fewer than 5 answers shows the count and "Not enough answers to protect privacy".
- Comments are sorted by their words. HR may hide one, by its words; its author is not recorded anywhere.

The results page draws bars with the same numbers in a table, the eNPS gauge, a comparison with the closed survey of the same title before it,
and "Close the loop": what HR will do, which the audience reads.

## Quick polls

One question, 2 to 8 choices, one or several answers, a closing day. `engagement:manage` polls any audience; a manager polls their own direct
reports ("My team"). One vote a person, changeable until it closes. Counts only, never a name, for anyone, the creator included. Counts show
once you have voted and 5 people have, or once the poll has closed. The dashboard shows one card: the latest open poll you haven't answered. The
bell doesn't repeat it.

## Company values and the recognition wall

Praise is given in one place only, Performance's **Give feedback** ([performance-1.md](performance-1.md)). Its "About" list also offers the
company values. HR keeps 3 to 8 values (name, colour, meaning); five are shipped as data and nothing is stored until HR saves.

**Recognition** shows public praise the receiver hasn't hidden, newest first, filtered by value and month, and "Most appreciated" (the five
with the most public praise in the month). Somebody who has hidden any praise is left out of that count. Your own tab lists what you received
and gave. The dashboard card stays the only place on the dashboard. Birthdays and anniversaries stay on the calendar.

## Suggestion box

Category (idea, workplace, safety, other), text, an optional file (checked by `checkFile`), anonymous or not. **States:** `open`, `planned`,
`done`, `declined` (declined needs a reply). HR may share a replied one on "You said, we did": the words and the reply, never the sender.

| | a named one | an anonymous one |
|---|---|---|
| stored | the sender's id and the day | no id; the week; the file renamed `attachment.<ext>`; a hash of the receipt code |
| who reads | the sender and `engagement:manage` | `engagement:manage`, and whoever holds the code |
| audit row when sent | yes, the id and state | none |

The receipt code is shown once and kept in the sender's own key, so their page can show HR's reply. A safety or harassment concern that needs
an investigation belongs in the helpdesk (Grievance); the form says so and links there.

## Company events

Title, description, start and end, place, audience, RSVP on or off, an optional number of places. **States:** `draft` -> `published` ->
`cancelled` (only a draft can be deleted). A person answers going, maybe or not going until it starts; "going" stops at the number of places.
They see their own answer and how many are going; HR sees the counts, not a list of names. The calendar has an **Events** layer; a cancelled
event stays, struck through, for those who had said they were going. There is no "Add to calendar".

## Reports

"Survey participation" (by department, no names; the overall count only while open) and "Engagement results" (closed surveys, the same group
rule). Both need `engagement:manage`.

## Stored keys (all `officeos:`, version 1)

| key | holds |
|---|---|
| `engagement-surveys` | `{ next, list: [{ id "SV-n", title, intro, questions, audience, openOn, closeOn, anonymous, status, week, createdBy, closedOn, closeLoop, hidden [{ q, text }] }] }` |
| `engagement-answers:<surveyId>` | `{ list: [{ id, week, dept, office, values, userId (not anonymous only) }] }` |
| `engagement-participation:<surveyId>` | `{ users: [userId] }` |
| `engagement-polls` | `{ next, list: [{ id "PL-n", question, options, multiple, closeOn, audience, createdBy, createdOn, closedOn }] }` |
| `engagement-poll-votes:<pollId>` | `{ votes: { userId: [optionId] } }` |
| `engagement-values` | `{ list: [{ id "v-n", name, color, meaning }], setBy }` |
| `engagement-suggestions` | `{ next, list: [{ id "SG-n", category, text, file, status, reply, repliedOn, shared, by and sentOn, or sentWeek and code }] }` |
| `engagement-receipts:<userId>` | `{ codes: [code] }` |
| `engagement-events` | `{ next, list: [{ id "EV-n", title, description, date, start, endDate, end, location, audience, rsvp, capacity, status, createdBy }] }` |
| `engagement-rsvps` | `{ map: { eventId: { userId: "yes" \| "maybe" \| "no" } } }` |

A praise record in `perf-feedback` gets `valueId` only when it names a value.

## For the backend

The browser's storage can be read by whoever holds the browser, so this is a demo of the rules, not their enforcement. A server must keep them:
never return participation beside answers, never log who sent an anonymous answer or suggestion (request logs included), apply the group rule
before anything leaves the server, and never return a poll's voters.
