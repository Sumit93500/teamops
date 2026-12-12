# Graph Report - officeos  (2026-12-13)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 6710 nodes · 33258 edges · 176 communities (173 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 503 edges (avg confidence: 0.85)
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
1. `getUser()` - 483 edges
2. `useSession()` - 402 edges
3. `formatDay()` - 322 edges
4. `useData()` - 315 edges
5. `useToast()` - 264 edges
6. `el()` - 261 edges
7. `bump()` - 253 edges
8. `logEvent()` - 237 edges
9. `pageUrl()` - 225 edges
10. `nameOf()` - 209 edges

## Surprising Connections (you probably didn't know these)
- `CompanyProfile()` --indirect_call--> `updateCompanyProfile()`  [INFERRED]
  app/src/pages/CompanyProfile.jsx → assets/js/data/company-store.js
- `DeptForm()` --indirect_call--> `addDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `DeptForm()` --indirect_call--> `updateDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `box()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/perf-cycles.js → app/src/shell/navFolds.js
- `Cycles()` --indirect_call--> `closeCycle()`  [INFERRED]
  app/src/pages/Performance.jsx → assets/js/data/perf-cycles.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (176 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.06
Nodes (139): NO_DATA, useDecision(), described(), Field(), Input(), Select(), TextArea(), Modal() (+131 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (121): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+113 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (95): initialsOf(), NotPorted(), ChangePassword(), Password(), Designations, ROLE_ORDER, Help(), Content() (+87 more)

### Community 3 - "Community 3"
Cohesion: 0.08
Nodes (85): EmptyState(), ICON, Icon(), KpiCard(), detachedRows(), Row(), Table(), tdClass() (+77 more)

### Community 4 - "Community 4"
Cohesion: 0.06
Nodes (90): ADV_TONE, ADVANCE_FLOW, advanceItem(), advanceRows(), CLAIM_KINDS, csv(), datesOf(), STATE_TONE (+82 more)

### Community 5 - "Community 5"
Cohesion: 0.07
Nodes (87): LIVE, PlaceSettingsCard(), REVIEW_FLOW, SELF_WORDS, TEMP_WORDS, tempWaitWords(), tempWords(), TYPES3 (+79 more)

### Community 6 - "Community 6"
Cohesion: 0.06
Nodes (83): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+75 more)

### Community 7 - "Community 7"
Cohesion: 0.07
Nodes (64): ConfirmContext, ConfirmDialog(), ConfirmProvider(), FilterBar(), FilterSearch(), FilterSelect(), Person(), CloseIcon() (+56 more)

### Community 8 - "Community 8"
Cohesion: 0.05
Nodes (76): depthInPages(), resolvePageLink(), resolveRootLink(), rootPrefix(), deactivateUser(), renderBadMonth(), approved(), asked (+68 more)

### Community 9 - "Community 9"
Cohesion: 0.09
Nodes (73): useConfirm(), Card(), Pill(), useData(), CompleteCard(), Content(), Content(), blankCycle() (+65 more)

### Community 10 - "Community 10"
Cohesion: 0.06
Nodes (74): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), workingDaysAfter(), dayNumber() (+66 more)

### Community 11 - "Community 11"
Cohesion: 0.07
Nodes (76): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonths(), approvedRunMonths(), approvedRuns() (+68 more)

### Community 12 - "Community 12"
Cohesion: 0.08
Nodes (73): skippedEntry(), applyCorrection(), applyDayFix(), attendance, byName(), chain, checkAgainstRecord(), checkInPlan() (+65 more)

### Community 13 - "Community 13"
Cohesion: 0.07
Nodes (69): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+61 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (65): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+57 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (62): ATT_REQUESTS, BUDGETS, BULK_ATTENDANCE, CALENDAR, DIRECTORY, LETTERS, ORG_CHART, PERFORMANCE (+54 more)

### Community 16 - "Community 16"
Cohesion: 0.10
Nodes (70): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetsHeldBy(), assetsNotReturned() (+62 more)

### Community 17 - "Community 17"
Cohesion: 0.07
Nodes (63): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+55 more)

### Community 18 - "Community 18"
Cohesion: 0.07
Nodes (61): cell(), Content(), d(), FIELD_LABEL, FIELDS, preview(), TYPES, BAND_NAME (+53 more)

### Community 19 - "Community 19"
Cohesion: 0.09
Nodes (60): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+52 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (63): assetWhat(), requestWords(), LOCATION_KEYS, allAssets(), assetTotals(), assetTypeOf(), assetWhat(), ACTIONS (+55 more)

### Community 21 - "Community 21"
Cohesion: 0.07
Nodes (51): DateRange(), DownloadMenu(), IconButton(), PRESETS, rangeFor(), rangeWords(), Segmented(), SelectField() (+43 more)

### Community 22 - "Community 22"
Cohesion: 0.08
Nodes (56): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+48 more)

### Community 23 - "Community 23"
Cohesion: 0.12
Nodes (59): LAST, ResignationCard(), TONE, noteEscalatedDecision(), logEvent(), applyDueExits(), clean(), close() (+51 more)

### Community 24 - "Community 24"
Cohesion: 0.10
Nodes (58): ChangeRequests(), viewOf(), hasPermission(), active(), allProfileChanges(), BANK_KEYS, bankTogether(), canReveal() (+50 more)

### Community 25 - "Community 25"
Cohesion: 0.08
Nodes (57): Reason(), DecisionButtons(), ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText() (+49 more)

### Community 26 - "Community 26"
Cohesion: 0.09
Nodes (56): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+48 more)

### Community 27 - "Community 27"
Cohesion: 0.10
Nodes (58): accountOf(), b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure() (+50 more)

### Community 28 - "Community 28"
Cohesion: 0.09
Nodes (54): itItem(), ox1Waiting(), shiftItem(), waitingFor(), planTaskItem(), activeUser(), box(), changeTask() (+46 more)

### Community 29 - "Community 29"
Cohesion: 0.11
Nodes (55): FundCard(), custodian(), CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn() (+47 more)

### Community 30 - "Community 30"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 31 - "Community 31"
Cohesion: 0.08
Nodes (53): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+45 more)

### Community 32 - "Community 32"
Cohesion: 0.05
Nodes (41): allEvents(), EMPLOYMENT_SAMPLE, EMPLOYMENT_TYPES, employmentKind(), createdDay(), employmentPeriod(), employmentState(), isAppCreated() (+33 more)

### Community 33 - "Community 33"
Cohesion: 0.09
Nodes (51): LEAVE_FLOW, shiftWords(), ApprovalsInbox(), assetTitle(), correctionTitle(), decisionDate(), expenseTitle(), leaveTitle() (+43 more)

### Community 34 - "Community 34"
Cohesion: 0.09
Nodes (48): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+40 more)

### Community 35 - "Community 35"
Cohesion: 0.11
Nodes (52): JobHistoryCard(), RecordChangeDialog(), personName(), nameOf(), active(), allJobChanges(), applyDueChanges(), applyToUser() (+44 more)

### Community 36 - "Community 36"
Cohesion: 0.08
Nodes (49): getExpense(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent() (+41 more)

### Community 37 - "Community 37"
Cohesion: 0.10
Nodes (48): flaggedCell(), stampKey(), stampsBy(), row(), recentRow(), logRow(), attentionItems(), attentionNote() (+40 more)

### Community 38 - "Community 38"
Cohesion: 0.10
Nodes (50): newest(), oldest(), read(), when(), shiftName(), approverWords(), DayFixDialog(), described() (+42 more)

### Community 39 - "Community 39"
Cohesion: 0.16
Nodes (51): WorkDetail(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy() (+43 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (45): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+37 more)

### Community 41 - "Community 41"
Cohesion: 0.08
Nodes (44): CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), MyProfile(), onDay(), orDash() (+36 more)

### Community 42 - "Community 42"
Cohesion: 0.13
Nodes (48): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+40 more)

### Community 43 - "Community 43"
Cohesion: 0.12
Nodes (48): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+40 more)

### Community 44 - "Community 44"
Cohesion: 0.12
Nodes (49): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+41 more)

### Community 45 - "Community 45"
Cohesion: 0.09
Nodes (47): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+39 more)

### Community 46 - "Community 46"
Cohesion: 0.08
Nodes (39): ok, ALSO_FOR_MANAGERS, ROUTES, getCurrentUser(), getCurrentUserLabel(), getSession(), isSignedIn(), signIn() (+31 more)

### Community 47 - "Community 47"
Cohesion: 0.10
Nodes (38): Tabs(), ARROW, PageHeader(), AttendanceRequests(), Content(), ExitPlan(), Content(), EXIT_TONE (+30 more)

### Community 48 - "Community 48"
Cohesion: 0.09
Nodes (47): assetRequestDecisionsBy(), expenseDecisionsBy(), managesAnyone(), allCorrections, allLeave, asDecidedBy(), assetsDecided(), assetsPending() (+39 more)

### Community 49 - "Community 49"
Cohesion: 0.13
Nodes (47): anotherSessionProblem(), asOpened(), checkIn(), checkInRefusal(), checkOut(), checkOutRefusal(), closeOpen(), MODES (+39 more)

### Community 50 - "Community 50"
Cohesion: 0.10
Nodes (47): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+39 more)

### Community 51 - "Community 51"
Cohesion: 0.10
Nodes (45): allAssetRequests(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys(), PASSED, render() (+37 more)

### Community 52 - "Community 52"
Cohesion: 0.08
Nodes (45): inventoryValueChart(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPES, CATEGORIES, CONDITION_KEYS, CONDITIONS, LOCATIONS (+37 more)

### Community 53 - "Community 53"
Cohesion: 0.09
Nodes (46): changeFor(), stockStatus(), stockValue(), actorWith(), allMovements(), ASSET_REFERENCE, assets, assetsHeldByInactive() (+38 more)

### Community 54 - "Community 54"
Cohesion: 0.11
Nodes (46): correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightFixHours(), nightFixWindow(), setNightFixHours(), setNightFixWindow(), shiftOn() (+38 more)

### Community 55 - "Community 55"
Cohesion: 0.10
Nodes (44): ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, blankExtras(), CATEGORIES, CATEGORY_KEYS, chainFor() (+36 more)

### Community 56 - "Community 56"
Cohesion: 0.09
Nodes (44): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), employeeResults(), GROUP_ORDER, GROUPS (+36 more)

### Community 57 - "Community 57"
Cohesion: 0.11
Nodes (42): active(), DeclarationsReview(), MyDeclaration(), now(), STATUS, StatusPill(), holdsPayRulePermission(), active() (+34 more)

### Community 58 - "Community 58"
Cohesion: 0.08
Nodes (34): MAX_QTY, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), ASSETS_FORM, byName(), categoryOf() (+26 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (40): getVersion(), listeners, subscribe(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls() (+32 more)

### Community 60 - "Community 60"
Cohesion: 0.07
Nodes (44): closeCards(), BELL_SELECTOR, bellListeners, BellPanel(), bellWhat(), Card(), CardHost(), cardState() (+36 more)

### Community 61 - "Community 61"
Cohesion: 0.07
Nodes (43): movementEvent(), CATEGORY_KEYS, MOVEMENT_TYPE_KEYS, movementEvent(), clearError(), deptField, deptSelect, EMPTY (+35 more)

### Community 62 - "Community 62"
Cohesion: 0.08
Nodes (36): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, ROLE_KEYS, ROLES (+28 more)

### Community 63 - "Community 63"
Cohesion: 0.10
Nodes (41): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+33 more)

### Community 64 - "Community 64"
Cohesion: 0.11
Nodes (38): audienceProblem(), audienceWords(), officeId(), active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv() (+30 more)

### Community 65 - "Community 65"
Cohesion: 0.09
Nodes (35): initialsFrom(), inRail(), RAIL, useMedia(), cache, listeners, memory, read() (+27 more)

### Community 66 - "Community 66"
Cohesion: 0.13
Nodes (39): leaveWhat(), buildRow(), leaveRow(), cancelRequest(), row(), Holder(), CheckIcon(), OutNextWeek() (+31 more)

### Community 67 - "Community 67"
Cohesion: 0.13
Nodes (40): save(), active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS (+32 more)

### Community 68 - "Community 68"
Cohesion: 0.14
Nodes (40): holidaysIn(), POLICY_TYPES, active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities() (+32 more)

### Community 69 - "Community 69"
Cohesion: 0.10
Nodes (38): creditOvertime(), plusDays(), resetCompOff(), copy(), decideOvertime(), decideOvertimeItem(), fail(), mayDecideOvertime() (+30 more)

### Community 70 - "Community 70"
Cohesion: 0.11
Nodes (38): resetCompanyProfile(), resetAllDevices(), ACCURACY_LIMIT_M, active(), answer(), applyChange(), blank(), cancelLocationChange() (+30 more)

### Community 71 - "Community 71"
Cohesion: 0.15
Nodes (38): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+30 more)

### Community 72 - "Community 72"
Cohesion: 0.13
Nodes (35): actorWith(), approveProblem(), approveRun(), checkSalary(), decideSalaryProposal(), figures(), MONTH_NAMES, monthKey() (+27 more)

### Community 73 - "Community 73"
Cohesion: 0.08
Nodes (31): Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+23 more)

### Community 74 - "Community 74"
Cohesion: 0.09
Nodes (31): FAQ, ANNOUNCEMENTS, APPEARANCE, COMPLETE_DETAILS, EXPORT_DATA, HELP, IMPORT_EMPLOYEES, IT_DASHBOARD (+23 more)

### Community 75 - "Community 75"
Cohesion: 0.09
Nodes (36): addHoliday(), byDate(), dayLabel(), HOLIDAY_KINDS, holidayManager(), holidays, MONTH_NAMES, payrollApproved() (+28 more)

### Community 76 - "Community 76"
Cohesion: 0.10
Nodes (35): adminCount(), availableActions(), EXEC_ACTION, IT_WAITING_KIND, MONTHS, pendingItApprovals(), PERSONAL, sensitiveNow() (+27 more)

### Community 77 - "Community 77"
Cohesion: 0.10
Nodes (34): ASSET_TYPE_KEYS, allItems(), assetsFor(), chainText(), clearError(), clearReportError(), FIELD, fillReplaces() (+26 more)

### Community 78 - "Community 78"
Cohesion: 0.14
Nodes (34): n(), perfNews(), perfNewsCount(), ABOUT_MAX, active(), askForFeedback(), box, copy() (+26 more)

### Community 79 - "Community 79"
Cohesion: 0.09
Nodes (34): cancelRegularization(), calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fixableIssue() (+26 more)

### Community 80 - "Community 80"
Cohesion: 0.19
Nodes (34): addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), CANNED_MAX, change() (+26 more)

### Community 81 - "Community 81"
Cohesion: 0.12
Nodes (29): ABOUT, Content(), ExportData(), firstOfMonth(), MAX, Content(), ExportPay(), Content() (+21 more)

### Community 82 - "Community 82"
Cohesion: 0.12
Nodes (31): ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, approvalItems(), emptyRow(), Icon(), ICONS (+23 more)

### Community 83 - "Community 83"
Cohesion: 0.10
Nodes (30): ABOUT, DOCUMENTS, EXIT_PLAN, EXITS, HELPDESK_QUEUE, HELPDESK_TICKET, LEARNING, LEAVE_POLICY_PAGE (+22 more)

### Community 84 - "Community 84"
Cohesion: 0.11
Nodes (32): ClaimExtras(), cityList(), cityTier(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings() (+24 more)

### Community 85 - "Community 85"
Cohesion: 0.07
Nodes (33): needsReorder(), reorderAlerts(), activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, chainEvents() (+25 more)

### Community 86 - "Community 86"
Cohesion: 0.08
Nodes (33): ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceCard, barLook(), chart, hoursNote (+25 more)

### Community 87 - "Community 87"
Cohesion: 0.08
Nodes (32): attentionCount, attentionList, attentionNote(), dateInput, deptBars, deptDate, deptSelect, emptyRow() (+24 more)

### Community 88 - "Community 88"
Cohesion: 0.07
Nodes (27): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+19 more)

### Community 89 - "Community 89"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 90 - "Community 90"
Cohesion: 0.17
Nodes (31): qtyHundredths(), stockApplyRow(), stockContext(), active(), addMovement(), addStockItem(), copy(), fail() (+23 more)

### Community 91 - "Community 91"
Cohesion: 0.09
Nodes (31): allRegularizations(), summaryFor(), activity, activityText(), approvalsList, approvalsMeta, chart, leaveNote (+23 more)

### Community 92 - "Community 92"
Cohesion: 0.11
Nodes (29): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+21 more)

### Community 93 - "Community 93"
Cohesion: 0.13
Nodes (25): Switch(), Content(), issuedOn(), Letters(), ReminderRulesCard(), NovaSettings(), label(), PayrollSettings() (+17 more)

### Community 94 - "Community 94"
Cohesion: 0.16
Nodes (25): Content(), MyVisits(), NONE, STATUS_OPTIONS, Content(), link(), NONE, TeamVisits() (+17 more)

### Community 95 - "Community 95"
Cohesion: 0.15
Nodes (31): itDeskNumbers(), dashCounts(), active(), addRequest(), can(), createRequest(), exitsWithoutOffboarding(), getItRequest() (+23 more)

### Community 96 - "Community 96"
Cohesion: 0.13
Nodes (28): returnToFile(), annualTax(), computePay(), FILING_SAMPLE, filingDates(), lastDay(), leap(), lossOfPayAmount() (+20 more)

### Community 97 - "Community 97"
Cohesion: 0.14
Nodes (25): load(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read(), copy(), createCollection() (+17 more)

### Community 98 - "Community 98"
Cohesion: 0.08
Nodes (29): assetFields(), maintFields(), notesOf(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), date() (+21 more)

### Community 99 - "Community 99"
Cohesion: 0.14
Nodes (28): NotBuilt(), Stepper(), alertText(), approverNames(), checks(), dayOf(), DONE, monthLabel() (+20 more)

### Community 100 - "Community 100"
Cohesion: 0.15
Nodes (25): asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), barLook(), EmployeeDashboard(), emptyNote() (+17 more)

### Community 101 - "Community 101"
Cohesion: 0.14
Nodes (28): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+20 more)

### Community 102 - "Community 102"
Cohesion: 0.13
Nodes (28): correctionRow(), approvalItem(), actionsHead, arrowIcon(), byId(), decidedAt(), matches(), paginationEl (+20 more)

### Community 103 - "Community 103"
Cohesion: 0.13
Nodes (28): actionsCell(), categoryCell(), claimsText(), EMPTY, entryOf(), lastAt(), muted(), myPayable() (+20 more)

### Community 104 - "Community 104"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 105 - "Community 105"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 106 - "Community 106"
Cohesion: 0.16
Nodes (27): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+19 more)

### Community 107 - "Community 107"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 108 - "Community 108"
Cohesion: 0.26
Nodes (25): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxOn(), tdsFor(), trace() (+17 more)

### Community 109 - "Community 109"
Cohesion: 0.13
Nodes (25): headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el() (+17 more)

### Community 110 - "Community 110"
Cohesion: 0.15
Nodes (26): alertText(), askedMonth, attendanceCheck(), buildRow(), checkItem(), dayOf(), monthLabel(), openAbsencesText() (+18 more)

### Community 111 - "Community 111"
Cohesion: 0.15
Nodes (24): Badge(), badgeOf(), parts(), runRows(), showEmployerBox(), slipsFor(), withNewEngine(), StageBadge() (+16 more)

### Community 112 - "Community 112"
Cohesion: 0.16
Nodes (23): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive() (+15 more)

### Community 113 - "Community 113"
Cohesion: 0.14
Nodes (24): getRequest(), bellItem(), buildCard(), buildPanel(), CHAIN_STAGE, closeApprovalCard(), closeBellPanel(), closeIcon() (+16 more)

### Community 114 - "Community 114"
Cohesion: 0.13
Nodes (22): BulkAttendance(), Content(), IDS, MARK_WORDS, OUTCOME, plural(), RANK, asFields() (+14 more)

### Community 115 - "Community 115"
Cohesion: 0.13
Nodes (24): allRows(), assetWith(), cancelClaim(), cancelCorrection(), cancelRequest(), correctionRow(), correctionTitle(), expenseRow() (+16 more)

### Community 116 - "Community 116"
Cohesion: 0.18
Nodes (22): PersonCell(), decidedAt(), LeaveApprovals(), stageBadge(), STATS, TABS, Calendar(), CAPPED (+14 more)

### Community 117 - "Community 117"
Cohesion: 0.14
Nodes (22): TEAM_ATTENDANCE, TONE_DOM, AnnouncementsCard(), Attention(), clock12(), DashFrame(), firstName(), greetingFor() (+14 more)

### Community 118 - "Community 118"
Cohesion: 0.13
Nodes (23): actionsHead, decidedAt(), matches(), outCard, overlapAlert, paginationEl, PILL_TAB, pills (+15 more)

### Community 119 - "Community 119"
Cohesion: 0.19
Nodes (21): slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label(), MessageRow() (+13 more)

### Community 120 - "Community 120"
Cohesion: 0.15
Nodes (21): asDayFix(), cellLook(), DOW, EMPTY_FORM, FIELD_ID, fixableIssue(), forChart(), formField() (+13 more)

### Community 121 - "Community 121"
Cohesion: 0.18
Nodes (19): NAV, OTHER_PAGES, buildOption(), closeIcon(), iconButton(), matchingPages(), matchingPeople(), renderSearch() (+11 more)

### Community 122 - "Community 122"
Cohesion: 0.22
Nodes (22): depFields(), money(), percent(), anniversary(), dayNo(), depreciation(), disposalFigures(), engine() (+14 more)

### Community 123 - "Community 123"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 124 - "Community 124"
Cohesion: 0.18
Nodes (21): active(), cleanFilters(), clearSavedFilters(), dateFilters, DEFS, deptFilter(), fail(), inScope() (+13 more)

### Community 125 - "Community 125"
Cohesion: 0.09
Nodes (18): ASSET_FLOW, decider(), IT_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW, PROFILE_FLOW, SALARY_FLOW (+10 more)

### Community 126 - "Community 126"
Cohesion: 0.14
Nodes (17): CORRECTION_FLOW, ASIDE, byId(), decidedAt(), recordedTime(), Regularization(), tabRequests(), TABS (+9 more)

### Community 127 - "Community 127"
Cohesion: 0.21
Nodes (20): AuthLayout(), BrandPanel(), DEMO_PICKS, ForgotPassword(), landingOf(), LinkPage(), Login(), Message() (+12 more)

### Community 128 - "Community 128"
Cohesion: 0.13
Nodes (21): balanceTable, calendarCard, CAPPED, dayCell(), inView(), isOff(), month, outCard (+13 more)

### Community 129 - "Community 129"
Cohesion: 0.17
Nodes (19): FLAG_EXPORT, FLAG_LABEL, flagText(), iconOfPlace(), metres(), PLACE_ICON, PLACE_LABEL, placeLabel() (+11 more)

### Community 130 - "Community 130"
Cohesion: 0.27
Nodes (20): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), ctcFor() (+12 more)

### Community 131 - "Community 131"
Cohesion: 0.18
Nodes (19): applyPermissions(), allVendors(), VENDOR_STATUS_KEYS, matches(), renderTable(), renderLog(), byId(), contactLine() (+11 more)

### Community 132 - "Community 132"
Cohesion: 0.17
Nodes (19): EXPENSE_FLOW, Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS (+11 more)

### Community 133 - "Community 133"
Cohesion: 0.21
Nodes (19): Kv(), ACTION, askWhom(), ChangeForm(), Content(), day(), HomeCard(), KIND_HINT (+11 more)

### Community 134 - "Community 134"
Cohesion: 0.18
Nodes (16): COMPANY, companyInitial(), PRODUCT, signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN (+8 more)

### Community 135 - "Community 135"
Cohesion: 0.26
Nodes (19): overridesOf(), permissionsOf(), approveRequest(), assignRequest(), audit(), cancelRequest(), closePlaceChangeRequest(), copy() (+11 more)

### Community 136 - "Community 136"
Cohesion: 0.14
Nodes (19): amountInput, categorySelect, chainList, clearError(), currentAmount(), dateInput, FIELD, form (+11 more)

### Community 137 - "Community 137"
Cohesion: 0.15
Nodes (7): CountUp(), motionMs(), motionOn(), partway(), useExit(), initScrollHints(), ToastProvider()

### Community 138 - "Community 138"
Cohesion: 0.19
Nodes (18): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+10 more)

### Community 139 - "Community 139"
Cohesion: 0.19
Nodes (18): BADGE_TEXT, correctionTitle(), expenseTitle(), IT_TAB, MyRequests(), names(), stepsOf(), TABS (+10 more)

### Community 140 - "Community 140"
Cohesion: 0.16
Nodes (18): STAGE_NAME, waitingOn(), isOpen(), newestFirst(), renderRequestCard(), assetRow(), cancelAsset(), assetRequestFlow (+10 more)

### Community 141 - "Community 141"
Cohesion: 0.21
Nodes (18): firstSessions(), openMore(), after(), blankSession(), closeSession(), daySummary(), forgotCheckOut(), gapMinutes() (+10 more)

### Community 142 - "Community 142"
Cohesion: 0.25
Nodes (17): summaryOfDays(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), headcountChart(), HOURS_DATA, hoursChart() (+9 more)

### Community 143 - "Community 143"
Cohesion: 0.20
Nodes (18): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+10 more)

### Community 144 - "Community 144"
Cohesion: 0.19
Nodes (19): active(), box(), copy(), dueDayFor(), getTicket(), helpdeskNoticesFor(), isAgent(), isOverdue() (+11 more)

### Community 145 - "Community 145"
Cohesion: 0.25
Nodes (17): closeIcon(), createDecisionFlow(), approve(), buildModal(), clearError(), openReject(), showError(), submitReject() (+9 more)

### Community 146 - "Community 146"
Cohesion: 0.19
Nodes (13): Content(), NONE, TeamTasks(), dayText(), DueChip(), PRIORITY_LABEL, PRIORITY_LOOK, PRIORITY_OPTIONS (+5 more)

### Community 147 - "Community 147"
Cohesion: 0.21
Nodes (15): byDue(), Content(), dueWords(), MyTodo(), QuickAdd(), Row(), sectionOf(), SECTIONS (+7 more)

### Community 148 - "Community 148"
Cohesion: 0.18
Nodes (17): chainEvents(), activityNodes(), activityText(), assetRow(), expenseRow(), leaveRow(), leaveTitle(), pillTab() (+9 more)

### Community 149 - "Community 149"
Cohesion: 0.24
Nodes (16): cellText(), COLUMNS, csvCell(), csvText(), downloadCsv(), exportStatsAsCsv(), exportTableAsCsv(), initExports() (+8 more)

### Community 150 - "Community 150"
Cohesion: 0.18
Nodes (15): Icon(), Ring(), StatCard(), StatStrip(), BarRows(), Card(), Content(), DEDUCTIONS (+7 more)

### Community 151 - "Community 151"
Cohesion: 0.21
Nodes (13): monthSpan(), CardTitle(), emptyRow(), flaggedSince(), HrDashboard(), ICONS, newestSent(), SAMPLE (+5 more)

### Community 152 - "Community 152"
Cohesion: 0.20
Nodes (13): demoPeople(), people(), DEMO, DEMO_IT_PERSON, demoItPerson(), ensureDemoItPerson(), byName(), MAX_LEVELS (+5 more)

### Community 153 - "Community 153"
Cohesion: 0.26
Nodes (14): unlockAccount(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+6 more)

### Community 154 - "Community 154"
Cohesion: 0.33
Nodes (14): approveRunWithSnapshot(), approveSnapshotProblem(), fail(), key(), liveRows(), prepareRunWithSnapshot(), usesNewRules(), approvedRow() (+6 more)

### Community 155 - "Community 155"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 156 - "Community 156"
Cohesion: 0.21
Nodes (11): ColumnChart(), NO_DATA, NoData(), cardColumns(), cellKinds(), labelTable(), subscribe(), usePhone() (+3 more)

### Community 157 - "Community 157"
Cohesion: 0.24
Nodes (11): APP_ALSO, routeAccess(), ALL_PAGES, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage() (+3 more)

### Community 158 - "Community 158"
Cohesion: 0.23
Nodes (13): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+5 more)

### Community 159 - "Community 159"
Cohesion: 0.25
Nodes (13): allExpenses(), approvalsCard, claimsText(), EVENT, people(), renderActivity(), renderReimbursements(), renderRows() (+5 more)

### Community 160 - "Community 160"
Cohesion: 0.19
Nodes (9): ISSUES, applyRow(), ATTENDANCE_CORRECTIONS_FORM, checkRow(), COLUMNS, FIELD_COLUMN, lowerFirst(), shiftDayOf() (+1 more)

### Community 161 - "Community 161"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 162 - "Community 162"
Cohesion: 0.25
Nodes (10): EXPENSE_POLICY, waitingOn(), BADGE, expenseFlow, expenseSteps(), LATER, names(), onDay() (+2 more)

### Community 163 - "Community 163"
Cohesion: 0.29
Nodes (10): recentRow(), renderRecent(), recentRow(), renderRecent(), logRow(), BADGE, checkInBy(), dayBadge() (+2 more)

### Community 164 - "Community 164"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 165 - "Community 165"
Cohesion: 0.31
Nodes (8): getCurrentRole(), can(), canAll(), canAny(), currentDataScope(), renderRegularizationCount(), cardState(), waitingNow()

### Community 166 - "Community 166"
Cohesion: 0.31
Nodes (9): pendingRegularizations(), pendingFor(), decidesProposal(), proposalDecidersFor(), salaryProposals(), decidableIds(), isManager(), waitingCount() (+1 more)

### Community 167 - "Community 167"
Cohesion: 0.39
Nodes (9): balanceNodes(), valuesOf(), renderHeadcount(), renderBalanceCard(), renderDepartments(), renderSummary(), renderDepartments(), renderLeave() (+1 more)

### Community 168 - "Community 168"
Cohesion: 0.28
Nodes (9): claimText(), renderWhoApproves(), renderPolicy(), claimText(), renderPendingApprovals(), categoryLabel(), chainText(), describeClaim() (+1 more)

### Community 169 - "Community 169"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 172 - "Community 172"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 173 - "Community 173"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 174 - "Community 174"
Cohesion: 0.67
Nodes (3): renderApprovals(), sentOn(), cardLink()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1233 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 35` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 32`, `Community 33`, `Community 36`, `Community 38`, `Community 39`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 62`, `Community 64`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 97`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 105`, `Community 106`, `Community 107`, `Community 110`, `Community 111`, `Community 112`, `Community 114`, `Community 115`, `Community 116`, `Community 117`, `Community 118`, `Community 119`, `Community 120`, `Community 123`, `Community 124`, `Community 126`, `Community 127`, `Community 128`, `Community 130`, `Community 132`, `Community 135`, `Community 136`, `Community 139`, `Community 142`, `Community 143`, `Community 144`, `Community 151`, `Community 152`, `Community 153`, `Community 158`, `Community 159`, `Community 165`, `Community 166`, `Community 168`?**
  _High betweenness centrality (0.136) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.06353467561521253 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 33` to `Community 0`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 7`, `Community 8`, `Community 9`, `Community 14`, `Community 17`, `Community 18`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 25`, `Community 26`, `Community 29`, `Community 37`, `Community 38`, `Community 40`, `Community 41`, `Community 42`, `Community 45`, `Community 47`, `Community 48`, `Community 51`, `Community 52`, `Community 56`, `Community 57`, `Community 59`, `Community 60`, `Community 61`, `Community 66`, `Community 68`, `Community 72`, `Community 74`, `Community 75`, `Community 77`, `Community 79`, `Community 82`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 91`, `Community 94`, `Community 96`, `Community 99`, `Community 100`, `Community 102`, `Community 103`, `Community 110`, `Community 111`, `Community 113`, `Community 114`, `Community 115`, `Community 116`, `Community 117`, `Community 118`, `Community 119`, `Community 120`, `Community 125`, `Community 126`, `Community 128`, `Community 130`, `Community 132`, `Community 133`, `Community 139`, `Community 140`, `Community 145`, `Community 147`, `Community 148`, `Community 150`, `Community 151`, `Community 152`, `Community 156`, `Community 159`, `Community 162`, `Community 168`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.056910569105691054 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 0` to `Community 2`, `Community 3`, `Community 132`, `Community 133`, `Community 134`, `Community 7`, `Community 130`, `Community 9`, `Community 10`, `Community 139`, `Community 5`, `Community 4`, `Community 17`, `Community 18`, `Community 147`, `Community 146`, `Community 21`, `Community 22`, `Community 151`, `Community 150`, `Community 25`, `Community 26`, `Community 24`, `Community 23`, `Community 157`, `Community 31`, `Community 33`, `Community 34`, `Community 35`, `Community 165`, `Community 37`, `Community 38`, `Community 39`, `Community 41`, `Community 42`, `Community 45`, `Community 46`, `Community 47`, `Community 55`, `Community 56`, `Community 57`, `Community 59`, `Community 63`, `Community 65`, `Community 71`, `Community 73`, `Community 74`, `Community 81`, `Community 82`, `Community 84`, `Community 93`, `Community 94`, `Community 100`, `Community 111`, `Community 114`, `Community 116`, `Community 117`, `Community 119`, `Community 120`, `Community 126`, `Community 127`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.054179342314935534 - nodes in this community are weakly interconnected._