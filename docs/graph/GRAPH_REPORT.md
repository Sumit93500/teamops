# Graph Report - officeos  (2026-12-24)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8833 nodes · 45180 edges · 156 communities (152 shown, 4 thin omitted)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 601 edges
2. `getUser()` - 582 edges
3. `useData()` - 464 edges
4. `logEvent()` - 377 edges
5. `formatDay()` - 373 edges
6. `useToast()` - 346 edges
7. `bump()` - 332 edges
8. `Card()` - 315 edges
9. `pageUrl()` - 287 edges
10. `save()` - 271 edges

## Surprising Connections (you probably didn't know these)
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `box()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/integrations.js → app/src/shell/navFolds.js
- `resetIntegrations()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/integrations.js → app/src/shell/navFolds.js
- `write()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/integrations.js → app/src/shell/navFolds.js
- `addDocumentVersion()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/company-documents.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (156 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (218): Badge(), CHIP_ARROW, EmptyState(), Icon(), NO_DATA, NotBuilt(), Ring(), Stepper() (+210 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (245): assetWhat(), movementEvent(), allAssetRequests(), CHAIN, decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage() (+237 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (201): DeltaChip(), Spark(), StatCard(), StatStrip(), BarRows(), ChartCard(), monthSpan(), HeatGrid() (+193 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (199): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+191 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (179): initialsOf(), COMPANY, PRODUCT, tabTitle(), signOutNow(), NotPorted(), About(), AboutThisApp() (+171 more)

### Community 5 - "Community 5"
Cohesion: 0.02
Nodes (171): ColumnChart(), NO_DATA, NoData(), TableDetached, FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText() (+163 more)

### Community 6 - "Community 6"
Cohesion: 0.05
Nodes (170): useConfirm(), Segmented(), Card(), Pill(), useData(), Engagement(), TABS, CompleteCard() (+162 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (157): statusRank(), leaveWhat(), requestName(), activityText(), BalanceCard(), Balances(), BAR, HEADS (+149 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (140): ASSET_FLOW, CORRECTION_FLOW, decider(), IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW (+132 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (130): ActionsCell(), changesAtOnce(), editBlocked(), attentionItems(), dashPlan(), dashTiles(), ok, NAV (+122 more)

### Community 10 - "Community 10"
Cohesion: 0.03
Nodes (133): applyPermissions(), assetsFor(), clearError(), form, showError(), activeInput, addBtn, buildCard() (+125 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (123): figuresOf(), lopOf(), parts(), runRows(), withNewEngine(), monthlyRuns(), alertText(), approverNames() (+115 more)

### Community 12 - "Community 12"
Cohesion: 0.07
Nodes (121): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+113 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (120): skippedEntry(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain (+112 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (111): Content(), ICON, PayrollInputs(), TABS, advancePast(), AdvancesPayTab(), BonusesTab(), EligibleDialog() (+103 more)

### Community 15 - "Community 15"
Cohesion: 0.03
Nodes (94): ATT_REQUESTS, CONNECTED_APPS, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, MASTER_DATA (+86 more)

### Community 16 - "Community 16"
Cohesion: 0.06
Nodes (108): audienceProblem(), audienceWords(), allEvents(), answersFor(), box, cancelEvent(), deleteEvent(), EVENT_STATUS (+100 more)

### Community 17 - "Community 17"
Cohesion: 0.04
Nodes (107): PersonCell(), leaveRow(), decidedAt(), LeaveApprovals(), stageBadge(), STATS, TABS, CAPPED (+99 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (102): datesOf(), LIVE, localDay(), MyPlacesCard(), personName(), PLACE_FLOW, placeDetails(), placeRows() (+94 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (94): ADDABLE, Content(), day(), EntryDialog(), GROUPS, ImportDialog(), linkOf(), ListPanel() (+86 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (90): ALSO_FOR_MANAGERS, ROUTES, load(), createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay() (+82 more)

### Community 21 - "Community 21"
Cohesion: 0.05
Nodes (87): recordsStart(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightCheckOutJudge(), nightFixHours(), nightFixWindow(), resetNightFix(), setNightFixHours() (+79 more)

### Community 22 - "Community 22"
Cohesion: 0.05
Nodes (82): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+74 more)

### Community 23 - "Community 23"
Cohesion: 0.08
Nodes (83): change(), setRecoveryPlan(), skipMonth(), active(), badReason(), clean(), copy(), fail() (+75 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (82): noteFree(), corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf() (+74 more)

### Community 25 - "Community 25"
Cohesion: 0.04
Nodes (64): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+56 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (81): shiftDayOf(), dayProblem(), checkInRefusal(), checkOutRefusal(), MODES, storedRecord(), missedCheckOut(), openRecord() (+73 more)

### Community 27 - "Community 27"
Cohesion: 0.08
Nodes (65): Application(), Candidate(), Content(), DONE, LIVE_OFFER, Referrals(), Content(), Manage() (+57 more)

### Community 28 - "Community 28"
Cohesion: 0.06
Nodes (74): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), defaultMonth(), DOW (+66 more)

### Community 29 - "Community 29"
Cohesion: 0.09
Nodes (77): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+69 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (67): badgeOf(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), StageBadge() (+59 more)

### Community 31 - "Community 31"
Cohesion: 0.09
Nodes (74): RKEY(), taskPage(), EXIT_FLOW, exitItem(), PENDING, taskLink(), WITHDRAWAL_FLOW, withdrawalItem() (+66 more)

### Community 32 - "Community 32"
Cohesion: 0.05
Nodes (65): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+57 more)

### Community 33 - "Community 33"
Cohesion: 0.06
Nodes (63): useTableFilters(), ColumnsButton(), ExportMenu(), Field(), FiltersButton(), FORMATS, Icon(), usePop() (+55 more)

### Community 34 - "Community 34"
Cohesion: 0.09
Nodes (69): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+61 more)

### Community 35 - "Community 35"
Cohesion: 0.07
Nodes (68): allRegularizations(), runTotals(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys(), PASSED (+60 more)

### Community 36 - "Community 36"
Cohesion: 0.07
Nodes (65): AreaChart(), AreaPlot, BarChart(), BarPlot, CHART_EMPTY, chartTable(), DonutChart(), DonutPlot (+57 more)

### Community 37 - "Community 37"
Cohesion: 0.06
Nodes (58): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), ConnectedApp() (+50 more)

### Community 38 - "Community 38"
Cohesion: 0.09
Nodes (68): hrRoute(), adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf() (+60 more)

### Community 39 - "Community 39"
Cohesion: 0.06
Nodes (63): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+55 more)

### Community 40 - "Community 40"
Cohesion: 0.05
Nodes (60): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DONE_IS_APPROVED, ICON, MAP, MODULE_LABEL (+52 more)

### Community 41 - "Community 41"
Cohesion: 0.11
Nodes (66): goalSettingClosed(), goalSettingOpen(), goalWindow(), joined(), periodFor(), active(), addGoalComment(), addProgress() (+58 more)

### Community 42 - "Community 42"
Cohesion: 0.07
Nodes (64): newest(), oldest(), read(), when(), fixView(), active(), BULK_LEAVE_TYPES, BULK_MARKS (+56 more)

### Community 43 - "Community 43"
Cohesion: 0.07
Nodes (61): departmentName(), initialsFrom(), orDash(), profileOf(), allEvents(), PLAN_STATUS, byName(), MAX_LEVELS (+53 more)

### Community 44 - "Community 44"
Cohesion: 0.08
Nodes (32): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+24 more)

### Community 45 - "Community 45"
Cohesion: 0.06
Nodes (62): CATEGORIES, CATEGORY_KEYS, chainFor(), EXPENSE_POLICY, STAGES, applied(), approverMustPay(), at() (+54 more)

### Community 46 - "Community 46"
Cohesion: 0.07
Nodes (54): DecisionLine(), decisionOf(), StatusPill(), AttendanceRequests(), Content(), BulkAttendance(), Content(), IDS (+46 more)

### Community 47 - "Community 47"
Cohesion: 0.10
Nodes (59): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+51 more)

### Community 48 - "Community 48"
Cohesion: 0.08
Nodes (54): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+46 more)

### Community 49 - "Community 49"
Cohesion: 0.08
Nodes (56): registerBox, sample(), SAMPLE_AT(), qtyHundredths(), stockApplyRow(), stockContext(), addDays(), at() (+48 more)

### Community 50 - "Community 50"
Cohesion: 0.07
Nodes (55): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+47 more)

### Community 51 - "Community 51"
Cohesion: 0.09
Nodes (55): wishNews(), BANNER, CelebrationBanner(), CelebrationsCard(), clock(), Confetti(), Face(), first() (+47 more)

### Community 52 - "Community 52"
Cohesion: 0.10
Nodes (53): ADV_TONE, advanceItem(), CLAIM_KINDS, ClaimExtras(), csv(), datesOf(), Flag(), STATE_TONE (+45 more)

### Community 53 - "Community 53"
Cohesion: 0.10
Nodes (53): DOM, MyOpenings(), Openings(), Openings(), Candidates(), Content(), RecruitmentOpening(), route() (+45 more)

### Community 54 - "Community 54"
Cohesion: 0.11
Nodes (56): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+48 more)

### Community 55 - "Community 55"
Cohesion: 0.10
Nodes (55): flagWords(), nameOf(), RouteFlags(), JobHistoryCard(), RecordChangeDialog(), escalationWords(), active(), allJobChanges() (+47 more)

### Community 56 - "Community 56"
Cohesion: 0.10
Nodes (52): viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD (+44 more)

### Community 57 - "Community 57"
Cohesion: 0.12
Nodes (54): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+46 more)

### Community 58 - "Community 58"
Cohesion: 0.15
Nodes (53): dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy() (+45 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (43): PersonSub(), Content(), ExitPlan(), Content(), EXIT_TONE, Exits(), ICON, LIVE (+35 more)

### Community 60 - "Community 60"
Cohesion: 0.08
Nodes (44): refreshPrefs(), AutoBackLink(), BackLink(), bump(), FallbackBack(), may(), subs, useBack() (+36 more)

### Community 61 - "Community 61"
Cohesion: 0.06
Nodes (48): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+40 more)

### Community 62 - "Community 62"
Cohesion: 0.09
Nodes (50): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+42 more)

### Community 63 - "Community 63"
Cohesion: 0.09
Nodes (48): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+40 more)

### Community 64 - "Community 64"
Cohesion: 0.09
Nodes (49): planTaskItem(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy() (+41 more)

### Community 65 - "Community 65"
Cohesion: 0.15
Nodes (49): Content(), CountForm(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW (+41 more)

### Community 66 - "Community 66"
Cohesion: 0.13
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 67 - "Community 67"
Cohesion: 0.12
Nodes (46): average(), InterviewDialog(), InterviewItem(), OUTCOME_DOM, OutcomeDialog(), REC_DOM, Scale(), Scorecard() (+38 more)

### Community 68 - "Community 68"
Cohesion: 0.11
Nodes (45): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+37 more)

### Community 69 - "Community 69"
Cohesion: 0.15
Nodes (44): addRow(), application(), candidateFor(), candidatesFor(), check(), checkPerson(), duplicatesOf(), linkOpening() (+36 more)

### Community 70 - "Community 70"
Cohesion: 0.13
Nodes (46): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+38 more)

### Community 71 - "Community 71"
Cohesion: 0.07
Nodes (45): recNews(), BELL_SELECTOR, BellCounts(), bellListeners, BellPanel(), bellWhat(), Card(), CardHost() (+37 more)

### Community 72 - "Community 72"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 73 - "Community 73"
Cohesion: 0.09
Nodes (40): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, OfficeMark(), initialsFrom(), inRail() (+32 more)

### Community 74 - "Community 74"
Cohesion: 0.10
Nodes (43): itDeskNumbers(), ANNOUNCEMENTS, dashCounts(), LISTS, num(), payrollState(), plural(), TASK_ROWS (+35 more)

### Community 75 - "Community 75"
Cohesion: 0.08
Nodes (43): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+35 more)

### Community 76 - "Community 76"
Cohesion: 0.08
Nodes (41): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), cleanAuditFilters() (+33 more)

### Community 77 - "Community 77"
Cohesion: 0.10
Nodes (37): Reason(), getVersion(), listeners, subscribe(), useVersion(), BudgetGrid(), Budgets(), Content() (+29 more)

### Community 78 - "Community 78"
Cohesion: 0.10
Nodes (43): settlementUrl(), NoticeNote(), DOM, EncashCard(), GratuityYearsCard(), netWords(), PlanSettlement(), SettlementsTab() (+35 more)

### Community 79 - "Community 79"
Cohesion: 0.09
Nodes (42): itItem(), ox1Waiting(), shiftItem(), waitingCount(), waitingFor(), creditOvertime(), plusDays(), resetCompOff() (+34 more)

### Community 80 - "Community 80"
Cohesion: 0.06
Nodes (31): EMPLOYMENT_SAMPLE, EMPLOYMENT_TYPES, employmentKind(), bad(), byName(), COLUMNS, context(), EMPLOYEES_FORM (+23 more)

### Community 81 - "Community 81"
Cohesion: 0.08
Nodes (36): aBox(), cancelNoticeAction(), clean(), copy(), fail(), gBox(), gradeNoticeFor(), gradeNoticeList() (+28 more)

### Community 82 - "Community 82"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 83 - "Community 83"
Cohesion: 0.09
Nodes (38): celebrationFields(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+30 more)

### Community 84 - "Community 84"
Cohesion: 0.11
Nodes (41): box, companyValues(), DEFAULT_VALUES, VALUE_COLORS, VALUES_MAX, VALUES_MIN, ABOUT_MAX, active() (+33 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (43): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+35 more)

### Community 86 - "Community 86"
Cohesion: 0.12
Nodes (42): active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS, cadenceOf() (+34 more)

### Community 87 - "Community 87"
Cohesion: 0.13
Nodes (40): AnswerDialog(), Content(), FLOW, RecruitmentOffer(), steps(), WORDS, getOffice(), rawCandidate() (+32 more)

### Community 88 - "Community 88"
Cohesion: 0.09
Nodes (39): cancelRegularization(), calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths() (+31 more)

### Community 89 - "Community 89"
Cohesion: 0.10
Nodes (37): active(), box(), calendarItems(), calendarPeople(), calendarScopes(), dates(), fail(), isApprover() (+29 more)

### Community 90 - "Community 90"
Cohesion: 0.15
Nodes (39): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+31 more)

### Community 91 - "Community 91"
Cohesion: 0.09
Nodes (39): isValidDate(), active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy() (+31 more)

### Community 92 - "Community 92"
Cohesion: 0.15
Nodes (39): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+31 more)

### Community 93 - "Community 93"
Cohesion: 0.12
Nodes (36): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+28 more)

### Community 94 - "Community 94"
Cohesion: 0.09
Nodes (36): Attention(), clock12(), firstName(), greetingFor(), Hero(), Icon(), ITEM_ICON, markNeeded() (+28 more)

### Community 95 - "Community 95"
Cohesion: 0.12
Nodes (33): Kv(), ACTION, askWhom(), ChangeForm(), Content(), day(), HomeCard(), KIND_HINT (+25 more)

### Community 96 - "Community 96"
Cohesion: 0.17
Nodes (35): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), choicesFor() (+27 more)

### Community 97 - "Community 97"
Cohesion: 0.16
Nodes (32): RecoveryCard(), active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow() (+24 more)

### Community 98 - "Community 98"
Cohesion: 0.10
Nodes (31): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+23 more)

### Community 99 - "Community 99"
Cohesion: 0.11
Nodes (31): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+23 more)

### Community 100 - "Community 100"
Cohesion: 0.13
Nodes (29): AREAS, ConnectedApps(), Content(), dayOf(), STATE_TONE, active(), APP_STATE, appCounts() (+21 more)

### Community 101 - "Community 101"
Cohesion: 0.11
Nodes (27): OVERRIDABLE, approvalChainFor(), buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field() (+19 more)

### Community 102 - "Community 102"
Cohesion: 0.20
Nodes (31): audiencePeople(), inAudience(), officeId(), aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active() (+23 more)

### Community 103 - "Community 103"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 104 - "Community 104"
Cohesion: 0.12
Nodes (31): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), resetCompanyProfile(), resetCredentials() (+23 more)

### Community 105 - "Community 105"
Cohesion: 0.14
Nodes (28): n(), perfNews(), perfNewsCount(), reviewsDue(), AMOUNT_MAX, box(), cleanNumbers(), copy() (+20 more)

### Community 106 - "Community 106"
Cohesion: 0.20
Nodes (29): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), allAdvances() (+21 more)

### Community 107 - "Community 107"
Cohesion: 0.16
Nodes (29): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+21 more)

### Community 108 - "Community 108"
Cohesion: 0.19
Nodes (29): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+21 more)

### Community 109 - "Community 109"
Cohesion: 0.11
Nodes (24): byDue(), Content(), dueWords(), MyTodo(), Row(), sectionOf(), SECTIONS, Sections() (+16 more)

### Community 110 - "Community 110"
Cohesion: 0.12
Nodes (27): BONUS_DOM, Candidates(), Content(), ICON, Interviews(), Offers(), Recruitment(), REF_DOM (+19 more)

### Community 111 - "Community 111"
Cohesion: 0.16
Nodes (27): cache, closeAllTabs(), closeTab(), emit(), homeTab(), Icon(), leaving, listeners (+19 more)

### Community 112 - "Community 112"
Cohesion: 0.14
Nodes (28): APPROVAL_KINDS, FIXED_KINDS, HR_KINDS, KIND_INFO, KIND_WORDS, SLA_DEFAULTS, active(), copy() (+20 more)

### Community 113 - "Community 113"
Cohesion: 0.16
Nodes (24): NovaMark(), AuthLayout(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+16 more)

### Community 114 - "Community 114"
Cohesion: 0.22
Nodes (27): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+19 more)

### Community 115 - "Community 115"
Cohesion: 0.14
Nodes (27): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+19 more)

### Community 116 - "Community 116"
Cohesion: 0.15
Nodes (26): box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS, applicationOf(), bonusEarned() (+18 more)

### Community 117 - "Community 117"
Cohesion: 0.15
Nodes (23): empty(), eventsFor(), read(), active(), addMyDocument(), box(), clean(), DOCS_MAX (+15 more)

### Community 118 - "Community 118"
Cohesion: 0.16
Nodes (18): ABOUT, Content(), ExportData(), firstOfMonth(), MAX, Content(), ExportPay(), cell() (+10 more)

### Community 119 - "Community 119"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 120 - "Community 120"
Cohesion: 0.22
Nodes (20): paymentUrl(), payNews(), SETTLEMENT, active(), BELL_MODES, bellMode(), bellOn(), companyOn() (+12 more)

### Community 121 - "Community 121"
Cohesion: 0.19
Nodes (21): baseDark(), baseLight(), chartOrder(), contrast(), DARK, DEFAULT_ACCENT, derive(), hexToHsl() (+13 more)

### Community 122 - "Community 122"
Cohesion: 0.13
Nodes (21): balanceList, chainList, clearError(), durationSelect, FIELD, form, fromInput, phoneInput (+13 more)

### Community 123 - "Community 123"
Cohesion: 0.22
Nodes (20): slipsFor(), slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label() (+12 more)

### Community 124 - "Community 124"
Cohesion: 0.17
Nodes (17): find(), INFO, isPl1Page(), mayOpenPl1Page(), PL1_NAV, POLICY_ICON, ICONS, SECTION_ICONS (+9 more)

### Community 125 - "Community 125"
Cohesion: 0.18
Nodes (16): companyInitial(), signInAs(), BrandPanel(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+8 more)

### Community 126 - "Community 126"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 128 - "Community 128"
Cohesion: 0.20
Nodes (18): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+10 more)

### Community 129 - "Community 129"
Cohesion: 0.21
Nodes (18): getExpense(), allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX (+10 more)

### Community 130 - "Community 130"
Cohesion: 0.23
Nodes (16): accountOf(), unlockAccount(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked() (+8 more)

### Community 131 - "Community 131"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 132 - "Community 132"
Cohesion: 0.20
Nodes (15): cityList(), cityTier(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS (+7 more)

### Community 133 - "Community 133"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 134 - "Community 134"
Cohesion: 0.21
Nodes (12): PAGE, CANDIDATE, MY_INTERVIEWS, MY_OPENINGS, OFFER, OPENING, RECRUITMENT, CHILD_PAGES (+4 more)

### Community 135 - "Community 135"
Cohesion: 0.19
Nodes (14): ReportList(), RT3_GROUPS, GROUP_DOM, BY_REPORT_GROUP, FIRST, GROUP_ORDER, groupDom(), groupOf() (+6 more)

### Community 136 - "Community 136"
Cohesion: 0.23
Nodes (13): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+5 more)

### Community 137 - "Community 137"
Cohesion: 0.24
Nodes (13): accentHexOf(), setAccent(), setPref(), usePrefs(), parseHex(), AppearancePanel(), motionWords(), options() (+5 more)

### Community 138 - "Community 138"
Cohesion: 0.26
Nodes (12): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, read(), setWide(), storedChoice() (+4 more)

### Community 139 - "Community 139"
Cohesion: 0.35
Nodes (12): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+4 more)

### Community 140 - "Community 140"
Cohesion: 0.29
Nodes (10): allLinks(), approvedOf(), box(), claimedOf(), claimsLinkedTo(), copy(), linkOf(), LIVE_CLAIM (+2 more)

### Community 141 - "Community 141"
Cohesion: 0.39
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 142 - "Community 142"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 143 - "Community 143"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 144 - "Community 144"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 145 - "Community 145"
Cohesion: 0.47
Nodes (9): active(), copy(), deleteView(), fail(), MAX_NAME, read(), reportOf(), saveView() (+1 more)

### Community 146 - "Community 146"
Cohesion: 0.36
Nodes (7): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS, N_PATH

### Community 147 - "Community 147"
Cohesion: 0.29
Nodes (7): PAYROLL_INPUTS, PETTY_CASH, custodian(), isMoneyPage(), mayOpenMoneyPage(), MONEY_ITEMS, MONEY_PAGES

### Community 148 - "Community 148"
Cohesion: 0.57
Nodes (6): edges(), revealPicked(), scan(), startTabStrips(), wire(), wired

### Community 149 - "Community 149"
Cohesion: 0.47
Nodes (5): routeAccess(), ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage()

### Community 150 - "Community 150"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 151 - "Community 151"
Cohesion: 0.53
Nodes (5): allMail(), empty(), links, queueMail(), read()

### Community 154 - "Community 154"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **3 isolated node(s):** `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1483 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 55` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 35`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 45`, `Community 46`, `Community 47`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 54`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 72`, `Community 74`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 98`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 112`, `Community 113`, `Community 114`, `Community 115`, `Community 116`, `Community 117`, `Community 118`, `Community 119`, `Community 120`, `Community 122`, `Community 123`, `Community 128`, `Community 130`, `Community 132`, `Community 136`, `Community 143`, `Community 145`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **What connects `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.034070144414972 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 3` to `Community 0`, `Community 2`, `Community 131`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 12`, `Community 14`, `Community 17`, `Community 18`, `Community 19`, `Community 22`, `Community 27`, `Community 28`, `Community 30`, `Community 31`, `Community 34`, `Community 37`, `Community 40`, `Community 46`, `Community 48`, `Community 51`, `Community 52`, `Community 53`, `Community 55`, `Community 59`, `Community 60`, `Community 62`, `Community 65`, `Community 66`, `Community 67`, `Community 73`, `Community 77`, `Community 78`, `Community 83`, `Community 87`, `Community 94`, `Community 95`, `Community 97`, `Community 100`, `Community 109`, `Community 110`, `Community 111`, `Community 113`, `Community 118`, `Community 123`, `Community 125`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.019063131541640275 - nodes in this community are weakly interconnected._
- **Why does `load()` connect `Community 20` to `Community 0`, `Community 3`, `Community 5`, `Community 9`, `Community 11`, `Community 13`, `Community 14`, `Community 16`, `Community 18`, `Community 19`, `Community 21`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 28`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 38`, `Community 39`, `Community 41`, `Community 43`, `Community 49`, `Community 51`, `Community 52`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 68`, `Community 69`, `Community 78`, `Community 79`, `Community 81`, `Community 82`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 89`, `Community 91`, `Community 92`, `Community 96`, `Community 97`, `Community 100`, `Community 102`, `Community 103`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 110`, `Community 112`, `Community 114`, `Community 115`, `Community 116`, `Community 117`, `Community 118`, `Community 119`, `Community 120`, `Community 128`, `Community 129`, `Community 132`, `Community 133`, `Community 135`, `Community 136`, `Community 138`, `Community 140`, `Community 141`, `Community 143`, `Community 145`, `Community 151`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.026978341921159565 - nodes in this community are weakly interconnected._