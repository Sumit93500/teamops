# Master checklist

The rounds still to build, in order, with a box each. A round is ticked when it is pushed (origin == main == react-wip) with every suite green.
The detail of a finished round is in [DECISIONS.md](../DECISIONS.md); the way a round runs is in [agent-rules.md](agent-rules.md).

## 1. CI1: check in / out, sidebar fix, back link, punch source

- [x] Check in / Check out on the dashboard hero: one button, one place, not repeated in Do next
- [x] "Check in from": Head office, Branch office(s), Temporary home and Permanent home (only when approved), Client visit (a listed client or a typed one, saved as provisional and flagged for review)
- [x] The same button becomes Check out with the working time so far; a missing or wrong check-out is answered by the existing correction flow
- [x] The location is read once, on the press only, with a short notice; denied, unavailable or timed out never blocks the punch ("location not captured"); stored rounded
- [x] The Mark attendance page, route and sidebar item are removed; the old route opens the dashboard
- [x] The employee dashboard is self-only (team items only for managers and approver roles)
- [x] "My to-do" pill on every role's dashboard
- [x] The sidebar stays mounted, keeps its scroll position, scrolls to the current item only when it is out of view, survives rapid clicks
- [x] The shared BackLink in PageHeader, on child pages only, naming the real parent
- [x] Every punch has a source (manual, mobile, biometric, integration); a missing source reads as manual

## 2. CI2: several check-ins a day, saved places, location changes, the picker

- [x] A day holds sessions (in, out, place type and ref, sources, a 3-decimal point, accuracy, distance, flags); first in / last out on the record; existing records untouched
- [x] Hours are the sum of the sessions; late on the first check-in, early leave on the last check-out, through one adapter (`data/day-sessions.js`)
- [x] Punch rules: no check-in while one is open, no check-out without one, a second press within 60 s ignored, at most 8 sessions a day (HR's setting)
- [x] The hero: Check in / Check out, a Today timeline with the day's total, the shift card and late note inside the hero
- [x] My attendance, Team attendance and the dashboards: first in, last out, the total and the sessions; corrections per session
- [x] Five place types; offices = the person's own plus HR's extras; Home only when HR enables it; Temporary places asked, approved, expiring
- [x] First capture at 50 m or better, saved at 5 decimals, reviewed by HR (reject voids it and flags the sessions)
- [x] Outside the radius flagged by the metres; Record / Review / Block per type; no location never refused (RT4a: except a check-in under Block; offices start in Review on fresh data; Check where I am). RD2-D: no location, or outside the radius, is now refused in every mode, check-outs too
- [x] Location change requests: employee, manager, IT pins or arms a 7-day capture, HR's check; `places:request`, `places:approve`, `places:manage`
- [x] The shared picker (`ui/Select.jsx`): keyboard, ARIA, icons, hints, a tick, dark mode, a bottom sheet at 412
- [x] Docs: real permission and page counts in rbac.md, ARCHITECTURE.md and README.md

## 3. MG1: managers

- [x] People-manager flag (default from reports, a stored flag wins, `users:edit`, audited; data/users.js untouched)
- [x] Nearest flagged manager: one resolver for leave, attendance, expenses, shifts, visits and places; skips the unflagged, inactive, the requester and the away
- [x] HR fallback (Finance for an expense claim, as before)
- [x] Delegation: flagged to flagged, up to 60 days (HR's setting), all or chosen kinds, read-only for the delegator, no re-delegation, HR / Admin for someone
- [x] SLA escalation: working days per kind, one step up then HR, both may decide, the bell tells both sides; computed at read time
- [x] CI2 rulings: no Temporary home card, no IT Done on a place change, Nova's words, the picker's footer, My locations in the sidebar

Detail: [approvals.md](approvals.md).

## 4. TE1: travel and expenses

- [x] Travel requests: trips with an estimate, the policy (city tiers, allowed ways to travel) flagged never blocked, manager then Finance, claims linked, Over estimate
- [x] Advances: manager then Finance, the payout, settlement against approved claims, to recover, Old balance; money given back recorded; paid back from pay in instalments (PY1)
- [x] Reimbursements (mileage, fuel): km × rate, litres and a receipt with a monthly cap, not both on a trip or a day, the normal expense chain
- [x] Petty cash: a fund per office or department, vouchers above the cap wait for Finance, the monthly count, the export
- [x] Replenishment: asked at the low mark, topped up to the float
- [x] Over-budget flag: budgets per department, category and month; Budget and spent
- [x] Part 0 (CI3): the compact hero on every role, the temporary home a person sets, the MG1 rulings

Detail: [travel-expenses.md](travel-expenses.md), [check-in.md](check-in.md#ci3-te1-part-0-the-compact-hero-and-the-temporary-home).

## 5. CH1: core HR depth

- [x] Effective-dated employment history: designation, department, manager, work location and type; dated later it waits and applies on its day; cancel; employmentOn (increment waits for payroll; confirmation has no field yet)
- [x] Data change requests with an old / new log: E1's requests keep the old value; employment fields can't be asked for
- [x] Letter templates to PDF: five defaults, placeholders checked (no pay, no HTML), missing values listed, numbered, voided never edited, Print or save as PDF
- [x] Reminder rules: birthday and anniversary on HR's switch; probation, contract and confirmation skipped until their fields exist
- [x] Part A: the inbox's decided trips and advances; Claim expense without its breadcrumb

Detail: [core-hr.md](core-hr.md).

## 6. RS1: regional shifts and overtime

- [x] India, UK and US packs: editable defaults, not legal advice; an office with no pack uses India; only HR's changes are stored
- [ ] Time zones and clock changes (office time is still India's; a later round)
- [x] Holidays (a closed company holiday is overtime at the holiday rate); the week runs Monday to Sunday
- [ ] A week start other than Monday
- [x] Shift templates (SH1) and night shifts: a night is one day, its start date, one row "(night)"
- [x] A multi-session day follows the shift's day, not the calendar day (CI2 used the calendar day)
- [x] Rest and weekly-hours alerts: "Less than 11 h rest", "Break not taken", the daily and weekly maxima, "Forgot to check out" (16 h, HR's setting); flags never block
- [x] Overtime rules: daily, weekly (US 40 h), weekly off, holiday, rates, the smallest overtime counted, approved minutes from SH1's requests
- [ ] Overtime: exempt flag, pay or comp-off by region, caps
- [x] Payroll feed: approved minutes paid at the region's rate, off until Finance turns it on (PY1)

Detail: [regional-shifts.md](regional-shifts.md).

## 7. CD1: calendar, directory, org chart, search and the reports engine

- [x] Calendar: month and week, layers Leave, Holidays, Birthdays and anniversaries (company switch, off by default), Trips, Client visits, Week off; a colleague sees only "Away"; pending and rejected only to the owner and approvers; team filter; day panel; keyboard; list by day on a phone
- [x] Directory: search, filters, active people only (HR may include inactive), no personal detail, a profile link only where it may be opened, "Reports to" link, sort and page, CSV for HR and the Admin
- [x] Org chart: tree from the reporting manager, safe against loops, at most 12 levels, collapsed past level 2, keys, search expands and highlights, "Show only my line", indented list on a phone, print
- [x] Search with scope: header search, Ctrl+K; People, Pages, My requests, For approval, and for HR and the Admin Employees and Letters; recent searches per person (last 5, clearable)
- [x] Reports engine (`data/reports.js`): definitions with a permission, filters, columns and a scope; CSV; "Save these filters" per person
- [x] Reports: headcount, joiners and leavers, attendance summary, overtime, leave balances, expenses by category, trips over estimate, petty cash by fund, letters issued, job history
- [x] Reports: column picker and saved, shareable views; the Admin's report catalog (AD1)
- [ ] Reports: Excel, drill-down, approvals reports

Detail: [calendar-directory-reports.md](calendar-directory-reports.md).

## 8. OX1: onboarding and exit, documents, announcements, employment fields

- [x] Employment fields: probation end, confirmation, contract end, work phone; job history rows; the three reminder rules on; work phone in the directory and the search
- [x] Onboarding: templates (General joiner, Intern joiner), plans with owners, dates and states, Joining this week, My onboarding
- [x] Exit: resignation (manager then HR through the resolver), notice period per employment type, clearances, asset return, exit interview for HR only, settlement record, Complete exit with the letters
- [x] Document centre: company documents with versions, audience and acknowledgement, who has not read it, reminders in the bell; My documents with expiry
- [x] Announcements: importance, office audience, start date, drafts, edits kept, read confirmation and read counts, search
- [x] Report: Policy acknowledgements (RT4a: titled "Company document acknowledgements"; the Policy Library's is "Policy Library acknowledgement status")
- [ ] Notification preferences
- [ ] Onboarding and exit reports
- [ ] An exit HR starts without a resignation (contract end, termination)

Detail: [onboarding-exit-documents.md](onboarding-exit-documents.md).

## 9. HR helpdesk and light L&D

- [x] HR helpdesk: categories, response targets, queue with internal notes and canned replies, grievances restricted, anonymous option, satisfaction rating (HD1)
- [x] Knowledge base on Help, article suggestions while raising a ticket (HD1)
- [x] Mandatory training, auto-assigned (an assignment to everyone, a department or an office follows who is in it) (HD1)
- [x] Certificates with expiry: renewal reminder 30 days before (HD1)
- [ ] Training requests with approval and budget
- [x] Anonymous feedback with a minimum number of responses: the 360 of a review cycle (PM2)
- [ ] Skill gaps
- [x] Reports: Helpdesk summary, Training status (HD1)
- [x] Nova's button no longer covers the last row; My requests' tabs scroll on a phone (HD1)

Detail: [helpdesk-learning.md](helpdesk-learning.md).

## 10. PMS part 1

- [ ] KRA templates by role
- [x] KPI types: number (percent is a unit), milestone, judged in percent (PM1)
- [x] Weightage totalling 100%: a coloured meter, a warning until goal setting closes, refused above 100 after it (PM1)
- [x] Behaviour ratings by the manager: the cycle's competencies, beside the self-review (PM2)
- [x] Goal setting with the employee's acceptance: the manager approves, asks for changes or suggests one the person agrees to (PM1)
- [x] Review cycles: phases, rating scale, competencies, who is included; company, team and individual goals as a tree (PM1)
- [x] 1:1s with private notes, a rhythm and a reminder (PM1)

Detail: [performance-1.md](performance-1.md).

## 11. PMS part 2

- [x] Mid-cycle check-in: progress updates with a colour worked out from time and progress (PM1)
- [x] Self and manager rating (PM1, PM2)
- [ ] Weighted score and bands
- [x] Calibration with reasons and a lock; release; acknowledge, and one appeal to HR (PM2)
- [x] Anonymous 360 feedback, shown from three answers on (PM2)
- [x] Improvement plans: proposal, HR's approval, checkpoints, outcome (PM2)
- [x] Outcome to increment, promotion or bonus: a recommendation on record, for the Payroll round (PM2)
- [x] Reports: Rating distribution, Review completion, 360 status, Appeals, Plans: counts only (PM2)

Detail: [performance-2.md](performance-2.md).

## 12. Engagement

- [x] Pulse surveys: anonymous by default, groups of five or more, close the loop (EN1)
- [x] Quick polls, for everyone or a manager's own team (EN1)
- [x] Company values and the recognition wall (EN1)
- [x] Suggestion box, anonymous with a receipt code, "You said, we did" (EN1)
- [x] Company events with RSVP, on the calendar (EN1)
- [x] Recognition: public praise on every dashboard (PM1)
- [x] Feedback: private, with the manager, or public praise; asking for it (PM1)
- [ ] Celebrations card on every dashboard

Detail: [engagement.md](engagement.md).

## 13. Admin restore 1

- [x] Report catalog: every report, who can run it, turn off, recommend, rename a group (AD1)
- [x] Saved report views and an audit row per report export (AD1)
- [x] Audit log: filters, row detail, CSV, "Log check"; opening it is itself logged (AD1)

Detail: [admin-reports-audit.md](admin-reports-audit.md).

## 14. Admin restore 2

- [x] Approval workflow settings: days, where a late request goes, due soon, delegation, comment on reject, history, reset (AD2)
- [x] Notifications: the Admin's switches and everyone's own mutes; mandatory ones locked (AD2)
- [x] Real Settings sections: company details, dates and money, sign-in, data kept, about (AD2)
- [x] Attendance Sources page: kinds, keys, matching, on and off, CSV import with a check first (AD2)
- [ ] Attendance sources: priority between sources, a conflict rule and a live feed (with the server)
- [ ] E-mail and phone notifications (with the server)
- [ ] The saved date, number and sign-in settings take effect (with the server)

Detail: [admin-settings.md](admin-settings.md).

## 15. Recruitment

- [x] Openings: asking for one, the route manager, HR, Finance, the budget kept to those who need it (RC1)
- [x] Candidates: board and table, stages with reasons and history, duplicate warning, resume, retention marker (RC1)
- [x] Interviews on the panel's calendar, blind scorecards with revisions, outcomes (RC1)
- [x] Offers: HR then Finance, the pay kept apart, the offer letter, the answer (RC1)
- [x] An accepted offer makes a joiner draft; HR creates the employee and starts onboarding from it (RC1)
- [x] Referrals: refer, follow the status, the bonus as a record (RC1)
- [x] Reports: funnel, time to hire, sources, offers, open positions; counts only (RC1)
- [ ] Deleting what is marked To purge, and e-mail to candidates (with the server)
- [x] The referral bonus paid through payroll (PY1)
- [ ] A careers page

Detail: [recruitment.md](recruitment.md).

## 16. Payroll

- [ ] Salary structure
- [ ] PF, ESI, PT and TDS
- [x] PF and ESI applicability per person: automatic, not applicable with a reason, voluntary; from a month, with history (PY1)
- [x] Advances paid back from pay: months or a fixed amount, skipped months, a percent limit, recorded at approval (PY1)
- [x] One-time items with Finance's approval, referral bonuses included (PY1)
- [x] Salary proposals from approved recommendations (PY1)
- [x] Variance table for Finance: what changed and why (PY1)
- [ ] Loss of pay
- [x] Arrears: a salary change that reaches back into approved months, added as one-time items, once (PY2)
- [x] Full and final settlement: last month, leave paid out, gratuity, notice, advances, tax; HR then Finance; paid like a run (PY2)
- [ ] Payslip PDF
- [x] Bank file: a general CSV, hashed, for people with full bank details (PY2)
- [x] Overtime lines (PY1)
- [x] Payment status: in a file, paid, failed, held; a paid run is locked (PY2)
- [x] Bonus recommendations to one-time items (PY2)
- [ ] Each bank's own file layout
- [ ] Reports: payment status, bank files, settlements and arrears done (PY2)
- [x] Tally-compatible export by file: vouchers for runs, payments, advances, settlements and claims, ledger masters, alter and cancel, a reconciliation per ledger (TL1)
- [x] Import from Tally by file: ledger names for the mapping, cost centres (CSV) against departments, the Day Book compared with our vouchers (TL2)
- [ ] Live sync with Tally (the connector, in the backend phase)

Detail: [payroll-inputs.md](payroll-inputs.md), [payroll-payment-settlement.md](payroll-payment-settlement.md), [tally.md](tally.md).

## 17. Master data

- [x] Master data page: a card per list with entries, in use and last change (MD1)
- [x] Departments (parent, head, cost centre), grades (level and band), cost centres, designation grades, offices renamed and switched off, from one page (MD1)
- [x] Fixed lists shown read only with usage counts: employment types, document types, reasons, categories, leave types, regions, competencies (MD1)
- [x] Switch off instead of delete; a used entry is never deleted; a code never changes or comes back (MD1)
- [x] Used-by counts worked out when read, with links (MD1)
- [x] CSV export per list and CSV import with a check first, for departments, grades and cost centres (MD1)
- [x] Data quality: 14 lines, read only, for HR and the Admin (MD1)
- [x] Seed pack: the company's setup as one JSON file, with a check (MD1)
- [ ] The other pickers reading the hub (they keep names, so they stay as they are)
- [ ] Deleting a department or an office
- [ ] Grade bands in the salary structure

Detail: [master-data.md](master-data.md).

## 18. Restyle 1

- [ ] Charts in area colours
- [ ] HR analytics
- [ ] Nova upgrades: history, new chat, dock, voice, role starters, honesty note
- [ ] Export buttons
- [ ] Dates in words
- [ ] Accent palette and a custom colour

## 19. Restyle 2

- [ ] India map (image upload)
- [ ] Boxy pages
- [ ] Demo text

## 19-20. Fix rounds, including what is parked

- [ ] Remove bulk Absent
- [ ] Wrong check-out correction
- [ ] Mispunch quota
- [ ] Wording pass
- [ ] The screenshot tool waits for the count-up

## 22. Cutover

The full list, with what to change and how to check it: [cutover-checklist.md](cutover-checklist.md) (Round C).

- [ ] DEMO_MODE off
- [ ] A compliance and tax advisor checks the payroll rules before real pay runs: the final settlement's notice rate a day (monthly gross / the calendar days of the month, RT3), the gratuity years (the Act rule: more than six months counts as a year, RT3), and PY1/PY2's statutory rates (marked unverified)
- [ ] HR or a lawyer reviews the ten starter policies before real use, and publishes each as a new version (PL1: every template says so until then)
- [ ] Retire the old site
- [ ] The backend must bootstrap the first Admin
