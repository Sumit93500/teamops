# Graph Report - officeos  (2026-12-29)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9260 nodes · 47136 edges · 186 communities (180 shown, 6 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 693 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 619 edges
2. `getUser()` - 605 edges
3. `useData()` - 483 edges
4. `logEvent()` - 400 edges
5. `formatDay()` - 385 edges
6. `useToast()` - 359 edges
7. `bump()` - 347 edges
8. `Card()` - 323 edges
9. `pageUrl()` - 294 edges
10. `save()` - 281 edges

## Surprising Connections (you probably didn't know these)
- `recSettings()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/rec-settings.js → app/src/shell/navFolds.js
- `saveRecSettings()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/rec-settings.js → app/src/shell/navFolds.js
- `box()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/helpdesk.js → app/src/shell/navFolds.js
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js

## Import Cycles
- 2-file cycle: `app/src/ui/tally-import.jsx -> app/src/ui/tally.jsx -> app/src/ui/tally-import.jsx`
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (186 total, 6 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (205): NO_DATA, AWAY_DEFAULT_M, AWAY_LABEL, awayOf(), awayRadiusM(), awayText(), FLAG_EXPORT, FLAG_LABEL (+197 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (177): PAGE, contextFor(), AskNova(), Content(), FAQ, guideAnswers(), Guides(), Help() (+169 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (197): assetWhat(), movementEvent(), inventoryValueChart(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, CATEGORIES, CATEGORY_KEYS (+189 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (192): PersonCell(), statusRank(), leaveWhat(), typeMeta(), leaveRow(), decidedAt(), LeaveApprovals(), stageBadge() (+184 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (172): DeltaChip(), NotBuilt(), Spark(), StatCard(), StatStrip(), ChartCard(), AreaPlot, BarPlot (+164 more)

### Community 5 - "Community 5"
Cohesion: 0.05
Nodes (170): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+162 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (146): claimText(), previewRoute(), assetsFor(), clearError(), form, showError(), claimText(), addBtn (+138 more)

### Community 7 - "Community 7"
Cohesion: 0.06
Nodes (138): Content(), ICON, PayrollInputs(), TABS, RecommendedBonuses(), SKIPPED, advancePast(), AdvancesPayTab() (+130 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (120): decider(), approve(), submit(), approvalItems(), claimItems(), signedIn(), signedIn(), signedIn() (+112 more)

### Community 9 - "Community 9"
Cohesion: 0.06
Nodes (122): Person(), Card(), useData(), blankCycle(), CountDots(), CYCLE_TONE, Cycles(), Mine() (+114 more)

### Community 10 - "Community 10"
Cohesion: 0.06
Nodes (115): Badge(), EmptyState(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton() (+107 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (120): statusPillEl(), decisionNotices(), IT_TAB, myRequestRows(), openMyRequests(), asOld(), assetApprovers(), assetName() (+112 more)

### Community 12 - "Community 12"
Cohesion: 0.04
Nodes (125): ApplyLeave(), balanceRows(), Kv(), defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays() (+117 more)

### Community 13 - "Community 13"
Cohesion: 0.07
Nodes (123): itDeskNumbers(), itLookup(), dashCounts(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS (+115 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (83): CHIP_ARROW, Icon(), NO_DATA, Ring(), ICON, countText(), nounOf(), ERROR_ID (+75 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (102): dayProblem(), recordsStart(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightFixHours(), nightFixWindow(), resetNightFix(), setNightFixHours() (+94 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (97): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+89 more)

### Community 17 - "Community 17"
Cohesion: 0.04
Nodes (99): EXTRA_ID, FIELD_ID, TAB_KEYS, Actions(), BADGE, claimsText(), EMPTY, entryOf() (+91 more)

### Community 18 - "Community 18"
Cohesion: 0.04
Nodes (99): people(), allAssetRequests(), activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, chart (+91 more)

### Community 19 - "Community 19"
Cohesion: 0.05
Nodes (98): chainEvents(), decisionDate(), assetRequestDecisionsBy(), expenseDecisionsBy(), managesAnyone(), salaryProposals(), deletedName(), chainEvents() (+90 more)

### Community 20 - "Community 20"
Cohesion: 0.04
Nodes (87): useCan(), AttendanceRequests(), newest(), oldest(), when(), BulkAttendance(), IDS, MARK_WORDS (+79 more)

### Community 21 - "Community 21"
Cohesion: 0.05
Nodes (85): refreshPrefs(), APP_ALSO, RequireRoute(), routeAccess(), ALL_PAGES, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES (+77 more)

### Community 22 - "Community 22"
Cohesion: 0.07
Nodes (93): dayFixProblem(), fieldsOf(), requestDayFix(), shape(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened() (+85 more)

### Community 23 - "Community 23"
Cohesion: 0.05
Nodes (80): ASSET_FLOW, DecisionButtons(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERTIME_FLOW, PROFILE_FLOW (+72 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (71): useDecision(), DecisionLine(), BudgetGrid(), Budgets(), Content(), KIND, monthWords(), Content() (+63 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (80): accountOf(), b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure() (+72 more)

### Community 26 - "Community 26"
Cohesion: 0.09
Nodes (81): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsHeldBy() (+73 more)

### Community 27 - "Community 27"
Cohesion: 0.05
Nodes (75): badgeOf(), ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), initialsOf(), Kv(), focusables() (+67 more)

### Community 28 - "Community 28"
Cohesion: 0.07
Nodes (42): git(), audit_kinds(), check(), files(), probe(), read(), scan(), helper_keys() (+34 more)

### Community 29 - "Community 29"
Cohesion: 0.05
Nodes (74): applyPermissions(), allVendors(), actionsHead, decidedAt(), matches(), outCard, overlapAlert, paginationEl (+66 more)

### Community 30 - "Community 30"
Cohesion: 0.05
Nodes (67): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+59 more)

### Community 31 - "Community 31"
Cohesion: 0.07
Nodes (75): advanceVoucher(), cancelsOf(), changesXml(), checkLedgers(), CLAIM_LEDGERS, claimItem(), claimVouchers(), cleanName() (+67 more)

### Community 32 - "Community 32"
Cohesion: 0.08
Nodes (63): Segmented(), PersonSub(), CloseIcon(), DISCARD, useScrollLock(), Application(), Content(), DONE (+55 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (70): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+62 more)

### Community 34 - "Community 34"
Cohesion: 0.08
Nodes (71): tripItem(), recordRunRecoveries(), recordSettlementRecoveries(), recoveryView(), active(), add(), addTripAdvance(), ADVANCE_MAX (+63 more)

### Community 35 - "Community 35"
Cohesion: 0.09
Nodes (69): noteFree(), corrRoute(), expRoute(), leaveRoute(), routeOfItem(), sentDay(), waitingItems(), waitingVisit() (+61 more)

### Community 36 - "Community 36"
Cohesion: 0.09
Nodes (65): active(), DeclarationsReview(), MyDeclaration(), now(), STATUS, StatusPill(), monthLabel(), now() (+57 more)

### Community 37 - "Community 37"
Cohesion: 0.08
Nodes (67): actionWords(), Countdown(), NoticeCard(), NoticeCell(), NoticeKv(), NoticeLine(), NoticeNote(), reasonField (+59 more)

### Community 38 - "Community 38"
Cohesion: 0.06
Nodes (63): balanceOn(), preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy() (+55 more)

### Community 39 - "Community 39"
Cohesion: 0.09
Nodes (67): Content(), CountForm(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW (+59 more)

### Community 40 - "Community 40"
Cohesion: 0.07
Nodes (62): allEvents(), empty(), eventsFor(), read(), PAY_STATE, paymentMonths(), active(), CATALOG_KINDS (+54 more)

### Community 41 - "Community 41"
Cohesion: 0.10
Nodes (66): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+58 more)

### Community 42 - "Community 42"
Cohesion: 0.11
Nodes (67): goalSettingClosed(), goalSettingOpen(), goalWindow(), joined(), periodFor(), active(), addGoalComment(), addProgress() (+59 more)

### Community 43 - "Community 43"
Cohesion: 0.09
Nodes (65): useDo(), DOM, EncashCard(), GratuityYearsCard(), PlanSettlement(), SettlementsTab(), SettlementTag(), hrRoute() (+57 more)

### Community 44 - "Community 44"
Cohesion: 0.07
Nodes (51): COMPANY, companyInitial(), PRODUCT, signInAs(), BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE (+43 more)

### Community 45 - "Community 45"
Cohesion: 0.10
Nodes (64): noteEscalatedDecision(), flagSessions(), isHomeEligible(), mayManagePlaces(), placeSettings(), distanceM(), active(), allPlaceChanges() (+56 more)

### Community 46 - "Community 46"
Cohesion: 0.06
Nodes (49): NotPorted(), ChangePassword(), Password(), Departments(), Designations, view(), PayrollRun(), Rebuilding() (+41 more)

### Community 47 - "Community 47"
Cohesion: 0.08
Nodes (55): CorrectDialog(), ItemDialog(), KIND_LABEL, KIND_OPTIONS, MoveDialog(), qtyText(), Shell(), StockMovements() (+47 more)

### Community 48 - "Community 48"
Cohesion: 0.06
Nodes (53): POLICIES, OfficeMark(), initialsFrom(), inRail(), RAIL, cache, listeners, memory (+45 more)

### Community 49 - "Community 49"
Cohesion: 0.06
Nodes (57): movedUpNotices(), payNews(), recNews(), wishNews(), Bell(), BELL_SELECTOR, BellCounts(), bellListeners (+49 more)

### Community 50 - "Community 50"
Cohesion: 0.07
Nodes (48): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), bytesOf(), CAT_DOM (+40 more)

### Community 51 - "Community 51"
Cohesion: 0.11
Nodes (58): RKEY(), LAST, ResignationCard(), TONE, withdrawalOutcome(), applyDueExits(), clean(), close() (+50 more)

### Community 52 - "Community 52"
Cohesion: 0.10
Nodes (56): audienceProblem(), saveEvent(), DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, active() (+48 more)

### Community 53 - "Community 53"
Cohesion: 0.08
Nodes (53): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+45 more)

### Community 54 - "Community 54"
Cohesion: 0.10
Nodes (55): Content(), issuedOn(), IssueForm(), Letters(), VoidForm(), LetterDialog(), LetterPaper(), usePrintLetter() (+47 more)

### Community 55 - "Community 55"
Cohesion: 0.09
Nodes (54): byName(), salaryRows(), absencesIn(), actorWith(), approversFor(), approves(), arrearsProblem(), awayThrough() (+46 more)

### Community 56 - "Community 56"
Cohesion: 0.09
Nodes (53): BANNER, CelebrationBanner(), CelebrationsCard(), clock(), Confetti(), Face(), first(), hiddenKey() (+45 more)

### Community 57 - "Community 57"
Cohesion: 0.09
Nodes (53): blank(), DelegationCard(), DelegationRow(), range(), scopeWords(), STATE_WORDS, active(), adminFor() (+45 more)

### Community 58 - "Community 58"
Cohesion: 0.15
Nodes (55): Content(), QuickAdd(), dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can() (+47 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (51): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), withNewEngine(), monthlyRuns(), alertText() (+43 more)

### Community 60 - "Community 60"
Cohesion: 0.06
Nodes (50): CardOpen(), pathOf(), TEAM_ATTENDANCE, TONE_DOM, Attention(), clock12(), firstName(), greetingFor() (+42 more)

### Community 61 - "Community 61"
Cohesion: 0.12
Nodes (54): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+46 more)

### Community 62 - "Community 62"
Cohesion: 0.10
Nodes (50): Stepper(), STATUS, ImportWizard(), StatusPill(), active(), allKeys(), applyChecked(), applyImport() (+42 more)

### Community 63 - "Community 63"
Cohesion: 0.08
Nodes (48): Tabs(), StatusPill(), Content(), CompleteCard(), Content(), Content(), EXIT_TONE, ICON (+40 more)

### Community 64 - "Community 64"
Cohesion: 0.09
Nodes (48): FilesCard(), ICON, more(), PayDialog(), PaymentTab(), STATE_DOM, AddedLinesCard(), change() (+40 more)

### Community 65 - "Community 65"
Cohesion: 0.09
Nodes (49): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+41 more)

### Community 66 - "Community 66"
Cohesion: 0.09
Nodes (52): adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths(), approvedRuns(), approvesRun(), asLeaver(), awayOn() (+44 more)

### Community 67 - "Community 67"
Cohesion: 0.10
Nodes (48): activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy(), DEFAULT_CHECKLISTS (+40 more)

### Community 68 - "Community 68"
Cohesion: 0.14
Nodes (46): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+38 more)

### Community 69 - "Community 69"
Cohesion: 0.13
Nodes (47): DOM, goalRow(), PlanBody(), PlanDialog(), PlanRows(), stateWords(), TONE, whenWords() (+39 more)

### Community 70 - "Community 70"
Cohesion: 0.07
Nodes (43): ADMIN_HELD_BACK, LOCATION_GRANTS, ROLE_KEYS, SELF_SERVICE, active(), actorName(), areaOf(), AREAS (+35 more)

### Community 71 - "Community 71"
Cohesion: 0.09
Nodes (45): getExpense(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent() (+37 more)

### Community 72 - "Community 72"
Cohesion: 0.10
Nodes (43): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+35 more)

### Community 73 - "Community 73"
Cohesion: 0.07
Nodes (41): celebrationFields(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+33 more)

### Community 74 - "Community 74"
Cohesion: 0.15
Nodes (44): active(), addComment(), addNote(), agentOnly(), assignTicket(), block(), CANNED_MAX, change() (+36 more)

### Community 75 - "Community 75"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 76 - "Community 76"
Cohesion: 0.11
Nodes (42): read(), Cell(), approverWords(), DayFixDialog(), described(), fieldError(), FIX_IDS, FIX_TONE (+34 more)

### Community 77 - "Community 77"
Cohesion: 0.08
Nodes (41): assetActions(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL (+33 more)

### Community 78 - "Community 78"
Cohesion: 0.13
Nodes (40): n(), perfNews(), perfNewsCount(), plansToAcknowledge(), reviewsDue(), active(), addToList(), answer360() (+32 more)

### Community 79 - "Community 79"
Cohesion: 0.09
Nodes (41): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), resetCompOff(), resetCredentials() (+33 more)

### Community 80 - "Community 80"
Cohesion: 0.10
Nodes (33): Reason(), getVersion(), listeners, subscribe(), useVersion(), ApprovalWorkflows(), changeWords(), Content() (+25 more)

### Community 81 - "Community 81"
Cohesion: 0.10
Nodes (39): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), TallySettings(), DepartmentsMatched(), FileField() (+31 more)

### Community 82 - "Community 82"
Cohesion: 0.12
Nodes (40): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+32 more)

### Community 83 - "Community 83"
Cohesion: 0.12
Nodes (40): asFields(), asForm(), dayList(), hrs(), MON_FIRST, PackForm(), packWords(), RATE_LABEL (+32 more)

### Community 84 - "Community 84"
Cohesion: 0.12
Nodes (40): audiencePeople(), allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey(), box, breakdown() (+32 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (41): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays(), box() (+33 more)

### Community 86 - "Community 86"
Cohesion: 0.14
Nodes (39): decisionOf(), colsKey(), detachedRows(), drawnText(), isStatusCol(), Row(), slug(), Table() (+31 more)

### Community 87 - "Community 87"
Cohesion: 0.12
Nodes (40): resetCompanyProfile(), deviceLabel(), resetAllDevices(), sharedWith(), ACCURACY_LIMIT_M, active(), allLocationChanges(), answer() (+32 more)

### Community 88 - "Community 88"
Cohesion: 0.14
Nodes (38): dayText(), MON, MONTH, monthText(), pad(), rangeText(), auditRequest(), activeUser() (+30 more)

### Community 89 - "Community 89"
Cohesion: 0.09
Nodes (39): oneOnOnesDue(), active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy() (+31 more)

### Community 90 - "Community 90"
Cohesion: 0.15
Nodes (37): KIND_DOM, RecognitionCard(), VIEWS, ABOUT_MAX, active(), askForFeedback(), box, colleagues() (+29 more)

### Community 91 - "Community 91"
Cohesion: 0.13
Nodes (31): ConnectedApp(), AREAS, ConnectedApps(), Content(), dayOf(), STATE_TONE, CONNECTED_APP, active() (+23 more)

### Community 92 - "Community 92"
Cohesion: 0.17
Nodes (35): Content(), inr(), LicenceDialog(), SeatsDialog(), WINDOWS, activePeople(), vendorsFor(), context() (+27 more)

### Community 93 - "Community 93"
Cohesion: 0.18
Nodes (36): viewOf(), hasPermission(), active(), allProfileChanges(), BANK_KEYS, bankTogether(), canReveal(), canSee() (+28 more)

### Community 94 - "Community 94"
Cohesion: 0.14
Nodes (36): save(), active(), AHEAD_MAX, box(), CADENCE_DAYS, cadenceOf(), CADENCES, cancelOneOnOne() (+28 more)

### Community 95 - "Community 95"
Cohesion: 0.19
Nodes (37): addRow(), check(), checkPerson(), duplicatesOf(), linkOpening(), log(), moveStage(), newApplication() (+29 more)

### Community 96 - "Community 96"
Cohesion: 0.13
Nodes (33): axisFormat(), group, inr(), inrCompact(), niceScale(), one, sign(), upTo1 (+25 more)

### Community 97 - "Community 97"
Cohesion: 0.11
Nodes (34): askedTicket(), MyTickets(), NewTicketDialog(), Suggestions(), Words(), GRIEVANCE, HELPDESK_CATEGORIES, ownPayslipMonths() (+26 more)

### Community 98 - "Community 98"
Cohesion: 0.12
Nodes (29): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+21 more)

### Community 99 - "Community 99"
Cohesion: 0.08
Nodes (14): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), N_PATH, initScrollHints(), edges() (+6 more)

### Community 100 - "Community 100"
Cohesion: 0.12
Nodes (29): Engagement(), TABS, ManageEvents(), Upcoming(), when(), PollCard(), Polls(), Results() (+21 more)

### Community 101 - "Community 101"
Cohesion: 0.11
Nodes (33): Content(), RecruitmentOpening(), route(), WORDS, ageDom(), BUDGET_MAX, check(), closeRequisition() (+25 more)

### Community 102 - "Community 102"
Cohesion: 0.11
Nodes (32): application(), candidateFor(), candidatesFor(), ENDED, LIVE_OFFER, rawCandidate(), RESUME(), resumeFor() (+24 more)

### Community 103 - "Community 103"
Cohesion: 0.09
Nodes (34): clock, errorLine, grace, inBtn, lateMarks, lateNote, longDate(), modeInputs (+26 more)

### Community 104 - "Community 104"
Cohesion: 0.12
Nodes (30): BLANK, ICON, opts(), Queue(), bytesOf(), Content(), Controls(), SalaryLine() (+22 more)

### Community 105 - "Community 105"
Cohesion: 0.11
Nodes (26): OVERRIDABLE, buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 106 - "Community 106"
Cohesion: 0.09
Nodes (31): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+23 more)

### Community 107 - "Community 107"
Cohesion: 0.08
Nodes (30): DOC_CATEGORIES, COURSE_CATEGORIES, ABOUT, BAND_MAX, CODE_RULE, COLUMNS, copy(), deptName() (+22 more)

### Community 108 - "Community 108"
Cohesion: 0.17
Nodes (31): LOSS_OF_PAY, active(), card(), clip(), dateFrom(), DAYS, done(), firstName() (+23 more)

### Community 109 - "Community 109"
Cohesion: 0.16
Nodes (31): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), change(), check(), endTime() (+23 more)

### Community 110 - "Community 110"
Cohesion: 0.12
Nodes (29): ADDABLE, Content(), day(), GROUPS, ImportDialog(), linkOf(), ListPanel(), Lists() (+21 more)

### Community 111 - "Community 111"
Cohesion: 0.17
Nodes (30): decidesRoute(), REASON_MAX, REASON_MIN, shiftIdOn(), active(), answerSwap(), cancelShiftChange(), check() (+22 more)

### Community 112 - "Community 112"
Cohesion: 0.11
Nodes (29): cityList(), copy(), EXPENSE_DEFAULTS, fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES, RATE_RANGE (+21 more)

### Community 113 - "Community 113"
Cohesion: 0.11
Nodes (28): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+20 more)

### Community 114 - "Community 114"
Cohesion: 0.14
Nodes (29): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+21 more)

### Community 115 - "Community 115"
Cohesion: 0.17
Nodes (29): getOffice(), mayRecordOutcome(), CTC_MAX, deptName(), issueOffer(), JOINER_STATE, joinerDrafts(), joinerPrefill() (+21 more)

### Community 116 - "Community 116"
Cohesion: 0.14
Nodes (30): actorWith(), addDepartment(), addItDepartment(), addUser(), commit(), copy(), deactivateUser(), deleteUser() (+22 more)

### Community 117 - "Community 117"
Cohesion: 0.12
Nodes (25): CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), onDay(), orDash(), PLACEHOLDER (+17 more)

### Community 118 - "Community 118"
Cohesion: 0.11
Nodes (26): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP (+18 more)

### Community 119 - "Community 119"
Cohesion: 0.15
Nodes (28): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), GENERAL_ID, hours() (+20 more)

### Community 120 - "Community 120"
Cohesion: 0.15
Nodes (27): APPROVAL_KINDS, FIXED_KINDS, HR_KINDS, KIND_INFO, KIND_WORDS, SLA_DEFAULTS, active(), copy() (+19 more)

### Community 121 - "Community 121"
Cohesion: 0.11
Nodes (26): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, addDays(), at(), buildImport(), CONDITIONS (+18 more)

### Community 122 - "Community 122"
Cohesion: 0.26
Nodes (27): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+19 more)

### Community 123 - "Community 123"
Cohesion: 0.13
Nodes (26): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+18 more)

### Community 124 - "Community 124"
Cohesion: 0.22
Nodes (27): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+19 more)

### Community 125 - "Community 125"
Cohesion: 0.22
Nodes (27): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxOn(), tdsFor(), trace() (+19 more)

### Community 126 - "Community 126"
Cohesion: 0.09
Nodes (18): RT3_GROUPS, BY_REPORT_GROUP, FIRST, GROUP_ORDER, groupDom(), groupOf(), groupReports(), MODULE_GROUP (+10 more)

### Community 127 - "Community 127"
Cohesion: 0.15
Nodes (26): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+18 more)

### Community 128 - "Community 128"
Cohesion: 0.21
Nodes (26): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+18 more)

### Community 129 - "Community 129"
Cohesion: 0.12
Nodes (25): headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el() (+17 more)

### Community 130 - "Community 130"
Cohesion: 0.16
Nodes (19): Buttons(), changedWords(), CompanyDetails(), FormatSettings(), Pick(), SecuritySettings(), useSection(), active() (+11 more)

### Community 131 - "Community 131"
Cohesion: 0.17
Nodes (25): wasManager(), AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box(), cleanNumbers(), copy(), decideRecommendation() (+17 more)

### Community 132 - "Community 132"
Cohesion: 0.17
Nodes (23): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+15 more)

### Community 133 - "Community 133"
Cohesion: 0.16
Nodes (24): cleanText(), apart(), cell(), compareRows(), count(), decodeTally(), ENTRIES, FILE_MAX (+16 more)

### Community 134 - "Community 134"
Cohesion: 0.16
Nodes (21): tabTitle(), signOutNow(), clearNovaChat(), About(), Appearance(), Gallery(), FIELD_LABEL, FIELDS (+13 more)

### Community 135 - "Community 135"
Cohesion: 0.16
Nodes (22): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+14 more)

### Community 136 - "Community 136"
Cohesion: 0.19
Nodes (22): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+14 more)

### Community 137 - "Community 137"
Cohesion: 0.28
Nodes (22): active(), addEntry(), applyImport(), audit(), changeEntry(), checkChange(), checkNew(), clean() (+14 more)

### Community 138 - "Community 138"
Cohesion: 0.11
Nodes (15): bad(), byName(), COLUMNS, EMPLOYEES_FORM, example(), lower(), maySensitive(), MONTHS (+7 more)

### Community 139 - "Community 139"
Cohesion: 0.21
Nodes (19): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+11 more)

### Community 140 - "Community 140"
Cohesion: 0.19
Nodes (19): panelChoices(), box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS, applicationOf() (+11 more)

### Community 141 - "Community 141"
Cohesion: 0.23
Nodes (18): paymentUrl(), AnswerDialog(), Content(), FLOW, RecruitmentOffer(), steps(), WORDS, Content() (+10 more)

### Community 142 - "Community 142"
Cohesion: 0.18
Nodes (18): dayWords(), inrPaise(), LINE_COLUMNS, many(), Period(), RECON_COLUMNS, Sheet(), STATE_TONE (+10 more)

### Community 143 - "Community 143"
Cohesion: 0.21
Nodes (18): ArrearsCard(), ArrearsTab(), addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords() (+10 more)

### Community 144 - "Community 144"
Cohesion: 0.16
Nodes (16): CORRECTION_FLOW, OVERRIDE_FLOW, itItem(), ox1Waiting(), shiftItem(), waitingCount(), waitingFor(), ASIDE (+8 more)

### Community 145 - "Community 145"
Cohesion: 0.20
Nodes (18): cache, clean(), DEFAULTS, emit(), getRaw(), key(), listeners, markNoticeSeen() (+10 more)

### Community 146 - "Community 146"
Cohesion: 0.24
Nodes (18): inAudience(), allEvents(), answersFor(), box, calendarEvents(), cancelEvent(), deleteEvent(), EVENT_STATUS (+10 more)

### Community 147 - "Community 147"
Cohesion: 0.29
Nodes (16): Directory(), NONE, PersonCard(), active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv() (+8 more)

### Community 148 - "Community 148"
Cohesion: 0.25
Nodes (17): moveProblem(), offersOf(), applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope() (+9 more)

### Community 149 - "Community 149"
Cohesion: 0.29
Nodes (16): active(), BELL_MODES, bellMode(), companyOn(), eventOf(), eventsFor(), fail(), mayManageNotifications() (+8 more)

### Community 150 - "Community 150"
Cohesion: 0.21
Nodes (14): Content(), AssignDialog(), dayText(), DueChip(), people(), PRIORITY_LABEL, PRIORITY_LOOK, PriorityChip() (+6 more)

### Community 151 - "Community 151"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 152 - "Community 152"
Cohesion: 0.21
Nodes (14): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+6 more)

### Community 153 - "Community 153"
Cohesion: 0.15
Nodes (9): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+1 more)

### Community 154 - "Community 154"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 155 - "Community 155"
Cohesion: 0.22
Nodes (12): byDue(), sectionOf(), SECTIONS, Sections(), STATUS_WORD, CountUp(), motionMs(), motionOn() (+4 more)

### Community 156 - "Community 156"
Cohesion: 0.22
Nodes (14): SeedPack(), LIST_KEYS, listLabel(), maySeedPack(), bare(), buildSeedPack(), checkSeedPack(), countsOf() (+6 more)

### Community 157 - "Community 157"
Cohesion: 0.24
Nodes (12): advanceSource(), commitInputs(), inputsProblem(), taken(), itemStillGood(), markItemsPaid(), markOvertimePaid(), overtimePaidMinutes() (+4 more)

### Community 158 - "Community 158"
Cohesion: 0.24
Nodes (14): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+6 more)

### Community 159 - "Community 159"
Cohesion: 0.23
Nodes (11): cardColumns(), cellKinds(), labelTable(), subscribe(), Select(), choose(), hide(), onKeyDown() (+3 more)

### Community 160 - "Community 160"
Cohesion: 0.20
Nodes (13): ASK_VERB, HINGLISH, inLang(), PHRASES, RAISE_VERB, SAY, sentences(), toEnglish() (+5 more)

### Community 161 - "Community 161"
Cohesion: 0.23
Nodes (12): DECISION_CATS, fromHistory(), helpdeskNoticeSentence(), itNoticeSentence(), make(), nameOf(), norm(), NOTICES_FROM (+4 more)

### Community 162 - "Community 162"
Cohesion: 0.36
Nodes (11): Content(), Details(), nameOf(), NONE, officeDay(), outcome(), SENSITIVE_FILES, StatusPill() (+3 more)

### Community 163 - "Community 163"
Cohesion: 0.38
Nodes (10): allIds(), initialOpen(), Mark(), Node(), OrgChart(), byName(), MAX_LEVELS, orgChart() (+2 more)

### Community 164 - "Community 164"
Cohesion: 0.30
Nodes (11): box, companyValues(), praiseHiders(), monthOf(), mostAppreciated(), myPraise(), pad(), TOP (+3 more)

### Community 165 - "Community 165"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 166 - "Community 166"
Cohesion: 0.18
Nodes (9): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DONE_IS_APPROVED, ICON, MAP, MODULE_LABEL (+1 more)

### Community 167 - "Community 167"
Cohesion: 0.44
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 168 - "Community 168"
Cohesion: 0.29
Nodes (9): createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay(), employmentPeriod(), joinsOn(), SEEDED (+1 more)

### Community 169 - "Community 169"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 170 - "Community 170"
Cohesion: 0.31
Nodes (8): idNo(), netOfClaim(), allLinks(), box(), claimsLinkedTo(), copy(), linkOf(), LIVE_CLAIM

### Community 171 - "Community 171"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 172 - "Community 172"
Cohesion: 0.44
Nodes (8): ColumnsButton(), ExportMenu(), Field(), FiltersButton(), FORMATS, Icon(), usePop(), fLabel()

### Community 173 - "Community 173"
Cohesion: 0.36
Nodes (8): ATTENDANCE_KINDS, daysIn(), KIND, lastMonths(), leaveHeat(), myAttendanceHeat(), pad(), WORD

### Community 174 - "Community 174"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 175 - "Community 175"
Cohesion: 0.46
Nodes (6): createChain(), holds(), managerCanDecide(), refusal(), isActive(), routeWords()

### Community 176 - "Community 176"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 177 - "Community 177"
Cohesion: 0.48
Nodes (6): because(), earningLines(), inr(), otherDeductionLines(), hours(), overtimeHow()

### Community 178 - "Community 178"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 179 - "Community 179"
Cohesion: 0.80
Nodes (4): shiftBarGeometry(), shiftLabel(), span(), toMin()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1564 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 12` to `Community 0`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 29`, `Community 30`, `Community 31`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 47`, `Community 49`, `Community 51`, `Community 52`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 85`, `Community 87`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 97`, `Community 102`, `Community 103`, `Community 105`, `Community 107`, `Community 108`, `Community 109`, `Community 111`, `Community 112`, `Community 113`, `Community 114`, `Community 115`, `Community 116`, `Community 117`, `Community 118`, `Community 119`, `Community 120`, `Community 121`, `Community 122`, `Community 124`, `Community 126`, `Community 127`, `Community 128`, `Community 130`, `Community 131`, `Community 132`, `Community 135`, `Community 136`, `Community 137`, `Community 139`, `Community 140`, `Community 144`, `Community 147`, `Community 149`, `Community 152`, `Community 153`, `Community 157`, `Community 161`, `Community 162`, `Community 168`, `Community 171`, `Community 175`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.0234882764294529 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 5` to `Community 0`, `Community 1`, `Community 130`, `Community 3`, `Community 4`, `Community 134`, `Community 7`, `Community 8`, `Community 135`, `Community 10`, `Community 11`, `Community 12`, `Community 9`, `Community 14`, `Community 141`, `Community 144`, `Community 17`, `Community 13`, `Community 147`, `Community 20`, `Community 21`, `Community 150`, `Community 23`, `Community 24`, `Community 27`, `Community 155`, `Community 32`, `Community 33`, `Community 162`, `Community 163`, `Community 36`, `Community 37`, `Community 39`, `Community 43`, `Community 44`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 53`, `Community 54`, `Community 56`, `Community 57`, `Community 58`, `Community 60`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 68`, `Community 69`, `Community 73`, `Community 142`, `Community 76`, `Community 80`, `Community 81`, `Community 82`, `Community 143`, `Community 83`, `Community 86`, `Community 90`, `Community 91`, `Community 92`, `Community 97`, `Community 100`, `Community 101`, `Community 104`, `Community 110`, `Community 117`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.025518341307814992 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 24` to `Community 0`, `Community 1`, `Community 130`, `Community 3`, `Community 4`, `Community 5`, `Community 134`, `Community 135`, `Community 7`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 141`, `Community 14`, `Community 142`, `Community 144`, `Community 17`, `Community 16`, `Community 18`, `Community 20`, `Community 19`, `Community 23`, `Community 27`, `Community 155`, `Community 29`, `Community 6`, `Community 32`, `Community 161`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 8`, `Community 43`, `Community 44`, `Community 173`, `Community 136`, `Community 47`, `Community 49`, `Community 50`, `Community 51`, `Community 56`, `Community 57`, `Community 2`, `Community 59`, `Community 60`, `Community 61`, `Community 63`, `Community 64`, `Community 65`, `Community 68`, `Community 76`, `Community 80`, `Community 81`, `Community 82`, `Community 92`, `Community 97`, `Community 101`, `Community 104`, `Community 108`, `Community 117`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.022572931611669057 - nodes in this community are weakly interconnected._