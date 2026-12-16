# Travel and expenses (TE1)

Built in TE1 (2026-12-08). Trips, advances, mileage and fuel, petty cash and budgets, beside the expense claims. Additive: new stores
only; `data/expenses-store.js` is untouched (a claim for a trip or an advance is an ordinary claim plus a link written once). Every figure
below is this company's own editable default (Budgets, the settings card), not a legal or tax figure. Over policy, over estimate and
over budget are **flagged, never blocked**; only the fuel cap and a petty cash voucher larger than the fund refuse.

## Trips (`data/travel.js`, "officeos:trips")

- Asked on **Claim expense, Trips** (`?tab=trips`): purpose, from and to (cities), start (today or later) and end (at most 90 days),
  how (flight, train, bus, own vehicle, cab), the estimate lines (travel, stay, daily allowance, other; whole rupees) and an optional
  advance (up to the estimate). `travel:request` (everyone).
- **Policy card** (Budgets, `travel:settings`: Finance; the Admin): city tiers A, B, C (lists of cities; any other city is C) with a daily
  allowance and a hotel a night (A 1,500 / 6,000; B 1,000 / 4,000; C 700 / 2,500) and the allowed ways to travel (all five). A line
  above them is flagged **Above policy** on the form, the list, the inbox row and the card; the trip is still sent.
- **Who decides:** the manager stage through the MG1 resolver (kind `travel`, SLA 2 working days; delegation and escalation as for the
  other kinds), then **Finance** (`advances:manage`) when the trip carries an advance or its estimate is above 25,000. Nobody on the route:
  HR (`approvals:settings`). Nobody decides their own trip. A rejection needs a reason.
- **Statuses:** waiting-manager, waiting-finance, approved (read **In trip** between its dates), rejected, cancelled (before it starts;
  not once its advance is paid out), closed (after its end, by the person or Finance).
- On the trip's final approval its advance is made, approved by the trip (no second approval), waiting for Finance's payout.
- **Claims for a trip:** the claim form's **For a trip** links an ordinary claim to one of the person's approved trips (and its paid
  advance, by itself). Claimed above the estimate by more than 10% (the setting): **Over estimate**, flagged on the form and the list.

## Advances (`data/advances.js`, "officeos:advances")

- Asked on **Claim expense, Advances** (amount, reason; `advances:request`, everyone), or made with a trip. The manager (kind `advance`,
  SLA 1), then Finance (`advances:manage`).
- **Payout** (Finance): the date, cash or bank transfer, the reference (needed for a bank transfer).
- **Settlement**, worked out when read: claims linked to the advance and approved are set against it; what they come to beyond it is paid
  with the claim; what is left once a linked claim is approved is **to recover**. Money still out more than 30 days after the payout:
  **Old balance** (flagged). **Money given back** is recorded by Finance (amount, date, mode, reference): a record only
  (`advance-recovered`).
- **Back from pay** (PY1): Finance can set a plan of monthly instalments. Each one is recorded when that month's payroll run is approved, and it counts as
  settled like money given back (`settlementOf` `inPay`). Without a plan nothing is taken. See [payroll-inputs.md](payroll-inputs.md).
- **In a final settlement** (PY2): when someone leaves, all that is still out is taken, plan or not (`settlement` on the instalment). What the settlement can't cover stays on the
  advance as to recover. See [payroll-payment-settlement.md](payroll-payment-settlement.md).
- The person's ledger: issued, settled (against claims, plus money given back), still out.

## Mileage and fuel (`data/mileage.js`, "officeos:mileage")

On the claim form, **What you claim**: an expense, mileage or fuel.

- **Mileage:** car or bike, km (one decimal) × the rate (car 12, bike 5 a km), from, to, optional odometer readings (both or neither,
  going up). A travel claim of that amount.
- **Fuel:** litres, the amount and its receipt; at most 5,000 a month (above it the claim is refused).
- **Not both** on one trip or one day. Both go through the normal expense chain (`submitExpense`); the detail is kept beside the claim
  (`mileage-claimed`).

## Petty cash (`data/petty-cash.js`, "officeos:petty-cash")

The **Petty cash** page (Money group; `pettycash:view`: Finance and the Admin see every fund; a fund's **custodian** sees theirs, in the
sidebar too).

- **A fund** per office or department (`pettycash:manage`): a float, a custodian, a low mark (20% of the float by default).
- **Vouchers** (the custodian): date, category, amount, what it was for, the receipt's name. Above 2,000 a voucher waits for Finance's
  approval first; the book moves only when it is recorded. Nobody approves their own.
- **Top-up:** at the low mark a top-up is asked for by itself (or the custodian asks); Finance tops the fund back up to its float. One
  waits at a time.
- **Monthly count** (the custodian or Finance): the cash counted against the book; a difference needs a note. "Not counted this month" is
  flagged.
- Every change is audited (`petty-fund-set`, `petty-voucher`, `petty-voucher-approved` / `-rejected`, `petty-replenish-requested`,
  `petty-replenished`, `petty-replenish-rejected`, `petty-reconciled`). The vouchers export as CSV or Excel (Export data, module
  `pettycash`, `pettycash:view`).

## Budgets (`data/budgets.js`, "officeos:budgets")

The **Budgets** page (Money group; `budgets:manage`: Finance and the Admin): a budget per department and category (travel, fuel and
mileage, petty cash, other) per month; **Budget and spent**; the items that took a budget over. Spending is the approved claims (by the
claimant's department; mileage and fuel as fuel), the approved trips not yet claimed (their estimate), and the recorded vouchers (an
office fund counts to its custodian's department). An item over budget is flagged **Over budget** on its list (`budget-set` audits a
change).

## Permissions

8 new, in 4 new modules (147 -> 155 in 55 modules): `travel:request`, `travel:approve`, `advances:request` (everyone), `travel:settings`,
`advances:manage`, `pettycash:view`, `pettycash:manage`, `budgets:manage` (Finance; the Admin holds every permission it holds).

## Stored

```
"officeos:trips"         { version 1, next, list: [{ id "TR-n", userId, purpose, from, to, start, end, mode, lines { travel, stay, allowance,
                           other }, advance, status, appliedOn, requestedAt, advanceId | null, history [{ at, by, what, note }], closedAt? }] }
"officeos:advances"      { version 1, next, list: [{ id "AD-n", userId, amount, reason, tripId | null, status, appliedOn, requestedAt, viaTrip,
                           payout { date, mode, reference, by, at } | null, recoveries [{ id, amount, date, mode, reference, by, at }], history }] }
"officeos:claim-links"   { version 1, links { "<claimId>": { tripId | null, advanceId | null, at } } }   (written once)
"officeos:mileage"       { version 1, next, list: [{ id "ML-n", claimId, userId, kind, date, tripId, vehicle, km, rate, from, to,
                           odometerStart, odometerEnd, litres, amount, at }] }
"officeos:petty-cash"    { version 1, next { fund, voucher, top, count }, funds [{ id "PF-n", name, scope, code, float, opening, custodianId, lowPct, active, setBy, setAt }],
                           vouchers [{ id "PV-n", fundId, date, category, amount, note, receipt, status, by, at, decidedBy, decidedAt, decisionNote }],
                           topups [{ id "PT-n", fundId, status, why, askedBy, askedAt, decidedBy, decidedAt, amount, note }],
                           counts [{ id "PC-n", fundId, month, date, counted, book, difference, note, by, at }] }
"officeos:budgets"       { version 1, months { "YYYY-MM": { "<dept>": { travel, fuel, petty, other } } } }
"officeos:expense-settings"  only what Finance changed; the rest read from the defaults
```

## Files

| file | what |
|---|---|
| `assets/js/data/travel.js`, `advances.js`, `claim-links.js`, `mileage.js`, `petty-cash.js`, `budgets.js`, `expense-settings.js` | the stores and rules |
| `app/src/ui/travel.jsx`, `app/src/design/travel.css` | the Trips and Advances tabs, the claim form's part, the inbox and card pieces, the settings card |
| `app/src/pages/PettyCash.jsx`, `Budgets.jsx`, `app/src/shell/moneyAccess.js` | the two Money pages and who may open them |

## Checks

`tests/live/te1.mjs` (the data layer, three time zones) and `tests/live/react/te1.mjs` (the screens: J a trip end to end, A advances,
M mileage and fuel, P petty cash, B budgets, S who sees what, X the review set, Z errors).
