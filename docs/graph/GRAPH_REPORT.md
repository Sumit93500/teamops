# Graph Report - officeos  (2026-11-29)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 4816 nodes · 22864 edges · 104 communities (101 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 372 edges (avg confidence: 0.85)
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
1. `getUser()` - 339 edges
2. `el()` - 258 edges
3. `useSession()` - 243 edges
4. `formatDay()` - 237 edges
5. `useData()` - 194 edges
6. `pageUrl()` - 188 edges
7. `nameOf()` - 170 edges
8. `getAllUsers()` - 148 edges
9. `useToast()` - 143 edges
10. `todayIso()` - 141 edges

## Surprising Connections (you probably didn't know these)
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/Expenses.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js
- `assetWhat()` --calls--> `assetTypeLabel()`  [EXTRACTED]
  app/src/pages/AdminDashboard.jsx → assets/js/ui/inventory-view.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (104 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.04
Nodes (147): chainEvents(), ApprovalsInbox(), assetTitle(), correctionTitle(), decisionDate(), expenseTitle(), leaveTitle(), LOC_TAB (+139 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (126): StatCard(), StatStrip(), BarChart(), monthSpan(), CORRECTION_FLOW, DecisionButtons(), LEAVE_FLOW, ACTIVITY_SOURCES (+118 more)

### Community 2 - "Community 2"
Cohesion: 0.06
Nodes (125): Field(), Input(), Kv(), Switch(), Card(), Modal(), bump(), useAction() (+117 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (123): FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace(), metres(), PLACE_ICON, PLACE_LABEL (+115 more)

### Community 4 - "Community 4"
Cohesion: 0.05
Nodes (123): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+115 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (114): EXPENSE_FLOW, Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS (+106 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (112): asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceNodes(), barLook(), EmployeeDashboard() (+104 more)

### Community 7 - "Community 7"
Cohesion: 0.06
Nodes (93): NotPorted(), ExportPay(), FAQ, Help(), ImportEmployees(), SPEC, Content(), ItDashboard() (+85 more)

### Community 8 - "Community 8"
Cohesion: 0.04
Nodes (99): BarRows(), ColumnChart(), NO_DATA, NoData(), leaveWhat(), activityText(), longDate(), BalanceCard() (+91 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (100): COMPANY, companyInitial(), PRODUCT, signInAs(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople() (+92 more)

### Community 10 - "Community 10"
Cohesion: 0.08
Nodes (96): itDeskNumbers(), dashCounts(), overridesOf(), permissionsOf(), isStockOnlyCategory(), active(), addComment(), addRequest() (+88 more)

### Community 11 - "Community 11"
Cohesion: 0.10
Nodes (76): Badge(), EmptyState(), Icon(), Ring(), Stepper(), Tabs(), ICON, Icon() (+68 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (67): badgeOf(), NotBuilt(), ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), useDecision(), initialsOf() (+59 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (81): people(), applyPermissions(), runTotals(), salaryProposals(), renderPayroll(), asRequest(), DECIDED, decisionDays() (+73 more)

### Community 14 - "Community 14"
Cohesion: 0.10
Nodes (80): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+72 more)

### Community 15 - "Community 15"
Cohesion: 0.06
Nodes (63): tabTitle(), signOutNow(), About(), Content(), Details(), plural(), Appearance(), AppearancePanel() (+55 more)

### Community 16 - "Community 16"
Cohesion: 0.07
Nodes (74): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+66 more)

### Community 17 - "Community 17"
Cohesion: 0.06
Nodes (71): balanceRows(), recentDays(), shiftRecentDays(), Calendar(), skippedEntry(), seedDays(), dayNumber(), dayOffChecker() (+63 more)

### Community 18 - "Community 18"
Cohesion: 0.07
Nodes (68): viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD (+60 more)

### Community 19 - "Community 19"
Cohesion: 0.07
Nodes (65): overWarning(), CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage(), isActive() (+57 more)

### Community 20 - "Community 20"
Cohesion: 0.07
Nodes (65): BADGE_TEXT, correctionTitle(), expenseTitle(), FromNode(), IT_TAB, MyRequests(), names(), stepsOf() (+57 more)

### Community 21 - "Community 21"
Cohesion: 0.07
Nodes (63): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), tooMany(), utf8() (+55 more)

### Community 22 - "Community 22"
Cohesion: 0.05
Nodes (61): getCurrentRole(), redirectToLanding(), currentDataScope(), activity, approvalsList, approvalsMeta, chart, leaveNote (+53 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (61): PersonCell(), preview(), CAPPED, DOW, Icon(), isOff(), pad(), person() (+53 more)

### Community 24 - "Community 24"
Cohesion: 0.07
Nodes (57): DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), IconButton(), PRESETS, rangeFor(), rangeWords() (+49 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (62): allAssetRequests(), allAssets(), assetsWithOpenReports(), assetTotals(), assetTypeOf(), openReportOf(), ACTIONS, actionsCell() (+54 more)

### Community 26 - "Community 26"
Cohesion: 0.11
Nodes (59): statusOf(), applyCorrection(), attendance, byName(), chain, checkAgainstRecord(), checkIn(), checkInPlan() (+51 more)

### Community 27 - "Community 27"
Cohesion: 0.06
Nodes (47): APP_ALSO, RequireRoute(), IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, ANNOUNCEMENTS_ITEM (+39 more)

### Community 28 - "Community 28"
Cohesion: 0.05
Nodes (51): ASSET_FLOW, decider(), IT_FLOW, LOCATION_FLOW, OVERTIME_FLOW, PROFILE_FLOW, SALARY_FLOW, timeOf() (+43 more)

### Community 29 - "Community 29"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 30 - "Community 30"
Cohesion: 0.10
Nodes (53): byName(), salaryRows(), absencesIn(), actorWith(), approveProblem(), approversFor(), approveRun(), approves() (+45 more)

### Community 31 - "Community 31"
Cohesion: 0.10
Nodes (51): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), ctcFor() (+43 more)

### Community 32 - "Community 32"
Cohesion: 0.08
Nodes (51): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAuditTrail(), allCompOff(), compOffFor(), compOffShield() (+43 more)

### Community 33 - "Community 33"
Cohesion: 0.08
Nodes (48): getExpense(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent() (+40 more)

### Community 34 - "Community 34"
Cohesion: 0.08
Nodes (47): inventoryValueChart(), ASSET_STATUSES, ASSET_TYPES, CATEGORY_KEYS, CONDITION_KEYS, CONDITIONS, LOCATION_KEYS, LOCATIONS (+39 more)

### Community 35 - "Community 35"
Cohesion: 0.06
Nodes (47): actionsHead, arrowIcon(), byId(), decidedAt(), matches(), paginationEl, PILL_TAB, pills (+39 more)

### Community 36 - "Community 36"
Cohesion: 0.10
Nodes (47): deviceLine(), checkInRefusal(), checkOutRefusal(), copy(), deviceLabel(), devicesFor(), fail(), mine() (+39 more)

### Community 37 - "Community 37"
Cohesion: 0.09
Nodes (41): AreaChart(), AreaPlot, BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame(), hasValue() (+33 more)

### Community 38 - "Community 38"
Cohesion: 0.13
Nodes (40): NO_DATA, FilterSelect(), Content(), MyVisits(), NONE, STATUS_OPTIONS, Content(), link() (+32 more)

### Community 39 - "Community 39"
Cohesion: 0.09
Nodes (44): ASSET_STATUS_KEYS, changeFor(), stockStatus(), stockValue(), actorWith(), allMovements(), ASSET_REFERENCE, assets (+36 more)

### Community 40 - "Community 40"
Cohesion: 0.12
Nodes (40): Reason(), parts(), runRows(), slipsFor(), withNewEngine(), alertText(), approverNames(), B() (+32 more)

### Community 41 - "Community 41"
Cohesion: 0.09
Nodes (37): load(), save(), allEvents(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read() (+29 more)

### Community 42 - "Community 42"
Cohesion: 0.16
Nodes (41): sentTo(), managerOf(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build() (+33 more)

### Community 43 - "Community 43"
Cohesion: 0.08
Nodes (39): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+31 more)

### Community 44 - "Community 44"
Cohesion: 0.10
Nodes (36): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+28 more)

### Community 45 - "Community 45"
Cohesion: 0.06
Nodes (26): EMPLOYMENT_TYPES, bad(), byName(), COLUMNS, EMPLOYEES_FORM, example(), lower(), maySensitive() (+18 more)

### Community 46 - "Community 46"
Cohesion: 0.08
Nodes (34): movementEvent(), MOVEMENT_TYPE_KEYS, allItems(), clearError(), deptField, deptSelect, EMPTY, FIELD (+26 more)

### Community 47 - "Community 47"
Cohesion: 0.10
Nodes (25): MAX_QTY, anyDate(), ASSET_COLUMNS, assetApplyRow(), ASSETS_FORM, byName(), categoryOf(), pastDate() (+17 more)

### Community 48 - "Community 48"
Cohesion: 0.15
Nodes (31): described(), Select(), TextArea(), CorrectDialog(), ItemDialog(), KIND_LABEL, KIND_OPTIONS, MoveDialog() (+23 more)

### Community 49 - "Community 49"
Cohesion: 0.11
Nodes (33): assetsFor(), actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog(), deleteBtn, departmentName() (+25 more)

### Community 50 - "Community 50"
Cohesion: 0.15
Nodes (34): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+26 more)

### Community 51 - "Community 51"
Cohesion: 0.12
Nodes (33): ActionsCell(), changesAtOnce(), editBlocked(), getCurrentUserId(), proposalDecidersFor(), allRows, byName(), changeButtons() (+25 more)

### Community 52 - "Community 52"
Cohesion: 0.15
Nodes (33): qtyHundredths(), employmentState(), isEmployedOn(), stockApplyRow(), stockContext(), active(), addMovement(), addStockItem() (+25 more)

### Community 53 - "Community 53"
Cohesion: 0.13
Nodes (24): getVersion(), listeners, subscribe(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls() (+16 more)

### Community 54 - "Community 54"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 55 - "Community 55"
Cohesion: 0.09
Nodes (32): ASSET_TYPE_KEYS, chainText(), clearError(), clearReportError(), FIELD, fillReplaces(), form, ICON (+24 more)

### Community 56 - "Community 56"
Cohesion: 0.11
Nodes (30): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+22 more)

### Community 57 - "Community 57"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 58 - "Community 58"
Cohesion: 0.14
Nodes (26): byDue(), Content(), dueWords(), Row(), sectionOf(), SECTIONS, Sections(), STATUS_WORD (+18 more)

### Community 59 - "Community 59"
Cohesion: 0.11
Nodes (26): OVERRIDABLE, buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 60 - "Community 60"
Cohesion: 0.10
Nodes (27): ANNOUNCEMENTS, attentionItems(), dashPlan(), dashTiles(), LISTS, MARK, plural(), TEAM_ATTENDANCE (+19 more)

### Community 61 - "Community 61"
Cohesion: 0.19
Nodes (30): Content(), AnnouncementsCard(), active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor(), audienceCount() (+22 more)

### Community 62 - "Community 62"
Cohesion: 0.14
Nodes (29): monthOvertime(), overtimeDays(), baseDay(), named(), sampleTimes(), addDays(), checkInWindowOf(), classifyDay() (+21 more)

### Community 63 - "Community 63"
Cohesion: 0.13
Nodes (27): showEmployerBox(), departmentName(), initialsFrom(), orDash(), profileOf(), approved(), listed(), missingMonthText() (+19 more)

### Community 64 - "Community 64"
Cohesion: 0.13
Nodes (28): stampKey(), dist(), isHome(), m(), MarkAttendance(), ordinal(), pad(), placeLine() (+20 more)

### Community 65 - "Community 65"
Cohesion: 0.15
Nodes (25): ALSO_FOR_MANAGERS, ROUTES, getCurrentUser(), getCurrentUserLabel(), getSession(), isSignedIn(), signOut(), canOpenPage() (+17 more)

### Community 66 - "Community 66"
Cohesion: 0.19
Nodes (28): date(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals() (+20 more)

### Community 67 - "Community 67"
Cohesion: 0.15
Nodes (28): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), GENERAL_ID, hours() (+20 more)

### Community 68 - "Community 68"
Cohesion: 0.14
Nodes (25): joinsText(), ATTENDANCE_RULES, monthFor(), recordsStart(), EMPLOYMENT_SAMPLE, employmentKind(), createdDay(), employmentPeriod() (+17 more)

### Community 69 - "Community 69"
Cohesion: 0.12
Nodes (26): headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el() (+18 more)

### Community 70 - "Community 70"
Cohesion: 0.15
Nodes (22): initialsFrom(), inRail(), RAIL, useMedia(), cache, listeners, memory, read() (+14 more)

### Community 71 - "Community 71"
Cohesion: 0.16
Nodes (26): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+18 more)

### Community 72 - "Community 72"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 73 - "Community 73"
Cohesion: 0.26
Nodes (25): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxOn(), tdsFor(), trace() (+17 more)

### Community 74 - "Community 74"
Cohesion: 0.16
Nodes (26): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+18 more)

### Community 75 - "Community 75"
Cohesion: 0.19
Nodes (26): amount(), approved(), buildRow(), field(), financialYear(), joinedNote(), label(), messageRow() (+18 more)

### Community 76 - "Community 76"
Cohesion: 0.15
Nodes (23): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+15 more)

### Community 77 - "Community 77"
Cohesion: 0.17
Nodes (23): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), getOffice(), headOffice(), manager() (+15 more)

### Community 78 - "Community 78"
Cohesion: 0.17
Nodes (20): NAV, OTHER_PAGES, buildOption(), closeIcon(), iconButton(), matchingPages(), matchingPeople(), renderSearch() (+12 more)

### Community 79 - "Community 79"
Cohesion: 0.22
Nodes (20): slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label(), MessageRow() (+12 more)

### Community 80 - "Community 80"
Cohesion: 0.19
Nodes (19): setPref(), usePrefs(), results(), SEARCH_ICON, SearchBox(), SearchOpener(), has(), pageResults() (+11 more)

### Community 81 - "Community 81"
Cohesion: 0.10
Nodes (16): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+8 more)

### Community 82 - "Community 82"
Cohesion: 0.16
Nodes (19): policyLossOfPay(), policyLossOfPayFrom(), admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail() (+11 more)

### Community 83 - "Community 83"
Cohesion: 0.21
Nodes (17): itItem(), waitingCount(), waitingFor(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest() (+9 more)

### Community 84 - "Community 84"
Cohesion: 0.14
Nodes (7): CountUp(), motionMs(), motionOn(), partway(), useExit(), initScrollHints(), ToastProvider()

### Community 85 - "Community 85"
Cohesion: 0.28
Nodes (19): MODES, storedRecord(), shiftDayFor(), completeShiftDay(), fail(), inPlan(), nextCheckIn(), outPlan() (+11 more)

### Community 86 - "Community 86"
Cohesion: 0.20
Nodes (17): admin(), compOffRule(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail() (+9 more)

### Community 87 - "Community 87"
Cohesion: 0.18
Nodes (11): ok, depthInPages(), resolveRootLink(), rootPrefix(), closeAllDropdowns(), initDropdowns(), triggerOf(), initMenuToggle() (+3 more)

### Community 88 - "Community 88"
Cohesion: 0.15
Nodes (13): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, ROLE_KEYS, SELF_SERVICE (+5 more)

### Community 89 - "Community 89"
Cohesion: 0.21
Nodes (14): dayText(), displayDate(), applyRow(), COLUMNS, LEAVE_BALANCES_FORM, notes(), TYPE_LABEL, addOpening() (+6 more)

### Community 90 - "Community 90"
Cohesion: 0.25
Nodes (16): closeIcon(), createDecisionFlow(), approve(), buildModal(), clearError(), openReject(), showError(), submitReject() (+8 more)

### Community 91 - "Community 91"
Cohesion: 0.17
Nodes (12): ISSUES, applyRow(), ATTENDANCE_CORRECTIONS_FORM, checkRow(), COLUMNS, context(), FIELD_COLUMN, lowerFirst() (+4 more)

### Community 92 - "Community 92"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 93 - "Community 93"
Cohesion: 0.24
Nodes (13): CAP(), DAY_STATUS, DURATION, iso(), monthsIn(), overlaps(), pad(), people() (+5 more)

### Community 94 - "Community 94"
Cohesion: 0.25
Nodes (12): allVendors(), VENDOR_STATUS_KEYS, byId(), contactLine(), matches(), renderTable(), row(), tbody (+4 more)

### Community 95 - "Community 95"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 96 - "Community 96"
Cohesion: 0.24
Nodes (9): allVisits(), copy(), COUNTING, getVisit(), KIND_LABEL, LIVE, STATUS_LABEL, store (+1 more)

### Community 97 - "Community 97"
Cohesion: 0.31
Nodes (8): correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightFixHours(), nightFixWindow(), setNightFixHours(), setNightFixWindow(), store

### Community 98 - "Community 98"
Cohesion: 0.39
Nodes (6): CHAIN_STAGES, createChain(), holds(), managerCanDecide(), refusal(), isActive()

### Community 99 - "Community 99"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 102 - "Community 102"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 989 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 19` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 16`, `Community 17`, `Community 18`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 35`, `Community 36`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 45`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 55`, `Community 56`, `Community 57`, `Community 59`, `Community 60`, `Community 61`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 71`, `Community 72`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 79`, `Community 82`, `Community 83`, `Community 85`, `Community 86`, `Community 97`, `Community 98`?**
  _High betweenness centrality (0.146) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.03692386045327222 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 0` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 11`, `Community 12`, `Community 13`, `Community 15`, `Community 20`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 28`, `Community 31`, `Community 34`, `Community 35`, `Community 37`, `Community 38`, `Community 40`, `Community 46`, `Community 48`, `Community 49`, `Community 51`, `Community 55`, `Community 58`, `Community 60`, `Community 61`, `Community 63`, `Community 64`, `Community 74`, `Community 75`, `Community 79`, `Community 81`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.03669064748201439 - nodes in this community are weakly interconnected._
- **Why does `getAllUsers()` connect `Community 30` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 32`, `Community 35`, `Community 38`, `Community 42`, `Community 45`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 54`, `Community 58`, `Community 59`, `Community 61`, `Community 68`, `Community 69`, `Community 71`, `Community 78`, `Community 80`, `Community 83`, `Community 88`, `Community 89`, `Community 91`, `Community 93`, `Community 98`?**
  _High betweenness centrality (0.032) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.06040410451708452 - nodes in this community are weakly interconnected._