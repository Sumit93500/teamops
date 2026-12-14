# Graph Report - officeos  (2026-12-15)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 7182 nodes · 36315 edges · 142 communities (138 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 532 edges (avg confidence: 0.85)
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
- Community 128
- Community 129
- Community 130
- Community 131
- Community 132
- Community 133
- Community 134
- Community 135
- Community 136
- Community 137
- Community 138
- Community 139
- Community 140

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 511 edges
2. `useSession()` - 474 edges
3. `useData()` - 369 edges
4. `formatDay()` - 322 edges
5. `useToast()` - 310 edges
6. `bump()` - 299 edges
7. `logEvent()` - 280 edges
8. `el()` - 261 edges
9. `Card()` - 244 edges
10. `pageUrl()` - 236 edges

## Surprising Connections (you probably didn't know these)
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js
- `range()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/ui/approvals.jsx → assets/js/ui/leave-view.js
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/Expenses.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (142 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (233): assetWhat(), summaryOfDays(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), headcountChart(), HOURS_DATA (+225 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (187): PersonCell(), CORRECTION_FLOW, DecisionButtons(), LEAVE_FLOW, chainEvents(), leaveWhat(), ApprovalsInbox(), requestName() (+179 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (147): Content(), FAQ, Help(), HelpdeskQueue(), ImportEmployees(), SPEC, ASSETS, ATTENDANCE (+139 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (140): NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace(), metres() (+132 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (143): ActionsCell(), changesAtOnce(), editBlocked(), signedIn(), signedIn(), signedIn(), bellWhat(), itRows() (+135 more)

### Community 5 - "Community 5"
Cohesion: 0.05
Nodes (126): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), Person(), CloseIcon(), DISCARD, focusables() (+118 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (122): BarRows(), ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, Actions(), BADGE, claimsText() (+114 more)

### Community 7 - "Community 7"
Cohesion: 0.04
Nodes (116): StatCard(), StatStrip(), monthSpan(), ColumnChart(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT (+108 more)

### Community 8 - "Community 8"
Cohesion: 0.06
Nodes (96): DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS, rangeFor() (+88 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (111): claimText(), allAssetRequests(), allRegularizations(), allExpenses(), salaryProposals(), renderHeadcount(), asRequest(), DECIDED (+103 more)

### Community 10 - "Community 10"
Cohesion: 0.09
Nodes (112): described(), Field(), Input(), Select(), TextArea(), Modal(), bump(), useAction() (+104 more)

### Community 11 - "Community 11"
Cohesion: 0.06
Nodes (99): cell(), checkOutRefusal(), MODES, recordsStart(), deviceLabel(), deviceToken(), randomHex(), sharedWith() (+91 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (93): viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD (+85 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (98): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), defaultMonth(), Holidays() (+90 more)

### Community 14 - "Community 14"
Cohesion: 0.05
Nodes (93): asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceNodes(), barLook(), EmployeeDashboard() (+85 more)

### Community 15 - "Community 15"
Cohesion: 0.06
Nodes (93): kindHint(), datesOf(), LIVE, MyPlacesCard(), placeRows(), PlaceSettingsCard(), REVIEW_FLOW, SELF_WORDS (+85 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (84): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+76 more)

### Community 17 - "Community 17"
Cohesion: 0.07
Nodes (73): EmptyState(), Switch(), Card(), Pill(), useData(), MyTab(), Engagement(), TABS (+65 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (77): BalanceCard(), Balances(), BAR, HEADS, HistoryRow(), MyLeave(), firstName(), greetingFor() (+69 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (65): ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel() (+57 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (79): assetRequestDecisionsBy(), expenseDecisionsBy(), allCorrections, allLeave, asDecidedBy(), assetRow(), assetsDecided(), assetsPending() (+71 more)

### Community 21 - "Community 21"
Cohesion: 0.07
Nodes (75): alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel(), Months() (+67 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (75): newest(), oldest(), read(), when(), Content(), plural(), Cell(), FIX_IDS (+67 more)

### Community 23 - "Community 23"
Cohesion: 0.06
Nodes (59): Icon(), NotBuilt(), Reason(), Ring(), slipTotals(), NotPorted(), ChangePassword(), Password() (+51 more)

### Community 24 - "Community 24"
Cohesion: 0.07
Nodes (76): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+68 more)

### Community 25 - "Community 25"
Cohesion: 0.06
Nodes (67): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), initialsOf(), ACCEPT (+59 more)

### Community 26 - "Community 26"
Cohesion: 0.06
Nodes (58): Tabs(), getVersion(), listeners, subscribe(), useVersion(), AttendanceRequests(), Budgets(), BulkAttendance() (+50 more)

### Community 27 - "Community 27"
Cohesion: 0.10
Nodes (73): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+65 more)

### Community 28 - "Community 28"
Cohesion: 0.07
Nodes (68): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), tooMany(), utf8() (+60 more)

### Community 29 - "Community 29"
Cohesion: 0.08
Nodes (69): Content(), issuedOn(), IssueForm(), Letters(), ReminderRulesCard(), Icon(), ICONS, issuedOn() (+61 more)

### Community 30 - "Community 30"
Cohesion: 0.10
Nodes (67): logEvent(), adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf() (+59 more)

### Community 31 - "Community 31"
Cohesion: 0.08
Nodes (60): Content(), ItDashboard(), itDeskNumbers(), latest(), percentOf(), RequestTable(), view(), EMPTY (+52 more)

### Community 32 - "Community 32"
Cohesion: 0.06
Nodes (51): isStockOnlyCategory(), MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), ASSETS_FORM (+43 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (65): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+57 more)

### Community 34 - "Community 34"
Cohesion: 0.09
Nodes (66): applyCorrection(), asOpened(), attendance, byName(), chain, checkAgainstRecord(), checkIn(), checkInPlan() (+58 more)

### Community 35 - "Community 35"
Cohesion: 0.07
Nodes (56): COMPANY, companyInitial(), PRODUCT, signInAs(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople() (+48 more)

### Community 36 - "Community 36"
Cohesion: 0.09
Nodes (60): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+52 more)

### Community 37 - "Community 37"
Cohesion: 0.10
Nodes (60): Mine(), monthWords(), Praise(), Recognition(), Wall(), FeedbackSection(), GiveDialog(), KIND_DOM (+52 more)

### Community 38 - "Community 38"
Cohesion: 0.10
Nodes (63): accountOf(), b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure() (+55 more)

### Community 39 - "Community 39"
Cohesion: 0.12
Nodes (63): goalSettingClosed(), goalSettingOpen(), active(), addGoalComment(), addProgress(), alignChoices(), answerSuggestion(), box() (+55 more)

### Community 40 - "Community 40"
Cohesion: 0.07
Nodes (58): cell(), Content(), d(), preview(), BAND_NAME, BandBadge(), bandChange(), bandText() (+50 more)

### Community 41 - "Community 41"
Cohesion: 0.06
Nodes (58): askWhom(), Content(), hueOf(), initials(), assignable(), sentTo(), active(), box() (+50 more)

### Community 42 - "Community 42"
Cohesion: 0.09
Nodes (58): blank(), DelegationCard(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range() (+50 more)

### Community 43 - "Community 43"
Cohesion: 0.06
Nodes (55): ASSET_FLOW, EXPENSE_FLOW, IT_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW, PROFILE_FLOW, SHIFT_FLOW (+47 more)

### Community 44 - "Community 44"
Cohesion: 0.08
Nodes (56): registerBox, sample(), SAMPLE_AT(), qtyHundredths(), stockApplyRow(), stockContext(), addDays(), at() (+48 more)

### Community 45 - "Community 45"
Cohesion: 0.09
Nodes (56): personName(), mayCompleteVisitDay(), copy(), devicesFor(), fail(), MAX_DEVICES, mine(), peekDevice() (+48 more)

### Community 46 - "Community 46"
Cohesion: 0.11
Nodes (53): ADV_TONE, advanceItem(), CLAIM_KINDS, ClaimExtras(), csv(), datesOf(), Flag(), STATE_TONE (+45 more)

### Community 47 - "Community 47"
Cohesion: 0.15
Nodes (56): Content(), QuickAdd(), dueTasks(), WorkDetail(), active(), addWorkComment(), assignablePeople(), assigneeProblem() (+48 more)

### Community 48 - "Community 48"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 49 - "Community 49"
Cohesion: 0.07
Nodes (51): badgeOf(), initialsOf(), Kv(), ChangeForm(), Content(), HomeCard(), num(), placeField() (+43 more)

### Community 50 - "Community 50"
Cohesion: 0.12
Nodes (53): LAST, ResignationCard(), TONE, applyDueExits(), clean(), close(), completeExit(), completeExitProblem() (+45 more)

### Community 51 - "Community 51"
Cohesion: 0.11
Nodes (50): audienceProblem(), saveEvent(), DEFAULT_VALUES, saveValues(), active(), badText(), boxOf(), cleanText() (+42 more)

### Community 52 - "Community 52"
Cohesion: 0.08
Nodes (40): refreshPrefs(), APP_ALSO, RequireRoute(), routeAccess(), router, ALL_PAGES, PUBLIC_PAGES, ASSET_NAV_PERMISSION (+32 more)

### Community 53 - "Community 53"
Cohesion: 0.13
Nodes (44): Badge(), detachedRows(), Row(), Table(), tdClass(), text(), useCan(), AssetAssignment() (+36 more)

### Community 54 - "Community 54"
Cohesion: 0.09
Nodes (46): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+38 more)

### Community 55 - "Community 55"
Cohesion: 0.14
Nodes (49): Content(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW, VOUCHER_FLOW (+41 more)

### Community 56 - "Community 56"
Cohesion: 0.10
Nodes (48): assetsHeldBy(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy() (+40 more)

### Community 57 - "Community 57"
Cohesion: 0.08
Nodes (47): showEmployerBox(), departmentName(), initialsFrom(), orDash(), profileOf(), approved(), listed(), missingMonthText() (+39 more)

### Community 58 - "Community 58"
Cohesion: 0.10
Nodes (43): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+35 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (42): Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+34 more)

### Community 60 - "Community 60"
Cohesion: 0.11
Nodes (43): active(), DeclarationsReview(), MyDeclaration(), now(), STATUS, StatusPill(), holdsPayRulePermission(), active() (+35 more)

### Community 61 - "Community 61"
Cohesion: 0.09
Nodes (40): Stepper(), Directory(), NONE, PersonCard(), ABOUT, Content(), ExportData(), firstOfMonth() (+32 more)

### Community 62 - "Community 62"
Cohesion: 0.19
Nodes (47): dashCounts(), active(), addComment(), addRequest(), approveRequest(), assigneeOnly(), assignRequest(), audit() (+39 more)

### Community 63 - "Community 63"
Cohesion: 0.08
Nodes (44): depFields(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL (+36 more)

### Community 64 - "Community 64"
Cohesion: 0.10
Nodes (42): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), employeeResults(), GROUP_ORDER, GROUPS (+34 more)

### Community 65 - "Community 65"
Cohesion: 0.11
Nodes (43): audiencePeople(), weekOf(), allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey(), box (+35 more)

### Community 66 - "Community 66"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 67 - "Community 67"
Cohesion: 0.12
Nodes (40): Content(), BudgetGrid(), Content(), monthWords(), Content(), dates(), Requests(), asFields() (+32 more)

### Community 68 - "Community 68"
Cohesion: 0.12
Nodes (43): save(), active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS (+35 more)

### Community 69 - "Community 69"
Cohesion: 0.09
Nodes (39): overridesOf(), permissionsOf(), adminCount(), availableActions(), EXEC_ACTION, IT_WAITING_KIND, MONTHS, needsBreakGlass() (+31 more)

### Community 70 - "Community 70"
Cohesion: 0.07
Nodes (40): BELL_SELECTOR, bellListeners, BellPanel(), Card(), CardHost(), cardState(), CHAIN_STAGE, closeBellPanel() (+32 more)

### Community 71 - "Community 71"
Cohesion: 0.15
Nodes (40): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+32 more)

### Community 72 - "Community 72"
Cohesion: 0.18
Nodes (37): bytesOf(), CAT_DOM, CompanyTab(), Content(), Documents(), fileText(), ManageTab(), Readers() (+29 more)

### Community 73 - "Community 73"
Cohesion: 0.17
Nodes (39): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+31 more)

### Community 74 - "Community 74"
Cohesion: 0.10
Nodes (32): byDue(), dueWords(), MyTodo(), Row(), sectionOf(), SECTIONS, Sections(), STATUS_WORD (+24 more)

### Community 75 - "Community 75"
Cohesion: 0.15
Nodes (38): hrRoute(), acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan() (+30 more)

### Community 76 - "Community 76"
Cohesion: 0.16
Nodes (36): load(), store(), active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor() (+28 more)

### Community 77 - "Community 77"
Cohesion: 0.10
Nodes (36): assetsFor(), reportingManagerName(), actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog(), deleteBtn (+28 more)

### Community 78 - "Community 78"
Cohesion: 0.09
Nodes (35): BellReminders(), active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy() (+27 more)

### Community 79 - "Community 79"
Cohesion: 0.09
Nodes (35): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+27 more)

### Community 80 - "Community 80"
Cohesion: 0.19
Nodes (34): AnnouncementsCard(), active(), allAnnouncements(), announcementNoticesFor(), announcementsFor(), can(), confirmAnnouncement(), copy() (+26 more)

### Community 81 - "Community 81"
Cohesion: 0.13
Nodes (33): ACCURACY_LIMIT_M, active(), answer(), applyChange(), blank(), cancelLocationChange(), changes, checkPlace() (+25 more)

### Community 82 - "Community 82"
Cohesion: 0.16
Nodes (33): Content(), inr(), LicenceDialog(), vendorsFor(), date(), context(), active(), addDaysIso() (+25 more)

### Community 83 - "Community 83"
Cohesion: 0.18
Nodes (33): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), allAdvances() (+25 more)

### Community 84 - "Community 84"
Cohesion: 0.18
Nodes (33): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentReader(), assignmentsFor(), assignRow() (+25 more)

### Community 85 - "Community 85"
Cohesion: 0.09
Nodes (33): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+25 more)

### Community 86 - "Community 86"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 87 - "Community 87"
Cohesion: 0.16
Nodes (28): NO_DATA, VISIT_FLOW, VISIT_LOCATION_FLOW, Content(), MyVisits(), NONE, STATUS_OPTIONS, Content() (+20 more)

### Community 88 - "Community 88"
Cohesion: 0.14
Nodes (31): BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField, PRIMARY (+23 more)

### Community 89 - "Community 89"
Cohesion: 0.21
Nodes (30): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), compareRegimes() (+22 more)

### Community 90 - "Community 90"
Cohesion: 0.11
Nodes (26): OVERRIDABLE, buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 91 - "Community 91"
Cohesion: 0.14
Nodes (27): BLANK, Content(), ICON, opts(), Queue(), bytesOf(), Content(), Controls() (+19 more)

### Community 92 - "Community 92"
Cohesion: 0.14
Nodes (28): n(), perfNews(), perfNewsCount(), reviewsDue(), wasManager(), AMOUNT_MAX, box(), cleanNumbers() (+20 more)

### Community 93 - "Community 93"
Cohesion: 0.17
Nodes (29): active(), box(), CANNED_MAX, copy(), DONE, DUE_DEFAULTS, dueDayFor(), getTicket() (+21 more)

### Community 94 - "Community 94"
Cohesion: 0.12
Nodes (27): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+19 more)

### Community 95 - "Community 95"
Cohesion: 0.14
Nodes (28): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+20 more)

### Community 96 - "Community 96"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 97 - "Community 97"
Cohesion: 0.16
Nodes (27): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+19 more)

### Community 98 - "Community 98"
Cohesion: 0.12
Nodes (26): headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el() (+18 more)

### Community 99 - "Community 99"
Cohesion: 0.14
Nodes (24): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+16 more)

### Community 100 - "Community 100"
Cohesion: 0.24
Nodes (26): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+18 more)

### Community 101 - "Community 101"
Cohesion: 0.15
Nodes (25): bellItem(), buildCard(), buildPanel(), cardState(), CHAIN_STAGE, closeApprovalCard(), closeBellPanel(), closeIcon() (+17 more)

### Community 102 - "Community 102"
Cohesion: 0.14
Nodes (24): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+16 more)

### Community 103 - "Community 103"
Cohesion: 0.17
Nodes (24): Run(), PLAN_STATUS, active(), cleanFilters(), clearSavedFilters(), dateFilters, DEFS, deptFilter() (+16 more)

### Community 104 - "Community 104"
Cohesion: 0.22
Nodes (25): phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX, copy() (+17 more)

### Community 105 - "Community 105"
Cohesion: 0.16
Nodes (22): SALARY_FLOW, useDecision(), B(), byName(), formulaText(), monthlyCost(), people(), SalaryStructure() (+14 more)

### Community 106 - "Community 106"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 107 - "Community 107"
Cohesion: 0.10
Nodes (13): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, clearError(), departmentName(), form, role (+5 more)

### Community 108 - "Community 108"
Cohesion: 0.16
Nodes (20): itItem(), ox1Waiting(), shiftItem(), waitingCount(), waitingFor(), taskPage(), EXIT_FLOW, exitItem() (+12 more)

### Community 109 - "Community 109"
Cohesion: 0.21
Nodes (20): audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents(), cancelEvent() (+12 more)

### Community 110 - "Community 110"
Cohesion: 0.21
Nodes (20): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+12 more)

### Community 111 - "Community 111"
Cohesion: 0.23
Nodes (18): parts(), runRows(), slipsFor(), withNewEngine(), approveRunWithSnapshot(), approveSnapshotProblem(), fail(), key() (+10 more)

### Community 112 - "Community 112"
Cohesion: 0.30
Nodes (21): addComment(), addNote(), agentOnly(), assignTicket(), block(), change(), createTicket(), fail() (+13 more)

### Community 113 - "Community 113"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 114 - "Community 114"
Cohesion: 0.22
Nodes (17): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+9 more)

### Community 115 - "Community 115"
Cohesion: 0.35
Nodes (17): isUnverified(), ruleOn(), esiFor(), gratuityAccrualFor(), isIntern(), labourWelfareFor(), money(), monthOf() (+9 more)

### Community 116 - "Community 116"
Cohesion: 0.21
Nodes (17): admin(), compOffRule(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail() (+9 more)

### Community 117 - "Community 117"
Cohesion: 0.21
Nodes (15): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+7 more)

### Community 118 - "Community 118"
Cohesion: 0.26
Nodes (15): setPref(), usePrefs(), SearchOpener(), SIGN_OUT_ICON, applyAccent(), applyTheme(), Bell(), Icon() (+7 more)

### Community 119 - "Community 119"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 120 - "Community 120"
Cohesion: 0.18
Nodes (12): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, SELF_SERVICE, fail(), mayChangeNovaSettings() (+4 more)

### Community 121 - "Community 121"
Cohesion: 0.20
Nodes (15): cityList(), cityTier(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS (+7 more)

### Community 122 - "Community 122"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 123 - "Community 123"
Cohesion: 0.22
Nodes (13): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+5 more)

### Community 124 - "Community 124"
Cohesion: 0.28
Nodes (13): fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem(), allUnlockRequests() (+5 more)

### Community 125 - "Community 125"
Cohesion: 0.24
Nodes (12): allEvents(), createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay(), employmentPeriod(), employmentState() (+4 more)

### Community 127 - "Community 127"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 128 - "Community 128"
Cohesion: 0.31
Nodes (10): subscribePrefs(), apply(), listeners, NAV_KEY, read(), storedChoice(), subscribe(), useNavWide() (+2 more)

### Community 129 - "Community 129"
Cohesion: 0.44
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 130 - "Community 130"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 131 - "Community 131"
Cohesion: 0.44
Nodes (9): blank(), DecideDialog(), n(), Numbers(), REC_TONE, Recommendation(), recWords(), useForm() (+1 more)

### Community 132 - "Community 132"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 133 - "Community 133"
Cohesion: 0.28
Nodes (8): asFields(), asForm(), dayList(), hrs(), MON_FIRST, packWords(), RATE_LABEL, WEEKDAYS

### Community 134 - "Community 134"
Cohesion: 0.47
Nodes (4): DEMO, DEMO_IT_PERSON, demoItPerson(), ensureDemoItPerson()

### Community 135 - "Community 135"
Cohesion: 0.47
Nodes (5): AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read()

### Community 136 - "Community 136"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 139 - "Community 139"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

### Community 140 - "Community 140"
Cohesion: 0.67
Nodes (3): decider(), approve(), submit()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1256 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 45` to `Community 0`, `Community 1`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 46`, `Community 47`, `Community 49`, `Community 50`, `Community 51`, `Community 55`, `Community 56`, `Community 57`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 64`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 71`, `Community 72`, `Community 73`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 90`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 97`, `Community 99`, `Community 100`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 110`, `Community 116`, `Community 117`, `Community 120`, `Community 121`, `Community 123`, `Community 124`, `Community 125`, `Community 132`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.01987286717965875 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 1` to `Community 0`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 134`, `Community 10`, `Community 11`, `Community 9`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 26`, `Community 31`, `Community 35`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 46`, `Community 49`, `Community 50`, `Community 53`, `Community 55`, `Community 57`, `Community 58`, `Community 60`, `Community 64`, `Community 67`, `Community 70`, `Community 71`, `Community 72`, `Community 74`, `Community 77`, `Community 79`, `Community 80`, `Community 82`, `Community 87`, `Community 89`, `Community 91`, `Community 101`, `Community 105`, `Community 108`, `Community 119`, `Community 123`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.03050606568194508 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 10` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 131`, `Community 133`, `Community 13`, `Community 14`, `Community 15`, `Community 17`, `Community 18`, `Community 19`, `Community 22`, `Community 23`, `Community 25`, `Community 26`, `Community 29`, `Community 31`, `Community 33`, `Community 35`, `Community 37`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 46`, `Community 47`, `Community 49`, `Community 50`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 57`, `Community 59`, `Community 60`, `Community 61`, `Community 64`, `Community 67`, `Community 72`, `Community 74`, `Community 80`, `Community 82`, `Community 87`, `Community 88`, `Community 89`, `Community 91`, `Community 103`, `Community 105`, `Community 118`, `Community 119`, `Community 123`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.02973308504034761 - nodes in this community are weakly interconnected._