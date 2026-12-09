# Graph Report - officeos  (2026-12-09)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 5680 nodes · 27350 edges · 128 communities (124 shown, 4 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 419 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 420 edges
2. `useSession()` - 300 edges
3. `formatDay()` - 270 edges
4. `el()` - 258 edges
5. `useData()` - 227 edges
6. `pageUrl()` - 197 edges
7. `nameOf()` - 190 edges
8. `useToast()` - 187 edges
9. `bump()` - 181 edges
10. `getAllUsers()` - 169 edges

## Surprising Connections (you probably didn't know these)
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/Expenses.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js
- `CompanyProfile()` --indirect_call--> `updateCompanyProfile()`  [INFERRED]
  app/src/pages/CompanyProfile.jsx → assets/js/data/company-store.js
- `DeptForm()` --indirect_call--> `addDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (128 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (232): approvalItems(), buildRow(), claimItems(), leaveRow(), ASIDE, byId(), decidedAt(), recordedTime() (+224 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (141): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+133 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (134): tabTitle(), signOutNow(), NotPorted(), About(), Content(), Details(), plural(), Appearance() (+126 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (139): PersonCell(), leaveWhat(), leaveTitle(), decidedAt(), LeaveApprovals(), stageBadge(), STATS, TABS (+131 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (123): BarRows(), ColumnChart(), NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText() (+115 more)

### Community 5 - "Community 5"
Cohesion: 0.07
Nodes (112): EmptyState(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS (+104 more)

### Community 6 - "Community 6"
Cohesion: 0.07
Nodes (123): itDeskNumbers(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf() (+115 more)

### Community 7 - "Community 7"
Cohesion: 0.04
Nodes (121): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), defaultMonth(), DOW (+113 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (118): assetWhat(), assetTitle(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceNodes() (+110 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (102): StatCard(), StatStrip(), monthSpan(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, emptyRow() (+94 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (103): people(), allRegularizations(), salaryProposals(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys() (+95 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (98): chainEvents(), decisionDate(), Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses() (+90 more)

### Community 12 - "Community 12"
Cohesion: 0.06
Nodes (91): datesOf(), LIVE, MyPlacesCard(), personName(), placeDetails(), placeRows(), PlaceSettingsCard(), REVIEW_FLOW (+83 more)

### Community 13 - "Community 13"
Cohesion: 0.06
Nodes (80): badgeOf(), DecisionButtons(), Kv(), Card(), useData(), Content(), ACTION, askWhom() (+72 more)

### Community 14 - "Community 14"
Cohesion: 0.04
Nodes (79): ASSET_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW (+71 more)

### Community 15 - "Community 15"
Cohesion: 0.07
Nodes (81): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+73 more)

### Community 16 - "Community 16"
Cohesion: 0.09
Nodes (83): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+75 more)

### Community 17 - "Community 17"
Cohesion: 0.07
Nodes (72): Reason(), slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label() (+64 more)

### Community 18 - "Community 18"
Cohesion: 0.06
Nodes (70): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), Avatar(), initialsOf() (+62 more)

### Community 19 - "Community 19"
Cohesion: 0.07
Nodes (73): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+65 more)

### Community 20 - "Community 20"
Cohesion: 0.07
Nodes (66): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+58 more)

### Community 21 - "Community 21"
Cohesion: 0.06
Nodes (65): correctionTitle(), claimText(), applyPermissions(), amountInput, categorySelect, chainList, clearError(), currentAmount() (+57 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (58): IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, ROSTER, ANNOUNCEMENTS_ITEM, APP_NAV (+50 more)

### Community 23 - "Community 23"
Cohesion: 0.09
Nodes (68): skippedEntry(), closeAssetRequest(), applyCorrection(), applyDayFix(), attendance, byName(), chain, checkAgainstRecord() (+60 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (57): initialsOf(), getVersion(), listeners, subscribe(), useVersion(), clearNovaChat(), Announcements(), audienceText() (+49 more)

### Community 25 - "Community 25"
Cohesion: 0.08
Nodes (62): recordsStart(), correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightCheckOutJudge(), nightFixHours(), nightFixWindow(), setNightFixHours() (+54 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (58): registerBox, sample(), SAMPLE_AT(), qtyHundredths(), employmentState(), isEmployedOn(), stockApplyRow(), stockContext() (+50 more)

### Community 27 - "Community 27"
Cohesion: 0.09
Nodes (56): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+48 more)

### Community 28 - "Community 28"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 29 - "Community 29"
Cohesion: 0.09
Nodes (40): Badge(), Icon(), NotBuilt(), Ring(), Stepper(), Tabs(), Person(), ApprovalsInbox() (+32 more)

### Community 30 - "Community 30"
Cohesion: 0.15
Nodes (54): dueTasks(), directReportsOf(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask() (+46 more)

### Community 31 - "Community 31"
Cohesion: 0.09
Nodes (53): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+45 more)

### Community 32 - "Community 32"
Cohesion: 0.10
Nodes (50): anotherSessionProblem(), asOpened(), checkIn(), checkInRefusal(), checkOutRefusal(), MODES, recordOf(), stampFields() (+42 more)

### Community 33 - "Community 33"
Cohesion: 0.09
Nodes (40): ok, ALSO_FOR_MANAGERS, ROUTES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel(), getSession(), isSignedIn() (+32 more)

### Community 34 - "Community 34"
Cohesion: 0.09
Nodes (45): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+37 more)

### Community 35 - "Community 35"
Cohesion: 0.10
Nodes (48): byName(), salaryRows(), absencesIn(), actorWith(), awayThrough(), checkSalary(), correctableUntil(), decideSalaryProposal() (+40 more)

### Community 36 - "Community 36"
Cohesion: 0.07
Nodes (50): allAssetRequests(), allAssets(), assetsHeldByInactive(), assetTotals(), ACTIONS, actionsCell(), actionSelect, assetSelect (+42 more)

### Community 37 - "Community 37"
Cohesion: 0.11
Nodes (42): NO_DATA, ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), useDecision(), focusables(), useDialogFocus() (+34 more)

### Community 38 - "Community 38"
Cohesion: 0.10
Nodes (47): newest(), oldest(), read(), when(), approverWords(), DayFixDialog(), described(), fieldError() (+39 more)

### Community 39 - "Community 39"
Cohesion: 0.14
Nodes (45): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+37 more)

### Community 40 - "Community 40"
Cohesion: 0.11
Nodes (42): getAdvance(), allLinks(), approvedOf(), box(), claimedOf(), claimsLinkedTo(), copy(), DONE_CLAIM (+34 more)

### Community 41 - "Community 41"
Cohesion: 0.14
Nodes (42): viewOf(), bankFromIfsc(), IFSC_BANKS, hasPermission(), active(), allProfileChanges(), BANK_KEYS, bankTogether() (+34 more)

### Community 42 - "Community 42"
Cohesion: 0.10
Nodes (42): actorWith(), allMovements(), ASSET_REFERENCE, assets, assetsWithOpenReports(), assignAsset(), at(), availableTagged() (+34 more)

### Community 43 - "Community 43"
Cohesion: 0.12
Nodes (42): save(), companyName(), active(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy() (+34 more)

### Community 44 - "Community 44"
Cohesion: 0.07
Nodes (39): ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, CATEGORIES, changeFor(), CONDITION_KEYS, CONDITIONS, LOCATION_KEYS (+31 more)

### Community 45 - "Community 45"
Cohesion: 0.15
Nodes (40): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+32 more)

### Community 46 - "Community 46"
Cohesion: 0.12
Nodes (37): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+29 more)

### Community 47 - "Community 47"
Cohesion: 0.18
Nodes (39): FundCard(), custodian(), active(), allFunds(), allVouchers(), askIfLow(), askTopup(), balanceOf() (+31 more)

### Community 48 - "Community 48"
Cohesion: 0.13
Nodes (38): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+30 more)

### Community 49 - "Community 49"
Cohesion: 0.09
Nodes (30): showEmployerBox(), initialsFrom(), orDash(), profileOf(), approved(), listed(), missingMonthText(), monthLabel() (+22 more)

### Community 50 - "Community 50"
Cohesion: 0.08
Nodes (36): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX, DATE_MIN, EMAIL, GSTIN, PHONE (+28 more)

### Community 51 - "Community 51"
Cohesion: 0.09
Nodes (34): ANNOUNCEMENTS, attentionItems(), dashCounts(), dashPlan(), dashTiles(), LISTS, num(), plural() (+26 more)

### Community 52 - "Community 52"
Cohesion: 0.06
Nodes (37): movementEvent(), activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, chart, deptSelect (+29 more)

### Community 53 - "Community 53"
Cohesion: 0.14
Nodes (33): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+25 more)

### Community 54 - "Community 54"
Cohesion: 0.13
Nodes (35): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, box(), byDate() (+27 more)

### Community 55 - "Community 55"
Cohesion: 0.09
Nodes (32): resetInventoryData(), DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, avatarClass(), buildRow() (+24 more)

### Community 56 - "Community 56"
Cohesion: 0.16
Nodes (35): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+27 more)

### Community 57 - "Community 57"
Cohesion: 0.17
Nodes (34): active(), add(), addTripAdvance(), ADVANCE_MAX, ADVANCE_STATUS, advancesFor(), advancesWaitingFor(), advanceWords() (+26 more)

### Community 58 - "Community 58"
Cohesion: 0.11
Nodes (33): actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog(), deleteBtn, departmentName(), emptyCard() (+25 more)

### Community 59 - "Community 59"
Cohesion: 0.11
Nodes (32): cityList(), cityTier(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS (+24 more)

### Community 60 - "Community 60"
Cohesion: 0.14
Nodes (32): ACCURACY_LIMIT_M, active(), answer(), applyChange(), blank(), cancelLocationChange(), changes, checkOutAt() (+24 more)

### Community 61 - "Community 61"
Cohesion: 0.13
Nodes (29): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+21 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (27): approvalChainFor(), approvalChainText(), buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field() (+19 more)

### Community 63 - "Community 63"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 64 - "Community 64"
Cohesion: 0.12
Nodes (30): decider(), approve(), submit(), changesAtOnce(), editBlocked(), cardState(), waitingNow(), getCurrentUserId() (+22 more)

### Community 65 - "Community 65"
Cohesion: 0.13
Nodes (26): initialsFrom(), inRail(), RAIL, useMedia(), cache, listeners, memory, read() (+18 more)

### Community 66 - "Community 66"
Cohesion: 0.11
Nodes (31): allItems(), assetsFor(), clearError(), clearReportError(), FIELD, fillReplaces(), form, ICON (+23 more)

### Community 67 - "Community 67"
Cohesion: 0.18
Nodes (30): BellPanel(), bellWhat(), waitingList(), active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor() (+22 more)

### Community 68 - "Community 68"
Cohesion: 0.10
Nodes (21): MAX_QTY, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), ASSETS_FORM, byName(), categoryOf() (+13 more)

### Community 69 - "Community 69"
Cohesion: 0.11
Nodes (30): inventoryValueChart(), CATEGORY_KEYS, LOCATIONS, STOCK_STATUS_KEYS, stockBarPercent(), blankStock(), inventoryTotals(), byCategory() (+22 more)

### Community 70 - "Community 70"
Cohesion: 0.12
Nodes (28): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+20 more)

### Community 71 - "Community 71"
Cohesion: 0.11
Nodes (28): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportFile() (+20 more)

### Community 72 - "Community 72"
Cohesion: 0.10
Nodes (28): clearError(), deptField, deptSelect, EMPTY, FIELD, fillDepartments(), fillItems(), form (+20 more)

### Community 73 - "Community 73"
Cohesion: 0.13
Nodes (23): byDue(), dueWords(), Row(), sectionOf(), SECTIONS, Sections(), STATUS_WORD, Content() (+15 more)

### Community 74 - "Community 74"
Cohesion: 0.15
Nodes (22): ISSUES, applyRow(), checkRow(), COLUMNS, context(), FIELD_COLUMN, lowerFirst(), shiftDayOf() (+14 more)

### Community 75 - "Community 75"
Cohesion: 0.13
Nodes (26): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+18 more)

### Community 76 - "Community 76"
Cohesion: 0.18
Nodes (28): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+20 more)

### Community 77 - "Community 77"
Cohesion: 0.24
Nodes (27): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxOn(), tdsFor(), trace() (+19 more)

### Community 78 - "Community 78"
Cohesion: 0.15
Nodes (28): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), GENERAL_ID, hours() (+20 more)

### Community 79 - "Community 79"
Cohesion: 0.19
Nodes (25): parts(), runRows(), slipsFor(), withNewEngine(), ctcFor(), payFor(), approveRunWithSnapshot(), approveSnapshotProblem() (+17 more)

### Community 80 - "Community 80"
Cohesion: 0.13
Nodes (26): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+18 more)

### Community 81 - "Community 81"
Cohesion: 0.13
Nodes (23): load(), allEvents(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read(), createdOnOf() (+15 more)

### Community 82 - "Community 82"
Cohesion: 0.15
Nodes (25): CHAIN, decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive(), isHeldFor() (+17 more)

### Community 83 - "Community 83"
Cohesion: 0.09
Nodes (22): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP (+14 more)

### Community 84 - "Community 84"
Cohesion: 0.21
Nodes (26): decidesRoute(), shiftIdOn(), active(), answerSwap(), cancelShiftChange(), check(), copy(), dayWords() (+18 more)

### Community 85 - "Community 85"
Cohesion: 0.15
Nodes (26): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+18 more)

### Community 86 - "Community 86"
Cohesion: 0.13
Nodes (25): headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el() (+17 more)

### Community 87 - "Community 87"
Cohesion: 0.15
Nodes (25): alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel(), Months() (+17 more)

### Community 88 - "Community 88"
Cohesion: 0.15
Nodes (25): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+17 more)

### Community 89 - "Community 89"
Cohesion: 0.11
Nodes (23): openingAdjust(), account(), admin(), BAND_LABEL, EDITABLE, entry(), fail(), FLAT_POLICY (+15 more)

### Community 90 - "Community 90"
Cohesion: 0.17
Nodes (23): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), orDash() (+15 more)

### Community 91 - "Community 91"
Cohesion: 0.21
Nodes (22): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+14 more)

### Community 92 - "Community 92"
Cohesion: 0.20
Nodes (18): itItem(), shiftItem(), waitingCount(), waitingFor(), pendingLocationChanges(), fail(), lockedOnly(), mayUnlock() (+10 more)

### Community 93 - "Community 93"
Cohesion: 0.10
Nodes (16): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+8 more)

### Community 94 - "Community 94"
Cohesion: 0.18
Nodes (14): APP_ALSO, routeAccess(), ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage(), pageOfPath(), HostContext (+6 more)

### Community 95 - "Community 95"
Cohesion: 0.22
Nodes (19): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), getOffice(), headOffice(), manager() (+11 more)

### Community 96 - "Community 96"
Cohesion: 0.18
Nodes (16): COMPANY, companyInitial(), PRODUCT, signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN (+8 more)

### Community 97 - "Community 97"
Cohesion: 0.23
Nodes (16): setPref(), usePrefs(), results(), SEARCH_ICON, SearchBox(), SearchOpener(), SIGN_OUT_ICON, applyAccent() (+8 more)

### Community 98 - "Community 98"
Cohesion: 0.22
Nodes (17): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+9 more)

### Community 99 - "Community 99"
Cohesion: 0.18
Nodes (16): policyLossOfPay(), policyLossOfPayFrom(), statutoryFrom(), annualTax(), computePay(), FILING_SAMPLE, lastDay(), leap() (+8 more)

### Community 100 - "Community 100"
Cohesion: 0.21
Nodes (17): admin(), compOffRule(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail() (+9 more)

### Community 101 - "Community 101"
Cohesion: 0.21
Nodes (15): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+7 more)

### Community 102 - "Community 102"
Cohesion: 0.23
Nodes (13): NAV, OTHER_PAGES, buildOption(), closeIcon(), iconButton(), matchingPages(), matchingPeople(), renderSearch() (+5 more)

### Community 103 - "Community 103"
Cohesion: 0.26
Nodes (15): allOvertimeDecisions(), copy(), decideOvertime(), decideOvertimeItem(), fail(), mayDecideOvertime(), monthOvertime(), overtimeDays() (+7 more)

### Community 104 - "Community 104"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 105 - "Community 105"
Cohesion: 0.18
Nodes (12): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, ROLE_KEYS (+4 more)

### Community 106 - "Community 106"
Cohesion: 0.30
Nodes (13): firstSessions(), openMore(), after(), blankSession(), daySummary(), gapMinutes(), mins(), newSession() (+5 more)

### Community 107 - "Community 107"
Cohesion: 0.31
Nodes (13): closeIcon(), createDecisionFlow(), buildModal(), clearError(), openReject(), showError(), submitReject(), closeModal() (+5 more)

### Community 109 - "Community 109"
Cohesion: 0.31
Nodes (11): EMPLOYMENT_SAMPLE, createdDay(), employmentPeriod(), isAppCreated(), joinedOn(), joinsOn(), SEEDED, awayOn() (+3 more)

### Community 110 - "Community 110"
Cohesion: 0.29
Nodes (11): ABOUT, Content(), ExportData(), firstOfMonth(), MAX, Content(), mayOpenExportData(), dayWords() (+3 more)

### Community 111 - "Community 111"
Cohesion: 0.39
Nodes (11): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+3 more)

### Community 112 - "Community 112"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 113 - "Community 113"
Cohesion: 0.31
Nodes (10): subscribePrefs(), apply(), listeners, NAV_KEY, read(), storedChoice(), subscribe(), useNavWide() (+2 more)

### Community 114 - "Community 114"
Cohesion: 0.31
Nodes (10): cell(), Content(), d(), FIELD_LABEL, FIELDS, TYPES, copy(), leavePolicy() (+2 more)

### Community 115 - "Community 115"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 116 - "Community 116"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 117 - "Community 117"
Cohesion: 0.46
Nodes (7): has(), MAX_EACH, pageResults(), peopleResults(), requestResults(), searchResults(), STATUS

### Community 118 - "Community 118"
Cohesion: 0.39
Nodes (7): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), store

### Community 119 - "Community 119"
Cohesion: 0.52
Nodes (6): copy(), empty(), ERRORS_KEPT, historyFor(), importedWithToken(), read()

### Community 120 - "Community 120"
Cohesion: 0.73
Nodes (5): CountUp(), motionMs(), motionOn(), partway(), useExit()

### Community 121 - "Community 121"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 124 - "Community 124"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 125 - "Community 125"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 126 - "Community 126"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1109 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 23` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 29`, `Community 30`, `Community 32`, `Community 33`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 62`, `Community 63`, `Community 64`, `Community 66`, `Community 67`, `Community 70`, `Community 71`, `Community 76`, `Community 78`, `Community 82`, `Community 84`, `Community 85`, `Community 87`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 95`, `Community 98`, `Community 100`, `Community 101`, `Community 103`, `Community 109`, `Community 110`, `Community 116`, `Community 119`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.022922831003639083 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 21` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 17`, `Community 20`, `Community 24`, `Community 27`, `Community 29`, `Community 34`, `Community 36`, `Community 37`, `Community 38`, `Community 44`, `Community 45`, `Community 47`, `Community 49`, `Community 51`, `Community 52`, `Community 58`, `Community 66`, `Community 73`, `Community 87`, `Community 90`, `Community 91`, `Community 93`, `Community 114`, `Community 117`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.053616060630492623 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 1` to `Community 0`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 17`, `Community 18`, `Community 24`, `Community 27`, `Community 29`, `Community 31`, `Community 33`, `Community 37`, `Community 38`, `Community 49`, `Community 51`, `Community 61`, `Community 64`, `Community 65`, `Community 73`, `Community 94`, `Community 96`, `Community 97`, `Community 110`, `Community 114`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.04327943818389678 - nodes in this community are weakly interconnected._