# Graph Report - officeos  (2026-12-18)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8182 nodes · 42522 edges · 169 communities (166 shown, 3 thin omitted)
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
- `assetWhat()` --calls--> `assetTypeLabel()`  [EXTRACTED]
  app/src/pages/AdminDashboard.jsx → assets/js/ui/inventory-view.js
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `monthYear()` --calls--> `monthName()`  [EXTRACTED]
  app/src/ui/leaveband.jsx → assets/js/ui/leave-view.js
- `addSource()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/attendance-sources.js → app/src/shell/navFolds.js
- `applyImport()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/attendance-sources.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (169 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (240): movementEvent(), CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage(), isActive() (+232 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (177): Badge(), Stepper(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton() (+169 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (197): CORRECTION_FLOW, approvalItems(), row(), buildRow(), leaveRow(), ASIDE, byId(), decidedAt() (+189 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (174): BarRows(), ColumnChart(), NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText() (+166 more)

### Community 4 - "Community 4"
Cohesion: 0.05
Nodes (179): described(), Field(), Input(), Select(), TextArea(), Modal(), bump(), useAction() (+171 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (173): PersonCell(), LEAVE_FLOW, leaveWhat(), requestName(), updateNodes(), activityNodes(), activityText(), CardTitle() (+165 more)

### Community 6 - "Community 6"
Cohesion: 0.05
Nodes (150): Person(), Switch(), Card(), Pill(), useData(), Engagement(), TABS, blankCycle() (+142 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (126): Segmented(), Table(), Application(), Candidate(), Content(), DONE, LIVE_OFFER, DOM (+118 more)

### Community 8 - "Community 8"
Cohesion: 0.04
Nodes (121): EmptyState(), Icon(), Ring(), Tabs(), PageHeader(), Content(), CompleteCard(), Content() (+113 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (135): Content(), PayrollInputs(), advancePast(), ICON, ITEM_DOM, months(), PF_DOM, planWords() (+127 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (130): StatCard(), StatStrip(), monthSpan(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, assetWhat() (+122 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (115): ActionsCell(), changesAtOnce(), editBlocked(), bellWhat(), itRows(), getCurrentUserId(), getAllHolidays(), LEAVE_POLICY (+107 more)

### Community 12 - "Community 12"
Cohesion: 0.04
Nodes (118): DecisionButtons(), Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS (+110 more)

### Community 13 - "Community 13"
Cohesion: 0.04
Nodes (96): ok, NAV, OTHER_PAGES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel(), getSession(), isSignedIn() (+88 more)

### Community 14 - "Community 14"
Cohesion: 0.04
Nodes (106): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), defaultMonth(), DOW (+98 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (97): chainEvents(), assetRequestDecisionsBy(), expenseDecisionsBy(), managesAnyone(), chainEvents(), allCorrections, allLeave, asDecidedBy() (+89 more)

### Community 16 - "Community 16"
Cohesion: 0.07
Nodes (93): ADV_TONE, advanceItem(), advanceRows(), AdvancesTab(), CLAIM_KINDS, ClaimExtras(), csv(), datesOf() (+85 more)

### Community 17 - "Community 17"
Cohesion: 0.06
Nodes (90): dayProblem(), MODES, recordsStart(), applyRow(), checkRow(), lowerFirst(), shiftDayOf(), NIGHT_WINDOW_DEFAULT (+82 more)

### Community 18 - "Community 18"
Cohesion: 0.07
Nodes (89): skippedEntry(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain (+81 more)

### Community 19 - "Community 19"
Cohesion: 0.05
Nodes (81): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), Kv(), CloseIcon(), DISCARD, focusables() (+73 more)

### Community 20 - "Community 20"
Cohesion: 0.07
Nodes (84): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+76 more)

### Community 21 - "Community 21"
Cohesion: 0.04
Nodes (75): ASSET_FLOW, decider(), EXPENSE_FLOW, IT_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW, PROFILE_FLOW (+67 more)

### Community 22 - "Community 22"
Cohesion: 0.07
Nodes (73): monthlyRuns(), byName(), salaryRows(), CAP(), DAY_STATUS, DURATION, hours2(), iso() (+65 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (55): NotBuilt(), getVersion(), listeners, subscribe(), PRODUCT, useVersion(), ChangePassword(), Password() (+47 more)

### Community 24 - "Community 24"
Cohesion: 0.05
Nodes (63): APPEARANCE, ATTENDANCE_SOURCES, CALENDAR, DIRECTORY, ENGAGEMENT, LETTERS, MY_NOTIFICATIONS, NOTIFICATIONS_ADMIN (+55 more)

### Community 25 - "Community 25"
Cohesion: 0.10
Nodes (74): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetsNotReturned(), assignmentHistory() (+66 more)

### Community 26 - "Community 26"
Cohesion: 0.13
Nodes (70): overridesOf(), permissionsOf(), active(), addComment(), addRequest(), adminCount(), approveRequest(), assigneeOnly() (+62 more)

### Community 27 - "Community 27"
Cohesion: 0.10
Nodes (66): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+58 more)

### Community 28 - "Community 28"
Cohesion: 0.11
Nodes (66): goalSettingClosed(), goalSettingOpen(), goalWindow(), joined(), periodFor(), active(), addGoalComment(), addProgress() (+58 more)

### Community 29 - "Community 29"
Cohesion: 0.08
Nodes (64): active(), addEntry(), applyImport(), audit(), BAND_MAX, can(), changeEntry(), checkChange() (+56 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (48): ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), ASSETS_FORM, byName(), categoryOf(), pastDate() (+40 more)

### Community 31 - "Community 31"
Cohesion: 0.05
Nodes (49): initialsOf(), Content(), IDS, MARK_WORDS, OUTCOME, plural(), RANK, allIds() (+41 more)

### Community 32 - "Community 32"
Cohesion: 0.07
Nodes (56): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+48 more)

### Community 33 - "Community 33"
Cohesion: 0.08
Nodes (56): newest(), oldest(), read(), when(), approverWords(), DayFixDialog(), described(), fieldError() (+48 more)

### Community 34 - "Community 34"
Cohesion: 0.09
Nodes (55): localDay(), addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr() (+47 more)

### Community 35 - "Community 35"
Cohesion: 0.09
Nodes (50): NO_DATA, useDecision(), Content(), MyVisits(), NONE, STATUS_OPTIONS, asFields(), asForm() (+42 more)

### Community 36 - "Community 36"
Cohesion: 0.11
Nodes (58): flagSessions(), isHomeEligible(), mayManagePlaces(), temporaryMaxDays(), active(), allPlaceChanges(), ARM_DAYS, armedFor() (+50 more)

### Community 37 - "Community 37"
Cohesion: 0.10
Nodes (55): Icon(), ICONS, issuedOn(), JobHistoryCard(), RecordChangeDialog(), RULE_ICON, RULE_TONE, STATE (+47 more)

### Community 38 - "Community 38"
Cohesion: 0.11
Nodes (56): LAST, ResignationCard(), TONE, applyDueExits(), clean(), close(), completeExit(), completeExitProblem() (+48 more)

### Community 39 - "Community 39"
Cohesion: 0.10
Nodes (54): saveEvent(), box, DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, active() (+46 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 41 - "Community 41"
Cohesion: 0.10
Nodes (51): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), ctcFor() (+43 more)

### Community 42 - "Community 42"
Cohesion: 0.07
Nodes (53): shiftWords(), assetTitle(), correctionTitle(), decisionDate(), expenseTitle(), leaveTitle(), LOC_TAB, locationTitle() (+45 more)

### Community 43 - "Community 43"
Cohesion: 0.08
Nodes (43): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), bytesOf(), CAT_DOM (+35 more)

### Community 44 - "Community 44"
Cohesion: 0.15
Nodes (53): dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy() (+45 more)

### Community 45 - "Community 45"
Cohesion: 0.09
Nodes (48): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+40 more)

### Community 46 - "Community 46"
Cohesion: 0.14
Nodes (50): Content(), CountForm(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW (+42 more)

### Community 47 - "Community 47"
Cohesion: 0.09
Nodes (50): assetsHeldBy(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy() (+42 more)

### Community 48 - "Community 48"
Cohesion: 0.09
Nodes (49): PAY_STATE, openingScope(), active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check() (+41 more)

### Community 49 - "Community 49"
Cohesion: 0.12
Nodes (49): noteFree(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit() (+41 more)

### Community 50 - "Community 50"
Cohesion: 0.06
Nodes (42): NotPorted(), ImportEmployees(), SPEC, ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave (+34 more)

### Community 51 - "Community 51"
Cohesion: 0.08
Nodes (43): load(), allEvents(), empty(), eventsFor(), read(), box(), BUDGET_CATEGORIES, BUDGET_KEYS (+35 more)

### Community 52 - "Community 52"
Cohesion: 0.08
Nodes (43): PAGE, BUDGETS, CANDIDATE, DOCUMENTS, EXIT_PLAN, EXITS, HELPDESK_QUEUE, HELPDESK_TICKET (+35 more)

### Community 53 - "Community 53"
Cohesion: 0.09
Nodes (47): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+39 more)

### Community 54 - "Community 54"
Cohesion: 0.09
Nodes (47): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+39 more)

### Community 55 - "Community 55"
Cohesion: 0.10
Nodes (43): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+35 more)

### Community 56 - "Community 56"
Cohesion: 0.14
Nodes (46): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+38 more)

### Community 57 - "Community 57"
Cohesion: 0.10
Nodes (46): allAssetRequests(), allRegularizations(), allExpenses(), salaryProposals(), asRequest(), DECIDED, decisionDays(), DECISIONS (+38 more)

### Community 58 - "Community 58"
Cohesion: 0.08
Nodes (45): assetFields(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL (+37 more)

### Community 59 - "Community 59"
Cohesion: 0.11
Nodes (45): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+37 more)

### Community 60 - "Community 60"
Cohesion: 0.08
Nodes (43): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+35 more)

### Community 61 - "Community 61"
Cohesion: 0.12
Nodes (44): companyValues(), ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest(), fail() (+36 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (42): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+34 more)

### Community 63 - "Community 63"
Cohesion: 0.12
Nodes (44): save(), active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS (+36 more)

### Community 64 - "Community 64"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 65 - "Community 65"
Cohesion: 0.09
Nodes (43): active(), adminFor(), approvalRules(), awayCheck(), cannotDecide(), clean(), copy(), covers() (+35 more)

### Community 66 - "Community 66"
Cohesion: 0.12
Nodes (43): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+35 more)

### Community 67 - "Community 67"
Cohesion: 0.11
Nodes (39): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+31 more)

### Community 68 - "Community 68"
Cohesion: 0.15
Nodes (40): askWhom(), viewOf(), bankFromIfsc(), IFSC_BANKS, hasPermission(), active(), BANK_KEYS, bankTogether() (+32 more)

### Community 69 - "Community 69"
Cohesion: 0.10
Nodes (40): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), allCompOff(), copy() (+32 more)

### Community 70 - "Community 70"
Cohesion: 0.08
Nodes (40): ALSO_FOR_MANAGERS, ROUTES, adminOnly(), approvedRunMonths(), approvedRuns(), approvesRun(), byNonAdmin(), carriesAdmin() (+32 more)

### Community 71 - "Community 71"
Cohesion: 0.14
Nodes (41): isAppCreated(), holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities() (+33 more)

### Community 72 - "Community 72"
Cohesion: 0.18
Nodes (41): addRow(), candidateFor(), check(), checkPerson(), duplicatesOf(), ENDED, linkOpening(), LIVE_OFFER (+33 more)

### Community 73 - "Community 73"
Cohesion: 0.08
Nodes (34): Content(), FAQ, Help(), ANNOUNCEMENTS, COMPLETE_DETAILS, EXPORT_DATA, HELP, IT_DASHBOARD (+26 more)

### Community 74 - "Community 74"
Cohesion: 0.14
Nodes (40): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+32 more)

### Community 75 - "Community 75"
Cohesion: 0.12
Nodes (38): audiencePeople(), boxOf(), allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey(), box (+30 more)

### Community 76 - "Community 76"
Cohesion: 0.13
Nodes (36): hrRoute(), addRecommendedBonus(), bonusesFor(), bonusRange(), grossNow(), incrementsFor(), linkOf(), proposalOf() (+28 more)

### Community 77 - "Community 77"
Cohesion: 0.09
Nodes (36): LEAVE_TYPES, renderBadMonth(), renderNotFound(), actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog() (+28 more)

### Community 78 - "Community 78"
Cohesion: 0.09
Nodes (37): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+29 more)

### Community 79 - "Community 79"
Cohesion: 0.09
Nodes (37): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+29 more)

### Community 80 - "Community 80"
Cohesion: 0.17
Nodes (35): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), choicesFor() (+27 more)

### Community 81 - "Community 81"
Cohesion: 0.08
Nodes (25): CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), onDay(), orDash(), PLACEHOLDER (+17 more)

### Community 82 - "Community 82"
Cohesion: 0.11
Nodes (28): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+20 more)

### Community 83 - "Community 83"
Cohesion: 0.14
Nodes (33): storedRecord(), checkInChoices(), checkInFrom(), checkOutNow(), choiceRefusal(), extraFor(), fail(), isHomeRef() (+25 more)

### Community 84 - "Community 84"
Cohesion: 0.17
Nodes (34): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+26 more)

### Community 85 - "Community 85"
Cohesion: 0.10
Nodes (31): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+23 more)

### Community 86 - "Community 86"
Cohesion: 0.14
Nodes (33): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+25 more)

### Community 87 - "Community 87"
Cohesion: 0.13
Nodes (30): Attachment(), getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy() (+22 more)

### Community 88 - "Community 88"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 89 - "Community 89"
Cohesion: 0.11
Nodes (31): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+23 more)

### Community 90 - "Community 90"
Cohesion: 0.16
Nodes (32): active(), box(), CANNED_MAX, copy(), createTicket(), DONE, DUE_DEFAULTS, dueDayFor() (+24 more)

### Community 91 - "Community 91"
Cohesion: 0.15
Nodes (32): getOffice(), cancelOffer(), CTC_MAX, decideOffer(), deptName(), issueOffer(), JOINER_STATE, joinerDrafts() (+24 more)

### Community 92 - "Community 92"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 93 - "Community 93"
Cohesion: 0.14
Nodes (30): n(), perfNews(), perfNewsCount(), reviewsDue(), wasManager(), AMOUNT_MAX, approvedBonuses(), approvedIncrements() (+22 more)

### Community 94 - "Community 94"
Cohesion: 0.11
Nodes (26): OVERRIDABLE, buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 95 - "Community 95"
Cohesion: 0.13
Nodes (31): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+23 more)

### Community 96 - "Community 96"
Cohesion: 0.14
Nodes (28): BLANK, Content(), HelpdeskQueue(), ICON, opts(), Queue(), bytesOf(), Content() (+20 more)

### Community 97 - "Community 97"
Cohesion: 0.22
Nodes (29): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxedOf(), taxOn(), tdsFor() (+21 more)

### Community 98 - "Community 98"
Cohesion: 0.11
Nodes (24): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+16 more)

### Community 99 - "Community 99"
Cohesion: 0.18
Nodes (29): date(), qtyHundredths(), text(), active(), addMovement(), addStockItem(), copy(), fail() (+21 more)

### Community 100 - "Community 100"
Cohesion: 0.16
Nodes (29): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+21 more)

### Community 101 - "Community 101"
Cohesion: 0.20
Nodes (29): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+21 more)

### Community 102 - "Community 102"
Cohesion: 0.19
Nodes (29): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+21 more)

### Community 103 - "Community 103"
Cohesion: 0.14
Nodes (28): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+20 more)

### Community 104 - "Community 104"
Cohesion: 0.16
Nodes (27): checkInRefusal(), checkOutRefusal(), copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES (+19 more)

### Community 105 - "Community 105"
Cohesion: 0.24
Nodes (28): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+20 more)

### Community 106 - "Community 106"
Cohesion: 0.18
Nodes (28): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+20 more)

### Community 107 - "Community 107"
Cohesion: 0.14
Nodes (24): ABOUT, initialsFrom(), inRail(), RAIL, useMedia(), cache, listeners, memory (+16 more)

### Community 108 - "Community 108"
Cohesion: 0.09
Nodes (23): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP (+15 more)

### Community 109 - "Community 109"
Cohesion: 0.17
Nodes (27): ACCURACY_LIMIT_M, active(), answer(), applyChange(), blank(), cancelLocationChange(), changes, copy() (+19 more)

### Community 110 - "Community 110"
Cohesion: 0.21
Nodes (26): approverFor(), noteEscalatedDecision(), active(), cancelDayFix(), copy(), dayFixesVisibleTo(), dayFixProblem(), dayFixRole() (+18 more)

### Community 111 - "Community 111"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 112 - "Community 112"
Cohesion: 0.15
Nodes (26): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+18 more)

### Community 113 - "Community 113"
Cohesion: 0.14
Nodes (26): BUDGET_MAX, closeRequisition(), decidedBy(), decidedRequisitions(), deptName(), DESCRIPTION_MAX, holdRequisition(), MAX_HEADCOUNT (+18 more)

### Community 114 - "Community 114"
Cohesion: 0.19
Nodes (23): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), withNewEngine(), paidOnOf(), approveRunWithSnapshot() (+15 more)

### Community 115 - "Community 115"
Cohesion: 0.14
Nodes (24): TEAM_ATTENDANCE, TONE_DOM, AnnouncementsCard(), Attention(), clock12(), DashFrame(), firstName(), greetingFor() (+16 more)

### Community 116 - "Community 116"
Cohesion: 0.18
Nodes (25): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), cleanAuditFilters() (+17 more)

### Community 117 - "Community 117"
Cohesion: 0.17
Nodes (24): badgeOf(), Reason(), slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote() (+16 more)

### Community 118 - "Community 118"
Cohesion: 0.16
Nodes (22): itItem(), ox1Waiting(), shiftItem(), waitingCount(), waitingFor(), exitTasksFor(), plansWaitingFor(), fail() (+14 more)

### Community 119 - "Community 119"
Cohesion: 0.18
Nodes (24): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), endTime(), hasBegun(), interviewsFor() (+16 more)

### Community 120 - "Community 120"
Cohesion: 0.18
Nodes (25): actorWith(), addDepartment(), addItDepartment(), addUser(), commit(), copy(), deactivateUser(), deleteUser() (+17 more)

### Community 121 - "Community 121"
Cohesion: 0.20
Nodes (23): active(), copy(), currentRules(), defaultRules(), fail(), lockReason(), mayManageWorkflows(), pick() (+15 more)

### Community 122 - "Community 122"
Cohesion: 0.16
Nodes (21): blank(), DelegationCard(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range() (+13 more)

### Community 123 - "Community 123"
Cohesion: 0.21
Nodes (21): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents() (+13 more)

### Community 124 - "Community 124"
Cohesion: 0.16
Nodes (21): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), quote(), toCsv(), tooMany(), utf8() (+13 more)

### Community 125 - "Community 125"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 126 - "Community 126"
Cohesion: 0.17
Nodes (22): application(), rawCandidate(), resumeFor(), retentionOf(), view(), panelChoices(), applicationOf(), BONUS_DAYS (+14 more)

### Community 127 - "Community 127"
Cohesion: 0.19
Nodes (20): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+12 more)

### Community 128 - "Community 128"
Cohesion: 0.18
Nodes (21): alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel(), Months() (+13 more)

### Community 129 - "Community 129"
Cohesion: 0.15
Nodes (21): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+13 more)

### Community 130 - "Community 130"
Cohesion: 0.21
Nodes (20): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+12 more)

### Community 131 - "Community 131"
Cohesion: 0.27
Nodes (20): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), nameOf(), routeOfItem(), sentDay() (+12 more)

### Community 132 - "Community 132"
Cohesion: 0.13
Nodes (18): Exits(), Onboarding(), MASTER_DATA, REPORT_CATALOG, AD1_ITEMS, isAd1Page(), mayOpenAd1Page(), mayOpenLeavePolicy() (+10 more)

### Community 133 - "Community 133"
Cohesion: 0.16
Nodes (19): policyLossOfPay(), policyLossOfPayFrom(), admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail() (+11 more)

### Community 134 - "Community 134"
Cohesion: 0.18
Nodes (16): COMPANY, companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+8 more)

### Community 135 - "Community 135"
Cohesion: 0.14
Nodes (7): CountUp(), motionMs(), motionOn(), partway(), useExit(), initScrollHints(), ToastProvider()

### Community 136 - "Community 136"
Cohesion: 0.32
Nodes (20): Controls(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), change() (+12 more)

### Community 137 - "Community 137"
Cohesion: 0.15
Nodes (15): createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay(), employmentPeriod(), employmentState(), isEmployedOn() (+7 more)

### Community 138 - "Community 138"
Cohesion: 0.20
Nodes (18): protectCell(), attr(), colName(), colOf(), dec(), directory(), ENT, esc() (+10 more)

### Community 139 - "Community 139"
Cohesion: 0.13
Nodes (19): homeRadiusM(), active(), DEFAULT_SETTINGS, extraOfficesOf(), fail(), mayEditPlaceSettings(), MODE_LABEL, MODES_OF_PLACE (+11 more)

### Community 140 - "Community 140"
Cohesion: 0.23
Nodes (18): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+10 more)

### Community 141 - "Community 141"
Cohesion: 0.19
Nodes (18): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+10 more)

### Community 142 - "Community 142"
Cohesion: 0.19
Nodes (14): APP_ALSO, RequireRoute(), routeAccess(), ALL_PAGES, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage() (+6 more)

### Community 143 - "Community 143"
Cohesion: 0.16
Nodes (17): addProvisionalClient(), clean(), CLIENT_MAX, CLIENT_MIN, CLIENTS, clientsList(), clientsToReview(), confirmClient() (+9 more)

### Community 144 - "Community 144"
Cohesion: 0.20
Nodes (18): admin(), compOffRule(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail() (+10 more)

### Community 145 - "Community 145"
Cohesion: 0.20
Nodes (17): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportFile() (+9 more)

### Community 146 - "Community 146"
Cohesion: 0.28
Nodes (17): active(), BELL_MODES, bellMode(), bellOn(), companyOn(), eventOf(), eventsFor(), fail() (+9 more)

### Community 147 - "Community 147"
Cohesion: 0.24
Nodes (16): candidatesFor(), mayRecordOutcome(), box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS (+8 more)

### Community 148 - "Community 148"
Cohesion: 0.23
Nodes (15): Content(), ItDashboard(), itDeskNumbers(), latest(), percentOf(), view(), dashCounts(), exitsWithoutOffboarding() (+7 more)

### Community 149 - "Community 149"
Cohesion: 0.17
Nodes (11): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+3 more)

### Community 150 - "Community 150"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 151 - "Community 151"
Cohesion: 0.32
Nodes (14): scored(), applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openPositions(), SENT (+6 more)

### Community 152 - "Community 152"
Cohesion: 0.16
Nodes (13): BONUS_MAX, CLOSED_LABELS, DEFAULT_CRITERIA, LEVELS, MAX_CRITERIA, number(), problem(), RETENTION (+5 more)

### Community 153 - "Community 153"
Cohesion: 0.34
Nodes (14): approvedMonths(), changeUser(), emailTaken(), jobExtrasProblem(), joiningDate(), joiningProblem(), leavingDate(), leavingPeriods() (+6 more)

### Community 154 - "Community 154"
Cohesion: 0.29
Nodes (9): ApprovalWorkflows(), changeWords(), Content(), days(), value(), Content(), MyNotifications(), EventRow() (+1 more)

### Community 155 - "Community 155"
Cohesion: 0.39
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 156 - "Community 156"
Cohesion: 0.24
Nodes (11): LIST_KEYS, bare(), buildSeedPack(), checkSeedPack(), countsOf(), DROP, FORBIDDEN, SEED_KIND (+3 more)

### Community 157 - "Community 157"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 158 - "Community 158"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 159 - "Community 159"
Cohesion: 0.22
Nodes (9): AttendanceRequests(), BulkAttendance(), ATT_REQUESTS, BULK_ATTENDANCE, ROSTER, ATT_ITEMS, ATT_PAGES, isAttPage() (+1 more)

### Community 160 - "Community 160"
Cohesion: 0.33
Nodes (9): apply(), listeners, NAV_KEY, read(), storedChoice(), subscribe(), useNavWide(), WIDE_QUERY (+1 more)

### Community 161 - "Community 161"
Cohesion: 0.47
Nodes (9): active(), copy(), deleteView(), fail(), MAX_NAME, read(), reportOf(), saveView() (+1 more)

### Community 162 - "Community 162"
Cohesion: 0.33
Nodes (8): cell(), minutesText(), because(), earningLines(), inr(), otherDeductionLines(), hours(), overtimeHow()

### Community 163 - "Community 163"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 164 - "Community 164"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 167 - "Community 167"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1357 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 14` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 41`, `Community 42`, `Community 44`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 51`, `Community 53`, `Community 54`, `Community 56`, `Community 57`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 74`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 89`, `Community 90`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 115`, `Community 116`, `Community 117`, `Community 118`, `Community 119`, `Community 120`, `Community 121`, `Community 122`, `Community 124`, `Community 125`, `Community 126`, `Community 127`, `Community 128`, `Community 130`, `Community 131`, `Community 133`, `Community 137`, `Community 139`, `Community 140`, `Community 143`, `Community 144`, `Community 145`, `Community 146`, `Community 147`, `Community 149`, `Community 154`, `Community 158`, `Community 161`?**
  _High betweenness centrality (0.106) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.01868715613735534 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 4` to `Community 1`, `Community 2`, `Community 3`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 134`, `Community 136`, `Community 142`, `Community 16`, `Community 19`, `Community 20`, `Community 148`, `Community 21`, `Community 23`, `Community 154`, `Community 31`, `Community 33`, `Community 35`, `Community 37`, `Community 38`, `Community 41`, `Community 42`, `Community 43`, `Community 45`, `Community 46`, `Community 50`, `Community 53`, `Community 54`, `Community 56`, `Community 60`, `Community 62`, `Community 67`, `Community 73`, `Community 81`, `Community 87`, `Community 96`, `Community 107`, `Community 115`, `Community 117`, `Community 122`, `Community 127`?**
  _High betweenness centrality (0.054) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.0355434039644566 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 5` to `Community 128`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 0`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 19`, `Community 148`, `Community 21`, `Community 20`, `Community 23`, `Community 154`, `Community 31`, `Community 32`, `Community 33`, `Community 162`, `Community 35`, `Community 38`, `Community 41`, `Community 42`, `Community 43`, `Community 46`, `Community 50`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 62`, `Community 71`, `Community 73`, `Community 77`, `Community 79`, `Community 81`, `Community 82`, `Community 96`, `Community 103`, `Community 115`, `Community 117`, `Community 122`, `Community 127`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.023039762170196952 - nodes in this community are weakly interconnected._