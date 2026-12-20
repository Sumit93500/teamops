# Payroll payment, final settlement and arrears (PY2)

Built in PY2 (2026-12-16). What happens after a run is approved: paying it through bank files, the final settlement of someone who leaves,
and pay owed for months already approved when a salary change reaches back. Nothing is sent to a bank: the app makes the file, a person
uploads it and records what came of it. The old static site is untouched, no stored record is rewritten, and an approved run never changes.

**Screens**

- **Payment**, a tab of the run page (`payroll/payroll-run.html?month=YYYY-MM&tab=payment`), for Finance and the Admin.
- **Final settlement** (`payroll/settlement.html?id=FS-n`), an app page: HR, Finance, and the person once it is approved. It prints.
- **Payroll inputs** has three new tabs: **Bonuses** (with the referral bonuses), **Arrears** and **Settlements**.
- The exit plan has the settlement's card; Salary structure has "Pay arrears from (optional)".

**Files:** `assets/js/data/` `pay-payment-store.js` (the five stores), `payroll-payments.js`, `settlements.js`, `pay-arrears.js`, `pay-notices.js`
(the bell), `demo-reset.js`. In the app: `ui/pay-payment.jsx`, `ui/settlement.jsx`, `ui/pay-arrears.jsx`, `pages/Settlement.jsx`, `data/payNews.js`.

## Payment

```
not-sent -> in-file -> paid          failed -> the next file -> in-file
                    -> failed        not-sent or failed -> held (a reason) -> not-sent
```

Three more are worked out and not stored: `not-sent` (no entry yet), `nothing` (the net is 0) and `covered` (a final settlement pays this month
instead). **A run is paid** when every person in it is paid, held, has nothing to pay or is covered. From then on its payments can't change; a
correction is a one-time item in a later month. Paid is final for one person too.

- A month's list holds the run's people and the approved settlements of that month. A settlement can be paid before its month's run is approved.
- **Paid** needs the bank's reference (3 to 60 characters) and the day: not before the approval, not in the future. One person, or everyone
  still in the file. **Failed** and **Held** need a reason.
- **Nobody marks, holds or releases their own pay.** "Mark the whole file paid" leaves the marker's own row for someone else. With one person in
  Finance, the Admin does it.
- The payslip says **Paid on** and the day, never the reference or the file.

### The bank file

A CSV with CRLF line ends and no byte order mark. Every cell is quoted, and a name a spreadsheet would run as a formula is made text.

| column | holds |
|---|---|
| Serial | 1, 2, 3 |
| Beneficiary name | the account holder on the profile, else the person's name |
| Account number | in full, only here |
| IFSC | |
| Amount | rupees with two decimals |
| Narration | `Salary November 2026` or `Settlement December 2026` |
| Employee ID | |

- **Who is in it:** everyone not sent or failed, with a net above 0, an account number of 9 to 18 digits and an IFSC of four letters, a 0 and six
  letters or digits. The others are listed under **No bank details** with the reason. People in employee number order.
- **What is kept** is the file's number, run, count, total, the SHA-256 of its exact bytes, who made it and when, and each row's person and amount.
  Never an account number. Downloading it again makes it again and compares the hash: if somebody's details changed since, it says so and gives no file.
- A file can't be changed or deleted. The next one holds only the people still not sent or failed.
- **On the screen** an account number is always its last four digits. A person never sees another's.

### Duties kept apart

Whoever prepared a run can't approve it (as before). One person can't prepare it, approve it and make its file while two or more people hold
`payroll:create`. When only one person does, they may, and the audit row says `single-holder`.

## Final settlement

```
draft -> waiting-hr -> waiting-finance -> approved -> paid
         waiting-hr, waiting-finance -> rejected (then a new one can be built)
```

HR or Finance builds it once the resignation is approved and the exit plan's settlement record is saved. A draft is worked out from the records each
time it is opened. Sending it fixes the figures. HR decides, then Finance; each step works it out again, and if anything moved it can only be
rejected. Never whoever built or sent it, never the person, and not one person for both steps unless nobody else can. Kind `settlement`, 3 working
days, locked in Approval workflows.

**The lines, in order.** Whole rupees, each rounded once, half up. Every line says where it comes from and how it was worked out.

| line | how |
|---|---|
| Pay for the last month | the engine's, with the days after the last working day as loss of pay. 0 when that month's run is approved with the person in it |
| Overtime and one-time earnings | the approved ones of that month and later |
| Leave paid out | only the types HR marked; days left on the last day × monthly gross ÷ the month's working days |
| Gratuity | after 5 completed years: 15 ÷ 26 × the monthly wages × the years, at most ₹20,00,000 (`gratuityPayoutFor` in `statutory.js`). None for an intern. The years (RT3): the completed years, plus one when what is left over is MORE than six months (the Act rule, the default); exactly six months adds nothing. The setting "Completed years only" counts the completed years alone. Who qualifies is still read on the completed years |
| PF, ESI, professional tax, LWF, TDS | the engine's. TDS settles the year's tax in this month |
| One-time deductions | the approved ones |
| Notice not served | (RT3) the grade's notice days less the days served, after any waiver or buyout HR recorded on the exit (FT1), × monthly gross ÷ the CALENDAR days of the last working day's month. A buyout is its own line, "Notice bought out", at the same rate. The line is **proposed** until HR confirms it (Confirm the notice line) or waives it; a proposed line can't be sent, and a confirmed one is proposed again if the figure changes. It never takes the net below 0: what doesn't fit is a note on the line, not something to recover. HR can waive it with a reason, while it is a draft |
| Advances | everything still out; the percent limit on a month's pay doesn't apply |

A deduction takes at most what is left, so **the net is never below 0**. What didn't fit is **To recover from the person**; it doesn't stop the approval.

- **It can't be sent** before the last working day, or while an absence can still be corrected or a leave, attendance, salary, one-time, overtime or
  advance-claim decision is waiting. The page lists what is missing.
- **Approving** closes the advances (recovered, `settlement`), marks the items and the overtime paid, and fixes the statement for good. Nothing more can
  be added for that person, and the last working day can't move. What an advance couldn't take stays on it until it is paid back.
- **Payment** is the Payment tab of the settlement's month, as a row called Settlement. A run prepared later for that month still shows the person, but their pay reads "In a settlement" and isn't paid twice.
- **The exit** can be completed at any time; the plan says where the settlement stands.
- **The person** sees their own after approval, without notes, steps or history, from Resignation on My requests and from the bell.
- **Leave paid out at the end** is set by HR on the Settlements tab. It starts with none, so nothing is paid out until then.

## Arrears

A new salary still starts after the newest approved month, so no approved run ever moves. "Pay arrears from" on a salary change says it should have
counted from an earlier month. Once the change is approved, Finance sees each approved month from then up to the new salary's start:

`(new gross − old gross, each less the same loss-of-pay days) − what that adds to PF, ESI and professional tax by that month's rules`

TDS is taken when the arrears are paid. **Add as one item**, or one for each month, makes ordinary one-time items of kind Arrears, which somebody else in
Finance approves. Every month in between has to be approved first. They can be added once for each salary change (again only after a rejection or a cancellation).

Loss-of-pay corrections after an approval are not worked out here: add a one-time item.

## Bonuses from performance reviews

Finance sees a **bonus** HR approved: who, the amount or the range, and the cycle, never the note or the reason, and never their own. **Create
one-time item** makes a waiting item inside the range, which somebody else in Finance approves. One live item for each recommendation.

## Older bugs fixed in PY2

- **Reset demo data** skipped six stores and the prepared runs. It now clears everything the app keeps in this browser, files included, whatever store it is
  in. What stays: who is signed in, this device, each person's appearance choices, and the old static site's inventory.
- **The payroll register** read the old engine. From the first month of the new rules it reads what the payslips read. Three columns were added at the end.
- **A payslip could say "0 loss of pay days"** when pay was taken for some. The payslip and the run page now use the days the money was worked out with.
- **Bonus recommendations** were not shown to Finance.

## Who may do what

| | HR `exit:manage` | Finance `payroll:create` | Admin | the person |
|---|---|---|---|---|
| Payment, bank files | | yes | yes | Paid on, on the payslip |
| Build and send a settlement | yes | yes | yes | |
| Waive notice | yes | | yes | |
| Decide a settlement | first | second | either | sees it after approval |
| Leave paid out at the end | sets (`payroll:settings`) | reads | sets | |
| Gratuity years (RT3) | sets | reads | sets | |
| Confirm the notice line (RT3) | yes | | yes | |
| Arrears, bonuses | | yes | yes | |
| The four reports | | yes | yes | |

**No new permission: 170 in 65 modules.**

**Reports** (Money, `payroll:create`): Payment status, Bank files, Settlements, Arrears. Counts and totals; never who was paid or an account number.

**The bell:** settlements to approve (always on), settlement approved, failed payments.

## Stored keys

All `officeos:`, version 1, new in PY2.

| key | shape |
|---|---|
| `payroll-payments` | `{ runs: { "<YYYY-MM>": { people: { "<userId>" or "<FS-n>": { userId, kind "salary" or "settlement", state "in-file", "paid", "failed", "held" or "not-sent", fileId, paidOn, reference, failedReason, heldReason, by, at } } } } }` |
| `payroll-files` | `{ next, list: [{ id "BF-n", run, count, total, hash, by, at, rows: [{ key, userId, amount, kind }] }] }` |
| `settlements` | `{ next, encashable: [leave types], setBy, setAt, gratuityYears "act" or "completed" (RT3; missing = "act"), list: [{ id "FS-n", userId, exitPlanId, month, lastDay, status, statement, waiver, noticeConfirmed { by, at, amount, days } (RT3), preparedBy, preparedAt, submittedBy, sentAt, decidedBy, decidedAt, history }] }` |
| `payroll-arrears` | `{ links: { "<SP-n>": ["PI-n"] } }` |
| `payroll-notices` | `{ read: { "<userId>": [keys] } }` |

A statement is `{ month, lastDay, joinedOn, workingDays, monthlyGross, paysMonth, lines: [{ key, side, name, amount, source, how, short?, unpaid? (RT3: notice that didn't fit), proposed? (RT3) }], earnings,
deductions, net, kind "payable" or "recoverable", toRecover, unverified, commit: { items, advances, overtimeMinutes } }`.

**Additions to records made from now on:** a salary proposal may have `arrearsFrom`; a one-time item may have the source `arrears:SP-n` or
`recommendation:RC-n`, and `settlement` when a settlement paid it; an advance's instalment may have `settlement`.

**Audit:** 16 kinds under Money (`payroll-file-made`, `payroll-file-downloaded`, `payroll-paid`, `payroll-failed`, `payroll-held`, `payroll-released`,
`payroll-arrears-added`, `advance-recovered-in-settlement`, `settlement-built`, `settlement-sent`, `settlement-notice-waived`, `settlement-approved-hr`,
`settlement-approved`, `settlement-rejected`, `settlement-paid`, `settlement-setting-changed`): ids, months, counts and totals. Never a name, a reason, the
bank's reference or an account number.

## Not here

- A bank connection, and each bank's own file layout.
- Form 16 and the PF or gratuity claim forms for someone who leaves.
- A browser app can't keep an account number from somebody who opens its storage. The server has to mask them, make the file and keep the hash.
- (RT3) The notice rate a day and the gratuity years follow Sumit's rulings, not advice: a compliance and tax advisor checks both before cutover (docs/master-checklist.md, 22).
