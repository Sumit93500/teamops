# Graph Report - officeos  (2026-12-31)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9548 nodes · 48690 edges · 186 communities (182 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 701 edges (avg confidence: 0.85)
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
1. `useSession()` - 627 edges
2. `getUser()` - 610 edges
3. `useData()` - 504 edges
4. `logEvent()` - 403 edges
5. `formatDay()` - 398 edges
6. `useToast()` - 362 edges
7. `bump()` - 350 edges
8. `pageUrl()` - 333 edges
9. `Card()` - 323 edges
10. `save()` - 284 edges

## Surprising Connections (you probably didn't know these)
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `Guides()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `signedIn()` --calls--> `getCurrentUserId()`  [EXTRACTED]
  app/src/shell/ox1Access.js → assets/js/core/auth.js
- `signedIn()` --calls--> `getCurrentUserId()`  [EXTRACTED]
  app/src/shell/rc1Access.js → assets/js/core/auth.js
- `DeptForm()` --indirect_call--> `addDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js

## Import Cycles
- 2-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/AdminHome.jsx`
- 2-file cycle: `app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/DashFrame.jsx`
- 2-file cycle: `app/src/ui/tally-import.jsx -> app/src/ui/tally.jsx -> app/src/ui/tally-import.jsx`
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/AdminHome.jsx`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (186 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (248): NotBuilt(), COMPANY, PRODUCT, tabTitle(), signOutNow(), BUILD, COPYRIGHT, COPYRIGHT_YEAR (+240 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (219): useConfirm(), described(), Field(), Input(), Select(), Switch(), TextArea(), Modal() (+211 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (201): Stepper(), EXPENSE_FLOW, ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, Actions(), BADGE (+193 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (177): NO_DATA, Tabs(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton() (+169 more)

### Community 4 - "Community 4"
Cohesion: 0.02
Nodes (203): assetWhat(), movementEvent(), assetName(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, CATEGORIES, CATEGORY_KEYS (+195 more)

### Community 5 - "Community 5"
Cohesion: 0.02
Nodes (182): Badge(), Icon(), PersonCell(), Ring(), StatCard(), StatStrip(), ChartCard(), monthSpan() (+174 more)

### Community 6 - "Community 6"
Cohesion: 0.02
Nodes (185): statusPillEl(), awayText(), row(), emptyNote(), ICONS, isAsset(), isOff(), recentRow() (+177 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (165): badgeOf(), IT_TAB, myRequestRows(), openMyRequests(), leaveWhat(), requestName(), activityText(), BalanceCard() (+157 more)

### Community 8 - "Community 8"
Cohesion: 0.05
Nodes (141): Card(), useData(), MyProfile(), CountDots(), CYCLE_TONE, Cycles(), Mine(), MyGoals() (+133 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (141): ASSET_FLOW, CORRECTION_FLOW, decider(), IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, noteFree(), OVERRIDE_FLOW (+133 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (126): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), withNewEngine(), monthlyRuns(), alertText() (+118 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (120): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+112 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (122): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+114 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (99): CHIP_ARROW, DeltaChip(), EmptyState(), Spark(), Segmented(), initialsOf(), PersonSub(), NumberOpen() (+91 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (118): advanceSource(), change(), heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue(), recordRunRecoveries() (+110 more)

### Community 15 - "Community 15"
Cohesion: 0.07
Nodes (115): dashCounts(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+107 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (110): SHIFT_OVERRIDE_FLOW, corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf() (+102 more)

### Community 17 - "Community 17"
Cohesion: 0.04
Nodes (110): applyPermissions(), allAssetRequests(), allRegularizations(), salaryProposals(), asRequest(), DECIDED, decisionDays(), DECISIONS (+102 more)

### Community 18 - "Community 18"
Cohesion: 0.04
Nodes (105): clearError(), form, showError(), activeInput, addBtn, buildCard(), clearError(), codeInput (+97 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (95): asFields(), asForm(), BLANK, Content(), MON_FIRST, NUM, ShiftForm(), Shifts() (+87 more)

### Community 20 - "Community 20"
Cohesion: 0.05
Nodes (99): chainEvents(), decisionDate(), assetRequestDecisionsBy(), expenseDecisionsBy(), managesAnyone(), decidedBy(), chainEvents(), allCorrections (+91 more)

### Community 21 - "Community 21"
Cohesion: 0.07
Nodes (99): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+91 more)

### Community 22 - "Community 22"
Cohesion: 0.07
Nodes (93): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+85 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (90): extraOfficesStart(), LIVE, MyPlacesCard(), PlaceSettingsCard(), REVIEW_FLOW, SELF_WORDS, TEMP_WORDS, tempWaitWords() (+82 more)

### Community 24 - "Community 24"
Cohesion: 0.05
Nodes (85): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+77 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (80): active(), DeclarationsReview(), now(), STATUS, StatusPill(), monthLabel(), now(), pct() (+72 more)

### Community 26 - "Community 26"
Cohesion: 0.06
Nodes (82): monthFor(), rangeFor(), recordsStart(), approvedBy(), flag(), FLAG_LABELS, FLAG_TONES, overtimeFor() (+74 more)

### Community 27 - "Community 27"
Cohesion: 0.06
Nodes (82): wishNews(), addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel() (+74 more)

### Community 28 - "Community 28"
Cohesion: 0.09
Nodes (83): bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalStatus(), HEALTH_DOM, measureText() (+75 more)

### Community 29 - "Community 29"
Cohesion: 0.07
Nodes (78): paymentUrl(), payNews(), settlementUrl(), Content(), Manage(), ORDER, Settlement(), steps() (+70 more)

### Community 30 - "Community 30"
Cohesion: 0.05
Nodes (73): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), ACCEPT, Attachment() (+65 more)

### Community 31 - "Community 31"
Cohesion: 0.07
Nodes (43): git(), main(), audit_kinds(), check(), files(), probe(), read(), scan() (+35 more)

### Community 32 - "Community 32"
Cohesion: 0.04
Nodes (65): ATTENDANCE_SOURCES, BUDGETS, ENGAGEMENT, LEARNING, masterListOf(), NOTIFICATIONS_ADMIN, PAYROLL_INPUTS, PERFORMANCE (+57 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (77): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+69 more)

### Community 34 - "Community 34"
Cohesion: 0.06
Nodes (71): AWAY_DEFAULT_M, AWAY_LABEL, awayOf(), awayRadiusM(), FLAG_EXPORT, FLAG_LABEL, metres(), PLACE_ICON (+63 more)

### Community 35 - "Community 35"
Cohesion: 0.09
Nodes (67): Content(), ICON, PayrollInputs(), piTab(), TABS, ArrearsCard(), ArrearsTab(), RecommendedBonuses() (+59 more)

### Community 36 - "Community 36"
Cohesion: 0.11
Nodes (69): Content(), QuickAdd(), Content(), dueTasks(), AssignDialog(), dayText(), DueChip(), people() (+61 more)

### Community 37 - "Community 37"
Cohesion: 0.05
Nodes (58): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), useScrollLock() (+50 more)

### Community 38 - "Community 38"
Cohesion: 0.05
Nodes (67): assetApprovers(), CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage() (+59 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (69): EntryDialog(), ImportDialog(), ListPanel(), money(), parseCsv(), ABOUT, active(), addEntry() (+61 more)

### Community 40 - "Community 40"
Cohesion: 0.05
Nodes (62): asOld(), balanceOf(), EmployeeDashboard(), hoursPoint(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs() (+54 more)

### Community 41 - "Community 41"
Cohesion: 0.08
Nodes (58): ACK_VIEWS, AREA_DOM, Content(), day(), Detail(), FormModal(), inView(), LIST (+50 more)

### Community 42 - "Community 42"
Cohesion: 0.07
Nodes (52): isStockOnlyCategory(), MAX_QTY, qtyHundredths(), anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), ASSETS_FORM (+44 more)

### Community 43 - "Community 43"
Cohesion: 0.07
Nodes (56): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+48 more)

### Community 44 - "Community 44"
Cohesion: 0.08
Nodes (58): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+50 more)

### Community 45 - "Community 45"
Cohesion: 0.11
Nodes (57): bytesOf(), CAT_DOM, CompanyTab(), Content(), Documents(), fileText(), ManageTab(), PolicyAcks() (+49 more)

### Community 46 - "Community 46"
Cohesion: 0.10
Nodes (55): ADV_TONE, CLAIM_KINDS, csv(), datesOf(), Flag(), payBackWords(), STATE_TONE, today() (+47 more)

### Community 47 - "Community 47"
Cohesion: 0.11
Nodes (57): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+49 more)

### Community 48 - "Community 48"
Cohesion: 0.09
Nodes (53): managerOneOnOnes(), save(), copy(), createCollection(), add(), commit(), get(), getAll() (+45 more)

### Community 49 - "Community 49"
Cohesion: 0.11
Nodes (56): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+48 more)

### Community 50 - "Community 50"
Cohesion: 0.12
Nodes (54): RKEY(), LAST, ResignationCard(), TONE, withdrawalOutcome(), applyDueExits(), clean(), close() (+46 more)

### Community 51 - "Community 51"
Cohesion: 0.11
Nodes (54): dayText(), rangeText(), employmentPeriod(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit() (+46 more)

### Community 52 - "Community 52"
Cohesion: 0.08
Nodes (50): preview(), BAND_NAME, bandChange(), bandText(), days(), describePolicy(), Explain(), monthYear() (+42 more)

### Community 53 - "Community 53"
Cohesion: 0.07
Nodes (46): ATT_REQUESTS, LETTERS, AD1_ITEMS, isAd1Page(), mayOpenAd1Page(), mayOpenAd2Page(), mayOpenLeavePolicy(), mayOpenOutbox() (+38 more)

### Community 54 - "Community 54"
Cohesion: 0.10
Nodes (51): Bars(), blank(), CountTable(), DOM, Gauge(), measure(), Question(), Result() (+43 more)

### Community 55 - "Community 55"
Cohesion: 0.07
Nodes (49): TEAM_ATTENDANCE, TONE_DOM, Attention(), clock12(), firstName(), greetingFor(), Hero(), Icon() (+41 more)

### Community 56 - "Community 56"
Cohesion: 0.05
Nodes (46): EMPTY, Form(), permWords(), PERSONAL, TYPE_HELP, activePeople(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+38 more)

### Community 57 - "Community 57"
Cohesion: 0.09
Nodes (51): Calendar(), pad(), skippedEntry(), workingDaysAfter(), seedDays(), dates(), dayNumber(), dayOffChecker() (+43 more)

### Community 58 - "Community 58"
Cohesion: 0.10
Nodes (48): discardChanges(), discardHooks, isDirty(), listeners, subscribe(), useDirty(), cache, clearTabs() (+40 more)

### Community 59 - "Community 59"
Cohesion: 0.12
Nodes (49): FeedbackSection(), KIND_DOM, Piece(), VIEWS, companyValues(), ABOUT_MAX, active(), askForFeedback() (+41 more)

### Community 60 - "Community 60"
Cohesion: 0.09
Nodes (48): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+40 more)

### Community 61 - "Community 61"
Cohesion: 0.13
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 62 - "Community 62"
Cohesion: 0.15
Nodes (48): Content(), CountForm(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW (+40 more)

### Community 63 - "Community 63"
Cohesion: 0.09
Nodes (48): Hit(), results(), SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER, GROUPS (+40 more)

### Community 64 - "Community 64"
Cohesion: 0.12
Nodes (48): AckButton(), DOM, goalRow(), MyPlans(), PlanBody(), PlanRows(), stateWords(), TONE (+40 more)

### Community 65 - "Community 65"
Cohesion: 0.09
Nodes (46): active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check(), fail(), lastChanged() (+38 more)

### Community 66 - "Community 66"
Cohesion: 0.10
Nodes (43): load(), allEvents(), empty(), eventsFor(), logEvent(), read(), createdOnOf(), officeDayOf() (+35 more)

### Community 67 - "Community 67"
Cohesion: 0.11
Nodes (39): VISIT_FLOW, VISIT_LOCATION_FLOW, getVersion(), listeners, subscribe(), useVersion(), clearNovaChat(), Content() (+31 more)

### Community 68 - "Community 68"
Cohesion: 0.11
Nodes (44): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+36 more)

### Community 69 - "Community 69"
Cohesion: 0.11
Nodes (43): Content(), RecruitmentOpening(), route(), WORDS, ageDom(), OpeningDialog(), start(), Steps() (+35 more)

### Community 70 - "Community 70"
Cohesion: 0.09
Nodes (45): cache, KEY(), listeners, memory, read(), setFolded(), snapshot(), useFolded() (+37 more)

### Community 71 - "Community 71"
Cohesion: 0.13
Nodes (41): Avatar(), AvatarStack(), Card(), Chip(), EmptyState(), Icon(), MaybeLink(), ProgressBar() (+33 more)

### Community 72 - "Community 72"
Cohesion: 0.07
Nodes (40): bankSet(), ageOn(), BANK_SET, bankSetProblem(), dobProblem(), FIELD, FIELDS, isDay() (+32 more)

### Community 73 - "Community 73"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 74 - "Community 74"
Cohesion: 0.10
Nodes (32): useAction(), CompanyProfile(), DemoTools(), RESET_WORD, NovaSettings(), label(), PayrollSettings(), SECTIONS (+24 more)

### Community 75 - "Community 75"
Cohesion: 0.12
Nodes (43): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+35 more)

### Community 76 - "Community 76"
Cohesion: 0.10
Nodes (38): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+30 more)

### Community 77 - "Community 77"
Cohesion: 0.15
Nodes (41): viewOf(), bankFromIfsc(), IFSC_BANKS, hasPermission(), active(), allProfileChanges(), BANK_KEYS, bankTogether() (+33 more)

### Community 78 - "Community 78"
Cohesion: 0.12
Nodes (42): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, box(), byDate() (+34 more)

### Community 79 - "Community 79"
Cohesion: 0.13
Nodes (39): n(), perfNews(), perfNewsCount(), plansToAcknowledge(), reviewsDue(), recommendationsWaiting(), active(), addToList() (+31 more)

### Community 80 - "Community 80"
Cohesion: 0.13
Nodes (38): Content(), ItDashboard(), itDeskNumbers(), latest(), RequestTable(), view(), Content(), ItRequest() (+30 more)

### Community 81 - "Community 81"
Cohesion: 0.13
Nodes (39): average(), OUTCOME_DOM, REC_DOM, Scale(), Scorecard(), byTime(), calendarInterviews(), cancelInterview() (+31 more)

### Community 82 - "Community 82"
Cohesion: 0.12
Nodes (39): asFields(), asForm(), dayList(), hrs(), MON_FIRST, packWords(), RATE_LABEL, allPacks() (+31 more)

### Community 83 - "Community 83"
Cohesion: 0.13
Nodes (37): actionWords(), Countdown(), NoticeCard(), NoticeCell(), NoticeKv(), NoticeLine(), reasonField, STATE_TONE (+29 more)

### Community 84 - "Community 84"
Cohesion: 0.13
Nodes (37): saveEvent(), box, DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, badText() (+29 more)

### Community 85 - "Community 85"
Cohesion: 0.13
Nodes (37): peopleMoves(), REQUEST_WORDS, peopleNow(), ox1Waiting(), planTaskItem(), assetsHeldBy(), activeUser(), changeTask() (+29 more)

### Community 86 - "Community 86"
Cohesion: 0.10
Nodes (34): Kv(), ACTION, askWhom(), ChangeForm(), Content(), day(), HomeCard(), KIND_HINT (+26 more)

### Community 87 - "Community 87"
Cohesion: 0.12
Nodes (33): BLANK, Content(), HelpdeskQueue(), ICON, opts(), Queue(), bytesOf(), Content() (+25 more)

### Community 88 - "Community 88"
Cohesion: 0.16
Nodes (35): AttendanceSources(), Content(), ImportDialog(), KIND_WORDS, plural(), SourceDialog(), active(), addSource() (+27 more)

### Community 89 - "Community 89"
Cohesion: 0.14
Nodes (30): ConnectedApp(), Content(), AREAS, ConnectedApps(), Content(), dayOf(), STATE_TONE, active() (+22 more)

### Community 90 - "Community 90"
Cohesion: 0.10
Nodes (30): ALSO_FOR_MANAGERS, ROUTES, getCurrentUser(), getCurrentUserLabel(), isSignedIn(), signIn(), signOut(), currentPagePath() (+22 more)

### Community 91 - "Community 91"
Cohesion: 0.09
Nodes (35): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+27 more)

### Community 92 - "Community 92"
Cohesion: 0.12
Nodes (35): advanceVoucher(), amountText(), CLAIM_LEDGERS, claimItem(), claimVouchers(), deductionItem(), EARNING, earningItem() (+27 more)

### Community 93 - "Community 93"
Cohesion: 0.14
Nodes (35): cancelsOf(), isBalanced(), ledgerRows(), reconcile(), stateOf(), compareVouchers(), allVouchers(), applyTallyMasters() (+27 more)

### Community 94 - "Community 94"
Cohesion: 0.15
Nodes (33): rangeFor(), Area(), AuditLog(), clock(), Content(), DOM, KindSelect(), LogCheck() (+25 more)

### Community 95 - "Community 95"
Cohesion: 0.12
Nodes (30): Content(), EXIT_TONE, Exits(), ICON, LIVE, planUrl(), VIEWS, Content() (+22 more)

### Community 96 - "Community 96"
Cohesion: 0.07
Nodes (29): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+21 more)

### Community 97 - "Community 97"
Cohesion: 0.15
Nodes (32): RecoveryCard(), active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow() (+24 more)

### Community 98 - "Community 98"
Cohesion: 0.12
Nodes (30): S, seedRecordPeople(), isMonth(), BOXES, peopleOf(), resetPayPayments(), approvedRun(), bankOf() (+22 more)

### Community 99 - "Community 99"
Cohesion: 0.20
Nodes (33): active(), addComment(), addNote(), agentOnly(), assignTicket(), block(), CANNED_MAX, change() (+25 more)

### Community 100 - "Community 100"
Cohesion: 0.07
Nodes (24): ReportList(), RT3_GROUPS, GROUP_DOM, BY_REPORT_GROUP, FIRST, GROUP_ORDER, groupDom(), groupOf() (+16 more)

### Community 101 - "Community 101"
Cohesion: 0.12
Nodes (31): ClaimExtras(), cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS (+23 more)

### Community 102 - "Community 102"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 103 - "Community 103"
Cohesion: 0.14
Nodes (30): ApplyLeave(), balanceOn(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), returnTo() (+22 more)

### Community 104 - "Community 104"
Cohesion: 0.14
Nodes (27): NAV, OTHER_PAGES, canOpenPage(), depthInPages(), resolvePageLink(), resolveRootLink(), rootPrefix(), buildOption() (+19 more)

### Community 105 - "Community 105"
Cohesion: 0.16
Nodes (29): colsKey(), drawnText(), isStatusCol(), slug(), useColumnChoice(), useTableFilters(), moneyValue(), activeCount() (+21 more)

### Community 106 - "Community 106"
Cohesion: 0.14
Nodes (29): arrivals(), AXIS, chips(), chipsOrGap(), clockOf(), DAY, expectedAt(), filterDays() (+21 more)

### Community 107 - "Community 107"
Cohesion: 0.14
Nodes (28): NovaMark(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage() (+20 more)

### Community 108 - "Community 108"
Cohesion: 0.18
Nodes (30): active(), card(), clip(), dateFrom(), DAYS, done(), firstName(), HR_CATEGORY (+22 more)

### Community 109 - "Community 109"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 110 - "Community 110"
Cohesion: 0.16
Nodes (29): AreaPlot, BarPlot, CHART_EMPTY, chartTable(), DonutList(), DonutListPlot, fillLegend(), FlowArea() (+21 more)

### Community 111 - "Community 111"
Cohesion: 0.11
Nodes (28): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), clean(), darkDevice(), DEFAULTS, DENSITIES (+20 more)

### Community 112 - "Community 112"
Cohesion: 0.21
Nodes (29): AdvancesTab(), active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords() (+21 more)

### Community 113 - "Community 113"
Cohesion: 0.13
Nodes (27): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+19 more)

### Community 114 - "Community 114"
Cohesion: 0.18
Nodes (29): employmentState(), isEmployedOn(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy() (+21 more)

### Community 115 - "Community 115"
Cohesion: 0.14
Nodes (27): Popover(), itItem(), shiftItem(), waitingFor(), AdminHome(), ALSO_TONE, ArrivalsChart(), CHART_KEY() (+19 more)

### Community 116 - "Community 116"
Cohesion: 0.12
Nodes (21): companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage(), RAW (+13 more)

### Community 117 - "Community 117"
Cohesion: 0.15
Nodes (25): dayWords(), FileField(), IMPORT_NOTE, ImportBlock(), LEDGER_COLUMNS, many(), MastersSheet(), ReconcileSheet() (+17 more)

### Community 118 - "Community 118"
Cohesion: 0.13
Nodes (27): getRequest(), bellItem(), buildCard(), buildPanel(), cardState(), CHAIN_STAGE, closeApprovalCard(), closeBellPanel() (+19 more)

### Community 119 - "Community 119"
Cohesion: 0.18
Nodes (26): motionOff(), niceScale(), colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, Swatch() (+18 more)

### Community 120 - "Community 120"
Cohesion: 0.20
Nodes (27): reviewCycle(), cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean() (+19 more)

### Community 121 - "Community 121"
Cohesion: 0.20
Nodes (27): Content(), getOffice(), answerOffer(), cancelOffer(), CTC_MAX, decideOffer(), deptName(), issueOffer() (+19 more)

### Community 122 - "Community 122"
Cohesion: 0.11
Nodes (26): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+18 more)

### Community 123 - "Community 123"
Cohesion: 0.22
Nodes (27): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+19 more)

### Community 124 - "Community 124"
Cohesion: 0.15
Nodes (27): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+19 more)

### Community 125 - "Community 125"
Cohesion: 0.22
Nodes (27): addRow(), candidateFor(), check(), checkPerson(), duplicatesOf(), ENDED, linkOpening(), LIVE_OFFER (+19 more)

### Community 126 - "Community 126"
Cohesion: 0.14
Nodes (26): application(), rawCandidate(), retentionOf(), view(), box(), markRecNoticeRead(), person(), recent() (+18 more)

### Community 127 - "Community 127"
Cohesion: 0.14
Nodes (27): cleanText(), apart(), cell(), COMPARE_STATE, compareRows(), count(), CSV_HEADINGS, decodeTally() (+19 more)

### Community 128 - "Community 128"
Cohesion: 0.17
Nodes (26): HR_KINDS, KIND_INFO, SLA_DEFAULTS, active(), copy(), currentRules(), defaultRules(), fail() (+18 more)

### Community 129 - "Community 129"
Cohesion: 0.19
Nodes (24): accentHexOf(), setAccent(), baseDark(), baseLight(), chartOrder(), contrast(), DARK, derive() (+16 more)

### Community 130 - "Community 130"
Cohesion: 0.12
Nodes (22): celebrationFields(), Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural() (+14 more)

### Community 131 - "Community 131"
Cohesion: 0.13
Nodes (24): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+16 more)

### Community 132 - "Community 132"
Cohesion: 0.16
Nodes (24): Suggestions(), HELPDESK_CATEGORIES, active(), allArticles(), BODY_MAX, box(), byTitle(), copy() (+16 more)

### Community 133 - "Community 133"
Cohesion: 0.16
Nodes (24): contentsText(), listWords(), active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES (+16 more)

### Community 134 - "Community 134"
Cohesion: 0.13
Nodes (23): box(), CHECKLIST_KINDS, checklistProblem(), clean(), copy(), DEFAULT_CHECKLISTS, defaults(), fail() (+15 more)

### Community 135 - "Community 135"
Cohesion: 0.17
Nodes (20): copyLine(), csvText(), dateValue(), dayText(), download(), exportTable(), INR(), MONTHS (+12 more)

### Community 137 - "Community 137"
Cohesion: 0.12
Nodes (16): departmentName(), byName(), MAX_LEVELS, orgChart(), orgLineOf(), orgPathTo(), getAllDepartments(), clearError() (+8 more)

### Community 138 - "Community 138"
Cohesion: 0.10
Nodes (20): localDay(), pad(), AREAS, stamp(), AUDIT_LABEL, BAND_LABEL, LEAVE_BANDS, POLICY_TYPES (+12 more)

### Community 139 - "Community 139"
Cohesion: 0.15
Nodes (22): asTextFormula(), CSV_LIMITS, decodeText(), RFC-4180, protectCell(), quote(), RISKY_START, toCsv() (+14 more)

### Community 140 - "Community 140"
Cohesion: 0.13
Nodes (22): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), TallySettings(), DepartmentsMatched(), checkLedgers() (+14 more)

### Community 141 - "Community 141"
Cohesion: 0.12
Nodes (19): MASTER_LIST_PAGES, listLabel(), maySeedPack(), bare(), buildSeedPack(), checkSeedPack(), countsOf(), DROP (+11 more)

### Community 142 - "Community 142"
Cohesion: 0.21
Nodes (21): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents() (+13 more)

### Community 143 - "Community 143"
Cohesion: 0.12
Nodes (22): balanceList, chainList, clearError(), currentDays(), durationSelect, FIELD, form, fromInput (+14 more)

### Community 144 - "Community 144"
Cohesion: 0.19
Nodes (19): IdleGuard(), getSession(), IDLE_DEFAULT, IDLE_MAX, IDLE_MIN, idleMinutes(), idleSignOut(), idleState() (+11 more)

### Community 145 - "Community 145"
Cohesion: 0.14
Nodes (19): choose(), hide(), keys(), show(), focusNext(), nativeOptions(), readOptions(), SEARCH_FROM (+11 more)

### Community 146 - "Community 146"
Cohesion: 0.15
Nodes (18): context(), peopleIndex(), readDays(), applyRow(), COLUMNS, context(), LEAVE_BALANCES_FORM, notes() (+10 more)

### Community 147 - "Community 147"
Cohesion: 0.23
Nodes (19): slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label(), MessageRow() (+11 more)

### Community 148 - "Community 148"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 149 - "Community 149"
Cohesion: 0.12
Nodes (18): box(), fail(), isApprover(), isLeap(), LAYER_ORDER, LAYER_WORDS, LAYERS, MAX_DAYS (+10 more)

### Community 150 - "Community 150"
Cohesion: 0.29
Nodes (17): candidatesFor(), mayRecordOutcome(), mayDecideOffer(), offersFor(), offersWaitingFor(), relation(), seesPay(), view() (+9 more)

### Community 151 - "Community 151"
Cohesion: 0.23
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 152 - "Community 152"
Cohesion: 0.21
Nodes (15): nextDate(), chipFor(), COMPANY_ROW, fail(), festivalDays(), festivalFor(), FESTIVALS, festivalThemes() (+7 more)

### Community 153 - "Community 153"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 154 - "Community 154"
Cohesion: 0.30
Nodes (16): active(), box, closePoll(), inPollAudience(), isOpenPoll(), mayClose(), MIN_VOTES, POLL_OPTIONS_MAX (+8 more)

### Community 155 - "Community 155"
Cohesion: 0.24
Nodes (15): Reason(), StatusPill(), ActionsCell(), B(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+7 more)

### Community 156 - "Community 156"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 157 - "Community 157"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 158 - "Community 158"
Cohesion: 0.25
Nodes (15): box(), copy(), dueDayFor(), getTicket(), helpdeskNoticesFor(), isAgent(), isOverdue(), maySee() (+7 more)

### Community 159 - "Community 159"
Cohesion: 0.23
Nodes (13): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+5 more)

### Community 160 - "Community 160"
Cohesion: 0.33
Nodes (14): applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope(), openPositions(), SENT (+6 more)

### Community 161 - "Community 161"
Cohesion: 0.26
Nodes (14): cellText(), COLUMNS, csvText(), downloadCsv(), exportStatsAsCsv(), exportTableAsCsv(), isDataColumn(), isHidden() (+6 more)

### Community 162 - "Community 162"
Cohesion: 0.25
Nodes (13): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, personKey(), read(), setWide() (+5 more)

### Community 163 - "Community 163"
Cohesion: 0.24
Nodes (10): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+2 more)

### Community 164 - "Community 164"
Cohesion: 0.16
Nodes (13): BONUS_MAX, CLOSED_LABELS, DEFAULT_CRITERIA, LEVELS, MAX_CRITERIA, number(), problem(), RETENTION (+5 more)

### Community 165 - "Community 165"
Cohesion: 0.17
Nodes (11): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED, ICON (+3 more)

### Community 166 - "Community 166"
Cohesion: 0.32
Nodes (12): NotInYet(), active(), empty(), lastNudgedAt(), markReminderRead(), mayNudge(), NUDGE_GAP_MIN, nudgeWait() (+4 more)

### Community 167 - "Community 167"
Cohesion: 0.35
Nodes (12): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+4 more)

### Community 168 - "Community 168"
Cohesion: 0.23
Nodes (11): ASK_VERB, HINGLISH, inLang(), PHRASES, RAISE_VERB, SAY, sentences(), U() (+3 more)

### Community 169 - "Community 169"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 170 - "Community 170"
Cohesion: 0.31
Nodes (10): ColumnsButton(), ExportMenu(), Field(), FilterChips(), FiltersButton(), FORMATS, Icon(), SortControl() (+2 more)

### Community 171 - "Community 171"
Cohesion: 0.27
Nodes (9): DEFAULT_ACCENT, ON_ACCENT_FALLBACK, drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS (+1 more)

### Community 172 - "Community 172"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 173 - "Community 173"
Cohesion: 0.33
Nodes (11): changesXml(), envelope(), fingerprint(), ledgersXml(), tag(), tagDate(), vouchersXml(), voucherXml() (+3 more)

### Community 174 - "Community 174"
Cohesion: 0.27
Nodes (9): detachedRows(), Row(), tdClass(), text(), cardColumns(), cellKinds(), labelTable(), MoreButton() (+1 more)

### Community 175 - "Community 175"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 176 - "Community 176"
Cohesion: 0.36
Nodes (8): axisFormat(), group, inr(), inrCompact(), one, sign(), upTo1, upTo2

### Community 177 - "Community 177"
Cohesion: 0.28
Nodes (3): CrashForTests(), ErrorBoundary, DEMO

### Community 178 - "Community 178"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 179 - "Community 179"
Cohesion: 0.57
Nodes (6): edges(), revealPicked(), scan(), startTabStrips(), wire(), wired

### Community 180 - "Community 180"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 181 - "Community 181"
Cohesion: 0.53
Nodes (5): allMail(), empty(), links, queueMail(), read()

### Community 182 - "Community 182"
Cohesion: 0.80
Nodes (4): shiftBarGeometry(), shiftLabel(), span(), toMin()

## Knowledge Gaps
- **3 isolated node(s):** `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1624 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 34` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 33`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 55`, `Community 57`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 93`, `Community 94`, `Community 95`, `Community 97`, `Community 98`, `Community 99`, `Community 100`, `Community 101`, `Community 103`, `Community 107`, `Community 108`, `Community 109`, `Community 112`, `Community 113`, `Community 114`, `Community 115`, `Community 120`, `Community 122`, `Community 123`, `Community 124`, `Community 126`, `Community 128`, `Community 130`, `Community 131`, `Community 132`, `Community 133`, `Community 134`, `Community 137`, `Community 139`, `Community 143`, `Community 147`, `Community 149`, `Community 150`, `Community 152`, `Community 153`, `Community 154`, `Community 155`, `Community 158`, `Community 159`, `Community 166`, `Community 172`?**
  _High betweenness centrality (0.129) - this node is a cross-community bridge._
- **What connects `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.019069767441860466 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 66` to `Community 2`, `Community 3`, `Community 12`, `Community 14`, `Community 15`, `Community 16`, `Community 21`, `Community 22`, `Community 23`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 34`, `Community 36`, `Community 39`, `Community 41`, `Community 42`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 50`, `Community 51`, `Community 54`, `Community 57`, `Community 59`, `Community 61`, `Community 62`, `Community 64`, `Community 65`, `Community 68`, `Community 69`, `Community 70`, `Community 73`, `Community 74`, `Community 75`, `Community 77`, `Community 78`, `Community 79`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 88`, `Community 89`, `Community 91`, `Community 93`, `Community 94`, `Community 97`, `Community 98`, `Community 99`, `Community 101`, `Community 103`, `Community 105`, `Community 108`, `Community 112`, `Community 113`, `Community 114`, `Community 120`, `Community 121`, `Community 122`, `Community 123`, `Community 124`, `Community 125`, `Community 126`, `Community 128`, `Community 132`, `Community 133`, `Community 134`, `Community 135`, `Community 140`, `Community 141`, `Community 142`, `Community 149`, `Community 152`, `Community 154`, `Community 163`, `Community 164`, `Community 166`, `Community 167`, `Community 173`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.04273045841378817 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 7` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 131`, `Community 5`, `Community 6`, `Community 4`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 13`, `Community 16`, `Community 17`, `Community 18`, `Community 147`, `Community 19`, `Community 20`, `Community 23`, `Community 152`, `Community 24`, `Community 25`, `Community 27`, `Community 155`, `Community 28`, `Community 29`, `Community 35`, `Community 37`, `Community 38`, `Community 40`, `Community 41`, `Community 44`, `Community 45`, `Community 46`, `Community 49`, `Community 50`, `Community 52`, `Community 53`, `Community 55`, `Community 61`, `Community 62`, `Community 63`, `Community 67`, `Community 69`, `Community 71`, `Community 74`, `Community 76`, `Community 80`, `Community 81`, `Community 83`, `Community 86`, `Community 87`, `Community 88`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 101`, `Community 107`, `Community 108`, `Community 110`, `Community 112`, `Community 115`, `Community 117`, `Community 118`, `Community 121`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.023858742463393628 - nodes in this community are weakly interconnected._