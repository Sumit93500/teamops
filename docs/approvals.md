# Who approves (MG1)

Built in MG1 (2026-12-08). Every manager-stage approval goes to someone who can decide it: the nearest **people manager** up the reporting
chain, or the person **covering** for them, or, when a request waits too long, **one step up**, then HR. Worked out each time it is read by
`assets/js/data/approvers.js`; nothing about a route is stored. `data/users.js` is untouched, and the stored `managerId` on a request is
kept as history.

## The people-manager flag

- Stored in `officeos:manager-flags` as `{ version: 1, flags: { [userId]: { value, by, at } } }`.
- Until a flag is stored for someone, it reads **true** when anyone who is not inactive reports to them (`reportingManagerId`), false
  otherwise. A stored flag wins either way.
- Set by HR or an Admin (`users:edit`) with the **People manager** switch on the employee form (Employment, after Reporting manager),
  never by the person themselves. Audited: `people-manager-set`.
- Turning it off re-routes at once: what waits for that person now goes up the chain (read time; nothing is rewritten).
- The profile's Service card shows **Approver: X (via Y)** and **People manager: Yes / No**.

## The resolver

`approverFor(requesterId, kind, day)` returns `{ approverId | null, via, chain, delegatorId?, delegationId? }`.

- `via`: `manager`, `skip-level`, `delegate` or `hr`.
- Start at the requester's reporting manager and walk up the chain, at most 10 steps, never visiting anyone twice (a loop ends the walk).
- Skip anyone who is:
  - not flagged as a people manager;
  - inactive;
  - the requester (no self-approval through the chain);
  - away today with no delegate: status `on-leave`, or an approved leave that is not work from home covering today (half days too).
- A flagged manager with a delegation live today for the kind sends it to the delegate (one hop only). If the delegate is the requester,
  it goes up from the delegator; if the delegate can't act (inactive, unflagged or away), the delegator decides it unless they are away.
- Nobody qualifies: `approverId` null, `via` `hr`, and each kind's own fallback decides: HR or an Admin; Finance for an expense claim,
  as before.
- `chain`: `[{ id, step }]` in the order walked; `step` is `approver`, `delegated`, `not-flagged`, `inactive`, `requester`, `away`,
  `delegate-is-requester` or `delegate-cannot-act`.

### What it applies to

| kind | where | the manager stage |
|---|---|---|
| `leave` | `data/leave-store.js` (through `data/approval-chain.js`) | leave and work from home |
| `attendance` | `data/attendance-store.js`, `data/attendance-requests.js` | attendance corrections and regularization; day fixes |
| `expenses` | `data/expenses-store.js` | the manager stage of a claim (Finance when nobody is on the route) |
| `visits` | `data/visits.js` | a client visit's approval; a visit location's OK follows the plain route |
| `shifts` | `data/shift-requests.js` | the manager stage of a shift change or swap |
| `places` | `data/saved-places.js` | location changes (TE1: a temporary home is set by the person, with no approval; older temporary-place requests still waiting stay on this route) |
| `travel` | `data/travel.js` | a trip's manager stage (then Finance, `advances:manage`, for an advance or an estimate above 25,000; HR when nobody is on the route) |
| `advance` | `data/advances.js` | an advance's manager stage (then Finance) |
| `exit` | `data/exits.js` | a resignation's manager stage (then HR, `exit:manage`; HR decides once when nobody is on the route) (OX1) |
| `goal` | `data/perf-goals.js` | an individual goal, the one stage (HR when nobody is on the route); after it moves up to HR only HR decides (PM1, changed in PM2) |
| `appeal` | `data/review-results.js` | a disagreement with a released result: straight to HR (`performance:manage`), no manager stage (PM2) |
| `pip` | `data/improvement-plans.js` | the start of an improvement plan: straight to HR, no manager stage (PM2) |
| `requisition` | `data/rec-requisitions.js` | a new opening's manager stage (then HR, `recruitment:manage`, then Finance, `budgets:manage`; HR decides the first stage when nobody is on the route) (RC1) |
| `offer` | `data/rec-offers.js` | no manager stage: HR, never whoever prepared it, then Finance (RC1) |
| `payitem` | `data/pay-items.js` | a one-time pay item: straight to Finance (`payroll:create`), never whoever added it or the person it is for (PY1) |
| `settlement` | `data/settlements.js` | a final settlement: HR (`exit:manage`), then Finance (`payroll:create`); never whoever built or sent it, never the person, and not one person for both steps unless nobody else can (PY2) |

`appeal`, `pip`, `offer`, `payitem` and `settlement` can't be handed on in a delegation. They have nowhere to move up to: after their days they are marked late.
Overtime stays permission-based (`data/overtime-store.js`); the asset-request chain is closed and unchanged. Team scope (who sees whose
records, `data/reporting.js`) is unchanged; the route's approver may also open the day fixes, shift requests and visits waiting for them.

## Delegation

Stored in `officeos:delegations` as `{ version: 1, next, list: [{ id "DG-n", fromId, toId, from, to, kinds, note, setBy, setAt, endedAt, endedBy }] }`.

- A flagged manager (`approvals:delegate`) hands their approvals to another flagged manager for a date range, both days included, at most
  the rules' longest delegation (60 days unless HR changes it), for every kind or chosen kinds.
- HR or an Admin (`approvals:settings`) may set one for anyone, with a note (3 to 200 characters).
- The first day can't be in the past; one person's delegations can't overlap.
- No re-delegation: someone covering for another on those days can't hand approvals on, and nobody can cover while they have handed on
  their own. A delegate's own requests skip up from the delegator.
- The delegator sees the items **read-only** ("Delegated while you're away": "Delegated to X").
- It ends by itself after its last day (nothing is written then), or the delegator, HR or an Admin ends it early.
- Audited: `delegation-set`, `delegation-ended` (ended early).

## Escalation

QA-FIX (2026-12-29): while a delegation is active, an escalated request still names the original approver: `route.escalated.fromId` is
the delegator, and `coverId` the cover (who may still decide, as `previousId`). "Escalated from Sneha Rao after 2 working days".


`routeFor({ userId, kind, sentOn }, day)` is the resolver's answer plus `escalated { fromId, days, waited } | null` and `previousId`.

- Working days are counted after the later of the day the request reached the manager stage and `ESCALATION_FROM` (2026-12-08, the day MG1
  took effect, so older requests don't all move at once), up to today. Weekends and national or company holidays don't count; optional
  holidays do.
- More than the kind's SLA: it moves **one step up** the chain from whoever had it (the delegator for a delegated item), else to HR.
- Defaults (working days): leave 2, attendance 2, expenses 3, visits 1, shifts 2, places 2, travel 2, advance 1 (TE1), exit 2 (OX1), goal 3 (PM1), appeal 5 and pip 2 (PM2), requisition 3 and offer 2 (RC1), payitem 2 (PY1), settlement 3 (PY2). An Admin changes them on
  **Approval workflows** (AD2, below); HR or an Admin sets the longest delegation on the inbox's **Approval rules** card
  (`officeos:approval-rules`; 1 to 90 days). Audited: `approval-rules-changed`. Days saved there before AD2 still count until a kind is changed
  on the new page.
- Both the new approver and the previous one may decide it. The item shows **Escalated** with "Escalated from X after N working days".
- The bell tells the new approver ("Moved up to you") and the requester ("Your leave request LV-1 moved up to Y"). The requester's notice
  is marked read only when they open it (`officeos:approval-notices`).
- Worked out at read time: a read never writes. The audit entry `approval-escalated` is written by the store that records the decision,
  when the new approver decides.

## Rules kept on a request (AD2)

From the first change an Admin makes to a kind, each new request of that kind stores the rules it was sent under, in `workflow`
(`slaDays`, `escalateTo`, `reminderPct`, `delegation`, `rejectNeedsComment`), and the resolver reads them from the request. Older requests have no
such field and keep the rule above. `escalateTo` adds two ways besides one step up: straight to HR (Finance for a claim) or to an Admin (`via`
`admin`). `routeFor` also answers `remind: true` once the share `reminderPct` of the days has passed (50 % without stored rules): the bell marks the
item **Due soon**. `appeal`, `pip` and `offer` are fixed. See [admin-settings.md](admin-settings.md).

## The screens

- **Approvals inbox:** a "Delegated by X" or "Escalated" mark on each item; chips **All**, **Delegated to you**, **Escalated** (shown
  when either has items); the **Delegate my approvals** card (a people manager) or **Delegations** (HR and an Admin: every one, with End,
  and a form to set one for someone); **Delegated while you're away** (read-only); **Approval rules** (HR, Admin).
- **The requester:** "Waiting for X" (with "(covering for Y)" for a delegate) on the dashboard, My requests and the request pages.
- **The employee form:** the People manager switch. **The profile:** Approver and People manager.

## Permissions

`approvals:delegate` (every role; only a people manager can use it) and `approvals:settings` (HR, Admin). Neither is overridable.
145 -> 147 in 51 modules: Admin 143, HR 82, Finance 65, Employee 37, IT 52. See [rbac.md](rbac.md).

## Files

| file | what |
|---|---|
| `assets/js/data/approvers.js` | the flag, the rules, delegations, the resolver, escalation, the bell's read notices |
| `assets/js/data/approval-chain.js` | `createChain(permission, kind)`: the manager stage through the resolver |
| `app/src/data/approvalRoutes.js` | an inbox item's route and marks; the read-only list; the requester's moved-up notices |
| `app/src/ui/approvals.jsx`, `app/src/design/approvals.css` | the marks, the chips, the delegation, read-only and rules cards |

## Checks

`tests/live/mg1.mjs` (the data layer, three time zones) and `tests/live/react/mg1.mjs` (the screens, with the CI2 rulings). Trips and
advances: `tests/live/te1.mjs` and `tests/live/react/te1.mjs` ([travel-expenses.md](travel-expenses.md)).

CH1 (2026-12-09): the inbox's **Approved** and **Rejected** tabs, and Recently decided, also list the trips and advances the viewer
decided (their last decision on each: approved at the manager stage, approved, or rejected with the reason; a trip's own advance is not
listed twice). A manager change recorded in a person's Job history moves their approvals once it applies: `approverFor` reads the
current `reportingManagerId` ([core-hr.md](core-hr.md)). Checks: `tests/live/react/ch1.mjs` A.
