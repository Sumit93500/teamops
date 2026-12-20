// config/permissions.js
// The master list of every permission in OfficeOS.
// A permission is just a string in the form "module:action", like "payroll:create".
// The HTML pages use these same strings in their data-permission attributes.

export const PERMISSIONS = {
  dashboard:     ["view", "finance"],   // finance: open the finance dashboard (dashboard/finance.html), Finance's landing (Manager scoping part 1)
  approvals:     ["view", "decide", "delegate", "settings"],   // MG1: delegate: hand on your own approvals while away (everyone holds it; only a people
  // manager can use it: data/approvers.js); settings: the approval rules, and a delegation for anyone (HR, Admin). Not overridable.
  // 145 -> 147 in 51 modules; Admin 143, HR 82, Finance 65, Employee 37, IT 52.
  users:         ["view", "create", "edit", "reset-password", "deactivate", "delete"],   // delete: Admin only (round 11N)
  pii:           ["view"],                       // bank account, PAN (personal identity data)
  departments:   ["create", "edit"],
  roles:         ["manage"],
  designations:  ["manage", "create", "edit"],
  attendance:    ["view-all", "view-own", "mark", "regularize", "approve", "any-office", "bulk-mark"],   // any-office (F1): check in from any active office, not just your own (Admin)
  // AT1 (2026-11-29): attendance:bulk-mark: mark present, absent or leave for many people on one date, after a preview and a confirm (HR, Admin;
  // data/attendance-bulk.js). Not overridable. 141 -> 142 in 50 modules; Admin 138, HR 78, Finance 62, Employee 34, IT 48.
  leave:         ["view-own", "create", "cancel", "approve"],
  holidays:      ["manage"],
  payroll:       ["view", "create", "approve", "export", "settings"],   // PY1: settings (below); create: prepare a run (payroll-store.js prepareRun checks it on record)
  payslips:      ["view"],                       // all employees' payslips
  payslip:       ["view-own", "download"],       // my own payslip
  salary:        ["view", "edit"],
  expenses:      ["view", "approve", "pay", "create"],   // create: send your own claim (every role, SELF_SERVICE)
  tax:           ["view", "manage"],
  inventory:     ["view", "create", "edit"],
  assets:        ["view-own", "assign", "approve", "report", "request", "view", "view-all", "view-values", "manage", "issue", "maintain"],   // view: see who holds what (asset-assignment.html); Admin only for now. AS1: the fixed-asset register's (data/asset-register.js), below
  vendors:       ["create", "edit", "view", "manage"],   // view: the vendor list (vendors.html); Admin only for now. AS1: manage: the register's vendors
  recruitment:   ["view", "create", "edit", "manage"],   // RC1: manage (below)
  announcements: ["view", "create"],
  requests:      ["view-own", "cancel"],
  workflows:     ["view", "manage"],
  delegation:    ["create"],
  shifts:        ["manage", "view", "assign", "swap-team"],   // SH1: manage: define shifts and their rules (Admin, HR); view: see your own shift (everyone; a manager also their team's); assign: put people and departments on shifts (Admin, HR); swap-team: swap one date for your own direct reports (everyone holds it; only a manager has reports)
  reports:       ["view", "create", "export"],
  audit:         ["view", "export"],
  settings:      ["edit"],
  backup:        ["manage", "create", "download", "restore"],
  profile:       ["edit-own"],
  password:      ["change-own"],
  sessions:      ["end-own"],
  notifications: ["edit-own"],
  // Round 14's, moved here in L0 (2026-11-12): the role editor and roles list now show and count them
  offices:       ["view", "manage"],          // view: everyone; manage: create, edit, deactivate offices, assign people (Admin)
  company:       ["edit"],                    // the company profile: name, overview, mission (Admin)
  locations:     ["set-own", "review"],       // set-own: everyone holds it, the HR home-eligible flag decides; review: decide changes (Admin)
  devices:       ["view-own", "reset"],       // view-own: everyone; reset: list and reset anyone's devices (Admin)
  // P4 (2026-11-14), moved here from data/pay-rules.js and data/leave-policy.js: the role pages count them (86 -> 88)
  "payroll-rules": ["verify"],                // verify, add dated rows to the statutory rates and rules (Admin; the Rates and rules page)
  "leave-policy": ["edit"],                   // edit the tenure leave policy and close a leave year (Admin; the Leave policy page)
  // P5 (2026-11-14): tax declarations. submit-own: everyone records their own regime and old-regime declaration; manage:
  // edit anyone's, verify and lock, unlock, set the tax year's cutoff (Finance, Admin). The role pages count them (88 -> 90).
// E1b (2026-11-15): accounts:disable (Admin only, not overridable): 93 -> 94.
// F1 (2026-11-14): attendance:any-office, above (the Admin only, through ALL_PERMISSIONS; not overridable): 90 -> 91.
  declarations:  ["submit-own", "manage"],
  // E1 (2026-11-14): sign-in accounts. reset: issue someone a reset link or a new temporary password (Admin, HR; HR not for
  // an Admin); unlock: unlock a locked account, disable or enable someone's sign-in (Admin). The role pages count them (91 -> 93).
  accounts:      ["reset", "unlock", "disable"],   // E1b: disable: stop or allow someone's sign-in (Admin only); unlock only unlocks
  // SH1 (2026-11-15): shifts:view, shifts:assign, shifts:swap-team (above) and overtime:approve: decide overtime (everyone
  // holds it: a manager decides their direct reports'; HR and the Admin, who see everyone's attendance, decide for people
  // without a manager). Not overridable. 94 -> 98 in 42 modules; Admin 98, HR 54, Finance 45, Employee 27.
  overtime:      ["approve"],
  // CV1 (2026-11-16): client / official visits. request: ask for a visit (everyone); approve: decide a visit (everyone holds it: a manager decides their
  // direct reports', HR and Admin those of people without a manager); assign: put a visit on people (everyone holds it: a manager for direct reports,
  // HR and Admin for anyone); view-all: every visit (HR, Admin). Not overridable. 98 -> 102 in 43 modules.
  visits:        ["request", "approve", "assign", "view-all"],
  // FS1 (2026-11-22): stored files (data/files.js). view-expense: see the file on anyone's expense claim (HR, Finance; the claimant and their
  // manager see it by who they are, not by a permission); view-documents: see employee document files (HR every one, Finance bank and tax proof);
  // manage-documents: add or remove a file on anyone's document rows (HR). The Admin role holds none of the three by default (roles.js
  // ADMIN_HELD_BACK: a ruling item). Not overridable. 102 -> 105 in 44 modules; Admin 102, HR 61, Finance 50, Employee 30.
  files:         ["view-expense", "view-documents", "manage-documents"],
  // AS1 (2026-11-22): the stock ledger and the fixed-asset register (data/stock-ledger.js, data/asset-register.js; data only). assets:view-all
  // (HR, Finance, Admin) every asset; assets:view-values (Finance, Admin) prices, depreciation and disposal values, which no one else's reads
  // carry; assets:manage (add, edit, retire, dispose), assets:issue (issue, take back), assets:maintain, vendors:manage and stock:move are the
  // custodian's: the Admin's only until the IT round's role (a parking-lot item); stock:view (HR, Finance, Admin) the ledger; depreciation:
  // configure (Finance, Admin) the category defaults and an asset's own method and rate. assets:view-own (above, everyone) also opens the
  // register's own rows. Not overridable. 105 -> 114 in 46 modules; Admin 111, HR 63, Finance 54, Employee 30.
  stock:         ["view", "move"],
  depreciation:  ["configure"],
  // IT1 (2026-11-22): the IT desk (data/it-desk.js, data/licences.js). requests-handle: see and work every IT request (IT);
  // requests-create: raise IT tickets and requests for yourself (everyone, self-service); approve: approve sensitive IT requests
  // (the Admin only; IT never); activity-review: the Admin's review trail; licences-manage: licences and seats (IT); licences-view-
  // costs: licence costs, which no one else's reads carry (Finance, Admin); account-prepare: prepare new-account requests, never an
  // Admin account (IT); offboard: work offboarding checklists (IT). Not overridable. 114 -> 122 in 47 modules; Admin 119, HR 64,
  // Finance 56, Employee 31, IT 42.
  it:            ["requests-handle", "requests-create", "approve", "activity-review", "licences-manage", "licences-view-costs", "account-prepare", "offboard"],
  // I1 (2026-11-23): imports and exports, one permission per form or module: import:<form>, export:<module> (the pattern later forms and
  // modules follow). import:employees: new employees from a file (HR, Admin); import:history-view: the Import history, every import and export
  // (HR, Admin); export:employees: the people list as a file, only what the exporter may see (HR, Admin); export:employees-pay: the pay and
  // bank columns Finance already sees, masked as on the profile (Finance; the Admin through every permission). IT, managers and employees hold
  // none. Not overridable. 122 -> 126 in 49 modules; Admin 123, HR 66, Finance 57, Employee 31, IT 42.
  // I2 (2026-11-28): the same pattern for the next forms and modules. import:assets and import:stock-opening: the asset register and the stock
  // ledger's opening balances (IT, the custodian; the Admin); import:licences (IT; Admin); import:leave-balances and import:attendance-corrections
  // (HR; Admin). export:leave, export:attendance, export:visits, export:tasks (work tasks only) (HR; Admin); export:expenses (Finance ONLY: the
  // Admin has no expense-file access, roles.js ADMIN_HELD_BACK); export:payroll, the payroll register (Finance, HR; Admin). Not overridable.
  // 130 -> 141 in 50 modules; Admin 137, HR 77, Finance 62, Employee 34, IT 48.
  import:        ["employees", "history-view", "assets", "stock-opening", "licences", "leave-balances", "attendance-corrections"],
  export:        ["employees", "employees-pay", "leave", "attendance", "expenses", "visits", "tasks", "payroll"],
  // TD1 (2026-11-24): the to-do (data/tasks-store.js). own: your own personal and work tasks (everyone); assign: give work tasks to others and view-team: read
  // your team's work tasks (everyone holds both; the data layer allows them only through the manager relation, as visits); view-all: every work task and
  // assigning to anyone (HR, Admin). Personal tasks are private to the owner and no permission reaches them. Not overridable.
  // 126 -> 130 in 50 modules; Admin 127, HR 70, Finance 60, Employee 34, IT 45.
  tasks:         ["own", "assign", "view-team", "view-all"],
  // CI2 (2026-12-07): saved check-in places (data/saved-places.js). request: ask for a temporary place or a change of a saved location
  // (everyone); approve: decide them (everyone holds it: a manager decides their direct reports', HR and the Admin those of people nobody
  // manages, as visits); manage: set a new location for an approved change, or ask for a capture at the next check-in (IT; the Admin; HR may
  // name another department in the check-in settings). Not overridable. 142 -> 145 in 51 modules; Admin 141, HR 80, Finance 64, Employee 36, IT 51.
  places:        ["request", "approve", "manage"],
  // TE1 (2026-12-08): travel and expenses (docs/travel-expenses.md). travel:request ask for a trip and advances:request an advance (everyone);
  // travel:approve decide them (everyone holds it: the approver comes from data/approvers.js approverFor, as visits; the Finance stage
  // needs advances:manage); advances:manage the Finance stage, payouts and recoveries (Finance); pettycash:view every fund and
  // pettycash:manage set funds, approve vouchers above the cap and top-ups (Finance; a fund's custodian keeps it by being named, as a
  // relationship); budgets:manage the monthly budgets (Finance); travel:settings the travel and expense settings (Finance). The Admin
  // holds all of them. Not overridable. 147 -> 155 in 55 modules; Admin 151, HR 85, Finance 73, Employee 40, IT 55.
  travel:        ["request", "approve", "settings"],
  advances:      ["request", "manage"],
  pettycash:     ["view", "manage"],
  budgets:       ["manage"],
  // CH1 (2026-12-09): core HR (docs/core-hr.md). employment:history see a person's job history (everyone holds it: the person their own,
  // a manager their direct reports', HR and the Admin anyone's, users:view; recording a change is users:edit); letters:view-own your own
  // issued letters (everyone); letters:manage the letter templates and letters:issue issue and void letters (HR); reminders:manage the
  // reminder rules and everyone's reminders (HR). The Admin holds all of them. Not overridable. 155 -> 160 in 58 modules; Admin 156,
  // HR 90, Finance 75, Employee 42, IT 57.
  employment:    ["history"],
  letters:       ["manage", "issue", "view-own"],
  reminders:     ["manage"],
  // OX1 (2026-12-12): docs/onboarding-exit-documents.md. onboarding:manage the onboarding templates and everyone's plans; exit:manage resignations
  // after the manager, exit plans, interviews and Complete exit; documents:manage the company documents and who has read them (HR; the Admin
  // through every permission). What a person does for themself (their own tasks, a resignation, reading a document, their own files) needs none;
  // announcements keep announcements:create. Not overridable. 160 -> 163 in 61 modules; Admin 159, HR 93, Finance 75, Employee 42, IT 57.
  onboarding:    ["manage"],
  exit:          ["manage"],
  documents:     ["manage"],
  // HD1 (2026-12-12): docs/helpdesk-learning.md. helpdesk:manage the HR ticket queue, the help articles and the helpdesk settings (HR, the
  // Admin); helpdesk:grievances see and work Grievance tickets (HR only: the Admin does not hold it); learning:manage courses, assignments,
  // confirmations and everyone's training (HR, the Admin). Raising a ticket, reading articles and doing a course need none. Not overridable.
  // 163 -> 166 in 63 modules; Admin 161, HR 96, Finance 75, Employee 42, IT 57.
  helpdesk:      ["manage", "grievances"],
  learning:      ["manage"],

  // PM1 (2026-12-12): docs/performance-1.md. performance:manage review cycles, company goals, who has sent a self-review and that 1:1s took place
  // (HR, the Admin). Everything else in performance goes by relationship (the person, their manager) and needs none: it opens no private
  // feedback, no 1:1 and no self-review's words. Not overridable. 166 -> 167 in 64 modules; Admin 162, HR 97, Finance 75, Employee 42, IT 57.
  performance:   ["manage"],

  // EN1 (2026-12-14): docs/engagement.md. engagement:manage surveys and their results, polls for anyone, the company values, the suggestion
  // box, company events (HR, the Admin). Everything else goes by audience or relationship. Not overridable. 167 -> 168 in 65 modules;
  // Admin 163, HR 98, Finance 75, Employee 42, IT 57.
  engagement:    ["manage"],

  // RC1 (2026-12-15): docs/recruitment.md. recruitment:manage candidates, the pipeline, interviews, offers, referrals and the recruitment settings
  // (HR, the Admin), and the HR stage of openings and offers. Hiring managers, interviewers and referrers get theirs by the record, not by a
  // permission. Not overridable. 168 -> 169 in 65 modules; Admin 164, HR 99, Finance 75, Employee 42, IT 57.

  // PY1 (2026-12-16): docs/payroll-inputs.md. payroll:settings, in the payroll module above: PF and ESI applicability, the overtime limit, who is
  // eligible for overtime, and adding one-time items (HR, the Admin). Finance's side needs nothing new: payroll:create, advances:manage, salary:edit.
  // Not overridable. 169 -> 170 in 65 modules; Admin 165, HR 100, Finance 75, Employee 42, IT 57.

  // FT1 (2026-12-19): docs/connected-apps.md. integrations:manage the Connected apps catalog: connect, change the non-secret settings of and
  // disconnect an outside app (the Admin only, through every permission; not overridable). 170 -> 171 in 66 modules; Admin 166, HR 100,
  // Finance 75, Employee 42, IT 57.
  integrations:  ["manage"],

  // PL1 (2026-12-20): docs/policies.md. The Policy Library: policies:read the published policies meant for you, and acknowledging them (everyone);
  // policies:manage draft, publish (a published version is never edited: a change is its next version), retire, choose who a policy applies to
  // and see who has not acknowledged (HR; the Admin through every permission). Not overridable. 171 -> 173 in 67 modules; Admin 168, HR 102,
  // Finance 76, Employee 43, IT 58.
  policies:      ["read", "manage"],
};

// Flatten it into one list like dashboard:view, approvals:view, and so on.
export const ALL_PERMISSIONS = Object.entries(PERMISSIONS).flatMap(
  ([module, actions]) => actions.map((action) => `${module}:${action}`)
);

// ---------- offices, locations, devices and the company profile ----------
// Round 14 kept these seven apart; L0 (2026-11-12) moved them into PERMISSIONS above, so ALL_PERMISSIONS has them and
// the role pages count them (79 -> 86). This list stays as the round-14 subset, for the data layer's own references.
//   offices:view       see the offices                               every role (self-service)
//   offices:manage     create, edit, deactivate offices; assign      Admin
//   company:edit       the company profile (name, overview, mission) Admin
//   locations:set-own  set your own home places once                 every role holds it; HR's home-eligible flag decides
//   locations:review   approve / reject home location changes        Admin
//   devices:view-own   see your own registered devices               every role (self-service)
//   devices:reset      list and reset anyone's devices               Admin
export const LOCATION_PERMISSIONS = Object.fromEntries(["offices", "company", "locations", "devices"].map((m) => [m, PERMISSIONS[m]]));
export const ALL_LOCATION_PERMISSIONS = Object.entries(LOCATION_PERMISSIONS).flatMap(
  ([module, actions]) => actions.map((action) => `${module}:${action}`)
);