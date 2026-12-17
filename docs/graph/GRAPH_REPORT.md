# Graph Report - officeos  (2026-12-17)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8181 nodes · 42521 edges · 153 communities (150 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 625 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 567 edges
2. `getUser()` - 558 edges
3. `useData()` - 438 edges
4. `formatDay()` - 360 edges
5. `logEvent()` - 349 edges
6. `useToast()` - 335 edges
7. `bump()` - 322 edges
8. `Card()` - 306 edges
9. `pageUrl()` - 269 edges
10. `el()` - 261 edges

## Surprising Connections (you probably didn't know these)
- `submit()` --indirect_call--> `note()`  [INFERRED]
  app/src/components/Decision.jsx → assets/js/data/visits.js
- `signedIn()` --calls--> `getCurrentUserId()`  [EXTRACTED]
  app/src/shell/cd1Access.js → assets/js/core/auth.js
- `signedIn()` --calls--> `getCurrentUserId()`  [EXTRACTED]
  app/src/shell/hd1Access.js → assets/js/core/auth.js
- `signedIn()` --calls--> `getCurrentUserId()`  [EXTRACTED]
  app/src/shell/ox1Access.js → assets/js/core/auth.js
- `signedIn()` --calls--> `getCurrentUserId()`  [EXTRACTED]
  app/src/shell/rc1Access.js → assets/js/core/auth.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (153 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (214): movementEvent(), summaryOfDays(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), expenseSpendChart(), headcountChart() (+206 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (173): StatCard(), StatStrip(), monthSpan(), ColumnChart(), NO_DATA, NoData(), CORRECTION_FLOW, OVERRIDE_FLOW (+165 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (182): assetWhat(), leaveWhat(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), barLook() (+174 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (158): EmptyState(), NO_DATA, Tabs(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect() (+150 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (158): balanceNodes(), allAssetRequests(), valuesOf(), expenseTotals(), filingDates(), payslipTotals(), activity, ACTIVITY_SOURCES (+150 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (157): described(), Field(), Input(), Select(), TextArea(), Modal(), bump(), useSession() (+149 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (147): applyPermissions(), previewRoute(), allVendors(), VENDOR_STATUS_KEYS, clearError(), form, showError(), amountInput (+139 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (131): PAGE, ATT_REQUESTS, ATTENDANCE_SOURCES, BUDGETS, BULK_ATTENDANCE, CALENDAR, CANDIDATE, COMPLETE_DETAILS (+123 more)

### Community 8 - "Community 8"
Cohesion: 0.07
Nodes (119): activePeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+111 more)

### Community 9 - "Community 9"
Cohesion: 0.06
Nodes (99): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+91 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (81): decider(), approve(), submit(), mayOpenTeamVisits(), mayOpenTeamTasks(), TASK_PAGES, ok, NAV (+73 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (92): setPref(), usePrefs(), recNews(), waitingCount(), ABOUT, initialsFrom(), inRail(), RAIL (+84 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (96): assetRequestDecisionsBy(), expenseDecisionsBy(), salaryProposals(), allCorrections, allLeave, asDecidedBy(), assetRow(), assetsDecided() (+88 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (92): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+84 more)

### Community 14 - "Community 14"
Cohesion: 0.08
Nodes (88): Person(), Card(), useData(), PersonCard(), Content(), Interviews(), Referrals(), CountDots() (+80 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (78): isStockOnlyCategory(), MAX_QTY, qtyHundredths(), ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext() (+70 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (87): ASSET_FLOW, DecisionButtons(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERTIME_FLOW, PROFILE_FLOW (+79 more)

### Community 17 - "Community 17"
Cohesion: 0.06
Nodes (69): initialsOf(), Switch(), getVersion(), listeners, subscribe(), useVersion(), ApprovalWorkflows(), changeWords() (+61 more)

### Community 18 - "Community 18"
Cohesion: 0.08
Nodes (92): MyGoals(), bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), GoalRow() (+84 more)

### Community 19 - "Community 19"
Cohesion: 0.07
Nodes (88): datesOf(), LIVE, MyPlacesCard(), PLACE_FLOW, placeRows(), REVIEW_FLOW, SELF_WORDS, TEMP_WORDS (+80 more)

### Community 20 - "Community 20"
Cohesion: 0.07
Nodes (83): DepartmentDefaults(), approverWords(), DayFixDialog(), described(), fieldError(), FIX_IDS, FIX_TONE, lastNote() (+75 more)

### Community 21 - "Community 21"
Cohesion: 0.08
Nodes (85): anotherSessionProblem(), applyCorrection(), asOpened(), attendance, byName(), chain, checkAgainstRecord(), checkIn() (+77 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (80): PersonCell(), decidedAt(), LeaveApprovals(), stageBadge(), STATS, TABS, attentionItems(), CAPPED (+72 more)

### Community 23 - "Community 23"
Cohesion: 0.04
Nodes (71): NotPorted(), AttendanceRequests(), BulkAttendance(), Documents(), ExitPlan(), Exits(), ExportData(), Content() (+63 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (81): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), Calendar(), pad() (+73 more)

### Community 25 - "Community 25"
Cohesion: 0.06
Nodes (73): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+65 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (78): DEMO, accountOf(), b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS (+70 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (77): checkOutRefusal(), MODES, copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES (+69 more)

### Community 28 - "Community 28"
Cohesion: 0.09
Nodes (70): paymentUrl(), payNews(), settlementUrl(), Content(), ICON, PayrollInputs(), TABS, Content() (+62 more)

### Community 29 - "Community 29"
Cohesion: 0.10
Nodes (78): active(), addAsset(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsHeldBy(), assetsNotReturned() (+70 more)

### Community 30 - "Community 30"
Cohesion: 0.07
Nodes (77): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+69 more)

### Community 31 - "Community 31"
Cohesion: 0.08
Nodes (68): advanceSource(), heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue(), PLAN_MONTHS_DEFAULT, PLAN_MONTHS_MAX (+60 more)

### Community 32 - "Community 32"
Cohesion: 0.10
Nodes (70): adjustRating(), badReason(), boxed(), calibrated(), calibrationHistory(), distributionOf(), fail(), finalRating() (+62 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (66): Icon(), Ring(), Stepper(), figuresOf(), lopOf(), parts(), runRows(), slipsFor() (+58 more)

### Community 34 - "Community 34"
Cohesion: 0.07
Nodes (69): newest(), oldest(), read(), when(), fixView(), noteEscalatedDecision(), active(), BULK_LEAVE_TYPES (+61 more)

### Community 35 - "Community 35"
Cohesion: 0.07
Nodes (64): Badge(), badgeOf(), NotBuilt(), Reason(), showEmployerBox(), slipTotals(), Designations, ROLE_ORDER (+56 more)

### Community 36 - "Community 36"
Cohesion: 0.08
Nodes (65): minutesSince(), approvedBy(), flag(), FLAG_LABELS, FLAG_TONES, overtimeFor(), overtimeForRange(), overtimeForWeek() (+57 more)

### Community 37 - "Community 37"
Cohesion: 0.07
Nodes (59): COMPANY, companyInitial(), PRODUCT, tabTitle(), signInAs(), signOutNow(), About(), Content() (+51 more)

### Community 38 - "Community 38"
Cohesion: 0.06
Nodes (62): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+54 more)

### Community 39 - "Community 39"
Cohesion: 0.09
Nodes (65): parseCsv(), active(), addEntry(), applyImport(), audit(), BAND_MAX, can(), changeEntry() (+57 more)

### Community 40 - "Community 40"
Cohesion: 0.07
Nodes (62): asFields(), asForm(), BLANK, MON_FIRST, NUM, ShiftForm(), correctionContext(), NIGHT_WINDOW_DEFAULT (+54 more)

### Community 41 - "Community 41"
Cohesion: 0.05
Nodes (62): allRegularizations(), actionsHead, arrowIcon(), byId(), decidedAt(), matches(), paginationEl, PILL_TAB (+54 more)

### Community 42 - "Community 42"
Cohesion: 0.09
Nodes (59): blankRow(), EditForm(), empty(), Masked(), NUMERIC, Rows(), RowsEditor(), Section() (+51 more)

### Community 43 - "Community 43"
Cohesion: 0.08
Nodes (61): BellReminders(), Icon(), ICONS, issuedOn(), JobHistoryCard(), LetterDialog(), LetterPaper(), MyLettersCard() (+53 more)

### Community 44 - "Community 44"
Cohesion: 0.08
Nodes (55): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), Avatar(), initialsOf() (+47 more)

### Community 45 - "Community 45"
Cohesion: 0.09
Nodes (55): Content(), itDeskNumbers(), latest(), percentOf(), RequestTable(), view(), EMPTY, permWords() (+47 more)

### Community 46 - "Community 46"
Cohesion: 0.11
Nodes (59): BLANK_COURSE, CAT_DOM, Catalogue(), Content(), Manage(), meta(), Mine(), Team() (+51 more)

### Community 47 - "Community 47"
Cohesion: 0.08
Nodes (58): blank(), DelegationCard(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range() (+50 more)

### Community 48 - "Community 48"
Cohesion: 0.07
Nodes (54): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+46 more)

### Community 49 - "Community 49"
Cohesion: 0.07
Nodes (56): KEY(), load(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), empty(), eventsFor() (+48 more)

### Community 50 - "Community 50"
Cohesion: 0.08
Nodes (54): itItem(), ox1Waiting(), shiftItem(), waitingFor(), planTaskItem(), activeUser(), box(), changeTask() (+46 more)

### Community 51 - "Community 51"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 52 - "Community 52"
Cohesion: 0.15
Nodes (55): Content(), QuickAdd(), dueTasks(), WorkDetail(), active(), addWorkComment(), assignablePeople(), assigneeProblem() (+47 more)

### Community 53 - "Community 53"
Cohesion: 0.09
Nodes (48): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+40 more)

### Community 54 - "Community 54"
Cohesion: 0.09
Nodes (49): DOM, MyOpenings(), Openings(), Content(), RecruitmentOpening(), route(), WORDS, ageDom() (+41 more)

### Community 55 - "Community 55"
Cohesion: 0.15
Nodes (49): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+41 more)

### Community 56 - "Community 56"
Cohesion: 0.11
Nodes (47): openAdvancesOf(), hrRoute(), copy(), iso(), itemsWaitingOf(), markPayNoticeRead(), BOXES, keepPay() (+39 more)

### Community 57 - "Community 57"
Cohesion: 0.13
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 58 - "Community 58"
Cohesion: 0.11
Nodes (48): change(), setRecoveryPlan(), skipMonth(), stopRecovery(), addRecommendedBonus(), bonusesFor(), bonusRange(), grossNow() (+40 more)

### Community 59 - "Community 59"
Cohesion: 0.10
Nodes (43): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+35 more)

### Community 60 - "Community 60"
Cohesion: 0.13
Nodes (47): noteFree(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit() (+39 more)

### Community 61 - "Community 61"
Cohesion: 0.13
Nodes (47): DOM, goalRow(), PlanBody(), PlanDialog(), PlanRows(), stateWords(), TONE, whenWords() (+39 more)

### Community 62 - "Community 62"
Cohesion: 0.13
Nodes (48): applyDueExits(), clean(), close(), completeExit(), completeExitProblem(), copy(), decidedExits(), decideExit() (+40 more)

### Community 63 - "Community 63"
Cohesion: 0.11
Nodes (45): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+37 more)

### Community 64 - "Community 64"
Cohesion: 0.11
Nodes (39): Pill(), CompleteCard(), Content(), Content(), EXIT_TONE, ICON, LIVE, planUrl() (+31 more)

### Community 65 - "Community 65"
Cohesion: 0.09
Nodes (41): Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+33 more)

### Community 66 - "Community 66"
Cohesion: 0.11
Nodes (44): FilesCard(), ICON, more(), PayDialog(), PaymentTab(), STATE_DOM, clean(), isMonth() (+36 more)

### Community 67 - "Community 67"
Cohesion: 0.10
Nodes (43): tripItem(), allLinks(), approvedOf(), box(), claimedOf(), claimsLinkedTo(), copy(), DONE_CLAIM (+35 more)

### Community 68 - "Community 68"
Cohesion: 0.10
Nodes (42): monthlyRuns(), byName(), salaryRows(), recordsStart(), actorWith(), awayThrough(), byName(), checkSalary() (+34 more)

### Community 69 - "Community 69"
Cohesion: 0.07
Nodes (31): CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), MyProfile(), onDay(), orDash() (+23 more)

### Community 70 - "Community 70"
Cohesion: 0.12
Nodes (43): save(), active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS (+35 more)

### Community 71 - "Community 71"
Cohesion: 0.11
Nodes (42): audiencePeople(), randomCode(), weekOf(), allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey() (+34 more)

### Community 72 - "Community 72"
Cohesion: 0.10
Nodes (41): Kv(), ACTION, askWhom(), ChangeForm(), Content(), day(), HomeCard(), KIND_HINT (+33 more)

### Community 73 - "Community 73"
Cohesion: 0.12
Nodes (37): Application(), Candidate(), Content(), DONE, LIVE_OFFER, Candidates(), ALL, Board() (+29 more)

### Community 74 - "Community 74"
Cohesion: 0.08
Nodes (37): demoPeople(), Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, SHORT (+29 more)

### Community 75 - "Community 75"
Cohesion: 0.08
Nodes (39): ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, BADGE, claimsText(), EMPTY, entryOf() (+31 more)

### Community 76 - "Community 76"
Cohesion: 0.10
Nodes (40): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), dayProblem() (+32 more)

### Community 77 - "Community 77"
Cohesion: 0.13
Nodes (42): companyName(), active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy() (+34 more)

### Community 78 - "Community 78"
Cohesion: 0.12
Nodes (39): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+31 more)

### Community 79 - "Community 79"
Cohesion: 0.14
Nodes (39): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), compareRegimes() (+31 more)

### Community 80 - "Community 80"
Cohesion: 0.09
Nodes (39): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX, DATE_MIN, EMAIL, GSTIN, percent() (+31 more)

### Community 81 - "Community 81"
Cohesion: 0.09
Nodes (34): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), Segmented(), CloseIcon(), DISCARD, focusables() (+26 more)

### Community 82 - "Community 82"
Cohesion: 0.09
Nodes (35): rangeFor(), Area(), AuditLog(), clock(), Content(), DOM, KindSelect(), LogCheck() (+27 more)

### Community 83 - "Community 83"
Cohesion: 0.13
Nodes (39): average(), InterviewItem(), OUTCOME_DOM, OutcomeDialog(), REC_DOM, Scale(), Scorecard(), Scorecards() (+31 more)

### Community 84 - "Community 84"
Cohesion: 0.09
Nodes (38): CSV_LIMITS, decodeText(), RFC-4180, quote(), toCsv(), tooMany(), utf8(), active() (+30 more)

### Community 85 - "Community 85"
Cohesion: 0.18
Nodes (39): addRow(), candidateFor(), check(), checkPerson(), duplicatesOf(), linkOpening(), LIVE_OFFER, log() (+31 more)

### Community 86 - "Community 86"
Cohesion: 0.10
Nodes (37): ADV_TONE, advanceRows(), CLAIM_KINDS, ClaimExtras(), csv(), datesOf(), Flag(), payBackWords() (+29 more)

### Community 87 - "Community 87"
Cohesion: 0.12
Nodes (38): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+30 more)

### Community 88 - "Community 88"
Cohesion: 0.15
Nodes (39): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+31 more)

### Community 89 - "Community 89"
Cohesion: 0.09
Nodes (29): ChangePassword(), Password(), GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick() (+21 more)

### Community 90 - "Community 90"
Cohesion: 0.12
Nodes (35): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+27 more)

### Community 91 - "Community 91"
Cohesion: 0.10
Nodes (37): allExpenses(), pendingFor(), renderWhoApproves(), actionsCell(), categoryCell(), claimsText(), decidableIds(), EMPTY (+29 more)

### Community 92 - "Community 92"
Cohesion: 0.11
Nodes (35): assetsFor(), actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog(), deleteBtn, departmentName() (+27 more)

### Community 93 - "Community 93"
Cohesion: 0.15
Nodes (35): getOffice(), application(), candidatesFor(), rawCandidate(), retentionOf(), view(), mayRecordOutcome(), CTC_MAX (+27 more)

### Community 94 - "Community 94"
Cohesion: 0.09
Nodes (31): ANNOUNCEMENTS, TEAM_TASKS, attentionItems(), dashPlan(), dashTiles(), LISTS, num(), plural() (+23 more)

### Community 95 - "Community 95"
Cohesion: 0.12
Nodes (29): Engagement(), TABS, ManageEvents(), Upcoming(), when(), PollCard(), Polls(), Results() (+21 more)

### Community 96 - "Community 96"
Cohesion: 0.14
Nodes (34): employmentAt(), employmentOn(), allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK (+26 more)

### Community 97 - "Community 97"
Cohesion: 0.16
Nodes (33): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), choicesFor() (+25 more)

### Community 98 - "Community 98"
Cohesion: 0.10
Nodes (34): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+26 more)

### Community 99 - "Community 99"
Cohesion: 0.11
Nodes (32): bellItem(), buildCard(), buildPanel(), cardState(), CHAIN_STAGE, closeApprovalCard(), closeBellPanel(), closeIcon() (+24 more)

### Community 100 - "Community 100"
Cohesion: 0.13
Nodes (33): firstStage(), nextStage(), applied(), approverMustPay(), at(), auto(), blank(), by() (+25 more)

### Community 101 - "Community 101"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 102 - "Community 102"
Cohesion: 0.16
Nodes (32): ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest(), fail(), FEEDBACK_KINDS (+24 more)

### Community 103 - "Community 103"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 104 - "Community 104"
Cohesion: 0.11
Nodes (26): OVERRIDABLE, buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 105 - "Community 105"
Cohesion: 0.11
Nodes (27): useDecision(), VISIT_FLOW, VISIT_LOCATION_FLOW, ChangeForm(), Content(), dates(), Requests(), TEMP_WORDS (+19 more)

### Community 106 - "Community 106"
Cohesion: 0.17
Nodes (30): audienceProblem(), saveEvent(), saveValues(), badText(), cleanText(), fail(), mayManageEngagement(), createPoll() (+22 more)

### Community 107 - "Community 107"
Cohesion: 0.11
Nodes (28): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+20 more)

### Community 108 - "Community 108"
Cohesion: 0.12
Nodes (28): n(), perfNews(), perfNewsCount(), plansToAcknowledge(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements() (+20 more)

### Community 109 - "Community 109"
Cohesion: 0.10
Nodes (24): active(), copy(), OPTIONS, optionWords(), SECTION_KEYS, SECTIONS, ascii(), checkFile() (+16 more)

### Community 110 - "Community 110"
Cohesion: 0.11
Nodes (27): BONUS_DOM, Candidates(), Content(), ICON, Interviews(), Openings(), Recruitment(), REF_DOM (+19 more)

### Community 111 - "Community 111"
Cohesion: 0.21
Nodes (28): calibrationBoard(), active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail() (+20 more)

### Community 112 - "Community 112"
Cohesion: 0.19
Nodes (28): employmentState(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals() (+20 more)

### Community 113 - "Community 113"
Cohesion: 0.15
Nodes (27): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+19 more)

### Community 114 - "Community 114"
Cohesion: 0.13
Nodes (25): BarRows(), DEDUCTIONS, ICONS, people(), returnToFile(), SLABS, TaxDeductions(), shiftLossOfPay() (+17 more)

### Community 115 - "Community 115"
Cohesion: 0.15
Nodes (27): ATTENDANCE_RULES, alertText(), askedMonth, attendanceCheck(), buildRow(), checkItem(), dayOf(), monthLabel() (+19 more)

### Community 116 - "Community 116"
Cohesion: 0.14
Nodes (27): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+19 more)

### Community 117 - "Community 117"
Cohesion: 0.18
Nodes (22): Mine(), monthWords(), Praise(), Recognition(), Wall(), box, companyValues(), DEFAULT_VALUES (+14 more)

### Community 118 - "Community 118"
Cohesion: 0.23
Nodes (26): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), allAdvances() (+18 more)

### Community 119 - "Community 119"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 120 - "Community 120"
Cohesion: 0.21
Nodes (26): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+18 more)

### Community 121 - "Community 121"
Cohesion: 0.17
Nodes (25): HR_KINDS, KIND_INFO, SLA_DEFAULTS, active(), copy(), currentRules(), defaultRules(), fail() (+17 more)

### Community 122 - "Community 122"
Cohesion: 0.18
Nodes (25): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), cleanAuditFilters() (+17 more)

### Community 123 - "Community 123"
Cohesion: 0.13
Nodes (24): activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el(), ensureOption() (+16 more)

### Community 124 - "Community 124"
Cohesion: 0.17
Nodes (22): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage(), isActive(), isHeldFor() (+14 more)

### Community 125 - "Community 125"
Cohesion: 0.15
Nodes (22): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+14 more)

### Community 126 - "Community 126"
Cohesion: 0.12
Nodes (19): byDue(), dueWords(), MyTodo(), Row(), sectionOf(), SECTIONS, Sections(), STATUS_WORD (+11 more)

### Community 127 - "Community 127"
Cohesion: 0.11
Nodes (9): initScrollHints(), Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg() (+1 more)

### Community 128 - "Community 128"
Cohesion: 0.20
Nodes (21): audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents(), cancelEvent() (+13 more)

### Community 129 - "Community 129"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 130 - "Community 130"
Cohesion: 0.19
Nodes (20): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+12 more)

### Community 131 - "Community 131"
Cohesion: 0.20
Nodes (16): bytesOf(), Content(), when(), capital(), MyTickets(), PRIORITY_TONE, STATUS_TONE, Suggestions() (+8 more)

### Community 132 - "Community 132"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 133 - "Community 133"
Cohesion: 0.20
Nodes (18): protectCell(), attr(), colName(), colOf(), dec(), directory(), ENT, esc() (+10 more)

### Community 134 - "Community 134"
Cohesion: 0.26
Nodes (17): scored(), box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS, applicationOf() (+9 more)

### Community 135 - "Community 135"
Cohesion: 0.28
Nodes (17): active(), box, closePoll(), dashboardPoll(), inPollAudience(), isOpenPoll(), mayClose(), MIN_VOTES (+9 more)

### Community 136 - "Community 136"
Cohesion: 0.21
Nodes (12): APP_ALSO, RequireRoute(), routeAccess(), ALL_PAGES, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage() (+4 more)

### Community 137 - "Community 137"
Cohesion: 0.24
Nodes (16): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+8 more)

### Community 138 - "Community 138"
Cohesion: 0.27
Nodes (16): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+8 more)

### Community 139 - "Community 139"
Cohesion: 0.29
Nodes (16): active(), BELL_MODES, bellMode(), companyOn(), eventOf(), eventsFor(), fail(), mayManageNotifications() (+8 more)

### Community 140 - "Community 140"
Cohesion: 0.41
Nodes (16): ruleOn(), esiFor(), GRATUITY_YEARS, gratuityAccrualFor(), gratuityPayoutFor(), isIntern(), labourWelfareFor(), money() (+8 more)

### Community 141 - "Community 141"
Cohesion: 0.26
Nodes (14): AnswerDialog(), Content(), FLOW, RecruitmentOffer(), steps(), WORDS, Decide(), ReasonDialog() (+6 more)

### Community 142 - "Community 142"
Cohesion: 0.20
Nodes (14): LIST_KEYS, listLabel(), maySeedPack(), bare(), buildSeedPack(), checkSeedPack(), countsOf(), DROP (+6 more)

### Community 143 - "Community 143"
Cohesion: 0.23
Nodes (13): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+5 more)

### Community 144 - "Community 144"
Cohesion: 0.35
Nodes (12): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+4 more)

### Community 145 - "Community 145"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 146 - "Community 146"
Cohesion: 0.33
Nodes (9): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+1 more)

### Community 147 - "Community 147"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 148 - "Community 148"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 149 - "Community 149"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1356 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 20` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 8`, `Community 9`, `Community 10`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 21`, `Community 22`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 49`, `Community 50`, `Community 52`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 72`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 82`, `Community 84`, `Community 86`, `Community 87`, `Community 88`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 96`, `Community 97`, `Community 98`, `Community 100`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 107`, `Community 108`, `Community 109`, `Community 111`, `Community 112`, `Community 113`, `Community 115`, `Community 116`, `Community 117`, `Community 118`, `Community 119`, `Community 120`, `Community 121`, `Community 122`, `Community 124`, `Community 125`, `Community 128`, `Community 129`, `Community 130`, `Community 134`, `Community 135`, `Community 138`, `Community 139`, `Community 143`, `Community 146`, `Community 147`?**
  _High betweenness centrality (0.144) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.02102017937219731 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 2` to `Community 0`, `Community 1`, `Community 3`, `Community 131`, `Community 5`, `Community 4`, `Community 6`, `Community 9`, `Community 11`, `Community 12`, `Community 141`, `Community 14`, `Community 16`, `Community 17`, `Community 146`, `Community 18`, `Community 20`, `Community 19`, `Community 22`, `Community 23`, `Community 25`, `Community 28`, `Community 33`, `Community 34`, `Community 35`, `Community 38`, `Community 40`, `Community 41`, `Community 42`, `Community 45`, `Community 46`, `Community 47`, `Community 54`, `Community 55`, `Community 57`, `Community 59`, `Community 64`, `Community 66`, `Community 69`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 79`, `Community 81`, `Community 82`, `Community 83`, `Community 86`, `Community 87`, `Community 88`, `Community 91`, `Community 92`, `Community 94`, `Community 99`, `Community 105`, `Community 110`, `Community 113`, `Community 114`, `Community 115`, `Community 126`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.028470701351423534 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 29` to `Community 128`, `Community 129`, `Community 130`, `Community 134`, `Community 135`, `Community 8`, `Community 9`, `Community 137`, `Community 138`, `Community 139`, `Community 13`, `Community 142`, `Community 15`, `Community 144`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 26`, `Community 27`, `Community 31`, `Community 32`, `Community 34`, `Community 39`, `Community 42`, `Community 43`, `Community 44`, `Community 46`, `Community 47`, `Community 49`, `Community 50`, `Community 52`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 65`, `Community 66`, `Community 67`, `Community 70`, `Community 71`, `Community 76`, `Community 77`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 93`, `Community 96`, `Community 97`, `Community 98`, `Community 102`, `Community 106`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 116`, `Community 117`, `Community 118`, `Community 119`, `Community 120`, `Community 121`, `Community 122`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.03012659580150633 - nodes in this community are weakly interconnected._