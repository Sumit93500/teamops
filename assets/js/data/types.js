// data/types.js (POLISH-1, F19): the shapes of the main records, as JSDoc typedefs only. Nothing here runs and no page imports it; an
// editor reads it through the stores' `@typedef {import("./types.js").Employee}` lines. Taken from the seeded data (assets/js/data/*.js) as
// it is stored; dates are local "YYYY-MM-DD" unless said otherwise, times "HH:MM" office time, money whole rupees.
// docs/data-shapes.md lists every storage key; this file describes what the records inside them look like.

/**
 * A person on the employee list (data/store.js, seeded from data/users.js).
 * @typedef {object} Employee
 * @property {string} id               "EMP-1001"
 * @property {string} name
 * @property {string} email            work email, the sign-in name
 * @property {string} department       a department code ("ENG")
 * @property {string} designation      a title from DESIGNATIONS
 * @property {string} role             a role key from config/roles.js ("admin" | "hr" | "fin" | "emp" | "it")
 * @property {"active"|"probation"|"notice"|"on-leave"|"inactive"} status
 * @property {string} [phone]
 * @property {string} [personalEmail]
 * @property {string} [city]
 * @property {string} [address]
 * @property {string} [emergencyContactName]
 * @property {string} [emergencyContactRelation]
 * @property {string} [emergencyContactPhone]
 * @property {string} dateOfJoining     as written in the seed ("4 Apr 2019"); data/store.js joiningDate() reads it
 * @property {string|null} reportingManagerId
 * @property {string} [reportingManager] the manager's name (older field, kept for the static pages)
 * @property {string} [location]
 * @property {string} [employmentType]  "Full-time" | "Part-time" | "Contract" | ...
 * @property {string} [workPhone]
 * @property {string} [employeeCode]    the company's own code, when it differs from the id
 * @property {string} [dob]
 * @property {string} [dateOfLeaving]   the last working day, set when someone is deactivated ("14 Nov 2026")
 * @property {string[]} [extraRoles]
 * @property {object[]} [leavingPeriods]  earlier times away: { dateOfLeaving, reactivatedOn }
 * @property {string[]} [grantPermissions]  what an Admin added to the role
 * @property {string[]} [denyPermissions]   what an Admin took away
 * @property {string} [bankAccount]
 * @property {string} [bankAccountLast4]
 * @property {string} [pan]
 */

/**
 * One person's attendance on one day, as data/attendance-store.js dayFor() / rangeFor() give it (the stored record plus what is worked out).
 * @typedef {object} AttendanceRecord
 * @property {string} userId
 * @property {string} date
 * @property {"present"|"late"|"absent"|"half-day"|"on-leave"|"holiday"|"weekly-off"|"not-yet"|string} status
 * @property {boolean} expected        a working day for this person
 * @property {string|null} recordId    "AT-180", null when nothing is stored for the day
 * @property {string|null} checkIn     "09:25"
 * @property {string|null} checkOut
 * @property {string|null} originalCheckIn   before a regularization changed it
 * @property {string|null} originalCheckOut
 * @property {"office"|"home"|"field"|string|null} mode
 * @property {number} minutesWorked
 * @property {number} hours
 * @property {number} minutesLate
 * @property {boolean} inProgress      checked in, not yet out
 * @property {boolean} overdue
 * @property {boolean} incomplete
 * @property {boolean} regularized
 * @property {object|null} holiday
 * @property {object|null} leave
 * @property {object|null} regularization
 */

/**
 * A step in a request's trail (leave, expenses and the other approval stores).
 * @typedef {object} HistoryStep
 * @property {string} stage            "manager" | "hr" | "finance" | ...
 * @property {string} byUserId
 * @property {string} decision         "applied" | "approved" | "rejected" | "cancelled" | ...
 * @property {string} at               an ISO time
 * @property {string} [note]
 */

/**
 * A leave request (data/leave-store.js).
 * @typedef {object} LeaveRequest
 * @property {string} id               "LV-2101"
 * @property {string} userId
 * @property {string} type             a leave type key ("casual", "sick", "earned", ...)
 * @property {string} from
 * @property {string} to
 * @property {"full"|"first-half"|"second-half"|string} duration
 * @property {number} days             working days asked for
 * @property {string} reason
 * @property {string} [contactPhone]
 * @property {"pending"|"approved"|"rejected"|"cancelled"|string} status
 * @property {string} stage            whose turn it is ("manager" | "hr" | "done")
 * @property {string|null} managerId
 * @property {string} appliedOn
 * @property {HistoryStep[]} history
 */

/**
 * One person's line in a month's payroll run.
 * @typedef {object} PayrollRow
 * @property {string} userId
 * @property {string} [name]
 * @property {string} [department]
 * @property {string} month            "2026-11"
 * @property {string} [runStatus]     "approved" when the figures come from an approved run
 * @property {string} salaryId
 * @property {"new"|"old"} regime
 * @property {number} monthlyGross
 * @property {number} workingDays
 * @property {{ penaltyHalfDays: number, unpaidLeaveDays: number, absenceDays: number, days: number, amount: number }} lop   loss of pay
 * @property {number} gross
 * @property {Object<string, number>} earnings        basic, hra, conveyance, special, ...
 * @property {Object<string, number>} deductionLines  pf, pt, tds, ...
 * @property {number} deductions
 * @property {number} net
 * @property {number} employerPf
 * @property {string} status
 * @property {string|null} holdReason
 * @property {{ from: string, to: string }} period
 * @property {object} attendance       what the month's attendance gave (days with no data, open absences, ...)
 */

/**
 * A month's payroll run (data/payroll-store.js payrollRun(year, month)).
 * @typedef {object} PayrollRun
 * @property {string} month
 * @property {"draft"|"prepared"|"approved"|"paid"|string} status
 * @property {string|null} preparedBy
 * @property {string|null} approvedBy
 * @property {string|null} [approvedAt]
 * @property {PayrollRow[]} rows
 */

/**
 * An expense claim (data/expenses-store.js).
 * @typedef {object} Expense
 * @property {string} id               "EXP-3101"
 * @property {string} userId
 * @property {string} category         "meals" | "travel" | ...
 * @property {number} amount
 * @property {string} date             the day it was spent
 * @property {string} reason
 * @property {object|null} receipt
 * @property {"pending"|"approved"|"rejected"|"paid"|"cancelled"|string} status
 * @property {string} stage
 * @property {string|null} managerId
 * @property {string} appliedOn
 * @property {HistoryStep[]} history
 */

/**
 * A fixed asset in the register (data/asset-register.js).
 * @typedef {object} Asset
 * @property {string} id               "FA-8"
 * @property {string} tag              "AST-0009"
 * @property {string} name
 * @property {string} category         "laptop" | "printer" | ...
 * @property {string} [makeModel]
 * @property {string} [serial]
 * @property {string} [purchaseDate]
 * @property {string} [vendorId]
 * @property {string} [invoiceRef]
 * @property {string} [warrantyUntil]
 * @property {string} [locationId]
 * @property {"in-store"|"issued"|"in-repair"|"retired"|"disposed"|string} status
 * @property {string|null} holderId    who has it now
 * @property {string|null} since
 * @property {string|null} condition
 * @property {boolean} detailsMissing
 * @property {boolean} imported
 * @property {boolean} [sample]
 * @property {number} [purchasePrice]
 * @property {number} [salvageValue]
 * @property {number} [usefulLifeYears]
 * @property {"slm"|"wdv"} [depreciationMethod]
 * @property {number} [wdvRatePercent]
 */

/**
 * A help desk ticket (data/helpdesk.js createTicket). IT requests (data/it-desk.js) are a separate store.
 * @typedef {object} Ticket
 * @property {string} id               "HD-12" (shown as HD-0012)
 * @property {string} userId
 * @property {boolean} anonymous
 * @property {string} category         one of HELPDESK_CATEGORIES
 * @property {string} subject
 * @property {string} description
 * @property {"low"|"normal"|"urgent"} priority
 * @property {"open"|"in-progress"|"waiting"|"resolved"|"closed"|"withdrawn"} status
 * @property {string|null} assigneeId
 * @property {object|null} attachment
 * @property {number} dueDays
 * @property {string} createdOn
 * @property {string} createdAt        an ISO time
 * @property {string} resolution
 * @property {string|null} resolvedOn
 * @property {string|null} resolvedAt
 * @property {string|null} resolvedBy
 * @property {number|null} rating
 * @property {object[]} comments
 * @property {object[]} notes
 * @property {object[]} history
 */

/**
 * What a write returns: { ok: true, ... } or { ok: false, error, field? } (data/collection.js fail()).
 * @typedef {{ ok: boolean, error?: string, field?: string } & Object<string, any>} Result
 */

/**
 * A refusal, what each store's own fail() gives; the index lets a caller read a success's fields off the union without a cast.
 * @typedef {{ ok: false, error: string, field?: string, code?: string } & Object<string, any>} Fail
 */

export {};