# Graph Report - officeos  (2026-12-23)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8567 nodes · 44246 edges · 143 communities (140 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 664 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 587 edges
2. `getUser()` - 577 edges
3. `useData()` - 458 edges
4. `formatDay()` - 367 edges
5. `logEvent()` - 366 edges
6. `useToast()` - 341 edges
7. `bump()` - 327 edges
8. `Card()` - 315 edges
9. `pageUrl()` - 282 edges
10. `el()` - 261 edges

## Surprising Connections (you probably didn't know these)
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js
- `monthYear()` --calls--> `monthName()`  [EXTRACTED]
  app/src/ui/leaveband.jsx → assets/js/ui/leave-view.js
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (143 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (233): PersonCell(), CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED (+225 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (210): Badge(), Icon(), NO_DATA, Ring(), Stepper(), Tabs(), DateRange(), DownloadMenu() (+202 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (228): movementEvent(), applyPermissions(), CHAIN, decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage() (+220 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (202): StatCard(), StatStrip(), BarRows(), monthSpan(), ColumnChart(), NO_DATA, NoData(), FLAG_EXPORT (+194 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (201): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+193 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (170): badgeOf(), NotBuilt(), initialsOf(), HeroCard(), PRODUCT, tabTitle(), signOutNow(), NotPorted() (+162 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (166): showEmployerBox(), mayOpenTeamVisits(), isManagerNow(), navItemVisible(), ok, NAV, OTHER_PAGES, getCurrentRole() (+158 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (165): statusPillEl(), buildRow(), leaveRow(), ASIDE, byId(), decidedAt(), recordedTime(), Regularization() (+157 more)

### Community 8 - "Community 8"
Cohesion: 0.05
Nodes (145): EmptyState(), Segmented(), paymentUrl(), settlementUrl(), DAY_NAMES, DOM, LONG_DAY, Application() (+137 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (155): useConfirm(), Card(), Pill(), useData(), Content(), CountDots(), CYCLE_TONE, Cycles() (+147 more)

### Community 10 - "Community 10"
Cohesion: 0.03
Nodes (137): ASSET_FLOW, CORRECTION_FLOW, DecisionButtons(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW (+129 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (125): decider(), approve(), submit(), claimText(), getCurrentUserId(), previewRoute(), showError(), submitAssign() (+117 more)

### Community 12 - "Community 12"
Cohesion: 0.04
Nodes (120): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+112 more)

### Community 13 - "Community 13"
Cohesion: 0.04
Nodes (122): Content(), PayrollInputs(), ICON, ITEM_DOM, months(), PF_DOM, PROPOSAL, advanceSource() (+114 more)

### Community 14 - "Community 14"
Cohesion: 0.04
Nodes (120): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+112 more)

### Community 15 - "Community 15"
Cohesion: 0.04
Nodes (105): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), getVersion() (+97 more)

### Community 16 - "Community 16"
Cohesion: 0.06
Nodes (120): skipMonth(), badReason(), clean(), copy(), fail(), isMonth(), iso(), isPayFinance() (+112 more)

### Community 17 - "Community 17"
Cohesion: 0.04
Nodes (114): people(), allAssetRequests(), annualTax(), computePay(), FILING_SAMPLE, filingDates(), lastDay(), leap() (+106 more)

### Community 18 - "Community 18"
Cohesion: 0.03
Nodes (101): routeAccess(), ATT_REQUESTS, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, ROSTER (+93 more)

### Community 19 - "Community 19"
Cohesion: 0.04
Nodes (114): BudgetGrid(), monthWords(), claimsText(), Expenses(), Receipt(), StageBadge(), box(), BUDGET_CATEGORIES (+106 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (107): ox1Waiting(), RKEY(), exitItem(), planTaskItem(), withdrawalItem(), assetsHeldBy(), logEvent(), activeUser() (+99 more)

### Community 21 - "Community 21"
Cohesion: 0.04
Nodes (105): Calendar(), workingDaysAfter(), seedDays(), cleanAuditFilters(), dates(), addHoliday(), byDate(), dayLabel() (+97 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (103): skippedEntry(), noteEscalatedDecision(), markPresent(), active(), cancelDayFix(), copy(), dayFixesVisibleTo(), dayFixProblem() (+95 more)

### Community 23 - "Community 23"
Cohesion: 0.06
Nodes (98): datesOf(), LIVE, localDay(), MyPlacesCard(), personName(), placeDetails(), placeRows(), PlaceSettingsCard() (+90 more)

### Community 24 - "Community 24"
Cohesion: 0.05
Nodes (85): useDecision(), StatusPill(), AttendanceRequests(), Content(), Content(), ExitPlan(), Content(), EXIT_TONE (+77 more)

### Community 25 - "Community 25"
Cohesion: 0.05
Nodes (93): noteFree(), corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf() (+85 more)

### Community 26 - "Community 26"
Cohesion: 0.06
Nodes (85): blank(), DelegationCard(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range() (+77 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (77): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+69 more)

### Community 28 - "Community 28"
Cohesion: 0.10
Nodes (80): itDeskNumbers(), dashCounts(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS (+72 more)

### Community 29 - "Community 29"
Cohesion: 0.07
Nodes (79): ALSO_FOR_MANAGERS, ROUTES, actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering() (+71 more)

### Community 30 - "Community 30"
Cohesion: 0.07
Nodes (75): saveEvent(), box, DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, badText() (+67 more)

### Community 31 - "Community 31"
Cohesion: 0.07
Nodes (78): EXIT_REASONS, ABOUT, active(), addEntry(), applyImport(), audit(), BAND_MAX, can() (+70 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (78): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+70 more)

### Community 33 - "Community 33"
Cohesion: 0.06
Nodes (72): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+64 more)

### Community 34 - "Community 34"
Cohesion: 0.06
Nodes (70): balanceNodes(), summaryOfDays(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), expenseSpendChart(), headcountChart() (+62 more)

### Community 35 - "Community 35"
Cohesion: 0.07
Nodes (61): Help(), Content(), ItDashboard(), latest(), percentOf(), RequestTable(), view(), EMPTY (+53 more)

### Community 36 - "Community 36"
Cohesion: 0.09
Nodes (67): hrRoute(), adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf() (+59 more)

### Community 37 - "Community 37"
Cohesion: 0.08
Nodes (64): askWhom(), viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS (+56 more)

### Community 38 - "Community 38"
Cohesion: 0.07
Nodes (49): ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), byName(), categoryOf(), pastDate(), STOCK_COLUMNS (+41 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (62): monthlyRuns(), byName(), salaryRows(), recordsStart(), absencesIn(), actorWith(), approveProblem(), approversFor() (+54 more)

### Community 40 - "Community 40"
Cohesion: 0.08
Nodes (30): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+22 more)

### Community 41 - "Community 41"
Cohesion: 0.12
Nodes (63): goalSettingClosed(), active(), addGoalComment(), addProgress(), alignChoices(), answerSuggestion(), box(), changeAfterClose() (+55 more)

### Community 42 - "Community 42"
Cohesion: 0.08
Nodes (53): Reason(), Budgets(), Content(), KIND, ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS (+45 more)

### Community 43 - "Community 43"
Cohesion: 0.10
Nodes (59): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+51 more)

### Community 44 - "Community 44"
Cohesion: 0.08
Nodes (55): contextFor(), EMOJI, emojiFor(), hinted(), hintKey(), Icon(), markHinted(), Message() (+47 more)

### Community 45 - "Community 45"
Cohesion: 0.14
Nodes (58): Content(), QuickAdd(), dueTasks(), AssignDialog(), people(), WorkDetail(), active(), addWorkComment() (+50 more)

### Community 46 - "Community 46"
Cohesion: 0.09
Nodes (54): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), quote(), toCsv(), tooMany(), utf8() (+46 more)

### Community 47 - "Community 47"
Cohesion: 0.07
Nodes (53): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+45 more)

### Community 48 - "Community 48"
Cohesion: 0.06
Nodes (46): FAQ, ANNOUNCEMENTS, EXPORT_DATA, HELP, IT_DASHBOARD, IT_LICENCES, IT_MINE, IT_NEW (+38 more)

### Community 49 - "Community 49"
Cohesion: 0.12
Nodes (54): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+46 more)

### Community 50 - "Community 50"
Cohesion: 0.09
Nodes (49): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), withNewEngine(), alertText(), approverNames() (+41 more)

### Community 51 - "Community 51"
Cohesion: 0.09
Nodes (51): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+43 more)

### Community 52 - "Community 52"
Cohesion: 0.07
Nodes (45): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, ABOUT, parentOf(), inRail() (+37 more)

### Community 53 - "Community 53"
Cohesion: 0.07
Nodes (43): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+35 more)

### Community 54 - "Community 54"
Cohesion: 0.09
Nodes (49): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+41 more)

### Community 55 - "Community 55"
Cohesion: 0.12
Nodes (49): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+41 more)

### Community 56 - "Community 56"
Cohesion: 0.10
Nodes (43): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+35 more)

### Community 57 - "Community 57"
Cohesion: 0.12
Nodes (47): askNova(), chipsFor(), confirmNova(), greetingFor(), PROVIDER, providerNote, holidaysIn(), active() (+39 more)

### Community 58 - "Community 58"
Cohesion: 0.14
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 59 - "Community 59"
Cohesion: 0.11
Nodes (47): RecordChangeDialog(), active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays() (+39 more)

### Community 60 - "Community 60"
Cohesion: 0.10
Nodes (45): copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES, mine(), peekDevice() (+37 more)

### Community 61 - "Community 61"
Cohesion: 0.12
Nodes (46): planPeople(), aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment() (+38 more)

### Community 62 - "Community 62"
Cohesion: 0.09
Nodes (39): COMPANY, companyInitial(), signInAs(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword() (+31 more)

### Community 63 - "Community 63"
Cohesion: 0.09
Nodes (45): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), resetCompOff(), resetCompanyProfile() (+37 more)

### Community 64 - "Community 64"
Cohesion: 0.08
Nodes (44): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+36 more)

### Community 65 - "Community 65"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 66 - "Community 66"
Cohesion: 0.11
Nodes (42): tripItem(), allLinks(), approvedOf(), box(), claimedOf(), claimsLinkedTo(), copy(), DONE_CLAIM (+34 more)

### Community 67 - "Community 67"
Cohesion: 0.11
Nodes (43): audiencePeople(), audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box (+35 more)

### Community 68 - "Community 68"
Cohesion: 0.12
Nodes (44): companyValues(), ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest(), fail() (+36 more)

### Community 69 - "Community 69"
Cohesion: 0.09
Nodes (38): PUBLIC_PAGES, AutoBackLink(), BackLink(), bump(), FallbackBack(), may(), subs, useBack() (+30 more)

### Community 70 - "Community 70"
Cohesion: 0.09
Nodes (41): overridesOf(), permissionsOf(), adminCount(), availableActions(), EXEC_ACTION, IT_WAITING_KIND, MONTHS, needsBreakGlass() (+33 more)

### Community 71 - "Community 71"
Cohesion: 0.07
Nodes (34): EXIT_STATUS, PLAN_STATUS, SALARY_CATEGORY, SALARY_REASONS, active(), APP_STATE, appCounts(), appOf() (+26 more)

### Community 72 - "Community 72"
Cohesion: 0.15
Nodes (44): addRow(), application(), candidateFor(), candidatesFor(), check(), checkPerson(), duplicatesOf(), ENDED (+36 more)

### Community 73 - "Community 73"
Cohesion: 0.10
Nodes (40): Attachment(), KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), getExpense() (+32 more)

### Community 74 - "Community 74"
Cohesion: 0.10
Nodes (40): load(), empty(), eventsFor(), read(), box(), aBox(), cancelNoticeAction(), clean() (+32 more)

### Community 75 - "Community 75"
Cohesion: 0.07
Nodes (22): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS, N_PATH, initScrollHints() (+14 more)

### Community 76 - "Community 76"
Cohesion: 0.09
Nodes (41): departmentName(), initialsFrom(), orDash(), profileOf(), assetsFor(), approvalChainText(), reportingManagerName(), actions (+33 more)

### Community 77 - "Community 77"
Cohesion: 0.12
Nodes (42): save(), active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS (+34 more)

### Community 78 - "Community 78"
Cohesion: 0.13
Nodes (42): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+34 more)

### Community 79 - "Community 79"
Cohesion: 0.17
Nodes (40): FundCard(), active(), allFunds(), allVouchers(), askIfLow(), askTopup(), balanceOf(), bookOf() (+32 more)

### Community 80 - "Community 80"
Cohesion: 0.15
Nodes (39): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+31 more)

### Community 81 - "Community 81"
Cohesion: 0.09
Nodes (34): EMPLOYMENT_TYPES, applyRow(), bad(), byName(), COLUMNS, context(), EMPLOYEES_FORM, example() (+26 more)

### Community 82 - "Community 82"
Cohesion: 0.09
Nodes (37): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+29 more)

### Community 83 - "Community 83"
Cohesion: 0.08
Nodes (25): allEvents(), createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay(), employmentPeriod(), employmentState() (+17 more)

### Community 84 - "Community 84"
Cohesion: 0.17
Nodes (35): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), choicesFor() (+27 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (32): payNews(), perfNewsCount(), setPref(), usePrefs(), PAGE, recNews(), initialsFrom(), RAIL (+24 more)

### Community 86 - "Community 86"
Cohesion: 0.09
Nodes (29): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+21 more)

### Community 87 - "Community 87"
Cohesion: 0.12
Nodes (33): addDays(), Calendar(), Chip(), chipText(), DayList(), DayPanel(), dayWords(), Grid() (+25 more)

### Community 88 - "Community 88"
Cohesion: 0.15
Nodes (33): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), change(), check(), endTime() (+25 more)

### Community 89 - "Community 89"
Cohesion: 0.17
Nodes (33): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+25 more)

### Community 90 - "Community 90"
Cohesion: 0.17
Nodes (32): advanceRows(), active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords() (+24 more)

### Community 91 - "Community 91"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 92 - "Community 92"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 93 - "Community 93"
Cohesion: 0.17
Nodes (30): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+22 more)

### Community 94 - "Community 94"
Cohesion: 0.14
Nodes (31): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+23 more)

### Community 95 - "Community 95"
Cohesion: 0.15
Nodes (31): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+23 more)

### Community 96 - "Community 96"
Cohesion: 0.13
Nodes (29): rangeFor(), Kv(), Area(), AuditLog(), clock(), Content(), DOM, KindSelect() (+21 more)

### Community 97 - "Community 97"
Cohesion: 0.14
Nodes (29): n(), perfNews(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box(), cleanNumbers() (+21 more)

### Community 98 - "Community 98"
Cohesion: 0.17
Nodes (30): qtyHundredths(), stockApplyRow(), active(), addMovement(), addStockItem(), copy(), fail(), getStockItem() (+22 more)

### Community 99 - "Community 99"
Cohesion: 0.16
Nodes (30): getOffice(), rawCandidate(), resumeFor(), panelChoices(), answerOffer(), cancelOffer(), CTC_MAX, deptName() (+22 more)

### Community 100 - "Community 100"
Cohesion: 0.16
Nodes (29): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+21 more)

### Community 101 - "Community 101"
Cohesion: 0.19
Nodes (29): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+21 more)

### Community 102 - "Community 102"
Cohesion: 0.14
Nodes (28): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+20 more)

### Community 103 - "Community 103"
Cohesion: 0.24
Nodes (28): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+20 more)

### Community 104 - "Community 104"
Cohesion: 0.14
Nodes (26): PLAN_STATUS, openingScope(), isDisabled(), active(), cleanFilters(), clearSavedFilters(), dateFilters, DEFS (+18 more)

### Community 105 - "Community 105"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 106 - "Community 106"
Cohesion: 0.22
Nodes (27): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+19 more)

### Community 107 - "Community 107"
Cohesion: 0.12
Nodes (26): headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el() (+18 more)

### Community 108 - "Community 108"
Cohesion: 0.12
Nodes (22): Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+14 more)

### Community 109 - "Community 109"
Cohesion: 0.12
Nodes (25): PAGES, RC1_ITEMS, signedIn(), BUDGET_MAX, check(), closeRequisition(), decidedBy(), decidedRequisitions() (+17 more)

### Community 110 - "Community 110"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 111 - "Community 111"
Cohesion: 0.17
Nodes (24): box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS, applicationOf(), myReferrals() (+16 more)

### Community 112 - "Community 112"
Cohesion: 0.19
Nodes (24): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), fail() (+16 more)

### Community 113 - "Community 113"
Cohesion: 0.19
Nodes (22): active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check(), fail(), lastChanged() (+14 more)

### Community 114 - "Community 114"
Cohesion: 0.09
Nodes (18): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+10 more)

### Community 115 - "Community 115"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 116 - "Community 116"
Cohesion: 0.19
Nodes (21): Settings(), today0(), officeNow(), admin(), compOffRule(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY (+13 more)

### Community 117 - "Community 117"
Cohesion: 0.21
Nodes (20): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+12 more)

### Community 118 - "Community 118"
Cohesion: 0.23
Nodes (19): slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label(), MessageRow() (+11 more)

### Community 119 - "Community 119"
Cohesion: 0.20
Nodes (18): approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash(), PayslipView() (+10 more)

### Community 120 - "Community 120"
Cohesion: 0.20
Nodes (18): protectCell(), attr(), colName(), colOf(), dec(), directory(), ENT, esc() (+10 more)

### Community 121 - "Community 121"
Cohesion: 0.22
Nodes (17): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+9 more)

### Community 122 - "Community 122"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 123 - "Community 123"
Cohesion: 0.20
Nodes (16): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+8 more)

### Community 124 - "Community 124"
Cohesion: 0.29
Nodes (16): active(), BELL_MODES, bellMode(), companyOn(), eventOf(), eventsFor(), fail(), mayManageNotifications() (+8 more)

### Community 125 - "Community 125"
Cohesion: 0.20
Nodes (15): cityList(), cityTier(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS (+7 more)

### Community 126 - "Community 126"
Cohesion: 0.21
Nodes (14): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+6 more)

### Community 127 - "Community 127"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 128 - "Community 128"
Cohesion: 0.32
Nodes (14): mayDecideOffer(), offersWaitingFor(), relation(), seesPay(), mayDecideRequisition(), mayRunOpening(), maySeeRequisition(), requisitionFor() (+6 more)

### Community 129 - "Community 129"
Cohesion: 0.32
Nodes (12): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+4 more)

### Community 130 - "Community 130"
Cohesion: 0.18
Nodes (12): BONUS_MAX, CLOSED_LABELS, DEFAULT_CRITERIA, LEVELS, MAX_CRITERIA, number(), problem(), RETENTION (+4 more)

### Community 131 - "Community 131"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 132 - "Community 132"
Cohesion: 0.25
Nodes (9): byDue(), dueWords(), MyTodo(), Row(), sectionOf(), SECTIONS, Sections(), STATUS_WORD (+1 more)

### Community 133 - "Community 133"
Cohesion: 0.25
Nodes (10): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+2 more)

### Community 134 - "Community 134"
Cohesion: 0.44
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 135 - "Community 135"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 136 - "Community 136"
Cohesion: 0.28
Nodes (7): BulkAttendance(), Content(), IDS, MARK_WORDS, OUTCOME, plural(), RANK

### Community 137 - "Community 137"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 138 - "Community 138"
Cohesion: 0.60
Nodes (5): byName(), MAX_LEVELS, orgChart(), orgLineOf(), orgPathTo()

### Community 141 - "Community 141"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1436 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 60` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 39`, `Community 41`, `Community 42`, `Community 43`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 53`, `Community 54`, `Community 55`, `Community 57`, `Community 58`, `Community 59`, `Community 61`, `Community 62`, `Community 63`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 70`, `Community 71`, `Community 73`, `Community 74`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 90`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 97`, `Community 98`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 108`, `Community 110`, `Community 112`, `Community 113`, `Community 115`, `Community 116`, `Community 117`, `Community 118`, `Community 119`, `Community 122`, `Community 124`, `Community 125`, `Community 126`, `Community 128`, `Community 129`, `Community 135`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.022931175105088148 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 4` to `Community 0`, `Community 1`, `Community 3`, `Community 132`, `Community 5`, `Community 6`, `Community 7`, `Community 136`, `Community 8`, `Community 10`, `Community 11`, `Community 9`, `Community 13`, `Community 14`, `Community 15`, `Community 19`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 35`, `Community 42`, `Community 44`, `Community 45`, `Community 48`, `Community 51`, `Community 52`, `Community 58`, `Community 59`, `Community 62`, `Community 69`, `Community 73`, `Community 85`, `Community 87`, `Community 96`, `Community 108`, `Community 116`, `Community 118`, `Community 119`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.033060240963855424 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 20` to `Community 130`, `Community 13`, `Community 16`, `Community 19`, `Community 22`, `Community 23`, `Community 25`, `Community 26`, `Community 28`, `Community 30`, `Community 31`, `Community 32`, `Community 36`, `Community 37`, `Community 41`, `Community 43`, `Community 45`, `Community 46`, `Community 49`, `Community 55`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 63`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 82`, `Community 84`, `Community 86`, `Community 87`, `Community 88`, `Community 90`, `Community 93`, `Community 94`, `Community 95`, `Community 97`, `Community 98`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 109`, `Community 110`, `Community 112`, `Community 113`, `Community 115`, `Community 117`, `Community 121`, `Community 124`, `Community 125`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.0198209937930798 - nodes in this community are weakly interconnected._