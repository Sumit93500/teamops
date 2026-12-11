# Graph Report - officeos  (2026-12-12)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 5935 nodes · 28535 edges · 129 communities (126 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 431 edges (avg confidence: 0.85)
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
- Community 103
- Community 104
- Community 105
- Community 106
- Community 107
- Community 108
- Community 109
- Community 110
- Community 111
- Community 112
- Community 113
- Community 114
- Community 115
- Community 116
- Community 117
- Community 118
- Community 119
- Community 120
- Community 121
- Community 122
- Community 123
- Community 124
- Community 125
- Community 126
- Community 127

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 438 edges
2. `useSession()` - 314 edges
3. `formatDay()` - 275 edges
4. `el()` - 261 edges
5. `useData()` - 242 edges
6. `pageUrl()` - 205 edges
7. `useToast()` - 198 edges
8. `nameOf()` - 190 edges
9. `bump()` - 190 edges
10. `hasPermission()` - 178 edges

## Surprising Connections (you probably didn't know these)
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `read()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/created-on.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (129 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (191): chainEvents(), Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS (+183 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (135): Badge(), EmptyState(), Icon(), NO_DATA, Ring(), Stepper(), Tabs(), DateRange() (+127 more)

### Community 2 - "Community 2"
Cohesion: 0.06
Nodes (127): described(), Field(), Input(), Select(), TextArea(), Modal(), bump(), useSession() (+119 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (118): assetWhat(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceNodes(), barLook() (+110 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (111): StatCard(), StatStrip(), ColumnChart(), NO_DATA, NoData(), flaggedCell(), ACTIVITY_SOURCES, activityItems() (+103 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (104): applyPermissions(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, CATEGORIES, CATEGORY_KEYS, CONDITION_KEYS, CONDITIONS (+96 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (91): FAQ, ANNOUNCEMENTS, APPEARANCE, ATT_REQUESTS, BUDGETS, BULK_ATTENDANCE, CALENDAR, COMPLETE_DETAILS (+83 more)

### Community 7 - "Community 7"
Cohesion: 0.04
Nodes (105): movementEvent(), allAssetRequests(), changeFor(), stockStatus(), stockValue(), actorWith(), allMovements(), ASSET_REFERENCE (+97 more)

### Community 8 - "Community 8"
Cohesion: 0.05
Nodes (100): buildRow(), row(), cancelAssetRequest(), proposalDecidersFor(), row(), actionsCell(), assetCell(), holderCell() (+92 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (91): ASSET_FLOW, decider(), EXPENSE_FLOW, IT_FLOW, LOCATION_FLOW, OVERTIME_FLOW, PROFILE_FLOW, SALARY_FLOW (+83 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (81): initialsOf(), Person(), HeroCard(), linePath(), tabTitle(), signOutNow(), About(), Content() (+73 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (85): clearError(), form, showError(), addBtn, calendarCard, clearError(), defaultMonth(), field() (+77 more)

### Community 12 - "Community 12"
Cohesion: 0.06
Nodes (77): PersonCell(), LEAVE_FLOW, leaveWhat(), activityNodes(), activityText(), CardTitle(), emptyRow(), flaggedSince() (+69 more)

### Community 13 - "Community 13"
Cohesion: 0.06
Nodes (67): ok, NAV, OTHER_PAGES, ROLES, ALSO_FOR_MANAGERS, ROUTES, getCurrentRole(), getCurrentUser() (+59 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (79): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), employeeResults(), GROUP_ORDER, GROUPS (+71 more)

### Community 15 - "Community 15"
Cohesion: 0.09
Nodes (77): skippedEntry(), dayFixProblem(), dayProblem(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance (+69 more)

### Community 16 - "Community 16"
Cohesion: 0.08
Nodes (74): shiftDayOf(), checkInRefusal(), checkOutRefusal(), MODES, storedRecord(), checkInFrom(), checkOutNow(), choiceRefusal() (+66 more)

### Community 17 - "Community 17"
Cohesion: 0.07
Nodes (74): monthlyRuns(), alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel() (+66 more)

### Community 18 - "Community 18"
Cohesion: 0.09
Nodes (76): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+68 more)

### Community 19 - "Community 19"
Cohesion: 0.07
Nodes (65): Card(), useData(), Content(), issuedOn(), Letters(), ReminderRulesCard(), CheckInPlaces(), Kv() (+57 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (70): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+62 more)

### Community 21 - "Community 21"
Cohesion: 0.07
Nodes (52): NotBuilt(), Switch(), ARROW, useAction(), NotPorted(), Announcements(), audienceText(), dateOf() (+44 more)

### Community 22 - "Community 22"
Cohesion: 0.07
Nodes (68): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+60 more)

### Community 23 - "Community 23"
Cohesion: 0.08
Nodes (63): badgeOf(), Reason(), BarRows(), slipsFor(), slipTotals(), amount(), approved(), financialYear() (+55 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (64): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive() (+56 more)

### Community 25 - "Community 25"
Cohesion: 0.06
Nodes (51): MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), byName(), categoryOf() (+43 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (63): payslipTotals(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys(), PASSED, render() (+55 more)

### Community 27 - "Community 27"
Cohesion: 0.14
Nodes (67): itDeskNumbers(), dashCounts(), spec(), logEvent(), active(), addComment(), addRequest(), approveRequest() (+59 more)

### Community 28 - "Community 28"
Cohesion: 0.07
Nodes (62): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), requestOutcome(), applied() (+54 more)

### Community 29 - "Community 29"
Cohesion: 0.09
Nodes (59): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+51 more)

### Community 30 - "Community 30"
Cohesion: 0.11
Nodes (61): noteEscalatedDecision(), flagSessions(), isHomeEligible(), mayManagePlaces(), placeSettings(), temporaryMaxDays(), coordsProblem(), managerOf() (+53 more)

### Community 31 - "Community 31"
Cohesion: 0.10
Nodes (61): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+53 more)

### Community 32 - "Community 32"
Cohesion: 0.05
Nodes (59): getRequest(), activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, assetWhat(), chart (+51 more)

### Community 33 - "Community 33"
Cohesion: 0.08
Nodes (57): newest(), oldest(), read(), when(), approverWords(), DayFixDialog(), described(), fieldError() (+49 more)

### Community 34 - "Community 34"
Cohesion: 0.11
Nodes (54): ADV_TONE, advanceItem(), CLAIM_KINDS, ClaimExtras(), csv(), datesOf(), Flag(), STATE_TONE (+46 more)

### Community 35 - "Community 35"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 36 - "Community 36"
Cohesion: 0.09
Nodes (51): recordsStart(), approvedBy(), flag(), FLAG_LABELS, FLAG_TONES, overtimeFor(), overtimeForRange(), overtimeForWeek() (+43 more)

### Community 37 - "Community 37"
Cohesion: 0.07
Nodes (45): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), useDecision(), CloseIcon(), DISCARD, focusables() (+37 more)

### Community 38 - "Community 38"
Cohesion: 0.10
Nodes (47): Content(), ItDashboard(), latest(), percentOf(), RequestTable(), view(), EMPTY, permWords() (+39 more)

### Community 39 - "Community 39"
Cohesion: 0.15
Nodes (53): dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy() (+45 more)

### Community 40 - "Community 40"
Cohesion: 0.08
Nodes (43): COMPANY, companyInitial(), PRODUCT, signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN (+35 more)

### Community 41 - "Community 41"
Cohesion: 0.07
Nodes (48): FLAG_EXPORT, FLAG_LABEL, flagText(), iconOfPlace(), metres(), PLACE_ICON, PLACE_LABEL, placeLabel() (+40 more)

### Community 42 - "Community 42"
Cohesion: 0.09
Nodes (48): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+40 more)

### Community 43 - "Community 43"
Cohesion: 0.08
Nodes (49): Attachment(), getExpense(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail() (+41 more)

### Community 44 - "Community 44"
Cohesion: 0.09
Nodes (46): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+38 more)

### Community 45 - "Community 45"
Cohesion: 0.09
Nodes (48): copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES, mine(), peekDevice() (+40 more)

### Community 46 - "Community 46"
Cohesion: 0.06
Nodes (50): pendingRegularizations(), activity, approvalsList, approvalsMeta, chart, leaveNote, leaveRange, leaveRows (+42 more)

### Community 47 - "Community 47"
Cohesion: 0.08
Nodes (45): DecisionButtons(), Kv(), ACTION, askWhom(), ChangeForm(), Content(), day(), HomeCard() (+37 more)

### Community 48 - "Community 48"
Cohesion: 0.09
Nodes (45): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+37 more)

### Community 49 - "Community 49"
Cohesion: 0.08
Nodes (43): changesAtOnce(), overridesOf(), permissionsOf(), holidayManager(), adminCount(), availableActions(), EXEC_ACTION, IT_WAITING_KIND (+35 more)

### Community 50 - "Community 50"
Cohesion: 0.08
Nodes (43): depFields(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX, DATE_MIN, EMAIL, GSTIN (+35 more)

### Community 51 - "Community 51"
Cohesion: 0.13
Nodes (42): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), nameOf(), routeOfItem(), sentDay() (+34 more)

### Community 52 - "Community 52"
Cohesion: 0.08
Nodes (37): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+29 more)

### Community 53 - "Community 53"
Cohesion: 0.07
Nodes (36): MY_TODO, TEAM_TASKS, mayOpenTeamTasks(), TASK_ITEMS, TASK_PAGES, attentionItems(), dashPlan(), dashTiles() (+28 more)

### Community 54 - "Community 54"
Cohesion: 0.08
Nodes (38): Content(), Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf(), RULES (+30 more)

### Community 55 - "Community 55"
Cohesion: 0.13
Nodes (41): RecordChangeDialog(), active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays() (+33 more)

### Community 56 - "Community 56"
Cohesion: 0.14
Nodes (41): holidaysIn(), POLICY_TYPES, active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities() (+33 more)

### Community 57 - "Community 57"
Cohesion: 0.18
Nodes (40): FundCard(), custodian(), save(), active(), allFunds(), allVouchers(), askIfLow(), askTopup() (+32 more)

### Community 58 - "Community 58"
Cohesion: 0.12
Nodes (37): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+29 more)

### Community 59 - "Community 59"
Cohesion: 0.10
Nodes (38): editBlocked(), itRows(), getCurrentUserId(), assetsFor(), actions, cardTitled(), closeIcon(), daysAway() (+30 more)

### Community 60 - "Community 60"
Cohesion: 0.16
Nodes (39): viewOf(), hasPermission(), active(), BANK_KEYS, bankTogether(), canReveal(), canSee(), changeFromText() (+31 more)

### Community 61 - "Community 61"
Cohesion: 0.17
Nodes (39): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+31 more)

### Community 62 - "Community 62"
Cohesion: 0.09
Nodes (30): showEmployerBox(), departmentName(), initialsFrom(), orDash(), profileOf(), approved(), listed(), missingMonthText() (+22 more)

### Community 63 - "Community 63"
Cohesion: 0.13
Nodes (36): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+28 more)

### Community 64 - "Community 64"
Cohesion: 0.10
Nodes (35): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+27 more)

### Community 65 - "Community 65"
Cohesion: 0.08
Nodes (34): adminOnly(), byNonAdmin(), carriesAdmin(), deletedName(), DEMO_PII, formatId(), FULL_MONTHS, idNum() (+26 more)

### Community 66 - "Community 66"
Cohesion: 0.16
Nodes (35): advanceRows(), active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords() (+27 more)

### Community 67 - "Community 67"
Cohesion: 0.12
Nodes (34): people(), alertText(), askedMonth, attendanceCheck(), buildRow(), checkItem(), dayOf(), monthLabel() (+26 more)

### Community 68 - "Community 68"
Cohesion: 0.09
Nodes (33): CAPPED, DOW, Icon(), isOff(), pad(), person(), profileTo(), TeamLeave() (+25 more)

### Community 69 - "Community 69"
Cohesion: 0.14
Nodes (34): employmentAt(), employmentOn(), allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK (+26 more)

### Community 70 - "Community 70"
Cohesion: 0.13
Nodes (26): getVersion(), listeners, subscribe(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls() (+18 more)

### Community 71 - "Community 71"
Cohesion: 0.09
Nodes (33): ATTENDANCE_RULES, clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs (+25 more)

### Community 72 - "Community 72"
Cohesion: 0.20
Nodes (31): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), policyLossOfPay(), policyLossOfPayFrom(), taxOn() (+23 more)

### Community 73 - "Community 73"
Cohesion: 0.18
Nodes (32): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+24 more)

### Community 74 - "Community 74"
Cohesion: 0.13
Nodes (31): Calendar(), workingDaysAfter(), seedDays(), dates(), addDays(), dayLabel(), dayNumber(), dayOffChecker() (+23 more)

### Community 75 - "Community 75"
Cohesion: 0.13
Nodes (31): leavePolicyOn(), active(), BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+23 more)

### Community 76 - "Community 76"
Cohesion: 0.11
Nodes (26): OVERRIDABLE, buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 77 - "Community 77"
Cohesion: 0.17
Nodes (31): qtyHundredths(), stockApplyRow(), stockContext(), active(), addMovement(), addStockItem(), copy(), fail() (+23 more)

### Community 78 - "Community 78"
Cohesion: 0.12
Nodes (29): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), RANGES, RATE_RANGE (+21 more)

### Community 79 - "Community 79"
Cohesion: 0.13
Nodes (28): byName(), MAX_LEVELS, orgChart(), orgLineOf(), orgPathTo(), active(), cleanFilters(), clearSavedFilters() (+20 more)

### Community 80 - "Community 80"
Cohesion: 0.12
Nodes (28): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+20 more)

### Community 81 - "Community 81"
Cohesion: 0.13
Nodes (24): byDue(), dueWords(), Row(), sectionOf(), SECTIONS, Sections(), STATUS_WORD, Content() (+16 more)

### Community 82 - "Community 82"
Cohesion: 0.20
Nodes (29): Content(), active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor(), audienceCount(), can() (+21 more)

### Community 83 - "Community 83"
Cohesion: 0.12
Nodes (28): getDepartment(), headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl (+20 more)

### Community 84 - "Community 84"
Cohesion: 0.14
Nodes (25): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+17 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 86 - "Community 86"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 87 - "Community 87"
Cohesion: 0.16
Nodes (23): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+15 more)

### Community 88 - "Community 88"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 89 - "Community 89"
Cohesion: 0.15
Nodes (26): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+18 more)

### Community 90 - "Community 90"
Cohesion: 0.16
Nodes (26): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+18 more)

### Community 91 - "Community 91"
Cohesion: 0.20
Nodes (23): parts(), runRows(), withNewEngine(), ctcFor(), payFor(), approveRunWithSnapshot(), approveSnapshotProblem(), fail() (+15 more)

### Community 92 - "Community 92"
Cohesion: 0.15
Nodes (23): BalanceCard(), Balances(), BAR, HEADS, MyLeave(), cancelRequest(), monthYear(), Nodes() (+15 more)

### Community 93 - "Community 93"
Cohesion: 0.10
Nodes (20): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP (+12 more)

### Community 94 - "Community 94"
Cohesion: 0.21
Nodes (25): actorWith(), addDepartment(), addItDepartment(), addUser(), changeUser(), commit(), copy(), deactivateUser() (+17 more)

### Community 95 - "Community 95"
Cohesion: 0.19
Nodes (21): checkInChoices(), officeType(), copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), getOffice() (+13 more)

### Community 96 - "Community 96"
Cohesion: 0.19
Nodes (22): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+14 more)

### Community 97 - "Community 97"
Cohesion: 0.10
Nodes (17): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+9 more)

### Community 98 - "Community 98"
Cohesion: 0.16
Nodes (20): annualTax(), computePay(), FILING_SAMPLE, filingDates(), lastDay(), leap(), lossOfPayDays(), monthlyTds() (+12 more)

### Community 99 - "Community 99"
Cohesion: 0.22
Nodes (18): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), getRaw(), initPrefs() (+10 more)

### Community 100 - "Community 100"
Cohesion: 0.15
Nodes (7): CountUp(), motionMs(), motionOn(), partway(), useExit(), initScrollHints(), ToastProvider()

### Community 101 - "Community 101"
Cohesion: 0.19
Nodes (18): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+10 more)

### Community 102 - "Community 102"
Cohesion: 0.18
Nodes (14): APP_ALSO, routeAccess(), ALL_PAGES, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage() (+6 more)

### Community 103 - "Community 103"
Cohesion: 0.23
Nodes (17): personName(), accountOf(), unlockAccount(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest() (+9 more)

### Community 104 - "Community 104"
Cohesion: 0.20
Nodes (18): employmentPeriod(), employmentState(), isEmployedOn(), joinsOn(), SEEDED, approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+10 more)

### Community 105 - "Community 105"
Cohesion: 0.20
Nodes (18): admin(), compOffRule(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail() (+10 more)

### Community 106 - "Community 106"
Cohesion: 0.21
Nodes (16): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+8 more)

### Community 107 - "Community 107"
Cohesion: 0.20
Nodes (17): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportFile() (+9 more)

### Community 108 - "Community 108"
Cohesion: 0.18
Nodes (14): CORRECTION_FLOW, OVERRIDE_FLOW, itItem(), shiftItem(), waitingCount(), waitingFor(), ASIDE, byId() (+6 more)

### Community 109 - "Community 109"
Cohesion: 0.21
Nodes (15): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+7 more)

### Community 110 - "Community 110"
Cohesion: 0.18
Nodes (13): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, SELF_SERVICE, GROUPS (+5 more)

### Community 111 - "Community 111"
Cohesion: 0.18
Nodes (16): load(), createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay(), payrollApproved(), approvesRun() (+8 more)

### Community 112 - "Community 112"
Cohesion: 0.25
Nodes (15): movedUpNotices(), setPref(), usePrefs(), SearchOpener(), SIGN_OUT_ICON, applyAccent(), applyTheme(), Bell() (+7 more)

### Community 113 - "Community 113"
Cohesion: 0.15
Nodes (15): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+7 more)

### Community 114 - "Community 114"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 115 - "Community 115"
Cohesion: 0.26
Nodes (14): after(), blankSession(), daySummary(), forgotCheckOut(), gapMinutes(), MAX_SESSION_MIN, mins(), newSession() (+6 more)

### Community 116 - "Community 116"
Cohesion: 0.23
Nodes (13): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+5 more)

### Community 117 - "Community 117"
Cohesion: 0.19
Nodes (12): DEFAULTS, DENSITIES, MOTIONS, ROLE_COLOUR, SIDEBAR_DEFAULTS, TEXT_SIZES, AppearancePanel(), options() (+4 more)

### Community 118 - "Community 118"
Cohesion: 0.26
Nodes (12): BADGE_TEXT, correctionTitle(), expenseTitle(), FromNode(), IT_TAB, MyRequests(), names(), stepsOf() (+4 more)

### Community 119 - "Community 119"
Cohesion: 0.26
Nodes (10): allEvents(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read(), fail(), mayChangeNovaSettings() (+2 more)

### Community 120 - "Community 120"
Cohesion: 0.39
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 121 - "Community 121"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 122 - "Community 122"
Cohesion: 0.31
Nodes (10): subscribePrefs(), apply(), listeners, NAV_KEY, read(), storedChoice(), subscribe(), useNavWide() (+2 more)

### Community 123 - "Community 123"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 124 - "Community 124"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 127 - "Community 127"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1152 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 103` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 41`, `Community 43`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 82`, `Community 84`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 90`, `Community 94`, `Community 95`, `Community 96`, `Community 104`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 112`, `Community 113`, `Community 116`, `Community 118`, `Community 119`?**
  _High betweenness centrality (0.138) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.026902187706207805 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 8` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 7`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 14`, `Community 17`, `Community 19`, `Community 21`, `Community 23`, `Community 24`, `Community 26`, `Community 29`, `Community 32`, `Community 33`, `Community 34`, `Community 37`, `Community 38`, `Community 41`, `Community 44`, `Community 46`, `Community 47`, `Community 48`, `Community 52`, `Community 53`, `Community 56`, `Community 57`, `Community 59`, `Community 62`, `Community 63`, `Community 67`, `Community 68`, `Community 70`, `Community 81`, `Community 87`, `Community 92`, `Community 96`, `Community 97`, `Community 108`, `Community 109`, `Community 118`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.061356123518503586 - nodes in this community are weakly interconnected._
- **Why does `getAllUsers()` connect `Community 64` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 7`, `Community 8`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 17`, `Community 19`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 27`, `Community 28`, `Community 29`, `Community 31`, `Community 32`, `Community 33`, `Community 38`, `Community 39`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 59`, `Community 60`, `Community 61`, `Community 63`, `Community 65`, `Community 68`, `Community 73`, `Community 75`, `Community 76`, `Community 79`, `Community 81`, `Community 82`, `Community 83`, `Community 85`, `Community 87`, `Community 89`, `Community 93`, `Community 94`, `Community 106`, `Community 107`, `Community 108`, `Community 110`, `Community 113`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.061356628982528263 - nodes in this community are weakly interconnected._