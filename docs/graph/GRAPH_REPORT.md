# Graph Report - officeos  (2026-12-14)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 6996 nodes · 35154 edges · 145 communities (142 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 516 edges (avg confidence: 0.85)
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
- Community 141
- Community 142
- Community 143

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 508 edges
2. `useSession()` - 445 edges
3. `useData()` - 349 edges
4. `formatDay()` - 322 edges
5. `useToast()` - 291 edges
6. `bump()` - 280 edges
7. `logEvent()` - 262 edges
8. `el()` - 261 edges
9. `pageUrl()` - 227 edges
10. `Card()` - 226 edges

## Surprising Connections (you probably didn't know these)
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js
- `range()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/ui/approvals.jsx → assets/js/ui/leave-view.js
- `contextFor()` --indirect_call--> `can()`  [INFERRED]
  app/src/nova/Nova.jsx → assets/js/core/rbac.js
- `novaVoiceEnabled()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/nova-settings.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (145 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (190): movementEvent(), allAssetRequests(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, CATEGORY_KEYS, changeFor(), CONDITION_KEYS (+182 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (176): monthSpan(), assetWhat(), leaveWhat(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome() (+168 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (156): ColumnChart(), NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL, flaggedCell(), metres(), PLACE_ICON (+148 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (147): Icon(), Ring(), StatCard(), StatStrip(), BarRows(), EXPENSE_FLOW, ACTIVITY_SOURCES, activityItems() (+139 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (133): ASSET_FLOW, CORRECTION_FLOW, DecisionButtons(), IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW (+125 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (124): FAQ, Help(), AUTH_PAGES, PORTED, ABOUT, ALL_PAGES, ANNOUNCEMENTS, APPEARANCE (+116 more)

### Community 6 - "Community 6"
Cohesion: 0.07
Nodes (119): EmptyState(), Segmented(), Person(), Card(), Pill(), useData(), Content(), MyOnboarding() (+111 more)

### Community 7 - "Community 7"
Cohesion: 0.04
Nodes (122): BalanceCard(), Balances(), BAR, HEADS, HistoryRow(), MyLeave(), BADGE_TEXT, correctionTitle() (+114 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (117): getAllHolidays(), assetsFor(), decideSalaryProposal(), showError(), submitAssign(), submitUpdate(), clearError(), form (+109 more)

### Community 9 - "Community 9"
Cohesion: 0.08
Nodes (120): described(), Field(), Input(), Select(), TextArea(), Modal(), bump(), useSession() (+112 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (96): Tabs(), FilterBar(), FilterSearch(), FilterSelect(), detachedRows(), Row(), Table(), tdClass() (+88 more)

### Community 11 - "Community 11"
Cohesion: 0.06
Nodes (98): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+90 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (99): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), employeeResults(), GROUP_ORDER, GROUPS (+91 more)

### Community 13 - "Community 13"
Cohesion: 0.06
Nodes (68): Switch(), ARROW, getVersion(), listeners, subscribe(), useAction(), useCan(), useVersion() (+60 more)

### Community 14 - "Community 14"
Cohesion: 0.07
Nodes (91): recordedTime(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain (+83 more)

### Community 15 - "Community 15"
Cohesion: 0.07
Nodes (90): active(), addAsset(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned(), assignmentHistory() (+82 more)

### Community 16 - "Community 16"
Cohesion: 0.08
Nodes (85): Content(), MyVisits(), NONE, STATUS_OPTIONS, Content(), link(), NONE, TeamVisits() (+77 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (79): initialsOf(), PageHeader(), tabTitle(), signOutNow(), About(), Appearance(), BulkAttendance(), Content() (+71 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (84): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+76 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (84): checkInRefusal(), checkOutRefusal(), MODES, resetCompanyProfile(), copy(), deviceLabel(), devicesFor(), deviceToken() (+76 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (71): decider(), approve(), submit(), mayOpenTeamVisits(), signedIn(), isManagerNow(), navItemVisible(), TASK_ITEMS (+63 more)

### Community 21 - "Community 21"
Cohesion: 0.05
Nodes (81): applyPermissions(), allVendors(), renderTable(), actionsCell(), categoryCell(), claimsText(), decidableIds(), EMPTY (+73 more)

### Community 22 - "Community 22"
Cohesion: 0.05
Nodes (75): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), Kv(), CloseIcon(), DISCARD, focusables() (+67 more)

### Community 23 - "Community 23"
Cohesion: 0.06
Nodes (76): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), leavePolicyOn(), skippedEntry() (+68 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (66): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), Avatar(), initialsOf() (+58 more)

### Community 25 - "Community 25"
Cohesion: 0.06
Nodes (67): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+59 more)

### Community 26 - "Community 26"
Cohesion: 0.06
Nodes (72): allRegularizations(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys(), PASSED, render() (+64 more)

### Community 27 - "Community 27"
Cohesion: 0.06
Nodes (67): PersonCell(), Calendar(), CAPPED, DOW, Icon(), isOff(), pad(), person() (+59 more)

### Community 28 - "Community 28"
Cohesion: 0.08
Nodes (66): Reason(), ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+58 more)

### Community 29 - "Community 29"
Cohesion: 0.09
Nodes (66): shiftName(), dayWords(), MOON, ShiftLine(), SUN, WEEKDAY, activeUser(), allAssignmentRows() (+58 more)

### Community 30 - "Community 30"
Cohesion: 0.09
Nodes (66): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+58 more)

### Community 31 - "Community 31"
Cohesion: 0.11
Nodes (66): goalSettingClosed(), goalSettingOpen(), goalWindow(), joined(), periodFor(), active(), addGoalComment(), addProgress() (+58 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (57): NO_DATA, Content(), ItDashboard(), latest(), percentOf(), RequestTable(), view(), EMPTY (+49 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (59): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+51 more)

### Community 34 - "Community 34"
Cohesion: 0.11
Nodes (53): Badge(), AssetAssignment(), ITEMS, tagLink(), WARRANTY_DAYS, Inventory(), List(), PAGE (+45 more)

### Community 35 - "Community 35"
Cohesion: 0.08
Nodes (58): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+50 more)

### Community 36 - "Community 36"
Cohesion: 0.12
Nodes (59): noteEscalatedDecision(), logEvent(), isHomeEligible(), mayManagePlaces(), placeSettings(), coordsProblem(), managerOf(), active() (+51 more)

### Community 37 - "Community 37"
Cohesion: 0.08
Nodes (55): TEAM_ATTENDANCE, TONE_DOM, Attention(), clock12(), firstName(), greetingFor(), Hero(), Icon() (+47 more)

### Community 38 - "Community 38"
Cohesion: 0.07
Nodes (54): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+46 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (49): Stepper(), DateRange(), DownloadMenu(), IconButton(), PRESETS, rangeFor(), rangeWords(), SelectField() (+41 more)

### Community 40 - "Community 40"
Cohesion: 0.11
Nodes (56): LAST, ResignationCard(), TONE, assetsHeldBy(), applyDueExits(), clean(), close(), completeExit() (+48 more)

### Community 41 - "Community 41"
Cohesion: 0.07
Nodes (44): MAX_QTY, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), ASSETS_FORM, byName(), categoryOf() (+36 more)

### Community 42 - "Community 42"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 43 - "Community 43"
Cohesion: 0.16
Nodes (56): itDeskNumbers(), dashCounts(), spec(), active(), addComment(), addRequest(), approveRequest(), assigneeOnly() (+48 more)

### Community 44 - "Community 44"
Cohesion: 0.08
Nodes (50): NotBuilt(), alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel() (+42 more)

### Community 45 - "Community 45"
Cohesion: 0.08
Nodes (41): COMPANY, companyInitial(), PRODUCT, signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN (+33 more)

### Community 46 - "Community 46"
Cohesion: 0.10
Nodes (50): ox1Waiting(), planTaskItem(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean() (+42 more)

### Community 47 - "Community 47"
Cohesion: 0.13
Nodes (50): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+42 more)

### Community 48 - "Community 48"
Cohesion: 0.10
Nodes (43): BudgetGrid(), Budgets(), Content(), KIND, monthWords(), ClaimExpense(), EXTRA_ID, FIELD_ID (+35 more)

### Community 49 - "Community 49"
Cohesion: 0.17
Nodes (49): active(), addWorkComment(), assigneeProblem(), can(), cancelWorkTask(), copy(), createPersonalTask(), createWorkTask() (+41 more)

### Community 50 - "Community 50"
Cohesion: 0.10
Nodes (43): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+35 more)

### Community 51 - "Community 51"
Cohesion: 0.14
Nodes (46): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+38 more)

### Community 52 - "Community 52"
Cohesion: 0.10
Nodes (46): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+38 more)

### Community 53 - "Community 53"
Cohesion: 0.13
Nodes (46): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+38 more)

### Community 54 - "Community 54"
Cohesion: 0.12
Nodes (43): active(), add(), addTripAdvance(), ADVANCE_MAX, advanceRoute(), advancesFor(), advancesWaitingFor(), advanceWords() (+35 more)

### Community 55 - "Community 55"
Cohesion: 0.10
Nodes (40): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+32 more)

### Community 56 - "Community 56"
Cohesion: 0.11
Nodes (42): newest(), oldest(), read(), when(), approverWords(), FIX_IDS, FIX_TONE, lastNote() (+34 more)

### Community 57 - "Community 57"
Cohesion: 0.12
Nodes (42): KIND_LABEL, KIND_OPTIONS, MoveDialog(), qtyText(), StockMovements(), stockStatus(), peopleOptions(), qtyHundredths() (+34 more)

### Community 58 - "Community 58"
Cohesion: 0.12
Nodes (43): save(), active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS (+35 more)

### Community 59 - "Community 59"
Cohesion: 0.08
Nodes (36): Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+28 more)

### Community 60 - "Community 60"
Cohesion: 0.12
Nodes (41): companyName(), active(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+33 more)

### Community 61 - "Community 61"
Cohesion: 0.15
Nodes (40): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+32 more)

### Community 62 - "Community 62"
Cohesion: 0.12
Nodes (38): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+30 more)

### Community 63 - "Community 63"
Cohesion: 0.18
Nodes (39): FundCard(), active(), allFunds(), allVouchers(), askIfLow(), askTopup(), balanceOf(), bookOf() (+31 more)

### Community 64 - "Community 64"
Cohesion: 0.12
Nodes (39): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, box(), byDate() (+31 more)

### Community 65 - "Community 65"
Cohesion: 0.15
Nodes (39): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+31 more)

### Community 66 - "Community 66"
Cohesion: 0.12
Nodes (36): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+28 more)

### Community 67 - "Community 67"
Cohesion: 0.08
Nodes (39): adminOnly(), approvedRunMonths(), approvedRuns(), approvesRun(), byNonAdmin(), carriesAdmin(), decidesStage(), deletedName() (+31 more)

### Community 68 - "Community 68"
Cohesion: 0.11
Nodes (32): CompleteCard(), Content(), ExitPlan(), Content(), EXIT_TONE, Exits(), ICON, LIVE (+24 more)

### Community 69 - "Community 69"
Cohesion: 0.17
Nodes (37): viewOf(), hasPermission(), active(), allProfileChanges(), BANK_KEYS, bankTogether(), canReveal(), canSee() (+29 more)

### Community 70 - "Community 70"
Cohesion: 0.14
Nodes (36): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+28 more)

### Community 71 - "Community 71"
Cohesion: 0.09
Nodes (28): badgeOf(), showEmployerBox(), StageBadge(), approved(), listed(), missingMonthText(), monthLabel(), notesOf() (+20 more)

### Community 72 - "Community 72"
Cohesion: 0.11
Nodes (31): byDue(), Content(), dueWords(), MyTodo(), QuickAdd(), Row(), sectionOf(), SECTIONS (+23 more)

### Community 73 - "Community 73"
Cohesion: 0.17
Nodes (35): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), choicesFor() (+27 more)

### Community 74 - "Community 74"
Cohesion: 0.09
Nodes (35): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+27 more)

### Community 75 - "Community 75"
Cohesion: 0.11
Nodes (31): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+23 more)

### Community 76 - "Community 76"
Cohesion: 0.15
Nodes (33): advanceItem(), tripItem(), getAdvance(), writeLink(), active(), allTrips(), box(), cancelTrip() (+25 more)

### Community 77 - "Community 77"
Cohesion: 0.11
Nodes (31): CHAIN, decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive(), isHeldFor() (+23 more)

### Community 78 - "Community 78"
Cohesion: 0.13
Nodes (34): chainFor(), applied(), approverMustPay(), at(), auto(), averageProcessingDays(), blank(), by() (+26 more)

### Community 79 - "Community 79"
Cohesion: 0.09
Nodes (34): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+26 more)

### Community 80 - "Community 80"
Cohesion: 0.09
Nodes (34): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+26 more)

### Community 81 - "Community 81"
Cohesion: 0.11
Nodes (32): LEAVE_TYPES, actions, cardTitled(), closeIcon(), daysAway(), deleteBtn, departmentName(), emptyCard() (+24 more)

### Community 82 - "Community 82"
Cohesion: 0.10
Nodes (29): datesOf(), LIVE, personName(), placeRows(), PlaceSettingsCard(), REVIEW_FLOW, SELF_WORDS, TEMP_WORDS (+21 more)

### Community 83 - "Community 83"
Cohesion: 0.12
Nodes (29): load(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read(), PLAN_STATUS, active() (+21 more)

### Community 84 - "Community 84"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 85 - "Community 85"
Cohesion: 0.08
Nodes (26): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP (+18 more)

### Community 86 - "Community 86"
Cohesion: 0.11
Nodes (29): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+21 more)

### Community 87 - "Community 87"
Cohesion: 0.07
Nodes (31): activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, assetWhat(), chainEvents(), chart (+23 more)

### Community 88 - "Community 88"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 89 - "Community 89"
Cohesion: 0.15
Nodes (27): n(), perfNews(), plansToAcknowledge(), reviewsDue(), AMOUNT_MAX, box(), cleanNumbers(), copy() (+19 more)

### Community 90 - "Community 90"
Cohesion: 0.24
Nodes (28): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+20 more)

### Community 91 - "Community 91"
Cohesion: 0.19
Nodes (28): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+20 more)

### Community 92 - "Community 92"
Cohesion: 0.17
Nodes (29): actorWith(), addDepartment(), addItDepartment(), addUser(), changeUser(), commit(), copy(), deactivateUser() (+21 more)

### Community 93 - "Community 93"
Cohesion: 0.09
Nodes (28): ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceCard, barLook(), chart, hoursNote (+20 more)

### Community 94 - "Community 94"
Cohesion: 0.16
Nodes (25): Content(), issuedOn(), Letters(), ReminderRulesCard(), Icon(), ICONS, issuedOn(), JobHistoryCard() (+17 more)

### Community 95 - "Community 95"
Cohesion: 0.11
Nodes (26): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, addDays(), at(), buildImport(), CONDITIONS (+18 more)

### Community 96 - "Community 96"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 97 - "Community 97"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 98 - "Community 98"
Cohesion: 0.22
Nodes (27): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+19 more)

### Community 99 - "Community 99"
Cohesion: 0.15
Nodes (27): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+19 more)

### Community 100 - "Community 100"
Cohesion: 0.13
Nodes (23): contextFor(), EMOJI, emojiFor(), hinted(), hintKey(), Icon(), markHinted(), Message() (+15 more)

### Community 101 - "Community 101"
Cohesion: 0.15
Nodes (26): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+18 more)

### Community 102 - "Community 102"
Cohesion: 0.15
Nodes (25): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportFile() (+17 more)

### Community 103 - "Community 103"
Cohesion: 0.16
Nodes (26): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+18 more)

### Community 104 - "Community 104"
Cohesion: 0.13
Nodes (25): activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el(), ensureOption() (+17 more)

### Community 105 - "Community 105"
Cohesion: 0.20
Nodes (25): corrRoute(), expRoute(), handedOnFor(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem(), sentDay() (+17 more)

### Community 106 - "Community 106"
Cohesion: 0.18
Nodes (23): parts(), runRows(), slipsFor(), slipTotals(), withNewEngine(), amount(), approved(), financialYear() (+15 more)

### Community 107 - "Community 107"
Cohesion: 0.11
Nodes (9): initScrollHints(), Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg() (+1 more)

### Community 108 - "Community 108"
Cohesion: 0.16
Nodes (21): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+13 more)

### Community 109 - "Community 109"
Cohesion: 0.20
Nodes (22): anniversary(), dayNo(), depreciation(), disposalFigures(), engine(), accRaw(), fullOn(), lifeYear() (+14 more)

### Community 110 - "Community 110"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 111 - "Community 111"
Cohesion: 0.19
Nodes (22): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+14 more)

### Community 112 - "Community 112"
Cohesion: 0.19
Nodes (20): perfNewsCount(), setPref(), initialsFrom(), SearchOpener(), SIGN_OUT_ICON, applyAccent(), applyTheme(), Bell() (+12 more)

### Community 113 - "Community 113"
Cohesion: 0.21
Nodes (20): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+12 more)

### Community 114 - "Community 114"
Cohesion: 0.21
Nodes (20): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), getOffice(), headOffice(), manager() (+12 more)

### Community 115 - "Community 115"
Cohesion: 0.10
Nodes (16): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+8 more)

### Community 116 - "Community 116"
Cohesion: 0.21
Nodes (19): Nova(), nowWords(), ERROR_WORDS, LANG_WORD, MIC_BLOCKED, norm(), noVoiceMessage(), pickVoice() (+11 more)

### Community 117 - "Community 117"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 118 - "Community 118"
Cohesion: 0.18
Nodes (19): resetCompOff(), approvedBy(), copy(), decideOvertime(), decideOvertimeItem(), fail(), mayDecideOvertime(), monthOvertime() (+11 more)

### Community 119 - "Community 119"
Cohesion: 0.14
Nodes (19): amountInput, categorySelect, chainList, clearError(), currentAmount(), dateInput, FIELD, form (+11 more)

### Community 120 - "Community 120"
Cohesion: 0.17
Nodes (14): ISSUES, ATTENDANCE_CORRECTIONS_FORM, checkRow(), COLUMNS, FIELD_COLUMN, lowerFirst(), shiftDayOf(), mixed() (+6 more)

### Community 121 - "Community 121"
Cohesion: 0.21
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 122 - "Community 122"
Cohesion: 0.19
Nodes (13): APP_ALSO, routeAccess(), PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage(), backLinkFor() (+5 more)

### Community 123 - "Community 123"
Cohesion: 0.24
Nodes (17): allEvents(), createdDay(), employmentPeriod(), employmentState(), isEmployedOn(), SEEDED, approvedMonthCovering(), approvedMonths() (+9 more)

### Community 124 - "Community 124"
Cohesion: 0.22
Nodes (17): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+9 more)

### Community 125 - "Community 125"
Cohesion: 0.22
Nodes (17): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+9 more)

### Community 126 - "Community 126"
Cohesion: 0.21
Nodes (15): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+7 more)

### Community 127 - "Community 127"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 128 - "Community 128"
Cohesion: 0.18
Nodes (14): cityList(), cityTier(), copy(), EXPENSE_DEFAULTS, fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+6 more)

### Community 129 - "Community 129"
Cohesion: 0.29
Nodes (10): tempWaitWords(), tempWords(), CHAIN_STAGES, createChain(), holds(), managerCanDecide(), refusal(), isActive() (+2 more)

### Community 130 - "Community 130"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 131 - "Community 131"
Cohesion: 0.25
Nodes (10): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+2 more)

### Community 132 - "Community 132"
Cohesion: 0.24
Nodes (8): NotPorted(), Rebuilding(), pageElement(), router, APP_OTHER_PAGES, BASE_NAV, isPlaceholder(), PLACEHOLDER_PAGES

### Community 133 - "Community 133"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 134 - "Community 134"
Cohesion: 0.40
Nodes (9): initRail(), close(), fit(), open(), inRail(), renderFooter(), renderProfile(), renderSignOut() (+1 more)

### Community 135 - "Community 135"
Cohesion: 0.33
Nodes (8): buildOption(), closeIcon(), iconButton(), renderSearch(), close(), draw(), setActive(), shutBox()

### Community 136 - "Community 136"
Cohesion: 0.25
Nodes (5): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS

### Community 137 - "Community 137"
Cohesion: 0.40
Nodes (5): custodian(), isMoneyPage(), mayOpenMoneyPage(), MONEY_ITEMS, MONEY_PAGES

### Community 138 - "Community 138"
Cohesion: 0.60
Nodes (5): audiencePeople(), audienceProblem(), audienceWords(), inAudience(), officeId()

### Community 139 - "Community 139"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 140 - "Community 140"
Cohesion: 0.70
Nodes (4): createdOnOf(), officeDayOf(), read(), recordCreated()

### Community 143 - "Community 143"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1246 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 16` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 43`, `Community 44`, `Community 46`, `Community 48`, `Community 49`, `Community 51`, `Community 53`, `Community 54`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 97`, `Community 98`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 105`, `Community 106`, `Community 108`, `Community 110`, `Community 111`, `Community 113`, `Community 114`, `Community 118`, `Community 119`, `Community 123`, `Community 124`, `Community 128`, `Community 129`, `Community 133`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.022560631697687534 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 10` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 11`, `Community 12`, `Community 13`, `Community 16`, `Community 17`, `Community 18`, `Community 21`, `Community 22`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 32`, `Community 34`, `Community 35`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 44`, `Community 47`, `Community 48`, `Community 50`, `Community 51`, `Community 56`, `Community 57`, `Community 62`, `Community 63`, `Community 65`, `Community 68`, `Community 71`, `Community 72`, `Community 75`, `Community 80`, `Community 81`, `Community 82`, `Community 87`, `Community 93`, `Community 106`, `Community 111`, `Community 115`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.028672203891227672 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 9` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 132`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 16`, `Community 17`, `Community 18`, `Community 20`, `Community 22`, `Community 23`, `Community 24`, `Community 27`, `Community 28`, `Community 29`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 37`, `Community 39`, `Community 40`, `Community 45`, `Community 47`, `Community 48`, `Community 51`, `Community 52`, `Community 55`, `Community 56`, `Community 57`, `Community 59`, `Community 62`, `Community 68`, `Community 71`, `Community 72`, `Community 82`, `Community 94`, `Community 100`, `Community 106`, `Community 112`, `Community 116`, `Community 122`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.029579763361893104 - nodes in this community are weakly interconnected._