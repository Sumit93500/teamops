# Graph Report - officeos  (2026-12-16)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 7733 nodes · 39813 edges · 205 communities (202 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 567 edges (avg confidence: 0.85)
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
- Community 168
- Community 169
- Community 170
- Community 171
- Community 172
- Community 173
- Community 174
- Community 175
- Community 176
- Community 177
- Community 178
- Community 179
- Community 180
- Community 181
- Community 182
- Community 183
- Community 184
- Community 185
- Community 186
- Community 187
- Community 188
- Community 189
- Community 190
- Community 191
- Community 192
- Community 193
- Community 194
- Community 195
- Community 196
- Community 197
- Community 198
- Community 199
- Community 200
- Community 201
- Community 202
- Community 203

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 538 edges
2. `useSession()` - 533 edges
3. `useData()` - 414 edges
4. `formatDay()` - 350 edges
5. `useToast()` - 332 edges
6. `bump()` - 319 edges
7. `logEvent()` - 315 edges
8. `Card()` - 282 edges
9. `el()` - 261 edges
10. `pageUrl()` - 256 edges

## Surprising Connections (you probably didn't know these)
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `Cycles()` --indirect_call--> `deleteCycle()`  [INFERRED]
  app/src/pages/Performance.jsx → assets/js/data/perf-cycles.js
- `signedIn()` --calls--> `getCurrentUserId()`  [EXTRACTED]
  app/src/shell/cd1Access.js → assets/js/core/auth.js
- `signedIn()` --calls--> `getCurrentUserId()`  [EXTRACTED]
  app/src/shell/hd1Access.js → assets/js/core/auth.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (205 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.04
Nodes (171): NO_DATA, DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS (+163 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (162): EmptyState(), Segmented(), Person(), Card(), Pill(), useData(), Engagement(), TABS (+154 more)

### Community 2 - "Community 2"
Cohesion: 0.06
Nodes (156): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+148 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (93): getVersion(), subscribe(), tabTitle(), signOutNow(), useVersion(), About(), Content(), Details() (+85 more)

### Community 4 - "Community 4"
Cohesion: 0.06
Nodes (111): approverFor(), active(), cancelDayFix(), copy(), dayFixesVisibleTo(), dayFixProblem(), dayFixRole(), dayProblem() (+103 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (102): LAST, ResignationCard(), TONE, assetsHeldBy(), activeUser(), box(), changeTask(), CHECKLIST_KINDS (+94 more)

### Community 6 - "Community 6"
Cohesion: 0.06
Nodes (98): asFields(), asForm(), BLANK, Changes(), Content(), DepartmentDefaults(), MON_FIRST, NUM (+90 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (77): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), SHIFT_OVERRIDE_FLOW, CloseIcon(), DISCARD, focusables() (+69 more)

### Community 8 - "Community 8"
Cohesion: 0.06
Nodes (92): extraOfficesStart(), LIVE, MyPlacesCard(), personName(), PlaceSettingsCard(), REVIEW_FLOW, SELF_WORDS, TEMP_WORDS (+84 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (81): PAGE, ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock (+73 more)

### Community 10 - "Community 10"
Cohesion: 0.06
Nodes (82): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+74 more)

### Community 11 - "Community 11"
Cohesion: 0.07
Nodes (81): decider(), DecisionButtons(), useDecision(), approve(), submit(), VISIT_FLOW, VISIT_LOCATION_FLOW, Content() (+73 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (74): ATT_REQUESTS, ATTENDANCE_SOURCES, BUDGETS, BULK_ATTENDANCE, ENGAGEMENT, LETTERS, NOTIFICATIONS_ADMIN, PERFORMANCE (+66 more)

### Community 13 - "Community 13"
Cohesion: 0.07
Nodes (81): hasPermission(), checkInRefusal(), checkOutRefusal(), MODES, copy(), deviceLabel(), devicesFor(), deviceToken() (+73 more)

### Community 14 - "Community 14"
Cohesion: 0.08
Nodes (77): save(), audienceWords(), logEvent(), allEvents(), answersFor(), box, cancelEvent(), deleteEvent() (+69 more)

### Community 15 - "Community 15"
Cohesion: 0.09
Nodes (80): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+72 more)

### Community 16 - "Community 16"
Cohesion: 0.07
Nodes (74): load(), createdOnOf(), officeDayOf(), read(), recordCreated(), store(), actorWith(), addDepartment() (+66 more)

### Community 17 - "Community 17"
Cohesion: 0.08
Nodes (69): Content(), issuedOn(), IssueForm(), Letters(), VoidForm(), FLOW, WORDS, Icon() (+61 more)

### Community 18 - "Community 18"
Cohesion: 0.07
Nodes (64): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+56 more)

### Community 19 - "Community 19"
Cohesion: 0.13
Nodes (71): overridesOf(), permissionsOf(), isStockOnlyCategory(), active(), addComment(), addRequest(), adminCount(), approveRequest() (+63 more)

### Community 20 - "Community 20"
Cohesion: 0.10
Nodes (67): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+59 more)

### Community 21 - "Community 21"
Cohesion: 0.11
Nodes (66): goalSettingClosed(), goalSettingOpen(), goalWindow(), joined(), periodFor(), active(), addGoalComment(), addProgress() (+58 more)

### Community 22 - "Community 22"
Cohesion: 0.05
Nodes (60): ASSET_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, noteFree(), OVERTIME_FLOW, PROFILE_FLOW, SALARY_FLOW (+52 more)

### Community 23 - "Community 23"
Cohesion: 0.08
Nodes (60): Content(), GroupNames(), ReportCatalog(), whoWords(), PLAN_STATUS, openingScope(), active(), CATALOG_KINDS (+52 more)

### Community 24 - "Community 24"
Cohesion: 0.07
Nodes (62): asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys(), PASSED, render(), stat() (+54 more)

### Community 25 - "Community 25"
Cohesion: 0.08
Nodes (58): BADGE_TEXT, correctionTitle(), expenseTitle(), FromNode(), IT_TAB, MyRequests(), names(), stepsOf() (+50 more)

### Community 26 - "Community 26"
Cohesion: 0.12
Nodes (58): companyName(), addRow(), candidateFor(), check(), checkPerson(), duplicatesOf(), linkOpening(), LIVE_OFFER (+50 more)

### Community 27 - "Community 27"
Cohesion: 0.08
Nodes (53): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+45 more)

### Community 28 - "Community 28"
Cohesion: 0.08
Nodes (55): chainEvents(), decisionDate(), assetRequestDecisionsBy(), allRegularizations(), expenseDecisionsBy(), managesAnyone(), decidedBy(), salaryProposals() (+47 more)

### Community 29 - "Community 29"
Cohesion: 0.08
Nodes (54): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+46 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (46): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+38 more)

### Community 31 - "Community 31"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 32 - "Community 32"
Cohesion: 0.10
Nodes (56): accountOf(), b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure() (+48 more)

### Community 33 - "Community 33"
Cohesion: 0.09
Nodes (48): RequestTable(), EMPTY, Form(), ItNew(), permWords(), PERSONAL, TYPE_HELP, Content() (+40 more)

### Community 34 - "Community 34"
Cohesion: 0.10
Nodes (51): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), ctcFor() (+43 more)

### Community 35 - "Community 35"
Cohesion: 0.11
Nodes (53): ADV_TONE, advanceItem(), CLAIM_KINDS, ClaimExtras(), csv(), datesOf(), Flag(), STATE_TONE (+45 more)

### Community 36 - "Community 36"
Cohesion: 0.07
Nodes (53): movementEvent(), allAssetRequests(), allAssets(), assetsWithOpenReports(), assetTotals(), openReportOf(), ACTIONS, actionSelect (+45 more)

### Community 37 - "Community 37"
Cohesion: 0.16
Nodes (53): Content(), QuickAdd(), dueTasks(), active(), addWorkComment(), assigneeProblem(), can(), cancelWorkTask() (+45 more)

### Community 38 - "Community 38"
Cohesion: 0.09
Nodes (52): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+44 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (50): blank(), DelegationRow(), range(), scopeWords(), STATE_WORDS, active(), allDelegations(), APPROVAL_KINDS (+42 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (48): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+40 more)

### Community 41 - "Community 41"
Cohesion: 0.11
Nodes (49): blankRow(), empty(), Masked(), NUMERIC, ProfileRecord(), Rows(), RowsEditor(), Section() (+41 more)

### Community 42 - "Community 42"
Cohesion: 0.08
Nodes (51): shiftWords(), ApprovalsInbox(), assetTitle(), correctionTitle(), expenseTitle(), leaveTitle(), LOC_TAB, locationTitle() (+43 more)

### Community 43 - "Community 43"
Cohesion: 0.08
Nodes (40): ISSUES, anyDate(), pastDate(), textCol(), applyRow(), ATTENDANCE_CORRECTIONS_FORM, checkRow(), COLUMNS (+32 more)

### Community 44 - "Community 44"
Cohesion: 0.11
Nodes (46): fail(), absencesIn(), actorWith(), approveProblem(), approveRun(), awayThrough(), byName(), checkSalary() (+38 more)

### Community 45 - "Community 45"
Cohesion: 0.10
Nodes (43): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+35 more)

### Community 46 - "Community 46"
Cohesion: 0.08
Nodes (41): refreshPrefs(), subscribePrefs(), ABOUT, PoweredBy(), inRail(), RAIL, useMedia(), cache (+33 more)

### Community 47 - "Community 47"
Cohesion: 0.14
Nodes (46): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+38 more)

### Community 48 - "Community 48"
Cohesion: 0.11
Nodes (48): recentRow(), buildRow(), row(), shiftBadge(), visitBadge(), row(), actionsCell(), assetCell() (+40 more)

### Community 49 - "Community 49"
Cohesion: 0.11
Nodes (46): Candidates(), Content(), RecruitmentOpening(), route(), WORDS, ageDom(), OpeningRow(), StageBar() (+38 more)

### Community 50 - "Community 50"
Cohesion: 0.08
Nodes (44): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+36 more)

### Community 51 - "Community 51"
Cohesion: 0.13
Nodes (42): Application(), Candidate(), Content(), DONE, LIVE_OFFER, Candidates(), Content(), Offers() (+34 more)

### Community 52 - "Community 52"
Cohesion: 0.11
Nodes (44): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+36 more)

### Community 53 - "Community 53"
Cohesion: 0.12
Nodes (43): Interviews(), average(), InterviewItem(), OUTCOME_DOM, OutcomeDialog(), REC_DOM, Scale(), Scorecard() (+35 more)

### Community 54 - "Community 54"
Cohesion: 0.09
Nodes (43): changeFor(), stockStatus(), stockValue(), actorWith(), allMovements(), ASSET_REFERENCE, assets, assetsHeldByInactive() (+35 more)

### Community 55 - "Community 55"
Cohesion: 0.12
Nodes (41): asFields(), asForm(), dayList(), hrs(), MON_FIRST, PackForm(), packWords(), RATE_LABEL (+33 more)

### Community 56 - "Community 56"
Cohesion: 0.09
Nodes (42): CONDITION_BADGE, Content(), daysAway(), DeactivateDialog(), departmentName(), heldBy(), heldText(), LEAVE_SHORT (+34 more)

### Community 57 - "Community 57"
Cohesion: 0.12
Nodes (43): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays(), box() (+35 more)

### Community 58 - "Community 58"
Cohesion: 0.14
Nodes (43): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+35 more)

### Community 59 - "Community 59"
Cohesion: 0.07
Nodes (30): CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), onDay(), orDash(), PLACEHOLDER (+22 more)

### Community 60 - "Community 60"
Cohesion: 0.15
Nodes (41): FeedbackSection(), GiveDialog(), KIND_DOM, Piece(), VIEWS, box, companyValues(), ABOUT_MAX (+33 more)

### Community 61 - "Community 61"
Cohesion: 0.12
Nodes (41): mayManageEngagement(), weekOf(), allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey(), box (+33 more)

### Community 62 - "Community 62"
Cohesion: 0.12
Nodes (42): active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS, cadenceOf() (+34 more)

### Community 63 - "Community 63"
Cohesion: 0.10
Nodes (40): approvalItems(), claimItems(), cardLink(), STAGE_NAME, getRequest(), renderApprovals(), requestItem(), requestStatusText() (+32 more)

### Community 64 - "Community 64"
Cohesion: 0.11
Nodes (36): Kv(), ACTION, askWhom(), ChangeForm(), Content(), day(), HomeCard(), KIND_HINT (+28 more)

### Community 65 - "Community 65"
Cohesion: 0.15
Nodes (40): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+32 more)

### Community 66 - "Community 66"
Cohesion: 0.07
Nodes (39): renderBalanceCard(), attentionCount, attentionList, attentionNote(), dateInput, deptBars, deptDate, deptSelect (+31 more)

### Community 67 - "Community 67"
Cohesion: 0.18
Nodes (39): FundCard(), custodian(), active(), allFunds(), allVouchers(), askIfLow(), askTopup(), balanceOf() (+31 more)

### Community 68 - "Community 68"
Cohesion: 0.10
Nodes (37): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), leavePolicyOn(), LEAVE_TYPES (+29 more)

### Community 69 - "Community 69"
Cohesion: 0.08
Nodes (36): Content(), ItDashboard(), itDeskNumbers(), latest(), percentOf(), view(), text(), resetForRequest() (+28 more)

### Community 70 - "Community 70"
Cohesion: 0.10
Nodes (37): resetCompOff(), allOvertimeDecisions(), copy(), decideOvertime(), decideOvertimeItem(), fail(), mayDecideOvertime(), monthOvertime() (+29 more)

### Community 71 - "Community 71"
Cohesion: 0.15
Nodes (38): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+30 more)

### Community 72 - "Community 72"
Cohesion: 0.18
Nodes (36): active(), addComment(), addNote(), agentOnly(), assignTicket(), block(), CANNED_MAX, change() (+28 more)

### Community 73 - "Community 73"
Cohesion: 0.17
Nodes (35): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), choicesFor() (+27 more)

### Community 74 - "Community 74"
Cohesion: 0.09
Nodes (36): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+28 more)

### Community 75 - "Community 75"
Cohesion: 0.10
Nodes (31): FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace(), metres(), PLACE_ICON, PLACE_LABEL (+23 more)

### Community 76 - "Community 76"
Cohesion: 0.09
Nodes (30): Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+22 more)

### Community 77 - "Community 77"
Cohesion: 0.10
Nodes (35): previewRoute(), allItems(), assetsFor(), chainText(), clearError(), clearReportError(), FIELD, fillReplaces() (+27 more)

### Community 78 - "Community 78"
Cohesion: 0.08
Nodes (35): valuesOf(), renderChart(), renderHeadcount(), ASSET_VERB, assetApprovers(), assetOutcome(), balanceCard, barLook() (+27 more)

### Community 79 - "Community 79"
Cohesion: 0.09
Nodes (29): FAQ, Help(), ANNOUNCEMENTS, COMPLETE_DETAILS, HELP, IT_DASHBOARD, IT_LICENCES, IT_MINE (+21 more)

### Community 80 - "Community 80"
Cohesion: 0.12
Nodes (33): BalanceCard(), Balances(), BAR, HEADS, MyLeave(), getAllHolidays(), cancelLeave(), requestsFor() (+25 more)

### Community 81 - "Community 81"
Cohesion: 0.18
Nodes (34): AdvancesTab(), MoneyForm(), active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor() (+26 more)

### Community 82 - "Community 82"
Cohesion: 0.19
Nodes (33): audiencePeople(), audienceProblem(), inAudience(), officeId(), aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf() (+25 more)

### Community 83 - "Community 83"
Cohesion: 0.11
Nodes (30): bad(), byName(), COLUMNS, context(), EMPLOYEES_FORM, example(), lower(), maySensitive() (+22 more)

### Community 84 - "Community 84"
Cohesion: 0.09
Nodes (34): correctionRow(), correctionTitle(), activity, approvalItem(), approvalsList, approvalsMeta, chart, leaveNote (+26 more)

### Community 85 - "Community 85"
Cohesion: 0.09
Nodes (34): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+26 more)

### Community 86 - "Community 86"
Cohesion: 0.13
Nodes (31): DocFile(), getExpense(), KINDS, readBytes(), sha256Hex(), active(), allFileMeta(), audit() (+23 more)

### Community 87 - "Community 87"
Cohesion: 0.13
Nodes (33): applied(), approverMustPay(), at(), auto(), averageProcessingDays(), blank(), by(), canPay() (+25 more)

### Community 88 - "Community 88"
Cohesion: 0.14
Nodes (32): application(), candidatesFor(), retentionOf(), view(), interviewsFor(), mayRecordOutcome(), maySeeInterview(), box() (+24 more)

### Community 89 - "Community 89"
Cohesion: 0.11
Nodes (32): actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog(), deleteBtn, departmentName(), emptyCard() (+24 more)

### Community 90 - "Community 90"
Cohesion: 0.15
Nodes (30): corrRoute(), expRoute(), handedOnFor(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem(), waitingItems() (+22 more)

### Community 91 - "Community 91"
Cohesion: 0.12
Nodes (32): skippedEntry(), applied(), applyLeave(), approvalChainFor(), approvalChainText(), at(), balanceFor(), byManager() (+24 more)

### Community 92 - "Community 92"
Cohesion: 0.10
Nodes (32): calendarCard, cellLook(), clearErrors(), field(), FIELDS, fixableIssue(), form, isOffOrEmpty() (+24 more)

### Community 93 - "Community 93"
Cohesion: 0.14
Nodes (28): signInAs(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage() (+20 more)

### Community 94 - "Community 94"
Cohesion: 0.12
Nodes (27): byDue(), dueWords(), MyTodo(), Row(), sectionOf(), SECTIONS, Sections(), STATUS_WORD (+19 more)

### Community 95 - "Community 95"
Cohesion: 0.17
Nodes (31): qtyHundredths(), stockApplyRow(), stockContext(), active(), addMovement(), addStockItem(), copy(), fail() (+23 more)

### Community 96 - "Community 96"
Cohesion: 0.11
Nodes (31): CATEGORY_KEYS, LOCATIONS, needsReorder(), stockBarPercent(), blankStock(), inventoryTotals(), reorderAlerts(), byCategory() (+23 more)

### Community 97 - "Community 97"
Cohesion: 0.11
Nodes (29): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+21 more)

### Community 98 - "Community 98"
Cohesion: 0.07
Nodes (31): activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, assetWhat(), chart, deptSelect (+23 more)

### Community 99 - "Community 99"
Cohesion: 0.13
Nodes (27): Tabs(), bytesOf(), CAT_DOM, CompanyTab(), Content(), Documents(), fileText(), ManageTab() (+19 more)

### Community 100 - "Community 100"
Cohesion: 0.12
Nodes (25): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), Avatar(), initialsOf() (+17 more)

### Community 101 - "Community 101"
Cohesion: 0.14
Nodes (30): getCurrentUserId(), allRows, buildRow(), byName(), changeButtons(), changesAtOnce(), closeIcon(), currentRows() (+22 more)

### Community 102 - "Community 102"
Cohesion: 0.16
Nodes (30): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+22 more)

### Community 103 - "Community 103"
Cohesion: 0.14
Nodes (28): n(), perfNews(), perfNewsCount(), reviewsDue(), AMOUNT_MAX, box(), cleanNumbers(), copy() (+20 more)

### Community 104 - "Community 104"
Cohesion: 0.14
Nodes (29): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+21 more)

### Community 105 - "Community 105"
Cohesion: 0.22
Nodes (28): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), policyLossOfPay(), policyLossOfPayFrom(), taxOn() (+20 more)

### Community 106 - "Community 106"
Cohesion: 0.14
Nodes (27): annualTax(), computePay(), FILING_SAMPLE, filingDates(), lastDay(), leap(), lossOfPayAmount(), lossOfPayDays() (+19 more)

### Community 107 - "Community 107"
Cohesion: 0.14
Nodes (27): NotBuilt(), alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel() (+19 more)

### Community 108 - "Community 108"
Cohesion: 0.12
Nodes (26): NO_DATA, NoData(), stampKey(), asDayFix(), cellLook(), DOW, EMPTY_FORM, FIELD_ID (+18 more)

### Community 109 - "Community 109"
Cohesion: 0.13
Nodes (26): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+18 more)

### Community 110 - "Community 110"
Cohesion: 0.13
Nodes (28): expenseSpendChart(), actionsCell(), claimsText(), decidableIds(), EMPTY, entryOf(), lastAt(), matches() (+20 more)

### Community 111 - "Community 111"
Cohesion: 0.17
Nodes (20): ok, getCurrentRole(), getCurrentUser(), getCurrentUserLabel(), getSession(), isSignedIn(), signOut(), currentPagePath() (+12 more)

### Community 112 - "Community 112"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 113 - "Community 113"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 114 - "Community 114"
Cohesion: 0.12
Nodes (26): headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el() (+18 more)

### Community 115 - "Community 115"
Cohesion: 0.10
Nodes (26): movementEvent(), clearError(), deptField, deptSelect, EMPTY, FIELD, fillDepartments(), fillItems() (+18 more)

### Community 116 - "Community 116"
Cohesion: 0.20
Nodes (22): Content(), MyNotifications(), Content(), NotificationSettings(), EventRow(), LockMark(), active(), BELL_MODES (+14 more)

### Community 117 - "Community 117"
Cohesion: 0.12
Nodes (24): attentionItems(), attentionNote(), emptyRow(), forSummary(), ICONS, isAbsent(), isMissing(), NO_RECORD (+16 more)

### Community 118 - "Community 118"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 119 - "Community 119"
Cohesion: 0.10
Nodes (25): ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, ASSET_TYPES, CATEGORIES, CONDITION_KEYS, CONDITIONS, LOCATION_KEYS (+17 more)

### Community 120 - "Community 120"
Cohesion: 0.14
Nodes (24): TEAM_ATTENDANCE, TONE_DOM, AnnouncementsCard(), Attention(), clock12(), DashFrame(), firstName(), greetingFor() (+16 more)

### Community 121 - "Community 121"
Cohesion: 0.16
Nodes (25): people(), alertText(), askedMonth, attendanceCheck(), checkItem(), dayOf(), monthLabel(), openAbsencesText() (+17 more)

### Community 122 - "Community 122"
Cohesion: 0.17
Nodes (25): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+17 more)

### Community 123 - "Community 123"
Cohesion: 0.17
Nodes (25): HR_KINDS, KIND_INFO, SLA_DEFAULTS, active(), copy(), currentRules(), defaultRules(), fail() (+17 more)

### Community 124 - "Community 124"
Cohesion: 0.16
Nodes (23): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive() (+15 more)

### Community 125 - "Community 125"
Cohesion: 0.16
Nodes (24): active(), box(), calendarItems(), calendarPeople(), calendarScopes(), calendarSettings(), dates(), fail() (+16 more)

### Community 126 - "Community 126"
Cohesion: 0.24
Nodes (25): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+17 more)

### Community 127 - "Community 127"
Cohesion: 0.22
Nodes (25): cycleFor(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX, copy() (+17 more)

### Community 128 - "Community 128"
Cohesion: 0.14
Nodes (23): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+15 more)

### Community 129 - "Community 129"
Cohesion: 0.12
Nodes (23): BONUS_DOM, ICON, Openings(), Recruitment(), REF_DOM, TABS, countsOf(), BONUS_DAYS (+15 more)

### Community 130 - "Community 130"
Cohesion: 0.18
Nodes (24): approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER, has(), letterResults(), MAX_EACH, pageResults() (+16 more)

### Community 131 - "Community 131"
Cohesion: 0.20
Nodes (24): active(), actorName(), areaOf(), auditCsv(), auditRows(), byName(), cleanAuditFilters(), fail() (+16 more)

### Community 132 - "Community 132"
Cohesion: 0.17
Nodes (22): Badge(), Icon(), PersonCell(), Ring(), StatCard(), StatStrip(), Stepper(), BarRows() (+14 more)

### Community 133 - "Community 133"
Cohesion: 0.17
Nodes (21): parts(), runRows(), showEmployerBox(), slipsFor(), withNewEngine(), approved(), listed(), missingMonthText() (+13 more)

### Community 134 - "Community 134"
Cohesion: 0.12
Nodes (22): itItem(), ox1Waiting(), shiftItem(), waitingCount(), waitingFor(), taskPage(), dashCounts(), EXIT_FLOW (+14 more)

### Community 135 - "Community 135"
Cohesion: 0.15
Nodes (21): assetWhat(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceNodes(), barLook() (+13 more)

### Community 136 - "Community 136"
Cohesion: 0.14
Nodes (22): Hit(), results(), SEARCH_ICON, SearchBox(), GROUPS, ADVANCE_STATUS, GOAL_STATUS, active() (+14 more)

### Community 137 - "Community 137"
Cohesion: 0.18
Nodes (20): NAV, OTHER_PAGES, canOpenPage(), can(), canAll(), canAny(), currentDataScope(), isManager() (+12 more)

### Community 138 - "Community 138"
Cohesion: 0.17
Nodes (23): active(), box(), clash(), clashWords(), cleanCompetencies(), COMPETENCY_MAX, copy(), CYCLE_STATUS (+15 more)

### Community 139 - "Community 139"
Cohesion: 0.24
Nodes (23): shiftIdOn(), active(), answerSwap(), cancelShiftChange(), check(), copy(), dayWords(), deciderFor() (+15 more)

### Community 140 - "Community 140"
Cohesion: 0.18
Nodes (23): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+15 more)

### Community 141 - "Community 141"
Cohesion: 0.14
Nodes (22): badgeOf(), EXPENSE_FLOW, Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses() (+14 more)

### Community 142 - "Community 142"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 143 - "Community 143"
Cohesion: 0.14
Nodes (22): actionsHead, arrowIcon(), byId(), decidedAt(), matches(), paginationEl, PILL_TAB, pills (+14 more)

### Community 144 - "Community 144"
Cohesion: 0.20
Nodes (21): Reason(), ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+13 more)

### Community 145 - "Community 145"
Cohesion: 0.16
Nodes (20): ColumnChart(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, emptyRow(), Icon(), ICONS (+12 more)

### Community 146 - "Community 146"
Cohesion: 0.21
Nodes (22): leaveWhat(), requestName(), activityText(), leaveRow(), HistoryRow(), cancelRequest(), steps(), requestWords() (+14 more)

### Community 147 - "Community 147"
Cohesion: 0.14
Nodes (19): ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, blankExtras(), CATEGORIES, CATEGORY_KEYS, chainFor() (+11 more)

### Community 148 - "Community 148"
Cohesion: 0.13
Nodes (21): LEAVE_POLICY, addBtn, calendarCard, dayCell(), defaultMonth(), FIELDS, fillYears(), form (+13 more)

### Community 149 - "Community 149"
Cohesion: 0.21
Nodes (20): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+12 more)

### Community 150 - "Community 150"
Cohesion: 0.13
Nodes (21): balanceTable, calendarCard, CAPPED, dayCell(), inView(), isOff(), month, outCard (+13 more)

### Community 151 - "Community 151"
Cohesion: 0.22
Nodes (20): slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label(), MessageRow() (+12 more)

### Community 152 - "Community 152"
Cohesion: 0.21
Nodes (19): issueLabel(), closeIcon(), correctionFlow, createDecisionFlow(), approve(), buildModal(), clearError(), openReject() (+11 more)

### Community 153 - "Community 153"
Cohesion: 0.25
Nodes (18): attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), headcountChart(), HOURS_DATA, hoursChart(), inventoryValueChart() (+10 more)

### Community 154 - "Community 154"
Cohesion: 0.22
Nodes (19): anniversary(), dayNo(), depreciation(), disposalFigures(), engine(), accRaw(), fullOn(), lifeYear() (+11 more)

### Community 155 - "Community 155"
Cohesion: 0.14
Nodes (19): amountInput, categorySelect, chainList, clearError(), currentAmount(), dateInput, FIELD, form (+11 more)

### Community 156 - "Community 156"
Cohesion: 0.20
Nodes (14): COMPANY, companyInitial(), PRODUCT, clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+6 more)

### Community 157 - "Community 157"
Cohesion: 0.19
Nodes (18): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+10 more)

### Community 158 - "Community 158"
Cohesion: 0.19
Nodes (17): applyPermissions(), allVendors(), VENDOR_STATUS_KEYS, renderRows(), byId(), contactLine(), matches(), renderTable() (+9 more)

### Community 159 - "Community 159"
Cohesion: 0.11
Nodes (17): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX, DATE_MIN, EMAIL, GSTIN, PHONE (+9 more)

### Community 160 - "Community 160"
Cohesion: 0.21
Nodes (18): allExpenses(), expenseTotals(), approvalsCard, claimsText(), claimText(), EVENT, people(), renderActivity() (+10 more)

### Community 161 - "Community 161"
Cohesion: 0.13
Nodes (6): NotPorted(), Rebuilding(), pageElement(), router, initScrollHints(), ToastProvider()

### Community 162 - "Community 162"
Cohesion: 0.20
Nodes (13): APP_ALSO, RequireRoute(), routeAccess(), ALL_PAGES, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage() (+5 more)

### Community 163 - "Community 163"
Cohesion: 0.21
Nodes (16): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+8 more)

### Community 164 - "Community 164"
Cohesion: 0.22
Nodes (17): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+9 more)

### Community 165 - "Community 165"
Cohesion: 0.27
Nodes (16): sentDay(), localDay(), pad(), applications(), base(), hiringFunnel(), offerAcceptance(), openings() (+8 more)

### Community 166 - "Community 166"
Cohesion: 0.16
Nodes (12): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+4 more)

### Community 167 - "Community 167"
Cohesion: 0.19
Nodes (16): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+8 more)

### Community 168 - "Community 168"
Cohesion: 0.21
Nodes (17): box(), copy(), dueDayFor(), getTicket(), helpdeskNoticesFor(), isAgent(), isOverdue(), maySee() (+9 more)

### Community 169 - "Community 169"
Cohesion: 0.32
Nodes (15): approveRunWithSnapshot(), approveSnapshotProblem(), fail(), key(), liveRows(), payForFinal(), prepareRunWithSnapshot(), usesNewRules() (+7 more)

### Community 170 - "Community 170"
Cohesion: 0.19
Nodes (14): monthSpan(), activityItems(), claimText(), EVENT, FinanceDashboard(), ICONS, monthlyRuns(), people() (+6 more)

### Community 171 - "Community 171"
Cohesion: 0.18
Nodes (13): CORRECTION_FLOW, OVERRIDE_FLOW, ASIDE, byId(), decidedAt(), recordedTime(), Regularization(), tabRequests() (+5 more)

### Community 172 - "Community 172"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 173 - "Community 173"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 174 - "Community 174"
Cohesion: 0.14
Nodes (9): MAX_QTY, ASSET_COLUMNS, assetApplyRow(), ASSETS_FORM, byName(), categoryOf(), STOCK_COLUMNS, STOCK_OPENING_FORM (+1 more)

### Community 175 - "Community 175"
Cohesion: 0.29
Nodes (13): unlockAccount(), fail(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem(), allUnlockRequests() (+5 more)

### Community 176 - "Community 176"
Cohesion: 0.22
Nodes (14): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+6 more)

### Community 177 - "Community 177"
Cohesion: 0.23
Nodes (13): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+5 more)

### Community 178 - "Community 178"
Cohesion: 0.24
Nodes (13): clearError(), showError(), submitAssign(), submitUpdate(), clearError(), field(), removeOne(), save() (+5 more)

### Community 179 - "Community 179"
Cohesion: 0.25
Nodes (12): Calendar(), CAPPED, DOW, Icon(), isOff(), pad(), person(), profileTo() (+4 more)

### Community 180 - "Community 180"
Cohesion: 0.23
Nodes (12): CheckIcon(), PendingSteps(), Step(), currentApproverName(), checkIcon(), HALF, MONTH_NAMES, MONTHS (+4 more)

### Community 181 - "Community 181"
Cohesion: 0.24
Nodes (12): depthInPages(), resolvePageLink(), resolveRootLink(), rootPrefix(), renderBadMonth(), GROUPS, moduleRow(), renderDetails() (+4 more)

### Community 182 - "Community 182"
Cohesion: 0.32
Nodes (14): monthFor(), dayNumber(), dayOffChecker(), isoFromDayNumber(), daysWorked(), lossOfPayDaysIn(), allRequests(), notTheirDays() (+6 more)

### Community 183 - "Community 183"
Cohesion: 0.26
Nodes (13): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), latin1 (+5 more)

### Community 184 - "Community 184"
Cohesion: 0.29
Nodes (13): cellText(), COLUMNS, csvText(), exportStatsAsCsv(), exportTableAsCsv(), initExports(), isDataColumn(), isHidden() (+5 more)

### Community 185 - "Community 185"
Cohesion: 0.35
Nodes (11): initialsOf(), allIds(), initialOpen(), Mark(), Node(), OrgChart(), byName(), MAX_LEVELS (+3 more)

### Community 186 - "Community 186"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 187 - "Community 187"
Cohesion: 0.44
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 188 - "Community 188"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 189 - "Community 189"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 190 - "Community 190"
Cohesion: 0.36
Nodes (9): praiseHiders(), monthOf(), mostAppreciated(), myPraise(), pad(), TOP, wallMonths(), wallPraise() (+1 more)

### Community 191 - "Community 191"
Cohesion: 0.27
Nodes (9): assetRequestFlow, assetRequestSteps(), BADGE, describeRequest(), lastEntry(), names(), onDay(), openCloseModal (+1 more)

### Community 192 - "Community 192"
Cohesion: 0.31
Nodes (8): ATTENDANCE_RULES, BADGE, checkInBy(), ISSUE_LABEL, offNote(), pad(), presentNote(), percent()

### Community 193 - "Community 193"
Cohesion: 0.33
Nodes (8): buildOption(), closeIcon(), iconButton(), renderSearch(), close(), draw(), setActive(), shutBox()

### Community 194 - "Community 194"
Cohesion: 0.38
Nodes (7): fixView(), lastNote(), shiftView(), waitingFor(), kindLabel(), kindOf(), timesText()

### Community 195 - "Community 195"
Cohesion: 0.40
Nodes (5): redirectToLanding(), clearError(), form, inputs, showError()

### Community 196 - "Community 196"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 197 - "Community 197"
Cohesion: 0.53
Nodes (5): belowHundred(), belowThousand(), ONES, rupeesInWords(), TENS

### Community 198 - "Community 198"
Cohesion: 0.60
Nodes (6): initRail(), close(), fit(), open(), inRail(), renderFooter()

### Community 201 - "Community 201"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 202 - "Community 202"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 203 - "Community 203"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1305 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 91` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 10`, `Community 11`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 28`, `Community 29`, `Community 30`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 39`, `Community 41`, `Community 42`, `Community 44`, `Community 47`, `Community 48`, `Community 50`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 90`, `Community 92`, `Community 93`, `Community 95`, `Community 97`, `Community 98`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 113`, `Community 116`, `Community 118`, `Community 120`, `Community 121`, `Community 122`, `Community 123`, `Community 124`, `Community 125`, `Community 126`, `Community 127`, `Community 128`, `Community 130`, `Community 131`, `Community 132`, `Community 133`, `Community 134`, `Community 135`, `Community 136`, `Community 138`, `Community 139`, `Community 140`, `Community 141`, `Community 142`, `Community 143`, `Community 144`, `Community 145`, `Community 146`, `Community 147`, `Community 148`, `Community 149`, `Community 150`, `Community 151`, `Community 153`, `Community 155`, `Community 160`, `Community 163`, `Community 166`, `Community 168`, `Community 170`, `Community 171`, `Community 175`, `Community 176`, `Community 177`, `Community 179`, `Community 180`, `Community 182`, `Community 189`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.03989181879648411 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 2` to `Community 0`, `Community 1`, `Community 129`, `Community 3`, `Community 132`, `Community 133`, `Community 6`, `Community 7`, `Community 135`, `Community 9`, `Community 10`, `Community 11`, `Community 136`, `Community 141`, `Community 8`, `Community 144`, `Community 145`, `Community 17`, `Community 147`, `Community 151`, `Community 23`, `Community 25`, `Community 5`, `Community 27`, `Community 156`, `Community 33`, `Community 161`, `Community 162`, `Community 34`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 170`, `Community 172`, `Community 171`, `Community 46`, `Community 47`, `Community 49`, `Community 35`, `Community 51`, `Community 179`, `Community 53`, `Community 55`, `Community 56`, `Community 185`, `Community 59`, `Community 60`, `Community 64`, `Community 68`, `Community 69`, `Community 75`, `Community 76`, `Community 79`, `Community 80`, `Community 81`, `Community 86`, `Community 93`, `Community 94`, `Community 99`, `Community 100`, `Community 101`, `Community 108`, `Community 111`, `Community 116`, `Community 117`, `Community 120`, `Community 122`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.046952482581131126 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 146` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 17`, `Community 18`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 28`, `Community 29`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 39`, `Community 41`, `Community 42`, `Community 44`, `Community 45`, `Community 47`, `Community 48`, `Community 49`, `Community 51`, `Community 53`, `Community 56`, `Community 59`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 69`, `Community 75`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 84`, `Community 89`, `Community 92`, `Community 93`, `Community 94`, `Community 98`, `Community 99`, `Community 101`, `Community 106`, `Community 107`, `Community 108`, `Community 110`, `Community 117`, `Community 119`, `Community 120`, `Community 121`, `Community 128`, `Community 129`, `Community 130`, `Community 132`, `Community 133`, `Community 134`, `Community 135`, `Community 140`, `Community 141`, `Community 143`, `Community 144`, `Community 145`, `Community 147`, `Community 148`, `Community 150`, `Community 151`, `Community 152`, `Community 160`, `Community 170`, `Community 171`, `Community 172`, `Community 178`, `Community 179`, `Community 180`, `Community 191`, `Community 194`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.060024529254743525 - nodes in this community are weakly interconnected._