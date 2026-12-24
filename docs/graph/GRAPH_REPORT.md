# Graph Report - officeos  (2026-12-24)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8937 nodes · 45557 edges · 166 communities (163 shown, 3 thin omitted)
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
- Community 157
- Community 158
- Community 159
- Community 160
- Community 161
- Community 162
- Community 163
- Community 164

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
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js
- `range()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/ui/approvals.jsx → assets/js/ui/leave-view.js
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/Expenses.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (166 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (269): Badge(), PersonCell(), shiftWords(), chainEvents(), leaveWhat(), sentOn(), ApprovalsInbox(), assetTitle() (+261 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (215): DeltaChip(), Spark(), StatCard(), StatStrip(), ChartCard(), monthSpan(), ColumnChart(), HeatGrid() (+207 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (208): assetWhat(), applyPermissions(), allAssetRequests(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPES, CATEGORY_KEYS, changeFor() (+200 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (177): CHIP_ARROW, EmptyState(), Icon(), NO_DATA, Ring(), Stepper(), Tabs(), DateRange() (+169 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (172): EXPENSE_FLOW, statusRank(), Actions(), BADGE, claimsText(), EMPTY, entryOf(), ICONS (+164 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (162): described(), Field(), Input(), Select(), TextArea(), Modal(), bump(), useSession() (+154 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (146): ABOUT, ATT_REQUESTS, ATTENDANCE_SOURCES, BUDGETS, BULK_ATTENDANCE, CALENDAR, COMPLETE_DETAILS, DOCUMENTS (+138 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (162): BarRows(), balanceNodes(), claimText(), people(), DEDUCTIONS, ICONS, people(), returnToFile() (+154 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (134): decider(), approve(), submit(), itRows(), ok, NAV, OTHER_PAGES, getCurrentRole() (+126 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (142): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), defaultMonth(), DOW (+134 more)

### Community 10 - "Community 10"
Cohesion: 0.06
Nodes (131): Card(), Pill(), useData(), Content(), Content(), Interviews(), Content(), blankCycle() (+123 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (122): previewRoute(), ASSET_TYPE_KEYS, clearError(), showError(), submitAssign(), submitUpdate(), clearError(), form (+114 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (119): Content(), PayrollInputs(), ICON, ITEM_DOM, months(), PF_DOM, PROPOSAL, advanceSource() (+111 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (121): skippedEntry(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain (+113 more)

### Community 14 - "Community 14"
Cohesion: 0.05
Nodes (116): audiencePeople(), audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box (+108 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (110): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+102 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (110): monthlyRuns(), byName(), salaryRows(), absencesIn(), actorWith(), approveProblem(), approversFor(), approveRun() (+102 more)

### Community 17 - "Community 17"
Cohesion: 0.06
Nodes (96): datesOf(), extraOfficesStart(), LIVE, localDay(), MyPlacesCard(), PLACE_FLOW, placeDetails(), placeRows() (+88 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (74): Segmented(), initialsOf(), Person(), PersonSub(), Switch(), getVersion(), listeners, subscribe() (+66 more)

### Community 19 - "Community 19"
Cohesion: 0.04
Nodes (89): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+81 more)

### Community 20 - "Community 20"
Cohesion: 0.08
Nodes (86): VISIT_FLOW, VISIT_LOCATION_FLOW, Content(), MyVisits(), NONE, STATUS_OPTIONS, Content(), link() (+78 more)

### Community 21 - "Community 21"
Cohesion: 0.05
Nodes (77): PRODUCT, recentPages(), OfficeMark(), PoweredBy(), initialsFrom(), inRail(), RAIL, useMedia() (+69 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (78): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+70 more)

### Community 23 - "Community 23"
Cohesion: 0.05
Nodes (79): Kv(), ACTION, askWhom(), ChangeForm(), Content(), day(), HomeCard(), KIND_HINT (+71 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (78): viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD (+70 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (82): ALSO_FOR_MANAGERS, ROUTES, actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering() (+74 more)

### Community 26 - "Community 26"
Cohesion: 0.06
Nodes (67): COMPANY, tabTitle(), signOutNow(), BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER (+59 more)

### Community 27 - "Community 27"
Cohesion: 0.08
Nodes (80): settlementUrl(), PayDialog(), DOM, EncashCard(), GratuityYearsCard(), PlanSettlement(), SettlementsTab(), change() (+72 more)

### Community 28 - "Community 28"
Cohesion: 0.09
Nodes (75): byDue(), Content(), dueWords(), MyTodo(), QuickAdd(), Row(), sectionOf(), SECTIONS (+67 more)

### Community 29 - "Community 29"
Cohesion: 0.09
Nodes (80): active(), addAsset(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned(), assignmentHistory() (+72 more)

### Community 30 - "Community 30"
Cohesion: 0.07
Nodes (78): parseCsv(), ABOUT, active(), addEntry(), applyImport(), audit(), BAND_MAX, can() (+70 more)

### Community 31 - "Community 31"
Cohesion: 0.08
Nodes (69): paymentUrl(), Application(), Candidate(), Content(), DONE, LIVE_OFFER, Referrals(), AnswerDialog() (+61 more)

### Community 32 - "Community 32"
Cohesion: 0.07
Nodes (42): git(), audit_kinds(), check(), files(), probe(), read(), scan(), helper_keys() (+34 more)

### Community 33 - "Community 33"
Cohesion: 0.06
Nodes (72): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+64 more)

### Community 34 - "Community 34"
Cohesion: 0.06
Nodes (71): CSV_LIMITS, decodeText(), RFC-4180, protectCell(), quote(), toCsv(), tooMany(), utf8() (+63 more)

### Community 35 - "Community 35"
Cohesion: 0.07
Nodes (65): cell(), ReportList(), Reports(), Run(), TONE_DOM, RT3_GROUPS, GROUP_DOM, BY_REPORT_GROUP (+57 more)

### Community 36 - "Community 36"
Cohesion: 0.08
Nodes (66): itItem(), ox1Waiting(), shiftItem(), waitingFor(), pendingLocationChanges(), activeUser(), allAssignmentRows(), allDepartmentDefaults() (+58 more)

### Community 37 - "Community 37"
Cohesion: 0.11
Nodes (65): Resume(), addRow(), application(), candidateFor(), candidatesFor(), check(), checkPerson(), duplicatesOf() (+57 more)

### Community 38 - "Community 38"
Cohesion: 0.10
Nodes (66): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+58 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (62): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxedOf(), taxOn(), tdsFor() (+54 more)

### Community 40 - "Community 40"
Cohesion: 0.11
Nodes (66): goalSettingClosed(), goalSettingOpen(), goalWindow(), joined(), periodFor(), active(), addGoalComment(), addProgress() (+58 more)

### Community 41 - "Community 41"
Cohesion: 0.05
Nodes (55): NotPorted(), AttendanceRequests(), AREAS, ConnectedApps(), STATE_TONE, Documents(), ExitPlan(), Exits() (+47 more)

### Community 42 - "Community 42"
Cohesion: 0.10
Nodes (56): Content(), itDeskNumbers(), latest(), percentOf(), RequestTable(), view(), EMPTY, Form() (+48 more)

### Community 43 - "Community 43"
Cohesion: 0.08
Nodes (60): DOM, MyOpenings(), MyReferrals(), Openings(), Referrals(), Openings(), Content(), RecruitmentOpening() (+52 more)

### Community 44 - "Community 44"
Cohesion: 0.07
Nodes (59): alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel(), Months() (+51 more)

### Community 45 - "Community 45"
Cohesion: 0.07
Nodes (58): ASSET_FLOW, IT_FLOW, LOCATION_FLOW, noteFree(), OVERRIDE_FLOW, OVERTIME_FLOW, PROFILE_FLOW, SALARY_FLOW (+50 more)

### Community 46 - "Community 46"
Cohesion: 0.06
Nodes (59): payNews(), PAGE, recNews(), wishNews(), CANDIDATE, MY_INTERVIEWS, OFFER, OPENING (+51 more)

### Community 47 - "Community 47"
Cohesion: 0.09
Nodes (58): active(), DeclarationsReview(), MyDeclaration(), now(), STATUS, StatusPill(), monthLabel(), now() (+50 more)

### Community 48 - "Community 48"
Cohesion: 0.07
Nodes (56): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+48 more)

### Community 49 - "Community 49"
Cohesion: 0.07
Nodes (55): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), getExpense(), ascii() (+47 more)

### Community 50 - "Community 50"
Cohesion: 0.10
Nodes (58): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+50 more)

### Community 51 - "Community 51"
Cohesion: 0.12
Nodes (56): RKEY(), LAST, ResignationCard(), TONE, applyDueExits(), clean(), close(), completeExit() (+48 more)

### Community 52 - "Community 52"
Cohesion: 0.15
Nodes (57): overridesOf(), permissionsOf(), active(), addComment(), addRequest(), adminCount(), approveRequest(), assigneeOnly() (+49 more)

### Community 53 - "Community 53"
Cohesion: 0.08
Nodes (49): vendorsFor(), isStockOnlyCategory(), MAX_QTY, REASON_MAX, REASON_MIN, REVERSE_KIND, STOCK_KINDS, ASSET_COLUMNS (+41 more)

### Community 54 - "Community 54"
Cohesion: 0.08
Nodes (51): Ticket(), TicketId(), Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults() (+43 more)

### Community 55 - "Community 55"
Cohesion: 0.12
Nodes (54): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+46 more)

### Community 56 - "Community 56"
Cohesion: 0.07
Nodes (45): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_PAGES, LEAVE_POLICY_PAGE (+37 more)

### Community 57 - "Community 57"
Cohesion: 0.09
Nodes (48): badgeOf(), Reason(), DecisionLine(), StatusPill(), Content(), ClaimExpense(), EXTRA_ID, FIELD_ID (+40 more)

### Community 58 - "Community 58"
Cohesion: 0.09
Nodes (50): planTaskItem(), assetsHeldBy(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean() (+42 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (49): copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES, mine(), peekDevice() (+41 more)

### Community 60 - "Community 60"
Cohesion: 0.15
Nodes (49): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+41 more)

### Community 61 - "Community 61"
Cohesion: 0.08
Nodes (40): ISSUES, anyDate(), assetApplyRow(), pastDate(), textCol(), applyRow(), ATTENDANCE_CORRECTIONS_FORM, checkRow() (+32 more)

### Community 62 - "Community 62"
Cohesion: 0.09
Nodes (49): DelegationRow(), scopeWords(), active(), adminFor(), allDelegations(), approvalRules(), awayCheck(), cannotDecide() (+41 more)

### Community 63 - "Community 63"
Cohesion: 0.10
Nodes (46): datesOf(), tripDetails(), tripItem(), tripRows(), approvedOf(), box(), claimedOf(), copy() (+38 more)

### Community 64 - "Community 64"
Cohesion: 0.09
Nodes (36): NotBuilt(), ChangePassword(), Password(), Designations, ROLE_ORDER, Icon(), RolesList(), ROWS (+28 more)

### Community 65 - "Community 65"
Cohesion: 0.08
Nodes (43): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), cell() (+35 more)

### Community 66 - "Community 66"
Cohesion: 0.10
Nodes (42): useConfirm(), Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post() (+34 more)

### Community 67 - "Community 67"
Cohesion: 0.10
Nodes (44): BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField, PRIMARY (+36 more)

### Community 68 - "Community 68"
Cohesion: 0.09
Nodes (39): load(), allEvents(), empty(), eventsFor(), read(), copy(), createCollection(), add() (+31 more)

### Community 69 - "Community 69"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 70 - "Community 70"
Cohesion: 0.08
Nodes (42): preview(), bandChange(), bandText(), EMPLOYMENT_SAMPLE, EMPLOYMENT_TYPES, employmentKind(), employmentOf(), checkRow() (+34 more)

### Community 71 - "Community 71"
Cohesion: 0.12
Nodes (44): monthWords(), Wall(), box, companyValues(), ABOUT_MAX, active(), askForFeedback(), box (+36 more)

### Community 72 - "Community 72"
Cohesion: 0.09
Nodes (39): celebrationFields(), Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural() (+31 more)

### Community 73 - "Community 73"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 74 - "Community 74"
Cohesion: 0.12
Nodes (43): save(), active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS (+35 more)

### Community 75 - "Community 75"
Cohesion: 0.12
Nodes (42): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays(), box() (+34 more)

### Community 76 - "Community 76"
Cohesion: 0.13
Nodes (40): average(), InterviewDialog(), InterviewItem(), OUTCOME_DOM, OutcomeDialog(), REC_DOM, Scale(), Scorecard() (+32 more)

### Community 77 - "Community 77"
Cohesion: 0.11
Nodes (33): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), bytesOf(), CAT_DOM (+25 more)

### Community 78 - "Community 78"
Cohesion: 0.09
Nodes (38): TEAM_ATTENDANCE, TONE_DOM, AnnouncementsCard(), Attention(), clock12(), firstName(), greetingFor(), Hero() (+30 more)

### Community 79 - "Community 79"
Cohesion: 0.13
Nodes (39): byTime(), calendarInterviews(), interviewsFor(), interviewsOf(), mayRecordOutcome(), maySeeInterview(), myInterviews(), box() (+31 more)

### Community 80 - "Community 80"
Cohesion: 0.11
Nodes (37): depFields(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, canMove(), DATE_MAX, DATE_MIN, lifeYears(), money() (+29 more)

### Community 81 - "Community 81"
Cohesion: 0.15
Nodes (39): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+31 more)

### Community 82 - "Community 82"
Cohesion: 0.11
Nodes (35): asFields(), asForm(), BLANK, Changes(), Content(), DepartmentDefaults(), MON_FIRST, NUM (+27 more)

### Community 83 - "Community 83"
Cohesion: 0.09
Nodes (30): OVERRIDABLE, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, buildRecord(), clearError(), defaultRoleInput (+22 more)

### Community 84 - "Community 84"
Cohesion: 0.10
Nodes (37): resetCompOff(), copy(), decideOvertime(), decideOvertimeItem(), fail(), mayDecideOvertime(), monthOvertime(), overtimeDays() (+29 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (38): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+30 more)

### Community 86 - "Community 86"
Cohesion: 0.12
Nodes (36): AreaChart(), AreaPlot, BarChart(), BarPlot, CHART_EMPTY, chartTable(), DonutChart(), DonutPlot (+28 more)

### Community 87 - "Community 87"
Cohesion: 0.14
Nodes (34): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+26 more)

### Community 88 - "Community 88"
Cohesion: 0.19
Nodes (35): bytesOf(), Controls(), active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket() (+27 more)

### Community 89 - "Community 89"
Cohesion: 0.10
Nodes (36): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), allCompOff(), compOffFor() (+28 more)

### Community 90 - "Community 90"
Cohesion: 0.17
Nodes (36): active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor(), can(), confirmAnnouncement(), copy() (+28 more)

### Community 91 - "Community 91"
Cohesion: 0.17
Nodes (35): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), choicesFor() (+27 more)

### Community 92 - "Community 92"
Cohesion: 0.10
Nodes (35): BellReminders(), active(), copy(), dateOf(), dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+27 more)

### Community 93 - "Community 93"
Cohesion: 0.14
Nodes (34): actionWords(), Countdown(), NoticeCard(), NoticeCell(), NoticeKv(), NoticeLine(), NoticeNote(), reasonField (+26 more)

### Community 94 - "Community 94"
Cohesion: 0.09
Nodes (34): actionsHead, arrowIcon(), byId(), decidedAt(), matches(), paginationEl, PILL_TAB, pills (+26 more)

### Community 95 - "Community 95"
Cohesion: 0.07
Nodes (34): attentionCount, attentionList, attentionNote(), dateInput, deptBars, deptDate, deptSelect, emptyRow() (+26 more)

### Community 96 - "Community 96"
Cohesion: 0.12
Nodes (31): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), slipTotals(), withNewEngine(), amount() (+23 more)

### Community 97 - "Community 97"
Cohesion: 0.11
Nodes (33): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+25 more)

### Community 98 - "Community 98"
Cohesion: 0.14
Nodes (34): employmentAt(), employmentOn(), allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK (+26 more)

### Community 99 - "Community 99"
Cohesion: 0.11
Nodes (32): active(), BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), clock(), copy(), dayWords() (+24 more)

### Community 100 - "Community 100"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 101 - "Community 101"
Cohesion: 0.20
Nodes (31): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+23 more)

### Community 102 - "Community 102"
Cohesion: 0.11
Nodes (31): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+23 more)

### Community 103 - "Community 103"
Cohesion: 0.13
Nodes (30): n(), perfNews(), perfNewsCount(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box() (+22 more)

### Community 104 - "Community 104"
Cohesion: 0.19
Nodes (31): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), box() (+23 more)

### Community 105 - "Community 105"
Cohesion: 0.17
Nodes (30): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+22 more)

### Community 106 - "Community 106"
Cohesion: 0.10
Nodes (25): waitingCount(), AskNova(), Content(), FAQ, Guides(), Helped(), ANNOUNCEMENTS, HELP (+17 more)

### Community 107 - "Community 107"
Cohesion: 0.13
Nodes (24): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+16 more)

### Community 108 - "Community 108"
Cohesion: 0.18
Nodes (30): active(), card(), clip(), dateFrom(), DAYS, done(), firstName(), HR_CATEGORY (+22 more)

### Community 109 - "Community 109"
Cohesion: 0.13
Nodes (28): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+20 more)

### Community 110 - "Community 110"
Cohesion: 0.16
Nodes (29): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+21 more)

### Community 111 - "Community 111"
Cohesion: 0.15
Nodes (29): isMonth(), isPayFinance(), approvedRun(), bankOf(), csvOf(), DONE, downloadBankFile(), duties() (+21 more)

### Community 112 - "Community 112"
Cohesion: 0.14
Nodes (28): APPROVAL_KINDS, FIXED_KINDS, HR_KINDS, KIND_INFO, KIND_WORDS, SLA_DEFAULTS, active(), copy() (+20 more)

### Community 113 - "Community 113"
Cohesion: 0.17
Nodes (26): accentHexOf(), setAccent(), usePrefs(), baseDark(), baseLight(), chartOrder(), contrast(), DARK (+18 more)

### Community 114 - "Community 114"
Cohesion: 0.11
Nodes (26): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, addDays(), at(), buildImport(), CONDITIONS (+18 more)

### Community 115 - "Community 115"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 116 - "Community 116"
Cohesion: 0.15
Nodes (27): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+19 more)

### Community 117 - "Community 117"
Cohesion: 0.12
Nodes (26): headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el() (+18 more)

### Community 118 - "Community 118"
Cohesion: 0.20
Nodes (25): axisFormat(), motionOff(), niceScale(), colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT (+17 more)

### Community 119 - "Community 119"
Cohesion: 0.09
Nodes (8): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), N_PATH, initScrollHints(), ToastProvider()

### Community 120 - "Community 120"
Cohesion: 0.15
Nodes (24): Area(), AuditLog(), clock(), Content(), DOM, KindSelect(), LogCheck(), shown() (+16 more)

### Community 121 - "Community 121"
Cohesion: 0.14
Nodes (25): BLANK, Content(), HelpdeskQueue(), ICON, opts(), Queue(), askedTicket(), capital() (+17 more)

### Community 122 - "Community 122"
Cohesion: 0.23
Nodes (26): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+18 more)

### Community 123 - "Community 123"
Cohesion: 0.21
Nodes (26): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+18 more)

### Community 124 - "Community 124"
Cohesion: 0.16
Nodes (26): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+18 more)

### Community 125 - "Community 125"
Cohesion: 0.17
Nodes (25): decisionOf(), useTableFilters(), dateValue(), moneyValue(), numberValue(), typedTable(), typeOf(), valueFor() (+17 more)

### Community 126 - "Community 126"
Cohesion: 0.17
Nodes (23): BudgetGrid(), Budgets(), KIND, monthWords(), box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX (+15 more)

### Community 127 - "Community 127"
Cohesion: 0.16
Nodes (23): active(), appCounts(), appOf(), box(), checkSettings(), clean(), connectApp(), connectedApp() (+15 more)

### Community 128 - "Community 128"
Cohesion: 0.13
Nodes (23): BONUS_DOM, Candidates(), Content(), ICON, Interviews(), Recruitment(), REF_DOM, Settings() (+15 more)

### Community 129 - "Community 129"
Cohesion: 0.10
Nodes (19): sentDay(), localDay(), pad(), AREAS, stamp(), AUDIT_LABEL, sentDay(), activeUsers() (+11 more)

### Community 130 - "Community 130"
Cohesion: 0.21
Nodes (22): active(), actorName(), areaOf(), auditCsv(), auditRows(), byName(), CSV_COLS, fail() (+14 more)

### Community 131 - "Community 131"
Cohesion: 0.10
Nodes (21): ALWAYS_SENSITIVE, approvalPath(), approvalRefusal(), canMove(), CHECKLIST_KEYS, DETAILS_MAX, dueAtFor(), executionRefusal() (+13 more)

### Community 132 - "Community 132"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 133 - "Community 133"
Cohesion: 0.12
Nodes (18): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, SELF_SERVICE, clean() (+10 more)

### Community 134 - "Community 134"
Cohesion: 0.20
Nodes (18): Content(), issuedOn(), IssueForm(), Letters(), VoidForm(), LetterDialog(), LetterPaper(), usePrintLetter() (+10 more)

### Community 135 - "Community 135"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 136 - "Community 136"
Cohesion: 0.19
Nodes (15): colsKey(), detachedRows(), drawnText(), isStatusCol(), Row(), slug(), TableDetached, tdClass() (+7 more)

### Community 137 - "Community 137"
Cohesion: 0.21
Nodes (13): BLANK_COURSE, CAT_DOM, Catalogue(), Content(), meta(), Mine(), Team(), bytesOf() (+5 more)

### Community 138 - "Community 138"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 139 - "Community 139"
Cohesion: 0.27
Nodes (16): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+8 more)

### Community 140 - "Community 140"
Cohesion: 0.29
Nodes (16): active(), BELL_MODES, bellMode(), companyOn(), eventOf(), eventsFor(), fail(), mayManageNotifications() (+8 more)

### Community 141 - "Community 141"
Cohesion: 0.22
Nodes (13): companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage(), RAW (+5 more)

### Community 142 - "Community 142"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 143 - "Community 143"
Cohesion: 0.23
Nodes (16): box(), copy(), dueDayFor(), getTicket(), helpdeskNoticesFor(), isAgent(), isOverdue(), mayManageHelpdesk() (+8 more)

### Community 144 - "Community 144"
Cohesion: 0.12
Nodes (8): APP_STATE, dateFilters, daysBetween(), deptName(), FT1_DEFS, FT1_GROUPS, LIVE_EXIT, nameOf()

### Community 145 - "Community 145"
Cohesion: 0.15
Nodes (9): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+1 more)

### Community 146 - "Community 146"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 147 - "Community 147"
Cohesion: 0.30
Nodes (13): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+5 more)

### Community 148 - "Community 148"
Cohesion: 0.20
Nodes (13): ASK_VERB, HINGLISH, inLang(), PHRASES, RAISE_VERB, SAY, sentences(), toEnglish() (+5 more)

### Community 149 - "Community 149"
Cohesion: 0.26
Nodes (12): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, read(), setWide(), storedChoice() (+4 more)

### Community 150 - "Community 150"
Cohesion: 0.33
Nodes (11): allIds(), initialOpen(), Mark(), Node(), OrgChart(), DIRECTORY, byName(), MAX_LEVELS (+3 more)

### Community 151 - "Community 151"
Cohesion: 0.26
Nodes (12): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+4 more)

### Community 152 - "Community 152"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 153 - "Community 153"
Cohesion: 0.18
Nodes (9): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DONE_IS_APPROVED, ICON, MAP, MODULE_LABEL (+1 more)

### Community 154 - "Community 154"
Cohesion: 0.27
Nodes (9): WORKFLOWS, blank(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags(), STATE_WORDS (+1 more)

### Community 155 - "Community 155"
Cohesion: 0.25
Nodes (10): taskPage(), EXIT_FLOW, exitItem(), exitRows(), lastDay(), PENDING, WITHDRAWAL_FLOW, withdrawalItem() (+2 more)

### Community 156 - "Community 156"
Cohesion: 0.36
Nodes (9): ColumnsButton(), ExportMenu(), Field(), FilterChips(), FiltersButton(), FORMATS, Icon(), StatusQuick() (+1 more)

### Community 157 - "Community 157"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 158 - "Community 158"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 159 - "Community 159"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 160 - "Community 160"
Cohesion: 0.57
Nodes (6): edges(), revealPicked(), scan(), startTabStrips(), wire(), wired

### Community 161 - "Community 161"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 164 - "Community 164"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **3 isolated node(s):** `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1510 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 87` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 44`, `Community 45`, `Community 47`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 62`, `Community 63`, `Community 64`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 78`, `Community 79`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 88`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 96`, `Community 98`, `Community 99`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 108`, `Community 110`, `Community 111`, `Community 112`, `Community 114`, `Community 115`, `Community 116`, `Community 122`, `Community 123`, `Community 124`, `Community 126`, `Community 127`, `Community 130`, `Community 131`, `Community 132`, `Community 133`, `Community 134`, `Community 138`, `Community 139`, `Community 140`, `Community 143`, `Community 144`, `Community 145`, `Community 147`, `Community 151`, `Community 154`?**
  _High betweenness centrality (0.127) - this node is a cross-community bridge._
- **What connects `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.02257244534824606 - nodes in this community are weakly interconnected._
- **Why does `load()` connect `Community 68` to `Community 128`, `Community 1`, `Community 132`, `Community 136`, `Community 8`, `Community 9`, `Community 139`, `Community 12`, `Community 13`, `Community 14`, `Community 143`, `Community 140`, `Community 16`, `Community 144`, `Community 146`, `Community 149`, `Community 23`, `Community 151`, `Community 24`, `Community 25`, `Community 27`, `Community 28`, `Community 30`, `Community 33`, `Community 34`, `Community 35`, `Community 37`, `Community 38`, `Community 40`, `Community 44`, `Community 50`, `Community 51`, `Community 54`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 70`, `Community 71`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 79`, `Community 81`, `Community 84`, `Community 85`, `Community 88`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 96`, `Community 98`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 110`, `Community 111`, `Community 112`, `Community 114`, `Community 116`, `Community 121`, `Community 122`, `Community 123`, `Community 124`, `Community 125`, `Community 126`, `Community 127`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.02455670792907327 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 104` to `Community 128`, `Community 130`, `Community 3`, `Community 132`, `Community 136`, `Community 139`, `Community 12`, `Community 140`, `Community 14`, `Community 17`, `Community 20`, `Community 24`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 40`, `Community 43`, `Community 45`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 58`, `Community 59`, `Community 60`, `Community 62`, `Community 63`, `Community 64`, `Community 67`, `Community 68`, `Community 69`, `Community 71`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 81`, `Community 85`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 98`, `Community 99`, `Community 101`, `Community 102`, `Community 103`, `Community 105`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 114`, `Community 115`, `Community 116`, `Community 121`, `Community 122`, `Community 123`, `Community 126`, `Community 127`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.021138967572823745 - nodes in this community are weakly interconnected._