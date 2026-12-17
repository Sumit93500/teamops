# Core HR depth (CH1)

Built in CH1 (2026-12-09). A person's job history (effective-dated), E1's change requests keeping the old value, letters from templates,
and reminder rules. Additive: three new stores and two new settings stores; no field is added to `data/users.js` and no stored user is
rewritten (a job change goes through the store's own user edit, as any HR edit does). Reads never write.

## Job history (`data/employment-history.js`, "officeos:employment-history")

- **The fields** are the five the user record already has: designation (`designation`), department (`department`, a code), reporting
  manager (`reportingManagerId`), office (`location`, shown as **Work location**: the only office field on the user record) and employment
  type (`employmentType`: Full-time, Contract, Intern).
- **Recording a change** (users:edit: HR, the Admin), on a profile's **Job history** card, **Record a change**: what changes, the new value
  (from the same lists as the employee form; an inactive person can't be a manager), the date it takes effect and a reason (3 to 200
  characters). Refused: someone who left; a date more than **60 days** back (HR's setting, 0 to 365, on the Letters page's **Job changes**
  card) or before the joining date, or before a later change to the same field that already took effect; a second waiting change to the
  same field; the value they already have.
- **Dated today or earlier** it applies at once through `updateUser` (store.js), as the person recording it, and is logged
  `job-change-applied`. **Dated later** it waits (`pending`, `job-change-recorded`); the timeline reads "Takes effect on <date>". HR may
  **cancel** it before its day (`job-change-cancelled`).
- **On its day:** `applyDueChanges(today)` runs when the app loads (main.jsx), never on a read. It applies every waiting change whose day
  has come, in date order, each once (a second load finds nothing to do), through `updateUser` as the person who recorded it, and sets
  `from` to the value it replaced. A person who left, a new manager no longer active, or a recorder who can no longer edit people: the
  change keeps waiting with **one** note saying why (`job-change-refused`; never a second note for the same reason). HR may cancel it.
- **`employmentOn(userId, date)`** gives the five values on a date: today's values with every applied change after that date undone (its
  `from`). Pure apart from reading the two stores; `employmentAt(current, changes, date)` is the pure part.
- **Who sees it:** the person (My profile), their manager (direct reports), HR and the Admin (`employment:history` + the relation, as
  the profile reads it). Finance and other employees don't.
- **Approvals follow the current manager.** `approverFor` (data/approvers.js, MG1) reads the person's `reportingManagerId` when it is
  asked, so a manager change that has applied moves their next request at once; one still waiting doesn't, until its day. Nothing in the
  resolver changed.
- A designation change doesn't change the role.
- **FX1: the employee form is now seen by the Job history.** When the form saves a change to designation, department, reporting
  manager, work location or employment type, `recordFormEdit(actorId, userId, before, only)` (data/employment-history.js) writes one
  **applied** entry per changed field: dated today, reason "Edited on the employee form", recorded by the editor. `before` is
  `employmentNow(user)` taken just before the save; `only` is the fields the editor really touched (the form shows a default for an
  empty Work location and Employment type, and saving that default is not an edit). No pending entry, no audit event of its own (the
  form's save and its audit are as before), a field that did not change writes nothing, and a person created on the form records
  nothing. Existing entries are never rewritten.

### Since OX1

`probationEnd`, `confirmationDate`, `contractEnd` and `workPhone` are plain fields on the employee record, changed on the employee form; each
real change is one applied row, as FX1's form edits are. `employmentOn` still returns its five values. Completing an exit adds a row on the
field `status` ("Active to Left") dated the last working day. See [onboarding-exit-documents.md](onboarding-exit-documents.md).

### Since MD1

The department and the designation a person holds are still kept as the code and the title. MD1's **Master data** page adds fields to the department record
(description, parent, head by id, cost centre) and a designation-to-grade link in its own store; no person's record changes. See [master-data.md](master-data.md).

## Change requests (E1, `data/employee-record.js`)

E1's Profile change requests are the one system. Personal details (current and permanent address, phone, personal email, emergency
contacts) are the person's own direct edit, each kept old -> new in the record's history (E1); CH1 leaves them as they are. Bank and tax
details are asked for and decided by Finance (or users:edit). CH1 adds:

- a request keeps the values it would replace (`from`, masked as the history masks them), so the person, the inbox and the card show
  **was -> now**; an older request without `from` reads as before;
- employment fields (designation, department, manager, type, location, joining date) can never be asked for (checked).

Marital status is not a field (parked); blood group is not included.

## Letters (`data/letters.js`, "officeos:letter-templates", "officeos:letters-issued")

- **Templates:** five defaults (offer, appointment, confirmation, experience, relieving), read from the code until HR first opens the
  **Letters** page (People group), which writes them once. `letters:manage` adds, edits and turns them off (never deletes). Plain text with
  placeholders: `{{name}}`, `{{employeeId}}`, `{{designation}}`, `{{department}}`, `{{office}}`, `{{manager}}`, `{{joiningDate}}`,
  `{{lastWorkingDay}}`, `{{today}}`, `{{company}}`. An unknown placeholder blocks saving and is named; a pay placeholder (salary, CTC,
  bonus and the like) is refused with its own reason (pay waits for payroll's access rules); HTML is refused. Output is text, never HTML.
- **Issuing** (`letters:issue`): a person and a template; the preview is filled from the record; a value the record lacks (an active
  person's last working day, a missing joining date) is **listed** and the letter can't be issued until it is filled in on the record. An
  issued letter keeps its own text and gets a number **LTR-YYYY-NNNN** (per year). It is never edited; a wrong one is **voided** with a
  reason (kept, marked Voided). RC1: an offer letter to a candidate has `userId: null`, `candidateId` and `personName`, and only
  `recruitment:manage` reads it ([recruitment.md](recruitment.md)). Audited: `letter-template-set`, `letter-issued`, `letter-voided`.
- **Print or save as PDF:** the browser's print with the letter alone (corehr.css's print rules: the company and the number at the top,
  no app chrome).
- **The person's own letters** (`letters:view-own`): My profile's **Letters** card, View and Print, read only. A manager doesn't see them.

## Reminders (`data/reminders.js`, "officeos:reminder-rules", "officeos:reminder-dismissed")

- **Rules** (`reminders:manage`, HR; the card sits on the Letters page): probation ending (15 days before, on), contract ending (30, on),
  confirmation due (7, on since OX1), birthday (off), work anniversary (off). Birthday and anniversary look 7 days ahead.
- **Worked out when read** from the employee record, nothing stored. OX1 added the fields the first three read (`probationEnd`,
  `contractEnd`, `confirmationDate`), so no rule is skipped now; a rule whose field the record doesn't have would be, and the card would say so.
- **Documents about to expire** (OX1, no switch): a person's own document with an expiry date in the next 30 days, for that person and for
  `reminders:manage` holders; never for the manager. Dismissed like the rest.
- **1:1 due** (for the manager) and **Self-review due** (for the person), PM1, no switch: see [performance-1.md](performance-1.md).
- **Who sees them:** HR and the Admin, everyone's (the dashboard's **Reminders** card and the bell); a manager only their direct reports'
  probation and contract reminders (no card when there are none). Dismissed per person (`officeos:reminder-dismissed`); someone who left
  has none.

## Permissions

5 new, in 3 new modules (155 -> 160 in 58 modules): `employment:history` and `letters:view-own` (everyone; the relation decides whose),
`letters:manage`, `letters:issue`, `reminders:manage` (HR; the Admin holds every permission it holds). Admin 156, HR 90, Finance 75,
Employee 42, IT 57. None is overridable.

## Stored

```
"officeos:employment-history"  { version 1, next, backDays?, list: [{ id "EH-n", userId, field, from, to, effective "YYYY-MM-DD", reason,
                                 status "pending" | "applied" | "cancelled", recordedBy, recordedAt, appliedAt | null,
                                 history [{ at, by | null, what "recorded" | "applied" | "cancelled" | "refused", note }] }] }
"officeos:letter-templates"    { version 1, next, list: [{ id "LT-n", name, kind, body, active, setBy | null, setAt | null }] }
"officeos:letters-issued"      { version 1, next, list: [{ id "LTR-n", number "LTR-YYYY-NNNN", userId, templateId, templateName, kind, text,
                                 issuedBy, issuedAt, note, voidedBy?, voidedAt?, voidReason? }] }
"officeos:reminder-rules"      { version 1, rules { probationEnding { on, days }, contractEnding { on, days }, confirmationDue { on, days },
                                 birthday { on }, workAnniversary { on } }, setBy, setAt }   (absent: the defaults)
"officeos:reminder-dismissed"  { version 1, map { "<viewerId>": { "<rule>:<userId>:<YYYY-MM-DD>": at } } }
"officeos:employee-records"    E1's; a new item of its requests [] also has from { "<field>": "<old value as history shows it>" }
```

## Files

| file | what |
|---|---|
| `assets/js/data/employment-history.js`, `letters.js`, `reminders.js` | the stores and rules |
| `app/src/ui/corehr.jsx`, `app/src/design/corehr.css` | Job history, the record dialog, the Letters card and print, the Reminders card and the bell's section |
| `app/src/pages/Letters.jsx`, `app/src/shell/peopleAccess.js` | the Letters page (issued, templates, the reminder rules, the back-dating limit) and who may open it |

## Checks

FX1: `tests/live/fx1.mjs` (section B: the form's edits) and `tests/live/react/fx1.mjs` (section F).

`tests/live/ch1.mjs` (the data layer, three time zones) and `tests/live/react/ch1.mjs` (the screens: A the inbox's decided trips and
advances and Claim expense's breadcrumb, H job history, C change requests, D letters, R reminders, S who sees what, X the review set,
Z errors).
