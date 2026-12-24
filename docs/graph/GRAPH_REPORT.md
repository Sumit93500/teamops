# Graph Report - officeos  (2026-12-25)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8969 nodes · 45654 edges · 167 communities (164 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 678 edges (avg confidence: 0.85)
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
- Community 156
- Community 157
- Community 158
- Community 159
- Community 160
- Community 161
- Community 162
- Community 163
- Community 164
- Community 165

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 604 edges
2. `getUser()` - 588 edges
3. `useData()` - 469 edges
4. `logEvent()` - 381 edges
5. `formatDay()` - 378 edges
6. `useToast()` - 348 edges
7. `bump()` - 334 edges
8. `Card()` - 319 edges
9. `pageUrl()` - 289 edges
10. `save()` - 273 edges

## Surprising Connections (you probably didn't know these)
- `submit()` --indirect_call--> `note()`  [INFERRED]
  app/src/components/Decision.jsx → assets/js/data/visits.js
- `signedIn()` --calls--> `getCurrentUserId()`  [EXTRACTED]
  app/src/shell/rc1Access.js → assets/js/core/auth.js
- `resetFiles()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/files.js → app/src/shell/navFolds.js
- `resetPayRules()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/pay-rules.js → app/src/shell/navFolds.js
- `box()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/region-settings.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (167 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (266): assetWhat(), movementEvent(), allAssetRequests(), CHAIN, decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage() (+258 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (205): ChartCard(), monthSpan(), HeatGrid(), levelOf(), NO_DATA, cleanId(), decider(), OVERRIDE_FLOW (+197 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (188): AttendanceRequests(), BulkAttendance(), IDS, MARK_WORDS, OUTCOME, RANK, Exits(), AskNova() (+180 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (192): chainEvents(), leaveWhat(), decisionDate(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome() (+184 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (186): StatStrip(), DecisionButtons(), balanceOf(), EmployeeDashboard(), isOff(), recentRows(), Actions(), BADGE (+178 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (160): CHIP_ARROW, EmptyState(), NO_DATA, Tabs(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch() (+152 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (178): approvalItems(), claimItems(), leaveRow(), attentionItems(), cardLink(), resolvePageLink(), assetRequestDecisionsBy(), getAssetRequest() (+170 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (156): Content(), ICON, PayrollInputs(), TABS, ArrearsCard(), ArrearsTab(), RecommendedBonuses(), SKIPPED (+148 more)

### Community 8 - "Community 8"
Cohesion: 0.04
Nodes (110): Badge(), NotBuilt(), Stepper(), tabTitle(), signOutNow(), NotPorted(), clearNovaChat(), About() (+102 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (129): ASSET_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, noteFree(), OVERTIME_FLOW (+121 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (117): Segmented(), paymentUrl(), settlementUrl(), PAGE, Application(), Candidate(), Content(), DONE (+109 more)

### Community 11 - "Community 11"
Cohesion: 0.07
Nodes (128): described(), Field(), Input(), Select(), TextArea(), Modal(), bump(), useSession() (+120 more)

### Community 12 - "Community 12"
Cohesion: 0.06
Nodes (116): useData(), blankCycle(), CountDots(), CYCLE_TONE, Cycles(), Mine(), MyGoals(), People() (+108 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (114): audiencePeople(), audienceProblem(), inAudience(), allEvents(), answersFor(), box, calendarEvents(), cancelEvent() (+106 more)

### Community 14 - "Community 14"
Cohesion: 0.03
Nodes (113): PersonCell(), statusRank(), balanceRows(), decidedAt(), LeaveApprovals(), stageBadge(), STATS, TABS (+105 more)

### Community 15 - "Community 15"
Cohesion: 0.07
Nodes (114): dashCounts(), activePeople(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS (+106 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (110): itLookup(), itRows(), getCurrentUserId(), proposalDecidersFor(), headcountByDepartment(), clearError(), form, showError() (+102 more)

### Community 17 - "Community 17"
Cohesion: 0.04
Nodes (106): applyPermissions(), allRegularizations(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys(), PASSED (+98 more)

### Community 18 - "Community 18"
Cohesion: 0.07
Nodes (102): RKEY(), save(), logEvent(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem() (+94 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (100): sentDay(), PayDialog(), EncashCard(), GratuityYearsCard(), recordSettlementRecoveries(), localDay(), noticeActions(), exitPlanRecord() (+92 more)

### Community 20 - "Community 20"
Cohesion: 0.05
Nodes (96): recordsStart(), correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightCheckOutJudge(), nightFixHours(), nightFixWindow(), resetNightFix() (+88 more)

### Community 21 - "Community 21"
Cohesion: 0.06
Nodes (97): datesOf(), extraOfficesStart(), LIVE, personName(), placeDetails(), placeRows(), PlaceSettingsCard(), REVIEW_FLOW (+89 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (90): permissionsOf(), ALSO_FOR_MANAGERS, ROUTES, employmentPeriod(), joinsOn(), SEEDED, actorWith(), addDepartment() (+82 more)

### Community 23 - "Community 23"
Cohesion: 0.05
Nodes (80): APP_ALSO, routeAccess(), ALL_PAGES, LEAVE_POLICY_PAGE, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage() (+72 more)

### Community 24 - "Community 24"
Cohesion: 0.07
Nodes (89): CHAIN_STAGES, skippedEntry(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName() (+81 more)

### Community 25 - "Community 25"
Cohesion: 0.06
Nodes (78): decisionOf(), colsKey(), detachedRows(), drawnText(), isStatusCol(), Row(), slug(), Table() (+70 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (84): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+76 more)

### Community 27 - "Community 27"
Cohesion: 0.06
Nodes (75): actionWords(), Countdown(), NoticeCard(), NoticeCell(), NoticeKv(), NoticeLine(), NoticeNote(), reasonField (+67 more)

### Community 28 - "Community 28"
Cohesion: 0.06
Nodes (79): advanceItem(), tripItem(), tripRows(), getAdvance(), allLinks(), approvedOf(), box(), claimedOf() (+71 more)

### Community 29 - "Community 29"
Cohesion: 0.06
Nodes (64): ok, NAV, OTHER_PAGES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel(), getSession(), isSignedIn() (+56 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (78): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+70 more)

### Community 31 - "Community 31"
Cohesion: 0.06
Nodes (70): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+62 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (78): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsHeldBy() (+70 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (42): git(), audit_kinds(), check(), files(), probe(), read(), scan(), helper_keys() (+34 more)

### Community 34 - "Community 34"
Cohesion: 0.06
Nodes (66): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), allEvents(), empty(), eventsFor() (+58 more)

### Community 35 - "Community 35"
Cohesion: 0.06
Nodes (59): COMPANY, companyInitial(), PRODUCT, signInAs(), BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE (+51 more)

### Community 36 - "Community 36"
Cohesion: 0.06
Nodes (67): badgeOf(), DeltaChip(), Icon(), Reason(), Ring(), Spark(), StatCard(), showEmployerBox() (+59 more)

### Community 37 - "Community 37"
Cohesion: 0.06
Nodes (63): Kv(), Pill(), AboutThisApp(), CompleteCard(), Content(), Content(), ACTION, askWhom() (+55 more)

### Community 38 - "Community 38"
Cohesion: 0.08
Nodes (66): monthlyRuns(), cell(), payrollState(), fail(), minutesText(), CHANGE_PCT, FLAG_WORDS, netOf() (+58 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (65): checkInRefusal(), checkOutRefusal(), MODES, deviceLabel(), sharedWith(), checkInDirect(), checkOutDirect(), directPlaceFor() (+57 more)

### Community 40 - "Community 40"
Cohesion: 0.10
Nodes (66): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+58 more)

### Community 41 - "Community 41"
Cohesion: 0.07
Nodes (54): Card(), Engagement(), TABS, BLANK_COURSE, CAT_DOM, Catalogue(), Content(), meta() (+46 more)

### Community 42 - "Community 42"
Cohesion: 0.08
Nodes (66): EntryDialog(), parseCsv(), EXIT_REASONS, ABOUT, active(), addEntry(), applyImport(), audit() (+58 more)

### Community 43 - "Community 43"
Cohesion: 0.11
Nodes (65): goalSettingClosed(), goalSettingOpen(), goalWindow(), joined(), periodFor(), active(), addGoalComment(), addProgress() (+57 more)

### Community 44 - "Community 44"
Cohesion: 0.09
Nodes (61): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+53 more)

### Community 45 - "Community 45"
Cohesion: 0.07
Nodes (59): PLAN_STATUS, PAY_STATE, paymentMonths(), active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change() (+51 more)

### Community 46 - "Community 46"
Cohesion: 0.09
Nodes (62): managerOf(), activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow() (+54 more)

### Community 47 - "Community 47"
Cohesion: 0.08
Nodes (57): viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD (+49 more)

### Community 48 - "Community 48"
Cohesion: 0.07
Nodes (59): ATTENDANCE_RULES, assetsFor(), approved(), asked, field(), linkBack(), listed(), missingMonthText() (+51 more)

### Community 49 - "Community 49"
Cohesion: 0.07
Nodes (55): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), CloseIcon(), DISCARD, focusables(), useDialogFocus() (+47 more)

### Community 50 - "Community 50"
Cohesion: 0.11
Nodes (55): Mine(), monthWords(), Praise(), Recognition(), Wall(), FeedbackSection(), GiveDialog(), KIND_DOM (+47 more)

### Community 51 - "Community 51"
Cohesion: 0.07
Nodes (45): isStockOnlyCategory(), MAX_QTY, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), ASSETS_FORM, byName() (+37 more)

### Community 52 - "Community 52"
Cohesion: 0.11
Nodes (57): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+49 more)

### Community 53 - "Community 53"
Cohesion: 0.09
Nodes (49): SPEC, Content(), ItDashboard(), itDeskNumbers(), latest(), RequestTable(), view(), EMPTY (+41 more)

### Community 54 - "Community 54"
Cohesion: 0.09
Nodes (51): Content(), asFields(), asForm(), BLANK, Changes(), Content(), DepartmentDefaults(), MON_FIRST (+43 more)

### Community 55 - "Community 55"
Cohesion: 0.08
Nodes (52): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+44 more)

### Community 56 - "Community 56"
Cohesion: 0.08
Nodes (48): Content(), issuedOn(), IssueForm(), Letters(), ReminderRulesCard(), CheckInPlaces(), departmentName(), initialsFrom() (+40 more)

### Community 57 - "Community 57"
Cohesion: 0.15
Nodes (53): dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy() (+45 more)

### Community 58 - "Community 58"
Cohesion: 0.14
Nodes (50): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+42 more)

### Community 59 - "Community 59"
Cohesion: 0.08
Nodes (44): createChain(), holds(), managerCanDecide(), refusal(), isActive(), routeWords(), copy(), devicesFor() (+36 more)

### Community 60 - "Community 60"
Cohesion: 0.07
Nodes (50): applied(), approverMustPay(), at(), auto(), blank(), by(), canPay(), decideExpense() (+42 more)

### Community 61 - "Community 61"
Cohesion: 0.12
Nodes (49): AddLine(), CADENCE_OPTIONS, NEXT_DAYS, Notes(), OneOnOneView(), TONE, addDays(), active() (+41 more)

### Community 62 - "Community 62"
Cohesion: 0.10
Nodes (48): addRow(), application(), candidateFor(), check(), checkPerson(), duplicatesOf(), ENDED, linkOpening() (+40 more)

### Community 63 - "Community 63"
Cohesion: 0.13
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 64 - "Community 64"
Cohesion: 0.14
Nodes (49): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+41 more)

### Community 65 - "Community 65"
Cohesion: 0.11
Nodes (44): active(), DeclarationsReview(), MyDeclaration(), now(), STATUS, StatusPill(), holdsPayRulePermission(), active() (+36 more)

### Community 66 - "Community 66"
Cohesion: 0.08
Nodes (44): DecisionLine(), StatusPill(), BudgetGrid(), Budgets(), Content(), KIND, monthWords(), Content() (+36 more)

### Community 67 - "Community 67"
Cohesion: 0.09
Nodes (44): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+36 more)

### Community 68 - "Community 68"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 69 - "Community 69"
Cohesion: 0.10
Nodes (39): getVersion(), listeners, subscribe(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls() (+31 more)

### Community 70 - "Community 70"
Cohesion: 0.13
Nodes (43): average(), OUTCOME_DOM, OutcomeDialog(), REC_DOM, Scale(), Scorecard(), Scorecards(), byTime() (+35 more)

### Community 71 - "Community 71"
Cohesion: 0.08
Nodes (36): celebrationFields(), Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural() (+28 more)

### Community 72 - "Community 72"
Cohesion: 0.13
Nodes (43): heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue(), recoveryView(), skipOf(), viewOf() (+35 more)

### Community 73 - "Community 73"
Cohesion: 0.11
Nodes (43): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays(), box() (+35 more)

### Community 74 - "Community 74"
Cohesion: 0.09
Nodes (40): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX, DATE_MIN, EMAIL, GSTIN, money() (+32 more)

### Community 75 - "Community 75"
Cohesion: 0.10
Nodes (39): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), dayProblem() (+31 more)

### Community 76 - "Community 76"
Cohesion: 0.13
Nodes (42): companyName(), active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy() (+34 more)

### Community 77 - "Community 77"
Cohesion: 0.12
Nodes (38): AssetAssignment(), tagLink(), AssetDetail(), bookChart(), Depreciation(), ACTION_LABEL, addDays(), AssetActionButtons() (+30 more)

### Community 78 - "Community 78"
Cohesion: 0.10
Nodes (36): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+28 more)

### Community 79 - "Community 79"
Cohesion: 0.15
Nodes (38): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), compareRegimes() (+30 more)

### Community 80 - "Community 80"
Cohesion: 0.11
Nodes (35): figuresOf(), lopOf(), parts(), runRows(), withNewEngine(), paidOnOf(), approveRunWithSnapshot(), approveSnapshotProblem() (+27 more)

### Community 81 - "Community 81"
Cohesion: 0.12
Nodes (39): newest(), oldest(), read(), when(), fixView(), lastNote(), shiftView(), waitingFor() (+31 more)

### Community 82 - "Community 82"
Cohesion: 0.11
Nodes (39): active(), allDelegations(), cannotDecide(), clean(), copy(), covers(), DELEGATION_DAYS_DEFAULT, DELEGATION_DAYS_MAX (+31 more)

### Community 83 - "Community 83"
Cohesion: 0.15
Nodes (38): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+30 more)

### Community 84 - "Community 84"
Cohesion: 0.12
Nodes (36): AreaPlot, BarPlot, CHART_EMPTY, chartTable(), DonutList(), DonutListPlot, fillLegend(), FlowArea() (+28 more)

### Community 85 - "Community 85"
Cohesion: 0.14
Nodes (32): ConnectedApp(), Content(), Settings(), AREAS, ConnectedApps(), Content(), dayOf(), STATE_TONE (+24 more)

### Community 86 - "Community 86"
Cohesion: 0.13
Nodes (36): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+28 more)

### Community 87 - "Community 87"
Cohesion: 0.13
Nodes (35): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+27 more)

### Community 88 - "Community 88"
Cohesion: 0.17
Nodes (34): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), cleanPeople() (+26 more)

### Community 89 - "Community 89"
Cohesion: 0.12
Nodes (34): Content(), plural(), active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople() (+26 more)

### Community 90 - "Community 90"
Cohesion: 0.09
Nodes (34): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetHolidays(), resetInventoryData(), resetLeaveData(), resetPayrollData(), resetDemoData() (+26 more)

### Community 91 - "Community 91"
Cohesion: 0.13
Nodes (27): initialsOf(), Person(), PersonSub(), Switch(), useAction(), Content(), DeptForm(), plural() (+19 more)

### Community 92 - "Community 92"
Cohesion: 0.13
Nodes (31): n(), perfNews(), perfNewsCount(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box() (+23 more)

### Community 93 - "Community 93"
Cohesion: 0.16
Nodes (31): itItem(), ox1Waiting(), shiftItem(), waitingCount(), waitingFor(), goalsWaitingFor(), requisitionsWaitingFor(), active() (+23 more)

### Community 94 - "Community 94"
Cohesion: 0.17
Nodes (32): getOffice(), answerOffer(), CTC_MAX, decideOffer(), deptName(), issueOffer(), JOINER_STATE, joinerDrafts() (+24 more)

### Community 95 - "Community 95"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 96 - "Community 96"
Cohesion: 0.12
Nodes (29): BLANK, Content(), ICON, opts(), Queue(), bytesOf(), Ticket(), TicketId() (+21 more)

### Community 97 - "Community 97"
Cohesion: 0.17
Nodes (31): vendorsFor(), date(), employmentState(), context(), active(), addDaysIso(), addLicence(), assignSeat() (+23 more)

### Community 98 - "Community 98"
Cohesion: 0.17
Nodes (31): qtyHundredths(), stockApplyRow(), stockContext(), active(), addMovement(), addStockItem(), copy(), fail() (+23 more)

### Community 99 - "Community 99"
Cohesion: 0.12
Nodes (26): allIds(), initialOpen(), Mark(), Node(), OrgChart(), ReportList(), Reports(), TONE_DOM (+18 more)

### Community 100 - "Community 100"
Cohesion: 0.14
Nodes (30): active(), celebrationProfile(), celebrationsFor(), checkNote(), clean(), COMING_DAYS, deleteWish(), editWish() (+22 more)

### Community 101 - "Community 101"
Cohesion: 0.14
Nodes (28): getExpense(), KINDS, active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy() (+20 more)

### Community 102 - "Community 102"
Cohesion: 0.18
Nodes (30): active(), card(), clip(), dateFrom(), DAYS, done(), firstName(), HR_CATEGORY (+22 more)

### Community 103 - "Community 103"
Cohesion: 0.11
Nodes (28): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+20 more)

### Community 104 - "Community 104"
Cohesion: 0.14
Nodes (30): BUDGET_MAX, closeRequisition(), decidedBy(), decidedRequisitions(), decideRequisition(), deleteDraft(), deptName(), DESCRIPTION_MAX (+22 more)

### Community 105 - "Community 105"
Cohesion: 0.15
Nodes (30): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+22 more)

### Community 106 - "Community 106"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 107 - "Community 107"
Cohesion: 0.14
Nodes (29): APPROVAL_KINDS, FIXED_KINDS, HR_KINDS, KIND_INFO, KIND_WORDS, SLA_DEFAULTS, active(), copy() (+21 more)

### Community 108 - "Community 108"
Cohesion: 0.14
Nodes (26): ADDABLE, Content(), day(), GROUPS, ImportDialog(), linkOf(), ListPanel(), Lists() (+18 more)

### Community 109 - "Community 109"
Cohesion: 0.24
Nodes (28): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+20 more)

### Community 110 - "Community 110"
Cohesion: 0.14
Nodes (28): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+20 more)

### Community 111 - "Community 111"
Cohesion: 0.18
Nodes (26): axisFormat(), niceScale(), colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, Swatch() (+18 more)

### Community 112 - "Community 112"
Cohesion: 0.11
Nodes (25): BULBS, BURSTS, CLOUDS, FestDeco(), FIELDS, HeroAurora(), hoursOf(), KITES (+17 more)

### Community 113 - "Community 113"
Cohesion: 0.12
Nodes (23): byDue(), Content(), dueWords(), QuickAdd(), Row(), sectionOf(), SECTIONS, Sections() (+15 more)

### Community 114 - "Community 114"
Cohesion: 0.11
Nodes (26): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, addDays(), at(), buildImport(), CONDITIONS (+18 more)

### Community 115 - "Community 115"
Cohesion: 0.14
Nodes (25): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DOMAIN_HUES (+17 more)

### Community 116 - "Community 116"
Cohesion: 0.18
Nodes (25): accentHexOf(), setAccent(), baseDark(), baseLight(), chartOrder(), contrast(), DARK, DEFAULT_ACCENT (+17 more)

### Community 117 - "Community 117"
Cohesion: 0.10
Nodes (8): initScrollHints(), edges(), revealPicked(), scan(), startTabStrips(), wire(), wired, ToastProvider()

### Community 118 - "Community 118"
Cohesion: 0.14
Nodes (26): initialsFrom(), BANNER, CelebrationBanner(), CelebrationsCard(), clock(), Confetti(), Face(), first() (+18 more)

### Community 119 - "Community 119"
Cohesion: 0.16
Nodes (26): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+18 more)

### Community 120 - "Community 120"
Cohesion: 0.12
Nodes (24): TEAM_ATTENDANCE, TONE_DOM, Attention(), clock12(), firstName(), greetingFor(), Hero(), Icon() (+16 more)

### Community 121 - "Community 121"
Cohesion: 0.18
Nodes (26): Calendar(), pad(), workingDaysAfter(), seedDays(), dates(), dayNumber(), dayOffChecker(), isoFromDayNumber() (+18 more)

### Community 122 - "Community 122"
Cohesion: 0.24
Nodes (25): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+17 more)

### Community 123 - "Community 123"
Cohesion: 0.15
Nodes (22): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+14 more)

### Community 124 - "Community 124"
Cohesion: 0.20
Nodes (23): active(), actorName(), areaOf(), auditCsv(), auditRows(), byName(), cleanAuditFilters(), CSV_COLS (+15 more)

### Community 125 - "Community 125"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 126 - "Community 126"
Cohesion: 0.16
Nodes (21): ERROR_WORDS, LANG_WORD, MIC_BLOCKED, norm(), noVoiceMessage(), offline(), pickVoice(), plain() (+13 more)

### Community 127 - "Community 127"
Cohesion: 0.20
Nodes (20): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), getOffices(), headOffice(), manager() (+12 more)

### Community 128 - "Community 128"
Cohesion: 0.21
Nodes (20): moveProblem(), offersOf(), applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope() (+12 more)

### Community 129 - "Community 129"
Cohesion: 0.10
Nodes (17): AREAS, AUDIT_LABEL, BAND_LABEL, LEAVE_BANDS, POLICY_TYPES, activeUsers(), byMonth(), dateFilters (+9 more)

### Community 130 - "Community 130"
Cohesion: 0.19
Nodes (19): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+11 more)

### Community 131 - "Community 131"
Cohesion: 0.17
Nodes (19): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), latin1 (+11 more)

### Community 132 - "Community 132"
Cohesion: 0.21
Nodes (18): sameEmail(), box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS, applicationOf() (+10 more)

### Community 133 - "Community 133"
Cohesion: 0.21
Nodes (17): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+9 more)

### Community 134 - "Community 134"
Cohesion: 0.20
Nodes (18): cache, clean(), DEFAULTS, emit(), getRaw(), key(), listeners, markNoticeSeen() (+10 more)

### Community 135 - "Community 135"
Cohesion: 0.24
Nodes (17): payNews(), setPref(), usePrefs(), recNews(), SearchOpener(), SIGN_OUT_ICON, applyTheme(), Bell() (+9 more)

### Community 136 - "Community 136"
Cohesion: 0.23
Nodes (17): ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost(), people() (+9 more)

### Community 137 - "Community 137"
Cohesion: 0.20
Nodes (17): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportFile() (+9 more)

### Community 138 - "Community 138"
Cohesion: 0.18
Nodes (16): shiftLossOfPay(), computePay(), FILING_SAMPLE, lastDay(), leap(), lossOfPayAmount(), lossOfPayDays(), monthlyTds() (+8 more)

### Community 139 - "Community 139"
Cohesion: 0.23
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 140 - "Community 140"
Cohesion: 0.16
Nodes (12): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+4 more)

### Community 141 - "Community 141"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 142 - "Community 142"
Cohesion: 0.27
Nodes (16): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+8 more)

### Community 143 - "Community 143"
Cohesion: 0.41
Nodes (16): ruleOn(), esiFor(), GRATUITY_YEARS, gratuityAccrualFor(), gratuityPayoutFor(), isIntern(), labourWelfareFor(), money() (+8 more)

### Community 144 - "Community 144"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 145 - "Community 145"
Cohesion: 0.31
Nodes (15): active(), BELL_MODES, companyOn(), eventOf(), eventsFor(), fail(), mayManageNotifications(), myNotifications() (+7 more)

### Community 146 - "Community 146"
Cohesion: 0.15
Nodes (9): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+1 more)

### Community 147 - "Community 147"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 148 - "Community 148"
Cohesion: 0.21
Nodes (13): chipFor(), COMPANY_ROW, fail(), festivalFor(), FESTIVALS, festivalThemes(), KNOWN, LEAD_DAYS (+5 more)

### Community 149 - "Community 149"
Cohesion: 0.22
Nodes (12): DEFAULTS, DENSITIES, MOTIONS, resetPrefs(), SIDEBAR_DEFAULTS, TEXT_SIZES, AppearancePanel(), motionWords() (+4 more)

### Community 150 - "Community 150"
Cohesion: 0.26
Nodes (12): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, read(), setWide(), storedChoice() (+4 more)

### Community 151 - "Community 151"
Cohesion: 0.26
Nodes (11): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+3 more)

### Community 152 - "Community 152"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 153 - "Community 153"
Cohesion: 0.25
Nodes (10): ASK_VERB, HINGLISH, PHRASES, RAISE_VERB, SAY, sentences(), toEnglish(), U() (+2 more)

### Community 154 - "Community 154"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 155 - "Community 155"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 156 - "Community 156"
Cohesion: 0.27
Nodes (9): CSV_LIMITS, decodeText(), RFC-4180, protectCell(), quote(), toCsv(), tooMany(), utf8() (+1 more)

### Community 157 - "Community 157"
Cohesion: 0.36
Nodes (7): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS, N_PATH

### Community 158 - "Community 158"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 159 - "Community 159"
Cohesion: 0.39
Nodes (7): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), store

### Community 160 - "Community 160"
Cohesion: 0.50
Nodes (7): addHistory(), copy(), empty(), ERRORS_KEPT, historyFor(), importedWithToken(), read()

### Community 161 - "Community 161"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 162 - "Community 162"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 165 - "Community 165"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1522 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 59` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 24`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 34`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 60`, `Community 61`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 75`, `Community 76`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 91`, `Community 92`, `Community 93`, `Community 95`, `Community 97`, `Community 98`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 105`, `Community 106`, `Community 107`, `Community 109`, `Community 110`, `Community 114`, `Community 119`, `Community 120`, `Community 121`, `Community 122`, `Community 123`, `Community 124`, `Community 125`, `Community 127`, `Community 128`, `Community 130`, `Community 132`, `Community 133`, `Community 136`, `Community 137`, `Community 140`, `Community 141`, `Community 142`, `Community 145`, `Community 146`, `Community 148`, `Community 160`?**
  _High betweenness centrality (0.153) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.017357910906298003 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 18` to `Community 130`, `Community 132`, `Community 5`, `Community 133`, `Community 7`, `Community 137`, `Community 140`, `Community 13`, `Community 142`, `Community 15`, `Community 145`, `Community 19`, `Community 148`, `Community 21`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 30`, `Community 32`, `Community 34`, `Community 39`, `Community 40`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 50`, `Community 56`, `Community 57`, `Community 58`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 68`, `Community 70`, `Community 72`, `Community 73`, `Community 75`, `Community 76`, `Community 81`, `Community 82`, `Community 83`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 92`, `Community 93`, `Community 94`, `Community 97`, `Community 98`, `Community 100`, `Community 101`, `Community 102`, `Community 104`, `Community 105`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 114`, `Community 122`, `Community 124`, `Community 125`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.020176924524750613 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 3` to `Community 0`, `Community 1`, `Community 2`, `Community 4`, `Community 5`, `Community 6`, `Community 133`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 136`, `Community 7`, `Community 14`, `Community 12`, `Community 16`, `Community 17`, `Community 21`, `Community 151`, `Community 25`, `Community 26`, `Community 27`, `Community 31`, `Community 36`, `Community 37`, `Community 38`, `Community 41`, `Community 48`, `Community 49`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 58`, `Community 63`, `Community 65`, `Community 66`, `Community 67`, `Community 69`, `Community 70`, `Community 77`, `Community 79`, `Community 81`, `Community 84`, `Community 87`, `Community 89`, `Community 91`, `Community 96`, `Community 99`, `Community 102`, `Community 113`, `Community 118`, `Community 120`, `Community 123`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.022461923807215286 - nodes in this community are weakly interconnected._