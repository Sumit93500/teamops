# Graph Report - officeos  (2026-12-16)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 7911 nodes · 40925 edges · 155 communities (151 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 596 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 549 edges
2. `getUser()` - 544 edges
3. `useData()` - 424 edges
4. `formatDay()` - 352 edges
5. `logEvent()` - 332 edges
6. `useToast()` - 332 edges
7. `bump()` - 319 edges
8. `Card()` - 292 edges
9. `el()` - 261 edges
10. `pageUrl()` - 260 edges

## Surprising Connections (you probably didn't know these)
- `MyLeave()` --indirect_call--> `cancelLeave()`  [INFERRED]
  app/src/pages/MyLeave.jsx → assets/js/data/leave-store.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `DeclarationsReview()` --indirect_call--> `unlockDeclaration()`  [INFERRED]
  app/src/ui/declarations.jsx → assets/js/data/pay-structure.js
- `DeclarationsReview()` --indirect_call--> `verifyDeclaration()`  [INFERRED]
  app/src/ui/declarations.jsx → assets/js/data/pay-structure.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (155 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (243): PersonCell(), chainEvents(), leaveWhat(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome() (+235 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (184): Segmented(), initialsOf(), COMPANY, companyInitial(), PRODUCT, tabTitle(), signInAs(), signOutNow() (+176 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (214): assetWhat(), movementEvent(), assetTitle(), summaryOfDays(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs() (+206 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (178): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+170 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (161): ColumnChart(), NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace() (+153 more)

### Community 5 - "Community 5"
Cohesion: 0.05
Nodes (151): EmptyState(), NO_DATA, DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton() (+143 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (160): Adjust(), Appeals(), Board(), Calibration(), Distribution(), Reviewers(), SelfDoor(), Sheet() (+152 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (157): BADGE_TEXT, correctionTitle(), expenseTitle(), FromNode(), IT_TAB, MyRequests(), names(), stepsOf() (+149 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (141): showEmployerBox(), mayOpenTeamVisits(), HD1_PAGES, signedIn(), OX1_PAGES, signedIn(), mayOpenTeamTasks(), TASK_PAGES (+133 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (145): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), preview(), Calendar() (+137 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (123): Badge(), badgeOf(), Icon(), NotBuilt(), Reason(), Ring(), StatCard(), StatStrip() (+115 more)

### Community 11 - "Community 11"
Cohesion: 0.05
Nodes (108): useConfirm(), DecisionButtons(), useDecision(), AttendanceRequests(), Content(), BulkAttendance(), Content(), IDS (+100 more)

### Community 12 - "Community 12"
Cohesion: 0.03
Nodes (116): ASSET_FLOW, CORRECTION_FLOW, decider(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, noteFree() (+108 more)

### Community 13 - "Community 13"
Cohesion: 0.06
Nodes (116): save(), audiencePeople(), audienceProblem(), audienceWords(), inAudience(), officeId(), logEvent(), allEvents() (+108 more)

### Community 14 - "Community 14"
Cohesion: 0.04
Nodes (115): people(), allAssetRequests(), salaryProposals(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys() (+107 more)

### Community 15 - "Community 15"
Cohesion: 0.04
Nodes (85): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), CompleteCard() (+77 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (102): CATEGORIES, CATEGORY_KEYS, chainFor(), EXPENSE_POLICY, firstStage(), needsReceipt(), nextStage(), STAGES (+94 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (101): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+93 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (97): dayProblem(), recordsStart(), minutesSince(), CAP(), DAY_STATUS, DURATION, hours2(), iso() (+89 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (95): CountDots(), CYCLE_TONE, Cycles(), Mine(), MyGoals(), People(), Performance(), PersonView() (+87 more)

### Community 20 - "Community 20"
Cohesion: 0.05
Nodes (81): Kv(), Card(), ACTION, askWhom(), Content(), day(), HomeCard(), KIND_HINT (+73 more)

### Community 21 - "Community 21"
Cohesion: 0.06
Nodes (85): blank(), DelegationCard(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range() (+77 more)

### Community 22 - "Community 22"
Cohesion: 0.05
Nodes (79): load(), empty(), eventsFor(), read(), stored(), officeDayOf(), read(), recordCreated() (+71 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (86): anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain, checkAgainstRecord() (+78 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (82): monthSpan(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, approvalItems(), emptyRow(), Icon() (+74 more)

### Community 25 - "Community 25"
Cohesion: 0.09
Nodes (80): PERFORMANCE, bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), GoalStatus() (+72 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (79): ALSO_FOR_MANAGERS, ROUTES, actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering() (+71 more)

### Community 27 - "Community 27"
Cohesion: 0.06
Nodes (68): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+60 more)

### Community 28 - "Community 28"
Cohesion: 0.10
Nodes (74): active(), addAsset(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned(), assignmentHistory() (+66 more)

### Community 29 - "Community 29"
Cohesion: 0.07
Nodes (61): Tabs(), getVersion(), listeners, subscribe(), acquireFileUrl(), guardViewer(), live, releaseFileUrl() (+53 more)

### Community 30 - "Community 30"
Cohesion: 0.07
Nodes (71): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+63 more)

### Community 31 - "Community 31"
Cohesion: 0.05
Nodes (70): byDate(), getAllHolidays(), headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput (+62 more)

### Community 32 - "Community 32"
Cohesion: 0.08
Nodes (65): itItem(), shiftItem(), waitingFor(), active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor() (+57 more)

### Community 33 - "Community 33"
Cohesion: 0.10
Nodes (68): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+60 more)

### Community 34 - "Community 34"
Cohesion: 0.05
Nodes (66): applyPermissions(), allVendors(), VENDOR_STATUS_KEYS, renderAssets(), actionsHead, arrowIcon(), byId(), decidedAt() (+58 more)

### Community 35 - "Community 35"
Cohesion: 0.10
Nodes (62): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+54 more)

### Community 36 - "Community 36"
Cohesion: 0.10
Nodes (60): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+52 more)

### Community 37 - "Community 37"
Cohesion: 0.06
Nodes (57): ADV_TONE, ADVANCE_FLOW, advanceItem(), advanceRows(), CLAIM_KINDS, csv(), datesOf(), STATE_TONE (+49 more)

### Community 38 - "Community 38"
Cohesion: 0.10
Nodes (55): n(), perfNews(), FeedbackSection(), GiveDialog(), KIND_DOM, Piece(), VIEWS, box (+47 more)

### Community 39 - "Community 39"
Cohesion: 0.10
Nodes (55): parts(), runRows(), slipsFor(), withNewEngine(), monthlyRuns(), alertText(), approverNames(), B() (+47 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (55): ICONS, JobHistoryCard(), RecordChangeDialog(), RULE_ICON, RULE_TONE, STATE, active(), allJobChanges() (+47 more)

### Community 41 - "Community 41"
Cohesion: 0.11
Nodes (56): blankCycle(), AckButton(), DOM, goalRow(), MyPlans(), PersonPlans(), PlanBody(), PlanDialog() (+48 more)

### Community 42 - "Community 42"
Cohesion: 0.10
Nodes (52): AssetAssignment(), ITEMS, tagLink(), WARRANTY_DAYS, Inventory(), List(), PAGE, WARRANTY_OPTIONS (+44 more)

### Community 43 - "Community 43"
Cohesion: 0.10
Nodes (52): personName(), nameOf(), CHAIN_STAGES, createChain(), holds(), managerCanDecide(), refusal(), isActive() (+44 more)

### Community 44 - "Community 44"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 45 - "Community 45"
Cohesion: 0.11
Nodes (53): addRow(), application(), candidateFor(), candidatesFor(), check(), checkPerson(), duplicatesOf(), ENDED (+45 more)

### Community 46 - "Community 46"
Cohesion: 0.15
Nodes (53): dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy() (+45 more)

### Community 47 - "Community 47"
Cohesion: 0.12
Nodes (53): ResignationCard(), assetsHeldBy(), requiredOpen(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem() (+45 more)

### Community 48 - "Community 48"
Cohesion: 0.12
Nodes (52): flagSessions(), isHomeEligible(), mayManagePlaces(), temporaryMaxDays(), active(), allPlaceChanges(), ARM_DAYS, armedFor() (+44 more)

### Community 49 - "Community 49"
Cohesion: 0.08
Nodes (42): ISSUES, anyDate(), assetApplyRow(), pastDate(), textCol(), applyRow(), ATTENDANCE_CORRECTIONS_FORM, checkRow() (+34 more)

### Community 50 - "Community 50"
Cohesion: 0.12
Nodes (50): KEY(), CADENCE_OPTIONS, NEXT_DAYS, OneOnOnes(), OneOnOneView(), TONE, addDays(), active() (+42 more)

### Community 51 - "Community 51"
Cohesion: 0.09
Nodes (45): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+37 more)

### Community 52 - "Community 52"
Cohesion: 0.10
Nodes (45): Content(), ItDashboard(), latest(), percentOf(), RequestTable(), view(), EMPTY, Form() (+37 more)

### Community 53 - "Community 53"
Cohesion: 0.12
Nodes (48): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+40 more)

### Community 54 - "Community 54"
Cohesion: 0.13
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 55 - "Community 55"
Cohesion: 0.15
Nodes (49): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+41 more)

### Community 56 - "Community 56"
Cohesion: 0.10
Nodes (41): isStockOnlyCategory(), MAX_QTY, qtyHundredths(), ASSET_COLUMNS, byName(), categoryOf(), STOCK_COLUMNS, stockApplyRow() (+33 more)

### Community 57 - "Community 57"
Cohesion: 0.11
Nodes (45): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+37 more)

### Community 58 - "Community 58"
Cohesion: 0.09
Nodes (44): allCompOff(), copy(), creditOvertime(), plusDays(), resetCompOff(), store, allOvertimeDecisions(), copy() (+36 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (44): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+36 more)

### Community 60 - "Community 60"
Cohesion: 0.12
Nodes (42): Content(), RecruitmentOpening(), route(), WORDS, ageDom(), OpeningDialog(), OpeningRow(), StageBar() (+34 more)

### Community 61 - "Community 61"
Cohesion: 0.10
Nodes (42): byName(), salaryRows(), absencesIn(), actorWith(), awayThrough(), byName(), checkSalary(), correctableUntil() (+34 more)

### Community 62 - "Community 62"
Cohesion: 0.15
Nodes (42): Admin360(), AnswerDialog(), AS, asWords(), ListsToApprove(), My360(), PeopleChips(), active() (+34 more)

### Community 63 - "Community 63"
Cohesion: 0.12
Nodes (43): average(), OUTCOME_DOM, OutcomeDialog(), REC_DOM, Scale(), Scorecard(), Scorecards(), ScoreDialog() (+35 more)

### Community 64 - "Community 64"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 65 - "Community 65"
Cohesion: 0.14
Nodes (38): Application(), Candidate(), Content(), DONE, LIVE_OFFER, DOM, MyReferrals(), Referrals() (+30 more)

### Community 66 - "Community 66"
Cohesion: 0.12
Nodes (43): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+35 more)

### Community 67 - "Community 67"
Cohesion: 0.14
Nodes (41): compareRegimes(), ctcFor(), hraExemption(), money(), oldRegimeDeductions(), payFor(), payMonth(), policyLossOfPay() (+33 more)

### Community 68 - "Community 68"
Cohesion: 0.10
Nodes (37): perfNewsCount(), setPref(), usePrefs(), recNews(), waitingCount(), initialsFrom(), inRail(), RAIL (+29 more)

### Community 69 - "Community 69"
Cohesion: 0.13
Nodes (40): AnswerDialog(), Content(), FLOW, RecruitmentOffer(), steps(), WORDS, Decide(), ReasonDialog() (+32 more)

### Community 70 - "Community 70"
Cohesion: 0.09
Nodes (39): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX, DATE_MIN, EMAIL, GSTIN, percent() (+31 more)

### Community 71 - "Community 71"
Cohesion: 0.14
Nodes (39): chipsFor(), holidaysIn(), POLICY_TYPES, active(), addTask(), applyLeave(), approvals(), attendanceToday() (+31 more)

### Community 72 - "Community 72"
Cohesion: 0.16
Nodes (39): viewOf(), hasPermission(), active(), BANK_KEYS, bankTogether(), canReveal(), canSee(), changeFromText() (+31 more)

### Community 73 - "Community 73"
Cohesion: 0.12
Nodes (36): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+28 more)

### Community 74 - "Community 74"
Cohesion: 0.17
Nodes (39): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+31 more)

### Community 75 - "Community 75"
Cohesion: 0.09
Nodes (35): ANNOUNCEMENTS, attentionItems(), dashCounts(), dashPlan(), dashTiles(), LISTS, num(), plural() (+27 more)

### Community 76 - "Community 76"
Cohesion: 0.10
Nodes (35): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+27 more)

### Community 77 - "Community 77"
Cohesion: 0.09
Nodes (34): EXEC_ACTION, IT_WAITING_KIND, MONTHS, overdueRequests(), PERSONAL, sensitiveNow(), showDate(), subjectOf() (+26 more)

### Community 78 - "Community 78"
Cohesion: 0.11
Nodes (35): assetsFor(), actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog(), deleteBtn, departmentName() (+27 more)

### Community 79 - "Community 79"
Cohesion: 0.10
Nodes (35): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+27 more)

### Community 80 - "Community 80"
Cohesion: 0.09
Nodes (29): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+21 more)

### Community 81 - "Community 81"
Cohesion: 0.13
Nodes (32): getExpense(), readBytes(), sha256Hex(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile() (+24 more)

### Community 82 - "Community 82"
Cohesion: 0.14
Nodes (31): contextFor(), EMOJI, emojiFor(), hinted(), hintKey(), Icon(), markHinted(), Message() (+23 more)

### Community 83 - "Community 83"
Cohesion: 0.14
Nodes (33): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+25 more)

### Community 84 - "Community 84"
Cohesion: 0.18
Nodes (33): itDeskNumbers(), active(), addRequest(), adminCount(), availableActions(), can(), copy(), createRequest() (+25 more)

### Community 85 - "Community 85"
Cohesion: 0.15
Nodes (32): ACCURACY_LIMIT_M, active(), allLocationChanges(), answer(), applyChange(), blank(), cancelLocationChange(), changes (+24 more)

### Community 86 - "Community 86"
Cohesion: 0.11
Nodes (30): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+22 more)

### Community 87 - "Community 87"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 88 - "Community 88"
Cohesion: 0.12
Nodes (26): approvalChainFor(), buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 89 - "Community 89"
Cohesion: 0.08
Nodes (23): ATT_REQUESTS, ANNOUNCEMENTS_ITEM, APP_OTHER_PAGES, APP_OWN, BASE_ITEMS, BASE_NAV, COMPLETE_ITEM, HELP_ITEM (+15 more)

### Community 90 - "Community 90"
Cohesion: 0.16
Nodes (29): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+21 more)

### Community 91 - "Community 91"
Cohesion: 0.09
Nodes (29): ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceCard, barLook(), chart, hoursNote (+21 more)

### Community 92 - "Community 92"
Cohesion: 0.14
Nodes (28): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+20 more)

### Community 93 - "Community 93"
Cohesion: 0.16
Nodes (28): sentDay(), localDay(), active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows() (+20 more)

### Community 94 - "Community 94"
Cohesion: 0.09
Nodes (23): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP (+15 more)

### Community 95 - "Community 95"
Cohesion: 0.19
Nodes (28): date(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals() (+20 more)

### Community 96 - "Community 96"
Cohesion: 0.11
Nodes (26): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, addDays(), at(), buildImport(), CONDITIONS (+18 more)

### Community 97 - "Community 97"
Cohesion: 0.14
Nodes (27): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+19 more)

### Community 98 - "Community 98"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 99 - "Community 99"
Cohesion: 0.19
Nodes (27): boxOf(), isPayFinance(), itemOfSource(), add(), addReferralBonus(), cancelPayItem(), change(), decidePayItem() (+19 more)

### Community 100 - "Community 100"
Cohesion: 0.19
Nodes (26): ox1Waiting(), planTaskItem(), activeUser(), changeTask(), mayManage(), ownersOf(), runsPlan(), tasksFrom() (+18 more)

### Community 101 - "Community 101"
Cohesion: 0.22
Nodes (26): change(), setRecoveryPlan(), skipMonth(), stopRecovery(), badReason(), clean(), copy(), fail() (+18 more)

### Community 102 - "Community 102"
Cohesion: 0.12
Nodes (25): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+17 more)

### Community 103 - "Community 103"
Cohesion: 0.16
Nodes (26): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+18 more)

### Community 104 - "Community 104"
Cohesion: 0.20
Nodes (22): Content(), ICON, PayrollInputs(), TABS, advancePast(), AdvancesPayTab(), BonusesTab(), IncrementsTab() (+14 more)

### Community 105 - "Community 105"
Cohesion: 0.16
Nodes (23): active(), box(), calendarItems(), calendarPeople(), calendarScopes(), calendarSettings(), dates(), fail() (+15 more)

### Community 106 - "Community 106"
Cohesion: 0.14
Nodes (22): box(), CHECKLIST_KINDS, checklistProblem(), clean(), copy(), DEFAULT_CHECKLISTS, defaults(), fail() (+14 more)

### Community 107 - "Community 107"
Cohesion: 0.14
Nodes (21): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+13 more)

### Community 108 - "Community 108"
Cohesion: 0.20
Nodes (22): applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope(), openPositions(), SENT (+14 more)

### Community 109 - "Community 109"
Cohesion: 0.19
Nodes (22): active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check(), fail(), lastChanged() (+14 more)

### Community 110 - "Community 110"
Cohesion: 0.10
Nodes (14): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, clearError(), departmentName(), form (+6 more)

### Community 111 - "Community 111"
Cohesion: 0.10
Nodes (17): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+9 more)

### Community 112 - "Community 112"
Cohesion: 0.17
Nodes (20): departmentName(), initialsFrom(), orDash(), profileOf(), approved(), listed(), missingMonthText(), monthLabel() (+12 more)

### Community 113 - "Community 113"
Cohesion: 0.16
Nodes (20): grossNow(), incrementsFor(), linkOf(), proposalOf(), proposeFromRecommendation(), proposes(), rangeOf(), active() (+12 more)

### Community 114 - "Community 114"
Cohesion: 0.24
Nodes (18): advanceSource(), recordRunRecoveries(), commitInputs(), inputsFor(), inputsProblem(), keep(), monthKey(), taken() (+10 more)

### Community 115 - "Community 115"
Cohesion: 0.23
Nodes (18): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+10 more)

### Community 116 - "Community 116"
Cohesion: 0.17
Nodes (18): annualTax(), computePay(), FILING_SAMPLE, lastDay(), leap(), lossOfPayAmount(), lossOfPayDays(), monthlyTds() (+10 more)

### Community 117 - "Community 117"
Cohesion: 0.20
Nodes (18): cache, clean(), DEFAULTS, emit(), getRaw(), key(), listeners, markNoticeSeen() (+10 more)

### Community 118 - "Community 118"
Cohesion: 0.13
Nodes (18): extraOfficesStart(), active(), DEFAULT_SETTINGS, extraOfficesOf(), fail(), mayEditPlaceSettings(), MODE_LABEL, MODES_OF_PLACE (+10 more)

### Community 119 - "Community 119"
Cohesion: 0.21
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 120 - "Community 120"
Cohesion: 0.17
Nodes (17): AD1_ITEMS, isAd1Page(), mayOpenAd1Page(), isAd2Page(), APP_NAV, itemFor(), mayOpenLeavePolicy(), mayOpenOutbox() (+9 more)

### Community 121 - "Community 121"
Cohesion: 0.15
Nodes (15): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, overridesOf() (+7 more)

### Community 122 - "Community 122"
Cohesion: 0.28
Nodes (17): heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue(), recoverySettings(), recoveryTable(), recoveryView() (+9 more)

### Community 123 - "Community 123"
Cohesion: 0.28
Nodes (17): active(), BELL_MODES, bellMode(), bellOn(), companyOn(), eventOf(), eventsFor(), fail() (+9 more)

### Community 124 - "Community 124"
Cohesion: 0.24
Nodes (16): showSavedTheme(), themeRadios, ACCENTS, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme() (+8 more)

### Community 125 - "Community 125"
Cohesion: 0.19
Nodes (16): Icon(), issuedOn(), LetterDialog(), LetterPaper(), MyLettersCard(), usePrintLetter(), COMPANY_LIMITS, companyName() (+8 more)

### Community 126 - "Community 126"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 127 - "Community 127"
Cohesion: 0.13
Nodes (15): ICON, ITEM_DOM, months(), PF_DOM, PROPOSAL, PLAN_MONTHS_DEFAULT, PLAN_MONTHS_MAX, monthChoices() (+7 more)

### Community 128 - "Community 128"
Cohesion: 0.27
Nodes (14): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+6 more)

### Community 129 - "Community 129"
Cohesion: 0.26
Nodes (13): person(), recent(), recNotices(), WORDS, applicationOf(), BONUS_DAYS, BONUS_STATE, myReferrals() (+5 more)

### Community 130 - "Community 130"
Cohesion: 0.15
Nodes (13): IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, AREA_IMPORT_ITEMS, EXPORT_DATA_PERMISSIONS, IMPORT_PAGES (+5 more)

### Community 131 - "Community 131"
Cohesion: 0.30
Nodes (13): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+5 more)

### Community 132 - "Community 132"
Cohesion: 0.20
Nodes (10): PAGE, MY_INTERVIEWS, MY_OPENINGS, MY_REFERRALS, OFFER, isRc1Page(), mayOpenRc1Page(), PAGES (+2 more)

### Community 134 - "Community 134"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 135 - "Community 135"
Cohesion: 0.25
Nodes (10): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+2 more)

### Community 136 - "Community 136"
Cohesion: 0.44
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 137 - "Community 137"
Cohesion: 0.38
Nodes (7): ApprovalWorkflows(), changeWords(), Content(), days(), value(), EventRow(), LockMark()

### Community 138 - "Community 138"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 139 - "Community 139"
Cohesion: 0.24
Nodes (9): askNova(), confirmNova(), greetingFor(), PROVIDER, providerNote, firstName(), NOVA_NOTE, novaConfirm() (+1 more)

### Community 140 - "Community 140"
Cohesion: 0.31
Nodes (8): ADDRESS_MAX, coordsProblem(), distanceM(), isNum(), rad(), inDate(), judgePunch(), usableTemporary()

### Community 141 - "Community 141"
Cohesion: 0.29
Nodes (7): PAYROLL_INPUTS, PETTY_CASH, custodian(), isMoneyPage(), mayOpenMoneyPage(), MONEY_ITEMS, MONEY_PAGES

### Community 142 - "Community 142"
Cohesion: 0.52
Nodes (6): byName(), MAX_LEVELS, orgChart(), orgLineOf(), orgPathTo(), getAllUsers()

### Community 143 - "Community 143"
Cohesion: 0.40
Nodes (5): CD1_ITEMS, CD1_PAGES, isCd1Page(), mayOpenCd1Page(), signedIn()

### Community 144 - "Community 144"
Cohesion: 0.40
Nodes (5): isPeoplePage(), mayOpenPeoplePage(), PEOPLE_PAGE_ITEMS, PEOPLE_PAGES, BellReminders()

### Community 145 - "Community 145"
Cohesion: 0.47
Nodes (4): DEMO, DEMO_IT_PERSON, demoItPerson(), ensureDemoItPerson()

### Community 146 - "Community 146"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 147 - "Community 147"
Cohesion: 0.40
Nodes (4): WORKFLOWS, AD2_ITEMS, ADMIN, mayOpenAd2Page()

### Community 148 - "Community 148"
Cohesion: 0.50
Nodes (4): ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage()

### Community 149 - "Community 149"
Cohesion: 0.67
Nodes (3): EN1_ITEMS, isEn1Page(), mayOpenEn1Page()

### Community 150 - "Community 150"
Cohesion: 0.67
Nodes (3): isPm1Page(), mayOpenPm1Page(), PM1_ITEMS

### Community 153 - "Community 153"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1320 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 43` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 46`, `Community 47`, `Community 48`, `Community 50`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 66`, `Community 69`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 95`, `Community 96`, `Community 97`, `Community 99`, `Community 100`, `Community 102`, `Community 103`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 112`, `Community 113`, `Community 115`, `Community 118`, `Community 123`, `Community 125`, `Community 128`, `Community 129`, `Community 131`, `Community 137`, `Community 144`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.024086724086724087 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 3` to `Community 0`, `Community 1`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 137`, `Community 12`, `Community 11`, `Community 15`, `Community 17`, `Community 19`, `Community 20`, `Community 21`, `Community 24`, `Community 25`, `Community 29`, `Community 30`, `Community 33`, `Community 37`, `Community 38`, `Community 40`, `Community 41`, `Community 42`, `Community 47`, `Community 50`, `Community 52`, `Community 54`, `Community 55`, `Community 59`, `Community 60`, `Community 62`, `Community 63`, `Community 65`, `Community 68`, `Community 69`, `Community 75`, `Community 82`, `Community 104`, `Community 112`, `Community 125`, `Community 126`, `Community 127`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.025852075121725018 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 11` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 137`, `Community 10`, `Community 9`, `Community 12`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 145`, `Community 19`, `Community 20`, `Community 21`, `Community 24`, `Community 25`, `Community 27`, `Community 29`, `Community 30`, `Community 31`, `Community 33`, `Community 34`, `Community 37`, `Community 39`, `Community 42`, `Community 47`, `Community 51`, `Community 52`, `Community 54`, `Community 60`, `Community 63`, `Community 65`, `Community 69`, `Community 71`, `Community 75`, `Community 78`, `Community 91`, `Community 92`, `Community 104`, `Community 111`, `Community 112`, `Community 126`, `Community 127`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.021300448430493273 - nodes in this community are weakly interconnected._