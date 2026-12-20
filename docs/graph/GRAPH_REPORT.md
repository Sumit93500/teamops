# Graph Report - officeos  (2026-12-20)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8446 nodes · 43733 edges · 147 communities (144 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 660 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 578 edges
2. `getUser()` - 574 edges
3. `useData()` - 450 edges
4. `formatDay()` - 364 edges
5. `logEvent()` - 360 edges
6. `useToast()` - 338 edges
7. `bump()` - 324 edges
8. `Card()` - 311 edges
9. `pageUrl()` - 277 edges
10. `el()` - 261 edges

## Surprising Connections (you probably didn't know these)
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js
- `range()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/ui/approvals.jsx → assets/js/ui/leave-view.js
- `monthYear()` --calls--> `monthName()`  [EXTRACTED]
  app/src/ui/leaveband.jsx → assets/js/ui/leave-view.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (147 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (243): NO_DATA, Tabs(), ICON, Icon(), ARROW, KpiCard(), linePath(), PageHeader() (+235 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (228): PersonCell(), DecisionButtons(), LEAVE_FLOW, statusPillEl(), leaveWhat(), requestName(), buildRow(), activityText() (+220 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (220): StatCard(), StatStrip(), monthSpan(), balanceNodes(), Actions(), BADGE, claimsText(), EMPTY (+212 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (198): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+190 more)

### Community 4 - "Community 4"
Cohesion: 0.02
Nodes (189): BarRows(), ColumnChart(), NO_DATA, NoData(), CORRECTION_FLOW, OVERRIDE_FLOW, FLAG_EXPORT, FLAG_LABEL (+181 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (146): showEmployerBox(), attentionItems(), dashPlan(), dashTiles(), ok, NAV, OTHER_PAGES, getCurrentRole() (+138 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (148): previewRoute(), allItems(), assetsFor(), proposalDecidersFor(), headcountByDepartment(), clearError(), form, showError() (+140 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (133): EmptyState(), Kv(), Card(), Application(), Candidate(), Content(), DONE, LIVE_OFFER (+125 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (144): movementEvent(), applyPermissions(), inventoryValueChart(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, ASSET_TYPES, CATEGORIES (+136 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (137): ASSET_FLOW, decider(), EXPENSE_FLOW, IT_FLOW, LOCATION_FLOW, noteFree(), OVERTIME_FLOW, PROFILE_FLOW (+129 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (135): asFields(), asForm(), ShiftForm(), allCompOff(), copy(), creditOvertime(), plusDays(), resetCompOff() (+127 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (124): DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS, rangeFor() (+116 more)

### Community 12 - "Community 12"
Cohesion: 0.04
Nodes (135): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), overWarning(), preview() (+127 more)

### Community 13 - "Community 13"
Cohesion: 0.04
Nodes (122): CHAIN, decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive(), isHeldFor() (+114 more)

### Community 14 - "Community 14"
Cohesion: 0.05
Nodes (118): corrRoute(), expRoute(), handedOnFor(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem(), sentDay() (+110 more)

### Community 15 - "Community 15"
Cohesion: 0.06
Nodes (108): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), Person(), PersonSub(), Pill(), CloseIcon() (+100 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (106): Icon(), Reason(), Ring(), Stepper(), StatusPill(), getVersion(), listeners, subscribe() (+98 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (107): updateNodes(), activityNodes(), onDay(), assetRequestDecisionsBy(), allRegularizations(), expenseDecisionsBy(), managesAnyone(), salaryProposals() (+99 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (103): signInAs(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage() (+95 more)

### Community 19 - "Community 19"
Cohesion: 0.04
Nodes (105): checks(), openAbsencesText(), people(), rowName(), workingDays(), allAssetRequests(), asRequest(), DECIDED (+97 more)

### Community 20 - "Community 20"
Cohesion: 0.04
Nodes (85): Badge(), badgeOf(), NotBuilt(), COMPANY, companyInitial(), PRODUCT, slipsFor(), ChangePassword() (+77 more)

### Community 21 - "Community 21"
Cohesion: 0.04
Nodes (86): ATT_REQUESTS, CONNECTED_APPS, PAYROLL_INPUTS, WORKFLOWS, AD1_ITEMS, isAd1Page(), mayOpenAd1Page(), AD2_ITEMS (+78 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (97): datesOf(), extraOfficesStart(), LIVE, localDay(), MyPlacesCard(), PLACE_FLOW, placeDetails(), placeRows() (+89 more)

### Community 23 - "Community 23"
Cohesion: 0.04
Nodes (92): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED, ICON (+84 more)

### Community 24 - "Community 24"
Cohesion: 0.05
Nodes (93): monthlyRuns(), adminFor(), recordsStart(), CAP(), DAY_STATUS, DURATION, hours2(), iso() (+85 more)

### Community 25 - "Community 25"
Cohesion: 0.09
Nodes (95): itDeskNumbers(), dashCounts(), overridesOf(), permissionsOf(), active(), addComment(), addRequest(), adminCount() (+87 more)

### Community 26 - "Community 26"
Cohesion: 0.05
Nodes (81): initialsOf(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), bytesOf() (+73 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (89): closeAssetRequest(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain (+81 more)

### Community 28 - "Community 28"
Cohesion: 0.06
Nodes (82): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+74 more)

### Community 29 - "Community 29"
Cohesion: 0.07
Nodes (83): ALSO_FOR_MANAGERS, ROUTES, load(), createdOnOf(), officeDayOf(), read(), recordCreated(), actorWith() (+75 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (80): checkInRefusal(), checkOutRefusal(), MODES, resetCompanyProfile(), copy(), deviceLabel(), devicesFor(), deviceToken() (+72 more)

### Community 31 - "Community 31"
Cohesion: 0.06
Nodes (71): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+63 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (81): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+73 more)

### Community 33 - "Community 33"
Cohesion: 0.06
Nodes (72): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+64 more)

### Community 34 - "Community 34"
Cohesion: 0.09
Nodes (68): STATUS_OPTIONS, Content(), link(), NONE, TeamVisits(), TEAM_VISITS, mayOpenTeamVisits(), DayPill() (+60 more)

### Community 35 - "Community 35"
Cohesion: 0.06
Nodes (64): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, isStockOnlyCategory(), MAX_QTY, qtyHundredths(), ASSET_COLUMNS (+56 more)

### Community 36 - "Community 36"
Cohesion: 0.10
Nodes (70): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+62 more)

### Community 37 - "Community 37"
Cohesion: 0.11
Nodes (71): MyGoals(), fromGoal(), GoalForm(), toFields(), goalSettingClosed(), goalSettingOpen(), goalWindow(), joined() (+63 more)

### Community 38 - "Community 38"
Cohesion: 0.06
Nodes (57): refreshPrefs(), APP_ALSO, routeAccess(), PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage() (+49 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (66): skipMonth(), addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr() (+58 more)

### Community 40 - "Community 40"
Cohesion: 0.07
Nodes (63): askWhom(), viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS (+55 more)

### Community 41 - "Community 41"
Cohesion: 0.08
Nodes (67): parseCsv(), EXIT_REASONS, ABOUT, active(), addEntry(), applyImport(), audit(), BAND_MAX (+59 more)

### Community 42 - "Community 42"
Cohesion: 0.06
Nodes (60): tabTitle(), signOutNow(), About(), Content(), Details(), plural(), Appearance(), Gallery() (+52 more)

### Community 43 - "Community 43"
Cohesion: 0.10
Nodes (57): Content(), ICON, PayrollInputs(), TABS, advancePast(), AdvancesPayTab(), BonusesTab(), EligibleDialog() (+49 more)

### Community 44 - "Community 44"
Cohesion: 0.10
Nodes (53): allEvents(), answersFor(), box, cancelEvent(), deleteEvent(), EVENT_STATUS, eventsFor(), going() (+45 more)

### Community 45 - "Community 45"
Cohesion: 0.11
Nodes (55): AckButton(), DOM, goalRow(), MyPlans(), PersonPlans(), PlanBody(), PlanDialog(), PlanForm() (+47 more)

### Community 46 - "Community 46"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 47 - "Community 47"
Cohesion: 0.15
Nodes (55): Content(), QuickAdd(), dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can() (+47 more)

### Community 48 - "Community 48"
Cohesion: 0.13
Nodes (53): RKEY(), ResignationCard(), assetsHeldBy(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem() (+45 more)

### Community 49 - "Community 49"
Cohesion: 0.09
Nodes (51): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+43 more)

### Community 50 - "Community 50"
Cohesion: 0.10
Nodes (51): Bars(), blank(), CountTable(), DOM, Gauge(), measure(), Question(), Result() (+43 more)

### Community 51 - "Community 51"
Cohesion: 0.11
Nodes (47): AssetAssignment(), ITEMS, tagLink(), WARRANTY_DAYS, CompleteDialog(), Inventory(), List(), PAGE (+39 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (47): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+39 more)

### Community 53 - "Community 53"
Cohesion: 0.12
Nodes (50): AddLine(), CADENCE_OPTIONS, NewAction(), NEXT_DAYS, Notes(), OneOnOneView(), TONE, save() (+42 more)

### Community 54 - "Community 54"
Cohesion: 0.09
Nodes (45): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+37 more)

### Community 55 - "Community 55"
Cohesion: 0.10
Nodes (48): blankCycle(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy() (+40 more)

### Community 56 - "Community 56"
Cohesion: 0.09
Nodes (44): figuresOf(), lopOf(), parts(), runRows(), withNewEngine(), cell(), minutesText(), monthKey() (+36 more)

### Community 57 - "Community 57"
Cohesion: 0.13
Nodes (49): Controls(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+41 more)

### Community 58 - "Community 58"
Cohesion: 0.11
Nodes (49): copy(), iso(), addMonths(), blocked(), buildProblem(), buildSettlement(), byId(), calendarDays() (+41 more)

### Community 59 - "Community 59"
Cohesion: 0.07
Nodes (46): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+38 more)

### Community 60 - "Community 60"
Cohesion: 0.14
Nodes (46): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+38 more)

### Community 61 - "Community 61"
Cohesion: 0.10
Nodes (46): hrRoute(), mayDeduct(), bonusesFor(), bonusRange(), grossNow(), incrementsFor(), linkOf(), proposalOf() (+38 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (45): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+37 more)

### Community 63 - "Community 63"
Cohesion: 0.11
Nodes (46): companyName(), active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy() (+38 more)

### Community 64 - "Community 64"
Cohesion: 0.13
Nodes (45): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+37 more)

### Community 65 - "Community 65"
Cohesion: 0.13
Nodes (43): compareRegimes(), ctcFor(), hraExemption(), money(), oldRegimeDeductions(), payFor(), payMonth(), policyLossOfPay() (+35 more)

### Community 66 - "Community 66"
Cohesion: 0.09
Nodes (41): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), empty(), eventsFor(), read() (+33 more)

### Community 67 - "Community 67"
Cohesion: 0.16
Nodes (41): FundCard(), custodian(), MONEY_PAGES, active(), allFunds(), allVouchers(), askIfLow(), askTopup() (+33 more)

### Community 68 - "Community 68"
Cohesion: 0.15
Nodes (40): FeedbackSection(), GiveDialog(), KIND_DOM, Piece(), RecognitionCard(), VIEWS, ABOUT_MAX, active() (+32 more)

### Community 69 - "Community 69"
Cohesion: 0.07
Nodes (39): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+31 more)

### Community 70 - "Community 70"
Cohesion: 0.09
Nodes (39): CSV_LIMITS, decodeText(), RFC-4180, protectCell(), quote(), toCsv(), tooMany(), utf8() (+31 more)

### Community 71 - "Community 71"
Cohesion: 0.12
Nodes (41): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays(), box() (+33 more)

### Community 72 - "Community 72"
Cohesion: 0.14
Nodes (38): n(), perfNews(), perfNewsCount(), reviewsDue(), active(), addToList(), answer360(), ANSWER_COMMENT_MAX (+30 more)

### Community 73 - "Community 73"
Cohesion: 0.13
Nodes (39): datesOf(), tripDetails(), tripItem(), tripRows(), approvedOf(), claimedOf(), cityTier(), active() (+31 more)

### Community 74 - "Community 74"
Cohesion: 0.12
Nodes (38): advanceSource(), change(), heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue(), PLAN_MONTHS_DEFAULT (+30 more)

### Community 75 - "Community 75"
Cohesion: 0.15
Nodes (40): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+32 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (37): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+29 more)

### Community 77 - "Community 77"
Cohesion: 0.12
Nodes (36): ANNOUNCEMENTS, LISTS, num(), plural(), TASK_ROWS, TEAM_ATTENDANCE, tile(), TILES (+28 more)

### Community 78 - "Community 78"
Cohesion: 0.14
Nodes (31): ConnectedApp(), Content(), AREAS, ConnectedApps(), Content(), dayOf(), STATE_TONE, CONNECTED_APP (+23 more)

### Community 79 - "Community 79"
Cohesion: 0.11
Nodes (32): initialsFrom(), inRail(), RAIL, useMedia(), cache, listeners, memory, OPEN_KEY() (+24 more)

### Community 80 - "Community 80"
Cohesion: 0.12
Nodes (35): PAGES, signedIn(), BUDGET_MAX, check(), closeRequisition(), decidedBy(), decidedRequisitions(), decideRequisition() (+27 more)

### Community 81 - "Community 81"
Cohesion: 0.07
Nodes (25): LIST_KEYS, bare(), buildSeedPack(), checkSeedPack(), countsOf(), DROP, FORBIDDEN, SEED_KIND (+17 more)

### Community 82 - "Community 82"
Cohesion: 0.10
Nodes (34): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+26 more)

### Community 83 - "Community 83"
Cohesion: 0.07
Nodes (28): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+20 more)

### Community 84 - "Community 84"
Cohesion: 0.20
Nodes (32): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+24 more)

### Community 85 - "Community 85"
Cohesion: 0.17
Nodes (33): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+25 more)

### Community 86 - "Community 86"
Cohesion: 0.18
Nodes (32): advanceRows(), active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords() (+24 more)

### Community 87 - "Community 87"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 88 - "Community 88"
Cohesion: 0.11
Nodes (30): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+22 more)

### Community 89 - "Community 89"
Cohesion: 0.17
Nodes (32): addRow(), application(), candidateFor(), check(), checkPerson(), duplicatesOf(), ENDED, linkOpening() (+24 more)

### Community 90 - "Community 90"
Cohesion: 0.16
Nodes (32): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), change(), check(), checkCard() (+24 more)

### Community 91 - "Community 91"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 92 - "Community 92"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 93 - "Community 93"
Cohesion: 0.14
Nodes (29): Attachment(), getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy() (+21 more)

### Community 94 - "Community 94"
Cohesion: 0.13
Nodes (30): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+22 more)

### Community 95 - "Community 95"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 96 - "Community 96"
Cohesion: 0.14
Nodes (28): bytesOf(), Content(), SalaryLine(), Ticket(), TicketId(), when(), HELPDESK_TICKET, capital() (+20 more)

### Community 97 - "Community 97"
Cohesion: 0.13
Nodes (27): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+19 more)

### Community 98 - "Community 98"
Cohesion: 0.18
Nodes (29): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+21 more)

### Community 99 - "Community 99"
Cohesion: 0.19
Nodes (29): getOffice(), answerOffer(), cancelOffer(), CTC_MAX, decideOffer(), deptName(), issueOffer(), JOINER_STATE (+21 more)

### Community 100 - "Community 100"
Cohesion: 0.19
Nodes (29): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+21 more)

### Community 101 - "Community 101"
Cohesion: 0.14
Nodes (28): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+20 more)

### Community 102 - "Community 102"
Cohesion: 0.14
Nodes (28): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+20 more)

### Community 103 - "Community 103"
Cohesion: 0.18
Nodes (25): accentHexOf(), setAccent(), baseDark(), baseLight(), chartOrder(), contrast(), DARK, DEFAULT_ACCENT (+17 more)

### Community 104 - "Community 104"
Cohesion: 0.13
Nodes (21): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+13 more)

### Community 105 - "Community 105"
Cohesion: 0.18
Nodes (25): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), cleanAuditFilters() (+17 more)

### Community 106 - "Community 106"
Cohesion: 0.23
Nodes (25): active(), assignReviewer(), box(), clean(), copy(), fail(), goalsIn(), iso() (+17 more)

### Community 107 - "Community 107"
Cohesion: 0.16
Nodes (24): isDisabled(), active(), cleanFilters(), clearSavedFilters(), dateFilters, DEFS, deptFilter(), deptName() (+16 more)

### Community 108 - "Community 108"
Cohesion: 0.19
Nodes (24): aBox(), cancelNoticeAction(), clean(), copy(), fail(), gBox(), gradeNoticeFor(), gradeNoticeList() (+16 more)

### Community 109 - "Community 109"
Cohesion: 0.16
Nodes (23): active(), box(), calendarItems(), calendarPeople(), calendarScopes(), calendarSettings(), fail(), isApprover() (+15 more)

### Community 110 - "Community 110"
Cohesion: 0.18
Nodes (23): AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box(), cleanNumbers(), copy(), decideRecommendation(), fail() (+15 more)

### Community 111 - "Community 111"
Cohesion: 0.19
Nodes (22): active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check(), fail(), lastChanged() (+14 more)

### Community 112 - "Community 112"
Cohesion: 0.12
Nodes (8): initScrollHints(), edges(), revealPicked(), scan(), startTabStrips(), wire(), wired, ToastProvider()

### Community 113 - "Community 113"
Cohesion: 0.21
Nodes (21): audiencePeople(), audienceProblem(), audienceWords(), inAudience(), officeId(), box, closePoll(), dashboardPoll() (+13 more)

### Community 114 - "Community 114"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 115 - "Community 115"
Cohesion: 0.13
Nodes (20): TONE_DOM, AnnouncementsCard(), Attention(), clock12(), firstName(), greetingFor(), Hero(), Icon() (+12 more)

### Community 116 - "Community 116"
Cohesion: 0.15
Nodes (21): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+13 more)

### Community 117 - "Community 117"
Cohesion: 0.23
Nodes (19): paymentUrl(), payNews(), settlementUrl(), active(), BELL_MODES, bellOn(), companyOn(), eventOf() (+11 more)

### Community 118 - "Community 118"
Cohesion: 0.20
Nodes (19): setPref(), usePrefs(), recNews(), SearchOpener(), SIGN_OUT_ICON, applyTheme(), Bell(), Icon() (+11 more)

### Community 119 - "Community 119"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 120 - "Community 120"
Cohesion: 0.23
Nodes (18): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+10 more)

### Community 121 - "Community 121"
Cohesion: 0.20
Nodes (16): PAGE, MY_INTERVIEWS, box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS (+8 more)

### Community 122 - "Community 122"
Cohesion: 0.17
Nodes (17): Icon(), ICONS, issuedOn(), JobHistoryCard(), RecordChangeDialog(), RULE_ICON, RULE_TONE, STATE (+9 more)

### Community 123 - "Community 123"
Cohesion: 0.25
Nodes (17): CHILD_PAGES, INBOX_LINK, PAGES, candidatesFor(), interviewsFor(), mayRecordOutcome(), maySeeInterview(), relation() (+9 more)

### Community 124 - "Community 124"
Cohesion: 0.11
Nodes (11): RECOVERY_STATE, EXIT_STATUS, PLAN_STATUS, dateFilters, daysBetween(), deptName(), FT1_DEFS, FT1_GROUPS (+3 more)

### Community 125 - "Community 125"
Cohesion: 0.21
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 126 - "Community 126"
Cohesion: 0.22
Nodes (17): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+9 more)

### Community 127 - "Community 127"
Cohesion: 0.27
Nodes (16): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+8 more)

### Community 128 - "Community 128"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 129 - "Community 129"
Cohesion: 0.17
Nodes (11): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+3 more)

### Community 130 - "Community 130"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 131 - "Community 131"
Cohesion: 0.22
Nodes (14): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+6 more)

### Community 132 - "Community 132"
Cohesion: 0.33
Nodes (14): SOURCES, applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope(), openPositions() (+6 more)

### Community 133 - "Community 133"
Cohesion: 0.16
Nodes (13): BONUS_MAX, CLOSED_LABELS, DEFAULT_CRITERIA, LEVELS, MAX_CRITERIA, number(), problem(), RETENTION (+5 more)

### Community 134 - "Community 134"
Cohesion: 0.30
Nodes (11): itItem(), ox1Waiting(), shiftItem(), waitingCount(), waitingFor(), exitsWaitingFor(), exitTasksFor(), mayDecideExit() (+3 more)

### Community 135 - "Community 135"
Cohesion: 0.39
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 136 - "Community 136"
Cohesion: 0.30
Nodes (11): box, companyValues(), praiseHiders(), monthOf(), mostAppreciated(), myPraise(), pad(), TOP (+3 more)

### Community 137 - "Community 137"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 138 - "Community 138"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 139 - "Community 139"
Cohesion: 0.40
Nodes (9): initRail(), close(), fit(), open(), inRail(), renderFooter(), renderProfile(), renderSignOut() (+1 more)

### Community 140 - "Community 140"
Cohesion: 0.36
Nodes (8): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, loadBox(), SEED, updateCompanyProfile()

### Community 141 - "Community 141"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 142 - "Community 142"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 145 - "Community 145"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1412 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 12` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 39`, `Community 40`, `Community 41`, `Community 44`, `Community 45`, `Community 47`, `Community 48`, `Community 49`, `Community 53`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 66`, `Community 67`, `Community 68`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 81`, `Community 82`, `Community 84`, `Community 85`, `Community 86`, `Community 88`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 98`, `Community 100`, `Community 101`, `Community 102`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 114`, `Community 115`, `Community 117`, `Community 120`, `Community 121`, `Community 122`, `Community 123`, `Community 124`, `Community 127`, `Community 129`, `Community 131`, `Community 134`, `Community 140`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.029174275593496293 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 1` to `Community 128`, `Community 0`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 22`, `Community 23`, `Community 26`, `Community 28`, `Community 33`, `Community 34`, `Community 42`, `Community 43`, `Community 48`, `Community 49`, `Community 51`, `Community 54`, `Community 56`, `Community 60`, `Community 67`, `Community 73`, `Community 75`, `Community 77`, `Community 83`, `Community 96`, `Community 115`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.024519049415314974 - nodes in this community are weakly interconnected._
- **Why does `getAllUsers()` connect `Community 24` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 134`, `Community 6`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 16`, `Community 17`, `Community 18`, `Community 20`, `Community 23`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 31`, `Community 34`, `Community 36`, `Community 37`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 45`, `Community 47`, `Community 49`, `Community 51`, `Community 53`, `Community 55`, `Community 57`, `Community 58`, `Community 64`, `Community 67`, `Community 68`, `Community 70`, `Community 71`, `Community 72`, `Community 75`, `Community 80`, `Community 82`, `Community 85`, `Community 87`, `Community 90`, `Community 94`, `Community 95`, `Community 101`, `Community 102`, `Community 104`, `Community 106`, `Community 107`, `Community 109`, `Community 111`, `Community 113`, `Community 124`, `Community 127`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.023260007212405336 - nodes in this community are weakly interconnected._