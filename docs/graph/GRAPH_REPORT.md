# Graph Report - officeos  (2026-12-24)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8787 nodes · 45023 edges · 164 communities (160 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 672 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 599 edges
2. `getUser()` - 582 edges
3. `useData()` - 464 edges
4. `logEvent()` - 377 edges
5. `formatDay()` - 370 edges
6. `useToast()` - 346 edges
7. `bump()` - 332 edges
8. `Card()` - 315 edges
9. `pageUrl()` - 287 edges
10. `save()` - 271 edges

## Surprising Connections (you probably didn't know these)
- `CompanyProfile()` --indirect_call--> `updateCompanyProfile()`  [INFERRED]
  app/src/pages/CompanyProfile.jsx → assets/js/data/company-store.js
- `DeptForm()` --indirect_call--> `addDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `DeptForm()` --indirect_call--> `updateDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (164 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (283): ConfirmContext, ConfirmDialog(), ConfirmProvider(), described(), Field(), Input(), Select(), Switch() (+275 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (187): DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS, rangeWords() (+179 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (184): PAGE, NotPorted(), AttendanceRequests(), Content(), BulkAttendance(), Content(), IDS, MARK_WORDS (+176 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (176): ColumnChart(), NO_DATA, NoData(), OVERRIDE_FLOW, TableDetached, FLAG_EXPORT, FLAG_LABEL, flaggedCell() (+168 more)

### Community 4 - "Community 4"
Cohesion: 0.02
Nodes (182): movementEvent(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, ASSET_TYPES, CATEGORY_KEYS, changeFor(), CONDITION_KEYS (+174 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (164): chainEvents(), decisionDate(), leaveTitle(), activityNodes(), activityText(), allAssetRequests(), assetRequestDecisionsBy(), allRegularizations() (+156 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (146): Badge(), badgeOf(), Icon(), NO_DATA, NotBuilt(), Reason(), Ring(), StatCard() (+138 more)

### Community 7 - "Community 7"
Cohesion: 0.06
Nodes (126): EmptyState(), useConfirm(), Segmented(), Card(), Application(), Candidate(), Content(), DONE (+118 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (107): ATTENDANCE_SOURCES, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, IT_DASHBOARD, MASTER_DATA (+99 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (124): skippedEntry(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain (+116 more)

### Community 10 - "Community 10"
Cohesion: 0.03
Nodes (120): PersonCell(), balanceRows(), Calendar(), CAPPED, DOW, Icon(), isOff(), pad() (+112 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (116): monthSpan(), activityItems(), claimText(), EVENT, FinanceDashboard(), ICONS, people(), ROW_STATUS (+108 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (112): ICON, ITEM_DOM, months(), PF_DOM, PROPOSAL, PLAN_MONTHS_DEFAULT, PLAN_MONTHS_MAX, recoverySettings() (+104 more)

### Community 13 - "Community 13"
Cohesion: 0.03
Nodes (113): allItems(), assetsFor(), reportProblem(), approvalChainText(), activeInput, addBtn, buildCard(), clearError() (+105 more)

### Community 14 - "Community 14"
Cohesion: 0.04
Nodes (110): Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS, lastAt() (+102 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (106): ShiftLine(), dayProblem(), recordsStart(), getAllHolidays(), correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightFixHours() (+98 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (105): ASSET_FLOW, CORRECTION_FLOW, DecisionButtons(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, noteFree() (+97 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (106): leaveWhat(), leaveRow(), historyColumns(), MyLeave(), cancelRequest(), BADGE_TEXT, correctionTitle(), expenseTitle() (+98 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (105): corrRoute(), expRoute(), handedOnFor(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem(), waitingItems() (+97 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (102): datesOf(), LIVE, localDay(), MyPlacesCard(), placeRows(), PlaceSettingsCard(), PlacesReview(), point() (+94 more)

### Community 20 - "Community 20"
Cohesion: 0.04
Nodes (97): statusPillEl(), assetWhat(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceNodes() (+89 more)

### Community 21 - "Community 21"
Cohesion: 0.06
Nodes (101): EncashCard(), GratuityYearsCard(), skipMonth(), openAdvancesOf(), badReason(), clean(), copy(), fail() (+93 more)

### Community 22 - "Community 22"
Cohesion: 0.09
Nodes (98): itDeskNumbers(), dashCounts(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS (+90 more)

### Community 23 - "Community 23"
Cohesion: 0.06
Nodes (92): ADDABLE, Content(), day(), EntryDialog(), GROUPS, ImportDialog(), linkOf(), ListPanel() (+84 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (90): ADV_TONE, CLAIM_KINDS, ClaimExtras(), csv(), datesOf(), Flag(), STATE_TONE, today() (+82 more)

### Community 25 - "Community 25"
Cohesion: 0.05
Nodes (88): BANNER, CelebrationBanner(), CelebrationsCard(), clock(), Confetti(), Face(), first(), hiddenKey() (+80 more)

### Community 26 - "Community 26"
Cohesion: 0.09
Nodes (85): bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), GoalStatus(), HEALTH_DOM (+77 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (82): overWarning(), extraOfficesStart(), personName(), checkOutRefusal(), MODES, copy(), deviceLabel(), devicesFor() (+74 more)

### Community 28 - "Community 28"
Cohesion: 0.07
Nodes (78): DayPill(), assignable(), LOOK, mayCompleteVisitDay(), OnSiteChip(), sentTo(), Svg(), VisitsToday() (+70 more)

### Community 29 - "Community 29"
Cohesion: 0.06
Nodes (66): decider(), approve(), submit(), ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES (+58 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (72): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+64 more)

### Community 31 - "Community 31"
Cohesion: 0.05
Nodes (75): approvalItems(), claimItems(), attentionItems(), attentionNote(), cardLink(), depthInPages(), resolvePageLink(), resolveRootLink() (+67 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (77): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+69 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (77): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+69 more)

### Community 34 - "Community 34"
Cohesion: 0.09
Nodes (67): Content(), CountForm(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW (+59 more)

### Community 35 - "Community 35"
Cohesion: 0.07
Nodes (59): StatusPill(), CompleteCard(), Content(), ExitPlan(), Content(), EXIT_TONE, Exits(), ICON (+51 more)

### Community 36 - "Community 36"
Cohesion: 0.04
Nodes (56): EMPTY, permWords(), PERSONAL, TYPE_HELP, activePeople(), PRIORITY_LABEL, ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+48 more)

### Community 37 - "Community 37"
Cohesion: 0.06
Nodes (50): isStockOnlyCategory(), MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), byName() (+42 more)

### Community 38 - "Community 38"
Cohesion: 0.08
Nodes (59): Kv(), useData(), Content(), issuedOn(), Letters(), ReminderRulesCard(), CheckInPlaces(), Kv() (+51 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (32): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+24 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (60): CountDots(), CYCLE_TONE, Cycles(), Mine(), MyGoals(), People(), Performance(), PersonView() (+52 more)

### Community 41 - "Community 41"
Cohesion: 0.08
Nodes (58): ACK_VIEWS, AREA_DOM, blank(), Content(), day(), Detail(), FormModal(), inView() (+50 more)

### Community 42 - "Community 42"
Cohesion: 0.07
Nodes (59): PAY_STATE, active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check(), fail() (+51 more)

### Community 43 - "Community 43"
Cohesion: 0.07
Nodes (59): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+51 more)

### Community 44 - "Community 44"
Cohesion: 0.09
Nodes (59): monthlyRuns(), askWhom(), salaryRows(), absencesIn(), actorWith(), approveProblem(), approversFor(), approveRun() (+51 more)

### Community 45 - "Community 45"
Cohesion: 0.06
Nodes (53): COMPANY, PRODUCT, BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, subscribePrefs() (+45 more)

### Community 46 - "Community 46"
Cohesion: 0.11
Nodes (57): Admin360(), AnswerDialog(), AS, asWords(), ListsToApprove(), My360(), PeopleChips(), PeopleDialog() (+49 more)

### Community 47 - "Community 47"
Cohesion: 0.10
Nodes (58): advanceItem(), advanceRows(), advanceSource(), change(), heldFor(), instalmentFor(), instalmentsFor(), monthAfter() (+50 more)

### Community 48 - "Community 48"
Cohesion: 0.10
Nodes (60): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+52 more)

### Community 49 - "Community 49"
Cohesion: 0.07
Nodes (57): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, qtyHundredths(), stockApplyRow(), stockContext(), addDays() (+49 more)

### Community 50 - "Community 50"
Cohesion: 0.08
Nodes (54): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+46 more)

### Community 51 - "Community 51"
Cohesion: 0.06
Nodes (56): applyPermissions(), allVendors(), VENDOR_STATUS_KEYS, renderTable(), renderTable(), renderTable(), calendarCard, cancelRequest() (+48 more)

### Community 52 - "Community 52"
Cohesion: 0.08
Nodes (53): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+45 more)

### Community 53 - "Community 53"
Cohesion: 0.08
Nodes (51): paymentUrl(), payNews(), setPref(), usePrefs(), recNews(), waitingCount(), wishNews(), initialsFrom() (+43 more)

### Community 54 - "Community 54"
Cohesion: 0.07
Nodes (53): showEmployerBox(), departmentName(), initialsFrom(), orDash(), profileOf(), approved(), listed(), missingMonthText() (+45 more)

### Community 55 - "Community 55"
Cohesion: 0.09
Nodes (53): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), quote(), toCsv(), tooMany(), utf8() (+45 more)

### Community 56 - "Community 56"
Cohesion: 0.09
Nodes (53): planTaskItem(), assetsHeldBy(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean() (+45 more)

### Community 57 - "Community 57"
Cohesion: 0.10
Nodes (53): blank(), CountTable(), DOM, Gauge(), ManageSurveys(), measure(), Question(), Result() (+45 more)

### Community 58 - "Community 58"
Cohesion: 0.12
Nodes (54): RKEY(), ResignationCard(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem(), copy() (+46 more)

### Community 59 - "Community 59"
Cohesion: 0.12
Nodes (54): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+46 more)

### Community 60 - "Community 60"
Cohesion: 0.15
Nodes (53): dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy() (+45 more)

### Community 61 - "Community 61"
Cohesion: 0.09
Nodes (50): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+42 more)

### Community 62 - "Community 62"
Cohesion: 0.10
Nodes (51): adjustRating(), badReason(), boxed(), calibrated(), distributionOf(), fail(), finalRating(), iso() (+43 more)

### Community 63 - "Community 63"
Cohesion: 0.10
Nodes (49): n(), perfNews(), perfNewsCount(), FeedbackSection(), box, companyValues(), ABOUT_MAX, active() (+41 more)

### Community 64 - "Community 64"
Cohesion: 0.08
Nodes (42): APP_ALSO, routeAccess(), PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage(), BackLink() (+34 more)

### Community 65 - "Community 65"
Cohesion: 0.12
Nodes (50): AckButton(), DOM, goalRow(), PlanBody(), PlanDialog(), PlanForm(), spread(), stateWords() (+42 more)

### Community 66 - "Community 66"
Cohesion: 0.09
Nodes (45): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+37 more)

### Community 67 - "Community 67"
Cohesion: 0.12
Nodes (49): AddLine(), CADENCE_OPTIONS, NewAction(), NEXT_DAYS, Notes(), OneOnOnes(), OneOnOneView(), TONE (+41 more)

### Community 68 - "Community 68"
Cohesion: 0.10
Nodes (47): viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD (+39 more)

### Community 69 - "Community 69"
Cohesion: 0.14
Nodes (46): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+38 more)

### Community 70 - "Community 70"
Cohesion: 0.08
Nodes (44): ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, emptyRow(), Icon(), ICONS, listText() (+36 more)

### Community 71 - "Community 71"
Cohesion: 0.11
Nodes (47): RecordChangeDialog(), active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays() (+39 more)

### Community 72 - "Community 72"
Cohesion: 0.09
Nodes (44): ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost(), people() (+36 more)

### Community 73 - "Community 73"
Cohesion: 0.08
Nodes (43): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+35 more)

### Community 74 - "Community 74"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 75 - "Community 75"
Cohesion: 0.17
Nodes (44): addRow(), candidateFor(), check(), checkPerson(), duplicatesOf(), ENDED, linkOpening(), LIVE_OFFER (+36 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (43): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+35 more)

### Community 77 - "Community 77"
Cohesion: 0.08
Nodes (35): rangeFor(), Area(), AuditLog(), clock(), Content(), DOM, KindSelect(), LogCheck() (+27 more)

### Community 78 - "Community 78"
Cohesion: 0.11
Nodes (37): refreshPrefs(), PoweredBy(), useMedia(), cache, closeAllTabs(), closeTab(), emit(), homeTab() (+29 more)

### Community 79 - "Community 79"
Cohesion: 0.15
Nodes (40): blankCycle(), Form(), PersonReview(), Rating(), REVIEW_TONE, ReviewAnswers(), SelfReview(), todayLocal() (+32 more)

### Community 80 - "Community 80"
Cohesion: 0.12
Nodes (39): candidatesFor(), byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), endTime(), hasBegun() (+31 more)

### Community 81 - "Community 81"
Cohesion: 0.14
Nodes (38): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), compareRegimes() (+30 more)

### Community 82 - "Community 82"
Cohesion: 0.10
Nodes (39): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+31 more)

### Community 83 - "Community 83"
Cohesion: 0.10
Nodes (39): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), fail(), setShowBirthdays() (+31 more)

### Community 84 - "Community 84"
Cohesion: 0.11
Nodes (39): active(), adminFor(), allDelegations(), approvalRules(), awayCheck(), cannotDecide(), clean(), copy() (+31 more)

### Community 85 - "Community 85"
Cohesion: 0.15
Nodes (39): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+31 more)

### Community 86 - "Community 86"
Cohesion: 0.14
Nodes (36): AttendanceSources(), Content(), ImportDialog(), KIND_WORDS, plural(), SourceDialog(), active(), addSource() (+28 more)

### Community 87 - "Community 87"
Cohesion: 0.11
Nodes (34): minutesText(), approveRunWithSnapshot(), approveSnapshotProblem(), fail(), key(), liveRows(), prepareRunWithSnapshot(), copy() (+26 more)

### Community 88 - "Community 88"
Cohesion: 0.12
Nodes (35): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+27 more)

### Community 89 - "Community 89"
Cohesion: 0.12
Nodes (35): load(), allEvents(), empty(), eventsFor(), read(), box(), aBox(), cancelNoticeAction() (+27 more)

### Community 90 - "Community 90"
Cohesion: 0.13
Nodes (35): audienceProblem(), saveEvent(), DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, badText() (+27 more)

### Community 91 - "Community 91"
Cohesion: 0.09
Nodes (36): active(), copy(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder(), DOC_LABEL (+28 more)

### Community 92 - "Community 92"
Cohesion: 0.17
Nodes (34): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+26 more)

### Community 93 - "Community 93"
Cohesion: 0.13
Nodes (33): BUDGET_MAX, check(), closeRequisition(), decidedBy(), decidedRequisitions(), decideRequisition(), deptName(), DESCRIPTION_MAX (+25 more)

### Community 94 - "Community 94"
Cohesion: 0.11
Nodes (33): addBtn, calendarCard, clearError(), dayCell(), defaultMonth(), field(), FIELDS, fillYears() (+25 more)

### Community 95 - "Community 95"
Cohesion: 0.13
Nodes (30): Attachment(), getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy() (+22 more)

### Community 96 - "Community 96"
Cohesion: 0.16
Nodes (31): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+23 more)

### Community 97 - "Community 97"
Cohesion: 0.11
Nodes (30): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+22 more)

### Community 98 - "Community 98"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 99 - "Community 99"
Cohesion: 0.09
Nodes (31): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+23 more)

### Community 100 - "Community 100"
Cohesion: 0.19
Nodes (31): calibrationBoard(), active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail() (+23 more)

### Community 101 - "Community 101"
Cohesion: 0.11
Nodes (25): initialsOf(), allIds(), initialOpen(), Mark(), Node(), OrgChart(), celebrationFields(), Content() (+17 more)

### Community 102 - "Community 102"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 103 - "Community 103"
Cohesion: 0.14
Nodes (25): NovaMark(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage() (+17 more)

### Community 104 - "Community 104"
Cohesion: 0.14
Nodes (29): shiftName(), copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), getShift() (+21 more)

### Community 105 - "Community 105"
Cohesion: 0.19
Nodes (28): date(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals() (+20 more)

### Community 106 - "Community 106"
Cohesion: 0.24
Nodes (28): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+20 more)

### Community 107 - "Community 107"
Cohesion: 0.08
Nodes (24): sentDay(), daysIn(), localDay(), pad(), AREAS, stamp(), AUDIT_LABEL, BAND_LABEL (+16 more)

### Community 108 - "Community 108"
Cohesion: 0.16
Nodes (27): APPROVAL_KINDS, HR_KINDS, KIND_INFO, SLA_DEFAULTS, active(), copy(), currentRules(), defaultRules() (+19 more)

### Community 109 - "Community 109"
Cohesion: 0.14
Nodes (26): active(), box(), clash(), clashWords(), cleanCompetencies(), COMPETENCY_MAX, copy(), CYCLE_STATUS (+18 more)

### Community 110 - "Community 110"
Cohesion: 0.09
Nodes (20): EMPLOYMENT_TYPES, bad(), byName(), COLUMNS, context(), EMPLOYEES_FORM, example(), iso() (+12 more)

### Community 111 - "Community 111"
Cohesion: 0.16
Nodes (23): clean(), dataQuality(), mayOpenQualityReport(), SECTIONS, copy(), createOffice(), deactivateOffice(), EDITABLE (+15 more)

### Community 112 - "Community 112"
Cohesion: 0.18
Nodes (25): getOffice(), CTC_MAX, deptName(), issueOffer(), JOINER_STATE, joinerDrafts(), joinerPrefill(), joinerView() (+17 more)

### Community 113 - "Community 113"
Cohesion: 0.22
Nodes (23): PollCard(), Polls(), Results(), Vote(), Bars(), active(), box, closePoll() (+15 more)

### Community 114 - "Community 114"
Cohesion: 0.17
Nodes (24): AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box(), cleanNumbers(), copy(), decideRecommendation(), fail() (+16 more)

### Community 115 - "Community 115"
Cohesion: 0.09
Nodes (19): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+11 more)

### Community 116 - "Community 116"
Cohesion: 0.20
Nodes (20): Content(), MyVisits(), NONE, STATUS_OPTIONS, Content(), link(), NONE, TeamVisits() (+12 more)

### Community 117 - "Community 117"
Cohesion: 0.21
Nodes (23): active(), actorName(), areaOf(), auditCsv(), auditRows(), byName(), cleanAuditFilters(), CSV_COLS (+15 more)

### Community 118 - "Community 118"
Cohesion: 0.19
Nodes (22): useTableFilters(), dateValue(), moneyValue(), numberValue(), typeOf(), valueFor(), activeCount(), applyFilters() (+14 more)

### Community 119 - "Community 119"
Cohesion: 0.20
Nodes (21): audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents(), cancelEvent() (+13 more)

### Community 120 - "Community 120"
Cohesion: 0.19
Nodes (20): active(), appCounts(), appOf(), box(), checkSettings(), clean(), connectApp(), connectedApp() (+12 more)

### Community 121 - "Community 121"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 122 - "Community 122"
Cohesion: 0.13
Nodes (19): ReportList(), POLICIES, RT3_GROUPS, find(), GROUP_DOM, INFO, PL1_NAV, POLICY_ICON (+11 more)

### Community 123 - "Community 123"
Cohesion: 0.21
Nodes (20): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+12 more)

### Community 124 - "Community 124"
Cohesion: 0.18
Nodes (21): application(), rawCandidate(), resumeFor(), retentionOf(), view(), applicationOf(), BONUS_DAYS, BONUS_STATE (+13 more)

### Community 125 - "Community 125"
Cohesion: 0.15
Nodes (19): WORKFLOWS, blank(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range() (+11 more)

### Community 126 - "Community 126"
Cohesion: 0.16
Nodes (20): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+12 more)

### Community 127 - "Community 127"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 129 - "Community 129"
Cohesion: 0.22
Nodes (18): protectCell(), attr(), colName(), colOf(), dec(), directory(), ENT, esc() (+10 more)

### Community 130 - "Community 130"
Cohesion: 0.20
Nodes (15): copyLine(), csvText(), dayText(), download(), exportTable(), INR(), MONTHS, officeStamp() (+7 more)

### Community 131 - "Community 131"
Cohesion: 0.20
Nodes (17): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportFile() (+9 more)

### Community 132 - "Community 132"
Cohesion: 0.20
Nodes (16): annualTax(), computePay(), FILING_SAMPLE, lastDay(), leap(), lossOfPayAmount(), lossOfPayDays(), monthlyTds() (+8 more)

### Community 133 - "Community 133"
Cohesion: 0.20
Nodes (14): companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage(), RAW (+6 more)

### Community 134 - "Community 134"
Cohesion: 0.14
Nodes (15): ANNOUNCEMENTS, attentionItems(), dashTiles(), defaultPins(), LISTS, num(), payrollState(), plural() (+7 more)

### Community 135 - "Community 135"
Cohesion: 0.16
Nodes (12): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+4 more)

### Community 136 - "Community 136"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 137 - "Community 137"
Cohesion: 0.41
Nodes (16): ruleOn(), esiFor(), GRATUITY_YEARS, gratuityAccrualFor(), gratuityPayoutFor(), isIntern(), labourWelfareFor(), money() (+8 more)

### Community 138 - "Community 138"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 139 - "Community 139"
Cohesion: 0.21
Nodes (15): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+7 more)

### Community 140 - "Community 140"
Cohesion: 0.15
Nodes (9): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+1 more)

### Community 141 - "Community 141"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 142 - "Community 142"
Cohesion: 0.23
Nodes (11): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+3 more)

### Community 143 - "Community 143"
Cohesion: 0.33
Nodes (14): SOURCES, applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope(), openPositions() (+6 more)

### Community 144 - "Community 144"
Cohesion: 0.16
Nodes (12): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED, ICON (+4 more)

### Community 145 - "Community 145"
Cohesion: 0.35
Nodes (11): save(), copy(), createCollection(), add(), commit(), get(), getAll(), loadBox() (+3 more)

### Community 146 - "Community 146"
Cohesion: 0.30
Nodes (13): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+5 more)

### Community 147 - "Community 147"
Cohesion: 0.16
Nodes (13): BONUS_MAX, CLOSED_LABELS, DEFAULT_CRITERIA, LEVELS, MAX_CRITERIA, number(), problem(), RETENTION (+5 more)

### Community 148 - "Community 148"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 149 - "Community 149"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 150 - "Community 150"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 151 - "Community 151"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 152 - "Community 152"
Cohesion: 0.44
Nodes (8): ColumnsButton(), ExportMenu(), Field(), FiltersButton(), FORMATS, Icon(), usePop(), fLabel()

### Community 153 - "Community 153"
Cohesion: 0.36
Nodes (7): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS, N_PATH

### Community 154 - "Community 154"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 155 - "Community 155"
Cohesion: 0.39
Nodes (6): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl()

### Community 156 - "Community 156"
Cohesion: 0.43
Nodes (7): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), withNewEngine(), paidOnOf()

### Community 157 - "Community 157"
Cohesion: 0.57
Nodes (6): edges(), revealPicked(), scan(), startTabStrips(), wire(), wired

### Community 158 - "Community 158"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 159 - "Community 159"
Cohesion: 0.60
Nodes (5): byName(), MAX_LEVELS, orgChart(), orgLineOf(), orgPathTo()

### Community 160 - "Community 160"
Cohesion: 0.70
Nodes (4): createdOnOf(), officeDayOf(), read(), recordCreated()

## Knowledge Gaps
- **3 isolated node(s):** `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1474 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 27` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 38`, `Community 40`, `Community 41`, `Community 42`, `Community 44`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 65`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 74`, `Community 76`, `Community 77`, `Community 79`, `Community 80`, `Community 82`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 98`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 108`, `Community 109`, `Community 111`, `Community 112`, `Community 113`, `Community 114`, `Community 116`, `Community 117`, `Community 120`, `Community 121`, `Community 123`, `Community 124`, `Community 125`, `Community 131`, `Community 135`, `Community 136`, `Community 140`, `Community 146`, `Community 149`?**
  _High betweenness centrality (0.141) - this node is a cross-community bridge._
- **What connects `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.029439696106362774 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 47` to `Community 1`, `Community 130`, `Community 131`, `Community 6`, `Community 135`, `Community 12`, `Community 142`, `Community 145`, `Community 18`, `Community 19`, `Community 147`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 32`, `Community 34`, `Community 40`, `Community 41`, `Community 42`, `Community 46`, `Community 48`, `Community 49`, `Community 53`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 62`, `Community 63`, `Community 65`, `Community 67`, `Community 68`, `Community 69`, `Community 71`, `Community 74`, `Community 75`, `Community 76`, `Community 79`, `Community 80`, `Community 82`, `Community 83`, `Community 84`, `Community 86`, `Community 89`, `Community 90`, `Community 91`, `Community 93`, `Community 95`, `Community 96`, `Community 98`, `Community 100`, `Community 105`, `Community 106`, `Community 108`, `Community 109`, `Community 112`, `Community 113`, `Community 114`, `Community 117`, `Community 119`, `Community 120`, `Community 121`, `Community 123`, `Community 124`, `Community 125`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.03854380913204443 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 35` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 134`, `Community 138`, `Community 11`, `Community 10`, `Community 12`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 13`, `Community 24`, `Community 25`, `Community 26`, `Community 28`, `Community 30`, `Community 31`, `Community 34`, `Community 38`, `Community 40`, `Community 41`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 58`, `Community 61`, `Community 66`, `Community 69`, `Community 70`, `Community 72`, `Community 77`, `Community 81`, `Community 85`, `Community 86`, `Community 94`, `Community 103`, `Community 115`, `Community 116`, `Community 125`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.027308414405188598 - nodes in this community are weakly interconnected._