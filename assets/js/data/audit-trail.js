// data/audit-trail.js (E1): who did what to an account or an employee record, and when. One list, newest last:
//   "officeos:audit-trail"  { version: 1, nextNum, events: [{ id "AU-n", at (ISO), actorId | null, userId | null, kind, detail }] }
// kind is one of AUDIT_KINDS. detail is plain words for people to read; callers never pass a secret (no password, no token,
// no full bank account, PAN or Aadhaar): the credentials and the employee record stores write here and mask what they name.
// Reads never write; nothing here decides a permission (the stores that log here do).
import { load, save, remove } from "../core/storage.js";

const KEY = "audit-trail";
export const AUDIT_KINDS = [
  "account-created", "link-used", "password-set", "password-changed", "reset-requested", "reset-issued", "reset-used",
  "temp-issued", "signin-failed", "locked", "unlocked", "disabled", "enabled", "signin",
  "field-changed", "field-revealed", "change-requested", "change-approved", "change-rejected",
  "visit-requested", "visit-assigned", "visit-approved", "visit-rejected", "visit-cancelled", "visit-started", "visit-completed", "visit-location-ok", "visit-location-rejected", "visit-day-completed",
  "file-added", "file-viewed", "file-replaced", "file-removed", "file-purged",   // FS1: data/files.js (the file id and name, never the contents)
  // AS1: data/stock-ledger.js and data/asset-register.js (the ids, the kind of change and the field names, never an amount)
  "stock-item-added", "stock-item-changed", "stock-moved", "stock-reversed",
  "asset-added", "asset-changed", "asset-issued", "asset-returned", "asset-maintenance-opened", "asset-maintenance-closed", "asset-retired", "asset-disposed",
  "vendor-added", "vendor-changed", "vendor-removed", "depreciation-changed",
  // IT1: data/it-desk.js and data/licences.js (the request id and type, the step; never a secret or a cost)
  "it-request-created", "it-request-assigned", "it-request-submitted", "it-request-approved", "it-request-rejected", "it-request-cancelled",
  "it-request-executed", "it-override", "it-checklist-ticked", "it-reviewed", "it-sla-changed",
  "licence-added", "licence-changed", "seat-assigned", "seat-revoked",
  "inventory-imported",   // AS2: data/inventory-migrate.js (counts only)
  // I1: data/import-engine.js and data/export.js (the form or module, the file's name, counts; never a cell's value)
  "import-checked", "import-done", "import-failed", "import-refused", "export-done", "export-refused",
  "export-sensitive-full",   // QA-FIX2 (#52): HR or an Admin turned "Hide sensitive details" off for one file
  // TD1: data/tasks-store.js (task ids and statuses only; a personal task is only ever "a personal task was added")
  "task-personal", "task-assigned", "task-reassigned", "task-status", "task-cancelled", "task-reopened",
  // SD1: data/announcements.js (post ids and the audience only, never the words)
  "announcement-posted", "announcement-changed", "announcement-ended",
  // AT1: data/attendance-requests.js, data/shift-requests.js, data/attendance-bulk.js (request ids, dates and counts; the reason stays on the request)
  "day-fix-requested", "day-fix-approved", "day-fix-rejected", "day-fix-cancelled",
  "shift-change-requested", "shift-swap-agreed", "shift-swap-declined", "shift-change-approved", "shift-change-rejected", "shift-change-cancelled",
  "attendance-bulk-marked",
  // RD1: data/attendance-reminders.js (the count and the names)
  "attendance-reminder-sent",
  // CI2: data/saved-places.js, data/place-settings.js, data/locations-store.js (place ids, points, request ids and reasons)
  "place-home-enabled", "place-office-added", "place-settings-changed", "place-captured", "place-confirmed", "place-rejected",
  "place-requested", "place-approved", "place-declined", "place-change-requested", "place-change-approved", "place-change-rejected",
  "place-change-armed", "place-changed", "place-change-cancelled",
  // MG1: data/approvers.js (who, the dates and the kinds, the note) and the stores that record an escalated decision
  "people-manager-set", "delegation-set", "delegation-ended", "approval-escalated", "approval-rules-changed",
  // TE1: data/saved-places.js (CI3: a temporary home set or ended), data/travel.js, data/advances.js, data/mileage.js, data/petty-cash.js,
  // data/budgets.js (ids, dates, amounts in rupees and the reason; never a file)
  "place-temporary-set", "place-temporary-ended",
  "travel-requested", "travel-approved", "travel-rejected", "travel-cancelled", "travel-closed", "travel-policy-changed",
  "advance-requested", "advance-approved", "advance-rejected", "advance-cancelled", "advance-paid", "advance-recovered",
  "mileage-claimed",
  "petty-fund-set", "petty-voucher", "petty-voucher-approved", "petty-voucher-rejected", "petty-replenish-requested", "petty-replenished",
  "petty-replenish-rejected", "petty-reconciled",
  "budget-set",
  // CH1: data/employment-history.js, data/letters.js, data/reminders.js (change ids, fields and dates; letter numbers; never a letter's text)
  "job-change-recorded", "job-change-applied", "job-change-cancelled", "job-change-refused", "job-rules-changed",
  "letter-template-set", "letter-issued", "letter-voided", "reminder-rules-changed",
  "nova-voice-changed",   // FX1: data/nova-settings.js (the Admin's switch for Nova's voice; nothing else about voice is audited)
  "nova-action",   // NV2: data/nova-actions.js, after the person confirmed an action Nova offered (detail: the action's name only)
  "festival-themes-changed",   // Round C, block 2: data/festivals.js (the Admin's festival theme switches; detail: the festival's name and on or off)
  "region-settings-changed",   // RS1: data/region-settings.js (an office's region, a pack's numbers, the longest session)
  "calendar-setting-changed",   // CD1: data/calendar.js (the company switch for birthdays and anniversaries)
  // OX1: data/checklists.js, onboarding.js, exits.js, company-documents.js, my-documents.js, announcements.js (ids, titles of tasks, dates; never
  // what an interview says, a file's contents or an announcement's words)
  "checklist-template-set", "onboarding-started", "onboarding-task-done", "onboarding-task-skipped", "onboarding-task-reopened", "onboarding-completed",
  "exit-requested", "exit-approved", "exit-rejected", "exit-withdrawn", "exit-withdrawal-asked", "exit-withdrawal-declined", "exit-last-day-set",
  "exit-settings-changed", "exit-plan-started", "exit-task-done", "exit-task-skipped", "exit-task-reopened", "exit-interview-saved", "exit-settlement-saved",
  "exit-scheduled", "exit-completed", "exit-refused",
  "company-document-added", "company-document-changed", "company-document-version", "company-document-archived", "document-acknowledged", "document-nudged",
  "my-document-added", "my-document-removed", "my-document-viewed",
  "announcement-drafted", "announcement-confirmed",
  // HD1: data/helpdesk.js, knowledge.js, learning.js (ids, categories and states; never the words of a ticket, note or comment)
  "helpdesk-ticket-raised", "helpdesk-reply", "helpdesk-note", "helpdesk-assigned", "helpdesk-status-changed", "helpdesk-changed",
  "helpdesk-resolved", "helpdesk-reopened", "helpdesk-withdrawn", "helpdesk-rated", "helpdesk-settings-changed", "kb-article-saved",
  "course-saved", "course-assigned", "course-assignment-cancelled", "training-started", "training-submitted", "training-completed",
  // PM1: data/perf-cycles.js, perf-goals.js, one-on-ones.js, feedback.js, self-reviews.js (ids and states only; a feedback row never names the receiver)
  "perf-cycle-saved", "perf-cycle-opened", "perf-cycle-closed",
  "goal-saved", "goal-sent", "goal-approved", "goal-changes-asked", "goal-change-suggested", "goal-change-answered", "goal-changed-by-manager",
  "goal-progress", "goal-commented", "goal-completed", "goal-dropped",
  "oneonone-planned", "oneonone-action", "oneonone-held", "oneonone-cancelled",
  "feedback-given", "feedback-hidden", "feedback-requested", "feedback-declined",
  "self-review-saved", "self-review-submitted", "self-review-reopen-asked", "self-review-reopened", "self-review-reopen-declined",
  // PM2: data/perf-stages.js, manager-reviews.js, calibration.js, review-results.js, peer-360.js, improvement-plans.js, pay-recommendations.js
  // (ids and states only, never a word or a rating; a 360 answer names nobody)
  "perf-calibration-dates", "perf-release-set", "perf-released", "perf-review-submitted", "perf-reviewer-set", "perf-self-review-opened",
  "perf-rating-calibrated", "perf-calibration-locked", "perf-calibration-unlocked", "perf-result-acknowledged", "perf-appeal-sent", "perf-appeal-decided",
  "perf-360-opened", "perf-360-list-sent", "perf-360-list-approved", "perf-360-list-added", "perf-360-answered", "perf-plan-proposed",
  "perf-plan-started", "perf-plan-declined", "perf-plan-withdrawn", "perf-plan-acknowledged", "perf-plan-noted", "perf-plan-checkpoint",
  "perf-plan-closed", "perf-recommendation-sent", "perf-recommendation-decided",
  // EN1: ids and states only, never an answer, a comment, a suggestion's words or who sent an anonymous one
  "engagement-survey-saved", "engagement-survey-opened", "engagement-survey-closed", "engagement-survey-loop", "engagement-comment-hidden",
  "engagement-poll-created", "engagement-poll-voted", "engagement-poll-closed", "engagement-values-saved", "engagement-suggestion-sent",
  "engagement-suggestion-answered", "engagement-event-saved", "engagement-event-published", "engagement-event-cancelled", "engagement-rsvp",
  // AD1: data/report-catalog.js, report-views.js, reports.js, audit-log.js (ids, states and counts; never a row of data or a searched word)
  "report-disabled", "report-enabled", "report-recommended", "report-unrecommended", "report-group-renamed", "report-view-saved",
  "report-view-shared", "report-view-deleted", "report-exported", "audit-viewed", "audit-exported",
  // AD2: data/workflow-settings.js, notification-settings.js, company-settings.js, attendance-sources.js (ids, field names and counts; never a key or a logo)
  "workflow-changed", "workflow-reset", "notification-setting-changed", "notification-prefs-changed", "company-settings-changed",
  "attendance-source-added", "attendance-source-changed", "attendance-source-key-changed", "attendance-source-removed", "attendance-source-imported",
  // RC1: data/rec-*.js (ids and states only; never a candidate's name, a score, a comment, pay or a reason)
  "rec-requisition-saved", "rec-requisition-deleted", "rec-requisition-sent", "rec-requisition-approved", "rec-requisition-rejected",
  "rec-requisition-held", "rec-requisition-resumed", "rec-requisition-closed", "rec-candidate-added", "rec-candidate-changed",
  "rec-candidate-linked", "rec-candidate-moved", "rec-referral-made", "rec-interview-scheduled", "rec-interview-rescheduled",
  "rec-interview-cancelled", "rec-interview-outcome", "rec-scorecard-submitted", "rec-scorecard-corrected", "rec-offer-prepared",
  "rec-offer-approved", "rec-offer-rejected", "rec-offer-sent", "rec-offer-accepted", "rec-offer-declined",
  "rec-offer-expired", "rec-offer-cancelled", "rec-joiner-drafted", "rec-joiner-created", "rec-joiner-cancelled",
  "rec-settings-changed",
  // PY1: data/pf-applicability.js, pay-overtime.js, advance-recovery.js, pay-items.js, pay-increments.js (ids, months and states only; never a reason or an amount)
  "payroll-pf-set", "payroll-ot-switched", "payroll-ot-cap-changed", "payroll-ot-eligible-set", "payroll-ot-paid",
  "payroll-limit-changed", "payroll-rec-proposed", "advance-plan-set", "advance-plan-stopped", "advance-month-skipped",
  "advance-recovered-in-pay", "payitem-added", "payitem-approved", "payitem-rejected", "payitem-cancelled",
  "payitem-paid",
  // PY2: data/payroll-payments.js, settlements.js, pay-arrears.js (ids, states, months, counts and totals; never a name, a reason or an account number)
  "payroll-file-made", "payroll-file-downloaded", "payroll-paid", "payroll-failed", "payroll-held",
  "payroll-released", "payroll-arrears-added", "advance-recovered-in-settlement", "settlement-built", "settlement-sent",
  "settlement-notice-waived", "settlement-approved-hr", "settlement-approved", "settlement-rejected", "settlement-paid",
  "settlement-setting-changed",
  // MD1: data/master-data.js, md-seedpack.js (ids, states and counts only; never a salary band, a name or a person)
  "md-entry-added", "md-entry-changed", "md-entry-status", "md-entry-deleted", "md-exported", "md-imported", "md-seedpack-downloaded",
  // FT1: data/integrations.js (the app's key and the field names, never a value), data/exit-recovery.js and data/exit-notice.js (ids, asset tags,
  // states and days; never a reason's words)
  "integration-connected", "integration-changed", "integration-disconnected",
  "exit-asset-marked", "exit-asset-waived", "exit-notice-waived", "exit-notice-bought-out", "exit-notice-cleared",
  // PL1: data/policies.js (the policy id, its key and the version number; never a policy's words)
  "policy-drafted", "policy-published", "policy-retired", "policy-acknowledged",
  // RT4b: app/src/ui/tableExport.js (a table's Export: the table's name, the format and the row count; never a row of data)
  "export-created",
  // CE1 (Round B): data/celebrations.js (the sender, the person wished and the occasion; never the note's words)
  "wish-sent",
  // TL1: data/tally-store.js (the kind of export and the counts; never a person or an amount)
  "tally-export-created",
  // TL2: data/tally-store.js (counts only: never a ledger, a voucher or an amount)
  "tally-masters-imported", "tally-reconciled",
  // FIN: data/leave-rules.js (which rules changed; a short leave's id, day and part), the cancellation of an approved leave or claim
  // (leave-store.js, expenses-store.js: the id and the decision, never the reason's words), a task deleted by the person who gave it (todo)
  "leave-rules-changed", "short-leave-taken", "short-leave-cancelled", "cancel-requested", "cancel-approved", "cancel-rejected", "task-deleted",
  // QA-FIX 41: data/request-audit.js, from the request stores' own handlers (the request id and the step; never a reason or an amount)
  "leave-sent", "leave-approved", "leave-rejected", "leave-withdrawn",
  "claim-sent", "claim-approved", "claim-rejected", "claim-paid", "claim-cancelled",
  "correction-requested", "correction-approved", "correction-rejected", "correction-cancelled",
  "shift-assigned", "shift-assignment-ended", "shift-assignment-cancelled",
];
export const AUDIT_LABEL = {
  "report-disabled": "Report turned off", "report-enabled": "Report turned on", "report-recommended": "Report marked recommended",   // AD1
  "report-unrecommended": "Report no longer recommended", "report-group-renamed": "Report group renamed", "report-view-saved": "Report view saved",
  "report-view-shared": "Report view shared", "report-view-deleted": "Report view deleted", "report-exported": "Report exported",
  "audit-viewed": "Audit log opened", "audit-exported": "Audit log exported",
  "checklist-template-set": "Checklist template changed", "onboarding-started": "Onboarding started", "onboarding-task-done": "Onboarding task done",   // OX1
  "onboarding-task-skipped": "Onboarding task skipped", "onboarding-task-reopened": "Onboarding task opened again", "onboarding-completed": "Onboarding completed",
  "exit-requested": "Resignation sent", "exit-approved": "Resignation approved", "exit-rejected": "Resignation rejected", "exit-withdrawn": "Resignation withdrawn",
  "exit-withdrawal-asked": "Asked to withdraw a resignation", "exit-withdrawal-declined": "Withdrawal declined", "exit-last-day-set": "Last working day set",
  "exit-settings-changed": "Notice period changed", "exit-plan-started": "Exit plan started", "exit-task-done": "Exit task done", "exit-task-skipped": "Exit task skipped",
  "exit-task-reopened": "Exit task opened again", "exit-interview-saved": "Exit interview saved", "exit-settlement-saved": "Final settlement recorded",
  "exit-scheduled": "Exit set to close on the last day", "exit-completed": "Exit completed", "exit-refused": "Exit couldn't close",
  "company-document-added": "Company document added", "company-document-changed": "Company document changed", "company-document-version": "New version of a document",
  "company-document-archived": "Company document archived or brought back", "document-acknowledged": "Document acknowledged", "document-nudged": "Readers nudged",
  "my-document-added": "Own document added", "my-document-removed": "Own document removed", "my-document-viewed": "Someone's document opened",
  "announcement-drafted": "Announcement draft saved", "announcement-confirmed": "Announcement confirmed as read",
  "helpdesk-ticket-raised": "Helpdesk ticket raised", "helpdesk-reply": "Helpdesk reply", "helpdesk-note": "Internal note added",   // HD1
  "helpdesk-assigned": "Helpdesk ticket assigned", "helpdesk-status-changed": "Helpdesk status changed", "helpdesk-changed": "Helpdesk ticket changed",
  "helpdesk-resolved": "Helpdesk ticket resolved", "helpdesk-reopened": "Helpdesk ticket reopened", "helpdesk-withdrawn": "Helpdesk ticket withdrawn",
  "helpdesk-rated": "Helpdesk ticket rated", "helpdesk-settings-changed": "Helpdesk settings changed", "kb-article-saved": "Help article saved",
  "course-saved": "Course saved", "course-assigned": "Course assigned", "course-assignment-cancelled": "Course assignment cancelled",
  "training-started": "Course started", "training-submitted": "Course sent to HR", "training-completed": "Course completed",
  "perf-cycle-saved": "Review cycle saved", "perf-cycle-opened": "Review cycle opened", "perf-cycle-closed": "Review cycle closed",   // PM1
  "goal-saved": "Goal saved", "goal-sent": "Goal sent for approval", "goal-approved": "Goal approved", "goal-changes-asked": "Changes asked to a goal",
  "goal-change-suggested": "Change to a goal suggested", "goal-change-answered": "Suggested change answered", "goal-changed-by-manager": "Goal changed by the manager",
  "goal-progress": "Goal progress updated", "goal-commented": "Comment on a goal", "goal-completed": "Goal completed", "goal-dropped": "Goal dropped",
  "oneonone-planned": "1:1 planned", "oneonone-action": "1:1 action updated", "oneonone-held": "1:1 held", "oneonone-cancelled": "1:1 cancelled",
  "feedback-given": "Feedback given", "feedback-hidden": "Public praise hidden or shown", "feedback-requested": "Feedback requested", "feedback-declined": "Feedback request declined",
  "self-review-saved": "Self-review draft saved", "self-review-submitted": "Self-review submitted", "self-review-reopen-asked": "Asked to reopen a self-review",
  "self-review-reopened": "Self-review reopened", "self-review-reopen-declined": "Reopening a self-review declined",
  // PM2
  "perf-calibration-dates": "Calibration dates set", "perf-release-set": "Release day of the results set", "perf-released": "Results released",
  "perf-review-submitted": "Manager review submitted", "perf-reviewer-set": "Reviewer set", "perf-self-review-opened": "Self-review read by HR",
  "perf-rating-calibrated": "Rating changed in calibration", "perf-calibration-locked": "Calibration locked", "perf-calibration-unlocked": "Calibration unlocked",
  "perf-result-acknowledged": "Result acknowledged", "perf-appeal-sent": "Appeal sent", "perf-appeal-decided": "Appeal decided",
  "perf-360-opened": "360 feedback opened", "perf-360-list-sent": "360 list sent", "perf-360-list-approved": "360 list approved",
  "perf-360-list-added": "Someone added to a 360 list", "perf-360-answered": "360 answer sent", "perf-plan-proposed": "Improvement plan proposed",
  "perf-plan-started": "Improvement plan started", "perf-plan-declined": "Improvement plan not started", "perf-plan-withdrawn": "Improvement plan withdrawn",
  "perf-plan-acknowledged": "Improvement plan acknowledged", "perf-plan-noted": "Note on an improvement plan", "perf-plan-checkpoint": "Checkpoint of an improvement plan recorded",
  "perf-plan-closed": "Improvement plan closed", "perf-recommendation-sent": "Recommendation sent", "perf-recommendation-decided": "Recommendation decided",
  "engagement-survey-saved": "Survey saved", "engagement-survey-opened": "Survey opened", "engagement-survey-closed": "Survey closed",
  "engagement-survey-loop": "What happens next written for a survey", "engagement-comment-hidden": "Survey comment hidden",
  "engagement-poll-created": "Poll started", "engagement-poll-voted": "Poll vote", "engagement-poll-closed": "Poll closed",
  "engagement-values-saved": "Company values changed", "engagement-suggestion-sent": "Suggestion sent", "engagement-suggestion-answered": "Suggestion answered",
  "engagement-event-saved": "Event saved", "engagement-event-published": "Event published", "engagement-event-cancelled": "Event cancelled",
  "engagement-rsvp": "Event answer",
  "workflow-changed": "Approval workflow changed", "workflow-reset": "Approval workflow reset", "notification-setting-changed": "Notification changed",
  "notification-prefs-changed": "Own notifications changed", "company-settings-changed": "Settings changed",
  "attendance-source-added": "Attendance source added", "attendance-source-changed": "Attendance source changed", "attendance-source-key-changed": "Attendance source key changed",
  "attendance-source-removed": "Attendance source removed", "attendance-source-imported": "Attendance imported from a source",
  "nova-voice-changed": "Nova voice switch changed",   // FX1
  "nova-action": "Action confirmed in Nova",   // NV2
  "festival-themes-changed": "Festival themes changed",   // Round C, block 2
  "region-settings-changed": "Region and overtime rules changed",   // RS1
  "calendar-setting-changed": "Calendar setting changed",   // CD1
  "job-change-recorded": "Job change recorded", "job-change-applied": "Job change applied", "job-change-cancelled": "Job change cancelled",   // CH1
  "job-change-refused": "Job change couldn't take effect", "job-rules-changed": "Job change rules changed", "letter-template-set": "Letter template changed",
  "letter-issued": "Letter issued", "letter-voided": "Letter voided", "reminder-rules-changed": "Reminder rules changed",
  "place-temporary-set": "Temporary home set", "place-temporary-ended": "Temporary home ended",   // TE1
  "travel-requested": "Trip requested", "travel-approved": "Trip approved", "travel-rejected": "Trip rejected", "travel-cancelled": "Trip cancelled",
  "travel-closed": "Trip closed", "travel-policy-changed": "Travel and expense settings changed",
  "advance-requested": "Advance requested", "advance-approved": "Advance approved", "advance-rejected": "Advance rejected",
  "advance-cancelled": "Advance cancelled", "advance-paid": "Advance paid out", "advance-recovered": "Advance recovery recorded", "mileage-claimed": "Mileage or fuel claimed",
  "petty-fund-set": "Petty cash fund set", "petty-voucher": "Petty cash voucher", "petty-voucher-approved": "Petty cash voucher approved",
  "petty-voucher-rejected": "Petty cash voucher rejected", "petty-replenish-requested": "Petty cash top-up asked for",
  "petty-replenished": "Petty cash topped up", "petty-replenish-rejected": "Petty cash top-up refused", "petty-reconciled": "Petty cash counted",
  "budget-set": "Budget set",
  "people-manager-set": "People manager changed", "delegation-set": "Approvals handed on", "delegation-ended": "Delegation ended",
  "approval-escalated": "Escalated approval decided", "approval-rules-changed": "Approval rules changed",
  "place-home-enabled": "Home check-in", "place-office-added": "Extra offices", "place-settings-changed": "Check-in settings", "place-captured": "Location saved",
  "place-confirmed": "Location confirmed", "place-rejected": "Location rejected", "place-requested": "Temporary place requested", "place-approved": "Temporary place approved",
  "place-declined": "Temporary place refused", "place-change-requested": "Location change requested", "place-change-approved": "Location change approved",
  "place-change-rejected": "Location change refused", "place-change-armed": "New capture asked for", "place-changed": "Location changed", "place-change-cancelled": "Location change cancelled",
  "account-created": "Account created", "link-used": "Set-password link used", "password-set": "Password set",
  "password-changed": "Password changed", "reset-requested": "Reset requested", "reset-issued": "Reset link issued",
  "reset-used": "Reset link used", "temp-issued": "Temporary password issued", "signin-failed": "Failed sign-ins",
  locked: "Locked", unlocked: "Unlocked", disabled: "Sign-in disabled", enabled: "Sign-in enabled", signin: "Signed in",
  "field-changed": "Field changed", "field-revealed": "Sensitive field shown", "change-requested": "Change requested",
  "change-approved": "Change approved", "change-rejected": "Change rejected",
  "visit-requested": "Visit requested", "visit-assigned": "Visit assigned", "visit-approved": "Visit approved", "visit-rejected": "Visit rejected",
  "visit-cancelled": "Visit cancelled", "visit-started": "Visit started", "visit-completed": "Visit completed", "visit-location-ok": "Visit location accepted",
  "visit-location-rejected": "Visit location rejected", "visit-day-completed": "Visit day completed",
  "file-added": "File added", "file-viewed": "File viewed", "file-replaced": "File replaced", "file-removed": "File removed", "file-purged": "File deleted",
  "stock-item-added": "Stock item added", "stock-item-changed": "Stock item changed", "stock-moved": "Stock movement recorded", "stock-reversed": "Stock movement corrected",
  "asset-added": "Asset added", "asset-changed": "Asset changed", "asset-issued": "Asset issued", "asset-returned": "Asset returned",
  "asset-maintenance-opened": "Asset sent for maintenance", "asset-maintenance-closed": "Asset back from maintenance", "asset-retired": "Asset retired",
  "asset-disposed": "Asset disposed of", "vendor-added": "Vendor added", "vendor-changed": "Vendor changed", "vendor-removed": "Vendor deleted",
  "depreciation-changed": "Depreciation settings changed",
  "it-request-created": "IT request raised", "it-request-assigned": "IT request assigned", "it-request-submitted": "IT request sent for approval",
  "it-request-approved": "IT request approved", "it-request-rejected": "IT request rejected", "it-request-cancelled": "IT request cancelled",
  "it-request-executed": "IT request carried out", "it-override": "Admin override on an IT step", "it-checklist-ticked": "Offboarding item done",
  "it-reviewed": "IT activity reviewed", "it-sla-changed": "IT response times changed", "licence-added": "Licence added", "licence-changed": "Licence changed",
  "seat-assigned": "Licence seat assigned", "seat-revoked": "Licence seat revoked", "inventory-imported": "Old inventory imported",
  "import-checked": "Import file checked", "import-done": "Import done", "import-failed": "Import failed (rolled back)", "import-refused": "Import refused",
  "export-done": "Export downloaded", "export-refused": "Export refused", "export-sensitive-full": "Exported full sensitive details",
  "task-personal": "Personal task added", "task-assigned": "Task assigned", "task-reassigned": "Task reassigned", "task-status": "Task status changed", "task-cancelled": "Task cancelled", "task-reopened": "Task reopened",
  "announcement-posted": "Announcement posted", "announcement-changed": "Announcement changed", "announcement-ended": "Announcement taken down",
  "day-fix-requested": "Attendance fix asked for", "day-fix-approved": "Attendance fix approved", "day-fix-rejected": "Attendance fix rejected", "day-fix-cancelled": "Attendance fix cancelled",
  "shift-change-requested": "Shift change asked for", "shift-swap-agreed": "Shift swap agreed to", "shift-swap-declined": "Shift swap declined",
  "shift-change-approved": "Shift change approved", "shift-change-rejected": "Shift change rejected", "shift-change-cancelled": "Shift change cancelled",
  "attendance-bulk-marked": "Attendance marked in bulk", "attendance-reminder-sent": "Attendance reminder sent",
  "rec-requisition-saved": "Opening draft saved", "rec-requisition-deleted": "Opening draft deleted", "rec-requisition-sent": "Opening sent for approval",
  "rec-requisition-approved": "Opening approved at a stage", "rec-requisition-rejected": "Opening not approved", "rec-requisition-held": "Opening put on hold",
  "rec-requisition-resumed": "Opening opened again", "rec-requisition-closed": "Opening closed", "rec-candidate-added": "Candidate added",
  "rec-candidate-changed": "Candidate changed", "rec-candidate-linked": "Candidate added to an opening", "rec-candidate-moved": "Candidate moved to a stage",
  "rec-referral-made": "Candidate referred", "rec-interview-scheduled": "Interview scheduled", "rec-interview-rescheduled": "Interview moved",
  "rec-interview-cancelled": "Interview cancelled", "rec-interview-outcome": "Interview outcome recorded", "rec-scorecard-submitted": "Scorecard submitted",
  "rec-scorecard-corrected": "Scorecard corrected", "rec-offer-prepared": "Offer prepared", "rec-offer-approved": "Offer approved at a stage",
  "rec-offer-rejected": "Offer not approved", "rec-offer-sent": "Offer sent", "rec-offer-accepted": "Offer accepted",
  "rec-offer-declined": "Offer declined", "rec-offer-expired": "Offer expired", "rec-offer-cancelled": "Offer cancelled",
  "rec-joiner-drafted": "Joiner draft made", "rec-joiner-created": "Employee created from a joiner draft", "rec-joiner-cancelled": "Joiner draft cancelled",
  "rec-settings-changed": "Recruitment settings changed",
  "payroll-pf-set": "PF and ESI setting changed", "payroll-ot-switched": "Overtime in pay turned on or off", "payroll-ot-cap-changed": "Overtime limit changed",
  "payroll-ot-eligible-set": "Overtime eligibility changed", "payroll-ot-paid": "Overtime paid in a run", "payroll-limit-changed": "Deduction limit changed",
  "payroll-rec-proposed": "Salary proposal made from a recommendation", "advance-plan-set": "Advance: paying back from pay set", "advance-plan-stopped": "Advance: paying back from pay stopped",
  "advance-month-skipped": "Advance: a month skipped", "advance-recovered-in-pay": "Advance paid back in a run", "payitem-added": "One-time item added",
  "payitem-approved": "One-time item approved", "payitem-rejected": "One-time item not approved", "payitem-cancelled": "One-time item cancelled",
  "payitem-paid": "One-time item in an approved run",
  "payroll-file-made": "Bank file made", "payroll-file-downloaded": "Bank file downloaded", "payroll-paid": "Payments marked paid",
  "payroll-failed": "Payment marked failed", "payroll-held": "Payment held", "payroll-released": "Payment released",
  "payroll-arrears-added": "Arrears added as one-time items", "advance-recovered-in-settlement": "Advance closed in a final settlement", "settlement-built": "Final settlement built",
  "settlement-sent": "Final settlement sent for approval", "settlement-notice-waived": "Final settlement: notice waived or charged", "settlement-approved-hr": "Final settlement approved by HR",
  "settlement-approved": "Final settlement approved", "settlement-rejected": "Final settlement not approved", "settlement-paid": "Final settlement paid",
  "settlement-setting-changed": "Leave paid out on leaving changed",
  "md-entry-added": "Master data entry added", "md-entry-changed": "Master data entry changed", "md-entry-status": "Master data entry switched on or off",   // MD1
  "md-entry-deleted": "Master data entry deleted", "md-exported": "Master data list exported", "md-imported": "Master data list imported", "md-seedpack-downloaded": "Seed pack downloaded",
  "integration-connected": "Connected app connected", "integration-changed": "Connected app settings changed", "integration-disconnected": "Connected app disconnected",   // FT1
  "exit-asset-marked": "Exit asset recorded", "exit-asset-waived": "Exit asset waived or waiver taken back", "exit-notice-waived": "Notice shortfall waived",
  "exit-notice-bought-out": "Notice shortfall bought out", "exit-notice-cleared": "Notice waiver or buyout taken back",
  "policy-drafted": "Policy drafted", "policy-published": "Policy published", "policy-retired": "Policy retired", "policy-acknowledged": "Policy acknowledged",   // PL1
  "export-created": "Table exported",   // RT4b
  "wish-sent": "Wishes sent",   // CE1 (Round B)
  "tally-export-created": "Tally file made",   // TL1
  "tally-masters-imported": "Tally ledger list read", "tally-reconciled": "Compared with Tally",   // TL2
  "leave-rules-changed": "Leave rules changed", "short-leave-taken": "Short leave taken", "short-leave-cancelled": "Short leave cancelled",   // FIN
  "cancel-requested": "Cancellation asked", "cancel-approved": "Cancellation approved", "cancel-rejected": "Cancellation refused", "task-deleted": "Task deleted",
  "leave-sent": "Leave sent", "leave-approved": "Leave approved", "leave-rejected": "Leave rejected", "leave-withdrawn": "Leave withdrawn",   // QA-FIX 41
  "claim-sent": "Claim sent", "claim-approved": "Claim approved", "claim-rejected": "Claim rejected", "claim-paid": "Claim paid", "claim-cancelled": "Claim cancelled",
  "correction-requested": "Correction asked", "correction-approved": "Correction approved", "correction-rejected": "Correction rejected", "correction-cancelled": "Correction cancelled",
  "shift-assigned": "Shift assigned", "shift-assignment-ended": "Shift assignment ended", "shift-assignment-cancelled": "Shift assignment cancelled",
};

const empty = () => ({ version: 1, nextNum: 1, events: [] });
function read() {
  const box = load(KEY);
  return box && box.version === 1 && Array.isArray(box.events) && Number.isInteger(box.nextNum) ? box : empty();
}

// Adds one event; returns it (a copy). now: a Date or ms, for tests with a fixed clock.
export function logEvent({ actorId = null, userId = null, kind, detail = "" }, now = Date.now()) {
  if (!AUDIT_KINDS.includes(kind)) throw new Error(`audit: unknown kind "${kind}"`);
  const box = read();
  const event = { id: `AU-${box.nextNum}`, at: new Date(now).toISOString(), actorId, userId, kind, detail: String(detail) };
  box.events.push(event);
  box.nextNum += 1;
  save(KEY, box);
  return { ...event };
}

// Every event about one person (as the subject), newest first.
export const eventsFor = (userId) => read().events.filter((e) => e.userId === userId).reverse().map((e) => ({ ...e }));
// Every event, newest first.
export const allEvents = () => read().events.slice().reverse().map((e) => ({ ...e }));
export function resetAuditTrail() { remove(KEY); }