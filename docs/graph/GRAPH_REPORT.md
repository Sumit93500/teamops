# Graph Report - officeos  (2026-11-30)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 4973 nodes · 23791 edges · 124 communities (121 shown, 3 thin omitted)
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

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 355 edges
2. `el()` - 258 edges
3. `useSession()` - 252 edges
4. `formatDay()` - 245 edges
5. `useData()` - 198 edges
6. `pageUrl()` - 188 edges
7. `nameOf()` - 175 edges
8. `getAllUsers()` - 156 edges
9. `useToast()` - 150 edges
10. `todayIso()` - 147 edges

## Surprising Connections (you probably didn't know these)
- `monthYear()` --calls--> `monthName()`  [EXTRACTED]
  app/src/ui/leaveband.jsx → assets/js/ui/leave-view.js
- `loadBox()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/company-store.js → app/src/shell/navFolds.js
- `CompanyProfile()` --indirect_call--> `updateCompanyProfile()`  [INFERRED]
  app/src/pages/CompanyProfile.jsx → assets/js/data/company-store.js
- `updateCompanyProfile()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/company-store.js → app/src/shell/navFolds.js
- `addHistory()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/import-history.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (124 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (172): NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace(), metres() (+164 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (123): assetWhat(), movementEvent(), assetTitle(), assetName(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, CATEGORIES (+115 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (115): approvalItems(), chainEvents(), decisionDate(), claimItems(), cardLink(), assetRequestDecisionsBy(), expenseDecisionsBy(), STAGE_NAME (+107 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (110): ColumnChart(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, emptyRow(), Icon(), ICONS (+102 more)

### Community 4 - "Community 4"
Cohesion: 0.08
Nodes (91): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), described(), Field(), Input(), Person() (+83 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (82): BulkAttendance(), Content(), FAQ, Help(), AUTH_PAGES, PORTED, ABOUT, ALL_PAGES (+74 more)

### Community 6 - "Community 6"
Cohesion: 0.07
Nodes (88): BLANK, Content(), DepartmentDefaults(), MON_FIRST, NUM, Settings(), Shifts(), approverWords() (+80 more)

### Community 7 - "Community 7"
Cohesion: 0.08
Nodes (85): decider(), useDecision(), approve(), submit(), Content(), MyVisits(), NONE, STATUS_OPTIONS (+77 more)

### Community 8 - "Community 8"
Cohesion: 0.06
Nodes (74): ok, NAV, OTHER_PAGES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel(), getSession(), isSignedIn() (+66 more)

### Community 9 - "Community 9"
Cohesion: 0.07
Nodes (75): assetApprovers(), isAsset(), requestItems(), BADGE_TEXT, correctionTitle(), expenseTitle(), FromNode(), IT_TAB (+67 more)

### Community 10 - "Community 10"
Cohesion: 0.07
Nodes (75): monthlyRuns(), recordsStart(), absencesIn(), actorWith(), approveProblem(), approversFor(), approveRun(), approves() (+67 more)

### Community 11 - "Community 11"
Cohesion: 0.05
Nodes (75): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+67 more)

### Community 12 - "Community 12"
Cohesion: 0.09
Nodes (53): NO_DATA, ICON, Icon(), ARROW, HeroCard(), linePath(), PageHeader(), getVersion() (+45 more)

### Community 13 - "Community 13"
Cohesion: 0.09
Nodes (70): EmptyState(), FilterBar(), FilterSearch(), FilterSelect(), KpiCard(), Pill(), detachedRows(), Row() (+62 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (70): itRows(), getCurrentUserId(), applyPermissions(), renderWhoApproves(), actionsCell(), categoryCell(), claimsText(), decidableIds() (+62 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (64): allVendors(), clearError(), deptField, deptSelect, EMPTY, FIELD, fillDepartments(), fillItems() (+56 more)

### Community 16 - "Community 16"
Cohesion: 0.08
Nodes (61): Tabs(), Content(), ItDashboard(), itDeskNumbers(), latest(), percentOf(), RequestTable(), view() (+53 more)

### Community 17 - "Community 17"
Cohesion: 0.07
Nodes (66): Calendar(), seedDays(), addDays(), dayNumber(), dayOffChecker(), isoFromDayNumber(), isWeekend(), daysWorked() (+58 more)

### Community 18 - "Community 18"
Cohesion: 0.08
Nodes (65): ALSO_FOR_MANAGERS, ROUTES, actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvesRun() (+57 more)

### Community 19 - "Community 19"
Cohesion: 0.10
Nodes (65): skippedEntry(), applyCorrection(), applyDayFix(), attendance, byName(), chain, checkAgainstRecord(), checkIn() (+57 more)

### Community 20 - "Community 20"
Cohesion: 0.15
Nodes (61): dashCounts(), overridesOf(), permissionsOf(), active(), addComment(), addRequest(), adminCount(), approveRequest() (+53 more)

### Community 21 - "Community 21"
Cohesion: 0.10
Nodes (62): AccountCard(), logEvent(), accountOf(), b64(), b64url(), blank(), changeOwnPassword(), checkToken() (+54 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (56): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive() (+48 more)

### Community 23 - "Community 23"
Cohesion: 0.08
Nodes (55): correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightFixHours(), nightFixWindow(), setNightFixHours(), setNightFixWindow(), shiftOn() (+47 more)

### Community 24 - "Community 24"
Cohesion: 0.10
Nodes (53): blankRow(), empty(), Masked(), NUMERIC, PhotoValue(), ProfileRecord(), Rows(), RowsEditor() (+45 more)

### Community 25 - "Community 25"
Cohesion: 0.09
Nodes (53): deviceLine(), dist(), isHome(), joinsText(), m(), MarkAttendance(), ordinal(), pad() (+45 more)

### Community 26 - "Community 26"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 27 - "Community 27"
Cohesion: 0.09
Nodes (54): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), statusLabel(), TABS, UsersList() (+46 more)

### Community 28 - "Community 28"
Cohesion: 0.09
Nodes (47): Badge(), Icon(), PersonCell(), Ring(), StatCard(), StatStrip(), Stepper(), DecisionButtons() (+39 more)

### Community 29 - "Community 29"
Cohesion: 0.09
Nodes (50): OVERRIDE_FLOW, SHIFT_OVERRIDE_FLOW, AttendanceRequests(), Content(), newest(), oldest(), read(), when() (+42 more)

### Community 30 - "Community 30"
Cohesion: 0.08
Nodes (48): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+40 more)

### Community 31 - "Community 31"
Cohesion: 0.16
Nodes (50): active(), addWorkComment(), assigneeProblem(), can(), cancelWorkTask(), copy(), createPersonalTask(), createWorkTask() (+42 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (44): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+36 more)

### Community 33 - "Community 33"
Cohesion: 0.10
Nodes (43): MAX_QTY, qtyHundredths(), anyDate(), ASSET_COLUMNS, ASSETS_FORM, byName(), pastDate(), STOCK_COLUMNS (+35 more)

### Community 34 - "Community 34"
Cohesion: 0.10
Nodes (45): allAssetRequests(), allRegularizations(), salaryProposals(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys() (+37 more)

### Community 35 - "Community 35"
Cohesion: 0.10
Nodes (42): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+34 more)

### Community 36 - "Community 36"
Cohesion: 0.10
Nodes (43): ClaimExpense(), FIELD_ID, kindTypes(), pickerHint(), CATEGORIES, CATEGORY_KEYS, chainFor(), EXPENSE_POLICY (+35 more)

### Community 37 - "Community 37"
Cohesion: 0.11
Nodes (43): Kv(), Card(), useData(), Content(), ACTION, askWhom(), ChangeForm(), Content() (+35 more)

### Community 38 - "Community 38"
Cohesion: 0.09
Nodes (41): activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el(), ensureOption() (+33 more)

### Community 39 - "Community 39"
Cohesion: 0.10
Nodes (37): COMPANY, companyInitial(), PRODUCT, signInAs(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople() (+29 more)

### Community 40 - "Community 40"
Cohesion: 0.13
Nodes (43): active(), addDaysIso(), ASSET_FIELDS, assetEvents(), assetsNotReturned(), assignmentHistory(), assignmentsOf(), BASE (+35 more)

### Community 41 - "Community 41"
Cohesion: 0.12
Nodes (41): hasPermission(), checkInRefusal(), checkOutRefusal(), active(), allLocationChanges(), answer(), applyChange(), blank() (+33 more)

### Community 42 - "Community 42"
Cohesion: 0.11
Nodes (38): load(), save(), allEvents(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read() (+30 more)

### Community 43 - "Community 43"
Cohesion: 0.09
Nodes (32): ISSUES, assetApplyRow(), categoryOf(), applyRow(), ATTENDANCE_CORRECTIONS_FORM, checkRow(), COLUMNS, context() (+24 more)

### Community 44 - "Community 44"
Cohesion: 0.12
Nodes (38): leaveWhat(), requestName(), updateNodes(), activityText(), BalanceCard(), Balances(), BAR, HEADS (+30 more)

### Community 45 - "Community 45"
Cohesion: 0.15
Nodes (40): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+32 more)

### Community 46 - "Community 46"
Cohesion: 0.09
Nodes (35): ASSET_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERTIME_FLOW, PROFILE_FLOW (+27 more)

### Community 47 - "Community 47"
Cohesion: 0.09
Nodes (38): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), leavePolicyOn(), applyLeaveUnderPolicy() (+30 more)

### Community 48 - "Community 48"
Cohesion: 0.09
Nodes (33): DateRange(), DownloadMenu(), IconButton(), PRESETS, rangeFor(), rangeWords(), Segmented(), SelectField() (+25 more)

### Community 49 - "Community 49"
Cohesion: 0.09
Nodes (34): bad(), byName(), COLUMNS, EMPLOYEES_FORM, example(), iso(), isoOk(), lower() (+26 more)

### Community 50 - "Community 50"
Cohesion: 0.12
Nodes (35): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+27 more)

### Community 51 - "Community 51"
Cohesion: 0.10
Nodes (33): badgeOf(), showEmployerBox(), CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), MyProfile() (+25 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (36): BELL_SELECTOR, bellListeners, BellPanel(), Card(), CardHost(), cardOpener(), cardState(), CHAIN_STAGE (+28 more)

### Community 53 - "Community 53"
Cohesion: 0.14
Nodes (36): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+28 more)

### Community 54 - "Community 54"
Cohesion: 0.17
Nodes (34): Announcements(), audienceText(), Content(), dateOf(), nameOf(), Post(), active(), allAnnouncements() (+26 more)

### Community 55 - "Community 55"
Cohesion: 0.07
Nodes (35): assetActions(), addAsset(), assetFields(), defaultsIn(), depFields(), setDepreciationDefault(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS (+27 more)

### Community 56 - "Community 56"
Cohesion: 0.11
Nodes (29): waitingCount(), APP_NAV, itemFor(), initialsFrom(), inRail(), RAIL, useMedia(), cache (+21 more)

### Community 57 - "Community 57"
Cohesion: 0.11
Nodes (33): actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog(), deleteBtn, departmentName(), emptyCard() (+25 more)

### Community 58 - "Community 58"
Cohesion: 0.12
Nodes (30): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+22 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (33): calendarCard, cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue(), form (+25 more)

### Community 60 - "Community 60"
Cohesion: 0.10
Nodes (27): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), Icon(), RolesList() (+19 more)

### Community 61 - "Community 61"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 62 - "Community 62"
Cohesion: 0.09
Nodes (27): initialsOf(), Content(), Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+19 more)

### Community 63 - "Community 63"
Cohesion: 0.12
Nodes (29): shiftLossOfPay(), annualTax(), computePay(), FILING_SAMPLE, filingDates(), lastDay(), leap(), lossOfPayAmount() (+21 more)

### Community 64 - "Community 64"
Cohesion: 0.15
Nodes (26): tabTitle(), signOutNow(), About(), Details(), plural(), Appearance(), Gallery(), LeavePolicy() (+18 more)

### Community 65 - "Community 65"
Cohesion: 0.14
Nodes (27): runRows(), approveRunWithSnapshot(), approveSnapshotProblem(), fail(), key(), liveRows(), prepareRunWithSnapshot(), copy() (+19 more)

### Community 66 - "Community 66"
Cohesion: 0.14
Nodes (30): asFields(), asForm(), ShiftForm(), copy(), createShift(), deactivateShift(), entry(), fail() (+22 more)

### Community 67 - "Community 67"
Cohesion: 0.08
Nodes (30): activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, chart, deptSelect, headcountBars (+22 more)

### Community 68 - "Community 68"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 69 - "Community 69"
Cohesion: 0.14
Nodes (26): itItem(), shiftItem(), waitingFor(), CHAIN_STAGES, createChain(), holds(), managerCanDecide(), refusal() (+18 more)

### Community 70 - "Community 70"
Cohesion: 0.14
Nodes (29): Content(), active(), BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+21 more)

### Community 71 - "Community 71"
Cohesion: 0.15
Nodes (29): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, MODE_OPTIONS, optionsOf(), overrideField, PRIMARY (+21 more)

### Community 72 - "Community 72"
Cohesion: 0.12
Nodes (27): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+19 more)

### Community 73 - "Community 73"
Cohesion: 0.13
Nodes (25): byDue(), Content(), dueWords(), MyTodo(), QuickAdd(), Row(), sectionOf(), SECTIONS (+17 more)

### Community 74 - "Community 74"
Cohesion: 0.09
Nodes (28): ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceCard, chart, hoursNote, hoursRange (+20 more)

### Community 75 - "Community 75"
Cohesion: 0.16
Nodes (25): getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy(), fail() (+17 more)

### Community 76 - "Community 76"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 77 - "Community 77"
Cohesion: 0.25
Nodes (26): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxOn(), tdsFor(), trace() (+18 more)

### Community 78 - "Community 78"
Cohesion: 0.14
Nodes (26): bellItem(), buildCard(), buildPanel(), cardLink(), cardState(), CHAIN_STAGE, closeApprovalCard(), closeBellPanel() (+18 more)

### Community 79 - "Community 79"
Cohesion: 0.13
Nodes (24): dayWords(), downloadFile(), ExportDialog(), FORMATS, MONTHS, WHAT, active(), cellOf() (+16 more)

### Community 80 - "Community 80"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 81 - "Community 81"
Cohesion: 0.11
Nodes (26): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+18 more)

### Community 82 - "Community 82"
Cohesion: 0.16
Nodes (26): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+18 more)

### Community 83 - "Community 83"
Cohesion: 0.14
Nodes (23): dashPlan(), MARK, TEAM_ATTENDANCE, TONE_DOM, AnnouncementsCard(), Attention(), clock12(), DashFrame() (+15 more)

### Community 84 - "Community 84"
Cohesion: 0.10
Nodes (23): text(), ALWAYS_SENSITIVE, BREAK_GLASS_MIN, CHECKLIST, CHECKLIST_KEYS, DETAILS_MAX, detailsCheck(), dueAtFor() (+15 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (24): actionsHead, decidedAt(), matches(), outCard, overlapAlert, paginationEl, PILL_TAB, pills (+16 more)

### Community 86 - "Community 86"
Cohesion: 0.19
Nodes (22): parts(), slipsFor(), slipTotals(), withNewEngine(), amount(), approved(), financialYear(), ICONS (+14 more)

### Community 87 - "Community 87"
Cohesion: 0.10
Nodes (14): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, clearError(), departmentName(), form (+6 more)

### Community 88 - "Community 88"
Cohesion: 0.24
Nodes (22): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+14 more)

### Community 89 - "Community 89"
Cohesion: 0.20
Nodes (22): anniversary(), dayNo(), depreciation(), disposalFigures(), engine(), accRaw(), fullOn(), lifeYear() (+14 more)

### Community 90 - "Community 90"
Cohesion: 0.19
Nodes (21): NotBuilt(), alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel() (+13 more)

### Community 91 - "Community 91"
Cohesion: 0.19
Nodes (21): Reason(), ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+13 more)

### Community 92 - "Community 92"
Cohesion: 0.26
Nodes (22): addVendor(), closeMaintenance(), completeDetails(), copy(), deleteVendor(), disposeAsset(), editAsset(), fail() (+14 more)

### Community 93 - "Community 93"
Cohesion: 0.15
Nodes (21): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+13 more)

### Community 94 - "Community 94"
Cohesion: 0.14
Nodes (20): actionsHead, arrowIcon(), byId(), decidedAt(), matches(), paginationEl, PILL_TAB, pills (+12 more)

### Community 95 - "Community 95"
Cohesion: 0.14
Nodes (7): CountUp(), motionMs(), motionOn(), partway(), useExit(), initScrollHints(), ToastProvider()

### Community 96 - "Community 96"
Cohesion: 0.11
Nodes (15): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+7 more)

### Community 97 - "Community 97"
Cohesion: 0.20
Nodes (18): protectCell(), attr(), colName(), colOf(), dec(), directory(), ENT, esc() (+10 more)

### Community 98 - "Community 98"
Cohesion: 0.14
Nodes (19): amountInput, categorySelect, chainList, clearError(), currentAmount(), dateInput, FIELD, form (+11 more)

### Community 99 - "Community 99"
Cohesion: 0.18
Nodes (18): BarRows(), Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS (+10 more)

### Community 100 - "Community 100"
Cohesion: 0.24
Nodes (17): acquireFileUrl(), releaseFileUrl(), useFileUrl(), ACCEPT, Attachment(), DocFile(), FilePicker(), ImageViewer() (+9 more)

### Community 101 - "Community 101"
Cohesion: 0.22
Nodes (18): employmentPeriod(), employmentState(), isEmployedOn(), joinsOn(), SEEDED, approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+10 more)

### Community 102 - "Community 102"
Cohesion: 0.22
Nodes (15): admin(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail(), lateOn() (+7 more)

### Community 103 - "Community 103"
Cohesion: 0.28
Nodes (13): fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem(), allUnlockRequests() (+5 more)

### Community 104 - "Community 104"
Cohesion: 0.30
Nodes (13): Content(), Details(), ImportHistory(), nameOf(), NONE, officeDay(), outcome(), SENSITIVE_FILES (+5 more)

### Community 105 - "Community 105"
Cohesion: 0.27
Nodes (11): results(), SEARCH_ICON, SearchBox(), SearchOpener(), has(), MAX_EACH, pageResults(), peopleResults() (+3 more)

### Community 106 - "Community 106"
Cohesion: 0.26
Nodes (12): CAP(), DAY_STATUS, DURATION, iso(), monthsIn(), overlaps(), pad(), people() (+4 more)

### Community 107 - "Community 107"
Cohesion: 0.29
Nodes (8): ChangePassword(), Password(), Designations, ROLE_ORDER, Settings(), T1_COLUMNS, T1_ROWS(), usePerm()

### Community 108 - "Community 108"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 109 - "Community 109"
Cohesion: 0.31
Nodes (10): subscribePrefs(), apply(), listeners, NAV_KEY, read(), storedChoice(), subscribe(), useNavWide() (+2 more)

### Community 110 - "Community 110"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 111 - "Community 111"
Cohesion: 0.24
Nodes (8): NotPorted(), Rebuilding(), pageElement(), router, APP_OTHER_PAGES, BASE_NAV, isPlaceholder(), PLACEHOLDER_PAGES

### Community 112 - "Community 112"
Cohesion: 0.27
Nodes (9): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), quote(), toCsv(), tooMany(), utf8() (+1 more)

### Community 113 - "Community 113"
Cohesion: 0.39
Nodes (7): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), store

### Community 114 - "Community 114"
Cohesion: 0.50
Nodes (7): addHistory(), copy(), empty(), ERRORS_KEPT, historyFor(), importedWithToken(), read()

### Community 115 - "Community 115"
Cohesion: 0.57
Nodes (6): addOpening(), copy(), empty(), openingKeys(), openingsFor(), read()

### Community 116 - "Community 116"
Cohesion: 0.47
Nodes (4): DEMO, DEMO_IT_PERSON, demoItPerson(), ensureDemoItPerson()

### Community 117 - "Community 117"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 120 - "Community 120"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 121 - "Community 121"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 122 - "Community 122"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1008 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 69` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 33`, `Community 34`, `Community 36`, `Community 37`, `Community 39`, `Community 40`, `Community 41`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 49`, `Community 50`, `Community 51`, `Community 53`, `Community 54`, `Community 57`, `Community 59`, `Community 61`, `Community 62`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 70`, `Community 71`, `Community 72`, `Community 74`, `Community 75`, `Community 76`, `Community 79`, `Community 80`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 90`, `Community 91`, `Community 92`, `Community 94`, `Community 98`, `Community 99`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 110`, `Community 114`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.0275006888950124 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 44` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 6`, `Community 7`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 22`, `Community 28`, `Community 29`, `Community 30`, `Community 32`, `Community 34`, `Community 37`, `Community 38`, `Community 45`, `Community 46`, `Community 48`, `Community 51`, `Community 52`, `Community 54`, `Community 57`, `Community 59`, `Community 63`, `Community 67`, `Community 70`, `Community 73`, `Community 74`, `Community 78`, `Community 82`, `Community 83`, `Community 85`, `Community 86`, `Community 88`, `Community 90`, `Community 91`, `Community 94`, `Community 96`, `Community 99`, `Community 105`, `Community 116`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.03362079740032496 - nodes in this community are weakly interconnected._
- **Why does `getAllUsers()` connect `Community 43` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 27`, `Community 28`, `Community 30`, `Community 31`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 44`, `Community 45`, `Community 48`, `Community 49`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 60`, `Community 62`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 73`, `Community 79`, `Community 81`, `Community 91`, `Community 105`, `Community 106`, `Community 107`, `Community 116`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.043013815695769834 - nodes in this community are weakly interconnected._