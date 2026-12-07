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

## 2. MG1: managers

- [ ] People-manager flag
- [ ] Nearest flagged manager
- [ ] HR fallback
- [ ] Delegation
- [ ] SLA escalation

## 3. TE1: travel and expenses

- [ ] Travel requests
- [ ] Advances
- [ ] Reimbursements (mileage, fuel)
- [ ] Petty cash
- [ ] Replenishment
- [ ] Over-budget flag

## 4. Core HR depth

- [ ] Effective-dated employment history (promotion, transfer, increment, confirmation)
- [ ] Data change requests with an old / new log
- [ ] Letter templates to PDF
- [ ] Reminder rules

## 5. Regional shifts and overtime

- [ ] India, UK and US packs
- [ ] Time zones and clock changes
- [ ] Week start and holidays
- [ ] Shift templates and night shifts
- [ ] Rest and weekly-hours alerts
- [ ] Overtime rules: daily, weekly, weekend, holiday, multipliers, exempt flag, pay or comp-off, approval, caps
- [ ] Payroll feed

## 6. Calendar, directory, org chart, search and the reports engine

- [ ] Calendar
- [ ] Directory
- [ ] Org chart
- [ ] Search with scope
- [ ] Reports engine: filters, column picker, CSV / Excel, drill-down, permission scoping
- [ ] Reports for attendance, leave, approvals and expenses

## 7. Onboarding and exit, documents, notifications

- [ ] Onboarding and pre-boarding
- [ ] Resignation, no-dues, asset clearance
- [ ] Document centre with acknowledgement
- [ ] Notification preferences
- [ ] Announcement archive with categories and search
- [ ] Reports

## 8. HR helpdesk and light L&D

- [ ] HR helpdesk: categories, response targets
- [ ] Mandatory training, auto-assigned
- [ ] Certificates with expiry
- [ ] Training requests with approval and budget
- [ ] Anonymous feedback with a minimum number of responses
- [ ] Skill gaps
- [ ] Reports

## 9. PMS part 1

- [ ] KRA templates by role
- [ ] KPI types: number, percent, milestone, rating-only
- [ ] Weightage totalling 100%
- [ ] Behaviour ratings
- [ ] Goal setting with the employee's acceptance

## 10. PMS part 2

- [ ] Mid-cycle check-in
- [ ] Self and manager rating
- [ ] Weighted score and bands
- [ ] Calibration and dispute
- [ ] Outcome to increment, promotion or a PIP flag
- [ ] Reports

## 11. Engagement

- [ ] Surveys
- [ ] Recognition
- [ ] Feedback
- [ ] Celebrations card on every dashboard

## 12. Admin restore 1

- [ ] Report catalog
- [ ] Audit log

## 13. Admin restore 2

- [ ] Approval workflow settings
- [ ] Notifications page
- [ ] Real Settings sections
- [ ] Attendance Sources page: priority, device mapping, conflict rule, simulated feed

## 14. Recruitment

- [ ] Recruitment
- [ ] A hire creates the employee and their onboarding
- [ ] Reports

## 15. Payroll

- [ ] Salary structure
- [ ] PF, ESI, PT and TDS
- [ ] Loss of pay
- [ ] Arrears
- [ ] Full and final settlement
- [ ] Payslip PDF
- [ ] Bank file (later)
- [ ] Overtime lines
- [ ] Reports

## 16. Master data

- [ ] Master data

## 17. Restyle 1

- [ ] Charts in area colours
- [ ] HR analytics
- [ ] Nova upgrades: history, new chat, dock, voice, role starters, honesty note
- [ ] Export buttons
- [ ] Dates in words
- [ ] Accent palette and a custom colour

## 18. Restyle 2

- [ ] India map (image upload)
- [ ] Boxy pages
- [ ] Demo text

## 19-20. Fix rounds, including what is parked

- [ ] Remove bulk Absent
- [ ] Wrong check-out correction
- [ ] Mispunch quota
- [ ] Wording pass
- [ ] The screenshot tool waits for the count-up

## 21. Cutover

- [ ] DEMO_MODE off
- [ ] Retire the old site
- [ ] The backend must bootstrap the first Admin
