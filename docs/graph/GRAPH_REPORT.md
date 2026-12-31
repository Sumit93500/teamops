# Graph Report - officeos  (2026-12-31)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9551 nodes · 48697 edges · 179 communities (176 shown, 3 thin omitted)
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
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `box()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/integrations.js → app/src/shell/navFolds.js
- `resetIntegrations()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/integrations.js → app/src/shell/navFolds.js
- `write()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/integrations.js → app/src/shell/navFolds.js
- `box()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/region-settings.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/AdminHome.jsx`
- 2-file cycle: `app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/DashFrame.jsx`
- 2-file cycle: `app/src/ui/tally-import.jsx -> app/src/ui/tally.jsx -> app/src/ui/tally-import.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 3-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/AdminHome.jsx`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (179 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (258): assetWhat(), movementEvent(), assetTitle(), requestWords(), CHAIN, decideAssetRequest(), fulfilAssetRequest(), holdersOf() (+250 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (229): DeltaChip(), Icon(), Ring(), Spark(), StatCard(), StatStrip(), ChartCard(), monthSpan() (+221 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (215): PersonCell(), statusRank(), leaveWhat(), ApplyLeave(), balanceOn(), balanceRows(), ERROR_ID, FOCUS (+207 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (182): CHIP_ARROW, EmptyState(), NO_DATA, Tabs(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch() (+174 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (200): activityItems(), claimText(), EVENT, FinanceDashboard(), ICONS, people(), ROW_STATUS, short() (+192 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (189): chainEvents(), decisionDate(), leaveTitle(), claimItems(), leaveRow(), on(), steps(), GROUPS (+181 more)

### Community 6 - "Community 6"
Cohesion: 0.05
Nodes (181): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+173 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (173): Content(), ICON, PayrollInputs(), piTab(), TABS, ArrearsCard(), ArrearsTab(), RecommendedBonuses() (+165 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (161): DECISION_CATS, decisionNotices(), fromHistory(), make(), norm(), NOTICES_FROM, REFUSED, rupees() (+153 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (144): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+136 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (129): sessionChoices(), skippedEntry(), active(), cancelDayFix(), copy(), DAY_FIX_KINDS, dayFixesVisibleTo(), dayFixProblem() (+121 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (117): Badge(), badgeOf(), NotBuilt(), Reason(), showEmployerBox(), slipsFor(), slipTotals(), ApprovalsInbox() (+109 more)

### Community 12 - "Community 12"
Cohesion: 0.03
Nodes (117): ASSET_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, noteFree(), OVERRIDE_FLOW (+109 more)

### Community 13 - "Community 13"
Cohesion: 0.06
Nodes (122): dueTasks(), celebrationsFor(), holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth() (+114 more)

### Community 14 - "Community 14"
Cohesion: 0.05
Nodes (111): ADV_TONE, advanceItem(), CLAIM_KINDS, ClaimExtras(), csv(), datesOf(), Flag(), STATE_TONE (+103 more)

### Community 15 - "Community 15"
Cohesion: 0.04
Nodes (95): COMPANY, PRODUCT, tabTitle(), signOutNow(), NotPorted(), About(), AboutThisApp(), Content() (+87 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (95): ATTENDANCE_SOURCES, CALENDAR, COMPLETE_DETAILS, ENGAGEMENT, IT_DASHBOARD, IT_LICENCES, IT_REVIEW, LETTERS (+87 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (102): AWAY_DEFAULT_M, awayOf(), awayRadiusM(), FLAG_EXPORT, FLAG_LABEL, metres(), PLACE_ICON, PLACE_LABEL (+94 more)

### Community 18 - "Community 18"
Cohesion: 0.04
Nodes (96): colsKey(), useColumnChoice(), KEY(), load(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk() (+88 more)

### Community 19 - "Community 19"
Cohesion: 0.07
Nodes (102): itItem(), ox1Waiting(), shiftItem(), RKEY(), save(), logEvent(), activeUser(), box() (+94 more)

### Community 20 - "Community 20"
Cohesion: 0.04
Nodes (99): Stepper(), ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, Actions(), BADGE, claimsText() (+91 more)

### Community 21 - "Community 21"
Cohesion: 0.09
Nodes (100): dashCounts(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf() (+92 more)

### Community 22 - "Community 22"
Cohesion: 0.09
Nodes (86): MyGoals(), bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), GoalRow() (+78 more)

### Community 23 - "Community 23"
Cohesion: 0.06
Nodes (83): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+75 more)

### Community 24 - "Community 24"
Cohesion: 0.04
Nodes (83): calendarCard, cellLook(), clearErrors(), field(), FIELDS, fillMonths(), form, isOffOrEmpty() (+75 more)

### Community 25 - "Community 25"
Cohesion: 0.05
Nodes (76): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+68 more)

### Community 26 - "Community 26"
Cohesion: 0.06
Nodes (76): Content(), itDeskNumbers(), latest(), RequestTable(), view(), EMPTY, Form(), permWords() (+68 more)

### Community 27 - "Community 27"
Cohesion: 0.06
Nodes (67): ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES, getCurrentUser(), getCurrentUserLabel(), isSignedIn() (+59 more)

### Community 28 - "Community 28"
Cohesion: 0.05
Nodes (74): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), dayProblem() (+66 more)

### Community 29 - "Community 29"
Cohesion: 0.06
Nodes (46): git(), escaped(), first_failure(), main(), summary(), audit_kinds(), check(), files() (+38 more)

### Community 30 - "Community 30"
Cohesion: 0.08
Nodes (63): initialsOf(), Kv(), paymentUrl(), Application(), Candidate(), Content(), DONE, LIVE_OFFER (+55 more)

### Community 31 - "Community 31"
Cohesion: 0.09
Nodes (78): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsHeldBy() (+70 more)

### Community 32 - "Community 32"
Cohesion: 0.07
Nodes (78): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+70 more)

### Community 33 - "Community 33"
Cohesion: 0.06
Nodes (66): Card(), getVersion(), listeners, useVersion(), DemoTools(), RESET_WORD, FestivalSettings(), nextDate() (+58 more)

### Community 34 - "Community 34"
Cohesion: 0.05
Nodes (71): preview(), bandChange(), bandText(), active(), actorName(), areaOf(), AREAS, auditCsv() (+63 more)

### Community 35 - "Community 35"
Cohesion: 0.04
Nodes (71): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX (+63 more)

### Community 36 - "Community 36"
Cohesion: 0.05
Nodes (70): decider(), approve(), submit(), itLookup(), itRows(), getCurrentUserId(), applyPermissions(), clearError() (+62 more)

### Community 37 - "Community 37"
Cohesion: 0.08
Nodes (70): Content(), issuedOn(), IssueForm(), Letters(), VoidForm(), BellReminders(), Icon(), ICONS (+62 more)

### Community 38 - "Community 38"
Cohesion: 0.07
Nodes (61): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), CompleteCard(), Content(), ExitPlan(), Content() (+53 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (65): NoticeNote(), DOM, EncashCard(), GratuityYearsCard(), netWords(), PlanSettlement(), recordSettlementRecoveries(), hrRoute() (+57 more)

### Community 40 - "Community 40"
Cohesion: 0.07
Nodes (62): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED, ICON (+54 more)

### Community 41 - "Community 41"
Cohesion: 0.06
Nodes (61): celebrationFields(), Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural() (+53 more)

### Community 42 - "Community 42"
Cohesion: 0.08
Nodes (64): checkInRefusal(), checkOutRefusal(), punchStatus(), resetCompanyProfile(), copy(), deviceLabel(), devicesFor(), deviceToken() (+56 more)

### Community 43 - "Community 43"
Cohesion: 0.06
Nodes (57): StatusPill(), AttendanceRequests(), Content(), BulkAttendance(), Content(), IDS, MARK_WORDS, OUTCOME (+49 more)

### Community 44 - "Community 44"
Cohesion: 0.10
Nodes (60): CountDots(), TeamsBelow(), Adjust(), Appeals(), Board(), Calibration(), Distribution(), Reviewers() (+52 more)

### Community 45 - "Community 45"
Cohesion: 0.09
Nodes (62): EntryDialog(), parseCsv(), ABOUT, active(), addEntry(), applyImport(), audit(), BAND_MAX (+54 more)

### Community 46 - "Community 46"
Cohesion: 0.10
Nodes (61): managerOf(), auditRequest(), activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor() (+53 more)

### Community 47 - "Community 47"
Cohesion: 0.07
Nodes (53): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, waitingCount(), masterListOf(), APP_NAV (+45 more)

### Community 48 - "Community 48"
Cohesion: 0.08
Nodes (50): Segmented(), useData(), ApprovalWorkflows(), changeWords(), Content(), days(), value(), Engagement() (+42 more)

### Community 49 - "Community 49"
Cohesion: 0.11
Nodes (57): BLANK_COURSE, CAT_DOM, Catalogue(), Content(), Learning(), Manage(), meta(), Team() (+49 more)

### Community 50 - "Community 50"
Cohesion: 0.08
Nodes (50): isStockOnlyCategory(), MAX_QTY, qtyHundredths(), anyDate(), ASSET_COLUMNS, assetContext(), byName(), categoryOf() (+42 more)

### Community 51 - "Community 51"
Cohesion: 0.06
Nodes (53): Person(), PersonSub(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), useScrollLock(), NumberOpen() (+45 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (57): monthlyRuns(), byName(), salaryRows(), absencesIn(), actorWith(), approveProblem(), approversFor(), approveRun() (+49 more)

### Community 53 - "Community 53"
Cohesion: 0.10
Nodes (52): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+44 more)

### Community 54 - "Community 54"
Cohesion: 0.07
Nodes (48): PAGE, BUDGETS, CANDIDATE, CONNECTED_APP, CONNECTED_APPS, DOCUMENTS, EXIT_PLAN, EXITS (+40 more)

### Community 55 - "Community 55"
Cohesion: 0.10
Nodes (53): APPEAL_TONE, AppealState(), Compare(), MyResults(), PastReviews(), PastRows(), RatingMark(), ResultBody() (+45 more)

### Community 56 - "Community 56"
Cohesion: 0.07
Nodes (50): CardOpen(), pathOf(), AnnouncementsCard(), Attention(), clock12(), DashFrame(), firstName(), greetingFor() (+42 more)

### Community 57 - "Community 57"
Cohesion: 0.12
Nodes (53): hasPermission(), dayText(), rangeText(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit() (+45 more)

### Community 58 - "Community 58"
Cohesion: 0.11
Nodes (51): saveEvent(), DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, active(), badText() (+43 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (49): figuresOf(), lopOf(), parts(), runRows(), withNewEngine(), alertText(), approverNames(), B() (+41 more)

### Community 60 - "Community 60"
Cohesion: 0.12
Nodes (51): AckButton(), DOM, goalRow(), MyPlans(), PlanBody(), PlanDialog(), PlanRows(), stateWords() (+43 more)

### Community 61 - "Community 61"
Cohesion: 0.11
Nodes (52): blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount(), createAccountForRequest(), disableForRequest() (+44 more)

### Community 62 - "Community 62"
Cohesion: 0.10
Nodes (47): day(), Detail(), PolicyText(), versionLine(), ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks (+39 more)

### Community 63 - "Community 63"
Cohesion: 0.13
Nodes (51): Controls(), active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block() (+43 more)

### Community 64 - "Community 64"
Cohesion: 0.10
Nodes (47): discardChanges(), discardHooks, isDirty(), listeners, subscribe(), useDirty(), cache, clearTabs() (+39 more)

### Community 65 - "Community 65"
Cohesion: 0.09
Nodes (47): corrRoute(), expRoute(), handedOnFor(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem(), sentDay() (+39 more)

### Community 66 - "Community 66"
Cohesion: 0.15
Nodes (47): Content(), CountForm(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW (+39 more)

### Community 67 - "Community 67"
Cohesion: 0.07
Nodes (41): refreshPrefs(), LEAVE_POLICY_PAGE, RATES_RULES, BackLink(), bump(), FallbackBack(), may(), subs (+33 more)

### Community 68 - "Community 68"
Cohesion: 0.09
Nodes (45): ACTION_MARK, EMOJI, emojiFor(), hinted(), hintKey(), Icon(), markHinted(), Message() (+37 more)

### Community 69 - "Community 69"
Cohesion: 0.14
Nodes (46): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+38 more)

### Community 70 - "Community 70"
Cohesion: 0.10
Nodes (47): advanceVoucher(), amountText(), changesXml(), CLAIM_LEDGERS, claimItem(), claimVouchers(), deductionItem(), EARNING (+39 more)

### Community 71 - "Community 71"
Cohesion: 0.07
Nodes (38): rangeFor(), Area(), AuditLog(), clock(), Content(), DOM, KindSelect(), LogCheck() (+30 more)

### Community 72 - "Community 72"
Cohesion: 0.10
Nodes (44): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+36 more)

### Community 73 - "Community 73"
Cohesion: 0.11
Nodes (44): audiencePeople(), boxOf(), weekOf(), allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey() (+36 more)

### Community 74 - "Community 74"
Cohesion: 0.11
Nodes (43): Openings(), Content(), route(), ageDom(), countsOf(), OpeningDialog(), OpeningRow(), StageBar() (+35 more)

### Community 75 - "Community 75"
Cohesion: 0.11
Nodes (43): CYCLE_TONE, Cycles(), People(), Performance(), SECTIONS, PersonPlans(), PlansTab(), REVIEW_TONE (+35 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (43): box, companyValues(), ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest() (+35 more)

### Community 77 - "Community 77"
Cohesion: 0.07
Nodes (36): contextFor(), AskNova(), Content(), FAQ, guideAnswers(), Guides(), Help(), Helped() (+28 more)

### Community 78 - "Community 78"
Cohesion: 0.09
Nodes (39): dayWords(), FileField(), IMPORT_NOTE, ImportBlock(), LEDGER_COLUMNS, many(), MastersSheet(), ReconcileSheet() (+31 more)

### Community 79 - "Community 79"
Cohesion: 0.13
Nodes (41): viewOf(), bankFromIfsc(), IFSC_BANKS, active(), allProfileChanges(), BANK_KEYS, bankTogether(), canReveal() (+33 more)

### Community 80 - "Community 80"
Cohesion: 0.12
Nodes (43): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays(), box() (+35 more)

### Community 81 - "Community 81"
Cohesion: 0.10
Nodes (40): PayDialog(), isMonth(), BOXES, coveredBy(), peopleOf(), resetPayPayments(), approvedRun(), bankOf() (+32 more)

### Community 82 - "Community 82"
Cohesion: 0.17
Nodes (42): addRow(), candidateFor(), check(), checkPerson(), duplicatesOf(), ENDED, linkOpening(), LIVE_OFFER (+34 more)

### Community 83 - "Community 83"
Cohesion: 0.10
Nodes (39): ADDABLE, cardHref(), CardLink(), Content(), FULL_PAGES, GROUPS, ImportDialog(), lastText() (+31 more)

### Community 84 - "Community 84"
Cohesion: 0.09
Nodes (39): BONUS_DOM, ICON, REF_DOM, TABS, application(), rawCandidate(), resumeFor(), retentionOf() (+31 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (41): active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS, cadenceOf() (+33 more)

### Community 86 - "Community 86"
Cohesion: 0.10
Nodes (37): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+29 more)

### Community 87 - "Community 87"
Cohesion: 0.12
Nodes (37): BLANK, Content(), HelpdeskQueue(), ICON, opts(), Queue(), bytesOf(), Content() (+29 more)

### Community 88 - "Community 88"
Cohesion: 0.12
Nodes (37): AreaPlot, BarPlot, CHART_EMPTY, chartTable(), DonutList(), DonutListPlot, fillLegend(), FlowArea() (+29 more)

### Community 89 - "Community 89"
Cohesion: 0.15
Nodes (38): AdvancesTab(), payBackWords(), heldFor(), instalmentFor(), nextDue(), recoveryView(), viewOf(), active() (+30 more)

### Community 90 - "Community 90"
Cohesion: 0.16
Nodes (36): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), policyLossOfPay(), policyLossOfPayFrom(), taxedOf() (+28 more)

### Community 91 - "Community 91"
Cohesion: 0.16
Nodes (36): Admin360(), active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box() (+28 more)

### Community 92 - "Community 92"
Cohesion: 0.07
Nodes (36): attentionCount, attentionList, attentionNote(), dateInput, deptBars, deptDate, deptSelect, emptyRow() (+28 more)

### Community 93 - "Community 93"
Cohesion: 0.16
Nodes (35): Card(), EmptyState(), MaybeLink(), ProgressBar(), StatTile(), Steps(), pageOf(), tileTarget() (+27 more)

### Community 94 - "Community 94"
Cohesion: 0.09
Nodes (36): FIELD, active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy() (+28 more)

### Community 95 - "Community 95"
Cohesion: 0.14
Nodes (36): cancelsOf(), cleanName(), fingerprint(), isBalanced(), isObj(), readConfig(), reconcile(), stateOf() (+28 more)

### Community 96 - "Community 96"
Cohesion: 0.12
Nodes (33): Avatar(), AvatarStack(), Chip(), Icon(), Popover(), Sparkline(), TileLink(), clockOf() (+25 more)

### Community 97 - "Community 97"
Cohesion: 0.12
Nodes (32): n(), perfNews(), perfNewsCount(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box() (+24 more)

### Community 98 - "Community 98"
Cohesion: 0.07
Nodes (29): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+21 more)

### Community 99 - "Community 99"
Cohesion: 0.17
Nodes (33): PersonView(), Team(), TeamFeedback(), CycleLine(), PersonReview(), cycleFor(), phaseOn(), active() (+25 more)

### Community 100 - "Community 100"
Cohesion: 0.15
Nodes (32): average(), OUTCOME_DOM, REC_DOM, Scale(), Scorecard(), Scorecards(), cancelInterview(), cardOf() (+24 more)

### Community 101 - "Community 101"
Cohesion: 0.09
Nodes (33): ATTENDANCE_RULES, clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs (+25 more)

### Community 102 - "Community 102"
Cohesion: 0.15
Nodes (33): candidatesFor(), byTime(), calendarInterviews(), interviewsFor(), interviewsOf(), mayRecordOutcome(), maySeeInterview(), myInterviews() (+25 more)

### Community 103 - "Community 103"
Cohesion: 0.13
Nodes (29): AREAS, ConnectedApps(), Content(), dayOf(), STATE_TONE, active(), APP_STATE, appCounts() (+21 more)

### Community 104 - "Community 104"
Cohesion: 0.12
Nodes (26): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+18 more)

### Community 105 - "Community 105"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 106 - "Community 106"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 107 - "Community 107"
Cohesion: 0.18
Nodes (31): checkInChoices(), active(), card(), clip(), dateFrom(), DAYS, done(), firstName() (+23 more)

### Community 108 - "Community 108"
Cohesion: 0.17
Nodes (30): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+22 more)

### Community 109 - "Community 109"
Cohesion: 0.11
Nodes (29): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+21 more)

### Community 110 - "Community 110"
Cohesion: 0.14
Nodes (29): wishNews(), active(), celebrationProfile(), checkNote(), clean(), COMING_DAYS, deleteWish(), editWish() (+21 more)

### Community 111 - "Community 111"
Cohesion: 0.08
Nodes (7): initScrollHints(), edges(), revealPicked(), scan(), startTabStrips(), wire(), wired

### Community 112 - "Community 112"
Cohesion: 0.08
Nodes (20): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, ROLE_KEYS, ROLES (+12 more)

### Community 113 - "Community 113"
Cohesion: 0.14
Nodes (30): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+22 more)

### Community 114 - "Community 114"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 115 - "Community 115"
Cohesion: 0.10
Nodes (26): bankSet(), ageOn(), BANK_SET, bankSetProblem(), dobProblem(), FIELDS, isDay(), JOINING_EARLIEST (+18 more)

### Community 116 - "Community 116"
Cohesion: 0.17
Nodes (28): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), confirmOnce(), fail() (+20 more)

### Community 117 - "Community 117"
Cohesion: 0.16
Nodes (27): arrivals(), AXIS, chips(), chipsOrGap(), DAY, expectedAt(), filterDays(), inBy() (+19 more)

### Community 118 - "Community 118"
Cohesion: 0.12
Nodes (25): byDue(), Content(), dueWords(), MyTodo(), Row(), sectionOf(), SECTIONS, Sections() (+17 more)

### Community 119 - "Community 119"
Cohesion: 0.24
Nodes (28): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+20 more)

### Community 120 - "Community 120"
Cohesion: 0.18
Nodes (26): axisFormat(), niceScale(), colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, Swatch() (+18 more)

### Community 121 - "Community 121"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 122 - "Community 122"
Cohesion: 0.12
Nodes (26): fundScopeWords(), getDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl (+18 more)

### Community 123 - "Community 123"
Cohesion: 0.15
Nodes (26): isDisabled(), active(), cleanFilters(), clearSavedFilters(), dateFilters, DEFS, deptFilter(), deptName() (+18 more)

### Community 124 - "Community 124"
Cohesion: 0.16
Nodes (22): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), Avatar(), initialsOf() (+14 more)

### Community 125 - "Community 125"
Cohesion: 0.13
Nodes (24): iconOfPlace(), placeLabel(), ACTION_WORDS, Content(), inWords(), PunchRow(), VisitDetail(), DAY (+16 more)

### Community 126 - "Community 126"
Cohesion: 0.17
Nodes (25): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+17 more)

### Community 127 - "Community 127"
Cohesion: 0.20
Nodes (24): Content(), GroupNames(), ReportCatalog(), whoWords(), active(), CATALOG_KINDS, catalogFor(), catalogGroups() (+16 more)

### Community 128 - "Community 128"
Cohesion: 0.17
Nodes (24): active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy(), fail(), fileInfo() (+16 more)

### Community 129 - "Community 129"
Cohesion: 0.16
Nodes (26): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+18 more)

### Community 130 - "Community 130"
Cohesion: 0.17
Nodes (22): subscribe(), EVENTS, IdleGuard(), LOGIN, getSession(), IDLE_DEFAULT, IDLE_MAX, IDLE_MIN (+14 more)

### Community 131 - "Community 131"
Cohesion: 0.15
Nodes (25): cleanText(), apart(), cell(), compareRows(), count(), decodeTally(), ENTRIES, FILE_MAX (+17 more)

### Community 132 - "Community 132"
Cohesion: 0.20
Nodes (23): accentHexOf(), setAccent(), baseDark(), baseLight(), chartOrder(), contrast(), DARK, derive() (+15 more)

### Community 133 - "Community 133"
Cohesion: 0.22
Nodes (24): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+16 more)

### Community 134 - "Community 134"
Cohesion: 0.20
Nodes (21): box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS, applications(), base() (+13 more)

### Community 135 - "Community 135"
Cohesion: 0.10
Nodes (14): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, clearError(), departmentName(), form (+6 more)

### Community 136 - "Community 136"
Cohesion: 0.21
Nodes (21): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents() (+13 more)

### Community 137 - "Community 137"
Cohesion: 0.18
Nodes (22): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportContents() (+14 more)

### Community 138 - "Community 138"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 139 - "Community 139"
Cohesion: 0.15
Nodes (21): readChosen(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent() (+13 more)

### Community 140 - "Community 140"
Cohesion: 0.19
Nodes (21): active(), box(), calendarItems(), calendarPeople(), calendarScopes(), calendarSettings(), dates(), fail() (+13 more)

### Community 141 - "Community 141"
Cohesion: 0.23
Nodes (19): payNews(), settlementUrl(), active(), BELL_MODES, bellMode(), bellOn(), companyOn(), eventOf() (+11 more)

### Community 142 - "Community 142"
Cohesion: 0.14
Nodes (19): choose(), hide(), keys(), show(), focusNext(), nativeOptions(), readOptions(), SEARCH_FROM (+11 more)

### Community 143 - "Community 143"
Cohesion: 0.13
Nodes (18): ABOUT, POLICIES, RT3_GROUPS, find(), GROUP_DOM, INFO, PL1_NAV, POLICY_ICON (+10 more)

### Community 144 - "Community 144"
Cohesion: 0.21
Nodes (19): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+11 more)

### Community 145 - "Community 145"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 146 - "Community 146"
Cohesion: 0.14
Nodes (19): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), TallySettings(), DepartmentsMatched(), checkLedgers() (+11 more)

### Community 147 - "Community 147"
Cohesion: 0.23
Nodes (18): SelectField(), addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel() (+10 more)

### Community 148 - "Community 148"
Cohesion: 0.19
Nodes (14): companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage(), RAW (+6 more)

### Community 149 - "Community 149"
Cohesion: 0.23
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 150 - "Community 150"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 151 - "Community 151"
Cohesion: 0.24
Nodes (16): daysText(), activeWith(), allShortLeaves(), cancelShortLeave(), copy(), fail(), intIn(), LEAVE_RULE_DEFAULTS (+8 more)

### Community 152 - "Community 152"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 153 - "Community 153"
Cohesion: 0.17
Nodes (11): active(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection(), SECTION_KEYS (+3 more)

### Community 154 - "Community 154"
Cohesion: 0.21
Nodes (14): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+6 more)

### Community 155 - "Community 155"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 156 - "Community 156"
Cohesion: 0.27
Nodes (14): setPref(), usePrefs(), recNews(), SearchOpener(), SIGN_OUT_ICON, applyTheme(), Bell(), Icon() (+6 more)

### Community 157 - "Community 157"
Cohesion: 0.24
Nodes (14): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+6 more)

### Community 158 - "Community 158"
Cohesion: 0.20
Nodes (14): chipFor(), COMPANY_ROW, fail(), festivalDays(), festivalFor(), FESTIVALS, festivalThemes(), KNOWN (+6 more)

### Community 159 - "Community 159"
Cohesion: 0.25
Nodes (13): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, personKey(), read(), setWide() (+5 more)

### Community 160 - "Community 160"
Cohesion: 0.21
Nodes (6): CrashForTests(), ErrorBoundary, DEMO, DEMO_IT_PERSON, demoItPerson(), ensureDemoItPerson()

### Community 161 - "Community 161"
Cohesion: 0.32
Nodes (12): NotInYet(), active(), empty(), lastNudgedAt(), markReminderRead(), mayNudge(), NUDGE_GAP_MIN, nudgeWait() (+4 more)

### Community 162 - "Community 162"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 163 - "Community 163"
Cohesion: 0.27
Nodes (9): DEFAULT_ACCENT, ON_ACCENT_FALLBACK, drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS (+1 more)

### Community 164 - "Community 164"
Cohesion: 0.25
Nodes (10): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+2 more)

### Community 165 - "Community 165"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 166 - "Community 166"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 167 - "Community 167"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 168 - "Community 168"
Cohesion: 0.33
Nodes (9): checkTable(), clean(), colLetter(), columnsFor(), headers(), isTemplateRow(), n(), norm() (+1 more)

### Community 169 - "Community 169"
Cohesion: 0.42
Nodes (8): addHistory(), copy(), empty(), ERRORS_KEPT, historyFor(), importedWithToken(), read(), resetImportHistory()

### Community 170 - "Community 170"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 171 - "Community 171"
Cohesion: 0.47
Nodes (6): b64(), b64url(), makeToken(), passwordFields(), pbkdf2(), random()

### Community 172 - "Community 172"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 173 - "Community 173"
Cohesion: 0.60
Nodes (5): byName(), MAX_LEVELS, orgChart(), orgLineOf(), orgPathTo()

### Community 174 - "Community 174"
Cohesion: 0.50
Nodes (5): clock12(), YourDay(), markNeeded(), todayWords(), useToday()

### Community 175 - "Community 175"
Cohesion: 0.80
Nodes (4): shiftBarGeometry(), shiftLabel(), span(), toMin()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1624 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 41` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 48`, `Community 49`, `Community 50`, `Community 52`, `Community 53`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 65`, `Community 66`, `Community 69`, `Community 70`, `Community 72`, `Community 75`, `Community 76`, `Community 79`, `Community 80`, `Community 81`, `Community 84`, `Community 85`, `Community 89`, `Community 91`, `Community 92`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 106`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 112`, `Community 113`, `Community 114`, `Community 115`, `Community 116`, `Community 119`, `Community 121`, `Community 123`, `Community 125`, `Community 126`, `Community 127`, `Community 128`, `Community 129`, `Community 133`, `Community 134`, `Community 135`, `Community 137`, `Community 138`, `Community 140`, `Community 141`, `Community 144`, `Community 150`, `Community 151`, `Community 153`, `Community 154`, `Community 158`, `Community 161`, `Community 165`, `Community 169`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.01741914477968309 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 6` to `Community 1`, `Community 130`, `Community 3`, `Community 2`, `Community 5`, `Community 4`, `Community 7`, `Community 8`, `Community 9`, `Community 11`, `Community 12`, `Community 14`, `Community 15`, `Community 17`, `Community 146`, `Community 147`, `Community 20`, `Community 148`, `Community 22`, `Community 23`, `Community 21`, `Community 26`, `Community 27`, `Community 156`, `Community 30`, `Community 33`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 43`, `Community 44`, `Community 47`, `Community 48`, `Community 49`, `Community 51`, `Community 53`, `Community 55`, `Community 56`, `Community 60`, `Community 62`, `Community 63`, `Community 64`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 71`, `Community 72`, `Community 74`, `Community 75`, `Community 77`, `Community 78`, `Community 81`, `Community 83`, `Community 84`, `Community 86`, `Community 87`, `Community 89`, `Community 91`, `Community 93`, `Community 96`, `Community 99`, `Community 100`, `Community 103`, `Community 118`, `Community 124`, `Community 125`, `Community 126`, `Community 127`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.021661323955058976 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 8` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 9`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 17`, `Community 147`, `Community 20`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 30`, `Community 160`, `Community 33`, `Community 34`, `Community 36`, `Community 38`, `Community 39`, `Community 43`, `Community 44`, `Community 48`, `Community 49`, `Community 51`, `Community 53`, `Community 56`, `Community 59`, `Community 62`, `Community 65`, `Community 66`, `Community 69`, `Community 71`, `Community 72`, `Community 74`, `Community 77`, `Community 78`, `Community 84`, `Community 87`, `Community 88`, `Community 89`, `Community 92`, `Community 93`, `Community 96`, `Community 98`, `Community 99`, `Community 100`, `Community 107`, `Community 118`, `Community 125`, `Community 127`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.02286830613652034 - nodes in this community are weakly interconnected._