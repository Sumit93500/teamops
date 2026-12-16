# Recruitment (RC1)

Built 2026-12-15. A manager asks for an opening, HR runs the candidates through it, and an accepted offer becomes a joiner draft that HR turns
into an employee. One new permission: `recruitment:manage` (HR, Admin), 169 in 65 modules.

## Who

Only recruiters hold a permission. Everyone else gets in by what they are to the record, worked out each time it is read.

| person | how | what they read |
|---|---|---|
| recruiter | `recruitment:manage` | everything here |
| hiring manager | asked for the opening | their openings, the candidates on them (that application only), the interviews, the submitted scorecards, the offer **without the pay** |
| interviewer | on a panel that isn't cancelled | the candidate's name, current role and company, experience and resume, and their own interviews; no e-mail, phone, notes, tags, stage or outcome |
| referrer | referred someone | the name they typed, the opening, and one of four words |
| Finance | `budgets:manage` | openings with their budget; offers with the pay and the candidate's **number** instead of the name |
| anyone else | signed in | open positions without the budget, the reason or who is replaced |

`relationTo(viewerId, candidate)` in `data/rec-store.js` is the one scope rule for a candidate. The pages, the header search's **Candidates**
group, the calendar and the bell all go through it. A candidate is never in the directory, the org chart, the employee search or a report.

## Openings

`data/rec-requisitions.js`. Anyone who manages people can ask. An opening has a designation, department, office, headcount, employment type,
level (optional), reason, start date, job description, skills and an optional yearly budget (lowest and highest).

- **States:** `draft -> waiting-manager -> waiting-hr -> waiting-finance -> approved <-> on-hold -> closed`, or `rejected`. `filled` is worked
  out (hires reach the headcount) and never stored.
- **Route:** the requester's own manager through the resolver (kind `requisition`, 3 working days, delegation, escalation and the Admin's
  workflow rules), then HR (`recruitment:manage`), then Finance (`budgets:manage`). With nobody above them HR decides that stage and it goes on
  to Finance. Nobody decides their own at any stage.
- **Budget:** read by the requester, recruiters, Finance and whoever decides or decided it. Nobody else, anywhere.
- **Replacement** names someone who has left or whose resignation is approved ([onboarding-exit-documents.md](onboarding-exit-documents.md)).

## Candidates

`data/rec-candidates.js`. Added by a recruiter, or by a referral. One candidate can be on several openings; each application has its own stage.

- **Stages:** Applied, Screening, Interview, Offer, Hired; or Rejected or Withdrawn. The order is fixed; HR may change the five words.
- **Only recruiters move someone.** Rejected needs a reason from the list ("Other" needs words). Hired needs an accepted offer and a free place.
  While an offer is in progress nobody moves them. Every move keeps who, when, from, to and why.
- **Board and table** show the same list. The board is columns you can drag between; each card also has a **Move** button, which is the keyboard
  and phone way. On a phone it is a list, stage by stage.
- **The same e-mail again** is a warning that names the other record. Saving anyway keeps both, with an optional note. Nothing is merged.
- **Resume:** PDF, JPG or PNG, 1 MB at most (`checkFile`), under its own key, so a list never carries the file.
- **Keeping records:** when every application has ended without a hire, the record is kept for the months HR set (12 to start with, 1 to 60), then
  reads **To purge**. Nothing is deleted here. The server must do the deleting.

## Interviews

`data/rec-interviews.js`. A recruiter schedules a round for someone in the Interview stage: name, how, day, time, length, place or link, and 1 to 5
active people. Whoever referred the candidate can't be on the panel. Moving or cancelling one needs a reason and stops once a scorecard or an
outcome is in. It is on the calendar (layer **Interviews**) of the panel and of recruiters, nobody else, and the panel hears about it in the bell.

**Scorecards are blind.** From the start time each panelist rates HR's questions from 1 to 5, recommends (strong hire, hire, hold, no hire) and
comments.

- A panelist reads nobody's scorecard until their own is in. That holds for a recruiter or the hiring manager too when they are on the panel.
  They see how many are in, and who is still to send theirs.
- A submitted scorecard is locked. A correction is a new revision with its reason; the first one stays and can be read.
- A scorecard keeps the questions' words as they were when it was filled in.

The hiring manager or a recruiter records the round's outcome (goes forward, on hold, doesn't go forward) with a reason. It doesn't move the
candidate.

## Offers

`data/rec-offers.js`. A recruiter prepares one for someone in the Offer stage: designation, department, office, joining date, yearly pay, a note
about the pay and a letter template of the Offer kind ([core-hr.md](core-hr.md)).

- **States:** `waiting-hr -> waiting-finance -> ready -> sent -> accepted | declined | expired`; or `rejected`, or `cancelled`. Declined needs a reason.
- **Route:** HR, never whoever prepared it, then Finance. Kind `offer`, 2 working days, fixed: it can't be handed on or moved up.
- **The pay** is under its own key, `rec-offer-comp:<offerId>`, and has one way in, `offerPay()`, for recruiters and Finance. The offer's record, a
  normal read, the letter, the reports and the audit trail never hold it.
- **The letter** is issued through the existing letters once the offer is approved. A candidate has no user ID, so that row has `userId: null`,
  `candidateId` and `personName`; only recruiters read, print or void it. Rows for employees are unchanged.

**Accepted** makes a joiner draft (`rec-joiner-drafts`) and nothing else: no account, no employee ID, no person. HR (`onboarding:manage`) sees it on
the Onboarding page under **Accepted offers**. **Create employee** opens the employee form filled in from the draft; saving marks the draft
`created` and offers **Start onboarding** for the new person. Someone who withdraws after accepting cancels an unused draft.

## Referrals

`data/rec-referrals.js`. **My referrals** is for everyone: the open positions, and the people they referred. A name, an e-mail or a phone number,
how they know them, and an optional resume. It makes a candidate with the source "Referral".

The referrer reads Applied, In process, Hired or Not moving forward. Never a stage, a score, a note, a reason or the offer, and not that the person
was already on file.

**The bonus.** HR sets an amount for each level (none to start with). It is worked out when read: `waiting` from the hire, `due` 90
days after the joining date if the person is still active, `lost` if they left before. Since PY1 Finance adds a due one to a payroll run ([payroll-inputs.md](payroll-inputs.md)); it is `paid` once that run
is approved.

## Elsewhere

- **Approvals inbox:** openings and offers are there with an **Open** button; they are decided on their own page.
- **Notifications** ([admin-settings.md](admin-settings.md)): "Openings and offers to approve" is always on. Interviews, scorecards due and decided
  openings and offers can be turned off or muted.
- **Reports**, group Recruitment: Hiring funnel, Time to hire, Source quality, Offer acceptance, Open positions. Counts only. A recruiter runs them for every
  opening, a hiring manager for the openings they asked for.
- **Audit trail:** 31 kinds starting with `rec-`, with IDs and states only. Never a name, a score, a comment, pay or a reason.

## Pages

| page | who |
|---|---|
| `recruitment/job-openings.html` **Recruitment** (`?tab=` openings, candidates, interviews, offers, referrals, settings) | `recruitment:manage` |
| `recruitment/candidates.html` | opens the Candidates tab |
| `recruitment/my-openings.html` | in the sidebar of a people manager, or someone who has asked |
| `recruitment/my-interviews.html` | in the sidebar of someone on a panel |
| `recruitment/my-referrals.html` | everyone |
| `recruitment/opening.html?id=`, `candidate.html?id=`, `offer.html?id=` | whoever may read that record; anyone else gets "not found" |

## Stored keys

All version 1, prefix `officeos:`.

| key | holds |
|---|---|
| `rec-requisitions` | `{ next, list: [{ id "RQ-n", designation, department, officeId, headcount, employmentType, reason, replacesUserId, level, startDate, description, skills, budget: { min, max } or null, hiringManagerId, status, createdAt, appliedOn, approvedOn, closedOn, history, workflow? }] }` |
| `rec-candidates` | `{ next, list: [{ id "CN-n", name, email, phone, company, currentRole, experience, source, referredBy, resume: { name, mime, size } or null, notes, tags, mergeNotes, addedBy, addedAt, applications: [{ requisitionId, stage, reason, at, history }] }] }` |
| `rec-resume:<candidateId>` | `{ file: { name, mime, size, data } }` |
| `rec-interviews` | `{ next, list: [{ id "IV-n", candidateId, requisitionId, round, name, mode, date, time, minutes, place, panel, formerPanel?, status, outcome, scheduledBy, history }] }` |
| `rec-scorecards` | `{ next, list: [{ id "SC-n", interviewId, panelistId, revisions: [{ at, ratings, labels, recommendation, comment, why }] }] }` |
| `rec-offers` | `{ next, list: [{ id "OFR-n", candidateId, requisitionId, designation, department, officeId, joiningDate, templateId, status, preparedBy, preparedAt, appliedOn, readyOn, sentOn, answeredOn, letterId, history, workflow? }] }` |
| `rec-offer-comp:<offerId>` | `{ ctc, note, setBy, setAt }` |
| `rec-joiner-drafts` | `{ next, list: [{ id "JD-n", offerId, candidateId, requisitionId, name, designation, department, officeId, joiningDate, hiringManagerId, state, userId, createdAt, doneBy, doneAt }] }` |
| `rec-referrals` | `{ next, list: [{ id "RF-n", candidateId, requisitionId, referredBy, givenName, relationship, at }] }` |
| `rec-settings` | `{ stageLabels, criteria: [{ id, label }], retentionMonths, referralBonus: { [level]: rupees }, setBy, setAt }` |
| `rec-notices` | `{ read: { <userId>: [key] } }` |

## For the server

Every check here runs in the browser, so this is a demo, not security. The server has to enforce the same scope, keep resumes as files, keep the pay
apart from the offer, and delete what reads To purge.

## Checks

`tests/live/rc1.mjs` (the data rules, 3 zones) and `tests/live/react/rc1.mjs` (screens, keyboard and phone).

## Not here

A careers page, e-mail to candidates, an agency sign-in, changing an opening's hiring manager, merging two candidates, and Word files as a resume.
