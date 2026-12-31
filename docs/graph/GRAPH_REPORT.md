# Graph Report - officeos  (2026-12-31)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9497 nodes · 48471 edges · 180 communities (177 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 702 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 626 edges
2. `getUser()` - 610 edges
3. `useData()` - 503 edges
4. `logEvent()` - 403 edges
5. `formatDay()` - 397 edges
6. `useToast()` - 362 edges
7. `bump()` - 350 edges
8. `pageUrl()` - 328 edges
9. `Card()` - 323 edges
10. `save()` - 284 edges

## Surprising Connections (you probably didn't know these)
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `assetWhat()` --calls--> `assetTypeLabel()`  [EXTRACTED]
  app/src/pages/AdminDashboard.jsx → assets/js/ui/inventory-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js
- `range()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/ui/approvals.jsx → assets/js/ui/leave-view.js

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

## Communities (180 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (241): NO_DATA, DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS (+233 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (254): movementEvent(), applyPermissions(), allAssetRequests(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, ASSET_TYPES, CATEGORY_KEYS (+246 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (205): ApplyLeave(), balanceOn(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), preview() (+197 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (193): activityItems(), claimText(), EVENT, FinanceDashboard(), ICONS, monthlyRuns(), people(), ROW_STATUS (+185 more)

### Community 4 - "Community 4"
Cohesion: 0.05
Nodes (171): described(), Field(), Input(), Select(), TextArea(), Modal(), bump(), useAction() (+163 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (162): NO_DATA, AWAY_DEFAULT_M, AWAY_LABEL, awayOf(), awayRadiusM(), awayText(), FLAG_EXPORT, FLAG_LABEL (+154 more)

### Community 6 - "Community 6"
Cohesion: 0.06
Nodes (129): EmptyState(), ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), Person(), Card(), Pill() (+121 more)

### Community 7 - "Community 7"
Cohesion: 0.04
Nodes (138): skippedEntry(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), cancelRegularization() (+130 more)

### Community 8 - "Community 8"
Cohesion: 0.04
Nodes (135): datesOf(), extraOfficesStart(), LIVE, localDay(), MyPlacesCard(), PLACE_FLOW, placeDetails(), placeRows() (+127 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (129): PersonCell(), monthSpan(), DecisionButtons(), LEAVE_FLOW, statusPillEl(), statusRank(), leaveWhat(), requestName() (+121 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (118): CHIP_ARROW, DeltaChip(), Icon(), Ring(), Spark(), StatCard(), StatStrip(), Stepper() (+110 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (96): PersonSub(), Switch(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), useScrollLock(), getVersion() (+88 more)

### Community 12 - "Community 12"
Cohesion: 0.03
Nodes (124): DECISION_CATS, decisionNotices(), fromHistory(), make(), norm(), NOTICES_FROM, REFUSED, rupees() (+116 more)

### Community 13 - "Community 13"
Cohesion: 0.04
Nodes (126): shiftWords(), assetTitle(), correctionTitle(), decisionDate(), expenseTitle(), leaveTitle(), locationTitle(), readInbox() (+118 more)

### Community 14 - "Community 14"
Cohesion: 0.04
Nodes (120): Settings(), ISSUES, recordsStart(), inWindow(), offDay(), outWindowRefusal(), resetCompOff(), applyRow() (+112 more)

### Community 15 - "Community 15"
Cohesion: 0.04
Nodes (120): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+112 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (107): PAGE, AUTH_PAGES, PORTED, ALL_PAGES, ATT_REQUESTS, ATTENDANCE_SOURCES, BUDGETS, BULK_ATTENDANCE (+99 more)

### Community 17 - "Community 17"
Cohesion: 0.06
Nodes (120): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+112 more)

### Community 18 - "Community 18"
Cohesion: 0.04
Nodes (103): signedIn(), signedIn(), signedIn(), signedIn(), ok, NAV, OTHER_PAGES, getCurrentRole() (+95 more)

### Community 19 - "Community 19"
Cohesion: 0.05
Nodes (101): Badge(), NotBuilt(), AA_TABS, aaUrl(), AssetAssignment(), ITEMS, tagLink(), WARRANTY_DAYS (+93 more)

### Community 20 - "Community 20"
Cohesion: 0.05
Nodes (111): Avatar(), AvatarStack(), Card(), Chip(), EmptyState(), Icon(), MaybeLink(), Popover() (+103 more)

### Community 21 - "Community 21"
Cohesion: 0.05
Nodes (108): askWhom(), asFields(), asForm(), BLANK, DepartmentDefaults(), MON_FIRST, NUM, ShiftForm() (+100 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (97): Segmented(), Application(), Candidate(), Content(), DONE, LIVE_OFFER, DOM, Interviews() (+89 more)

### Community 23 - "Community 23"
Cohesion: 0.05
Nodes (104): ADV_TONE, ADVANCE_FLOW, advanceDetails(), advanceItem(), advanceRows(), CLAIM_KINDS, csv(), datesOf() (+96 more)

### Community 24 - "Community 24"
Cohesion: 0.05
Nodes (102): PayDialog(), hrRoute(), S, seedRecordPeople(), addRecommendedBonus(), bonusesFor(), bonusRange(), grossNow() (+94 more)

### Community 25 - "Community 25"
Cohesion: 0.09
Nodes (103): itDeskNumbers(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf() (+95 more)

### Community 26 - "Community 26"
Cohesion: 0.04
Nodes (94): EXPENSE_FLOW, Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS (+86 more)

### Community 27 - "Community 27"
Cohesion: 0.08
Nodes (92): MyGoals(), bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), GoalRow() (+84 more)

### Community 28 - "Community 28"
Cohesion: 0.04
Nodes (86): assetsFor(), clearError(), form, showError(), clearError(), form, showError(), allRows (+78 more)

### Community 29 - "Community 29"
Cohesion: 0.05
Nodes (76): isStockOnlyCategory(), MAX_QTY, qtyHundredths(), employmentState(), anyDate(), ASSET_COLUMNS, assetApplyRow(), ASSETS_FORM (+68 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (78): Content(), newest(), oldest(), read(), when(), asDayFix(), cellLook(), DomCell() (+70 more)

### Community 31 - "Community 31"
Cohesion: 0.05
Nodes (70): badgeOf(), initialsOf(), Kv(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls() (+62 more)

### Community 32 - "Community 32"
Cohesion: 0.07
Nodes (79): ALSO_FOR_MANAGERS, ROUTES, actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering() (+71 more)

### Community 33 - "Community 33"
Cohesion: 0.09
Nodes (80): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsHeldBy() (+72 more)

### Community 34 - "Community 34"
Cohesion: 0.05
Nodes (67): Exits(), AskNova(), Content(), FAQ, Guides(), Help(), Helped(), HelpdeskQueue() (+59 more)

### Community 35 - "Community 35"
Cohesion: 0.08
Nodes (72): Content(), ICON, PayrollInputs(), piTab(), TABS, RecommendedBonuses(), advancePast(), AdvancesPayTab() (+64 more)

### Community 36 - "Community 36"
Cohesion: 0.07
Nodes (42): git(), audit_kinds(), check(), files(), probe(), read(), scan(), helper_keys() (+34 more)

### Community 37 - "Community 37"
Cohesion: 0.06
Nodes (66): load(), empty(), eventsFor(), read(), box(), createdOnOf(), officeDayOf(), read() (+58 more)

### Community 38 - "Community 38"
Cohesion: 0.08
Nodes (63): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+55 more)

### Community 39 - "Community 39"
Cohesion: 0.09
Nodes (67): active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor(), can(), confirmAnnouncement(), copy() (+59 more)

### Community 40 - "Community 40"
Cohesion: 0.06
Nodes (64): cancelAssetRequest(), CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage(), isActive() (+56 more)

### Community 41 - "Community 41"
Cohesion: 0.08
Nodes (66): IMPORTANCE, seedDesignationGrades(), seedGrades(), ABOUT, active(), addEntry(), applyImport(), audit() (+58 more)

### Community 42 - "Community 42"
Cohesion: 0.06
Nodes (62): helpdeskNoticeSentence(), itNoticeSentence(), nameOf(), settlementNoticeSentence(), recNews(), wishNews(), SearchOpener(), Bell() (+54 more)

### Community 43 - "Community 43"
Cohesion: 0.08
Nodes (63): alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel(), Months() (+55 more)

### Community 44 - "Community 44"
Cohesion: 0.10
Nodes (64): settlementUrl(), NoticeNote(), DOM, EncashCard(), GratuityYearsCard(), PlanSettlement(), SettlementsTab(), noticeActions() (+56 more)

### Community 45 - "Community 45"
Cohesion: 0.10
Nodes (60): BudgetGrid(), Budgets(), KIND, monthWords(), FundCard(), custodian(), box(), BUDGET_CATEGORIES (+52 more)

### Community 46 - "Community 46"
Cohesion: 0.08
Nodes (55): refreshPrefs(), isTopLevel(), discardChanges(), discardHooks, isDirty(), listeners, onDiscard(), setDirty() (+47 more)

### Community 47 - "Community 47"
Cohesion: 0.09
Nodes (59): Content(), issuedOn(), IssueForm(), Letters(), VoidForm(), LetterPaper(), usePrintLetter(), companyName() (+51 more)

### Community 48 - "Community 48"
Cohesion: 0.09
Nodes (56): ACK_VIEWS, AREA_DOM, Content(), day(), Detail(), FormModal(), inView(), LIST (+48 more)

### Community 49 - "Community 49"
Cohesion: 0.08
Nodes (56): asTextFormula(), CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), RISKY_START (+48 more)

### Community 50 - "Community 50"
Cohesion: 0.09
Nodes (56): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+48 more)

### Community 51 - "Community 51"
Cohesion: 0.09
Nodes (57): BANNER, CelebrationBanner(), CelebrationsCard(), clock(), Confetti(), Face(), first(), hiddenKey() (+49 more)

### Community 52 - "Community 52"
Cohesion: 0.06
Nodes (48): ASSET_FLOW, CORRECTION_FLOW, decider(), IT_FLOW, LOCATION_FLOW, noteFree(), OVERRIDE_FLOW, OVERTIME_FLOW (+40 more)

### Community 53 - "Community 53"
Cohesion: 0.06
Nodes (48): waitingCount(), BottomBar(), Icon(), PHONE, SHORT, attentionItems(), dashCounts(), dashPlan() (+40 more)

### Community 54 - "Community 54"
Cohesion: 0.10
Nodes (53): personName(), dayProblem(), checkInRefusal(), checkOutRefusal(), MODES, copy(), deviceLabel(), devicesFor() (+45 more)

### Community 55 - "Community 55"
Cohesion: 0.08
Nodes (49): ACTION_MARK, contextFor(), EMOJI, emojiFor(), hinted(), hintKey(), Icon(), markHinted() (+41 more)

### Community 56 - "Community 56"
Cohesion: 0.06
Nodes (47): bankSet(), celebrationFields(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural() (+39 more)

### Community 57 - "Community 57"
Cohesion: 0.09
Nodes (52): blank(), CountTable(), DOM, Gauge(), measure(), Question(), Result(), scale() (+44 more)

### Community 58 - "Community 58"
Cohesion: 0.12
Nodes (52): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+44 more)

### Community 59 - "Community 59"
Cohesion: 0.11
Nodes (53): b64(), b64url(), blank(), changeOwnPassword(), COMMON_PASSWORDS, countFailure(), createAccount(), createAccountForRequest() (+45 more)

### Community 60 - "Community 60"
Cohesion: 0.12
Nodes (53): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+45 more)

### Community 61 - "Community 61"
Cohesion: 0.09
Nodes (50): ox1Waiting(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy() (+42 more)

### Community 62 - "Community 62"
Cohesion: 0.08
Nodes (43): APP_ALSO, routeAccess(), APPEARANCE, MY_NOTIFICATIONS, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage() (+35 more)

### Community 63 - "Community 63"
Cohesion: 0.09
Nodes (50): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+42 more)

### Community 64 - "Community 64"
Cohesion: 0.11
Nodes (50): APPEAL_TONE, AppealState(), MyResults(), PastRows(), RatingMark(), ResultBody(), ResultDialog(), ReviewsGiven() (+42 more)

### Community 65 - "Community 65"
Cohesion: 0.12
Nodes (50): inAudience(), allEvents(), answersFor(), box, calendarEvents(), cancelEvent(), deleteEvent(), EVENT_STATUS (+42 more)

### Community 66 - "Community 66"
Cohesion: 0.09
Nodes (49): allEvents(), PAY_STATE, active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check() (+41 more)

### Community 67 - "Community 67"
Cohesion: 0.08
Nodes (49): showEmployerBox(), departmentName(), initialsFrom(), orDash(), profileOf(), approved(), listed(), missingMonthText() (+41 more)

### Community 68 - "Community 68"
Cohesion: 0.13
Nodes (51): RKEY(), dayText(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem(), copy() (+43 more)

### Community 69 - "Community 69"
Cohesion: 0.08
Nodes (47): summarize(), summaryOfDays(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), expenseSpendChart(), headcountChart() (+39 more)

### Community 70 - "Community 70"
Cohesion: 0.14
Nodes (50): addRow(), check(), checkPerson(), linkOpening(), log(), moveStage(), newApplication(), openingProblem() (+42 more)

### Community 71 - "Community 71"
Cohesion: 0.11
Nodes (48): JobHistoryCard(), RecordChangeDialog(), active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, backDays() (+40 more)

### Community 72 - "Community 72"
Cohesion: 0.12
Nodes (47): audienceProblem(), audienceWords(), officeId(), aBox, active(), addMonths(), assignCourse(), assignmentRows() (+39 more)

### Community 73 - "Community 73"
Cohesion: 0.09
Nodes (37): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+29 more)

### Community 74 - "Community 74"
Cohesion: 0.08
Nodes (45): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), fail(), setShowBirthdays() (+37 more)

### Community 75 - "Community 75"
Cohesion: 0.09
Nodes (39): rangeFor(), Area(), AuditLog(), clock(), Content(), DOM, KindSelect(), LogCheck() (+31 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (42): save(), active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS (+34 more)

### Community 77 - "Community 77"
Cohesion: 0.12
Nodes (40): advanceSource(), change(), heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue(), PLAN_MONTHS_DEFAULT (+32 more)

### Community 78 - "Community 78"
Cohesion: 0.09
Nodes (40): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX, DATE_MIN, EMAIL, GSTIN, percent() (+32 more)

### Community 79 - "Community 79"
Cohesion: 0.15
Nodes (39): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+31 more)

### Community 80 - "Community 80"
Cohesion: 0.14
Nodes (41): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+33 more)

### Community 81 - "Community 81"
Cohesion: 0.09
Nodes (34): APP_NAV, masterItem(), recentPages(), initialsFrom(), RAIL, cache, listeners, memory (+26 more)

### Community 82 - "Community 82"
Cohesion: 0.11
Nodes (35): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), withNewEngine(), paidOnOf(), approveRunWithSnapshot() (+27 more)

### Community 83 - "Community 83"
Cohesion: 0.11
Nodes (39): advanceVoucher(), amountText(), CLAIM_LEDGERS, claimItem(), claimVouchers(), deductionItem(), EARNING, earningItem() (+31 more)

### Community 84 - "Community 84"
Cohesion: 0.07
Nodes (28): choicesFor(), LIST_KEYS, listLabel(), maySeedPack(), bare(), buildSeedPack(), checkSeedPack(), countsOf() (+20 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (35): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+27 more)

### Community 86 - "Community 86"
Cohesion: 0.13
Nodes (38): cancelsOf(), fingerprint(), isBalanced(), ledgerRows(), reconcile(), stateOf(), compareVouchers(), allVouchers() (+30 more)

### Community 87 - "Community 87"
Cohesion: 0.12
Nodes (36): AreaPlot, BarPlot, CHART_EMPTY, chartTable(), DonutList(), DonutListPlot, fillLegend(), FlowArea() (+28 more)

### Community 88 - "Community 88"
Cohesion: 0.16
Nodes (37): viewOf(), active(), allProfileChanges(), BANK_KEYS, bankTogether(), canReveal(), canSee(), changeFromText() (+29 more)

### Community 89 - "Community 89"
Cohesion: 0.16
Nodes (36): Compare(), active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box() (+28 more)

### Community 90 - "Community 90"
Cohesion: 0.14
Nodes (31): ConnectedApp(), Content(), Settings(), AREAS, ConnectedApps(), Content(), dayOf(), STATE_TONE (+23 more)

### Community 91 - "Community 91"
Cohesion: 0.13
Nodes (34): colsKey(), detachedRows(), drawnText(), isStatusCol(), Row(), slug(), TableDetached, tdClass() (+26 more)

### Community 92 - "Community 92"
Cohesion: 0.09
Nodes (32): firstName(), Hero(), accentChosen(), bannerState(), BULBS, BURSTS, CLOUDS, dayField() (+24 more)

### Community 93 - "Community 93"
Cohesion: 0.12
Nodes (32): n(), perfNews(), perfNewsCount(), plansToAcknowledge(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements() (+24 more)

### Community 94 - "Community 94"
Cohesion: 0.13
Nodes (31): Attachment(), getExpense(), readBytes(), sha256Hex(), active(), allFileMeta(), audit(), BANK_OR_TAX (+23 more)

### Community 95 - "Community 95"
Cohesion: 0.16
Nodes (33): ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest(), fail(), FEEDBACK_KINDS (+25 more)

### Community 96 - "Community 96"
Cohesion: 0.11
Nodes (33): oneOnOnesDue(), active(), copy(), dateOf(), dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+25 more)

### Community 97 - "Community 97"
Cohesion: 0.09
Nodes (33): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+25 more)

### Community 98 - "Community 98"
Cohesion: 0.13
Nodes (27): byDue(), Content(), dueWords(), MyTodo(), Row(), sectionOf(), SECTIONS, Sections() (+19 more)

### Community 99 - "Community 99"
Cohesion: 0.11
Nodes (30): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+22 more)

### Community 100 - "Community 100"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 101 - "Community 101"
Cohesion: 0.12
Nodes (28): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, NovaMark(), AuthLayout(), BrandPanel() (+20 more)

### Community 102 - "Community 102"
Cohesion: 0.11
Nodes (26): OVERRIDABLE, buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 103 - "Community 103"
Cohesion: 0.10
Nodes (31): resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow(), departmentName() (+23 more)

### Community 104 - "Community 104"
Cohesion: 0.14
Nodes (31): getOffice(), BUDGET_MAX, check(), closeRequisition(), decidedBy(), decidedRequisitions(), decideRequisition(), deptName() (+23 more)

### Community 105 - "Community 105"
Cohesion: 0.14
Nodes (30): application(), candidateFor(), candidatesFor(), duplicatesOf(), ENDED, LIVE_OFFER, moveProblem(), offersOf() (+22 more)

### Community 106 - "Community 106"
Cohesion: 0.08
Nodes (8): initScrollHints(), edges(), revealPicked(), scan(), startTabStrips(), wire(), wired, ToastProvider()

### Community 107 - "Community 107"
Cohesion: 0.12
Nodes (29): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), endTime(), hasBegun(), interviewsOf() (+21 more)

### Community 108 - "Community 108"
Cohesion: 0.13
Nodes (28): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DOMAIN_HUES (+20 more)

### Community 109 - "Community 109"
Cohesion: 0.16
Nodes (29): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+21 more)

### Community 110 - "Community 110"
Cohesion: 0.11
Nodes (25): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, SELF_SERVICE, active(), calendarItems() (+17 more)

### Community 111 - "Community 111"
Cohesion: 0.14
Nodes (28): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+20 more)

### Community 112 - "Community 112"
Cohesion: 0.24
Nodes (28): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+20 more)

### Community 113 - "Community 113"
Cohesion: 0.18
Nodes (28): context(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals() (+20 more)

### Community 114 - "Community 114"
Cohesion: 0.19
Nodes (28): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+20 more)

### Community 115 - "Community 115"
Cohesion: 0.18
Nodes (26): axisFormat(), niceScale(), colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, Swatch() (+18 more)

### Community 116 - "Community 116"
Cohesion: 0.08
Nodes (24): sentDay(), ROLE_KEYS, ROLES, localDay(), pad(), AREAS, stamp(), AUDIT_LABEL (+16 more)

### Community 117 - "Community 117"
Cohesion: 0.16
Nodes (26): FIXED_KINDS, HR_KINDS, KIND_INFO, SLA_DEFAULTS, active(), copy(), currentRules(), defaultRules() (+18 more)

### Community 118 - "Community 118"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 119 - "Community 119"
Cohesion: 0.16
Nodes (24): Reason(), ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+16 more)

### Community 120 - "Community 120"
Cohesion: 0.18
Nodes (21): subscribe(), EVENTS, IdleGuard(), LOGIN, getSession(), IDLE_DEFAULT, IDLE_MAX, IDLE_MIN (+13 more)

### Community 121 - "Community 121"
Cohesion: 0.14
Nodes (24): active(), clash(), clashWords(), cleanCompetencies(), COMPETENCY_MAX, copy(), CYCLE_STATUS, cycleProblem() (+16 more)

### Community 122 - "Community 122"
Cohesion: 0.16
Nodes (24): cleanText(), apart(), cell(), compareRows(), count(), decodeTally(), ENTRIES, fromCsv() (+16 more)

### Community 123 - "Community 123"
Cohesion: 0.12
Nodes (22): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), TallySettings(), DepartmentsMatched(), checkLedgers() (+14 more)

### Community 124 - "Community 124"
Cohesion: 0.20
Nodes (21): Mine(), monthWords(), Praise(), Recognition(), Wall(), box, companyValues(), DEFAULT_VALUES (+13 more)

### Community 125 - "Community 125"
Cohesion: 0.21
Nodes (23): active(), actorName(), areaOf(), auditCsv(), auditRows(), byName(), cleanAuditFilters(), CSV_COLS (+15 more)

### Community 126 - "Community 126"
Cohesion: 0.17
Nodes (23): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportContents() (+15 more)

### Community 127 - "Community 127"
Cohesion: 0.13
Nodes (20): ReportList(), ABOUT, POLICIES, RT3_GROUPS, find(), GROUP_DOM, INFO, PL1_NAV (+12 more)

### Community 128 - "Community 128"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 129 - "Community 129"
Cohesion: 0.23
Nodes (21): interviewsFor(), mayRecordOutcome(), maySeeInterview(), deptName(), mayDecideOffer(), offersFor(), offersWaitingFor(), relation() (+13 more)

### Community 130 - "Community 130"
Cohesion: 0.23
Nodes (19): paymentUrl(), payNews(), active(), BELL_MODES, bellMode(), bellOn(), companyOn(), eventOf() (+11 more)

### Community 131 - "Community 131"
Cohesion: 0.17
Nodes (19): accentHexOf(), DEFAULTS, DENSITIES, MOTIONS, setAccent(), SIDEBAR_DEFAULTS, TEXT_SIZES, usePrefs() (+11 more)

### Community 132 - "Community 132"
Cohesion: 0.14
Nodes (19): choose(), hide(), keys(), show(), focusNext(), nativeOptions(), readOptions(), SEARCH_FROM (+11 more)

### Community 133 - "Community 133"
Cohesion: 0.10
Nodes (17): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+9 more)

### Community 134 - "Community 134"
Cohesion: 0.21
Nodes (19): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+11 more)

### Community 135 - "Community 135"
Cohesion: 0.18
Nodes (15): COMPANY, companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+7 more)

### Community 136 - "Community 136"
Cohesion: 0.23
Nodes (19): slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label(), MessageRow() (+11 more)

### Community 137 - "Community 137"
Cohesion: 0.21
Nodes (17): ArrearsCard(), ArrearsTab(), SKIPPED, addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf() (+9 more)

### Community 138 - "Community 138"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 139 - "Community 139"
Cohesion: 0.20
Nodes (17): csvText(), dateValue(), dayText(), download(), exportTable(), INR(), moneyValue(), MONTHS (+9 more)

### Community 140 - "Community 140"
Cohesion: 0.11
Nodes (19): text(), ALWAYS_SENSITIVE, BREAK_GLASS_MIN, CHECKLIST, CHECKLIST_KEYS, DETAILS_MAX, detailsCheck(), NOTE_MAX (+11 more)

### Community 141 - "Community 141"
Cohesion: 0.19
Nodes (18): base64(), FULL, toStored(), allSuggestions(), box, CATEGORIES, hashOf(), myCodes() (+10 more)

### Community 142 - "Community 142"
Cohesion: 0.21
Nodes (18): monthText(), allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX (+10 more)

### Community 143 - "Community 143"
Cohesion: 0.25
Nodes (17): baseDark(), baseLight(), chartOrder(), contrast(), DARK, derive(), hexToHsl(), hueOf() (+9 more)

### Community 144 - "Community 144"
Cohesion: 0.16
Nodes (17): taskPage(), EXIT_FLOW, exitDetails(), exitItem(), exitRows(), lastDay(), PENDING, planTaskItem() (+9 more)

### Community 145 - "Community 145"
Cohesion: 0.15
Nodes (13): idleMinutes(), active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords() (+5 more)

### Community 146 - "Community 146"
Cohesion: 0.18
Nodes (17): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+9 more)

### Community 147 - "Community 147"
Cohesion: 0.23
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 148 - "Community 148"
Cohesion: 0.21
Nodes (13): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+5 more)

### Community 149 - "Community 149"
Cohesion: 0.27
Nodes (16): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+8 more)

### Community 150 - "Community 150"
Cohesion: 0.41
Nodes (16): ruleOn(), esiFor(), GRATUITY_YEARS, gratuityAccrualFor(), gratuityPayoutFor(), isIntern(), labourWelfareFor(), money() (+8 more)

### Community 151 - "Community 151"
Cohesion: 0.21
Nodes (14): FileField(), IMPORT_NOTE, ImportBlock(), LEDGER_COLUMNS, many(), MastersSheet(), ReconcileSheet(), RESULT_COLUMNS (+6 more)

### Community 152 - "Community 152"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 153 - "Community 153"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 154 - "Community 154"
Cohesion: 0.25
Nodes (14): accountOf(), fail(), lockedOnly(), mayUnlock(), resolveUnlockRequest(), stillLocked(), unlockRequestItem(), allUnlockRequests() (+6 more)

### Community 155 - "Community 155"
Cohesion: 0.21
Nodes (15): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+7 more)

### Community 156 - "Community 156"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 157 - "Community 157"
Cohesion: 0.33
Nodes (14): applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope(), openPositions(), SENT (+6 more)

### Community 158 - "Community 158"
Cohesion: 0.25
Nodes (13): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, personKey(), read(), setWide() (+5 more)

### Community 159 - "Community 159"
Cohesion: 0.16
Nodes (13): BONUS_MAX, CLOSED_LABELS, DEFAULT_CRITERIA, LEVELS, MAX_CRITERIA, number(), problem(), RETENTION (+5 more)

### Community 160 - "Community 160"
Cohesion: 0.28
Nodes (11): ChartCard(), ColumnsButton(), ExportMenu(), Field(), FilterChips(), FiltersButton(), FORMATS, Icon() (+3 more)

### Community 161 - "Community 161"
Cohesion: 0.17
Nodes (11): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED, ICON (+3 more)

### Community 162 - "Community 162"
Cohesion: 0.32
Nodes (12): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+4 more)

### Community 163 - "Community 163"
Cohesion: 0.38
Nodes (10): allIds(), initialOpen(), Mark(), Node(), OrgChart(), byName(), MAX_LEVELS, orgChart() (+2 more)

### Community 164 - "Community 164"
Cohesion: 0.39
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 165 - "Community 165"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 166 - "Community 166"
Cohesion: 0.27
Nodes (9): DEFAULT_ACCENT, ON_ACCENT_FALLBACK, drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS (+1 more)

### Community 167 - "Community 167"
Cohesion: 0.24
Nodes (8): NotPorted(), Rebuilding(), pageElement(), router, APP_OTHER_PAGES, BASE_NAV, isPlaceholder(), PLACEHOLDER_PAGES

### Community 168 - "Community 168"
Cohesion: 0.27
Nodes (9): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+1 more)

### Community 169 - "Community 169"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 170 - "Community 170"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 171 - "Community 171"
Cohesion: 0.29
Nodes (7): AttendanceRequests(), BulkAttendance(), Roster(), ATT_ITEMS, ATT_PAGES, isAttPage(), mayOpenAttPage()

### Community 172 - "Community 172"
Cohesion: 0.32
Nodes (8): AccountGate(), checkToken(), empty(), mustChangePassword(), read(), redeemToken(), sameText(), sessionAllowed()

### Community 173 - "Community 173"
Cohesion: 0.43
Nodes (8): changesXml(), envelope(), ledgersXml(), tag(), tagDate(), vouchersXml(), voucherXml(), xmlText()

### Community 174 - "Community 174"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 175 - "Community 175"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 176 - "Community 176"
Cohesion: 0.83
Nodes (3): HeatGrid(), levelOf(), cleanId()

## Knowledge Gaps
- **3 isolated node(s):** `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1611 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 54` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 35`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 56`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 76`, `Community 77`, `Community 79`, `Community 80`, `Community 82`, `Community 84`, `Community 85`, `Community 86`, `Community 88`, `Community 89`, `Community 90`, `Community 93`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 105`, `Community 107`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 113`, `Community 114`, `Community 117`, `Community 118`, `Community 119`, `Community 121`, `Community 125`, `Community 126`, `Community 128`, `Community 129`, `Community 130`, `Community 134`, `Community 136`, `Community 145`, `Community 149`, `Community 154`, `Community 162`, `Community 172`?**
  _High betweenness centrality (0.121) - this node is a cross-community bridge._
- **What connects `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.029132690882134916 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 23` to `Community 0`, `Community 2`, `Community 7`, `Community 8`, `Community 15`, `Community 17`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 29`, `Community 30`, `Community 33`, `Community 35`, `Community 37`, `Community 38`, `Community 39`, `Community 41`, `Community 44`, `Community 45`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 53`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 64`, `Community 65`, `Community 66`, `Community 68`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 76`, `Community 77`, `Community 80`, `Community 84`, `Community 86`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 93`, `Community 94`, `Community 95`, `Community 96`, `Community 100`, `Community 104`, `Community 105`, `Community 107`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 113`, `Community 114`, `Community 117`, `Community 118`, `Community 121`, `Community 123`, `Community 124`, `Community 125`, `Community 126`, `Community 128`, `Community 130`, `Community 137`, `Community 139`, `Community 141`, `Community 142`, `Community 145`, `Community 148`, `Community 149`, `Community 159`, `Community 172`?**
  _High betweenness centrality (0.055) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.018782161234991424 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 10` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 133`, `Community 6`, `Community 136`, `Community 9`, `Community 8`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 144`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 151`, `Community 152`, `Community 23`, `Community 26`, `Community 27`, `Community 28`, `Community 30`, `Community 31`, `Community 35`, `Community 39`, `Community 40`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 48`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 63`, `Community 67`, `Community 75`, `Community 79`, `Community 87`, `Community 92`, `Community 98`, `Community 119`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.02291483389887311 - nodes in this community are weakly interconnected._