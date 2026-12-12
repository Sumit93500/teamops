# Graph Report - officeos  (2026-12-12)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 6214 nodes · 30279 edges · 129 communities (125 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 454 edges (avg confidence: 0.85)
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
1. `getUser()` - 454 edges
2. `useSession()` - 341 edges
3. `formatDay()` - 303 edges
4. `useData()` - 267 edges
5. `el()` - 261 edges
6. `useToast()` - 221 edges
7. `pageUrl()` - 215 edges
8. `nameOf()` - 209 edges
9. `bump()` - 208 edges
10. `logEvent()` - 205 edges

## Surprising Connections (you probably didn't know these)
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `submit()` --indirect_call--> `note()`  [INFERRED]
  app/src/components/Decision.jsx → assets/js/data/visits.js
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js
- `shiftName()` --calls--> `getShift()`  [EXTRACTED]
  app/src/ui/ApprovalCard.jsx → assets/js/data/shifts-store.js
- `box()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/budgets.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (129 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (178): StatCard(), StatStrip(), BarRows(), ColumnChart(), NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL (+170 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (158): movementEvent(), allAssetRequests(), CHAIN, decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage(), isActive() (+150 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (152): getCurrentUserId(), applyPermissions(), allItems(), assetsFor(), clearError(), showError(), submitAssign(), submitUpdate() (+144 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (151): itDeskNumbers(), dashCounts(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS (+143 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (145): leaveWhat(), requestName(), activityText(), leaveRow(), decidedAt(), LeaveApprovals(), stageBadge(), STATS (+137 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (122): Content(), FAQ, Help(), ANNOUNCEMENTS, APPEARANCE, ATT_REQUESTS, BUDGETS, BULK_ATTENDANCE (+114 more)

### Community 6 - "Community 6"
Cohesion: 0.06
Nodes (128): Reason(), described(), Field(), Input(), Select(), TextArea(), Modal(), bump() (+120 more)

### Community 7 - "Community 7"
Cohesion: 0.04
Nodes (125): allRegularizations(), inventoryValueChart(), allExpenses(), expenseTotals(), payableFor(), stockBarPercent(), inventoryTotals(), reorderAlerts() (+117 more)

### Community 8 - "Community 8"
Cohesion: 0.04
Nodes (117): assetWhat(), chainEvents(), assetTitle(), correctionTitle(), decisionDate(), leaveTitle(), claimText(), itRows() (+109 more)

### Community 9 - "Community 9"
Cohesion: 0.07
Nodes (92): Badge(), Icon(), Ring(), Stepper(), ICON, KpiCard(), detachedRows(), Row() (+84 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (100): ASSET_FLOW, CORRECTION_FLOW, decider(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW (+92 more)

### Community 11 - "Community 11"
Cohesion: 0.05
Nodes (99): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), Calendar(), CAPPED (+91 more)

### Community 12 - "Community 12"
Cohesion: 0.06
Nodes (97): audienceText(), dateOf(), nameOf(), Post(), Words(), AnnouncementsCard(), active(), allAnnouncements() (+89 more)

### Community 13 - "Community 13"
Cohesion: 0.06
Nodes (92): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+84 more)

### Community 14 - "Community 14"
Cohesion: 0.04
Nodes (93): allVendors(), pendingFor(), activity, approvalItem(), approvalsList, approvalsMeta, chart, leaveNote (+85 more)

### Community 15 - "Community 15"
Cohesion: 0.04
Nodes (90): PersonCell(), monthSpan(), approvalItems(), Actions(), BADGE, claimsText(), EMPTY, entryOf() (+82 more)

### Community 16 - "Community 16"
Cohesion: 0.06
Nodes (90): datesOf(), extraOfficesStart(), LIVE, MyPlacesCard(), personName(), placeDetails(), placeRows(), PlaceSettingsCard() (+82 more)

### Community 17 - "Community 17"
Cohesion: 0.06
Nodes (72): APP_ALSO, ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES, getCurrentRole(), getCurrentUser() (+64 more)

### Community 18 - "Community 18"
Cohesion: 0.06
Nodes (71): NotBuilt(), ARROW, linePath(), tabTitle(), signOutNow(), NotPorted(), About(), Content() (+63 more)

### Community 19 - "Community 19"
Cohesion: 0.08
Nodes (73): EmptyState(), Card(), PageHeader(), Content(), ItDashboard(), latest(), percentOf(), RequestTable() (+65 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (76): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+68 more)

### Community 21 - "Community 21"
Cohesion: 0.04
Nodes (80): shiftBadge(), visitBadge(), kvRow(), renderBadMonth(), GROUPS, moduleRow(), renderDetails(), renderHolders() (+72 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (70): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), Avatar(), ACCEPT (+62 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (73): anotherSessionProblem(), applyCorrection(), asOpened(), attendance, byName(), chain, checkAgainstRecord(), checkIn() (+65 more)

### Community 24 - "Community 24"
Cohesion: 0.07
Nodes (68): people(), DEDUCTIONS, ICONS, people(), returnToFile(), SLABS, TaxDeductions(), annualTax() (+60 more)

### Community 25 - "Community 25"
Cohesion: 0.10
Nodes (72): active(), addAsset(), addDaysIso(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned(), assignmentHistory() (+64 more)

### Community 26 - "Community 26"
Cohesion: 0.06
Nodes (49): MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), byName(), categoryOf(), pastDate() (+41 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (62): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+54 more)

### Community 28 - "Community 28"
Cohesion: 0.07
Nodes (52): COMPANY, companyInitial(), PRODUCT, refreshPrefs(), setPref(), usePrefs(), waitingCount(), ABOUT (+44 more)

### Community 29 - "Community 29"
Cohesion: 0.11
Nodes (61): LAST, ResignationCard(), TONE, save(), assetsHeldBy(), logEvent(), applyDueExits(), clean() (+53 more)

### Community 30 - "Community 30"
Cohesion: 0.08
Nodes (57): ExtraOffices(), shiftOn(), officeIdOf(), approvedBy(), flag(), FLAG_LABELS, FLAG_TONES, overtimeFor() (+49 more)

### Community 31 - "Community 31"
Cohesion: 0.09
Nodes (57): blank(), DelegationCard(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range() (+49 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (53): itItem(), ox1Waiting(), shiftItem(), waitingFor(), planTaskItem(), activeUser(), box(), changeTask() (+45 more)

### Community 33 - "Community 33"
Cohesion: 0.06
Nodes (48): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), TEAM_ATTENDANCE, TONE_DOM, Attention() (+40 more)

### Community 34 - "Community 34"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 35 - "Community 35"
Cohesion: 0.14
Nodes (55): BellPanel(), dueTasks(), directReportsOf(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can() (+47 more)

### Community 36 - "Community 36"
Cohesion: 0.09
Nodes (52): byName(), salaryRows(), awayCheck(), closeAssetRequest(), monthFor(), teamWeekFor(), fail(), allRequests() (+44 more)

### Community 37 - "Community 37"
Cohesion: 0.10
Nodes (44): useConfirm(), DecisionButtons(), useDecision(), AttendanceRequests(), Content(), Content(), MyVisits(), NONE (+36 more)

### Community 38 - "Community 38"
Cohesion: 0.09
Nodes (48): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+40 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (49): preview(), BAND_NAME, BandBadge(), bandChange(), days(), describePolicy(), Explain(), monthYear() (+41 more)

### Community 40 - "Community 40"
Cohesion: 0.10
Nodes (49): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), tooMany(), utf8(), active(), allKeys() (+41 more)

### Community 41 - "Community 41"
Cohesion: 0.10
Nodes (48): datesOf(), tripDetails(), tripRows(), getAdvance(), allLinks(), approvedOf(), box(), claimedOf() (+40 more)

### Community 42 - "Community 42"
Cohesion: 0.10
Nodes (48): newest(), oldest(), read(), when(), DayFixDialog(), described(), fieldError(), FIX_IDS (+40 more)

### Community 43 - "Community 43"
Cohesion: 0.10
Nodes (44): copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), mine(), randomHex(), resetDevices() (+36 more)

### Community 44 - "Community 44"
Cohesion: 0.10
Nodes (39): Tabs(), ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus() (+31 more)

### Community 45 - "Community 45"
Cohesion: 0.11
Nodes (32): Switch(), getVersion(), listeners, subscribe(), useAction(), useVersion(), clearNovaChat(), CompanyProfile() (+24 more)

### Community 46 - "Community 46"
Cohesion: 0.10
Nodes (43): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+35 more)

### Community 47 - "Community 47"
Cohesion: 0.08
Nodes (44): load(), createdOnOf(), officeDayOf(), read(), recordCreated(), adminOnly(), approvedMonths(), approvedRunMonths() (+36 more)

### Community 48 - "Community 48"
Cohesion: 0.13
Nodes (42): checkInRefusal(), checkOutRefusal(), storedRecord(), checkInChoices(), checkInFrom(), checkOutNow(), choiceRefusal(), extraFor() (+34 more)

### Community 49 - "Community 49"
Cohesion: 0.10
Nodes (42): BulkAttendance(), Content(), IDS, MARK_WORDS, OUTCOME, plural(), RANK, active() (+34 more)

### Community 50 - "Community 50"
Cohesion: 0.12
Nodes (43): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays(), box() (+35 more)

### Community 51 - "Community 51"
Cohesion: 0.10
Nodes (39): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+31 more)

### Community 52 - "Community 52"
Cohesion: 0.16
Nodes (41): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+33 more)

### Community 53 - "Community 53"
Cohesion: 0.14
Nodes (40): holidaysIn(), POLICY_TYPES, active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities() (+32 more)

### Community 54 - "Community 54"
Cohesion: 0.12
Nodes (36): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+28 more)

### Community 55 - "Community 55"
Cohesion: 0.10
Nodes (34): useData(), CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), MyProfile(), onDay() (+26 more)

### Community 56 - "Community 56"
Cohesion: 0.18
Nodes (38): FundCard(), active(), allFunds(), allVouchers(), askIfLow(), askTopup(), balanceOf(), bookOf() (+30 more)

### Community 57 - "Community 57"
Cohesion: 0.17
Nodes (38): hasPermission(), active(), allProfileChanges(), BANK_KEYS, bankTogether(), canReveal(), canSee(), changeFromText() (+30 more)

### Community 58 - "Community 58"
Cohesion: 0.10
Nodes (35): CONDITION_BADGE, daysAway(), departmentName(), heldBy(), heldText(), LEAVE_SHORT, LIST, MONTHS (+27 more)

### Community 59 - "Community 59"
Cohesion: 0.13
Nodes (36): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+28 more)

### Community 60 - "Community 60"
Cohesion: 0.13
Nodes (35): MODES, correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightFixHours(), nightFixWindow(), setNightFixHours(), setNightFixWindow() (+27 more)

### Community 61 - "Community 61"
Cohesion: 0.13
Nodes (37): active(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES, defaultsBox() (+29 more)

### Community 62 - "Community 62"
Cohesion: 0.12
Nodes (36): monthlyRuns(), alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel() (+28 more)

### Community 63 - "Community 63"
Cohesion: 0.11
Nodes (32): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+24 more)

### Community 64 - "Community 64"
Cohesion: 0.08
Nodes (29): initialsOf(), Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural() (+21 more)

### Community 65 - "Community 65"
Cohesion: 0.09
Nodes (34): checkInWindow(), clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs (+26 more)

### Community 66 - "Community 66"
Cohesion: 0.10
Nodes (30): EMPLOYMENT_TYPES, bad(), byName(), COLUMNS, EMPLOYEES_FORM, example(), lower(), maySensitive() (+22 more)

### Community 67 - "Community 67"
Cohesion: 0.12
Nodes (29): ABOUT, Content(), ExportData(), firstOfMonth(), MAX, Content(), ExportPay(), Content() (+21 more)

### Community 68 - "Community 68"
Cohesion: 0.15
Nodes (33): qtyHundredths(), employmentState(), isEmployedOn(), stockApplyRow(), stockContext(), active(), addMovement(), addStockItem() (+25 more)

### Community 69 - "Community 69"
Cohesion: 0.11
Nodes (33): isValidDate(), letterValues(), longDate(), active(), copy(), dateOf(), DAYS_MAX, dBox() (+25 more)

### Community 70 - "Community 70"
Cohesion: 0.18
Nodes (32): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), allAdvances() (+24 more)

### Community 71 - "Community 71"
Cohesion: 0.11
Nodes (31): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+23 more)

### Community 72 - "Community 72"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 73 - "Community 73"
Cohesion: 0.18
Nodes (32): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+24 more)

### Community 74 - "Community 74"
Cohesion: 0.07
Nodes (32): activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, chart, deptSelect, headcountBars (+24 more)

### Community 75 - "Community 75"
Cohesion: 0.12
Nodes (26): byDue(), Content(), dueWords(), MyTodo(), Row(), sectionOf(), SECTIONS, Sections() (+18 more)

### Community 76 - "Community 76"
Cohesion: 0.11
Nodes (26): OVERRIDABLE, buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 77 - "Community 77"
Cohesion: 0.11
Nodes (29): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+21 more)

### Community 78 - "Community 78"
Cohesion: 0.09
Nodes (31): calendarCard, cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue(), form (+23 more)

### Community 79 - "Community 79"
Cohesion: 0.17
Nodes (30): actorWith(), addDepartment(), addItDepartment(), addUser(), byNonAdmin(), changeUser(), commit(), copy() (+22 more)

### Community 80 - "Community 80"
Cohesion: 0.18
Nodes (26): NO_DATA, Pill(), asFields(), asForm(), BLANK, Changes(), Content(), DepartmentDefaults() (+18 more)

### Community 81 - "Community 81"
Cohesion: 0.18
Nodes (28): decidesRoute(), REASON_MAX, REASON_MIN, shiftIdOn(), active(), answerSwap(), cancelShiftChange(), check() (+20 more)

### Community 82 - "Community 82"
Cohesion: 0.12
Nodes (27): getDepartment(), headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl (+19 more)

### Community 83 - "Community 83"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 84 - "Community 84"
Cohesion: 0.15
Nodes (27): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), GENERAL_ID, hours() (+19 more)

### Community 85 - "Community 85"
Cohesion: 0.09
Nodes (27): ASSET_VERB, assetApprovers(), assetOutcome(), balanceCard, barLook(), chart, hoursNote, hoursRange (+19 more)

### Community 86 - "Community 86"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 87 - "Community 87"
Cohesion: 0.12
Nodes (25): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+17 more)

### Community 88 - "Community 88"
Cohesion: 0.16
Nodes (25): Kv(), ACTION, askWhom(), ChangeForm(), Content(), day(), HomeCard(), KIND_HINT (+17 more)

### Community 89 - "Community 89"
Cohesion: 0.21
Nodes (25): corrRoute(), expRoute(), handedOnFor(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem(), sentDay() (+17 more)

### Community 90 - "Community 90"
Cohesion: 0.15
Nodes (24): Hit(), results(), SEARCH_ICON, SearchBox(), GROUPS, ADVANCE_STATUS, active(), addRecentSearch() (+16 more)

### Community 91 - "Community 91"
Cohesion: 0.24
Nodes (25): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxOn(), tdsFor(), trace() (+17 more)

### Community 92 - "Community 92"
Cohesion: 0.08
Nodes (23): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+15 more)

### Community 93 - "Community 93"
Cohesion: 0.26
Nodes (22): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+14 more)

### Community 94 - "Community 94"
Cohesion: 0.17
Nodes (22): active(), cleanFilters(), clearSavedFilters(), dateFilters, DEFS, deptFilter(), deptName(), fail() (+14 more)

### Community 95 - "Community 95"
Cohesion: 0.10
Nodes (14): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, clearError(), departmentName(), form (+6 more)

### Community 96 - "Community 96"
Cohesion: 0.09
Nodes (18): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+10 more)

### Community 97 - "Community 97"
Cohesion: 0.18
Nodes (20): rangeFor(), recordsStart(), EMPLOYMENT_SAMPLE, employmentKind(), createdDay(), employmentPeriod(), joinedOn(), joinsOn() (+12 more)

### Community 98 - "Community 98"
Cohesion: 0.24
Nodes (19): parts(), runRows(), slipsFor(), withNewEngine(), approveRunWithSnapshot(), approveSnapshotProblem(), fail(), key() (+11 more)

### Community 99 - "Community 99"
Cohesion: 0.16
Nodes (21): applied(), approverMustPay(), at(), auto(), blank(), by(), canPay(), expenses (+13 more)

### Community 100 - "Community 100"
Cohesion: 0.22
Nodes (20): badgeOf(), slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label() (+12 more)

### Community 101 - "Community 101"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 102 - "Community 102"
Cohesion: 0.17
Nodes (18): addProvisionalClient(), clean(), CLIENT_MAX, CLIENT_MIN, CLIENTS, clientsToReview(), confirmClient(), fail() (+10 more)

### Community 103 - "Community 103"
Cohesion: 0.20
Nodes (18): protectCell(), attr(), colName(), colOf(), dec(), directory(), ENT, esc() (+10 more)

### Community 104 - "Community 104"
Cohesion: 0.18
Nodes (19): quote(), toCsv(), active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES (+11 more)

### Community 105 - "Community 105"
Cohesion: 0.25
Nodes (19): anniversary(), dayNo(), depreciation(), disposalFigures(), engine(), accRaw(), fullOn(), lifeYear() (+11 more)

### Community 106 - "Community 106"
Cohesion: 0.14
Nodes (19): amountInput, categorySelect, chainList, clearError(), currentAmount(), dateInput, FIELD, form (+11 more)

### Community 107 - "Community 107"
Cohesion: 0.22
Nodes (16): colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, Swatch(), AreaPlot(), axisNumber() (+8 more)

### Community 108 - "Community 108"
Cohesion: 0.22
Nodes (17): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+9 more)

### Community 109 - "Community 109"
Cohesion: 0.20
Nodes (17): CATEGORIES, CATEGORY_KEYS, chainFor(), firstStage(), needsReceipt(), nextStage(), STAGES, decideExpense() (+9 more)

### Community 110 - "Community 110"
Cohesion: 0.22
Nodes (17): admin(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail(), lateHalfDays() (+9 more)

### Community 111 - "Community 111"
Cohesion: 0.22
Nodes (13): signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage(), RAW, showError() (+5 more)

### Community 112 - "Community 112"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 113 - "Community 113"
Cohesion: 0.19
Nodes (11): routeAccess(), ALL_PAGES, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage(), pageOfPath() (+3 more)

### Community 114 - "Community 114"
Cohesion: 0.27
Nodes (14): approvalResults(), employeeResults(), GROUP_ORDER, has(), letterResults(), MAX_EACH, pageResults(), peopleResults() (+6 more)

### Community 115 - "Community 115"
Cohesion: 0.23
Nodes (13): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+5 more)

### Community 117 - "Community 117"
Cohesion: 0.32
Nodes (12): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+4 more)

### Community 118 - "Community 118"
Cohesion: 0.24
Nodes (9): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, ROLES, SELF_SERVICE, renderRow() (+1 more)

### Community 119 - "Community 119"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 120 - "Community 120"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 121 - "Community 121"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 122 - "Community 122"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 123 - "Community 123"
Cohesion: 0.50
Nodes (5): isList(), overridesChange(), sameList(), storedList(), withoutUnchanged()

### Community 126 - "Community 126"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 127 - "Community 127"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1188 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 11` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 35`, `Community 36`, `Community 37`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 84`, `Community 85`, `Community 86`, `Community 89`, `Community 90`, `Community 94`, `Community 95`, `Community 97`, `Community 99`, `Community 100`, `Community 102`, `Community 104`, `Community 106`, `Community 108`, `Community 109`, `Community 110`, `Community 114`, `Community 115`, `Community 117`, `Community 120`?**
  _High betweenness centrality (0.125) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.028520762524013595 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 4` to `Community 0`, `Community 1`, `Community 2`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 24`, `Community 29`, `Community 31`, `Community 33`, `Community 37`, `Community 39`, `Community 41`, `Community 42`, `Community 44`, `Community 45`, `Community 46`, `Community 49`, `Community 53`, `Community 55`, `Community 56`, `Community 58`, `Community 59`, `Community 62`, `Community 63`, `Community 74`, `Community 75`, `Community 78`, `Community 80`, `Community 85`, `Community 88`, `Community 93`, `Community 96`, `Community 100`, `Community 114`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.027382256297918947 - nodes in this community are weakly interconnected._
- **Why does `getAllUsers()` connect `Community 36` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 6`, `Community 9`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 23`, `Community 26`, `Community 27`, `Community 28`, `Community 30`, `Community 31`, `Community 32`, `Community 35`, `Community 37`, `Community 39`, `Community 45`, `Community 47`, `Community 49`, `Community 50`, `Community 52`, `Community 53`, `Community 55`, `Community 56`, `Community 57`, `Community 59`, `Community 62`, `Community 64`, `Community 66`, `Community 69`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 87`, `Community 88`, `Community 90`, `Community 94`, `Community 99`, `Community 102`, `Community 104`, `Community 109`, `Community 117`, `Community 118`?**
  _High betweenness centrality (0.029) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.029917443005377565 - nodes in this community are weakly interconnected._