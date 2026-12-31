# Graph Report - officeos  (2027-01-01 02:11)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9664 nodes · 49684 edges · 169 communities (166 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 706 edges (avg confidence: 0.85)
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
- Community 166
- Community 167

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 632 edges
2. `getUser()` - 621 edges
3. `useData()` - 506 edges
4. `logEvent()` - 408 edges
5. `formatDay()` - 400 edges
6. `useToast()` - 364 edges
7. `bump()` - 352 edges
8. `pageUrl()` - 334 edges
9. `Card()` - 325 edges
10. `save()` - 288 edges

## Surprising Connections (you probably didn't know these)
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js
- `shiftName()` --calls--> `getShift()`  [EXTRACTED]
  app/src/ui/ApprovalCard.jsx → assets/js/data/shifts-store.js
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/Expenses.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js

## Import Cycles
- 2-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/AdminHome.jsx`
- 2-file cycle: `app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/DashFrame.jsx`
- 2-file cycle: `app/src/ui/tally-import.jsx -> app/src/ui/tally.jsx -> app/src/ui/tally-import.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 3-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/AdminHome.jsx`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (169 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (270): DeltaChip(), PersonCell(), Spark(), StatCard(), StatStrip(), ASSET_FLOW, CORRECTION_FLOW, DecisionButtons() (+262 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (252): useConfirm(), Segmented(), EmptyLine(), Kv(), Card(), DecisionLine(), StatusPill(), useData() (+244 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (258): assetWhat(), movementEvent(), applyPermissions(), allAssetRequests(), fulfilAssetRequest(), inventoryValueChart(), ASSET_STATUS_KEYS, ASSET_STATUSES (+250 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (215): contextFor(), Content(), EXIT_TONE, ICON, LIVE, planUrl(), VIEWS, AskNova() (+207 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (169): ConfirmContext, initialsOf(), ARROW, DISCARD, getVersion(), listeners, subscribe(), guardViewer() (+161 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (167): Badge(), CHIP_ARROW, Icon(), NO_DATA, Ring(), Stepper(), Tabs(), DateRange() (+159 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (179): described(), Field(), Input(), Select(), Switch(), TextArea(), CloseIcon(), focusables() (+171 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (168): statusPillEl(), row(), recentRow(), buildRow(), leaveRow(), ASIDE, byId(), decidedAt() (+160 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (164): ChartCard(), FlowArea(), labelText(), monthSpan(), emptyNode(), claimMoney(), activityItems(), AdminDashboard() (+156 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (139): COMPANY, PRODUCT, tabTitle(), signOutNow(), COPYRIGHT, refreshPrefs(), waitingCount(), clearNovaChat() (+131 more)

### Community 10 - "Community 10"
Cohesion: 0.03
Nodes (141): decider(), approve(), submit(), signedIn(), signedIn(), signedIn(), signedIn(), isManagerNow() (+133 more)

### Community 11 - "Community 11"
Cohesion: 0.05
Nodes (146): Content(), ICON, PayrollInputs(), piTab(), TABS, advancePast(), AdvancesPayTab(), BonusesTab() (+138 more)

### Community 12 - "Community 12"
Cohesion: 0.03
Nodes (141): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DONE_IS_APPROVED, ICON, MAP, MODULE_LABEL (+133 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (138): Appeals(), Board(), Calibration(), Distribution(), Reviewers(), Steps(), uniq(), n() (+130 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (136): average(), OUTCOME_DOM, OutcomeDialog(), REC_DOM, Scale(), Scorecard(), Scorecards(), ScoreDialog() (+128 more)

### Community 15 - "Community 15"
Cohesion: 0.07
Nodes (128): itDeskNumbers(), dashCounts(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS (+120 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (114): Card(), EmptyState(), MaybeLink(), ProgressBar(), Sparkline(), StatTile(), Steps(), Skeleton() (+106 more)

### Community 17 - "Community 17"
Cohesion: 0.03
Nodes (108): HeatGrid(), levelOf(), NO_DATA, cleanId(), TableDetached, AWAY_DEFAULT_M, AWAY_LABEL, awayOf() (+100 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (117): mondayOf(), anotherSessionProblem(), asOpened(), recordOf(), writeCompletedDay(), writeShiftCheckIn(), writeShiftCheckOut(), minutesSince() (+109 more)

### Community 19 - "Community 19"
Cohesion: 0.04
Nodes (105): salaryProposals(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys(), PASSED, render() (+97 more)

### Community 20 - "Community 20"
Cohesion: 0.05
Nodes (104): Controls(), Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults() (+96 more)

### Community 21 - "Community 21"
Cohesion: 0.06
Nodes (98): LIVE, MyPlacesCard(), PlaceSettingsCard(), REVIEW_FLOW, SELF_WORDS, TEMP_WORDS, tempWaitWords(), tempWords() (+90 more)

### Community 22 - "Community 22"
Cohesion: 0.05
Nodes (54): git(), escaped(), first_failure(), main(), one(), summary(), audit_kinds(), check() (+46 more)

### Community 23 - "Community 23"
Cohesion: 0.04
Nodes (94): clearError(), form, showError(), activeInput, addBtn, buildCard(), clearError(), codeInput (+86 more)

### Community 24 - "Community 24"
Cohesion: 0.05
Nodes (92): bankSet(), typed(), viewOf(), ageOn(), BANK_SET, bankSetProblem(), dobProblem(), FIELD (+84 more)

### Community 25 - "Community 25"
Cohesion: 0.04
Nodes (93): Clamp(), Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS (+85 more)

### Community 26 - "Community 26"
Cohesion: 0.05
Nodes (91): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+83 more)

### Community 27 - "Community 27"
Cohesion: 0.05
Nodes (95): BLANK_COURSE, CAT_DOM, Catalogue(), Content(), Learning(), Manage(), meta(), Mine() (+87 more)

### Community 28 - "Community 28"
Cohesion: 0.10
Nodes (90): addAsset(), ASSET_FIELDS, assetFields(), blankField(), completeDetails(), DEP_FIELDS, depFields(), DETAIL_FIELDS (+82 more)

### Community 29 - "Community 29"
Cohesion: 0.06
Nodes (87): monthFor(), createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay(), employmentPeriod(), isAppCreated() (+79 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (87): MoreText(), blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range() (+79 more)

### Community 31 - "Community 31"
Cohesion: 0.05
Nodes (75): rangeFor(), NumberOpen(), RowsSheet(), SkeletonRows(), decisionOf(), cellNode(), colsKey(), detachedRows() (+67 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (80): bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), GoalStatus(), HEALTH_DOM (+72 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (80): ALSO_FOR_MANAGERS, ROUTES, actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering() (+72 more)

### Community 34 - "Community 34"
Cohesion: 0.06
Nodes (77): Avatar(), AvatarStack(), Chip(), Icon(), Popover(), arrivals(), AXIS, chips() (+69 more)

### Community 35 - "Community 35"
Cohesion: 0.08
Nodes (77): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+69 more)

### Community 36 - "Community 36"
Cohesion: 0.06
Nodes (72): badgeOf(), Reason(), showEmployerBox(), slipsFor(), slipTotals(), amount(), approved(), financialYear() (+64 more)

### Community 37 - "Community 37"
Cohesion: 0.08
Nodes (70): parseCsv(), seedDesignationGrades(), seedGrades(), ABOUT, active(), addEntry(), applyImport(), audit() (+62 more)

### Community 38 - "Community 38"
Cohesion: 0.07
Nodes (61): figuresOf(), lopOf(), parts(), runRows(), withNewEngine(), alertText(), approverNames(), B() (+53 more)

### Community 39 - "Community 39"
Cohesion: 0.06
Nodes (51): MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), ASSETS_FORM, byName() (+43 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (64): itItem(), ox1Waiting(), shiftItem(), waitingFor(), plansWaitingFor(), onboardingTasksFor(), managerOf(), auditRequest() (+56 more)

### Community 41 - "Community 41"
Cohesion: 0.07
Nodes (55): Content(), latest(), RequestTable(), view(), Content(), ItRequest(), NEXT, payloadRows() (+47 more)

### Community 42 - "Community 42"
Cohesion: 0.10
Nodes (61): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+53 more)

### Community 43 - "Community 43"
Cohesion: 0.06
Nodes (58): active(), box(), calendarItems(), calendarPeople(), calendarScopes(), calendarSettings(), dates(), fail() (+50 more)

### Community 44 - "Community 44"
Cohesion: 0.09
Nodes (61): reviewCycle(), CountDots(), CYCLE_TONE, Cycles(), Mine(), MyGoals(), People(), Performance() (+53 more)

### Community 45 - "Community 45"
Cohesion: 0.09
Nodes (60): personName(), sentTo(), checkIn(), checkInRefusal(), checkOut(), checkOutRefusal(), stampFields(), copy() (+52 more)

### Community 46 - "Community 46"
Cohesion: 0.07
Nodes (56): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+48 more)

### Community 47 - "Community 47"
Cohesion: 0.11
Nodes (58): applyCorrection(), attendance, byName(), chain, checkAgainstRecord(), checkInPlan(), checkInWindow(), checkOutPlan() (+50 more)

### Community 48 - "Community 48"
Cohesion: 0.14
Nodes (58): Content(), QuickAdd(), dueTasks(), WorkDetail(), active(), addWorkComment(), assignablePeople(), assigneeProblem() (+50 more)

### Community 49 - "Community 49"
Cohesion: 0.10
Nodes (57): blankCycle(), blank(), AckButton(), DOM, goalRow(), MyPlans(), PersonPlans(), PlanBody() (+49 more)

### Community 50 - "Community 50"
Cohesion: 0.05
Nodes (42): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, ROLE_KEYS (+34 more)

### Community 51 - "Community 51"
Cohesion: 0.10
Nodes (58): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+50 more)

### Community 52 - "Community 52"
Cohesion: 0.08
Nodes (54): newest(), oldest(), read(), when(), approverWords(), DayFixDialog(), described(), fieldError() (+46 more)

### Community 53 - "Community 53"
Cohesion: 0.08
Nodes (55): sample(), SAMPLE_AT(), qtyHundredths(), stockApplyRow(), stockContext(), addDays(), at(), buildImport() (+47 more)

### Community 54 - "Community 54"
Cohesion: 0.07
Nodes (53): cell(), Content(), d(), preview(), BAND_NAME, bandChange(), bandText(), days() (+45 more)

### Community 55 - "Community 55"
Cohesion: 0.10
Nodes (52): SelfDoor(), Sheet(), DOM, Form(), ManagerAnswers(), Overall(), ReviewPage(), SelfSide() (+44 more)

### Community 56 - "Community 56"
Cohesion: 0.09
Nodes (54): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+46 more)

### Community 57 - "Community 57"
Cohesion: 0.11
Nodes (55): noticeActions(), copy(), iso(), itemsWaitingOf(), keepPay(), payBox(), addMonths(), blocked() (+47 more)

### Community 58 - "Community 58"
Cohesion: 0.09
Nodes (51): myBalances(), peopleMoves(), REQUEST_WORDS, peopleNow(), activeUser(), box(), changeTask(), CHECKLIST_KINDS (+43 more)

### Community 59 - "Community 59"
Cohesion: 0.13
Nodes (54): RKEY(), save(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem(), copy() (+46 more)

### Community 60 - "Community 60"
Cohesion: 0.10
Nodes (52): Bars(), blank(), CountTable(), DOM, Gauge(), ManageSurveys(), measure(), Question() (+44 more)

### Community 61 - "Community 61"
Cohesion: 0.12
Nodes (54): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+46 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (52): managerOneOnOnes(), AddLine(), CADENCE_OPTIONS, NewAction(), NEXT_DAYS, Notes(), OneOnOnes(), OneOnOneView() (+44 more)

### Community 63 - "Community 63"
Cohesion: 0.10
Nodes (52): advanceVoucher(), cancelsOf(), checkLedgers(), claimVouchers(), cleanName(), deductionItem(), earningItem(), fingerprint() (+44 more)

### Community 64 - "Community 64"
Cohesion: 0.08
Nodes (42): NotBuilt(), CompanyProfile(), DemoTools(), RESET_WORD, Designations, ROLE_ORDER, FestivalSettings(), nextDate() (+34 more)

### Community 65 - "Community 65"
Cohesion: 0.09
Nodes (45): applyRows(), compactRows(), key(), setCompactRows(), load(), empty(), eventsFor(), read() (+37 more)

### Community 66 - "Community 66"
Cohesion: 0.11
Nodes (48): ADV_TONE, advanceItem(), advanceRows(), AdvancesTab(), CLAIM_KINDS, csv(), payBackWords(), STATE_TONE (+40 more)

### Community 67 - "Community 67"
Cohesion: 0.15
Nodes (49): Content(), CountForm(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW (+41 more)

### Community 68 - "Community 68"
Cohesion: 0.09
Nodes (47): allEvents(), active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check(), fail() (+39 more)

### Community 69 - "Community 69"
Cohesion: 0.10
Nodes (45): Detail(), PolicyText(), ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active() (+37 more)

### Community 70 - "Community 70"
Cohesion: 0.10
Nodes (46): discardChanges(), discardHooks, isDirty(), listeners, subscribe(), useDirty(), cache, clearTabs() (+38 more)

### Community 71 - "Community 71"
Cohesion: 0.11
Nodes (46): datesOf(), tripDetails(), tripRows(), TripsTab(), getAdvance(), allLinks(), approvedOf(), box() (+38 more)

### Community 72 - "Community 72"
Cohesion: 0.09
Nodes (42): EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf(), RULE_LABEL (+34 more)

### Community 73 - "Community 73"
Cohesion: 0.10
Nodes (46): Openings(), ageDom(), countsOf(), OpeningDialog(), OpeningRow(), StageBar(), start(), EMPLOYMENT_TYPES (+38 more)

### Community 74 - "Community 74"
Cohesion: 0.11
Nodes (46): RecordChangeDialog(), active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays() (+38 more)

### Community 75 - "Community 75"
Cohesion: 0.11
Nodes (42): active(), DeclarationsReview(), MyDeclaration(), now(), STATUS, StatusPill(), holdsPayRulePermission(), active() (+34 more)

### Community 76 - "Community 76"
Cohesion: 0.09
Nodes (44): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), resetCompOff(), resetCompanyProfile() (+36 more)

### Community 77 - "Community 77"
Cohesion: 0.07
Nodes (42): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+34 more)

### Community 78 - "Community 78"
Cohesion: 0.11
Nodes (43): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+35 more)

### Community 79 - "Community 79"
Cohesion: 0.15
Nodes (41): AddDialog(), Admin360(), AnswerDialog(), AS, asWords(), ListsToApprove(), My360(), PeopleChips() (+33 more)

### Community 80 - "Community 80"
Cohesion: 0.11
Nodes (40): ApplyLeave(), balanceOn(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), BAR (+32 more)

### Community 81 - "Community 81"
Cohesion: 0.11
Nodes (39): AreaPlot, BarPlot, CHART_EMPTY, chartTable(), DonutList(), DonutListPlot, Frame(), hasValue() (+31 more)

### Community 82 - "Community 82"
Cohesion: 0.09
Nodes (40): skippedEntry(), decideRegularization(), resetHolidays(), applied(), applyLeave(), approvalChainFor(), at(), balanceFor() (+32 more)

### Community 83 - "Community 83"
Cohesion: 0.17
Nodes (41): dayText(), rangeText(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build() (+33 more)

### Community 84 - "Community 84"
Cohesion: 0.15
Nodes (37): AttendanceSources(), Content(), ImportDialog(), KIND_WORDS, plural(), SourceDialog(), active(), addSource() (+29 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (37): S, seedRecordPeople(), isMonth(), isPayFinance(), peopleOf(), approvedRun(), bankOf(), change() (+29 more)

### Community 86 - "Community 86"
Cohesion: 0.07
Nodes (36): attentionCount, attentionList, attentionNote(), dateInput, deptBars, deptDate, deptSelect, emptyRow() (+28 more)

### Community 87 - "Community 87"
Cohesion: 0.09
Nodes (33): firstName(), Hero(), accentChosen(), bannerState(), BULBS, BURSTS, CLOUDS, dayField() (+25 more)

### Community 88 - "Community 88"
Cohesion: 0.15
Nodes (32): Mine(), monthWords(), Praise(), Recognition(), Wall(), FeedbackSection(), KIND_DOM, Piece() (+24 more)

### Community 89 - "Community 89"
Cohesion: 0.11
Nodes (33): actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog(), deleteBtn, departmentName(), emptyCard() (+25 more)

### Community 90 - "Community 90"
Cohesion: 0.07
Nodes (9): ConfirmDialog(), ConfirmProvider(), initScrollHints(), edges(), revealPicked(), scan(), startTabStrips(), wire() (+1 more)

### Community 91 - "Community 91"
Cohesion: 0.10
Nodes (32): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+24 more)

### Community 92 - "Community 92"
Cohesion: 0.12
Nodes (32): wishNews(), celebrationFields(), active(), celebrationProfile(), celebrationsFor(), checkNote(), clean(), COMING_DAYS (+24 more)

### Community 93 - "Community 93"
Cohesion: 0.11
Nodes (30): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), TallySettings(), DepartmentsMatched(), FileField() (+22 more)

### Community 94 - "Community 94"
Cohesion: 0.10
Nodes (30): BONUS_DOM, ICON, REF_DOM, TABS, SOURCES, OFFER_STATUS, BONUS_DAYS, BONUS_STATE (+22 more)

### Community 95 - "Community 95"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 96 - "Community 96"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 97 - "Community 97"
Cohesion: 0.12
Nodes (32): amountText(), changesXml(), CLAIM_LEDGERS, claimItem(), EARNING, entryXml(), envelope(), flag() (+24 more)

### Community 98 - "Community 98"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 99 - "Community 99"
Cohesion: 0.13
Nodes (25): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+17 more)

### Community 100 - "Community 100"
Cohesion: 0.17
Nodes (30): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+22 more)

### Community 101 - "Community 101"
Cohesion: 0.11
Nodes (29): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+21 more)

### Community 102 - "Community 102"
Cohesion: 0.13
Nodes (30): sentDay(), daysIn(), localDay(), pad(), active(), actorName(), areaOf(), AREAS (+22 more)

### Community 103 - "Community 103"
Cohesion: 0.23
Nodes (30): ManageTab(), Readers(), aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion() (+22 more)

### Community 104 - "Community 104"
Cohesion: 0.14
Nodes (29): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+21 more)

### Community 105 - "Community 105"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 106 - "Community 106"
Cohesion: 0.17
Nodes (27): fillLegend(), lineLegend(), niceScale(), colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT (+19 more)

### Community 107 - "Community 107"
Cohesion: 0.16
Nodes (26): STATUS_OPTIONS, Content(), link(), NONE, TeamVisits(), ACTION_WORDS, Content(), inWords() (+18 more)

### Community 108 - "Community 108"
Cohesion: 0.16
Nodes (26): DOM, Item(), MySuggestions(), openFile(), sentWords(), TONE, boxOf(), nameOf() (+18 more)

### Community 109 - "Community 109"
Cohesion: 0.19
Nodes (28): employmentState(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals() (+20 more)

### Community 110 - "Community 110"
Cohesion: 0.13
Nodes (28): cleanText(), apart(), cell(), COMPARE_STATE, compareRows(), compareVouchers(), count(), CSV_HEADINGS (+20 more)

### Community 111 - "Community 111"
Cohesion: 0.16
Nodes (25): getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy(), fail() (+17 more)

### Community 112 - "Community 112"
Cohesion: 0.18
Nodes (25): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+17 more)

### Community 113 - "Community 113"
Cohesion: 0.15
Nodes (26): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+18 more)

### Community 114 - "Community 114"
Cohesion: 0.17
Nodes (26): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+18 more)

### Community 115 - "Community 115"
Cohesion: 0.14
Nodes (24): n(), perfNews(), perfNewsCount(), ABOUT_MAX, askForFeedback(), copy(), declineRequest(), fail() (+16 more)

### Community 116 - "Community 116"
Cohesion: 0.12
Nodes (23): rupeesFromPaise(), dayWords(), inrPaise(), LINE_COLUMNS, many(), RECON_COLUMNS, Sheet(), STATE_TONE (+15 more)

### Community 117 - "Community 117"
Cohesion: 0.11
Nodes (25): PAST_DAY_WINDOW, balanceList, chainList, clearError(), currentDays(), durationSelect, FIELD, form (+17 more)

### Community 118 - "Community 118"
Cohesion: 0.18
Nodes (23): payNews(), accentHexOf(), setAccent(), setPref(), usePrefs(), recNews(), parseHex(), SWATCHES (+15 more)

### Community 119 - "Community 119"
Cohesion: 0.16
Nodes (24): contentsText(), listWords(), active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES (+16 more)

### Community 120 - "Community 120"
Cohesion: 0.21
Nodes (21): ManageEvents(), audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box (+13 more)

### Community 121 - "Community 121"
Cohesion: 0.17
Nodes (20): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+12 more)

### Community 122 - "Community 122"
Cohesion: 0.19
Nodes (20): active(), appCounts(), appOf(), box(), checkSettings(), clean(), connectApp(), connectedApp() (+12 more)

### Community 123 - "Community 123"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 124 - "Community 124"
Cohesion: 0.13
Nodes (19): BUILD, COPYRIGHT_YEAR, LICENCE, OWNER, reportError(), startErrorLog(), who(), all() (+11 more)

### Community 125 - "Community 125"
Cohesion: 0.18
Nodes (21): ClaimExpense(), blankExtras(), ClaimExtras(), monthText(), keepClaimApproverName(), allMileage(), box(), clean() (+13 more)

### Community 126 - "Community 126"
Cohesion: 0.21
Nodes (21): dateValue(), moneyValue(), numberValue(), typeOf(), valueFor(), activeCount(), applyFilters(), cellText() (+13 more)

### Community 127 - "Community 127"
Cohesion: 0.13
Nodes (21): balanceTable, calendarCard, CAPPED, dayCell(), inView(), isOff(), month, outCard (+13 more)

### Community 128 - "Community 128"
Cohesion: 0.22
Nodes (19): acquireFileUrl(), releaseFileUrl(), useFileUrl(), ACCEPT, Attachment(), DocFile(), FilePicker(), ImageViewer() (+11 more)

### Community 129 - "Community 129"
Cohesion: 0.20
Nodes (18): IdleGuard(), getSession(), IDLE_DEFAULT, IDLE_MAX, IDLE_MIN, idleSignOut(), idleState(), isLeaving() (+10 more)

### Community 130 - "Community 130"
Cohesion: 0.26
Nodes (20): active(), mayManageEngagement(), box, closePoll(), createPoll(), dashboardPoll(), inPollAudience(), isOpenPoll() (+12 more)

### Community 131 - "Community 131"
Cohesion: 0.16
Nodes (20): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+12 more)

### Community 132 - "Community 132"
Cohesion: 0.19
Nodes (19): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+11 more)

### Community 133 - "Community 133"
Cohesion: 0.24
Nodes (18): baseDark(), baseLight(), chartOrder(), contrast(), DARK, derive(), hexToHsl(), hslToHex() (+10 more)

### Community 134 - "Community 134"
Cohesion: 0.19
Nodes (18): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+10 more)

### Community 135 - "Community 135"
Cohesion: 0.22
Nodes (19): mayAskCancel(), Calendar(), pad(), workingDaysAfter(), seedDays(), cleanAuditFilters(), logCheck(), plusDays() (+11 more)

### Community 136 - "Community 136"
Cohesion: 0.15
Nodes (15): maySeedPack(), bare(), buildSeedPack(), checkSeedPack(), countsOf(), DROP, FORBIDDEN, SEED_KIND (+7 more)

### Community 137 - "Community 137"
Cohesion: 0.15
Nodes (13): idleMinutes(), active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords() (+5 more)

### Community 138 - "Community 138"
Cohesion: 0.22
Nodes (17): closeOpen(), firstSessions(), openMore(), after(), blankSession(), closeSession(), daySummary(), gapMinutes() (+9 more)

### Community 139 - "Community 139"
Cohesion: 0.23
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 140 - "Community 140"
Cohesion: 0.25
Nodes (16): saveEvent(), box, companyValues(), DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN (+8 more)

### Community 141 - "Community 141"
Cohesion: 0.18
Nodes (16): chipFor(), COMPANY_ROW, fail(), festivalDays(), festivalFor(), FESTIVALS, festivalThemes(), KNOWN (+8 more)

### Community 142 - "Community 142"
Cohesion: 0.29
Nodes (16): active(), BELL_MODES, bellMode(), companyOn(), eventOf(), eventsFor(), fail(), mayManageNotifications() (+8 more)

### Community 143 - "Community 143"
Cohesion: 0.22
Nodes (13): companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage(), RAW (+5 more)

### Community 144 - "Community 144"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 145 - "Community 145"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 146 - "Community 146"
Cohesion: 0.27
Nodes (14): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+6 more)

### Community 147 - "Community 147"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 148 - "Community 148"
Cohesion: 0.22
Nodes (14): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+6 more)

### Community 149 - "Community 149"
Cohesion: 0.32
Nodes (14): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, fail(), key() (+6 more)

### Community 150 - "Community 150"
Cohesion: 0.16
Nodes (8): clearError(), form, role, save(), SAVED, showError(), STATUS, user

### Community 151 - "Community 151"
Cohesion: 0.25
Nodes (13): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, personKey(), read(), setWide() (+5 more)

### Community 152 - "Community 152"
Cohesion: 0.20
Nodes (13): ASK_VERB, HINGLISH, inLang(), PHRASES, RAISE_VERB, SAY, sentences(), toEnglish() (+5 more)

### Community 153 - "Community 153"
Cohesion: 0.21
Nodes (6): CrashForTests(), ErrorBoundary, DEMO, DEMO_IT_PERSON, demoItPerson(), ensureDemoItPerson()

### Community 154 - "Community 154"
Cohesion: 0.35
Nodes (12): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+4 more)

### Community 155 - "Community 155"
Cohesion: 0.36
Nodes (10): askTour(), clearTourAsk(), HOME, key(), markTourSeen(), shownBox(), Tour(), tourAsked() (+2 more)

### Community 156 - "Community 156"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 157 - "Community 157"
Cohesion: 0.27
Nodes (9): DEFAULT_ACCENT, ON_ACCENT_FALLBACK, drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS (+1 more)

### Community 158 - "Community 158"
Cohesion: 0.31
Nodes (9): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+1 more)

### Community 159 - "Community 159"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 160 - "Community 160"
Cohesion: 0.44
Nodes (7): ColumnsButton(), ExportMenu(), Field(), FiltersButton(), FORMATS, Icon(), usePop()

### Community 161 - "Community 161"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 162 - "Community 162"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 163 - "Community 163"
Cohesion: 0.57
Nodes (6): CountUp(), motionMs(), motionOn(), partway(), useExit(), ToastProvider()

### Community 164 - "Community 164"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 165 - "Community 165"
Cohesion: 0.60
Nodes (4): allMail(), empty(), links, read()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1629 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 45` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 71`, `Community 72`, `Community 74`, `Community 75`, `Community 76`, `Community 78`, `Community 79`, `Community 80`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 88`, `Community 89`, `Community 92`, `Community 96`, `Community 98`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 107`, `Community 108`, `Community 109`, `Community 111`, `Community 112`, `Community 113`, `Community 114`, `Community 115`, `Community 117`, `Community 118`, `Community 119`, `Community 121`, `Community 122`, `Community 123`, `Community 125`, `Community 127`, `Community 130`, `Community 132`, `Community 137`, `Community 141`, `Community 142`, `Community 146`, `Community 148`, `Community 149`, `Community 150`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.019448753132084478 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 1` to `Community 0`, `Community 129`, `Community 128`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 143`, `Community 144`, `Community 16`, `Community 17`, `Community 15`, `Community 20`, `Community 21`, `Community 25`, `Community 27`, `Community 155`, `Community 158`, `Community 31`, `Community 160`, `Community 30`, `Community 34`, `Community 35`, `Community 36`, `Community 32`, `Community 38`, `Community 41`, `Community 42`, `Community 44`, `Community 46`, `Community 48`, `Community 49`, `Community 52`, `Community 54`, `Community 55`, `Community 60`, `Community 62`, `Community 64`, `Community 66`, `Community 67`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 79`, `Community 80`, `Community 84`, `Community 87`, `Community 88`, `Community 93`, `Community 94`, `Community 103`, `Community 107`, `Community 108`, `Community 112`, `Community 116`, `Community 118`, `Community 120`, `Community 125`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.0282930769036622 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 1` to `Community 0`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 10`, `Community 11`, `Community 12`, `Community 14`, `Community 144`, `Community 17`, `Community 16`, `Community 19`, `Community 20`, `Community 21`, `Community 23`, `Community 25`, `Community 26`, `Community 27`, `Community 153`, `Community 29`, `Community 158`, `Community 31`, `Community 30`, `Community 32`, `Community 34`, `Community 35`, `Community 36`, `Community 38`, `Community 41`, `Community 42`, `Community 44`, `Community 52`, `Community 54`, `Community 55`, `Community 61`, `Community 64`, `Community 66`, `Community 67`, `Community 71`, `Community 75`, `Community 80`, `Community 81`, `Community 84`, `Community 86`, `Community 87`, `Community 89`, `Community 93`, `Community 94`, `Community 103`, `Community 104`, `Community 107`, `Community 116`, `Community 125`, `Community 127`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.018174308137133416 - nodes in this community are weakly interconnected._