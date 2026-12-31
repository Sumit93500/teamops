# Data shapes: every stored key

Made by `tools/data-shapes.py` (do not edit by hand; run it again after a change). Every key is stored in the browser's
localStorage under the prefix `officeos:` (a few in sessionStorage, last table). **Existing records are never rewritten:** a
field a newer round adds is simply missing from an older record, and a missing field means "none" (no value, off, not set).
`tools/check-docs.py` flags a key in the code that this page doesn't list.

How a key is written: **collection** = `createCollection` in `assets/js/data/collection.js` (`{ version, nextNum, records }`, ids
with a prefix); **storage.js** = `save` / `load` in `assets/js/core/storage.js` (one JSON value); **raw** = localStorage
directly (the React app's own preferences). `<id>` stands for a person's id (or a page) the key is made with. The shape column
is what the data layer stores when it is first read (a seed or the defaults). An empty one is stored only on the first change
(until then its seed lives in the module named) or only by a person's action (an export, a filter, a tab, a column choice, a wish):
read its shape in that module.

| key | written by | how | shape on first use |
|---|---|---|---|
| accent | `app/src/data/prefs.js`, `assets/js/ui/theme.js` | storage.js |  |
| advance-recoveries | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| advances | `assets/js/data/advances.js` | storage.js |  |
| announcement-reads:<id> | `assets/js/data/announcements.js` | storage.js |  |
| announcements | `assets/js/data/announcements.js`, `assets/js/data/places.js` | storage.js |  |
| appearance | `assets/js/ui/theme.js` | literal |  |
| approval-notices | `assets/js/data/approvers.js` | storage.js |  |
| approval-rules | `assets/js/data/approvers.js` | storage.js |  |
| asset-register | `assets/js/data/asset-register.js`, `assets/js/data/asset-register/box.js`, `assets/js/data/places.js` | storage.js |  |
| asset-requests | `assets/js/data/asset-requests-store.js`, `assets/js/data/store.js` | collection | { version, nextNum, records }; each of records: { id, userId, assetType, reason, replacesTag, status, stage, managerId, ... } |
| assets | `assets/js/data/inventory-import.js`, `assets/js/data/inventory-store.js` | collection | { version, nextNum, records }; each of records: { id, sku, condition, status, holderId, since, location, history } |
| attendance | `app/src/data/stamps.js`, `assets/js/data/attendance-store.js`, `assets/js/data/leave-store.js` | collection | { version, nextNum, records }; each of records: { userId, date, checkIn, checkOut, mode, source, originalCheckIn, originalCheckOut, ... } |
| attendance-bulk | `assets/js/data/attendance-bulk.js`, `assets/js/data/places.js` | storage.js |  |
| attendance-reminders | `assets/js/data/attendance-reminders.js` | storage.js |  |
| attendance-seed | `assets/js/data/attendance-store.js` | storage.js | { date, minutes } |
| attendance-sources | `assets/js/data/attendance-sources.js` | storage.js |  |
| audit-trail | `assets/js/data/audit-trail.js` | storage.js | { version, nextNum, events }; each of events: { id, at, actorId, userId, kind, detail } |
| budgets | `assets/js/data/budgets.js` | storage.js |  |
| calendar-settings | `assets/js/data/calendar.js` | storage.js |  |
| candidates | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| celebrated:<id> | `assets/js/data/celebrations.js` | storage.js |  |
| celebration-banner:<id> | `app/src/ui/celebrations.jsx` | storage.js |  |
| celebration-profile | `assets/js/data/celebrations.js` | storage.js |  |
| claim-links | `assets/js/data/claim-links.js` | storage.js |  |
| clients | `assets/js/data/clients.js`, `assets/js/data/places.js` | storage.js |  |
| cols:<id>:<id> | `app/src/components/Table.jsx` | storage.js |  |
| comp-off | `assets/js/data/comp-off.js`, `assets/js/data/places.js` | storage.js |  |
| company-documents | `assets/js/data/company-documents.js` | storage.js |  |
| company-profile | `assets/js/data/company-store.js` | storage.js |  |
| company-settings | `assets/js/data/company-settings.js`, `assets/js/data/md-seedpack.js` | storage.js |  |
| connected-apps | `assets/js/data/integrations.js` | storage.js |  |
| course-assignments | `assets/js/data/feedback.js`, `assets/js/data/learning.js` | storage.js |  |
| courses | `assets/js/data/feedback.js`, `assets/js/data/learning.js`, `assets/js/data/master-data.js` | storage.js |  |
| created-on | `assets/js/data/created-on.js` | storage.js | { version, days } |
| credentials | `assets/js/data/credentials.js` | storage.js | { version, accounts, attempts, used } |
| delegations | `assets/js/data/approvers.js` | storage.js |  |
| deleted-names | `assets/js/data/store.js` | storage.js |  |
| departments | `assets/js/data/store.js` | storage.js | { version, records }; each of records: { code, name, head, active } |
| device-token | `app/src/pages/MyProfile.jsx`, `assets/js/data/devices-store.js` | storage.js | { token, createdAt } |
| devices | `assets/js/data/devices-store.js`, `assets/js/data/places.js` | storage.js |  |
| doc-acknowledgements | `assets/js/data/company-documents.js` | storage.js |  |
| employee-records | `assets/js/data/employee-record.js`, `assets/js/data/payroll-payments.js` | storage.js |  |
| employment-history | `assets/js/data/employment-history.js` | storage.js |  |
| engagement-answers:<id> | `assets/js/data/surveys.js` | storage.js |  |
| engagement-events | `assets/js/data/company-events.js`, `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| engagement-participation:<id> | `assets/js/data/surveys.js` | storage.js |  |
| engagement-poll-votes:<id> | `assets/js/data/polls.js` | storage.js |  |
| engagement-polls | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js`, `assets/js/data/polls.js` | storage.js |  |
| engagement-receipts:<id> | `assets/js/data/suggestions.js` | storage.js |  |
| engagement-rsvps | `assets/js/data/company-events.js`, `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| engagement-suggestions | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js`, `assets/js/data/suggestions.js` | storage.js |  |
| engagement-surveys | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js`, `assets/js/data/surveys.js` | storage.js |  |
| engagement-values | `assets/js/data/company-values.js`, `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| error-log | `assets/js/data/error-log.js` | collection |  |
| exit-asset-recovery | `assets/js/data/exit-recovery.js` | storage.js |  |
| exit-interviews | `assets/js/data/exits.js`, `assets/js/data/master-data.js` | storage.js |  |
| exit-notice-actions | `assets/js/data/exit-notice.js` | storage.js |  |
| exit-plans | `assets/js/data/exit-recovery.js`, `assets/js/data/exits.js`, `assets/js/data/settlements.js` | storage.js |  |
| exit-requests | `assets/js/data/exit-notice.js`, `assets/js/data/exit-recovery.js`, `assets/js/data/exits.js` and 1 more | storage.js |  |
| expense-claims | `assets/js/data/expenses-store.js`, `assets/js/data/store.js` | collection | { version, nextNum, records }; each of records: { id, userId, category, amount, date, reason, receipt, status, ... } |
| expense-settings | `assets/js/data/expense-settings.js` | storage.js |  |
| festival-themes | `assets/js/data/festivals.js` | storage.js |  |
| files | `assets/js/data/files.js`, `assets/js/data/places.js` | storage.js |  |
| filters:<id>:<id> | `app/src/components/Table.jsx`, `app/src/pages/Reports.jsx` | storage.js |  |
| format-settings | `assets/js/data/company-settings.js`, `assets/js/data/md-seedpack.js` | storage.js |  |
| helpdesk-settings | `assets/js/data/helpdesk.js` | storage.js |  |
| helpdesk-tickets | `assets/js/data/helpdesk.js`, `assets/js/data/master-data.js` | storage.js |  |
| holidays | `assets/js/data/holidays.js` | collection | { version, nextNum, records }; each of records: { date, name, kind, id } |
| home-locations | `assets/js/data/locations-store.js`, `assets/js/data/places.js` | storage.js |  |
| idle-notice | `assets/js/core/idle.js` | raw |  |
| import-history | `assets/js/data/import-history.js` | storage.js |  |
| interviews | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| inventory-items | `assets/js/data/inventory-import.js`, `assets/js/data/inventory-store.js` | collection | { version, nextNum, records }; each of records: { id, sku, name, category, assetType, reorderLevel, unitPrice, location, ... } |
| it-desk | `assets/js/data/it-store.js`, `assets/js/data/places.js` | storage.js |  |
| it-licences | `assets/js/data/licences.js`, `assets/js/data/places.js` | storage.js |  |
| joiners | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| kb-articles | `assets/js/data/knowledge.js` | storage.js |  |
| kb-deflected | `assets/js/data/knowledge.js` | storage.js |  |
| last-activity | `app/src/data/bus.js`, `assets/js/core/idle.js` | raw |  |
| leave-openings | `assets/js/data/leave-openings.js` | storage.js |  |
| leave-policy | `assets/js/data/leave-policy.js`, `assets/js/data/md-seedpack.js`, `assets/js/data/places.js` | storage.js |  |
| leave-requests | `assets/js/data/leave-store.js`, `assets/js/data/store.js` | collection | { version, nextNum, records }; each of records: { id, userId, type, from, to, duration, days, reason, ... } |
| leave-rules | `app/src/ui/leaveRules.jsx`, `assets/js/data/leave-rules.js` | storage.js |  |
| letter-templates | `assets/js/data/letters.js` | storage.js |  |
| letters-issued | `assets/js/data/letters.js` | storage.js |  |
| location-changes | `assets/js/data/locations-store.js`, `assets/js/data/places.js` | storage.js |  |
| mail-outbox | `assets/js/data/mail-outbox.js` | storage.js | { version, nextNum, mails }; each of mails: { id, at, expiresAt } |
| manager-flags | `assets/js/data/approvers.js` | storage.js |  |
| md-cost-centres | `assets/js/data/master-data.js` | storage.js |  |
| md-designation-grades | `assets/js/data/exit-notice.js`, `assets/js/data/master-data.js` | storage.js |  |
| md-grades | `assets/js/data/exit-notice.js`, `assets/js/data/master-data.js` | storage.js |  |
| mileage | `assets/js/data/mileage.js` | storage.js |  |
| my-documents:<id> | `assets/js/data/master-data.js`, `assets/js/data/my-documents.js` | storage.js |  |
| nav-faded | `app/src/shell/navWide.js` | literal |  |
| nav-groups:<id> | `app/src/shell/navFolds.js` | raw |  |
| nav-open:<id> | `app/src/shell/navFolds.js` | raw |  |
| night-fix | `assets/js/data/night-fix.js`, `assets/js/data/places.js` | storage.js |  |
| notice-by-grade | `assets/js/data/exit-notice.js` | storage.js |  |
| notification-prefs:<id> | `assets/js/data/notification-settings.js` | storage.js |  |
| notification-settings | `assets/js/data/md-seedpack.js`, `assets/js/data/notification-settings.js` | storage.js |  |
| nova-hinted:<id> | `app/src/nova/Nova.jsx` | raw |  |
| nova-settings | `assets/js/data/nova-settings.js` | storage.js |  |
| nova-voice-notice:<id> | `app/src/nova/voicePrefs.js` | literal |  |
| nova-voice:<id> | `app/src/nova/voicePrefs.js` | literal |  |
| offers | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| offices | `assets/js/data/md-quality.js`, `assets/js/data/offices-store.js`, `assets/js/data/places.js` | storage.js |  |
| onboarding-plans | `assets/js/data/onboarding.js` | storage.js |  |
| onboarding-templates | `assets/js/data/checklists.js` | storage.js |  |
| overtime | `assets/js/data/overtime-store.js`, `assets/js/data/places.js` | storage.js |  |
| pay-rules | `assets/js/data/md-seedpack.js`, `assets/js/data/pay-rules.js`, `assets/js/data/places.js` | storage.js |  |
| pay-settings | `assets/js/data/pay-settings.js`, `assets/js/data/places.js` | storage.js |  |
| pay-snapshots | `assets/js/data/advance-recovery.js`, `assets/js/data/pay-inputs-store.js`, `assets/js/data/pay-items.js` and 3 more | storage.js |  |
| pay-structures | `assets/js/data/pay-structure.js`, `assets/js/data/places.js` | storage.js |  |
| payitems | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| payroll-arrears | `assets/js/data/pay-payment-store.js` | storage.js |  |
| payroll-files | `assets/js/data/pay-payment-store.js` | storage.js |  |
| payroll-notices | `assets/js/data/pay-notices.js`, `assets/js/data/pay-payment-store.js` | storage.js |  |
| payroll-ot-paid | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| payroll-ot-settings | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| payroll-payments | `assets/js/data/pay-payment-store.js` | storage.js |  |
| payroll-pf-settings | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| payroll-rec-links | `assets/js/data/engagement-common.js`, `assets/js/data/pay-increments.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| payroll-runs | `assets/js/data/holidays.js`, `assets/js/data/pay-inputs-store.js`, `assets/js/data/pay-settings.js` and 6 more | collection |  |
| perf-360 | `assets/js/data/peer-360.js` | storage.js |  |
| perf-360-responders | `assets/js/data/peer-360.js` | storage.js |  |
| perf-calibration | `assets/js/data/perf-stages.js` | storage.js |  |
| perf-cycles | `assets/js/data/perf-cycles.js` | storage.js |  |
| perf-feedback | `assets/js/data/feedback.js`, `assets/js/data/learning.js` | storage.js |  |
| perf-feedback-requests | `assets/js/data/feedback.js`, `assets/js/data/learning.js` | storage.js |  |
| perf-goals | `assets/js/data/perf-goals.js` | storage.js |  |
| perf-manager-reviews | `assets/js/data/manager-reviews.js` | storage.js |  |
| perf-oneonones | `assets/js/data/one-on-ones.js` | storage.js |  |
| perf-plans | `assets/js/data/improvement-plans.js` | storage.js |  |
| perf-recommendations | `assets/js/data/pay-recommendations.js` | storage.js |  |
| perf-releases | `assets/js/data/perf-stages.js`, `assets/js/data/review-results.js` | storage.js |  |
| perf-self-reviews | `assets/js/data/self-reviews.js` | storage.js |  |
| petty-cash | `assets/js/data/petty-cash.js` | storage.js |  |
| pins:<id> | `app/src/shell/navPins.js` | raw |  |
| place-settings | `assets/js/data/place-settings.js`, `assets/js/data/places.js` | storage.js |  |
| policies | `assets/js/data/places.js`, `assets/js/data/policies.js` | storage.js |  |
| policy-acks | `assets/js/data/places.js`, `assets/js/data/policies.js` | storage.js |  |
| prefs | `app/src/data/prefs.js` | literal |  |
| prefs:<id> | `app/src/data/prefs.js` | literal |  |
| prefs:carried | `app/src/data/prefs.js` | literal |  |
| rec-candidates | `assets/js/data/rec-store.js` | storage.js |  |
| rec-interviews | `assets/js/data/rec-store.js` | storage.js |  |
| rec-joiner-drafts | `assets/js/data/rec-store.js` | storage.js |  |
| rec-notices | `assets/js/data/rec-notices.js`, `assets/js/data/rec-store.js` | storage.js |  |
| rec-offer-comp:<id> | `assets/js/data/rec-offers.js` | storage.js |  |
| rec-offers | `assets/js/data/rec-store.js` | storage.js |  |
| rec-referrals | `assets/js/data/rec-store.js` | storage.js |  |
| rec-requisitions | `assets/js/data/rec-store.js` | storage.js |  |
| rec-resume:<id> | `assets/js/data/rec-candidates.js` | storage.js |  |
| rec-scorecards | `assets/js/data/rec-store.js` | storage.js |  |
| rec-settings | `assets/js/data/rec-settings.js`, `assets/js/data/rec-store.js` | storage.js |  |
| recent:<id> | `app/src/data/hooks.js`, `app/src/shell/backNav.js` | raw |  |
| referrals | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| region-settings | `assets/js/data/master-data.js`, `assets/js/data/md-seedpack.js`, `assets/js/data/region-settings.js` | storage.js |  |
| regularizations | `assets/js/data/attendance-store.js`, `assets/js/data/store.js` | collection | { version, nextNum, records }; each of records: { id, userId, date, issue, time, recordedTime, reason, status, ... } |
| reminder-dismissed | `assets/js/data/reminders.js` | storage.js |  |
| reminder-rules | `assets/js/data/reminders.js` | storage.js |  |
| report-catalog-settings | `assets/js/data/report-settings.js` | storage.js |  |
| report-filters:<id> | `assets/js/data/reports.js` | storage.js |  |
| report-views | `assets/js/data/report-views.js` | storage.js |  |
| requisitions | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| rhythm-chart:<id> | `app/src/ui/AdminHome.jsx` | literal |  |
| rhythm:<id> | `app/src/ui/AdminHome.jsx` | literal |  |
| rows:<id> | `app/src/ui/rowDensity.js` | storage.js |  |
| salaries | `assets/js/data/payroll-store.js` | collection | { version, nextNum, records }; each of records: { id, userId, gross, effectiveFrom, regime } |
| salary-proposals | `assets/js/data/payroll-store.js`, `assets/js/data/store.js` | collection |  |
| saved-places | `assets/js/data/places.js`, `assets/js/data/reports-ft1.js`, `assets/js/data/saved-places.js` | storage.js |  |
| scorecards | `assets/js/data/engagement-common.js`, `assets/js/data/pay-inputs-store.js` | storage.js |  |
| search-recent:<id> | `assets/js/data/search-data.js` | storage.js |  |
| security-settings | `assets/js/data/company-settings.js` | storage.js |  |
| session | `app/src/data/fileUrls.js`, `app/src/data/hooks.js`, `app/src/data/prefs.js` and 1 more | raw |  |
| settlements | `assets/js/data/pay-payment-store.js` | storage.js |  |
| shift-assignments | `assets/js/data/places.js`, `assets/js/data/shift-assignments.js`, `assets/js/data/shifts-store.js` | storage.js |  |
| shift-requests | `assets/js/data/places.js`, `assets/js/data/shift-requests.js` | storage.js |  |
| shift-settings | `assets/js/data/places.js`, `assets/js/data/shift-settings.js` | storage.js |  |
| shifts | `assets/js/data/places.js`, `assets/js/data/shifts-store.js` | storage.js |  |
| short-leave | `assets/js/data/leave-rules.js` | storage.js |  |
| sidebar | `app/src/shell/navWide.js` | storage.js |  |
| stock-ledger | `assets/js/data/places.js`, `assets/js/data/stock-ledger.js` | storage.js |  |
| stock-movements | `assets/js/data/inventory-import.js`, `assets/js/data/inventory-store.js` | collection | { version, nextNum, records }; each of records: { id, sku, type, change, at, recordedBy, reference, note, ... } |
| tabs:<id> | `app/src/data/hooks.js`, `app/src/shell/openTabs.js` | literal |  |
| tally-config | `assets/js/data/tally-store.js` | storage.js |  |
| tally-exports | `assets/js/data/tally-store.js` | storage.js |  |
| tally-marks | `assets/js/data/tally-store.js` | storage.js |  |
| tally-masters | `assets/js/data/tally-store.js` | storage.js |  |
| tasks | `assets/js/data/tasks-store.js` | storage.js |  |
| test-crash | `app/src/components/ErrorBoundary.jsx` | literal |  |
| theme | `app/src/data/prefs.js`, `assets/js/ui/theme.js` | storage.js |  |
| tour-now | `app/src/ui/tour.js` | literal |  |
| tour:<id> | `app/src/ui/tour.js` | storage.js |  |
| training-records | `assets/js/data/feedback.js`, `assets/js/data/learning.js` | storage.js |  |
| trips | `assets/js/data/travel.js` | storage.js |  |
| unlock-requests | `assets/js/data/places.js`, `assets/js/data/unlock-requests.js` | storage.js |  |
| users | `assets/js/data/employment.js`, `assets/js/data/store.js` | storage.js | { version, nextIdNum, records }; each of records: { id, name, email, department, designation, role, status, phone, ... } |
| vendors | `assets/js/data/inventory-import.js`, `assets/js/data/inventory-store.js` | collection | { version, nextNum, records }; each of records: { id, name, contactName, phone, supplies, terms, status } |
| visits | `assets/js/data/places.js`, `assets/js/data/visits-store.js` | storage.js |  |
| wishes | `assets/js/data/celebrations.js` | storage.js |  |
| workflow-settings | `assets/js/data/md-seedpack.js`, `assets/js/data/workflow-settings.js` | storage.js |  |

## sessionStorage (this tab only)

| key | written by |
|---|---|
| officeos:<id> | `app/src/ui/tableFilters.js` |
| officeos:nav-faded | `app/src/shell/navWide.js` |
| officeos:rhythm-chart:<id> | `app/src/ui/AdminHome.jsx` |
| officeos:rhythm:<id> | `app/src/ui/AdminHome.jsx` |
| officeos:tabs:<id> | `app/src/data/hooks.js`, `app/src/shell/openTabs.js` |
| officeos:test-crash | `app/src/components/ErrorBoundary.jsx` |
| officeos:tour-now | `app/src/ui/tour.js` |

## The audit trail's kinds

Each row of the `audit-trail` key is `{ id, at, actorId, userId, kind, detail }`. Its kinds, in `AUDIT_KINDS` order
(`assets/js/data/audit-trail.js`, 404 in all): `nova-action` (Round C) is a change Nova made after the person pressed
Confirm; its detail is the action's name only (open-page, check-in, check-out, apply-leave, add-task, raise-ticket, decide-leave,
mark-read).

account-created, link-used, password-set, password-changed, reset-requested, reset-issued, reset-used, temp-issued, signin-failed, locked, unlocked, disabled, enabled, signin, field-changed, field-revealed, change-requested, change-approved, change-rejected, visit-requested, visit-assigned, visit-approved, visit-rejected, visit-cancelled, visit-started, visit-completed, visit-location-ok, visit-location-rejected, visit-day-completed, file-added, file-viewed, file-replaced, file-removed, file-purged, stock-item-added, stock-item-changed, stock-moved, stock-reversed, asset-added, asset-changed, asset-issued, asset-returned, asset-maintenance-opened, asset-maintenance-closed, asset-retired, asset-disposed, vendor-added, vendor-changed, vendor-removed, depreciation-changed, it-request-created, it-request-assigned, it-request-submitted, it-request-approved, it-request-rejected, it-request-cancelled, it-request-executed, it-override, it-checklist-ticked, it-reviewed, it-sla-changed, licence-added, licence-changed, seat-assigned, seat-revoked, inventory-imported, import-checked, import-done, import-failed, import-refused, export-done, export-refused, export-sensitive-full, task-personal, task-assigned, task-reassigned, task-status, task-cancelled, task-reopened, announcement-posted, announcement-changed, announcement-ended, day-fix-requested, day-fix-approved, day-fix-rejected, day-fix-cancelled, shift-change-requested, shift-swap-agreed, shift-swap-declined, shift-change-approved, shift-change-rejected, shift-change-cancelled, attendance-bulk-marked, attendance-reminder-sent, place-home-enabled, place-office-added, place-settings-changed, place-captured, place-confirmed, place-rejected, place-requested, place-approved, place-declined, place-change-requested, place-change-approved, place-change-rejected, place-change-armed, place-changed, place-change-cancelled, people-manager-set, delegation-set, delegation-ended, approval-escalated, approval-rules-changed, place-temporary-set, place-temporary-ended, travel-requested, travel-approved, travel-rejected, travel-cancelled, travel-closed, travel-policy-changed, advance-requested, advance-approved, advance-rejected, advance-cancelled, advance-paid, advance-recovered, mileage-claimed, petty-fund-set, petty-voucher, petty-voucher-approved, petty-voucher-rejected, petty-replenish-requested, petty-replenished, petty-replenish-rejected, petty-reconciled, budget-set, job-change-recorded, job-change-applied, job-change-cancelled, job-change-refused, job-rules-changed, letter-template-set, letter-issued, letter-voided, reminder-rules-changed, nova-voice-changed, nova-action, festival-themes-changed, region-settings-changed, calendar-setting-changed, checklist-template-set, onboarding-started, onboarding-task-done, onboarding-task-skipped, onboarding-task-reopened, onboarding-completed, exit-requested, exit-approved, exit-rejected, exit-withdrawn, exit-withdrawal-asked, exit-withdrawal-declined, exit-last-day-set, exit-settings-changed, exit-plan-started, exit-task-done, exit-task-skipped, exit-task-reopened, exit-interview-saved, exit-settlement-saved, exit-scheduled, exit-completed, exit-refused, company-document-added, company-document-changed, company-document-version, company-document-archived, document-acknowledged, document-nudged, my-document-added, my-document-removed, my-document-viewed, announcement-drafted, announcement-confirmed, helpdesk-ticket-raised, helpdesk-reply, helpdesk-note, helpdesk-assigned, helpdesk-status-changed, helpdesk-changed, helpdesk-resolved, helpdesk-reopened, helpdesk-withdrawn, helpdesk-rated, helpdesk-settings-changed, kb-article-saved, course-saved, course-assigned, course-assignment-cancelled, training-started, training-submitted, training-completed, perf-cycle-saved, perf-cycle-opened, perf-cycle-closed, goal-saved, goal-sent, goal-approved, goal-changes-asked, goal-change-suggested, goal-change-answered, goal-changed-by-manager, goal-progress, goal-commented, goal-completed, goal-dropped, oneonone-planned, oneonone-action, oneonone-held, oneonone-cancelled, feedback-given, feedback-hidden, feedback-requested, feedback-declined, self-review-saved, self-review-submitted, self-review-reopen-asked, self-review-reopened, self-review-reopen-declined, perf-calibration-dates, perf-release-set, perf-released, perf-review-submitted, perf-reviewer-set, perf-self-review-opened, perf-rating-calibrated, perf-calibration-locked, perf-calibration-unlocked, perf-result-acknowledged, perf-appeal-sent, perf-appeal-decided, perf-360-opened, perf-360-list-sent, perf-360-list-approved, perf-360-list-added, perf-360-answered, perf-plan-proposed, perf-plan-started, perf-plan-declined, perf-plan-withdrawn, perf-plan-acknowledged, perf-plan-noted, perf-plan-checkpoint, perf-plan-closed, perf-recommendation-sent, perf-recommendation-decided, engagement-survey-saved, engagement-survey-opened, engagement-survey-closed, engagement-survey-loop, engagement-comment-hidden, engagement-poll-created, engagement-poll-voted, engagement-poll-closed, engagement-values-saved, engagement-suggestion-sent, engagement-suggestion-answered, engagement-event-saved, engagement-event-published, engagement-event-cancelled, engagement-rsvp, report-disabled, report-enabled, report-recommended, report-unrecommended, report-group-renamed, report-view-saved, report-view-shared, report-view-deleted, report-exported, audit-viewed, audit-exported, workflow-changed, workflow-reset, notification-setting-changed, notification-prefs-changed, company-settings-changed, attendance-source-added, attendance-source-changed, attendance-source-key-changed, attendance-source-removed, attendance-source-imported, rec-requisition-saved, rec-requisition-deleted, rec-requisition-sent, rec-requisition-approved, rec-requisition-rejected, rec-requisition-held, rec-requisition-resumed, rec-requisition-closed, rec-candidate-added, rec-candidate-changed, rec-candidate-linked, rec-candidate-moved, rec-referral-made, rec-interview-scheduled, rec-interview-rescheduled, rec-interview-cancelled, rec-interview-outcome, rec-scorecard-submitted, rec-scorecard-corrected, rec-offer-prepared, rec-offer-approved, rec-offer-rejected, rec-offer-sent, rec-offer-accepted, rec-offer-declined, rec-offer-expired, rec-offer-cancelled, rec-joiner-drafted, rec-joiner-created, rec-joiner-cancelled, rec-settings-changed, payroll-pf-set, payroll-ot-switched, payroll-ot-cap-changed, payroll-ot-eligible-set, payroll-ot-paid, payroll-limit-changed, payroll-rec-proposed, advance-plan-set, advance-plan-stopped, advance-month-skipped, advance-recovered-in-pay, payitem-added, payitem-approved, payitem-rejected, payitem-cancelled, payitem-paid, payroll-file-made, payroll-file-downloaded, payroll-paid, payroll-failed, payroll-held, payroll-released, payroll-arrears-added, advance-recovered-in-settlement, settlement-built, settlement-sent, settlement-notice-waived, settlement-approved-hr, settlement-approved, settlement-rejected, settlement-paid, settlement-setting-changed, md-entry-added, md-entry-changed, md-entry-status, md-entry-deleted, md-exported, md-imported, md-seedpack-downloaded, integration-connected, integration-changed, integration-disconnected, exit-asset-marked, exit-asset-waived, exit-notice-waived, exit-notice-bought-out, exit-notice-cleared, policy-drafted, policy-published, policy-retired, policy-acknowledged, export-created, wish-sent, tally-export-created, tally-masters-imported, tally-reconciled, leave-rules-changed, short-leave-taken, short-leave-cancelled, cancel-requested, cancel-approved, cancel-rejected, task-deleted, leave-sent, leave-approved, leave-rejected, leave-withdrawn, claim-sent, claim-approved, claim-rejected, claim-paid, claim-cancelled, correction-requested, correction-approved, correction-rejected, correction-cancelled, shift-assigned, shift-assignment-ended, shift-assignment-cancelled

## Keys made by an expression

These calls build their key at run time from a variable this tool can't read; each one's key
is listed above where the variable's values are constants elsewhere.

- app/src/shell/backNav.js: localStorage(k)
- app/src/shell/navWide.js: load(personKey()
- app/src/shell/navWide.js: save(personKey()
- assets/js/data/collection.js: load(key)
- assets/js/data/collection.js: removeKey(key)
- assets/js/data/collection.js: save(key)
- assets/js/data/demo-reset.js: localStorage(k)
- assets/js/data/import-engine.js: localStorage(k)
- assets/js/data/pay-inputs-store.js: remove(k)
- assets/js/data/pay-payment-store.js: remove(k)
