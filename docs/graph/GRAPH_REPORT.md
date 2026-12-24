# Graph Report - officeos  (2026-12-24)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8940 nodes · 45566 edges · 158 communities (155 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 674 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 602 edges
2. `getUser()` - 586 edges
3. `useData()` - 465 edges
4. `logEvent()` - 379 edges
5. `formatDay()` - 376 edges
6. `useToast()` - 346 edges
7. `bump()` - 332 edges
8. `Card()` - 317 edges
9. `pageUrl()` - 289 edges
10. `save()` - 271 edges

## Surprising Connections (you probably didn't know these)
- `CompanyProfile()` --indirect_call--> `updateCompanyProfile()`  [INFERRED]
  app/src/pages/CompanyProfile.jsx → assets/js/data/company-store.js
- `DeptForm()` --indirect_call--> `addDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `DeptForm()` --indirect_call--> `updateDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `Cycles()` --indirect_call--> `closeCycle()`  [INFERRED]
  app/src/pages/Performance.jsx → assets/js/data/perf-cycles.js
- `Cycles()` --indirect_call--> `deleteCycle()`  [INFERRED]
  app/src/pages/Performance.jsx → assets/js/data/perf-cycles.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (158 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (304): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), described(), Field(), Input(), Person() (+296 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (230): assetWhat(), movementEvent(), CHAIN, decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage(), isActive() (+222 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (197): Badge(), CHIP_ARROW, NO_DATA, NotBuilt(), Tabs(), DateRange(), DownloadMenu(), FilterBar() (+189 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (187): initialsOf(), getVersion(), subscribe(), tabTitle(), signOutNow(), useVersion(), NotPorted(), About() (+179 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (194): ChartCard(), monthSpan(), ColumnChart(), NO_DATA, NoData(), CORRECTION_FLOW, LEAVE_FLOW, statusPillEl() (+186 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (189): statusRank(), chainEvents(), leaveWhat(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome() (+181 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (171): DeltaChip(), EmptyState(), Icon(), Ring(), Spark(), StatCard(), Segmented(), Card() (+163 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (188): PersonCell(), approvalItems(), claimItems(), person(), cardLink(), assetRequestDecisionsBy(), getAssetRequest(), pendingRegularizations() (+180 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (152): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), overWarning(), preview() (+144 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (150): Content(), ICON, PayrollInputs(), TABS, advancePast(), AdvancesPayTab(), BonusesTab(), EligibleDialog() (+142 more)

### Community 10 - "Community 10"
Cohesion: 0.03
Nodes (146): ActionsCell(), changesAtOnce(), editBlocked(), profileTo(), mayOpenTeamVisits(), bellWhat(), itRows(), getCurrentUserId() (+138 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (135): HeatGrid(), levelOf(), cleanId(), balanceNodes(), claimText(), EVENT, FinanceDashboard(), ICONS (+127 more)

### Community 12 - "Community 12"
Cohesion: 0.03
Nodes (108): routeAccess(), ATT_REQUESTS, CONNECTED_APPS, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK (+100 more)

### Community 13 - "Community 13"
Cohesion: 0.07
Nodes (124): itDeskNumbers(), dashCounts(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS (+116 more)

### Community 14 - "Community 14"
Cohesion: 0.05
Nodes (120): anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain, checkAgainstRecord() (+112 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (113): noteFree(), corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf() (+105 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (104): lopOf(), monthlyRuns(), alertText(), approverNames(), B(), checks(), dayOf(), DONE (+96 more)

### Community 17 - "Community 17"
Cohesion: 0.04
Nodes (102): CATEGORIES, CATEGORY_KEYS, chainFor(), EXPENSE_POLICY, needsReceipt(), STAGES, allExpenses(), applied() (+94 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (97): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+89 more)

### Community 19 - "Community 19"
Cohesion: 0.04
Nodes (92): Stepper(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), ClaimExpense() (+84 more)

### Community 20 - "Community 20"
Cohesion: 0.04
Nodes (95): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+87 more)

### Community 21 - "Community 21"
Cohesion: 0.05
Nodes (88): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+80 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (93): ADDABLE, Content(), day(), EntryDialog(), GROUPS, ImportDialog(), linkOf(), ListPanel() (+85 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (90): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+82 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (92): KEY(), remove(), openAdvancesOf(), resetAnnouncements(), hrRoute(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail() (+84 more)

### Community 25 - "Community 25"
Cohesion: 0.04
Nodes (77): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+69 more)

### Community 26 - "Community 26"
Cohesion: 0.06
Nodes (91): ALSO_FOR_MANAGERS, ROUTES, load(), createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay() (+83 more)

### Community 27 - "Community 27"
Cohesion: 0.05
Nodes (90): Icon(), ICONS, issuedOn(), JobHistoryCard(), RecordChangeDialog(), RULE_ICON, RULE_TONE, STATE (+82 more)

### Community 28 - "Community 28"
Cohesion: 0.05
Nodes (75): ok, NAV, OTHER_PAGES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel(), getSession(), isSignedIn() (+67 more)

### Community 29 - "Community 29"
Cohesion: 0.09
Nodes (85): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+77 more)

### Community 30 - "Community 30"
Cohesion: 0.07
Nodes (82): noteEscalatedDecision(), flagSessions(), isHomeEligible(), active(), DEFAULT_SETTINGS, extraOfficesOf(), fail(), mayEditPlaceSettings() (+74 more)

### Community 31 - "Community 31"
Cohesion: 0.05
Nodes (71): Announcements(), audienceText(), dateOf(), nameOf(), OFF, Post(), Words(), RequestTable() (+63 more)

### Community 32 - "Community 32"
Cohesion: 0.05
Nodes (70): DecisionButtons(), Kv(), CsvExport, DECIDED, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED (+62 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (42): git(), audit_kinds(), check(), files(), probe(), read(), scan(), helper_keys() (+34 more)

### Community 34 - "Community 34"
Cohesion: 0.07
Nodes (72): AssignShiftModal(), dayWords(), MOON, ShiftCard(), ShiftLine(), shiftOptions(), SUN, SwapShiftModal() (+64 more)

### Community 35 - "Community 35"
Cohesion: 0.06
Nodes (65): DECISION_LABEL, useTableFilters(), ColumnsButton(), ExportMenu(), Field(), FiltersButton(), FORMATS, Icon() (+57 more)

### Community 36 - "Community 36"
Cohesion: 0.06
Nodes (70): CSV_LIMITS, decodeText(), RFC-4180, protectCell(), quote(), tooMany(), utf8(), active() (+62 more)

### Community 37 - "Community 37"
Cohesion: 0.07
Nodes (67): AreaChart(), AreaPlot, BarChart(), BarPlot, CHART_EMPTY, chartTable(), DonutChart(), DonutPlot (+59 more)

### Community 38 - "Community 38"
Cohesion: 0.09
Nodes (71): Content(), active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor(), audienceCount(), can() (+63 more)

### Community 39 - "Community 39"
Cohesion: 0.06
Nodes (66): CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), onDay(), orDash(), PLACEHOLDER (+58 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (68): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+60 more)

### Community 41 - "Community 41"
Cohesion: 0.05
Nodes (63): ASSET_FLOW, decider(), EXPENSE_FLOW, IT_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW, PROFILE_FLOW (+55 more)

### Community 42 - "Community 42"
Cohesion: 0.06
Nodes (61): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+53 more)

### Community 43 - "Community 43"
Cohesion: 0.11
Nodes (67): goalSettingClosed(), goalSettingOpen(), goalWindow(), joined(), periodFor(), active(), addGoalComment(), addProgress() (+59 more)

### Community 44 - "Community 44"
Cohesion: 0.08
Nodes (62): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+54 more)

### Community 45 - "Community 45"
Cohesion: 0.08
Nodes (62): viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD (+54 more)

### Community 46 - "Community 46"
Cohesion: 0.07
Nodes (55): figuresOf(), parts(), runRows(), withNewEngine(), CAP(), DAY_STATUS, DURATION, hours2() (+47 more)

### Community 47 - "Community 47"
Cohesion: 0.12
Nodes (58): RKEY(), LAST, ResignationCard(), TONE, save(), applyDueExits(), clean(), close() (+50 more)

### Community 48 - "Community 48"
Cohesion: 0.11
Nodes (56): blankCycle(), AckButton(), DOM, goalRow(), MyPlans(), PersonPlans(), PlanBody(), PlanDialog() (+48 more)

### Community 49 - "Community 49"
Cohesion: 0.08
Nodes (52): allEvents(), empty(), eventsFor(), read(), toCsv(), PAY_STATE, active(), CATALOG_KINDS (+44 more)

### Community 50 - "Community 50"
Cohesion: 0.10
Nodes (54): saveEvent(), DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, active(), badText() (+46 more)

### Community 51 - "Community 51"
Cohesion: 0.08
Nodes (50): badgeOf(), Reason(), StatStrip(), BarRows(), useDecision(), AttendanceRequests(), Content(), Actions() (+42 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (53): Bars(), blank(), CountTable(), DOM, Gauge(), measure(), Question(), Result() (+45 more)

### Community 53 - "Community 53"
Cohesion: 0.11
Nodes (55): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+47 more)

### Community 54 - "Community 54"
Cohesion: 0.08
Nodes (45): refreshPrefs(), BackLink(), bump(), FallbackBack(), may(), subs, useBack(), useBackDrawn() (+37 more)

### Community 55 - "Community 55"
Cohesion: 0.12
Nodes (54): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+46 more)

### Community 56 - "Community 56"
Cohesion: 0.08
Nodes (53): DelegationRow(), flagWords(), nameOf(), RouteFlags(), scopeWords(), active(), allDelegations(), APPROVAL_KINDS (+45 more)

### Community 57 - "Community 57"
Cohesion: 0.15
Nodes (53): dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy() (+45 more)

### Community 58 - "Community 58"
Cohesion: 0.07
Nodes (48): sentDay(), askWhom(), daysIn(), assignable(), adminFor(), localDay(), pad(), active() (+40 more)

### Community 59 - "Community 59"
Cohesion: 0.11
Nodes (52): b64(), b64url(), blank(), changeOwnPassword(), COMMON_PASSWORDS, countFailure(), createAccount(), createAccountForRequest() (+44 more)

### Community 60 - "Community 60"
Cohesion: 0.09
Nodes (49): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+41 more)

### Community 61 - "Community 61"
Cohesion: 0.10
Nodes (49): assetsHeldBy(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy() (+41 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (49): AddLine(), CADENCE_OPTIONS, NewAction(), NEXT_DAYS, Notes(), OneOnOneView(), TONE, active() (+41 more)

### Community 63 - "Community 63"
Cohesion: 0.08
Nodes (48): shiftWords(), assetTitle(), correctionTitle(), decisionDate(), expenseTitle(), leaveTitle(), LOC_TAB, locationTitle() (+40 more)

### Community 64 - "Community 64"
Cohesion: 0.12
Nodes (48): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+40 more)

### Community 65 - "Community 65"
Cohesion: 0.15
Nodes (47): Content(), CountForm(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW (+39 more)

### Community 66 - "Community 66"
Cohesion: 0.10
Nodes (47): addRow(), application(), candidateFor(), check(), checkPerson(), duplicatesOf(), ENDED, linkOpening() (+39 more)

### Community 67 - "Community 67"
Cohesion: 0.09
Nodes (43): subscribePrefs(), OfficeMark(), inRail(), cache, listeners, memory, OPEN_KEY(), read() (+35 more)

### Community 68 - "Community 68"
Cohesion: 0.09
Nodes (44): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), resetCompOff(), store (+36 more)

### Community 69 - "Community 69"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 70 - "Community 70"
Cohesion: 0.12
Nodes (44): box, companyValues(), ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest() (+36 more)

### Community 71 - "Community 71"
Cohesion: 0.12
Nodes (44): companyName(), active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy() (+36 more)

### Community 72 - "Community 72"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 73 - "Community 73"
Cohesion: 0.12
Nodes (39): tripItem(), idNo(), netOfClaim(), approvedOf(), box(), claimedOf(), claimsLinkedTo(), copy() (+31 more)

### Community 74 - "Community 74"
Cohesion: 0.12
Nodes (34): MAX_QTY, qtyHundredths(), ASSET_COLUMNS, STOCK_COLUMNS, stockApplyRow(), stockContext(), active(), addMovement() (+26 more)

### Community 75 - "Community 75"
Cohesion: 0.10
Nodes (33): COMPANY, companyInitial(), PRODUCT, recNews(), waitingCount(), SWATCHES, clearError(), DEMO_USERS (+25 more)

### Community 76 - "Community 76"
Cohesion: 0.08
Nodes (32): celebrationFields(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+24 more)

### Community 77 - "Community 77"
Cohesion: 0.08
Nodes (37): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+29 more)

### Community 78 - "Community 78"
Cohesion: 0.17
Nodes (35): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), choicesFor() (+27 more)

### Community 79 - "Community 79"
Cohesion: 0.13
Nodes (34): wishNews(), CelebrationPrefs(), useCelebrationState(), calendarSettings(), active(), celebrationProfile(), celebrationsFor(), checkNote() (+26 more)

### Community 80 - "Community 80"
Cohesion: 0.08
Nodes (14): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS, N_PATH, initScrollHints() (+6 more)

### Community 81 - "Community 81"
Cohesion: 0.14
Nodes (34): employmentAt(), employmentOn(), allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK (+26 more)

### Community 82 - "Community 82"
Cohesion: 0.10
Nodes (32): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+24 more)

### Community 83 - "Community 83"
Cohesion: 0.11
Nodes (32): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+24 more)

### Community 84 - "Community 84"
Cohesion: 0.14
Nodes (34): isMonth(), isPayFinance(), peopleOf(), approvedRun(), bankOf(), change(), csvOf(), DONE (+26 more)

### Community 85 - "Community 85"
Cohesion: 0.15
Nodes (34): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), change(), check(), checkCard() (+26 more)

### Community 86 - "Community 86"
Cohesion: 0.08
Nodes (33): attentionCount, attentionList, attentionNote(), dateInput, deptBars, deptDate, deptSelect, emptyRow() (+25 more)

### Community 87 - "Community 87"
Cohesion: 0.14
Nodes (30): signInAs(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage() (+22 more)

### Community 88 - "Community 88"
Cohesion: 0.12
Nodes (33): leavePolicyOn(), active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview() (+25 more)

### Community 89 - "Community 89"
Cohesion: 0.13
Nodes (33): todayLocal(), BUDGET_MAX, check(), closeRequisition(), decidedBy(), decidedRequisitions(), decideRequisition(), deleteDraft() (+25 more)

### Community 90 - "Community 90"
Cohesion: 0.09
Nodes (33): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+25 more)

### Community 91 - "Community 91"
Cohesion: 0.13
Nodes (29): AREAS, ConnectedApps(), Content(), dayOf(), STATE_TONE, active(), APP_STATE, appCounts() (+21 more)

### Community 92 - "Community 92"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 93 - "Community 93"
Cohesion: 0.16
Nodes (31): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+23 more)

### Community 94 - "Community 94"
Cohesion: 0.13
Nodes (29): n(), perfNews(), perfNewsCount(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box() (+21 more)

### Community 95 - "Community 95"
Cohesion: 0.15
Nodes (29): cache, closeAllTabs(), closeOtherTabs(), closeTab(), emit(), homeTab(), Icon(), leaving (+21 more)

### Community 96 - "Community 96"
Cohesion: 0.15
Nodes (28): getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy(), fail() (+20 more)

### Community 97 - "Community 97"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 98 - "Community 98"
Cohesion: 0.14
Nodes (26): BLANK, Content(), HelpdeskQueue(), ICON, opts(), Queue(), bytesOf(), Content() (+18 more)

### Community 99 - "Community 99"
Cohesion: 0.16
Nodes (29): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+21 more)

### Community 100 - "Community 100"
Cohesion: 0.19
Nodes (29): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+21 more)

### Community 101 - "Community 101"
Cohesion: 0.13
Nodes (27): Confetti(), dashPlan(), AnnouncementsCard(), Attention(), clock12(), DashFrame(), firstName(), greetingFor() (+19 more)

### Community 102 - "Community 102"
Cohesion: 0.13
Nodes (27): ADV_TONE, advanceRows(), CLAIM_KINDS, csv(), datesOf(), Flag(), payBackWords(), STATE_TONE (+19 more)

### Community 103 - "Community 103"
Cohesion: 0.19
Nodes (28): date(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals() (+20 more)

### Community 104 - "Community 104"
Cohesion: 0.24
Nodes (28): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+20 more)

### Community 105 - "Community 105"
Cohesion: 0.11
Nodes (26): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, addDays(), at(), buildImport(), CONDITIONS (+18 more)

### Community 106 - "Community 106"
Cohesion: 0.22
Nodes (27): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+19 more)

### Community 107 - "Community 107"
Cohesion: 0.15
Nodes (27): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+19 more)

### Community 108 - "Community 108"
Cohesion: 0.15
Nodes (24): FLAG_EXPORT, FLAG_LABEL, PLACE_ICON, PLACE_LABEL, copy(), createOffice(), deactivateOffice(), EDITABLE (+16 more)

### Community 109 - "Community 109"
Cohesion: 0.21
Nodes (25): answerOffer(), cancelOffer(), CTC_MAX, decideOffer(), deptName(), issueOffer(), JOINER_STATE, joinerDrafts() (+17 more)

### Community 110 - "Community 110"
Cohesion: 0.25
Nodes (24): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), allAdvances() (+16 more)

### Community 111 - "Community 111"
Cohesion: 0.18
Nodes (24): aBox(), cancelNoticeAction(), clean(), copy(), fail(), gBox(), gradeNoticeFor(), gradeNoticeList() (+16 more)

### Community 112 - "Community 112"
Cohesion: 0.20
Nodes (23): approvalRules(), active(), copy(), currentRules(), defaultRules(), fail(), lockReason(), mayManageWorkflows() (+15 more)

### Community 113 - "Community 113"
Cohesion: 0.17
Nodes (22): BudgetGrid(), monthWords(), box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor() (+14 more)

### Community 114 - "Community 114"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 115 - "Community 115"
Cohesion: 0.10
Nodes (13): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, clearError(), departmentName(), form, role (+5 more)

### Community 116 - "Community 116"
Cohesion: 0.13
Nodes (18): RT3_GROUPS, find(), GROUP_DOM, INFO, PL1_NAV, POLICY_ICON, BY_REPORT_GROUP, FIRST (+10 more)

### Community 117 - "Community 117"
Cohesion: 0.22
Nodes (20): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, cancelEvent() (+12 more)

### Community 118 - "Community 118"
Cohesion: 0.17
Nodes (21): active(), box(), calendarItems(), calendarPeople(), calendarScopes(), fail(), isApprover(), isLeap() (+13 more)

### Community 119 - "Community 119"
Cohesion: 0.16
Nodes (19): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+11 more)

### Community 120 - "Community 120"
Cohesion: 0.13
Nodes (21): balanceTable, calendarCard, CAPPED, dayCell(), inView(), isOff(), month, outCard (+13 more)

### Community 121 - "Community 121"
Cohesion: 0.23
Nodes (19): paymentUrl(), payNews(), settlementUrl(), active(), BELL_MODES, bellOn(), companyOn(), eventOf() (+11 more)

### Community 122 - "Community 122"
Cohesion: 0.22
Nodes (20): slipsFor(), slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label() (+12 more)

### Community 123 - "Community 123"
Cohesion: 0.16
Nodes (20): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+12 more)

### Community 124 - "Community 124"
Cohesion: 0.21
Nodes (19): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+11 more)

### Community 125 - "Community 125"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 126 - "Community 126"
Cohesion: 0.21
Nodes (18): panelChoices(), box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS, applicationOf() (+10 more)

### Community 127 - "Community 127"
Cohesion: 0.11
Nodes (11): KIND_WORDS, PLAN_STATUS, SALARY_CATEGORY, SALARY_REASONS, dateFilters, daysBetween(), deptName(), FT1_DEFS (+3 more)

### Community 128 - "Community 128"
Cohesion: 0.27
Nodes (18): candidatesFor(), mayRecordOutcome(), mayDecideOffer(), offersFor(), offersWaitingFor(), relation(), seesPay(), view() (+10 more)

### Community 129 - "Community 129"
Cohesion: 0.19
Nodes (17): BANNER, CelebrationBanner(), CelebrationsCard(), clock(), Face(), first(), hiddenKey(), OCC_EMOJI (+9 more)

### Community 130 - "Community 130"
Cohesion: 0.23
Nodes (17): ClaimExtras(), allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX (+9 more)

### Community 131 - "Community 131"
Cohesion: 0.28
Nodes (16): SelectField(), addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel() (+8 more)

### Community 132 - "Community 132"
Cohesion: 0.29
Nodes (13): Settings(), T1_COLUMNS, T1_ROWS(), AboutApp(), Buttons(), changedWords(), CompanyDetails(), DataKept() (+5 more)

### Community 133 - "Community 133"
Cohesion: 0.16
Nodes (12): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+4 more)

### Community 134 - "Community 134"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 135 - "Community 135"
Cohesion: 0.26
Nodes (15): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+7 more)

### Community 136 - "Community 136"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 137 - "Community 137"
Cohesion: 0.23
Nodes (14): FIELDS, hoursOf(), LIGHTS, pc(), PERIODS, ShiftBar(), toMin(), useCountUp() (+6 more)

### Community 138 - "Community 138"
Cohesion: 0.20
Nodes (15): cityList(), cityTier(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS (+7 more)

### Community 139 - "Community 139"
Cohesion: 0.16
Nodes (13): ANNOUNCEMENTS, attentionItems(), dashTiles(), LISTS, num(), plural(), TASK_ROWS, TEAM_ATTENDANCE (+5 more)

### Community 140 - "Community 140"
Cohesion: 0.33
Nodes (14): SOURCES, applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope(), openPositions() (+6 more)

### Community 141 - "Community 141"
Cohesion: 0.20
Nodes (13): ASK_VERB, HINGLISH, inLang(), PHRASES, RAISE_VERB, SAY, sentences(), toEnglish() (+5 more)

### Community 142 - "Community 142"
Cohesion: 0.23
Nodes (10): PAGE, CANDIDATE, MY_INTERVIEWS, OFFER, OPENING, CHILD_PAGES, INBOX_LINK, PAGES (+2 more)

### Community 143 - "Community 143"
Cohesion: 0.39
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 144 - "Community 144"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 145 - "Community 145"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 146 - "Community 146"
Cohesion: 0.47
Nodes (9): active(), copy(), deleteView(), fail(), MAX_NAME, read(), reportOf(), saveView() (+1 more)

### Community 147 - "Community 147"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 148 - "Community 148"
Cohesion: 0.25
Nodes (6): WORKFLOWS, blank(), FlagChips(), HandedOnCard(), range(), STATE_WORDS

### Community 149 - "Community 149"
Cohesion: 0.48
Nodes (6): itItem(), ox1Waiting(), shiftItem(), waitingFor(), planTaskItem(), exitTasksFor()

### Community 150 - "Community 150"
Cohesion: 0.33
Nodes (5): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER

### Community 151 - "Community 151"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 152 - "Community 152"
Cohesion: 0.53
Nodes (5): allMail(), empty(), links, queueMail(), read()

### Community 153 - "Community 153"
Cohesion: 0.60
Nodes (5): byName(), MAX_LEVELS, orgChart(), orgLineOf(), orgPathTo()

### Community 154 - "Community 154"
Cohesion: 0.67
Nodes (4): useCelebrationBurst(), celebratedKey(), celebratedOn(), markCelebrated()

## Knowledge Gaps
- **3 isolated node(s):** `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1509 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 8` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 34`, `Community 36`, `Community 38`, `Community 39`, `Community 40`, `Community 42`, `Community 43`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 53`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 76`, `Community 78`, `Community 79`, `Community 81`, `Community 82`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 90`, `Community 91`, `Community 93`, `Community 94`, `Community 96`, `Community 97`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 110`, `Community 111`, `Community 112`, `Community 113`, `Community 114`, `Community 115`, `Community 118`, `Community 119`, `Community 120`, `Community 121`, `Community 122`, `Community 124`, `Community 126`, `Community 127`, `Community 128`, `Community 132`, `Community 133`, `Community 134`, `Community 138`, `Community 145`, `Community 146`, `Community 148`, `Community 149`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **What connects `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.03380901232673521 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 0` to `Community 129`, `Community 2`, `Community 3`, `Community 4`, `Community 131`, `Community 6`, `Community 5`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 132`, `Community 13`, `Community 15`, `Community 130`, `Community 18`, `Community 19`, `Community 20`, `Community 148`, `Community 22`, `Community 23`, `Community 154`, `Community 27`, `Community 28`, `Community 31`, `Community 32`, `Community 34`, `Community 38`, `Community 39`, `Community 42`, `Community 44`, `Community 47`, `Community 48`, `Community 51`, `Community 52`, `Community 54`, `Community 60`, `Community 62`, `Community 63`, `Community 65`, `Community 67`, `Community 75`, `Community 76`, `Community 79`, `Community 87`, `Community 91`, `Community 95`, `Community 98`, `Community 101`, `Community 102`, `Community 122`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.019827908716797606 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 29` to `Community 2`, `Community 130`, `Community 133`, `Community 9`, `Community 138`, `Community 13`, `Community 15`, `Community 146`, `Community 22`, `Community 24`, `Community 27`, `Community 30`, `Community 35`, `Community 36`, `Community 38`, `Community 39`, `Community 40`, `Community 42`, `Community 43`, `Community 45`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 52`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 61`, `Community 62`, `Community 64`, `Community 65`, `Community 66`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 78`, `Community 79`, `Community 81`, `Community 83`, `Community 84`, `Community 85`, `Community 87`, `Community 88`, `Community 89`, `Community 91`, `Community 93`, `Community 94`, `Community 96`, `Community 99`, `Community 100`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 107`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 113`, `Community 114`, `Community 117`, `Community 118`, `Community 121`, `Community 124`, `Community 126`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.03657601115760112 - nodes in this community are weakly interconnected._