# Graph Report - officeos  (2026-12-07)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 5027 nodes · 23905 edges · 104 communities (101 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 375 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29
- Community 30
- Community 31
- Community 32
- Community 33
- Community 34
- Community 35
- Community 36
- Community 37
- Community 38
- Community 39
- Community 40
- Community 41
- Community 42
- Community 43
- Community 44
- Community 45
- Community 46
- Community 47
- Community 48
- Community 49
- Community 50
- Community 51
- Community 52
- Community 53
- Community 54
- Community 55
- Community 56
- Community 57
- Community 58
- Community 59
- Community 60
- Community 61
- Community 62
- Community 63
- Community 64
- Community 65
- Community 66
- Community 67
- Community 68
- Community 69
- Community 70
- Community 71
- Community 72
- Community 73
- Community 74
- Community 75
- Community 76
- Community 77
- Community 78
- Community 79
- Community 80
- Community 81
- Community 82
- Community 83
- Community 84
- Community 85
- Community 86
- Community 87
- Community 88
- Community 89
- Community 90
- Community 91
- Community 92
- Community 93
- Community 94
- Community 95
- Community 96
- Community 97
- Community 98
- Community 99
- Community 100
- Community 101
- Community 102

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 364 edges
2. `el()` - 258 edges
3. `useSession()` - 258 edges
4. `formatDay()` - 249 edges
5. `useData()` - 198 edges
6. `pageUrl()` - 187 edges
7. `nameOf()` - 175 edges
8. `getAllUsers()` - 156 edges
9. `useToast()` - 150 edges
10. `todayIso()` - 145 edges

## Surprising Connections (you probably didn't know these)
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/Expenses.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (104 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (178): chainEvents(), decisionDate(), activityNodes(), CardTitle(), emptyRow(), flaggedSince(), HrDashboard(), ICONS (+170 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (107): COMPANY, companyInitial(), PRODUCT, tabTitle(), signInAs(), signOutNow(), NotPorted(), About() (+99 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (117): Badge(), Icon(), NotBuilt(), PersonCell(), Reason(), Ring(), StatCard(), StatStrip() (+109 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (123): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+115 more)

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (110): EmptyState(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS (+102 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (120): applyPermissions(), ASSET_STATUSES, ASSET_TYPES, CATEGORIES, CATEGORY_KEYS, CONDITION_KEYS, CONDITIONS, LOCATION_KEYS (+112 more)

### Community 6 - "Community 6"
Cohesion: 0.07
Nodes (109): NO_DATA, described(), Field(), Input(), Person(), Select(), Switch(), TextArea() (+101 more)

### Community 7 - "Community 7"
Cohesion: 0.04
Nodes (109): ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, approvalItems(), emptyRow(), Icon(), ICONS (+101 more)

### Community 8 - "Community 8"
Cohesion: 0.04
Nodes (110): leaveWhat(), leaveTitle(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), barLook() (+102 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (102): CheckInPanel(), twelve(), useMinute(), READ_TIMEOUT_MS, readLocationOnce(), ShiftLine(), checkInRefusal(), checkOutRefusal() (+94 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (109): assetWhat(), movementEvent(), allAssetRequests(), ASSET_STATUS_KEYS, changeFor(), STOCK_STATUS_KEYS, stockStatus(), stockValue() (+101 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (105): row(), recentRow(), buildRow(), row(), shiftBadge(), statusNodes(), visitBadge(), pendingRegularizations() (+97 more)

### Community 12 - "Community 12"
Cohesion: 0.04
Nodes (94): ASSET_FLOW, DecisionButtons(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERTIME_FLOW, PROFILE_FLOW (+86 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (90): badgeOf(), initialsOf(), Kv(), Card(), useData(), ACTION, ChangeForm(), Content() (+82 more)

### Community 14 - "Community 14"
Cohesion: 0.04
Nodes (91): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive() (+83 more)

### Community 15 - "Community 15"
Cohesion: 0.08
Nodes (94): itDeskNumbers(), dashCounts(), overridesOf(), permissionsOf(), isStockOnlyCategory(), active(), addComment(), addRequest() (+86 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (80): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), useDecision(), getVersion(), listeners, subscribe() (+72 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (84): ColumnChart(), NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace() (+76 more)

### Community 18 - "Community 18"
Cohesion: 0.07
Nodes (69): ICON, ARROW, ABOUT, Content(), ExportData(), firstOfMonth(), MAX, Content() (+61 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (77): recordsStart(), minutesSince(), correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightCheckOutJudge(), nightFixHours(), nightFixWindow() (+69 more)

### Community 20 - "Community 20"
Cohesion: 0.07
Nodes (78): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+70 more)

### Community 21 - "Community 21"
Cohesion: 0.10
Nodes (76): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+68 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (65): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), ACCEPT, FilePicker() (+57 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (63): Content(), ANNOUNCEMENTS, BellPanel(), attentionItems(), dashPlan(), dashTiles(), LISTS, num() (+55 more)

### Community 24 - "Community 24"
Cohesion: 0.10
Nodes (64): applyCorrection(), applyDayFix(), attendance, byName(), chain, checkAgainstRecord(), checkIn(), checkInPlan() (+56 more)

### Community 25 - "Community 25"
Cohesion: 0.10
Nodes (62): sentTo(), applyRow(), managerOf(), activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany() (+54 more)

### Community 26 - "Community 26"
Cohesion: 0.06
Nodes (46): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+38 more)

### Community 27 - "Community 27"
Cohesion: 0.08
Nodes (56): CORRECTION_FLOW, OVERRIDE_FLOW, newest(), oldest(), read(), when(), ASIDE, byId() (+48 more)

### Community 28 - "Community 28"
Cohesion: 0.07
Nodes (56): CATEGORIES, CATEGORY_KEYS, chainFor(), EXPENSE_POLICY, STAGES, applied(), approverMustPay(), at() (+48 more)

### Community 29 - "Community 29"
Cohesion: 0.08
Nodes (56): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+48 more)

### Community 30 - "Community 30"
Cohesion: 0.10
Nodes (57): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+49 more)

### Community 31 - "Community 31"
Cohesion: 0.08
Nodes (53): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+45 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 33 - "Community 33"
Cohesion: 0.09
Nodes (53): allRegularizations(), payslipTotals(), TAX_SAMPLE, asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys() (+45 more)

### Community 34 - "Community 34"
Cohesion: 0.10
Nodes (52): absencesIn(), actorWith(), approveProblem(), approversFor(), approveRun(), approves(), awayThrough(), byName() (+44 more)

### Community 35 - "Community 35"
Cohesion: 0.09
Nodes (46): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+38 more)

### Community 36 - "Community 36"
Cohesion: 0.06
Nodes (42): EXPORT_PAY, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, ANNOUNCEMENTS_ITEM, APP_NAV (+34 more)

### Community 37 - "Community 37"
Cohesion: 0.06
Nodes (48): needsReorder(), reorderAlerts(), activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, chart (+40 more)

### Community 38 - "Community 38"
Cohesion: 0.08
Nodes (42): askWhom(), assignable(), CHAIN_STAGES, createChain(), holds(), managerCanDecide(), refusal(), isActive() (+34 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (44): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+36 more)

### Community 40 - "Community 40"
Cohesion: 0.08
Nodes (41): overWarning(), addHoliday(), byDate(), dayLabel(), getAllHolidays(), HOLIDAY_KINDS, holidayManager(), holidays (+33 more)

### Community 41 - "Community 41"
Cohesion: 0.08
Nodes (34): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, SELF_SERVICE, renderRow() (+26 more)

### Community 42 - "Community 42"
Cohesion: 0.16
Nodes (42): hasPermission(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit() (+34 more)

### Community 43 - "Community 43"
Cohesion: 0.12
Nodes (39): balanceRows(), skippedEntry(), seedDays(), dayNumber(), dayOffChecker(), isoFromDayNumber(), daysWorked(), lossOfPayDaysIn() (+31 more)

### Community 44 - "Community 44"
Cohesion: 0.13
Nodes (37): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+29 more)

### Community 45 - "Community 45"
Cohesion: 0.12
Nodes (35): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+27 more)

### Community 46 - "Community 46"
Cohesion: 0.11
Nodes (35): assetsFor(), actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog(), deleteBtn, departmentName() (+27 more)

### Community 47 - "Community 47"
Cohesion: 0.11
Nodes (28): mayOpenExportData(), mayOpenTeamTasks(), TASK_ITEMS, TASK_PAGES, ALSO_FOR_MANAGERS, ROUTES, getCurrentUser(), getCurrentUserLabel() (+20 more)

### Community 48 - "Community 48"
Cohesion: 0.18
Nodes (34): viewOf(), active(), allProfileChanges(), BANK_KEYS, bankTogether(), canReveal(), canSee(), clean() (+26 more)

### Community 49 - "Community 49"
Cohesion: 0.09
Nodes (34): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+26 more)

### Community 50 - "Community 50"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 51 - "Community 51"
Cohesion: 0.13
Nodes (24): ok, signOut(), depthInPages(), resolvePageLink(), resolveRootLink(), rootPrefix(), closeAllDropdowns(), initDropdowns() (+16 more)

### Community 52 - "Community 52"
Cohesion: 0.11
Nodes (29): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+21 more)

### Community 53 - "Community 53"
Cohesion: 0.11
Nodes (30): allRows, byName(), changeButtons(), changesAtOnce(), closeIcon(), currentRows(), editBlocked(), editButton() (+22 more)

### Community 54 - "Community 54"
Cohesion: 0.12
Nodes (26): initialsFrom(), inRail(), RAIL, useMedia(), cache, listeners, memory, read() (+18 more)

### Community 55 - "Community 55"
Cohesion: 0.17
Nodes (30): qtyHundredths(), stockApplyRow(), stockContext(), active(), addMovement(), addStockItem(), copy(), fail() (+22 more)

### Community 56 - "Community 56"
Cohesion: 0.13
Nodes (30): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+22 more)

### Community 57 - "Community 57"
Cohesion: 0.13
Nodes (24): byDue(), dueWords(), MyTodo(), Row(), sectionOf(), SECTIONS, Sections(), STATUS_WORD (+16 more)

### Community 58 - "Community 58"
Cohesion: 0.16
Nodes (26): load(), save(), copy(), createCollection(), add(), commit(), get(), getAll() (+18 more)

### Community 59 - "Community 59"
Cohesion: 0.16
Nodes (25): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+17 more)

### Community 60 - "Community 60"
Cohesion: 0.12
Nodes (18): MAX_QTY, anyDate(), ASSET_COLUMNS, ASSETS_FORM, byName(), categoryOf(), pastDate(), STOCK_COLUMNS (+10 more)

### Community 61 - "Community 61"
Cohesion: 0.11
Nodes (26): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+18 more)

### Community 62 - "Community 62"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 63 - "Community 63"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 64 - "Community 64"
Cohesion: 0.17
Nodes (27): ACCURACY_LIMIT_M, active(), answer(), applyChange(), blank(), cancelLocationChange(), changes, checkPlace() (+19 more)

### Community 65 - "Community 65"
Cohesion: 0.16
Nodes (25): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), getOffice(), headOffice(), manager() (+17 more)

### Community 66 - "Community 66"
Cohesion: 0.25
Nodes (26): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxOn(), tdsFor(), trace() (+18 more)

### Community 67 - "Community 67"
Cohesion: 0.16
Nodes (26): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+18 more)

### Community 68 - "Community 68"
Cohesion: 0.11
Nodes (26): LEAVE_POLICY, balanceTable, calendarCard, CAPPED, dayCell(), inView(), isOff(), month (+18 more)

### Community 69 - "Community 69"
Cohesion: 0.17
Nodes (24): decider(), approve(), submit(), isManagerNow(), getCurrentRole(), getCurrentUserId(), managesAnyone(), pendingFor() (+16 more)

### Community 70 - "Community 70"
Cohesion: 0.11
Nodes (25): PAST_DAY_WINDOW, balanceList, chainList, clearError(), durationSelect, FIELD, form, fromInput (+17 more)

### Community 71 - "Community 71"
Cohesion: 0.13
Nodes (24): activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el(), ensureOption() (+16 more)

### Community 72 - "Community 72"
Cohesion: 0.14
Nodes (25): alertText(), approverNames(), askedMonth, attendanceCheck(), checkItem(), dayOf(), monthLabel(), openAbsencesText() (+17 more)

### Community 73 - "Community 73"
Cohesion: 0.10
Nodes (14): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, clearError(), departmentName(), form (+6 more)

### Community 74 - "Community 74"
Cohesion: 0.17
Nodes (21): showEmployerBox(), initialsFrom(), orDash(), profileOf(), approved(), listed(), missingMonthText(), monthLabel() (+13 more)

### Community 75 - "Community 75"
Cohesion: 0.19
Nodes (22): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+14 more)

### Community 76 - "Community 76"
Cohesion: 0.20
Nodes (18): detachedRows(), Row(), tdClass(), text(), Balances(), BAR, HEADS, HistoryRow() (+10 more)

### Community 77 - "Community 77"
Cohesion: 0.22
Nodes (19): parts(), runRows(), slipsFor(), slipTotals(), withNewEngine(), approveRunWithSnapshot(), approveSnapshotProblem(), fail() (+11 more)

### Community 78 - "Community 78"
Cohesion: 0.26
Nodes (21): expenseTitle(), monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain() (+13 more)

### Community 79 - "Community 79"
Cohesion: 0.10
Nodes (16): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+8 more)

### Community 80 - "Community 80"
Cohesion: 0.17
Nodes (18): context(), dayText(), officeToday(), peopleIndex(), displayDate(), applyRow(), COLUMNS, context() (+10 more)

### Community 81 - "Community 81"
Cohesion: 0.17
Nodes (19): shiftLossOfPay(), annualTax(), computePay(), FILING_SAMPLE, filingDates(), lastDay(), leap(), lossOfPayAmount() (+11 more)

### Community 82 - "Community 82"
Cohesion: 0.16
Nodes (18): BalanceCard(), Calendar(), CAPPED, DOW, Icon(), isOff(), pad(), person() (+10 more)

### Community 83 - "Community 83"
Cohesion: 0.20
Nodes (18): protectCell(), attr(), colName(), colOf(), dec(), directory(), ENT, esc() (+10 more)

### Community 84 - "Community 84"
Cohesion: 0.18
Nodes (19): toCsv(), active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns() (+11 more)

### Community 85 - "Community 85"
Cohesion: 0.17
Nodes (18): policyLossOfPay(), policyLossOfPayFrom(), admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail() (+10 more)

### Community 86 - "Community 86"
Cohesion: 0.22
Nodes (15): ROLE_COLOUR, results(), SEARCH_ICON, SearchBox(), SearchOpener(), Bell(), Icon(), Topbar() (+7 more)

### Community 87 - "Community 87"
Cohesion: 0.21
Nodes (17): ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost(), people() (+9 more)

### Community 88 - "Community 88"
Cohesion: 0.15
Nodes (14): bad(), byName(), COLUMNS, EMPLOYEES_FORM, example(), iso(), isoOk(), lower() (+6 more)

### Community 89 - "Community 89"
Cohesion: 0.27
Nodes (14): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+6 more)

### Community 90 - "Community 90"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 91 - "Community 91"
Cohesion: 0.16
Nodes (11): ISSUES, assetApplyRow(), applyRow(), ATTENDANCE_CORRECTIONS_FORM, checkRow(), COLUMNS, FIELD_COLUMN, lowerFirst() (+3 more)

### Community 92 - "Community 92"
Cohesion: 0.22
Nodes (13): allEvents(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read(), createdOnOf(), createdDay() (+5 more)

### Community 93 - "Community 93"
Cohesion: 0.25
Nodes (11): NAV, OTHER_PAGES, buildOption(), closeIcon(), iconButton(), matchingPeople(), renderSearch(), close() (+3 more)

### Community 94 - "Community 94"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 95 - "Community 95"
Cohesion: 0.38
Nodes (9): has(), MAX_EACH, pageResults(), peopleResults(), requestResults(), requestWords(), searchResults(), STATUS (+1 more)

### Community 96 - "Community 96"
Cohesion: 0.20
Nodes (8): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP

### Community 97 - "Community 97"
Cohesion: 0.39
Nodes (7): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), store

### Community 98 - "Community 98"
Cohesion: 0.32
Nodes (7): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), quote(), tooMany(), utf8()

### Community 99 - "Community 99"
Cohesion: 0.50
Nodes (7): addHistory(), copy(), empty(), ERRORS_KEPT, historyFor(), importedWithToken(), read()

### Community 100 - "Community 100"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1028 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 9` to `Community 0`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 27`, `Community 28`, `Community 30`, `Community 31`, `Community 33`, `Community 34`, `Community 37`, `Community 38`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 52`, `Community 53`, `Community 55`, `Community 56`, `Community 58`, `Community 59`, `Community 61`, `Community 63`, `Community 64`, `Community 65`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 82`, `Community 84`, `Community 85`, `Community 87`, `Community 89`, `Community 92`, `Community 99`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.028199932455251604 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 16` to `Community 0`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 17`, `Community 18`, `Community 23`, `Community 27`, `Community 31`, `Community 33`, `Community 35`, `Community 37`, `Community 40`, `Community 46`, `Community 49`, `Community 53`, `Community 57`, `Community 59`, `Community 68`, `Community 72`, `Community 74`, `Community 75`, `Community 76`, `Community 78`, `Community 79`, `Community 82`, `Community 87`, `Community 95`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.040353786622443336 - nodes in this community are weakly interconnected._
- **Why does `el()` connect `Community 11` to `Community 0`, `Community 1`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 10`, `Community 14`, `Community 16`, `Community 17`, `Community 27`, `Community 28`, `Community 33`, `Community 37`, `Community 40`, `Community 41`, `Community 46`, `Community 49`, `Community 50`, `Community 53`, `Community 68`, `Community 69`, `Community 70`, `Community 72`, `Community 75`, `Community 81`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.04320502749410841 - nodes in this community are weakly interconnected._