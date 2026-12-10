# Graph Report - officeos  (2026-12-10)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 5730 nodes · 27529 edges · 126 communities (123 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 424 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 423 edges
2. `useSession()` - 302 edges
3. `formatDay()` - 270 edges
4. `el()` - 258 edges
5. `useData()` - 231 edges
6. `pageUrl()` - 197 edges
7. `nameOf()` - 190 edges
8. `useToast()` - 189 edges
9. `bump()` - 183 edges
10. `getAllUsers()` - 169 edges

## Surprising Connections (you probably didn't know these)
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `people()` --calls--> `plural()`  [EXTRACTED]
  app/src/pages/SalaryStructure.jsx → assets/js/ui/leave-view.js
- `box()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/mileage.js → app/src/shell/navFolds.js
- `submitMileage()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/mileage.js → app/src/shell/navFolds.js
- `personName()` --calls--> `getUser()`  [EXTRACTED]
  app/src/ui/places.jsx → assets/js/data/store.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (126 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (181): PersonCell(), approvalItems(), ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta() (+173 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (143): NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace(), metres() (+135 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (138): ColumnChart(), chainEvents(), assetTitle(), correctionTitle(), decisionDate(), expenseTitle(), leaveTitle(), locationTitle() (+130 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (135): getCurrentUserId(), applyPermissions(), ATTENDANCE_RULES, payslipTotals(), runMonth(), runTotals(), salaryProposals(), renderPayroll() (+127 more)

### Community 4 - "Community 4"
Cohesion: 0.06
Nodes (123): described(), Field(), Input(), Select(), Switch(), TextArea(), Card(), bump() (+115 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (121): assetWhat(), leaveWhat(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceNodes() (+113 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (104): StatCard(), StatStrip(), BarRows(), monthSpan(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT (+96 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (92): Content(), FAQ, Help(), AUTH_PAGES, PORTED, ATT_REQUESTS, BUDGETS, BULK_ATTENDANCE (+84 more)

### Community 8 - "Community 8"
Cohesion: 0.07
Nodes (99): Badge(), EmptyState(), Icon(), Ring(), Stepper(), DateRange(), DownloadMenu(), FilterBar() (+91 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (104): ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, blankExtras(), expenseSpendChart(), CATEGORIES, CATEGORY_KEYS (+96 more)

### Community 10 - "Community 10"
Cohesion: 0.07
Nodes (78): Tabs(), Kv(), ICON, ARROW, getVersion(), listeners, subscribe(), useCan() (+70 more)

### Community 11 - "Community 11"
Cohesion: 0.06
Nodes (93): datesOf(), LIVE, localDay(), MyPlacesCard(), personName(), placeDetails(), placeRows(), PlacesReview() (+85 more)

### Community 12 - "Community 12"
Cohesion: 0.10
Nodes (93): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+85 more)

### Community 13 - "Community 13"
Cohesion: 0.06
Nodes (70): mayOpenTeamVisits(), isManagerNow(), navItemVisible(), mayOpenTeamTasks(), ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS (+62 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (77): BADGE_TEXT, correctionTitle(), expenseTitle(), FromNode(), IT_TAB, MyRequests(), names(), stepsOf() (+69 more)

### Community 15 - "Community 15"
Cohesion: 0.10
Nodes (77): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+69 more)

### Community 16 - "Community 16"
Cohesion: 0.06
Nodes (71): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+63 more)

### Community 17 - "Community 17"
Cohesion: 0.08
Nodes (75): load(), actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonths(), approvedRunMonths() (+67 more)

### Community 18 - "Community 18"
Cohesion: 0.04
Nodes (67): movementEvent(), depthInPages(), resolveRootLink(), rootPrefix(), reorderAlerts(), getRequest(), activity, ACTIVITY_SOURCES (+59 more)

### Community 19 - "Community 19"
Cohesion: 0.09
Nodes (65): anotherSessionProblem(), asOpened(), checkIn(), checkInRefusal(), checkOut(), checkOutRefusal(), closeOpen(), firstSessions() (+57 more)

### Community 20 - "Community 20"
Cohesion: 0.07
Nodes (55): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+47 more)

### Community 21 - "Community 21"
Cohesion: 0.07
Nodes (61): allAssetRequests(), assetsHeldByInactive(), assetsWithOpenReports(), assetTotals(), openReportOf(), ACTIONS, actionsCell(), actionSelect (+53 more)

### Community 22 - "Community 22"
Cohesion: 0.08
Nodes (54): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+46 more)

### Community 23 - "Community 23"
Cohesion: 0.10
Nodes (57): BellReminders(), Icon(), ICONS, issuedOn(), JobHistoryCard(), LetterDialog(), LetterPaper(), MyLettersCard() (+49 more)

### Community 24 - "Community 24"
Cohesion: 0.09
Nodes (56): blank(), DelegationCard(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range() (+48 more)

### Community 25 - "Community 25"
Cohesion: 0.10
Nodes (54): ADV_TONE, advanceItem(), CLAIM_KINDS, ClaimExtras(), csv(), datesOf(), Flag(), STATE_TONE (+46 more)

### Community 26 - "Community 26"
Cohesion: 0.10
Nodes (57): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+49 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (48): ConfirmContext, ConfirmDialog(), ConfirmProvider(), Segmented(), Person(), CloseIcon(), DISCARD, focusables() (+40 more)

### Community 28 - "Community 28"
Cohesion: 0.07
Nodes (44): COMPANY, companyInitial(), PRODUCT, signInAs(), BrandPanel(), clearError(), DEMO_USERS, escapeHtml() (+36 more)

### Community 29 - "Community 29"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (41): CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), MyProfile(), onDay(), orDash() (+33 more)

### Community 31 - "Community 31"
Cohesion: 0.10
Nodes (51): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), ctcFor() (+43 more)

### Community 32 - "Community 32"
Cohesion: 0.07
Nodes (40): MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), ASSETS_FORM, byName() (+32 more)

### Community 33 - "Community 33"
Cohesion: 0.10
Nodes (51): monthlyRuns(), recordsStart(), absencesIn(), actorWith(), approveProblem(), approveRun(), awayThrough(), byName() (+43 more)

### Community 34 - "Community 34"
Cohesion: 0.15
Nodes (53): dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy() (+45 more)

### Community 35 - "Community 35"
Cohesion: 0.09
Nodes (49): minutesSince(), correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightCheckOutJudge(), nightFixHours(), nightFixWindow(), setNightFixHours() (+41 more)

### Community 36 - "Community 36"
Cohesion: 0.09
Nodes (47): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+39 more)

### Community 37 - "Community 37"
Cohesion: 0.09
Nodes (45): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+37 more)

### Community 38 - "Community 38"
Cohesion: 0.10
Nodes (49): newest(), oldest(), read(), when(), approverWords(), DayFixDialog(), described(), fieldError() (+41 more)

### Community 39 - "Community 39"
Cohesion: 0.06
Nodes (45): EMPTY, Form(), ItNew(), permWords(), PERSONAL, TYPE_HELP, activePeople(), ALL_LOCATION_PERMISSIONS (+37 more)

### Community 40 - "Community 40"
Cohesion: 0.15
Nodes (49): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+41 more)

### Community 41 - "Community 41"
Cohesion: 0.08
Nodes (47): getExpense(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent() (+39 more)

### Community 42 - "Community 42"
Cohesion: 0.06
Nodes (47): actionsHead, decidedAt(), matches(), outCard, overlapAlert, paginationEl, PILL_TAB, pills (+39 more)

### Community 43 - "Community 43"
Cohesion: 0.10
Nodes (43): tabTitle(), signOutNow(), About(), Content(), Details(), plural(), Appearance(), AuthLayout() (+35 more)

### Community 44 - "Community 44"
Cohesion: 0.10
Nodes (44): itItem(), shiftItem(), waitingFor(), deviceLabel(), sharedWith(), ACCURACY_LIMIT_M, active(), allLocationChanges() (+36 more)

### Community 45 - "Community 45"
Cohesion: 0.09
Nodes (42): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+34 more)

### Community 46 - "Community 46"
Cohesion: 0.07
Nodes (42): CONDITION_BADGE, daysAway(), departmentName(), heldBy(), heldText(), LEAVE_SHORT, LIST, MONTHS (+34 more)

### Community 47 - "Community 47"
Cohesion: 0.14
Nodes (43): has(), MAX_EACH, pageResults(), peopleResults(), requestResults(), searchResults(), STATUS, hasPermission() (+35 more)

### Community 48 - "Community 48"
Cohesion: 0.08
Nodes (42): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX, DATE_MIN, EMAIL, GSTIN, isStockOnlyCategory() (+34 more)

### Community 49 - "Community 49"
Cohesion: 0.10
Nodes (43): KEY(), remove(), resetAnnouncements(), resetAttendanceBulk(), resetCompOff(), resetCompanyProfile(), resetAllDevices(), resetFiles() (+35 more)

### Community 50 - "Community 50"
Cohesion: 0.11
Nodes (41): fail(), actorWith(), allMovements(), ASSET_REFERENCE, assets, assignAsset(), at(), availableTagged() (+33 more)

### Community 51 - "Community 51"
Cohesion: 0.11
Nodes (42): companyName(), active(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+34 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (40): activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el(), ensureOption() (+32 more)

### Community 53 - "Community 53"
Cohesion: 0.09
Nodes (36): initialsOf(), Content(), Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+28 more)

### Community 54 - "Community 54"
Cohesion: 0.15
Nodes (40): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+32 more)

### Community 55 - "Community 55"
Cohesion: 0.13
Nodes (34): NO_DATA, detachedRows(), Row(), Table(), tdClass(), text(), asFields(), asForm() (+26 more)

### Community 56 - "Community 56"
Cohesion: 0.15
Nodes (35): useConfirm(), useDecision(), Content(), Content(), MyVisits(), NONE, STATUS_OPTIONS, Content() (+27 more)

### Community 57 - "Community 57"
Cohesion: 0.08
Nodes (35): ASSET_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW (+27 more)

### Community 58 - "Community 58"
Cohesion: 0.08
Nodes (38): DecisionButtons(), BELL_SELECTOR, bellListeners, BellPanel(), Card(), CardHost(), cardOpener(), cardState() (+30 more)

### Community 59 - "Community 59"
Cohesion: 0.17
Nodes (39): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+31 more)

### Community 60 - "Community 60"
Cohesion: 0.15
Nodes (38): AdvancesTab(), MoneyForm(), active(), add(), addTripAdvance(), ADVANCE_MAX, ADVANCE_STATUS, advancesFor() (+30 more)

### Community 61 - "Community 61"
Cohesion: 0.11
Nodes (33): save(), allEvents(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read(), copy() (+25 more)

### Community 62 - "Community 62"
Cohesion: 0.09
Nodes (38): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+30 more)

### Community 63 - "Community 63"
Cohesion: 0.10
Nodes (34): waitingCount(), ANNOUNCEMENTS, attentionItems(), dashCounts(), dashPlan(), dashTiles(), LISTS, num() (+26 more)

### Community 64 - "Community 64"
Cohesion: 0.10
Nodes (33): officeType(), applyRow(), bad(), byName(), COLUMNS, context(), EMPLOYEES_FORM, example() (+25 more)

### Community 65 - "Community 65"
Cohesion: 0.08
Nodes (35): ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, changeFor(), CONDITION_KEYS, CONDITIONS, LOCATION_KEYS, MOVEMENT_TYPES (+27 more)

### Community 66 - "Community 66"
Cohesion: 0.13
Nodes (32): parts(), runRows(), slipsFor(), withNewEngine(), approveRunWithSnapshot(), approveSnapshotProblem(), fail(), key() (+24 more)

### Community 67 - "Community 67"
Cohesion: 0.17
Nodes (34): Content(), inr(), LicenceDialog(), Licences(), SeatsDialog(), WINDOWS, vendorsFor(), context() (+26 more)

### Community 68 - "Community 68"
Cohesion: 0.15
Nodes (32): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+24 more)

### Community 69 - "Community 69"
Cohesion: 0.12
Nodes (34): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+26 more)

### Community 70 - "Community 70"
Cohesion: 0.10
Nodes (34): allItems(), assetsFor(), clearError(), clearReportError(), FIELD, fillReplaces(), form, ICON (+26 more)

### Community 71 - "Community 71"
Cohesion: 0.18
Nodes (32): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+24 more)

### Community 72 - "Community 72"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 73 - "Community 73"
Cohesion: 0.11
Nodes (24): NotBuilt(), ChangePassword(), Password(), Designations, ROLE_ORDER, GROUPS, Holder(), matrixGroups() (+16 more)

### Community 74 - "Community 74"
Cohesion: 0.13
Nodes (27): CompleteDialog(), byDue(), Content(), dueWords(), MyTodo(), Row(), sectionOf(), SECTIONS (+19 more)

### Community 75 - "Community 75"
Cohesion: 0.17
Nodes (31): qtyHundredths(), stockApplyRow(), stockContext(), active(), addMovement(), addStockItem(), copy(), fail() (+23 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (28): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+20 more)

### Community 77 - "Community 77"
Cohesion: 0.11
Nodes (30): inventoryValueChart(), CATEGORY_KEYS, LOCATIONS, STOCK_STATUS_KEYS, stockBarPercent(), allAssets(), blankStock(), inventoryTotals() (+22 more)

### Community 78 - "Community 78"
Cohesion: 0.11
Nodes (28): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+20 more)

### Community 79 - "Community 79"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 80 - "Community 80"
Cohesion: 0.12
Nodes (29): actions, cardTitled(), closeIcon(), daysAway(), deleteBtn, departmentName(), emptyCard(), formatAccount() (+21 more)

### Community 81 - "Community 81"
Cohesion: 0.14
Nodes (28): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+20 more)

### Community 82 - "Community 82"
Cohesion: 0.11
Nodes (27): openingAdjust(), account(), admin(), BAND_LABEL, closeLeaveYear(), copy(), EDITABLE, entry() (+19 more)

### Community 83 - "Community 83"
Cohesion: 0.17
Nodes (28): checkSalary(), salaryProblem(), REASON_MAX, REASON_MIN, shiftIdOn(), active(), answerSwap(), cancelShiftChange() (+20 more)

### Community 84 - "Community 84"
Cohesion: 0.15
Nodes (28): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+20 more)

### Community 85 - "Community 85"
Cohesion: 0.21
Nodes (27): active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor(), can(), copy(), day() (+19 more)

### Community 86 - "Community 86"
Cohesion: 0.11
Nodes (26): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, addDays(), at(), buildImport(), CONDITIONS (+18 more)

### Community 87 - "Community 87"
Cohesion: 0.15
Nodes (25): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage(), isActive(), isHeldFor() (+17 more)

### Community 88 - "Community 88"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 89 - "Community 89"
Cohesion: 0.14
Nodes (27): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+19 more)

### Community 90 - "Community 90"
Cohesion: 0.13
Nodes (27): addBtn, calendarCard, clearError(), dayCell(), defaultMonth(), field(), FIELDS, fillYears() (+19 more)

### Community 91 - "Community 91"
Cohesion: 0.26
Nodes (25): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxOn(), tdsFor(), trace() (+17 more)

### Community 92 - "Community 92"
Cohesion: 0.11
Nodes (11): NotPorted(), Rebuilding(), pageElement(), router, CountUp(), motionMs(), motionOn(), partway() (+3 more)

### Community 93 - "Community 93"
Cohesion: 0.17
Nodes (24): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+16 more)

### Community 94 - "Community 94"
Cohesion: 0.10
Nodes (24): MOVEMENT_TYPE_KEYS, clearError(), deptField, deptSelect, EMPTY, FIELD, fillDepartments(), fillItems() (+16 more)

### Community 95 - "Community 95"
Cohesion: 0.16
Nodes (24): alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel(), Months() (+16 more)

### Community 96 - "Community 96"
Cohesion: 0.18
Nodes (25): applyCorrection(), applyDayFix(), checkAgainstRecord(), checkInPlan(), checkInWindow(), checkOutPlan(), checkSessions(), clockLabel() (+17 more)

### Community 97 - "Community 97"
Cohesion: 0.16
Nodes (23): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), statusLabel(), TABS, UsersList() (+15 more)

### Community 98 - "Community 98"
Cohesion: 0.19
Nodes (19): releaseFileUrl(), useFileUrl(), Avatar(), initialsOf(), SelfAvatar(), ACCEPT, Attachment(), DocFile() (+11 more)

### Community 99 - "Community 99"
Cohesion: 0.21
Nodes (21): badgeOf(), slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label() (+13 more)

### Community 100 - "Community 100"
Cohesion: 0.10
Nodes (16): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+8 more)

### Community 101 - "Community 101"
Cohesion: 0.22
Nodes (19): Reason(), ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+11 more)

### Community 102 - "Community 102"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 103 - "Community 103"
Cohesion: 0.22
Nodes (17): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+9 more)

### Community 104 - "Community 104"
Cohesion: 0.18
Nodes (16): policyLossOfPay(), policyLossOfPayFrom(), statutoryFrom(), annualTax(), computePay(), FILING_SAMPLE, lastDay(), leap() (+8 more)

### Community 105 - "Community 105"
Cohesion: 0.21
Nodes (17): admin(), compOffRule(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail() (+9 more)

### Community 106 - "Community 106"
Cohesion: 0.21
Nodes (12): APP_ALSO, RequireRoute(), routeAccess(), ALL_PAGES, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage() (+4 more)

### Community 107 - "Community 107"
Cohesion: 0.25
Nodes (15): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+7 more)

### Community 108 - "Community 108"
Cohesion: 0.27
Nodes (14): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+6 more)

### Community 109 - "Community 109"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 110 - "Community 110"
Cohesion: 0.24
Nodes (12): COLUMNS, context(), LEAVE_BALANCES_FORM, TYPE_LABEL, addOpening(), copy(), empty(), OPENING_TYPES (+4 more)

### Community 111 - "Community 111"
Cohesion: 0.27
Nodes (12): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), RANGES, RATE_RANGE (+4 more)

### Community 112 - "Community 112"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 113 - "Community 113"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 114 - "Community 114"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 115 - "Community 115"
Cohesion: 0.46
Nodes (7): Announcements(), audienceText(), Content(), dateOf(), nameOf(), Post(), audienceCount()

### Community 116 - "Community 116"
Cohesion: 0.39
Nodes (7): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), store

### Community 117 - "Community 117"
Cohesion: 0.29
Nodes (6): clearError(), form, showError(), clearError(), form, showError()

### Community 118 - "Community 118"
Cohesion: 0.47
Nodes (4): acquireFileUrl(), guardViewer(), live, revokeAllFileUrls()

### Community 119 - "Community 119"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 120 - "Community 120"
Cohesion: 0.53
Nodes (5): allMail(), empty(), links, queueMail(), read()

### Community 123 - "Community 123"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

### Community 124 - "Community 124"
Cohesion: 0.67
Nodes (3): decider(), approve(), submit()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1119 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 23` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 30`, `Community 31`, `Community 33`, `Community 34`, `Community 35`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 49`, `Community 50`, `Community 51`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 75`, `Community 76`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 89`, `Community 90`, `Community 93`, `Community 95`, `Community 96`, `Community 99`, `Community 101`, `Community 105`, `Community 107`, `Community 108`, `Community 111`, `Community 114`, `Community 115`?**
  _High betweenness centrality (0.151) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.028959424083769635 - nodes in this community are weakly interconnected._
- **Why does `getAllUsers()` connect `Community 45` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 8`, `Community 9`, `Community 10`, `Community 12`, `Community 13`, `Community 14`, `Community 17`, `Community 18`, `Community 21`, `Community 23`, `Community 24`, `Community 26`, `Community 27`, `Community 32`, `Community 33`, `Community 34`, `Community 39`, `Community 40`, `Community 43`, `Community 44`, `Community 46`, `Community 47`, `Community 49`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 59`, `Community 64`, `Community 68`, `Community 69`, `Community 71`, `Community 73`, `Community 74`, `Community 79`, `Community 80`, `Community 82`, `Community 83`, `Community 85`, `Community 87`, `Community 88`, `Community 89`, `Community 93`, `Community 95`, `Community 97`, `Community 101`, `Community 110`, `Community 115`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.030787753697970415 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 2` to `Community 0`, `Community 1`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 14`, `Community 18`, `Community 20`, `Community 21`, `Community 24`, `Community 25`, `Community 27`, `Community 30`, `Community 31`, `Community 37`, `Community 38`, `Community 40`, `Community 42`, `Community 43`, `Community 45`, `Community 46`, `Community 47`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 60`, `Community 62`, `Community 63`, `Community 65`, `Community 67`, `Community 70`, `Community 74`, `Community 80`, `Community 81`, `Community 90`, `Community 93`, `Community 95`, `Community 99`, `Community 100`, `Community 101`, `Community 107`, `Community 115`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.035710911667453944 - nodes in this community are weakly interconnected._