# Graph Report - officeos  (2026-12-19)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8277 nodes · 42907 edges · 157 communities (154 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 645 edges (avg confidence: 0.85)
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
- Community 144
- Community 145
- Community 146
- Community 147
- Community 148
- Community 149
- Community 150
- Community 151
- Community 152
- Community 153
- Community 154
- Community 155

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 567 edges
2. `getUser()` - 559 edges
3. `useData()` - 438 edges
4. `formatDay()` - 360 edges
5. `logEvent()` - 349 edges
6. `useToast()` - 335 edges
7. `bump()` - 322 edges
8. `Card()` - 306 edges
9. `pageUrl()` - 273 edges
10. `el()` - 261 edges

## Surprising Connections (you probably didn't know these)
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js
- `range()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/ui/approvals.jsx → assets/js/ui/leave-view.js
- `signedIn()` --calls--> `getCurrentUserId()`  [EXTRACTED]
  app/src/shell/cd1Access.js → assets/js/core/auth.js
- `signedIn()` --calls--> `getCurrentUserId()`  [EXTRACTED]
  app/src/shell/hd1Access.js → assets/js/core/auth.js
- `signedIn()` --calls--> `getCurrentUserId()`  [EXTRACTED]
  app/src/shell/ox1Access.js → assets/js/core/auth.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (157 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (301): assetWhat(), movementEvent(), assetName(), CHAIN, decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf() (+293 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (262): PersonCell(), statusPillEl(), statusRank(), leaveWhat(), decisionDate(), emptyNote(), isAsset(), requestItems() (+254 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (179): NO_DATA, Tabs(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton() (+171 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (181): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+173 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (179): Stepper(), ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, Receipt(), BADGE_TEXT, correctionTitle() (+171 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (165): NO_DATA, NoData(), flaggedCell(), stampKey(), stampsBy(), row(), recentRow(), asDayFix() (+157 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (158): Segmented(), detachedRows(), Row(), Table(), tdClass(), text(), paymentUrl(), Application() (+150 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (158): EmptyState(), useConfirm(), Person(), Card(), Pill(), useData(), CompleteDialog(), Content() (+150 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (146): ANNOUNCEMENTS, APPEARANCE, ATT_REQUESTS, ATTENDANCE_SOURCES, BUDGETS, BULK_ATTENDANCE, COMPLETE_DETAILS, DOCUMENTS (+138 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (147): Reason(), ASSET_FLOW, CORRECTION_FLOW, decider(), DecisionButtons(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW (+139 more)

### Community 10 - "Community 10"
Cohesion: 0.03
Nodes (128): mayOpenTeamVisits(), cardState(), waitingList(), waitingNow(), ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS (+120 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (128): Badge(), badgeOf(), Icon(), NotBuilt(), Ring(), StatCard(), StatStrip(), BarRows() (+120 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (125): skippedEntry(), noteEscalatedDecision(), markPresent(), active(), cancelDayFix(), clockWords(), copy(), DAY_FIX_KINDS (+117 more)

### Community 13 - "Community 13"
Cohesion: 0.04
Nodes (120): applyPermissions(), allAssetRequests(), expenseTotals(), SALARY_COMPONENTS, salaryProposals(), renderPresent(), renderTotal(), setStat() (+112 more)

### Community 14 - "Community 14"
Cohesion: 0.04
Nodes (118): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), defaultMonth(), DOW (+110 more)

### Community 15 - "Community 15"
Cohesion: 0.06
Nodes (115): advanceSource(), change(), heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue(), PLAN_MONTHS_DEFAULT (+107 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (110): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+102 more)

### Community 17 - "Community 17"
Cohesion: 0.04
Nodes (102): askWhom(), ALL_LOCATION_PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, SELF_SERVICE, recordsStart(), clean(), dataQuality() (+94 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (91): Kv(), HeroCard(), linePath(), tabTitle(), signOutNow(), NotPorted(), clearNovaChat(), About() (+83 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (102): BLANK, Content(), HelpdeskQueue(), ICON, opts(), Queue(), Settings(), bytesOf() (+94 more)

### Community 20 - "Community 20"
Cohesion: 0.04
Nodes (98): preview(), BAND_NAME, bandChange(), bandText(), days(), describePolicy(), Explain(), monthYear() (+90 more)

### Community 21 - "Community 21"
Cohesion: 0.06
Nodes (100): ADV_TONE, advanceItem(), advanceRows(), AdvancesTab(), CLAIM_KINDS, ClaimExtras(), datesOf(), Flag() (+92 more)

### Community 22 - "Community 22"
Cohesion: 0.07
Nodes (84): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+76 more)

### Community 23 - "Community 23"
Cohesion: 0.05
Nodes (80): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+72 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (77): Content(), itDeskNumbers(), latest(), percentOf(), RequestTable(), view(), EMPTY, Form() (+69 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (80): ADDABLE, Content(), day(), EntryDialog(), GROUPS, ImportDialog(), linkOf(), ListPanel() (+72 more)

### Community 26 - "Community 26"
Cohesion: 0.06
Nodes (76): noteFree(), corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf() (+68 more)

### Community 27 - "Community 27"
Cohesion: 0.09
Nodes (79): active(), addAsset(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsHeldBy(), assetsNotReturned() (+71 more)

### Community 28 - "Community 28"
Cohesion: 0.06
Nodes (63): ConfirmContext, CloseIcon(), DISCARD, focusables(), useDialogFocus(), acquireFileUrl(), guardViewer(), live (+55 more)

### Community 29 - "Community 29"
Cohesion: 0.12
Nodes (73): overridesOf(), permissionsOf(), active(), addComment(), addRequest(), adminCount(), approveRequest(), assigneeOnly() (+65 more)

### Community 30 - "Community 30"
Cohesion: 0.07
Nodes (75): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+67 more)

### Community 31 - "Community 31"
Cohesion: 0.06
Nodes (67): KEY(), load(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), allEvents(), empty() (+59 more)

### Community 32 - "Community 32"
Cohesion: 0.10
Nodes (67): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+59 more)

### Community 33 - "Community 33"
Cohesion: 0.11
Nodes (68): fromGoal(), GoalForm(), toFields(), goalSettingClosed(), goalSettingOpen(), periodFor(), active(), addGoalComment() (+60 more)

### Community 34 - "Community 34"
Cohesion: 0.06
Nodes (57): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+49 more)

### Community 35 - "Community 35"
Cohesion: 0.09
Nodes (62): decidesRoute(), mayView(), managerOf(), activeUser(), allAssignmentRows(), allSwaps(), assignMany(), assignmentsFor() (+54 more)

### Community 36 - "Community 36"
Cohesion: 0.07
Nodes (58): registerBox, sample(), SAMPLE_AT(), MAX_QTY, qtyHundredths(), REASON_MAX, REASON_MIN, REVERSE_KIND (+50 more)

### Community 37 - "Community 37"
Cohesion: 0.09
Nodes (57): Icon(), ICONS, issuedOn(), JobHistoryCard(), MyLettersCard(), RULE_ICON, RULE_TONE, STATE (+49 more)

### Community 38 - "Community 38"
Cohesion: 0.09
Nodes (57): monthlyRuns(), approverNames(), byName(), salaryRows(), absencesIn(), actorWith(), approveProblem(), approversFor() (+49 more)

### Community 39 - "Community 39"
Cohesion: 0.11
Nodes (57): EXIT_PLAN, RKEY(), LAST, ResignationCard(), TONE, applyDueExits(), clean(), close() (+49 more)

### Community 40 - "Community 40"
Cohesion: 0.10
Nodes (55): audienceProblem(), saveEvent(), DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, active() (+47 more)

### Community 41 - "Community 41"
Cohesion: 0.09
Nodes (52): Content(), GroupNames(), ReportCatalog(), whoWords(), Run(), PAY_STATE, active(), CATALOG_KINDS (+44 more)

### Community 42 - "Community 42"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 43 - "Community 43"
Cohesion: 0.05
Nodes (41): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+33 more)

### Community 44 - "Community 44"
Cohesion: 0.11
Nodes (53): monthWords(), Wall(), FeedbackSection(), GiveDialog(), KIND_DOM, Piece(), RecognitionCard(), VIEWS (+45 more)

### Community 45 - "Community 45"
Cohesion: 0.12
Nodes (52): assignable(), LOOK, mayCompleteVisitDay(), visitTitle(), hasPermission(), directReportsOf(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M (+44 more)

### Community 46 - "Community 46"
Cohesion: 0.11
Nodes (53): Content(), issuedOn(), IssueForm(), Letters(), VoidForm(), LetterDialog(), LetterPaper(), usePrintLetter() (+45 more)

### Community 47 - "Community 47"
Cohesion: 0.12
Nodes (53): AckButton(), DOM, goalRow(), MyPlans(), PersonPlans(), PlanBody(), PlanDialog(), PlanForm() (+45 more)

### Community 48 - "Community 48"
Cohesion: 0.16
Nodes (53): Content(), QuickAdd(), dueTasks(), active(), addWorkComment(), assigneeProblem(), can(), cancelWorkTask() (+45 more)

### Community 49 - "Community 49"
Cohesion: 0.11
Nodes (48): AssetAssignment(), ITEMS, tagLink(), WARRANTY_DAYS, Inventory(), List(), PAGE, WARRANTY_OPTIONS (+40 more)

### Community 50 - "Community 50"
Cohesion: 0.14
Nodes (50): Content(), CountForm(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW (+42 more)

### Community 51 - "Community 51"
Cohesion: 0.10
Nodes (49): activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy(), DEFAULT_CHECKLISTS (+41 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (45): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+37 more)

### Community 53 - "Community 53"
Cohesion: 0.09
Nodes (46): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+38 more)

### Community 54 - "Community 54"
Cohesion: 0.13
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 55 - "Community 55"
Cohesion: 0.13
Nodes (47): CADENCE_OPTIONS, NEXT_DAYS, OneOnOneView(), TONE, save(), active(), addAction(), addAgenda() (+39 more)

### Community 56 - "Community 56"
Cohesion: 0.08
Nodes (39): APP_ALSO, routeAccess(), ALL_PAGES, MAIL_OUTBOX, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage() (+31 more)

### Community 57 - "Community 57"
Cohesion: 0.09
Nodes (45): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+37 more)

### Community 58 - "Community 58"
Cohesion: 0.11
Nodes (43): active(), DeclarationsReview(), MyDeclaration(), now(), STATUS, StatusPill(), holdsPayRulePermission(), active() (+35 more)

### Community 59 - "Community 59"
Cohesion: 0.11
Nodes (47): recordSettlementRecoveries(), hrRoute(), logEvent(), itemsWaitingOf(), markPayNoticeRead(), keepPay(), blocked(), buildProblem() (+39 more)

### Community 60 - "Community 60"
Cohesion: 0.14
Nodes (44): Manage(), aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment() (+36 more)

### Community 61 - "Community 61"
Cohesion: 0.15
Nodes (42): Admin360(), AnswerDialog(), AS, asWords(), ListsToApprove(), My360(), PeopleChips(), PeopleDialog() (+34 more)

### Community 62 - "Community 62"
Cohesion: 0.12
Nodes (41): audiencePeople(), weekOf(), allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey(), box (+33 more)

### Community 63 - "Community 63"
Cohesion: 0.11
Nodes (39): isMonth(), BOXES, coveredBy(), payBox(), peopleOf(), resetPayPayments(), approvedRun(), bankOf() (+31 more)

### Community 64 - "Community 64"
Cohesion: 0.15
Nodes (40): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+32 more)

### Community 65 - "Community 65"
Cohesion: 0.10
Nodes (39): active(), allDelegations(), cannotDecide(), clean(), copy(), covers(), delegateChoices(), DELEGATION_DAYS_DEFAULT (+31 more)

### Community 66 - "Community 66"
Cohesion: 0.09
Nodes (37): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+29 more)

### Community 67 - "Community 67"
Cohesion: 0.15
Nodes (37): typed(), bankFromIfsc(), IFSC_BANKS, active(), allProfileChanges(), BANK_KEYS, bankTogether(), canReveal() (+29 more)

### Community 68 - "Community 68"
Cohesion: 0.13
Nodes (37): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+29 more)

### Community 69 - "Community 69"
Cohesion: 0.11
Nodes (33): recentPages(), initialsFrom(), inRail(), RAIL, useMedia(), cache, listeners, memory (+25 more)

### Community 70 - "Community 70"
Cohesion: 0.07
Nodes (27): SeedPack(), LIST_KEYS, bare(), buildSeedPack(), checkSeedPack(), countsOf(), DROP, FORBIDDEN (+19 more)

### Community 71 - "Community 71"
Cohesion: 0.10
Nodes (36): csv(), SettingsCard(), cityList(), cityTier(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail() (+28 more)

### Community 72 - "Community 72"
Cohesion: 0.14
Nodes (35): rangeFor(), Area(), AuditLog(), clock(), Content(), DOM, KindSelect(), LogCheck() (+27 more)

### Community 73 - "Community 73"
Cohesion: 0.11
Nodes (30): byDue(), dueWords(), Row(), sectionOf(), SECTIONS, Sections(), STATUS_WORD, Content() (+22 more)

### Community 74 - "Community 74"
Cohesion: 0.09
Nodes (34): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX, DATE_MIN, EMAIL, GSTIN, isStockOnlyCategory() (+26 more)

### Community 75 - "Community 75"
Cohesion: 0.17
Nodes (34): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxedOf(), taxOn(), tdsFor() (+26 more)

### Community 76 - "Community 76"
Cohesion: 0.10
Nodes (33): datesOf(), LIVE, localDay(), personName(), PlaceChangePanel(), placeDetails(), placeRows(), PlaceSettingsCard() (+25 more)

### Community 77 - "Community 77"
Cohesion: 0.13
Nodes (34): ACCURACY_LIMIT_M, active(), allLocationChanges(), answer(), applyChange(), blank(), cancelLocationChange(), changes (+26 more)

### Community 78 - "Community 78"
Cohesion: 0.21
Nodes (36): addRow(), check(), checkPerson(), linkOpening(), log(), moveStage(), newApplication(), openingProblem() (+28 more)

### Community 79 - "Community 79"
Cohesion: 0.10
Nodes (34): ReminderRulesCard(), active(), copy(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+26 more)

### Community 80 - "Community 80"
Cohesion: 0.09
Nodes (33): BUDGET_MAX, check(), decidedBy(), decidedRequisitions(), deptName(), DESCRIPTION_MAX, designationChoices(), leaverChoices() (+25 more)

### Community 81 - "Community 81"
Cohesion: 0.09
Nodes (34): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+26 more)

### Community 82 - "Community 82"
Cohesion: 0.13
Nodes (31): CATEGORIES, CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns() (+23 more)

### Community 83 - "Community 83"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 84 - "Community 84"
Cohesion: 0.14
Nodes (29): n(), perfNews(), perfNewsCount(), reviewsDue(), wasManager(), AMOUNT_MAX, approvedBonuses(), approvedIncrements() (+21 more)

### Community 85 - "Community 85"
Cohesion: 0.11
Nodes (28): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+20 more)

### Community 86 - "Community 86"
Cohesion: 0.14
Nodes (30): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+22 more)

### Community 87 - "Community 87"
Cohesion: 0.08
Nodes (30): ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceCard, barLook(), chart, hoursNote (+22 more)

### Community 88 - "Community 88"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 89 - "Community 89"
Cohesion: 0.23
Nodes (29): ManageTab(), Readers(), aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion() (+21 more)

### Community 90 - "Community 90"
Cohesion: 0.18
Nodes (29): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+21 more)

### Community 91 - "Community 91"
Cohesion: 0.15
Nodes (26): payNews(), settlementUrl(), PAGE, recNews(), SearchOpener(), closeCards(), SIGN_OUT_ICON, Bell() (+18 more)

### Community 92 - "Community 92"
Cohesion: 0.16
Nodes (27): accentHexOf(), setAccent(), usePrefs(), baseDark(), baseLight(), chartOrder(), contrast(), DARK (+19 more)

### Community 93 - "Community 93"
Cohesion: 0.15
Nodes (26): KINDS, active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy(), fail() (+18 more)

### Community 94 - "Community 94"
Cohesion: 0.17
Nodes (27): application(), candidateFor(), candidatesFor(), duplicatesOf(), ENDED, LIVE_OFFER, moveProblem(), offersOf() (+19 more)

### Community 95 - "Community 95"
Cohesion: 0.16
Nodes (26): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), slipTotals(), withNewEngine(), amount() (+18 more)

### Community 96 - "Community 96"
Cohesion: 0.13
Nodes (26): alertText(), B(), checks(), dayOf(), DONE, monthLabel(), Months(), NoRun() (+18 more)

### Community 97 - "Community 97"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 98 - "Community 98"
Cohesion: 0.16
Nodes (27): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+19 more)

### Community 99 - "Community 99"
Cohesion: 0.12
Nodes (26): headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el() (+18 more)

### Community 100 - "Community 100"
Cohesion: 0.13
Nodes (26): flagSessions(), placeSettings(), allPlaceChanges(), armedFor(), CAPTURE_ACCURACY_M, chain, homePlaceOf(), inDate() (+18 more)

### Community 101 - "Community 101"
Cohesion: 0.13
Nodes (25): CSV_LIMITS, decodeText(), RFC-4180, protectCell(), quote(), toCsv(), tooMany(), utf8() (+17 more)

### Community 102 - "Community 102"
Cohesion: 0.24
Nodes (25): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+17 more)

### Community 103 - "Community 103"
Cohesion: 0.22
Nodes (25): cycleFor(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX, copy() (+17 more)

### Community 104 - "Community 104"
Cohesion: 0.25
Nodes (26): active(), asRequest(), cancelPlaceChange(), clean(), completePlaceChange(), copy(), decidePlaceChange(), decidePlaceItem() (+18 more)

### Community 105 - "Community 105"
Cohesion: 0.16
Nodes (23): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+15 more)

### Community 106 - "Community 106"
Cohesion: 0.19
Nodes (22): BudgetGrid(), Budgets(), Content(), KIND, monthWords(), box(), BUDGET_CATEGORIES, BUDGET_KEYS (+14 more)

### Community 107 - "Community 107"
Cohesion: 0.23
Nodes (24): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+16 more)

### Community 108 - "Community 108"
Cohesion: 0.19
Nodes (24): getOffice(), CTC_MAX, deptName(), issueOffer(), JOINER_STATE, joinerDrafts(), joinerPrefill(), joinerView() (+16 more)

### Community 109 - "Community 109"
Cohesion: 0.18
Nodes (24): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), endTime(), hasBegun(), interviewsFor() (+16 more)

### Community 110 - "Community 110"
Cohesion: 0.12
Nodes (9): ConfirmDialog(), ConfirmProvider(), CountUp(), motionMs(), motionOn(), partway(), useExit(), initScrollHints() (+1 more)

### Community 111 - "Community 111"
Cohesion: 0.15
Nodes (21): TEAM_ATTENDANCE, TONE_DOM, Attention(), clock12(), DashFrame(), firstName(), greetingFor(), Hero() (+13 more)

### Community 112 - "Community 112"
Cohesion: 0.15
Nodes (19): EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf(), RULES (+11 more)

### Community 113 - "Community 113"
Cohesion: 0.19
Nodes (22): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+14 more)

### Community 114 - "Community 114"
Cohesion: 0.21
Nodes (20): audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents(), cancelEvent() (+12 more)

### Community 115 - "Community 115"
Cohesion: 0.18
Nodes (21): active(), calendarItems(), calendarPeople(), calendarScopes(), calendarSettings(), dates(), fail(), isApprover() (+13 more)

### Community 116 - "Community 116"
Cohesion: 0.21
Nodes (20): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+12 more)

### Community 117 - "Community 117"
Cohesion: 0.21
Nodes (21): active(), copy(), currentRules(), defaultRules(), fail(), lockReason(), mayManageWorkflows(), pick() (+13 more)

### Community 118 - "Community 118"
Cohesion: 0.17
Nodes (19): FLAG_EXPORT, FLAG_LABEL, flagText(), iconOfPlace(), metres(), PLACE_ICON, PLACE_LABEL, placeLabel() (+11 more)

### Community 119 - "Community 119"
Cohesion: 0.16
Nodes (20): readChosen(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent() (+12 more)

### Community 120 - "Community 120"
Cohesion: 0.21
Nodes (19): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+11 more)

### Community 121 - "Community 121"
Cohesion: 0.18
Nodes (16): COMPANY, companyInitial(), PRODUCT, signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN (+8 more)

### Community 122 - "Community 122"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 123 - "Community 123"
Cohesion: 0.15
Nodes (17): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_PERMISSIONS, LOCATION_PERMISSIONS (+9 more)

### Community 124 - "Community 124"
Cohesion: 0.21
Nodes (18): box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS, applicationOf(), BONUS_DAYS (+10 more)

### Community 125 - "Community 125"
Cohesion: 0.17
Nodes (16): CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), MyProfile(), onDay(), orDash() (+8 more)

### Community 126 - "Community 126"
Cohesion: 0.21
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 127 - "Community 127"
Cohesion: 0.20
Nodes (15): parentOf(), find(), GROUP_DOM, pageLook(), ICONS, SECTION_ICONS, initRail(), close() (+7 more)

### Community 128 - "Community 128"
Cohesion: 0.20
Nodes (16): shiftLossOfPay(), annualTax(), computePay(), FILING_SAMPLE, lastDay(), leap(), lossOfPayAmount(), lossOfPayDays() (+8 more)

### Community 129 - "Community 129"
Cohesion: 0.21
Nodes (15): ChangeForm(), Content(), dates(), PlaceRequest(), Requests(), TEMP_WORDS, MyPlacesCard(), tempWaitWords() (+7 more)

### Community 130 - "Community 130"
Cohesion: 0.27
Nodes (16): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+8 more)

### Community 131 - "Community 131"
Cohesion: 0.16
Nodes (12): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+4 more)

### Community 132 - "Community 132"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 133 - "Community 133"
Cohesion: 0.29
Nodes (16): active(), BELL_MODES, bellMode(), companyOn(), eventOf(), eventsFor(), fail(), mayManageNotifications() (+8 more)

### Community 134 - "Community 134"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 135 - "Community 135"
Cohesion: 0.27
Nodes (13): CompleteCard(), Content(), ExitPlan(), BLANK, Progress(), STATE_ICON, STATE_WORDS, stateOf() (+5 more)

### Community 136 - "Community 136"
Cohesion: 0.28
Nodes (14): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+6 more)

### Community 137 - "Community 137"
Cohesion: 0.21
Nodes (13): copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth(), newestApproved() (+5 more)

### Community 138 - "Community 138"
Cohesion: 0.33
Nodes (14): scored(), applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope(), openPositions() (+6 more)

### Community 139 - "Community 139"
Cohesion: 0.31
Nodes (12): initialsOf(), allIds(), initialOpen(), Mark(), Node(), OrgChart(), DIRECTORY, byName() (+4 more)

### Community 140 - "Community 140"
Cohesion: 0.22
Nodes (13): Content(), EXIT_TONE, Exits(), ICON, LIVE, NoticeCard(), planUrl(), checklistTemplates() (+5 more)

### Community 141 - "Community 141"
Cohesion: 0.29
Nodes (9): ApprovalWorkflows(), changeWords(), Content(), days(), value(), Content(), MyNotifications(), EventRow() (+1 more)

### Community 142 - "Community 142"
Cohesion: 0.35
Nodes (12): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+4 more)

### Community 143 - "Community 143"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 144 - "Community 144"
Cohesion: 0.31
Nodes (10): subscribePrefs(), apply(), listeners, NAV_KEY, read(), storedChoice(), subscribe(), useNavWide() (+2 more)

### Community 145 - "Community 145"
Cohesion: 0.44
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 146 - "Community 146"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 147 - "Community 147"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 148 - "Community 148"
Cohesion: 0.20
Nodes (8): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP

### Community 149 - "Community 149"
Cohesion: 0.42
Nodes (8): itItem(), ox1Waiting(), shiftItem(), waitingCount(), waitingFor(), exitTasksFor(), onboardingTasksFor(), requisitionsWaitingFor()

### Community 150 - "Community 150"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 151 - "Community 151"
Cohesion: 0.42
Nodes (8): addHistory(), copy(), empty(), ERRORS_KEPT, historyFor(), importedWithToken(), read(), resetImportHistory()

### Community 152 - "Community 152"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 155 - "Community 155"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1382 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 26` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 27`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 50`, `Community 51`, `Community 54`, `Community 55`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 63`, `Community 64`, `Community 65`, `Community 67`, `Community 68`, `Community 70`, `Community 71`, `Community 72`, `Community 76`, `Community 77`, `Community 79`, `Community 81`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 90`, `Community 93`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 98`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 107`, `Community 109`, `Community 111`, `Community 112`, `Community 113`, `Community 115`, `Community 116`, `Community 117`, `Community 120`, `Community 124`, `Community 125`, `Community 131`, `Community 132`, `Community 133`, `Community 136`, `Community 137`, `Community 140`, `Community 141`, `Community 146`, `Community 149`, `Community 151`?**
  _High betweenness centrality (0.146) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.015050623052959502 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 3` to `Community 1`, `Community 2`, `Community 130`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 135`, `Community 9`, `Community 10`, `Community 11`, `Community 140`, `Community 141`, `Community 14`, `Community 139`, `Community 129`, `Community 18`, `Community 19`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 28`, `Community 33`, `Community 37`, `Community 39`, `Community 41`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 60`, `Community 61`, `Community 69`, `Community 71`, `Community 72`, `Community 73`, `Community 76`, `Community 79`, `Community 89`, `Community 91`, `Community 95`, `Community 105`, `Community 106`, `Community 107`, `Community 111`, `Community 112`, `Community 113`, `Community 121`, `Community 125`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.021817611050070632 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 1` to `Community 0`, `Community 129`, `Community 2`, `Community 3`, `Community 130`, `Community 5`, `Community 6`, `Community 135`, `Community 7`, `Community 9`, `Community 4`, `Community 11`, `Community 140`, `Community 141`, `Community 14`, `Community 8`, `Community 16`, `Community 10`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 28`, `Community 39`, `Community 41`, `Community 43`, `Community 45`, `Community 49`, `Community 50`, `Community 52`, `Community 54`, `Community 57`, `Community 58`, `Community 60`, `Community 64`, `Community 13`, `Community 72`, `Community 73`, `Community 76`, `Community 87`, `Community 89`, `Community 91`, `Community 95`, `Community 96`, `Community 105`, `Community 106`, `Community 107`, `Community 111`, `Community 125`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.036759217793700553 - nodes in this community are weakly interconnected._