# Graph Report - officeos  (2026-12-30)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9436 nodes · 48013 edges · 175 communities (172 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 700 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 623 edges
2. `getUser()` - 610 edges
3. `useData()` - 493 edges
4. `logEvent()` - 403 edges
5. `formatDay()` - 389 edges
6. `useToast()` - 362 edges
7. `bump()` - 350 edges
8. `Card()` - 323 edges
9. `pageUrl()` - 313 edges
10. `save()` - 284 edges

## Surprising Connections (you probably didn't know these)
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `Guides()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `change()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/advance-recovery.js → app/src/shell/navFolds.js
- `recordRunRecoveries()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/advance-recovery.js → app/src/shell/navFolds.js
- `recoverySettings()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/advance-recovery.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/AdminHome.jsx`
- 2-file cycle: `app/src/ui/tally-import.jsx -> app/src/ui/tally.jsx -> app/src/ui/tally-import.jsx`
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (175 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (197): PAGE, NotPorted(), AttendanceRequests(), BulkAttendance(), AskNova(), Content(), FAQ, Guides() (+189 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (216): movementEvent(), applyPermissions(), allAssetRequests(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, CATEGORY_KEYS, changeFor() (+208 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (194): Badge(), DeltaChip(), Icon(), NotBuilt(), PersonCell(), Ring(), Spark(), StatCard() (+186 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (189): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+181 more)

### Community 4 - "Community 4"
Cohesion: 0.02
Nodes (187): ASSET_FLOW, decider(), EXPENSE_FLOW, IT_FLOW, LOCATION_FLOW, noteFree(), OVERTIME_FLOW, PROFILE_FLOW (+179 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (149): Person(), PersonSub(), ICON, Icon(), ARROW, KpiCard(), linePath(), PageHeader() (+141 more)

### Community 6 - "Community 6"
Cohesion: 0.05
Nodes (168): DOM, MyInterviews(), MyReferrals(), Referrals(), AnswerDialog(), Content(), FLOW, RecruitmentOffer() (+160 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (150): ChartCard(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, approvalItems(), emptyRow(), Icon() (+142 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (129): SALARY_FLOW, ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+121 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (128): statusPillEl(), statusRank(), IT_TAB, myRequestRows(), openMyRequests(), asOld(), assetApprovers(), assetName() (+120 more)

### Community 10 - "Community 10"
Cohesion: 0.06
Nodes (126): EligibleDialog(), FormDialog(), ICON, ITEM_DOM, ItemDialog(), MonthField(), months(), Past() (+118 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (125): recentRow(), weekCell(), weekPart(), otCell(), shiftBadge(), visitBadge(), date(), renderApprovals() (+117 more)

### Community 12 - "Community 12"
Cohesion: 0.04
Nodes (115): StatStrip(), monthSpan(), activityItems(), claimItems(), EVENT, FinanceDashboard(), ICONS, monthlyRuns() (+107 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (112): bytesOf(), SalaryLine(), Ticket(), Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults() (+104 more)

### Community 14 - "Community 14"
Cohesion: 0.05
Nodes (89): APP_ALSO, RequireRoute(), routeAccess(), router, mayOpenTeamVisits(), ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage() (+81 more)

### Community 15 - "Community 15"
Cohesion: 0.04
Nodes (104): Reason(), ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, Actions(), BADGE, claimsText() (+96 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (92): DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS, rangeFor() (+84 more)

### Community 17 - "Community 17"
Cohesion: 0.06
Nodes (102): APPEAL_TONE, AppealDialog(), AppealState(), Compare(), MyResults(), PastReviews(), PastRows(), RatingMark() (+94 more)

### Community 18 - "Community 18"
Cohesion: 0.06
Nodes (98): Content(), dates(), PlaceRequest(), Requests(), TEMP_WORDS, datesOf(), extraOfficesStart(), LIVE (+90 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (96): ADDABLE, cardHref(), CardLink(), Content(), EntryDialog(), GROUPS, ImportDialog(), lastText() (+88 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (87): EmptyState(), useConfirm(), Kv(), Card(), useData(), Engagement(), TABS, CompleteCard() (+79 more)

### Community 21 - "Community 21"
Cohesion: 0.05
Nodes (82): paymentUrl(), Application(), Candidate(), Content(), DONE, LIVE_OFFER, MyOpenings(), Openings() (+74 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (83): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+75 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (86): anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain, checkAgainstRecord() (+78 more)

### Community 24 - "Community 24"
Cohesion: 0.04
Nodes (77): NO_DATA, TableDetached, AWAY_DEFAULT_M, AWAY_LABEL, awayOf(), awayRadiusM(), awayText(), FLAG_EXPORT (+69 more)

### Community 25 - "Community 25"
Cohesion: 0.06
Nodes (79): kindHint(), CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration() (+71 more)

### Community 26 - "Community 26"
Cohesion: 0.06
Nodes (79): askWhom(), viewOf(), ageOn(), BANK_SET, bankSetProblem(), dobProblem(), FIELDS, isDay() (+71 more)

### Community 27 - "Community 27"
Cohesion: 0.05
Nodes (62): getVersion(), listeners, subscribe(), useVersion(), balanceOn(), ERROR_ID, FOCUS, ApprovalWorkflows() (+54 more)

### Community 28 - "Community 28"
Cohesion: 0.07
Nodes (83): load(), createdOnOf(), officeDayOf(), read(), recordCreated(), actorWith(), addDepartment(), addItDepartment() (+75 more)

### Community 29 - "Community 29"
Cohesion: 0.05
Nodes (81): mayAskCancel(), Calendar(), pad(), skippedEntry(), workingDaysAfter(), seedDays(), dates(), dayNumber() (+73 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (77): preview(), BAND_NAME, BandBadge(), bandChange(), days(), describePolicy(), Explain(), monthYear() (+69 more)

### Community 31 - "Community 31"
Cohesion: 0.10
Nodes (79): bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), HEALTH_DOM, measureText() (+71 more)

### Community 32 - "Community 32"
Cohesion: 0.06
Nodes (73): dayProblem(), checkOutRefusal(), MODES, allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime() (+65 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (75): recordsStart(), shiftOn(), approvedBy(), flag(), FLAG_LABELS, FLAG_TONES, overtimeFor(), overtimeForRange() (+67 more)

### Community 34 - "Community 34"
Cohesion: 0.07
Nodes (75): ADV_TONE, advanceItem(), advanceRows(), CLAIM_KINDS, ClaimExtras(), csv(), datesOf(), Flag() (+67 more)

### Community 35 - "Community 35"
Cohesion: 0.09
Nodes (78): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsHeldBy() (+70 more)

### Community 36 - "Community 36"
Cohesion: 0.07
Nodes (42): git(), audit_kinds(), check(), files(), probe(), read(), scan(), helper_keys() (+34 more)

### Community 37 - "Community 37"
Cohesion: 0.08
Nodes (66): CHIP_ARROW, NumberOpen(), RowsSheet(), Table(), useUrlFollow(), AA_TABS, aaUrl(), AssetAssignment() (+58 more)

### Community 38 - "Community 38"
Cohesion: 0.06
Nodes (72): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+64 more)

### Community 39 - "Community 39"
Cohesion: 0.06
Nodes (69): applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope(), openPositions(), SENT (+61 more)

### Community 40 - "Community 40"
Cohesion: 0.06
Nodes (61): HeroCard(), PRODUCT, tabTitle(), signOutNow(), clearNovaChat(), About(), AboutThisApp(), Content() (+53 more)

### Community 41 - "Community 41"
Cohesion: 0.06
Nodes (56): isStockOnlyCategory(), MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), ASSETS_FORM (+48 more)

### Community 42 - "Community 42"
Cohesion: 0.05
Nodes (61): readChosen(), active(), copy(), OPTIONS, optionWords(), SECTION_KEYS, SECTIONS, KEPT (+53 more)

### Community 43 - "Community 43"
Cohesion: 0.06
Nodes (62): EMPTY, Form(), permWords(), PERSONAL, TYPE_HELP, activePeople(), ALL_LOCATION_PERMISSIONS, LOCATION_PERMISSIONS (+54 more)

### Community 44 - "Community 44"
Cohesion: 0.06
Nodes (54): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), useScrollLock() (+46 more)

### Community 45 - "Community 45"
Cohesion: 0.06
Nodes (62): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+54 more)

### Community 46 - "Community 46"
Cohesion: 0.09
Nodes (65): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+57 more)

### Community 47 - "Community 47"
Cohesion: 0.09
Nodes (63): sentTo(), managerOf(), auditRequest(), STAGE, activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps() (+55 more)

### Community 48 - "Community 48"
Cohesion: 0.06
Nodes (61): assetWhat(), summaryOfDays(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), expenseSpendChart(), headcountChart() (+53 more)

### Community 49 - "Community 49"
Cohesion: 0.05
Nodes (48): badgeOf(), showEmployerBox(), departmentName(), initialsFrom(), Kv(), MyDevices(), onDay(), orDash() (+40 more)

### Community 50 - "Community 50"
Cohesion: 0.07
Nodes (56): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+48 more)

### Community 51 - "Community 51"
Cohesion: 0.12
Nodes (59): RKEY(), LAST, ResignationCard(), TONE, withdrawalOutcome(), save(), applyDueExits(), clean() (+51 more)

### Community 52 - "Community 52"
Cohesion: 0.08
Nodes (55): itItem(), ox1Waiting(), shiftItem(), waitingFor(), planTaskItem(), activeUser(), box(), changeTask() (+47 more)

### Community 53 - "Community 53"
Cohesion: 0.08
Nodes (57): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), DepartmentsMatched(), cancelsOf(), checkLedgers() (+49 more)

### Community 54 - "Community 54"
Cohesion: 0.15
Nodes (57): Content(), QuickAdd(), dueTasks(), WorkDetail(), active(), addWorkComment(), assignablePeople(), assigneeProblem() (+49 more)

### Community 55 - "Community 55"
Cohesion: 0.07
Nodes (56): cache, KEY(), listeners, memory, OPEN_KEY(), read(), rememberedOpen(), rememberOpen() (+48 more)

### Community 56 - "Community 56"
Cohesion: 0.09
Nodes (55): Bars(), blank(), CountTable(), DOM, Gauge(), measure(), Question(), Result() (+47 more)

### Community 57 - "Community 57"
Cohesion: 0.07
Nodes (46): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, refreshPrefs(), waitingCount(), FallbackBack() (+38 more)

### Community 58 - "Community 58"
Cohesion: 0.11
Nodes (55): blankCycle(), blank(), AckButton(), DOM, goalRow(), MyPlans(), PlanBody(), PlanDialog() (+47 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (55): BANNER, CelebrationBanner(), CelebrationPrefs(), CelebrationsCard(), clock(), Confetti(), Face(), first() (+47 more)

### Community 60 - "Community 60"
Cohesion: 0.12
Nodes (54): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+46 more)

### Community 61 - "Community 61"
Cohesion: 0.08
Nodes (43): COMPANY, companyInitial(), signInAs(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword() (+35 more)

### Community 62 - "Community 62"
Cohesion: 0.08
Nodes (45): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), withNewEngine(), minutesText(), monthKey() (+37 more)

### Community 63 - "Community 63"
Cohesion: 0.17
Nodes (53): dashCounts(), active(), addComment(), addRequest(), approveRequest(), assigneeOnly(), assignRequest(), audit() (+45 more)

### Community 64 - "Community 64"
Cohesion: 0.12
Nodes (52): recordSettlementRecoveries(), logEvent(), copy(), iso(), addAll(), markItemsPaid(), markPayNoticeRead(), markOvertimePaid() (+44 more)

### Community 65 - "Community 65"
Cohesion: 0.08
Nodes (43): Tabs(), Content(), EXIT_TONE, Exits(), ICON, LIVE, planUrl(), VIEWS (+35 more)

### Community 66 - "Community 66"
Cohesion: 0.12
Nodes (47): n(), perfNews(), Mine(), Admin360(), AS, asWords(), ListsToApprove(), My360() (+39 more)

### Community 67 - "Community 67"
Cohesion: 0.10
Nodes (49): CountDots(), CYCLE_TONE, Cycles(), MyGoals(), Performance(), PersonView(), SECTIONS, Team() (+41 more)

### Community 68 - "Community 68"
Cohesion: 0.14
Nodes (49): Content(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW, VOUCHER_FLOW (+41 more)

### Community 69 - "Community 69"
Cohesion: 0.10
Nodes (46): Detail(), on(), PolicyText(), ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState() (+38 more)

### Community 70 - "Community 70"
Cohesion: 0.12
Nodes (48): CADENCE_OPTIONS, NEXT_DAYS, OneOnOnes(), OneOnOneView(), TONE, active(), addAction(), addAgenda() (+40 more)

### Community 71 - "Community 71"
Cohesion: 0.10
Nodes (46): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+38 more)

### Community 72 - "Community 72"
Cohesion: 0.14
Nodes (46): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+38 more)

### Community 73 - "Community 73"
Cohesion: 0.07
Nodes (43): OVERRIDE_FLOW, SHIFT_FLOW, SHIFT_OVERRIDE_FLOW, SWAP_FLOW, Content(), newest(), oldest(), read() (+35 more)

### Community 74 - "Community 74"
Cohesion: 0.13
Nodes (42): StatusPill(), Content(), ICON, PayrollInputs(), piTab(), TABS, ArrearsCard(), ArrearsTab() (+34 more)

### Community 75 - "Community 75"
Cohesion: 0.08
Nodes (41): bankSet(), celebrationFields(), Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT (+33 more)

### Community 76 - "Community 76"
Cohesion: 0.11
Nodes (43): discardChanges(), discardHooks, isDirty(), listeners, subscribe(), useDirty(), cache, clearTabs() (+35 more)

### Community 77 - "Community 77"
Cohesion: 0.11
Nodes (44): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+36 more)

### Community 78 - "Community 78"
Cohesion: 0.11
Nodes (43): FilesCard(), ICON, more(), PayDialog(), PaymentTab(), STATE_DOM, isMonth(), isPayFinance() (+35 more)

### Community 79 - "Community 79"
Cohesion: 0.15
Nodes (44): dayText(), MON, MONTH, pad(), rangeText(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active() (+36 more)

### Community 80 - "Community 80"
Cohesion: 0.07
Nodes (43): balanceCard(), balanceGrid, BAR, fillYears(), holidayList, paginationEl, pendingCard, render() (+35 more)

### Community 81 - "Community 81"
Cohesion: 0.13
Nodes (42): Avatar(), AvatarStack(), Card(), Chip(), EmptyState(), Icon(), MaybeLink(), Popover() (+34 more)

### Community 82 - "Community 82"
Cohesion: 0.08
Nodes (40): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), cleanAuditFilters() (+32 more)

### Community 83 - "Community 83"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 84 - "Community 84"
Cohesion: 0.08
Nodes (41): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+33 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (41): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents() (+33 more)

### Community 86 - "Community 86"
Cohesion: 0.11
Nodes (43): advanceVoucher(), changesXml(), CLAIM_LEDGERS, claimItem(), claimVouchers(), deductionItem(), EARNING, earningItem() (+35 more)

### Community 87 - "Community 87"
Cohesion: 0.10
Nodes (42): active(), adminFor(), allDelegations(), cannotDecide(), clean(), copy(), covers(), delegateChoices() (+34 more)

### Community 88 - "Community 88"
Cohesion: 0.12
Nodes (42): companyName(), active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy() (+34 more)

### Community 89 - "Community 89"
Cohesion: 0.12
Nodes (42): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, box(), byDate() (+34 more)

### Community 90 - "Community 90"
Cohesion: 0.10
Nodes (37): dayWords(), FileField(), IMPORT_NOTE, ImportBlock(), LEDGER_COLUMNS, many(), MastersSheet(), ReconcileSheet() (+29 more)

### Community 91 - "Community 91"
Cohesion: 0.12
Nodes (39): actionWords(), Countdown(), NoticeCard(), NoticeCell(), NoticeKv(), NoticeLine(), NoticeNote(), reasonField (+31 more)

### Community 92 - "Community 92"
Cohesion: 0.12
Nodes (40): asFields(), asForm(), dayList(), hrs(), MON_FIRST, packWords(), RATE_LABEL, allPacks() (+32 more)

### Community 93 - "Community 93"
Cohesion: 0.12
Nodes (40): registerBox, sample(), SAMPLE_AT(), qtyHundredths(), stockApplyRow(), stockContext(), buildImport(), oldSource() (+32 more)

### Community 94 - "Community 94"
Cohesion: 0.15
Nodes (39): FeedbackSection(), GiveDialog(), KIND_DOM, Piece(), VIEWS, ABOUT_MAX, active(), askForFeedback() (+31 more)

### Community 95 - "Community 95"
Cohesion: 0.11
Nodes (32): PUBLIC_PAGES, bump(), may(), subs, useBack(), BACK_LINKS, backLinkFor(), pageOfPath() (+24 more)

### Community 96 - "Community 96"
Cohesion: 0.12
Nodes (36): AreaPlot, BarPlot, CHART_EMPTY, chartTable(), DonutList(), DonutListPlot, fillLegend(), FlowArea() (+28 more)

### Community 97 - "Community 97"
Cohesion: 0.13
Nodes (35): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+27 more)

### Community 98 - "Community 98"
Cohesion: 0.09
Nodes (35): DEFAULT_ACCENT, firstName(), Hero(), accentChosen(), bannerState(), BULBS, BURSTS, CLOUDS (+27 more)

### Community 99 - "Community 99"
Cohesion: 0.15
Nodes (33): People(), Appeals(), Board(), Calibration(), Distribution(), Reviewers(), SelfDoor(), Sheet() (+25 more)

### Community 100 - "Community 100"
Cohesion: 0.09
Nodes (37): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+29 more)

### Community 101 - "Community 101"
Cohesion: 0.15
Nodes (32): NO_DATA, VISIT_FLOW, VISIT_LOCATION_FLOW, Content(), MyVisits(), NONE, STATUS_OPTIONS, Content() (+24 more)

### Community 102 - "Community 102"
Cohesion: 0.12
Nodes (33): monthFor(), createdDay(), employmentPeriod(), employmentState(), isEmployedOn(), joinedOn(), joinsOn(), SEEDED (+25 more)

### Community 103 - "Community 103"
Cohesion: 0.11
Nodes (34): actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog(), deleteBtn, departmentName(), emptyCard() (+26 more)

### Community 104 - "Community 104"
Cohesion: 0.15
Nodes (33): AttendanceSources(), ImportDialog(), KIND_WORDS, plural(), active(), addSource(), applyImport(), box() (+25 more)

### Community 105 - "Community 105"
Cohesion: 0.17
Nodes (33): PersonReview(), REVIEW_TONE, SelfReview(), cycleFor(), phaseOn(), active(), answerReopen(), askReopen() (+25 more)

### Community 106 - "Community 106"
Cohesion: 0.16
Nodes (32): RecoveryCard(), active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow() (+24 more)

### Community 107 - "Community 107"
Cohesion: 0.15
Nodes (31): DOM, Item(), openFile(), sentWords(), TONE, saveEvent(), saveValues(), badText() (+23 more)

### Community 108 - "Community 108"
Cohesion: 0.09
Nodes (33): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+25 more)

### Community 109 - "Community 109"
Cohesion: 0.20
Nodes (31): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+23 more)

### Community 110 - "Community 110"
Cohesion: 0.15
Nodes (29): axisFormat(), niceScale(), HeatGrid(), levelOf(), cleanId(), colorVar(), dashFor(), MARKS (+21 more)

### Community 111 - "Community 111"
Cohesion: 0.12
Nodes (26): approvalChainFor(), buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 112 - "Community 112"
Cohesion: 0.13
Nodes (24): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+16 more)

### Community 113 - "Community 113"
Cohesion: 0.09
Nodes (30): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+22 more)

### Community 114 - "Community 114"
Cohesion: 0.15
Nodes (30): ACCURACY_LIMIT_M, active(), allLocationChanges(), answer(), applyChange(), blank(), cancelLocationChange(), changes (+22 more)

### Community 115 - "Community 115"
Cohesion: 0.18
Nodes (30): active(), card(), clip(), dateFrom(), DAYS, done(), firstName(), HR_CATEGORY (+22 more)

### Community 116 - "Community 116"
Cohesion: 0.15
Nodes (26): initialsOf(), addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel() (+18 more)

### Community 117 - "Community 117"
Cohesion: 0.15
Nodes (27): arrivals(), AXIS, chips(), chipsOrGap(), DAY, expectedAt(), filterDays(), inBy() (+19 more)

### Community 118 - "Community 118"
Cohesion: 0.09
Nodes (7): initScrollHints(), edges(), revealPicked(), scan(), startTabStrips(), wire(), wired

### Community 119 - "Community 119"
Cohesion: 0.21
Nodes (28): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), allAdvances() (+20 more)

### Community 120 - "Community 120"
Cohesion: 0.14
Nodes (28): APPROVAL_KINDS, FIXED_KINDS, HR_KINDS, KIND_INFO, KIND_WORDS, SLA_DEFAULTS, active(), copy() (+20 more)

### Community 121 - "Community 121"
Cohesion: 0.13
Nodes (28): amountText(), cleanText(), apart(), cell(), COMPARE_STATE, compareRows(), count(), CSV_HEADINGS (+20 more)

### Community 122 - "Community 122"
Cohesion: 0.16
Nodes (24): payNews(), perfNewsCount(), recNews(), wishNews(), SearchOpener(), SIGN_OUT_ICON, Bell(), Icon() (+16 more)

### Community 123 - "Community 123"
Cohesion: 0.16
Nodes (26): BalanceCard(), Balances(), BAR, HEADS, MyLeave(), PendingSteps(), daysText(), activeWith() (+18 more)

### Community 124 - "Community 124"
Cohesion: 0.14
Nodes (25): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+17 more)

### Community 125 - "Community 125"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 126 - "Community 126"
Cohesion: 0.22
Nodes (27): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+19 more)

### Community 127 - "Community 127"
Cohesion: 0.21
Nodes (26): active(), cancelDayFix(), copy(), dayFixesVisibleTo(), dayFixProblem(), dayFixRole(), dayProblem(), dayWords() (+18 more)

### Community 128 - "Community 128"
Cohesion: 0.17
Nodes (26): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), getShifts(), hours() (+18 more)

### Community 129 - "Community 129"
Cohesion: 0.19
Nodes (26): amount(), approved(), buildRow(), field(), financialYear(), joinedNote(), label(), messageRow() (+18 more)

### Community 130 - "Community 130"
Cohesion: 0.14
Nodes (23): CardOpen(), pathOf(), useCelebrationState(), TEAM_ATTENDANCE, TONE_DOM, Attention(), clock12(), DashFrame() (+15 more)

### Community 131 - "Community 131"
Cohesion: 0.18
Nodes (21): EVENTS, IdleGuard(), LOGIN, getSession(), IDLE_DEFAULT, IDLE_MAX, IDLE_MIN, idleMinutes() (+13 more)

### Community 132 - "Community 132"
Cohesion: 0.18
Nodes (24): BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField, PRIMARY (+16 more)

### Community 133 - "Community 133"
Cohesion: 0.17
Nodes (24): ATTENDANCE_RULES, approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel() (+16 more)

### Community 134 - "Community 134"
Cohesion: 0.17
Nodes (23): useTableFilters(), dateValue(), moneyValue(), numberValue(), typedTable(), typeOf(), valueFor(), activeCount() (+15 more)

### Community 135 - "Community 135"
Cohesion: 0.20
Nodes (21): Mine(), monthWords(), Praise(), Recognition(), Wall(), box, companyValues(), DEFAULT_VALUES (+13 more)

### Community 136 - "Community 136"
Cohesion: 0.17
Nodes (23): FIELD, active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns() (+15 more)

### Community 137 - "Community 137"
Cohesion: 0.19
Nodes (20): active(), appCounts(), appOf(), box(), checkSettings(), clean(), connectApp(), connectedApp() (+12 more)

### Community 138 - "Community 138"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 139 - "Community 139"
Cohesion: 0.15
Nodes (19): colsKey(), detachedRows(), drawnText(), isStatusCol(), Row(), slug(), tdClass(), text() (+11 more)

### Community 140 - "Community 140"
Cohesion: 0.23
Nodes (19): slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label(), MessageRow() (+11 more)

### Community 141 - "Community 141"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 142 - "Community 142"
Cohesion: 0.19
Nodes (19): active(), calendarItems(), calendarPeople(), calendarScopes(), fail(), isApprover(), isLeap(), LAYER_ORDER (+11 more)

### Community 143 - "Community 143"
Cohesion: 0.19
Nodes (16): BLANK, Content(), HelpdeskQueue(), ICON, opts(), Queue(), askedTicket(), capital() (+8 more)

### Community 144 - "Community 144"
Cohesion: 0.11
Nodes (15): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+7 more)

### Community 145 - "Community 145"
Cohesion: 0.23
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 146 - "Community 146"
Cohesion: 0.12
Nodes (9): EXIT_STATUS, dateFilters, daysBetween(), deptName(), FT1_DEFS, FT1_GROUPS, LIVE_EXIT, nameOf() (+1 more)

### Community 147 - "Community 147"
Cohesion: 0.20
Nodes (16): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+8 more)

### Community 148 - "Community 148"
Cohesion: 0.15
Nodes (16): addDays(), at(), CONDITIONS, copy(), dayOf(), DEFAULT_ASSETS, DEFAULT_ITEMS, DEFAULT_MOVEMENTS (+8 more)

### Community 149 - "Community 149"
Cohesion: 0.27
Nodes (16): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+8 more)

### Community 150 - "Community 150"
Cohesion: 0.29
Nodes (16): active(), BELL_MODES, bellMode(), companyOn(), eventOf(), eventsFor(), fail(), mayManageNotifications() (+8 more)

### Community 151 - "Community 151"
Cohesion: 0.21
Nodes (15): DECISION_CATS, decisionNotices(), fromHistory(), helpdeskNoticeSentence(), itNoticeSentence(), make(), nameOf(), norm() (+7 more)

### Community 152 - "Community 152"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 153 - "Community 153"
Cohesion: 0.27
Nodes (14): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+6 more)

### Community 154 - "Community 154"
Cohesion: 0.24
Nodes (15): allMileage(), box(), clean(), copy(), fail(), KM_MAX, LITRES_MAX, LIVE (+7 more)

### Community 155 - "Community 155"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 156 - "Community 156"
Cohesion: 0.20
Nodes (14): chipFor(), COMPANY_ROW, fail(), festivalDays(), festivalFor(), FESTIVALS, festivalThemes(), KNOWN (+6 more)

### Community 157 - "Community 157"
Cohesion: 0.30
Nodes (13): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+5 more)

### Community 158 - "Community 158"
Cohesion: 0.20
Nodes (13): ASK_VERB, HINGLISH, inLang(), PHRASES, RAISE_VERB, SAY, sentences(), toEnglish() (+5 more)

### Community 159 - "Community 159"
Cohesion: 0.32
Nodes (13): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+5 more)

### Community 160 - "Community 160"
Cohesion: 0.17
Nodes (11): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED, ICON (+3 more)

### Community 161 - "Community 161"
Cohesion: 0.29
Nodes (11): ColumnsButton(), ExportMenu(), Field(), FilterChips(), FiltersButton(), FORMATS, Icon(), SortControl() (+3 more)

### Community 162 - "Community 162"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 163 - "Community 163"
Cohesion: 0.36
Nodes (10): active(), empty(), lastNudgedAt(), markReminderRead(), mayNudge(), NUDGE_GAP_MIN, nudgeWait(), overdueNow() (+2 more)

### Community 164 - "Community 164"
Cohesion: 0.20
Nodes (9): RT3_GROUPS, GROUP_DOM, BY_REPORT_GROUP, FIRST, GROUP_ORDER, groupDom(), MODULE_GROUP, MODULE_WORDS (+1 more)

### Community 165 - "Community 165"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 166 - "Community 166"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 167 - "Community 167"
Cohesion: 0.36
Nodes (7): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS, N_PATH

### Community 168 - "Community 168"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 169 - "Community 169"
Cohesion: 0.52
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 170 - "Community 170"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 171 - "Community 171"
Cohesion: 0.70
Nodes (4): fail(), mayChangeNovaSettings(), novaVoiceEnabled(), setNovaVoice()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1606 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 102` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 37`, `Community 39`, `Community 40`, `Community 42`, `Community 43`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 82`, `Community 83`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 97`, `Community 99`, `Community 100`, `Community 101`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 109`, `Community 111`, `Community 114`, `Community 115`, `Community 119`, `Community 120`, `Community 122`, `Community 123`, `Community 124`, `Community 125`, `Community 126`, `Community 127`, `Community 128`, `Community 129`, `Community 130`, `Community 132`, `Community 133`, `Community 136`, `Community 137`, `Community 138`, `Community 140`, `Community 142`, `Community 146`, `Community 149`, `Community 150`, `Community 151`, `Community 153`, `Community 156`, `Community 157`, `Community 163`, `Community 166`, `Community 171`?**
  _High betweenness centrality (0.134) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.024581215885563713 - nodes in this community are weakly interconnected._
- **Why does `getAllUsers()` connect `Community 2` to `Community 1`, `Community 3`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 19`, `Community 20`, `Community 21`, `Community 23`, `Community 24`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 33`, `Community 37`, `Community 39`, `Community 40`, `Community 41`, `Community 43`, `Community 44`, `Community 46`, `Community 47`, `Community 48`, `Community 52`, `Community 53`, `Community 54`, `Community 56`, `Community 58`, `Community 60`, `Community 61`, `Community 63`, `Community 64`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 75`, `Community 78`, `Community 79`, `Community 81`, `Community 82`, `Community 83`, `Community 85`, `Community 87`, `Community 89`, `Community 94`, `Community 97`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 111`, `Community 113`, `Community 116`, `Community 117`, `Community 126`, `Community 136`, `Community 142`, `Community 146`, `Community 147`, `Community 149`, `Community 157`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.02112094395280236 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 64` to `Community 6`, `Community 10`, `Community 13`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 21`, `Community 26`, `Community 27`, `Community 29`, `Community 30`, `Community 31`, `Community 34`, `Community 35`, `Community 37`, `Community 39`, `Community 40`, `Community 42`, `Community 43`, `Community 46`, `Community 47`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 58`, `Community 59`, `Community 63`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 72`, `Community 77`, `Community 78`, `Community 79`, `Community 82`, `Community 83`, `Community 85`, `Community 87`, `Community 88`, `Community 89`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 99`, `Community 100`, `Community 104`, `Community 105`, `Community 106`, `Community 107`, `Community 109`, `Community 112`, `Community 114`, `Community 115`, `Community 119`, `Community 120`, `Community 123`, `Community 124`, `Community 125`, `Community 126`, `Community 127`, `Community 132`, `Community 135`, `Community 136`, `Community 137`, `Community 138`, `Community 139`, `Community 142`, `Community 149`, `Community 150`, `Community 154`, `Community 156`, `Community 159`, `Community 163`, `Community 171`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.02593686975282585 - nodes in this community are weakly interconnected._