# Graph Report - officeos  (2026-12-25)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9133 nodes · 46362 edges · 176 communities (173 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 681 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 613 edges
2. `getUser()` - 592 edges
3. `useData()` - 478 edges
4. `logEvent()` - 386 edges
5. `formatDay()` - 381 edges
6. `useToast()` - 354 edges
7. `bump()` - 341 edges
8. `Card()` - 321 edges
9. `pageUrl()` - 291 edges
10. `save()` - 278 edges

## Surprising Connections (you probably didn't know these)
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `CompanyProfile()` --indirect_call--> `updateCompanyProfile()`  [INFERRED]
  app/src/pages/CompanyProfile.jsx → assets/js/data/company-store.js
- `DeptForm()` --indirect_call--> `addDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `DeptForm()` --indirect_call--> `updateDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `shiftName()` --calls--> `getShift()`  [EXTRACTED]
  app/src/ui/ApprovalCard.jsx → assets/js/data/shifts-store.js

## Import Cycles
- 2-file cycle: `app/src/ui/tally-import.jsx -> app/src/ui/tally.jsx -> app/src/ui/tally-import.jsx`
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (176 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (226): EmptyState(), NO_DATA, Stepper(), Tabs(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch() (+218 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (187): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+179 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (179): Badge(), badgeOf(), CHIP_ARROW, DeltaChip(), Icon(), NotBuilt(), PersonCell(), Reason() (+171 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (174): assetWhat(), movementEvent(), allAssetRequests(), CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest() (+166 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (172): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), fixableIssue(), Calendar() (+164 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (153): ChartCard(), monthSpan(), CORRECTION_FLOW, statusPillEl(), approvalItems(), leaveWhat(), requestName(), activityItems() (+145 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (151): asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceOf(), EmployeeDashboard(), emptyNote() (+143 more)

### Community 7 - "Community 7"
Cohesion: 0.06
Nodes (136): Person(), Card(), Pill(), useData(), Content(), Mine(), Team(), blankCycle() (+128 more)

### Community 8 - "Community 8"
Cohesion: 0.04
Nodes (122): COMPANY, companyInitial(), PRODUCT, tabTitle(), signInAs(), signOutNow(), NotPorted(), About() (+114 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (126): NO_DATA, FLAG_EXPORT, FLAG_LABEL, flaggedCell(), metres(), PLACE_ICON, PLACE_LABEL, placeLabel() (+118 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (109): StatStrip(), VISIT_FLOW, VISIT_LOCATION_FLOW, PersonSub(), getVersion(), listeners, subscribe(), useVersion() (+101 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (119): claimText(), summaryOfDays(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), expenseSpendChart(), headcountChart() (+111 more)

### Community 12 - "Community 12"
Cohesion: 0.04
Nodes (112): BalanceCard(), people(), monthYear(), allRegularizations(), runMonth(), runTotals(), salaryProposals(), renderPayroll() (+104 more)

### Community 13 - "Community 13"
Cohesion: 0.07
Nodes (109): Content(), ICON, PayrollInputs(), TABS, advancePast(), AdvancesPayTab(), BonusesTab(), EligibleDialog() (+101 more)

### Community 14 - "Community 14"
Cohesion: 0.04
Nodes (100): ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, CATEGORIES, CATEGORY_KEYS, CONDITION_KEYS, CONDITIONS, LOCATION_KEYS (+92 more)

### Community 15 - "Community 15"
Cohesion: 0.04
Nodes (90): ATTENDANCE_SOURCES, ENGAGEMENT, EXPORT_PAY, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK (+82 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (98): recordsStart(), correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightCheckOutJudge(), nightFixHours(), nightFixWindow(), setNightFixHours() (+90 more)

### Community 17 - "Community 17"
Cohesion: 0.06
Nodes (95): ADDABLE, Content(), day(), EntryDialog(), GROUPS, ImportDialog(), linkOf(), ListPanel() (+87 more)

### Community 18 - "Community 18"
Cohesion: 0.06
Nodes (95): datesOf(), extraOfficesStart(), LIVE, MyPlacesCard(), personName(), PLACE_FLOW, placeDetails(), placeRows() (+87 more)

### Community 19 - "Community 19"
Cohesion: 0.07
Nodes (88): skippedEntry(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain (+80 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (87): chainEvents(), assetTitle(), assetRequestDecisionsBy(), expenseDecisionsBy(), chainEvents(), allCorrections, allLeave, asDecidedBy() (+79 more)

### Community 21 - "Community 21"
Cohesion: 0.06
Nodes (70): ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel() (+62 more)

### Community 22 - "Community 22"
Cohesion: 0.07
Nodes (77): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), EMPLOYMENT_SAMPLE (+69 more)

### Community 23 - "Community 23"
Cohesion: 0.10
Nodes (73): byDue(), Content(), dueWords(), QuickAdd(), Row(), sectionOf(), SECTIONS, Sections() (+65 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (72): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+64 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (78): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+70 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (42): git(), audit_kinds(), check(), files(), probe(), read(), scan(), helper_keys() (+34 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (71): kindHint(), checkInRefusal(), checkOutRefusal(), MODES, storedRecord(), choiceRefusal(), isHomeRef(), lastPunchMs() (+63 more)

### Community 28 - "Community 28"
Cohesion: 0.07
Nodes (68): departmentName(), initialsFrom(), orDash(), profileOf(), typed(), viewOf(), FIELD, FIELDS (+60 more)

### Community 29 - "Community 29"
Cohesion: 0.10
Nodes (74): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsHeldBy() (+66 more)

### Community 30 - "Community 30"
Cohesion: 0.07
Nodes (68): AreaPlot, BarPlot, CHART_EMPTY, chartTable(), DonutList(), DonutListPlot, fillLegend(), FlowArea() (+60 more)

### Community 31 - "Community 31"
Cohesion: 0.06
Nodes (62): DECISION_LABEL, ColumnsButton(), ExportMenu(), Field(), FiltersButton(), FORMATS, Icon(), usePop() (+54 more)

### Community 32 - "Community 32"
Cohesion: 0.05
Nodes (66): ASSET_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW, PROFILE_FLOW (+58 more)

### Community 33 - "Community 33"
Cohesion: 0.10
Nodes (67): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+59 more)

### Community 34 - "Community 34"
Cohesion: 0.06
Nodes (62): recentPages(), OfficeMark(), inRail(), RAIL, useMedia(), cache, listeners, memory (+54 more)

### Community 35 - "Community 35"
Cohesion: 0.08
Nodes (62): Application(), Candidate(), Content(), DONE, LIVE_OFFER, MyOpenings(), Openings(), BONUS_DOM (+54 more)

### Community 36 - "Community 36"
Cohesion: 0.08
Nodes (66): sentTo(), byName(), MAX_LEVELS, orgChart(), orgLineOf(), orgPathTo(), managerOf(), activeUser() (+58 more)

### Community 37 - "Community 37"
Cohesion: 0.09
Nodes (67): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+59 more)

### Community 38 - "Community 38"
Cohesion: 0.06
Nodes (60): Kv(), ACTION, askWhom(), ChangeForm(), Content(), day(), HomeCard(), KIND_HINT (+52 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (62): monthlyRuns(), byName(), salaryRows(), minutesText(), CHANGE_PCT, FLAG_WORDS, newestApproved(), runFlags() (+54 more)

### Community 40 - "Community 40"
Cohesion: 0.07
Nodes (58): applyPermissions(), proposalDecidersFor(), withdrawSalaryProposal(), clearError(), form, showError(), clearError(), form (+50 more)

### Community 41 - "Community 41"
Cohesion: 0.05
Nodes (57): HeatGrid(), levelOf(), ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), CloseIcon(), DISCARD (+49 more)

### Community 42 - "Community 42"
Cohesion: 0.12
Nodes (64): goalSettingClosed(), goalSettingOpen(), active(), addGoalComment(), addProgress(), alignChoices(), answerSuggestion(), box() (+56 more)

### Community 43 - "Community 43"
Cohesion: 0.09
Nodes (55): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+47 more)

### Community 44 - "Community 44"
Cohesion: 0.05
Nodes (58): activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, assetWhat(), chart, deptSelect (+50 more)

### Community 45 - "Community 45"
Cohesion: 0.06
Nodes (57): remove(), resetAssetRegister(), resetAttendanceBulk(), allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime() (+49 more)

### Community 46 - "Community 46"
Cohesion: 0.11
Nodes (55): Segmented(), Mine(), monthWords(), Praise(), Recognition(), Wall(), FeedbackSection(), GiveDialog() (+47 more)

### Community 47 - "Community 47"
Cohesion: 0.10
Nodes (55): ADV_TONE, advanceItem(), advanceRows(), CLAIM_KINDS, ClaimExtras(), datesOf(), Flag(), payBackWords() (+47 more)

### Community 48 - "Community 48"
Cohesion: 0.10
Nodes (58): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+50 more)

### Community 49 - "Community 49"
Cohesion: 0.08
Nodes (52): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), withNewEngine(), CAP(), DAY_STATUS (+44 more)

### Community 50 - "Community 50"
Cohesion: 0.08
Nodes (55): blank(), DelegationRow(), FlagChips(), nameOf(), range(), RouteFlags(), scopeWords(), STATE_WORDS (+47 more)

### Community 51 - "Community 51"
Cohesion: 0.06
Nodes (53): TEAM_ATTENDANCE, TONE_DOM, Attention(), clock12(), firstName(), greetingFor(), Hero(), Icon() (+45 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (56): BANNER, CelebrationBanner(), CelebrationPrefs(), CelebrationsCard(), clock(), Confetti(), Face(), first() (+48 more)

### Community 53 - "Community 53"
Cohesion: 0.12
Nodes (55): RKEY(), ResignationCard(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem(), copy() (+47 more)

### Community 54 - "Community 54"
Cohesion: 0.07
Nodes (41): isStockOnlyCategory(), MAX_QTY, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), byName(), categoryOf() (+33 more)

### Community 55 - "Community 55"
Cohesion: 0.07
Nodes (46): waitingCount(), contextFor(), AskNova(), Content(), FAQ, guideAnswers(), Guides(), Help() (+38 more)

### Community 56 - "Community 56"
Cohesion: 0.07
Nodes (45): APP_ALSO, routeAccess(), ALL_PAGES, LEAVE_POLICY_PAGE, MAIL_OUTBOX, PUBLIC_PAGES, RATES_RULES, ASSET_NAV_PERMISSION (+37 more)

### Community 57 - "Community 57"
Cohesion: 0.12
Nodes (53): KEY(), hrRoute(), itemsWaitingOf(), markPayNoticeRead(), keepPay(), payBox(), addMonths(), blocked() (+45 more)

### Community 58 - "Community 58"
Cohesion: 0.06
Nodes (44): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+36 more)

### Community 59 - "Community 59"
Cohesion: 0.11
Nodes (51): noteFree(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit() (+43 more)

### Community 60 - "Community 60"
Cohesion: 0.08
Nodes (46): PAGE, BUDGETS, CANDIDATE, COMPLETE_DETAILS, CONNECTED_APP, CONNECTED_APPS, DOCUMENTS, EXIT_PLAN (+38 more)

### Community 61 - "Community 61"
Cohesion: 0.17
Nodes (53): active(), addComment(), addRequest(), approveRequest(), assigneeOnly(), assignRequest(), audit(), can() (+45 more)

### Community 62 - "Community 62"
Cohesion: 0.08
Nodes (45): celebrationFields(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+37 more)

### Community 63 - "Community 63"
Cohesion: 0.09
Nodes (49): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+41 more)

### Community 64 - "Community 64"
Cohesion: 0.08
Nodes (44): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+36 more)

### Community 65 - "Community 65"
Cohesion: 0.13
Nodes (48): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+40 more)

### Community 66 - "Community 66"
Cohesion: 0.09
Nodes (45): AttendanceSources(), KIND_WORDS, active(), addSource(), applyImport(), box(), changeSource(), clean() (+37 more)

### Community 67 - "Community 67"
Cohesion: 0.09
Nodes (47): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+39 more)

### Community 68 - "Community 68"
Cohesion: 0.15
Nodes (48): Content(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW, VOUCHER_FLOW (+40 more)

### Community 69 - "Community 69"
Cohesion: 0.07
Nodes (43): load(), box(), stored(), createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay() (+35 more)

### Community 70 - "Community 70"
Cohesion: 0.08
Nodes (46): depFields(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX, DATE_MIN, EMAIL, GSTIN (+38 more)

### Community 71 - "Community 71"
Cohesion: 0.10
Nodes (46): activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy(), DEFAULT_CHECKLISTS (+38 more)

### Community 72 - "Community 72"
Cohesion: 0.10
Nodes (45): ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, blankExtras(), noteEscalatedDecision(), CATEGORIES, CATEGORY_KEYS (+37 more)

### Community 73 - "Community 73"
Cohesion: 0.12
Nodes (46): CADENCE_OPTIONS, NEXT_DAYS, TONE, save(), active(), addAction(), addAgenda(), AHEAD_MAX (+38 more)

### Community 74 - "Community 74"
Cohesion: 0.10
Nodes (43): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+35 more)

### Community 75 - "Community 75"
Cohesion: 0.13
Nodes (46): Manage(), aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment() (+38 more)

### Community 76 - "Community 76"
Cohesion: 0.07
Nodes (45): closeCards(), BELL_SELECTOR, BellCounts(), bellListeners, BellPanel(), bellWhat(), Card(), CardHost() (+37 more)

### Community 77 - "Community 77"
Cohesion: 0.12
Nodes (43): DOM, MyReferrals(), Referrals(), addRow(), application(), check(), checkPerson(), duplicatesOf() (+35 more)

### Community 78 - "Community 78"
Cohesion: 0.09
Nodes (41): overridesOf(), permissionsOf(), adminCount(), availableActions(), EXEC_ACTION, IT_WAITING_KIND, MONTHS, needsBreakGlass() (+33 more)

### Community 79 - "Community 79"
Cohesion: 0.10
Nodes (37): paymentUrl(), payNews(), settlementUrl(), Content(), Manage(), ORDER, Settlement(), steps() (+29 more)

### Community 80 - "Community 80"
Cohesion: 0.12
Nodes (41): Content(), RecruitmentOpening(), route(), WORDS, ageDom(), OpeningDialog(), start(), getOffice() (+33 more)

### Community 81 - "Community 81"
Cohesion: 0.13
Nodes (40): AnswerDialog(), Content(), FLOW, RecruitmentOffer(), steps(), WORDS, DOM, OfferDialog() (+32 more)

### Community 82 - "Community 82"
Cohesion: 0.12
Nodes (42): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, box(), byDate() (+34 more)

### Community 83 - "Community 83"
Cohesion: 0.13
Nodes (40): candidatesFor(), moveProblem(), offersOf(), interviewsFor(), mayRecordOutcome(), maySeeInterview(), box(), markRecNoticeRead() (+32 more)

### Community 84 - "Community 84"
Cohesion: 0.07
Nodes (20): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS, N_PATH, CountUp() (+12 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (40): newest(), oldest(), read(), when(), FIX_IDS, FIX_TONE, fixView(), lastNote() (+32 more)

### Community 86 - "Community 86"
Cohesion: 0.13
Nodes (40): InterviewItem(), OUTCOME_DOM, OutcomeDialog(), REC_DOM, Scale(), Scorecards(), byTime(), calendarInterviews() (+32 more)

### Community 87 - "Community 87"
Cohesion: 0.12
Nodes (40): asFields(), asForm(), dayList(), hrs(), MON_FIRST, packWords(), RATE_LABEL, allPacks() (+32 more)

### Community 88 - "Community 88"
Cohesion: 0.12
Nodes (40): audiencePeople(), allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey(), box, breakdown() (+32 more)

### Community 89 - "Community 89"
Cohesion: 0.11
Nodes (40): resetCompanyProfile(), resetAllDevices(), ACCURACY_LIMIT_M, active(), answer(), applyChange(), blank(), cancelLocationChange() (+32 more)

### Community 90 - "Community 90"
Cohesion: 0.09
Nodes (31): OVERRIDABLE, approvalChainFor(), DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, buildRecord(), clearError() (+23 more)

### Community 91 - "Community 91"
Cohesion: 0.14
Nodes (38): audienceProblem(), saveEvent(), box, DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN (+30 more)

### Community 92 - "Community 92"
Cohesion: 0.11
Nodes (37): BulkAttendance(), Content(), IDS, MARK_WORDS, OUTCOME, plural(), RANK, active() (+29 more)

### Community 93 - "Community 93"
Cohesion: 0.13
Nodes (37): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+29 more)

### Community 94 - "Community 94"
Cohesion: 0.15
Nodes (38): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+30 more)

### Community 95 - "Community 95"
Cohesion: 0.11
Nodes (33): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, AuthLayout(), BrandPanel(), DEMO_PICKS (+25 more)

### Community 96 - "Community 96"
Cohesion: 0.12
Nodes (35): Content(), issuedOn(), Letters(), ReminderRulesCard(), Icon(), ICONS, issuedOn(), JobHistoryCard() (+27 more)

### Community 97 - "Community 97"
Cohesion: 0.06
Nodes (26): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+18 more)

### Community 98 - "Community 98"
Cohesion: 0.17
Nodes (36): AdvancesTab(), MoneyForm(), recoveryView(), active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor() (+28 more)

### Community 99 - "Community 99"
Cohesion: 0.11
Nodes (36): changesXml(), CLAIM_LEDGERS, claimItem(), EARNING, entryXml(), envelope(), fingerprint(), flag() (+28 more)

### Community 100 - "Community 100"
Cohesion: 0.09
Nodes (35): BellReminders(), active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy() (+27 more)

### Community 101 - "Community 101"
Cohesion: 0.15
Nodes (34): actionWords(), Countdown(), NoticeCard(), NoticeKv(), NoticeLine(), NoticeNote(), reasonField, STATE_TONE (+26 more)

### Community 102 - "Community 102"
Cohesion: 0.10
Nodes (34): csv(), SettingsCard(), cityList(), cityTier(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail() (+26 more)

### Community 103 - "Community 103"
Cohesion: 0.12
Nodes (31): initialsOf(), addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel() (+23 more)

### Community 104 - "Community 104"
Cohesion: 0.11
Nodes (32): IMPORT_NOTE, LEDGER_COLUMNS, RESULT_COLUMNS, TONE, amountText(), cleanText(), apart(), cell() (+24 more)

### Community 105 - "Community 105"
Cohesion: 0.15
Nodes (33): RecoveryCard(), active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow() (+25 more)

### Community 106 - "Community 106"
Cohesion: 0.13
Nodes (34): PayDialog(), localDay(), isMonth(), peopleOf(), approvedRun(), bankOf(), change(), csvOf() (+26 more)

### Community 107 - "Community 107"
Cohesion: 0.13
Nodes (34): companyName(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+26 more)

### Community 108 - "Community 108"
Cohesion: 0.11
Nodes (32): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+24 more)

### Community 109 - "Community 109"
Cohesion: 0.09
Nodes (33): ATTENDANCE_RULES, clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs (+25 more)

### Community 110 - "Community 110"
Cohesion: 0.18
Nodes (32): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), cleanPeople() (+24 more)

### Community 111 - "Community 111"
Cohesion: 0.16
Nodes (30): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+22 more)

### Community 112 - "Community 112"
Cohesion: 0.16
Nodes (31): itItem(), ox1Waiting(), shiftItem(), waitingFor(), planTaskItem(), exitTasksFor(), active(), answerReopen() (+23 more)

### Community 113 - "Community 113"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 114 - "Community 114"
Cohesion: 0.16
Nodes (32): qtyHundredths(), stockApplyRow(), stockContext(), active(), addMovement(), addStockItem(), copy(), fail() (+24 more)

### Community 115 - "Community 115"
Cohesion: 0.15
Nodes (32): active(), box(), CANNED_MAX, copy(), createTicket(), DONE, DUE_DEFAULTS, DUE_MAX (+24 more)

### Community 116 - "Community 116"
Cohesion: 0.18
Nodes (31): checkInChoices(), active(), card(), clip(), dateFrom(), DAYS, done(), firstName() (+23 more)

### Community 117 - "Community 117"
Cohesion: 0.13
Nodes (29): n(), perfNews(), perfNewsCount(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box() (+21 more)

### Community 118 - "Community 118"
Cohesion: 0.17
Nodes (30): LicenceDialog(), vendorsFor(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy() (+22 more)

### Community 119 - "Community 119"
Cohesion: 0.22
Nodes (29): bytesOf(), Content(), Controls(), SalaryLine(), Ticket(), TicketId(), when(), capital() (+21 more)

### Community 120 - "Community 120"
Cohesion: 0.24
Nodes (28): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+20 more)

### Community 121 - "Community 121"
Cohesion: 0.13
Nodes (27): PLAN_STATUS, PAY_STATE, active(), cleanFilters(), clearSavedFilters(), dateFilters, DEFS, deptFilter() (+19 more)

### Community 122 - "Community 122"
Cohesion: 0.17
Nodes (28): advanceVoucher(), checkLedgers(), claimVouchers(), deductionItem(), earningItem(), ledgerRows(), makeVoucher(), monthName() (+20 more)

### Community 123 - "Community 123"
Cohesion: 0.17
Nodes (25): DOM, Item(), MySuggestions(), openFile(), sentWords(), TONE, nameOf(), randomCode() (+17 more)

### Community 124 - "Community 124"
Cohesion: 0.09
Nodes (23): AREAS, allEvents(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read(), resetAuditTrail() (+15 more)

### Community 125 - "Community 125"
Cohesion: 0.14
Nodes (25): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+17 more)

### Community 126 - "Community 126"
Cohesion: 0.16
Nodes (25): getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy(), fail() (+17 more)

### Community 127 - "Community 127"
Cohesion: 0.22
Nodes (27): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+19 more)

### Community 128 - "Community 128"
Cohesion: 0.15
Nodes (27): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+19 more)

### Community 129 - "Community 129"
Cohesion: 0.12
Nodes (26): headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el() (+18 more)

### Community 130 - "Community 130"
Cohesion: 0.15
Nodes (24): accentHexOf(), setAccent(), setPref(), usePrefs(), recNews(), wishNews(), hexToHsl(), parseHex() (+16 more)

### Community 131 - "Community 131"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 132 - "Community 132"
Cohesion: 0.14
Nodes (25): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportFile() (+17 more)

### Community 133 - "Community 133"
Cohesion: 0.16
Nodes (21): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), Avatar(), initialsOf() (+13 more)

### Community 134 - "Community 134"
Cohesion: 0.12
Nodes (24): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), TallySettings(), DepartmentsMatched(), cleanName() (+16 more)

### Community 135 - "Community 135"
Cohesion: 0.16
Nodes (25): cell(), Content(), d(), preview(), BAND_NAME, BandBadge(), bandChange(), bandText() (+17 more)

### Community 136 - "Community 136"
Cohesion: 0.17
Nodes (25): HR_KINDS, KIND_INFO, SLA_DEFAULTS, active(), copy(), currentRules(), defaultRules(), fail() (+17 more)

### Community 137 - "Community 137"
Cohesion: 0.16
Nodes (25): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+17 more)

### Community 138 - "Community 138"
Cohesion: 0.18
Nodes (24): BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField, PRIMARY (+16 more)

### Community 139 - "Community 139"
Cohesion: 0.18
Nodes (21): active(), appCounts(), appOf(), box(), checkSettings(), clean(), connectApp(), connectedApp() (+13 more)

### Community 140 - "Community 140"
Cohesion: 0.19
Nodes (22): active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check(), fail(), lastChanged() (+14 more)

### Community 141 - "Community 141"
Cohesion: 0.09
Nodes (21): decider(), approve(), submit(), showEmployerBox(), CALENDAR, DIRECTORY, LEARNING, ORG_CHART (+13 more)

### Community 142 - "Community 142"
Cohesion: 0.21
Nodes (18): NovaSettings(), Settings(), T1_COLUMNS, T1_ROWS(), AboutApp(), Buttons(), changedWords(), CompanyDetails() (+10 more)

### Community 143 - "Community 143"
Cohesion: 0.21
Nodes (22): active(), actorName(), areaOf(), auditCsv(), auditRows(), byName(), CSV_COLS, fail() (+14 more)

### Community 144 - "Community 144"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 145 - "Community 145"
Cohesion: 0.13
Nodes (18): ABOUT, POLICIES, RT3_GROUPS, find(), GROUP_DOM, pageLook(), INFO, PL1_NAV (+10 more)

### Community 146 - "Community 146"
Cohesion: 0.15
Nodes (21): readChosen(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent() (+13 more)

### Community 147 - "Community 147"
Cohesion: 0.13
Nodes (20): STAGE_NAME, amountInput, categorySelect, chainList, clearError(), currentAmount(), dateInput, FIELD (+12 more)

### Community 148 - "Community 148"
Cohesion: 0.21
Nodes (19): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+11 more)

### Community 149 - "Community 149"
Cohesion: 0.21
Nodes (19): baseDark(), baseLight(), chartOrder(), contrast(), DARK, DEFAULT_ACCENT, derive(), hslToHex() (+11 more)

### Community 150 - "Community 150"
Cohesion: 0.19
Nodes (19): dayWords(), FileField(), ImportBlock(), many(), MastersSheet(), ReconcileSheet(), Warnings(), inrPaise() (+11 more)

### Community 151 - "Community 151"
Cohesion: 0.19
Nodes (19): active(), calendarItems(), calendarPeople(), calendarScopes(), fail(), isApprover(), isLeap(), LAYER_ORDER (+11 more)

### Community 152 - "Community 152"
Cohesion: 0.24
Nodes (18): inAudience(), allEvents(), answersFor(), box, calendarEvents(), cancelEvent(), deleteEvent(), EVENT_STATUS (+10 more)

### Community 153 - "Community 153"
Cohesion: 0.28
Nodes (17): active(), BELL_MODES, bellMode(), bellOn(), companyOn(), eventOf(), eventsFor(), fail() (+9 more)

### Community 154 - "Community 154"
Cohesion: 0.23
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 155 - "Community 155"
Cohesion: 0.32
Nodes (15): Directory(), NONE, PersonCard(), active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv() (+7 more)

### Community 156 - "Community 156"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 157 - "Community 157"
Cohesion: 0.18
Nodes (17): cancelsOf(), isBalanced(), reconcile(), compareVouchers(), compareWithTally(), historyNow(), holds(), inScope() (+9 more)

### Community 158 - "Community 158"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 159 - "Community 159"
Cohesion: 0.16
Nodes (14): askedTicket(), MyTickets(), PRIORITY_TONE, STATUS_TONE, Suggestions(), Words(), GRIEVANCE, HELPDESK_CATEGORIES (+6 more)

### Community 160 - "Community 160"
Cohesion: 0.13
Nodes (7): dateFilters, daysBetween(), deptName(), FT1_DEFS, FT1_GROUPS, LIVE_EXIT, nameOf()

### Community 161 - "Community 161"
Cohesion: 0.23
Nodes (11): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+3 more)

### Community 162 - "Community 162"
Cohesion: 0.26
Nodes (12): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, read(), setWide(), storedChoice() (+4 more)

### Community 163 - "Community 163"
Cohesion: 0.21
Nodes (10): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, ROLE_KEYS, SELF_SERVICE (+2 more)

### Community 164 - "Community 164"
Cohesion: 0.39
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 165 - "Community 165"
Cohesion: 0.17
Nodes (7): active(), copy(), OPTIONS, optionWords(), SECTION_KEYS, SECTIONS, MB

### Community 166 - "Community 166"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 167 - "Community 167"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 168 - "Community 168"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 169 - "Community 169"
Cohesion: 0.31
Nodes (8): CSV_LIMITS, decodeText(), RFC-4180, protectCell(), quote(), toCsv(), tooMany(), utf8()

### Community 170 - "Community 170"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 171 - "Community 171"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 174 - "Community 174"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1546 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 112` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 25`, `Community 27`, `Community 28`, `Community 29`, `Community 32`, `Community 33`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 55`, `Community 57`, `Community 58`, `Community 59`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 77`, `Community 78`, `Community 79`, `Community 82`, `Community 83`, `Community 85`, `Community 86`, `Community 87`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 96`, `Community 98`, `Community 100`, `Community 101`, `Community 102`, `Community 105`, `Community 106`, `Community 107`, `Community 109`, `Community 110`, `Community 111`, `Community 114`, `Community 115`, `Community 116`, `Community 117`, `Community 118`, `Community 120`, `Community 121`, `Community 122`, `Community 123`, `Community 125`, `Community 126`, `Community 127`, `Community 128`, `Community 131`, `Community 132`, `Community 136`, `Community 137`, `Community 138`, `Community 139`, `Community 140`, `Community 142`, `Community 143`, `Community 144`, `Community 147`, `Community 148`, `Community 151`, `Community 153`, `Community 155`, `Community 156`, `Community 157`, `Community 160`, `Community 165`, `Community 168`?**
  _High betweenness centrality (0.140) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.02954014249105911 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 13` to `Community 1`, `Community 2`, `Community 17`, `Community 18`, `Community 23`, `Community 28`, `Community 29`, `Community 31`, `Community 33`, `Community 35`, `Community 36`, `Community 42`, `Community 43`, `Community 46`, `Community 47`, `Community 48`, `Community 50`, `Community 52`, `Community 53`, `Community 57`, `Community 59`, `Community 61`, `Community 62`, `Community 65`, `Community 66`, `Community 68`, `Community 69`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 77`, `Community 78`, `Community 80`, `Community 81`, `Community 82`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 96`, `Community 98`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 105`, `Community 106`, `Community 107`, `Community 110`, `Community 112`, `Community 114`, `Community 115`, `Community 116`, `Community 117`, `Community 118`, `Community 119`, `Community 120`, `Community 121`, `Community 122`, `Community 123`, `Community 124`, `Community 125`, `Community 126`, `Community 127`, `Community 128`, `Community 131`, `Community 132`, `Community 134`, `Community 136`, `Community 138`, `Community 139`, `Community 140`, `Community 142`, `Community 143`, `Community 144`, `Community 148`, `Community 151`, `Community 152`, `Community 153`, `Community 155`, `Community 157`, `Community 165`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.04754913568553161 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 10` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 135`, `Community 11`, `Community 12`, `Community 13`, `Community 142`, `Community 137`, `Community 14`, `Community 18`, `Community 20`, `Community 22`, `Community 23`, `Community 150`, `Community 30`, `Community 159`, `Community 32`, `Community 161`, `Community 35`, `Community 37`, `Community 38`, `Community 40`, `Community 41`, `Community 44`, `Community 47`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 55`, `Community 58`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 68`, `Community 75`, `Community 76`, `Community 79`, `Community 80`, `Community 81`, `Community 85`, `Community 86`, `Community 92`, `Community 95`, `Community 97`, `Community 98`, `Community 101`, `Community 103`, `Community 104`, `Community 105`, `Community 116`, `Community 119`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.027562189054726367 - nodes in this community are weakly interconnected._