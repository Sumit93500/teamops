# Payroll inputs (PY1)

Built in PY1 (2026-12-16). What a payroll run takes besides the salaries: PF and ESI applicability per person, overtime, advances paid back,
one-time items (with referral bonuses) and salary proposals from approved recommendations. Payment, the bank file, the final settlement and
arrears came with PY2: [payroll-payment-settlement.md](payroll-payment-settlement.md). The old static site is untouched, and no stored record is rewritten.

**Page:** Payroll inputs (`payroll/payroll-inputs.html`), in Money. HR sees PF and ESI, Overtime, One-time items and Settlements (PY2);
Finance and the Admin see every tab. On the run page: **Variance** (Finance only) and **Added and taken in this run**, each only when there is something to show.

**Files:** `assets/js/data/` `pay-inputs-store.js` (the stores, the months), `pf-applicability.js`, `pay-overtime.js`, `advance-recovery.js`,
`pay-items.js`, `pay-lines.js` (the lines, pure), `pay-inputs.js` (what a month takes; what an approval writes), `pay-variance.js`,
`pay-increments.js`. Read by `pay-engine.js` (`payMonth` `inputs`, `payFor`) and `pay-runs.js`.

## When an input counts

- **The first open month** (`firstOpenMonth()`) is the month after the newest prepared or approved run, never before the statutory rules start
  month. Nothing can be set for an earlier month.
- **Preparing** a run works the inputs out and keeps them on the person's snapshot row (`inputs`), only when there are any. From then on the
  month reads the snapshot's inputs, so a later input never changes a prepared or approved run. Runs prepared before PY1 have none.
- **Approving** asks first that the items are still approved, the advances still owe that much and the overtime isn't marked paid already. If
  something has changed: "prepare it again". Then it records the instalments, marks the items paid and marks the overtime month, once per run.
- A prepared run that is never approved leaves the advances, the items and the overtime untouched.

## The money rules

- Whole rupees, rounded **once per line, half up** (`rupees` in `statutory.js`, the engine's rule). Overtime is added up in exact integers (paise,
  minutes, hundredths of a rate) over all its days, then rounded once.
- **Order:** gross = components + overtime + one-time earnings. Then PF, ESI, professional tax, LWF and TDS. Then one-time deductions, then advances.
- **The limit:** one-time deductions and advances together take at most a set percent (50 unless Finance changes it) of what is left after the
  statutory deductions, rounded down. Pay never goes below zero. A line that was cut keeps `short`, what it couldn't take. The rest of an
  advance stays out; the rest of a one-time deduction is **not** carried to the next month.
- Every line has a **source** (`overtime`, `item:PI-n`, `referral:RF-n`, `advance:AD-n`) and **how** it was worked out, on the payslip and in the run.

| line | taxed (TDS) | PF, PT, LWF | ESI |
|---|---|---|---|
| Overtime | yes | no | in the month's contribution, not in whether the person is covered |
| Bonus, arrears, referral bonus, other earning | yes | no | no |
| Reimbursement | no | no | no |
| Fine, other deduction, advance | taken after tax | | |

## PF and ESI per person

`Automatic` (the rules, exactly as before), `Not applicable` (no PF and no ESI, from the person or the company; a reason from a list, with words
for Other) or `Covered voluntarily` (for someone the rules skip, such as an intern: PF on their wages; ESI still follows its wage limit). One
setting for both. HR sets it, never for themselves; Finance reads it. An entry is added, never changed: the last one whose month has come counts.
The payslip says **PF: not applicable** or **PF: voluntary**, never why. The form says: "PF and ESI are set by law. Confirm with your compliance
advisor before turning them off."

## Overtime in pay

- **Off** until Finance turns it on; it then counts from the first open month. HR may set a limit of hours a month for each person, counted in date order.
- `pay = monthly gross ÷ the month's scheduled minutes × approved minutes × the rate`. The gross is the full monthly one, before loss of pay. The
  scheduled minutes are the month's working days (the figure loss of pay uses) × the length of the person's shift, start to end. The minutes
  (`approvedMin` only), the kind of day and the rate come from RS1 ([regional-shifts.md](regional-shifts.md)).
- HR or Finance can mark a person not eligible, with a reason, from a month; never themselves.
- A month is paid once: `payroll-ot-paid` is written when the run is approved. Overtime approved after its month was prepared is not paid by itself:
  prepare the run again, or add a one-time item once it is approved.

## Advances

Nothing is taken until Finance (`advances:manage`) sets a plan on a paid-out advance: a number of months (3 unless they choose; the amount is rounded
up so it ends in time) or a fixed amount a month, from a month. An instalment is never more than what is still out, less what another prepared
run is about to take. Finance can skip a month with a reason, or stop the plan; never for their own advance. The person sees what pay has taken
and the next instalment on Claim expense and on the payslip, not why a month was skipped. See [travel-expenses.md](travel-expenses.md).

## One-time items

`waiting -> approved -> paid`, `waiting -> rejected`, `waiting or approved -> cancelled`. HR or Finance adds one for a person and a month, never for
themselves. Finance decides it, never whoever added it and never the person it is for (kind `payitem`, 2 working days, then it reads Late; its row in
Approval workflows is locked). A deduction needs a reason, and the reason is shown on the payslip. An item still waiting when its month is
prepared says so and has to be added again for a later month.

**Referral bonuses:** a bonus that is due ([recruitment.md](recruitment.md)) is listed for Finance, with the candidate's number and not the name. One
click adds it as an item with the bonus's own amount, and somebody else in Finance approves it. One live item for each referral. One that
stopped being due is left out of the run. It reads **Paid** once the run is approved.

**From PY2** an item can also come from arrears (`arrears:SP-n`) or an approved bonus recommendation (`recommendation:RC-n`). Finance adds those and somebody else in
Finance approves them. A final settlement takes the approved items of its month and later. See [payroll-payment-settlement.md](payroll-payment-settlement.md).

## Increments

Finance (`salary:edit`) reads a recommendation only after HR approved it: who, increment or promotion, the percent range. Never the note, the reason or
their own. **Create salary proposal** fills in the lowest gross of the range; the amount has to stay inside it. It goes through the usual salary
proposal, and an Admin decides it. An Admin can't make one here, because an Admin's own salary change applies at once. One proposal for each
recommendation, and another only after a rejection or a withdrawal.

## Variance

For Finance (`payroll:create`): net changed by more than 20% against the newest approved month (both figures), new in the run, leaving this month, overtime
paid, an advance paid back, a one-time item, a deduction cut by the limit, PF not applicable or voluntary. Information only: `runProblems` is
unchanged, and nothing here stops a run.

## Who may do what

| | HR `payroll:settings` | Finance `payroll:create` | Admin |
|---|---|---|---|
| PF and ESI per person | sets | reads | sets |
| Overtime on or off | reads | sets | sets |
| Overtime limit | sets | reads | sets |
| Who can be paid overtime | sets | sets | sets |
| Advances, the percent limit (`advances:manage`) | | sets | sets |
| One-time items | adds | adds, decides | adds, decides |
| Referral bonuses, variance | | yes | yes |
| Increments | | proposes (`salary:edit`) | reads here, decides the proposal |

`payroll:settings` is the one new permission (HR, Admin; it can't be given to one person): **170** in 65 modules.

## Stored keys

All `officeos:`, version 1, new in PY1.

| key | shape |
|---|---|
| `payroll-pf-settings` | `{ list: [{ userId, mode, reason null or { code, words }, from, setBy, setAt }] }` |
| `payroll-ot-settings` | `{ enabled, from, capHours, byUser: { [userId]: { eligible, reason, from, setBy, setAt, history: [entry] } } }` |
| `payroll-ot-paid` | `{ paid: { "<userId>:<YYYY-MM>": minutes } }` |
| `advance-recoveries` | `{ limitPct, list: [{ advanceId, plan null or { mode, months, amount, total, from, setBy, setAt }, instalments: [{ month, amount, runMonth, state "recovered" }], skipped: [{ month, reason, by, at }] }] }` |
| `payitems` | `{ next, list: [{ id "PI-n", userId, month, side, kind, amount, reason, source, status, addedBy, addedAt, decidedBy, decidedAt, note, runMonth, taken? }] }` |
| `payroll-rec-links` | `{ links: { [recommendation id]: salary proposal id } }` |

On a snapshot row (`pay-snapshots`), only when there is something: `inputs`, `earnings`, `otherDeductions`, `taxableGross`.

**Audit:** 16 kinds under Money (`payroll-pf-set`, `payroll-ot-switched`, `payroll-ot-cap-changed`, `payroll-ot-eligible-set`, `payroll-ot-paid`,
`payroll-limit-changed`, `payroll-rec-proposed`, `advance-plan-set`, `advance-plan-stopped`, `advance-month-skipped`, `advance-recovered-in-pay`,
`payitem-added`, `payitem-approved`, `payitem-rejected`, `payitem-cancelled`, `payitem-paid`): ids, states and months, never an amount of money or a reason.

## Not built yet

- Comp-off instead of overtime pay.
