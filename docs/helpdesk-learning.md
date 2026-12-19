# HR helpdesk, knowledge base and learning (HD1)

Built in HD1 (2026-12-12). Additive: no stored record is rewritten, `data/users.js` is unchanged and the old static site is untouched. Three new
permissions (166 in 63 modules): `helpdesk:manage`, `helpdesk:grievances`, `learning:manage`. HR holds all three. The Admin holds
`helpdesk:manage` and `learning:manage` but **not** `helpdesk:grievances` (the brief gives grievances to HR only; privacy is the safer reading).
None is overridable. Admin 161, HR 96, Finance 75, Employee 42, IT 57.

**Files (`assets/js/data/`):** `helpdesk.js`, `knowledge.js`, `learning.js`. **Screens (`app/src/`):** `pages/Ticket.jsx`,
`HelpdeskQueue.jsx`, `Learning.jsx`; `ui/helpdesk.jsx`, `ui/knowledge.jsx`, `ui/learning.jsx`; `shell/hd1Access.js`; `design/hd1.css`.
**Tests:** `tests/live/hd1.mjs` (3 time zones) and `tests/live/react/hd1.mjs`.

## Who may open what

| page | URL | who |
|---|---|---|
| My tickets | My requests, the Helpdesk tab (`requests/my-requests.html?tab=helpdesk`) | every person, their own |
| One ticket | `helpdesk/ticket.html?id=` | its raiser; `helpdesk:manage` (a grievance also needs `helpdesk:grievances`) |
| Helpdesk queue | `helpdesk/queue.html` | `helpdesk:manage` |
| Help | `help/help.html` | everyone signed in; writing articles needs `helpdesk:manage` |
| Learning | `learning/learning.html` | everyone signed in; Team tab: a manager or `learning:manage`; Manage tab: `learning:manage` |

## Helpdesk

Categories: Payslip and pay, Letters and documents, Leave and attendance, Policy question, Benefits, Grievance, Other. Priority low, normal,
urgent. Attachment: PDF, JPG or PNG up to 1 MB.

**States:** `open` -> `in-progress` (assigned or answered) <-> `waiting` (HR waits for the requester) -> `resolved` (needs a resolution text) ->
`closed`. `withdrawn` only from `open`, by the requester. `closed` is never stored: a resolved ticket reads closed more than 7 days after it
was resolved. Within those 7 days the requester may reopen it (back to `in-progress` or `open`; the rating goes).

**Rules**

- Due day: the category's working days (weekends and company holidays not counted) from the day it was raised, copied onto the ticket. Overdue
  is worked out when read: after the due day, for any ticket not resolved or withdrawn, waiting ones included. No email.
- Nobody works their own ticket (assign, note, resolve).
- Internal notes are read by HR only.
- A grievance is seen only by its raiser and `helpdesk:grievances`: not in the queue, counts, search, reports or bell of anyone else.
- Anonymous: the record keeps the requester; every read by somebody else (queue, ticket, search, inbox, card, bell) says "Anonymous", and the
  audit row has no actor or subject. The form says so.
- Rating 1 to 5 with a comment, once, on a resolved or closed ticket; HR sees the average.
- Bell: one unread line per ticket per person. A ticket already waiting on the person shows as the waiting item only.

**Ticket ids (FT1):** stored as they always were, `HD-n`, from a counter that is never reused (a withdrawn ticket keeps its id). Shown as
**HD-0042** everywhere: the queue, My requests, the ticket page (with a **Copy id** button), the bell, the inbox, the dashboard, the search and
the toasts. `?id=HD-0042` opens HD-42. The queue's search and the header search find a ticket by HD-0042, HD-42, hd-42, #42, 42 or 0042
(`ticketLabel`, `ticketIdFrom` in `assets/js/data/helpdesk.js`). The audit log keeps the stored id.

**Salary tickets (FT1):** a NEW ticket in Payslip and pay may say what is wrong (Wrong amount, Missing allowance, Wrong deduction, Late payment,
Tax/TDS query, Arrears, Other) and which payslip, chosen from the person's OWN payslips and kept as a month key: `salary { reason, month }`, only
on such tickets; older tickets are unchanged. The ticket shows both; **Open the payslip** opens it read only for the requester
(`payslip:view-own`) or a handler who already has `payslips:view`, never on an anonymous ticket for anyone else. The queue has a **Salary**
chip (Payslip and pay only) with a filter by what is wrong. No new permission.

## Knowledge base

Plain text articles (no HTML), with links and line breaks, tags, published or draft. While a ticket subject is typed, up to 3 published articles
that share words are offered. "This solved it" raises no ticket and is counted once per person and subject; HR sees the total.

## Learning

Courses (title, category, description, hours, kind self-study link / classroom / external, link, certificate required, valid for N months,
active). HR assigns a course to a person, a department, an office or everyone, with a due date (today or later) and "mandatory". Audience
assignments follow who is in the audience when read, so a joiner gets them.

**States per person and course:** assigned (To do) -> in progress -> submitted (waiting for HR) -> done -> lapsed (validity over). Overdue is
worked out when read. A certificate-required course needs the file both to submit and for HR to record it done. Nobody confirms or records their
own course. Managers see their direct reports' mandatory training, read only. A certificate opens for its owner and `learning:manage`.

**Renewal:** 30 days before a done course lapses, the CH1 reminders show it to the person and to `reminders:manage`.

## Reports

- **Helpdesk summary** (`helpdesk:manage`): by category, tickets, open, overdue, resolved, days to resolve, satisfaction. Grievances only for
  `helpdesk:grievances`.
- **Training status** (`learning:manage`; a manager their own team): assigned, done, overdue by course and department.
- **Tickets by category, age and SLA** and **Salary tickets by sub-reason** (FT1, `helpdesk:manage`): counts only, no names; Grievances only for
  `helpdesk:grievances`. See [ft1-gaps.md](ft1-gaps.md).

## Two layout fixes

- Nova's button: every page ends 108 px above the bottom (`design/shell.css`), so the last row's buttons are never under it.
- My requests' tabs on a phone are one row that scrolls, faded on the side with more, with the open tab scrolled into view (`design/hd1.css`).

## Stores (all `officeos:` prefix, `version: 1`)

| key | holds |
|---|---|
| `helpdesk-tickets` | `next`, `nextNotice`, `list` of tickets, `notices` (bell lines) |
| `helpdesk-settings` | `dueDays` by category, `canned` replies, `nextCanned` |
| `kb-articles` | `next`, `list` |
| `kb-deflected` | `list` of `{userId, key, articleId, at}` |
| `courses` | `next`, `list` |
| `course-assignments` | `next`, `list` |
| `training-records` | `next`, `list` |

```
ticket     { id "HD-n", userId, anonymous, category, subject, description, priority, status open|in-progress|waiting|resolved|withdrawn,
             assigneeId, attachment {name,mime,size,data}|null, dueDays, createdOn, createdAt, resolution, resolvedOn, resolvedAt, resolvedBy,
             rating {score,comment,at}|null, comments [{id,by,at,text}], notes [{id,by,at,text,internal:true}], history [{at,by,what}] }
notice     { id "HN-n", personId, ticketId, kind reply|assigned|resolved, at, readAt }
canned     { id "CR-n", title, text }
article    { id "KB-n", title, category, body, tags [], status published|draft, updatedOn, updatedBy }
course     { id "CO-n", title, category, description, hours, kind self|classroom|external, link, certificate, validMonths|null, active }
assignment { id "CA-n", courseId, target "user:<id>"|"everyone"|department code|"office:<id>", dueOn, mandatory, by, at, cancelled }
record     { id "TR-n", userId, courseId, status in-progress|submitted|done, startedOn, submittedOn, completedOn, validUntil,
             certificate file|null, confirmedBy }
```

**Audit kinds** (ids and states only, never the words): `helpdesk-ticket-raised`, `helpdesk-reply`, `helpdesk-note`, `helpdesk-assigned`,
`helpdesk-status-changed`, `helpdesk-changed`, `helpdesk-resolved`, `helpdesk-reopened`, `helpdesk-withdrawn`, `helpdesk-rated`,
`helpdesk-settings-changed`, `kb-article-saved`, `course-saved`, `course-assigned`, `course-assignment-cancelled`, `training-started`,
`training-submitted`, `training-completed`.

## Not built (parked)

Grades and quizzes, external platform tracking, training requests with approval and budget, anonymous feedback, skill gaps, email.
