# Graph Report - officeos  (2026-12-31)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9503 nodes · 48520 edges · 180 communities (177 shown, 3 thin omitted)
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
1. `useSession()` - 627 edges
2. `getUser()` - 610 edges
3. `useData()` - 504 edges
4. `logEvent()` - 403 edges
5. `formatDay()` - 397 edges
6. `useToast()` - 362 edges
7. `bump()` - 350 edges
8. `pageUrl()` - 330 edges
9. `Card()` - 323 edges
10. `save()` - 284 edges

## Surprising Connections (you probably didn't know these)
- `DeptForm()` --indirect_call--> `addDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `DeptForm()` --indirect_call--> `updateDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `Guides()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `DeclarationsReview()` --indirect_call--> `unlockDeclaration()`  [INFERRED]
  app/src/ui/declarations.jsx → assets/js/data/pay-structure.js

## Import Cycles
- 2-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/AdminHome.jsx`
- 2-file cycle: `app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/DashFrame.jsx`
- 2-file cycle: `app/src/ui/tally-import.jsx -> app/src/ui/tally.jsx -> app/src/ui/tally-import.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 3-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/AdminHome.jsx`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (180 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.04
Nodes (260): useConfirm(), described(), Field(), Input(), Select(), Switch(), TextArea(), Pill() (+252 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (222): ARROW, PRODUCT, tabTitle(), signOutNow(), NotPorted(), About(), Appearance(), AttendanceRequests() (+214 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (190): EmptyState(), NO_DATA, Tabs(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect() (+182 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (205): movementEvent(), inventoryValueChart(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, CATEGORY_KEYS, changeFor(), CONDITION_KEYS (+197 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (173): NO_DATA, AWAY_DEFAULT_M, AWAY_LABEL, awayOf(), awayRadiusM(), awayText(), FLAG_EXPORT, FLAG_LABEL (+165 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (168): labelText(), monthSpan(), activityItems(), EVENT, FinanceDashboard(), ICONS, monthlyRuns(), people() (+160 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (169): DECISION_CATS, decisionNotices(), fromHistory(), make(), norm(), NOTICES_FROM, REFUSED, rupees() (+161 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (157): shiftWords(), approvalItems(), chainEvents(), assetTitle(), correctionTitle(), decisionDate(), decisionEntry(), expenseTitle() (+149 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (131): signedIn(), itLookup(), getCurrentUserId(), applyPermissions(), assetsFor(), clearError(), form, showError() (+123 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (132): statusRank(), overWarning(), changesAtOnce(), editBlocked(), Calendar(), CAPPED, DOW, Icon() (+124 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (110): Badge(), CHIP_ARROW, DeltaChip(), Icon(), NotBuilt(), PersonCell(), Reason(), Ring() (+102 more)

### Community 11 - "Community 11"
Cohesion: 0.07
Nodes (121): itDeskNumbers(), dashCounts(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf() (+113 more)

### Community 12 - "Community 12"
Cohesion: 0.03
Nodes (102): ATT_REQUESTS, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, LEARNING, masterListOf() (+94 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (107): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), withNewEngine(), alertText(), approverNames() (+99 more)

### Community 14 - "Community 14"
Cohesion: 0.04
Nodes (100): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+92 more)

### Community 15 - "Community 15"
Cohesion: 0.04
Nodes (101): balanceRows(), people(), allAssetRequests(), renderBalanceAfter(), asRequest(), DECIDED, decisionDays(), DECISIONS (+93 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (87): badgeOf(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), useData() (+79 more)

### Community 17 - "Community 17"
Cohesion: 0.04
Nodes (76): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+68 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (88): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+80 more)

### Community 19 - "Community 19"
Cohesion: 0.04
Nodes (92): Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS, lastAt() (+84 more)

### Community 20 - "Community 20"
Cohesion: 0.05
Nodes (86): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+78 more)

### Community 21 - "Community 21"
Cohesion: 0.07
Nodes (86): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+78 more)

### Community 22 - "Community 22"
Cohesion: 0.07
Nodes (86): anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain, checkAgainstRecord() (+78 more)

### Community 23 - "Community 23"
Cohesion: 0.06
Nodes (76): DecisionButtons(), useDecision(), Kv(), DecisionLine(), StatusPill(), AboutThisApp(), ACTION, ChangeForm() (+68 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (80): bankSet(), viewOf(), ageOn(), BANK_SET, bankSetProblem(), dobProblem(), FIELD, FIELDS (+72 more)

### Community 25 - "Community 25"
Cohesion: 0.04
Nodes (74): Segmented(), initialsOf(), Person(), PersonSub(), Content(), Details(), plural(), BudgetGrid() (+66 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (79): audienceCount(), todayLocal(), audiencePeople(), saveEvent(), box, DEFAULT_VALUES, saveValues(), VALUE_COLORS (+71 more)

### Community 27 - "Community 27"
Cohesion: 0.09
Nodes (82): bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), GoalStatus(), HEALTH_DOM (+74 more)

### Community 28 - "Community 28"
Cohesion: 0.05
Nodes (76): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+68 more)

### Community 29 - "Community 29"
Cohesion: 0.04
Nodes (75): ASSET_FLOW, CORRECTION_FLOW, decider(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, noteFree() (+67 more)

### Community 30 - "Community 30"
Cohesion: 0.05
Nodes (70): HeatGrid(), levelOf(), cleanId(), statusPillEl(), activityNodes(), activityText(), CardTitle(), emptyRow() (+62 more)

### Community 31 - "Community 31"
Cohesion: 0.09
Nodes (79): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+71 more)

### Community 32 - "Community 32"
Cohesion: 0.07
Nodes (71): Content(), ICON, PayrollInputs(), piTab(), TABS, advancePast(), AdvancesPayTab(), BonusesTab() (+63 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (78): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+70 more)

### Community 34 - "Community 34"
Cohesion: 0.07
Nodes (42): git(), audit_kinds(), check(), files(), probe(), read(), scan(), helper_keys() (+34 more)

### Community 35 - "Community 35"
Cohesion: 0.07
Nodes (70): mondayOf(), checkInRefusal(), checkOutRefusal(), MODES, checkInDirect(), checkOutDirect(), directPlaceFor(), fail() (+62 more)

### Community 36 - "Community 36"
Cohesion: 0.09
Nodes (68): Avatar(), AvatarStack(), Card(), Chip(), EmptyState(), Icon(), MaybeLink(), Popover() (+60 more)

### Community 37 - "Community 37"
Cohesion: 0.07
Nodes (57): ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel() (+49 more)

### Community 38 - "Community 38"
Cohesion: 0.10
Nodes (70): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+62 more)

### Community 39 - "Community 39"
Cohesion: 0.06
Nodes (69): copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES, mine(), peekDevice() (+61 more)

### Community 40 - "Community 40"
Cohesion: 0.06
Nodes (66): RECOGNITION, CardOpen(), pathOf(), dashPlan(), AnnouncementsCard(), Attention(), clock12(), DashFrame() (+58 more)

### Community 41 - "Community 41"
Cohesion: 0.11
Nodes (68): Content(), QuickAdd(), dueTasks(), AssignDialog(), dayText(), DueChip(), people(), PRIORITY_LABEL (+60 more)

### Community 42 - "Community 42"
Cohesion: 0.08
Nodes (68): monthWords(), Wall(), save(), logEvent(), saveSection(), companyValues(), daysText(), ABOUT_MAX (+60 more)

### Community 43 - "Community 43"
Cohesion: 0.07
Nodes (69): parseCsv(), G, LINKS, seedDesignationGrades(), seedGrades(), ABOUT, active(), addEntry() (+61 more)

### Community 44 - "Community 44"
Cohesion: 0.07
Nodes (62): allEvents(), empty(), eventsFor(), read(), PLAN_STATUS, paymentMonths(), active(), CATALOG_KINDS (+54 more)

### Community 45 - "Community 45"
Cohesion: 0.10
Nodes (64): settlementUrl(), DOM, EncashCard(), GratuityYearsCard(), PlanSettlement(), SettlementsTab(), SettlementTag(), exitPlanRecord() (+56 more)

### Community 46 - "Community 46"
Cohesion: 0.08
Nodes (61): blank(), DelegationCard(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range() (+53 more)

### Community 47 - "Community 47"
Cohesion: 0.10
Nodes (63): noteEscalatedDecision(), flagSessions(), isHomeEligible(), mayManagePlaces(), placeSettings(), temporaryMaxDays(), coordsProblem(), distanceM() (+55 more)

### Community 48 - "Community 48"
Cohesion: 0.08
Nodes (56): Content(), ItDashboard(), latest(), RequestTable(), view(), EMPTY, Form(), ItNew() (+48 more)

### Community 49 - "Community 49"
Cohesion: 0.07
Nodes (60): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), allCompOff(), compOffFor() (+52 more)

### Community 50 - "Community 50"
Cohesion: 0.06
Nodes (57): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+49 more)

### Community 51 - "Community 51"
Cohesion: 0.10
Nodes (59): sentTo(), managerOf(), activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor() (+51 more)

### Community 52 - "Community 52"
Cohesion: 0.10
Nodes (59): accountOf(), b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure() (+51 more)

### Community 53 - "Community 53"
Cohesion: 0.07
Nodes (54): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive() (+46 more)

### Community 54 - "Community 54"
Cohesion: 0.09
Nodes (54): ADV_TONE, ADVANCE_FLOW, advanceItem(), advanceRows(), CLAIM_KINDS, csv(), datesOf(), payBackWords() (+46 more)

### Community 55 - "Community 55"
Cohesion: 0.08
Nodes (55): registerBox, sample(), SAMPLE_AT(), qtyHundredths(), stockApplyRow(), stockContext(), addDays(), at() (+47 more)

### Community 56 - "Community 56"
Cohesion: 0.07
Nodes (57): advanceVoucher(), amountText(), changesXml(), checkLedgers(), CLAIM_LEDGERS, claimItem(), claimVouchers(), cleanName() (+49 more)

### Community 57 - "Community 57"
Cohesion: 0.11
Nodes (54): BLANK_COURSE, CAT_DOM, Catalogue(), Content(), Learning(), Manage(), meta(), Team() (+46 more)

### Community 58 - "Community 58"
Cohesion: 0.11
Nodes (55): AckButton(), DOM, goalRow(), MyPlans(), PersonPlans(), PlanBody(), PlanDialog(), PlanForm() (+47 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (53): newest(), oldest(), read(), when(), approverWords(), FIX_IDS, FIX_TONE, fixView() (+45 more)

### Community 60 - "Community 60"
Cohesion: 0.09
Nodes (53): chartOf(), sampleCharts(), blankCycle(), planTaskItem(), activeUser(), box(), changeTask(), CHECKLIST_KINDS (+45 more)

### Community 61 - "Community 61"
Cohesion: 0.09
Nodes (54): BANNER, CelebrationBanner(), CelebrationsCard(), clock(), Confetti(), Face(), first(), hiddenKey() (+46 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (55): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+47 more)

### Community 63 - "Community 63"
Cohesion: 0.12
Nodes (54): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+46 more)

### Community 64 - "Community 64"
Cohesion: 0.10
Nodes (52): reviewCycle(), CountDots(), CYCLE_TONE, Cycles(), Mine(), MyGoals(), Performance(), PersonView() (+44 more)

### Community 65 - "Community 65"
Cohesion: 0.10
Nodes (46): ArrearsCard(), ArrearsTab(), RecommendedBonuses(), SKIPPED, addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth() (+38 more)

### Community 66 - "Community 66"
Cohesion: 0.15
Nodes (48): Content(), CountForm(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW (+40 more)

### Community 67 - "Community 67"
Cohesion: 0.09
Nodes (46): Content(), RecruitmentOpening(), route(), WORDS, CANDIDATE, OPENING, PAGES, ageDom() (+38 more)

### Community 68 - "Community 68"
Cohesion: 0.11
Nodes (48): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), TallySettings(), DepartmentsMatched(), load() (+40 more)

### Community 69 - "Community 69"
Cohesion: 0.14
Nodes (48): RKEY(), assetsHeldBy(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem(), copy() (+40 more)

### Community 70 - "Community 70"
Cohesion: 0.09
Nodes (45): ATTENDANCE_KINDS, daysIn(), KIND, lastMonths(), leaveHeat(), myAttendanceHeat(), pad(), WORD (+37 more)

### Community 71 - "Community 71"
Cohesion: 0.11
Nodes (47): RecordChangeDialog(), active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays() (+39 more)

### Community 72 - "Community 72"
Cohesion: 0.10
Nodes (41): waitingCount(), APP_NAV, recentPages(), BottomBar(), Icon(), PHONE, SHORT, useMedia() (+33 more)

### Community 73 - "Community 73"
Cohesion: 0.13
Nodes (44): advanceSource(), change(), heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue(), recordRunRecoveries() (+36 more)

### Community 74 - "Community 74"
Cohesion: 0.11
Nodes (44): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+36 more)

### Community 75 - "Community 75"
Cohesion: 0.09
Nodes (39): routeAccess(), PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage(), BackLink(), bump() (+31 more)

### Community 76 - "Community 76"
Cohesion: 0.11
Nodes (41): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+33 more)

### Community 77 - "Community 77"
Cohesion: 0.11
Nodes (33): Card(), getVersion(), listeners, subscribe(), useAction(), useVersion(), ApprovalWorkflows(), changeWords() (+25 more)

### Community 78 - "Community 78"
Cohesion: 0.08
Nodes (39): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+31 more)

### Community 79 - "Community 79"
Cohesion: 0.13
Nodes (40): Application(), Candidate(), Content(), DONE, LIVE_OFFER, Content(), Candidates(), Manage() (+32 more)

### Community 80 - "Community 80"
Cohesion: 0.09
Nodes (40): dayWords(), FileField(), IMPORT_NOTE, ImportBlock(), LEDGER_COLUMNS, many(), MastersSheet(), ReconcileSheet() (+32 more)

### Community 81 - "Community 81"
Cohesion: 0.11
Nodes (41): discardChanges(), discardHooks, isDirty(), listeners, subscribe(), useDirty(), cache, clearTabs() (+33 more)

### Community 82 - "Community 82"
Cohesion: 0.08
Nodes (42): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+34 more)

### Community 83 - "Community 83"
Cohesion: 0.12
Nodes (41): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, cancelEvent() (+33 more)

### Community 84 - "Community 84"
Cohesion: 0.17
Nodes (43): addRow(), application(), candidateFor(), check(), checkPerson(), duplicatesOf(), linkOpening(), LIVE_OFFER (+35 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (43): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+35 more)

### Community 86 - "Community 86"
Cohesion: 0.10
Nodes (41): approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER, has(), letterResults(), MAX_EACH, pageResults() (+33 more)

### Community 87 - "Community 87"
Cohesion: 0.10
Nodes (39): Attachment(), KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), getExpense() (+31 more)

### Community 88 - "Community 88"
Cohesion: 0.13
Nodes (41): average(), InterviewDialog(), InterviewItem(), OUTCOME_DOM, OutcomeDialog(), REC_DOM, Scale(), Scorecard() (+33 more)

### Community 89 - "Community 89"
Cohesion: 0.06
Nodes (17): DEFAULT_ACCENT, ON_ACCENT_FALLBACK, drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS (+9 more)

### Community 90 - "Community 90"
Cohesion: 0.17
Nodes (41): dayText(), rangeText(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build() (+33 more)

### Community 91 - "Community 91"
Cohesion: 0.12
Nodes (41): active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS, cadenceOf() (+33 more)

### Community 92 - "Community 92"
Cohesion: 0.14
Nodes (39): getOffice(), candidatesFor(), rawCandidate(), resumeFor(), mayRecordOutcome(), CTC_MAX, deptName(), issueOffer() (+31 more)

### Community 93 - "Community 93"
Cohesion: 0.12
Nodes (35): S, seedRecordPeople(), isMonth(), isPayFinance(), BOXES, coveredBy(), peopleOf(), resetPayPayments() (+27 more)

### Community 94 - "Community 94"
Cohesion: 0.09
Nodes (38): oneOnOnesDue(), active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy() (+30 more)

### Community 95 - "Community 95"
Cohesion: 0.17
Nodes (37): active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor(), can(), confirmAnnouncement(), copy() (+29 more)

### Community 96 - "Community 96"
Cohesion: 0.11
Nodes (33): ChartCard(), AreaPlot, BarPlot, CHART_EMPTY, chartTable(), DonutList(), DonutListPlot, fillLegend() (+25 more)

### Community 97 - "Community 97"
Cohesion: 0.11
Nodes (32): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, NovaMark(), AuthLayout(), BrandPanel() (+24 more)

### Community 98 - "Community 98"
Cohesion: 0.14
Nodes (35): actionWords(), Countdown(), NoticeCard(), NoticeCell(), NoticeKv(), NoticeLine(), NoticeNote(), reasonField (+27 more)

### Community 99 - "Community 99"
Cohesion: 0.11
Nodes (35): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+27 more)

### Community 100 - "Community 100"
Cohesion: 0.13
Nodes (33): axisFormat(), group, inr(), inrCompact(), niceScale(), one, sign(), upTo1 (+25 more)

### Community 101 - "Community 101"
Cohesion: 0.16
Nodes (34): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), choicesFor() (+26 more)

### Community 102 - "Community 102"
Cohesion: 0.16
Nodes (32): RecoveryCard(), active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow() (+24 more)

### Community 103 - "Community 103"
Cohesion: 0.17
Nodes (33): checkInChoices(), LOSS_OF_PAY, pendingFor(), active(), card(), clip(), dateFrom(), DAYS (+25 more)

### Community 104 - "Community 104"
Cohesion: 0.09
Nodes (28): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), SECTION_KEYS (+20 more)

### Community 105 - "Community 105"
Cohesion: 0.11
Nodes (32): monthText(), cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS (+24 more)

### Community 106 - "Community 106"
Cohesion: 0.20
Nodes (31): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+23 more)

### Community 107 - "Community 107"
Cohesion: 0.11
Nodes (30): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+22 more)

### Community 108 - "Community 108"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 109 - "Community 109"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 110 - "Community 110"
Cohesion: 0.16
Nodes (30): itItem(), ox1Waiting(), shiftItem(), waitingFor(), pendingOvertime(), active(), answerReopen(), askReopen() (+22 more)

### Community 111 - "Community 111"
Cohesion: 0.13
Nodes (25): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+17 more)

### Community 112 - "Community 112"
Cohesion: 0.09
Nodes (31): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+23 more)

### Community 113 - "Community 113"
Cohesion: 0.15
Nodes (31): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), dayProblem() (+23 more)

### Community 114 - "Community 114"
Cohesion: 0.11
Nodes (27): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), useScrollLock() (+19 more)

### Community 115 - "Community 115"
Cohesion: 0.14
Nodes (29): n(), perfNews(), perfNewsCount(), unreadFeedback(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements() (+21 more)

### Community 116 - "Community 116"
Cohesion: 0.17
Nodes (30): skipMonth(), badReason(), clean(), fail(), monthProblem(), add(), addAll(), addLinkedItem() (+22 more)

### Community 117 - "Community 117"
Cohesion: 0.13
Nodes (29): scored(), box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS, applicationOf() (+21 more)

### Community 118 - "Community 118"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 119 - "Community 119"
Cohesion: 0.15
Nodes (28): arrivals(), AXIS, chips(), chipsOrGap(), clockOf(), DAY, expectedAt(), filterDays() (+20 more)

### Community 120 - "Community 120"
Cohesion: 0.19
Nodes (28): employmentState(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals() (+20 more)

### Community 121 - "Community 121"
Cohesion: 0.21
Nodes (28): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+20 more)

### Community 122 - "Community 122"
Cohesion: 0.12
Nodes (27): getDepartment(), headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl (+19 more)

### Community 123 - "Community 123"
Cohesion: 0.22
Nodes (27): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), allAdvances() (+19 more)

### Community 124 - "Community 124"
Cohesion: 0.14
Nodes (25): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+17 more)

### Community 125 - "Community 125"
Cohesion: 0.16
Nodes (27): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+19 more)

### Community 126 - "Community 126"
Cohesion: 0.13
Nodes (24): colsKey(), detachedRows(), drawnText(), isStatusCol(), Row(), slug(), TableDetached, tdClass() (+16 more)

### Community 127 - "Community 127"
Cohesion: 0.09
Nodes (22): sentDay(), localDay(), pad(), stamp(), BAND_LABEL, LEAVE_BANDS, leavePolicy(), POLICY_TYPES (+14 more)

### Community 128 - "Community 128"
Cohesion: 0.22
Nodes (24): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+16 more)

### Community 129 - "Community 129"
Cohesion: 0.16
Nodes (24): cleanText(), apart(), cell(), compareRows(), count(), decodeTally(), ENTRIES, FILE_MAX (+16 more)

### Community 130 - "Community 130"
Cohesion: 0.20
Nodes (21): paymentUrl(), payNews(), PAGE, recNews(), active(), BELL_MODES, bellMode(), bellOn() (+13 more)

### Community 131 - "Community 131"
Cohesion: 0.16
Nodes (22): showEmployerBox(), initialsFrom(), orDash(), profileOf(), approved(), listed(), missingMonthText(), monthLabel() (+14 more)

### Community 132 - "Community 132"
Cohesion: 0.17
Nodes (20): bytesOf(), Content(), SalaryLine(), Ticket(), TicketId(), when(), askedTicket(), capital() (+12 more)

### Community 133 - "Community 133"
Cohesion: 0.12
Nodes (21): RT3_GROUPS, parentOf(), find(), GROUP_DOM, pageLook(), INFO, isPl1Page(), mayOpenPl1Page() (+13 more)

### Community 134 - "Community 134"
Cohesion: 0.19
Nodes (23): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), CSV_COLS (+15 more)

### Community 135 - "Community 135"
Cohesion: 0.15
Nodes (22): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+14 more)

### Community 136 - "Community 136"
Cohesion: 0.18
Nodes (21): active(), APP_STATE, appCounts(), appOf(), box(), checkSettings(), clean(), connectApp() (+13 more)

### Community 137 - "Community 137"
Cohesion: 0.10
Nodes (14): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, clearError(), departmentName(), form (+6 more)

### Community 138 - "Community 138"
Cohesion: 0.20
Nodes (23): active(), copy(), currentRules(), defaultRules(), fail(), lockReason(), mayManageWorkflows(), pick() (+15 more)

### Community 139 - "Community 139"
Cohesion: 0.18
Nodes (23): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+15 more)

### Community 140 - "Community 140"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 141 - "Community 141"
Cohesion: 0.19
Nodes (19): IdleGuard(), getSession(), IDLE_DEFAULT, IDLE_MAX, IDLE_MIN, idleMinutes(), idleSignOut(), idleState() (+11 more)

### Community 142 - "Community 142"
Cohesion: 0.17
Nodes (21): active(), box(), calendarItems(), calendarPeople(), calendarScopes(), fail(), isApprover(), isLeap() (+13 more)

### Community 143 - "Community 143"
Cohesion: 0.22
Nodes (20): decisionOf(), dateValue(), moneyValue(), numberValue(), typeOf(), valueFor(), applyFilters(), cellText() (+12 more)

### Community 144 - "Community 144"
Cohesion: 0.14
Nodes (19): choose(), hide(), keys(), show(), focusNext(), nativeOptions(), readOptions(), SEARCH_FROM (+11 more)

### Community 145 - "Community 145"
Cohesion: 0.14
Nodes (20): actionsHead, arrowIcon(), byId(), decidedAt(), matches(), paginationEl, PILL_TAB, pills (+12 more)

### Community 146 - "Community 146"
Cohesion: 0.18
Nodes (15): COMPANY, companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+7 more)

### Community 147 - "Community 147"
Cohesion: 0.23
Nodes (18): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+10 more)

### Community 148 - "Community 148"
Cohesion: 0.11
Nodes (10): PLAN_STATUS, SALARY_CATEGORY, SALARY_REASONS, dateFilters, daysBetween(), deptName(), FT1_DEFS, FT1_GROUPS (+2 more)

### Community 149 - "Community 149"
Cohesion: 0.18
Nodes (16): active(), PAGE_SIZE, rosterFor(), rosterScope(), WEEKDAY, weekdayOf(), weekStart(), allVisits() (+8 more)

### Community 150 - "Community 150"
Cohesion: 0.23
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 151 - "Community 151"
Cohesion: 0.28
Nodes (16): SelectField(), addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel() (+8 more)

### Community 152 - "Community 152"
Cohesion: 0.27
Nodes (16): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+8 more)

### Community 153 - "Community 153"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 154 - "Community 154"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 155 - "Community 155"
Cohesion: 0.16
Nodes (13): HELP, attentionItems(), dashTiles(), LISTS, num(), plural(), TASK_ROWS, TEAM_ATTENDANCE (+5 more)

### Community 156 - "Community 156"
Cohesion: 0.18
Nodes (12): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, ROLE_KEYS (+4 more)

### Community 157 - "Community 157"
Cohesion: 0.31
Nodes (12): fail(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem(), allUnlockRequests(), closeUnlockRequest() (+4 more)

### Community 158 - "Community 158"
Cohesion: 0.24
Nodes (12): listLabel(), bare(), buildSeedPack(), checkSeedPack(), countsOf(), DROP, FORBIDDEN, SEED_KIND (+4 more)

### Community 159 - "Community 159"
Cohesion: 0.22
Nodes (12): ASK_VERB, HINGLISH, inLang(), PHRASES, RAISE_VERB, SAY, sentences(), toEnglish() (+4 more)

### Community 160 - "Community 160"
Cohesion: 0.26
Nodes (10): LAST, ResignationCard(), TONE, withdrawalOutcome(), EXIT_REASONS, EXIT_STATUS, mayWithdrawExit(), noticeDaysFor() (+2 more)

### Community 161 - "Community 161"
Cohesion: 0.33
Nodes (11): active(), empty(), lastNudgedAt(), markReminderRead(), mayNudge(), NUDGE_GAP_MIN, nudgeWait(), overdueNow() (+3 more)

### Community 162 - "Community 162"
Cohesion: 0.20
Nodes (11): BONUS_MAX, CLOSED_LABELS, DEFAULT_CRITERIA, MAX_CRITERIA, number(), problem(), RETENTION, RETENTION_DEFAULT (+3 more)

### Community 163 - "Community 163"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 164 - "Community 164"
Cohesion: 0.18
Nodes (9): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DONE_IS_APPROVED, ICON, MAP, MODULE_LABEL (+1 more)

### Community 165 - "Community 165"
Cohesion: 0.31
Nodes (10): ColumnsButton(), ExportMenu(), Field(), FilterChips(), FiltersButton(), FORMATS, Icon(), SortControl() (+2 more)

### Community 166 - "Community 166"
Cohesion: 0.36
Nodes (10): Hit(), results(), SEARCH_ICON, SearchBox(), GROUPS, active(), addRecentSearch(), clearRecentSearches() (+2 more)

### Community 167 - "Community 167"
Cohesion: 0.25
Nodes (10): EXIT_FLOW, exitItem(), exitRows(), lastDay(), PENDING, taskRows(), WITHDRAWAL_FLOW, withdrawalItem() (+2 more)

### Community 168 - "Community 168"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 169 - "Community 169"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 170 - "Community 170"
Cohesion: 0.40
Nodes (9): initRail(), close(), fit(), open(), inRail(), renderFooter(), renderProfile(), renderSignOut() (+1 more)

### Community 171 - "Community 171"
Cohesion: 0.29
Nodes (6): IT_TAB, myRequestRows(), openMyRequests(), MON, MONTH, pad()

### Community 172 - "Community 172"
Cohesion: 0.48
Nodes (6): because(), earningLines(), inr(), otherDeductionLines(), hours(), overtimeHow()

### Community 173 - "Community 173"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 174 - "Community 174"
Cohesion: 0.53
Nodes (5): allMail(), empty(), links, queueMail(), read()

### Community 175 - "Community 175"
Cohesion: 0.70
Nodes (4): createdOnOf(), officeDayOf(), read(), recordCreated()

### Community 178 - "Community 178"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **3 isolated node(s):** `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1612 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 9` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 35`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 74`, `Community 76`, `Community 77`, `Community 78`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 97`, `Community 98`, `Community 99`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 113`, `Community 115`, `Community 116`, `Community 117`, `Community 118`, `Community 120`, `Community 121`, `Community 123`, `Community 124`, `Community 125`, `Community 128`, `Community 130`, `Community 131`, `Community 134`, `Community 136`, `Community 137`, `Community 138`, `Community 139`, `Community 140`, `Community 142`, `Community 145`, `Community 147`, `Community 148`, `Community 149`, `Community 152`, `Community 157`, `Community 160`, `Community 161`, `Community 166`, `Community 168`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **What connects `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.03681739560168026 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 42` to `Community 1`, `Community 2`, `Community 9`, `Community 11`, `Community 14`, `Community 19`, `Community 24`, `Community 26`, `Community 27`, `Community 31`, `Community 32`, `Community 38`, `Community 39`, `Community 41`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 54`, `Community 55`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 71`, `Community 73`, `Community 74`, `Community 76`, `Community 83`, `Community 84`, `Community 85`, `Community 87`, `Community 88`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 98`, `Community 99`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 108`, `Community 110`, `Community 111`, `Community 113`, `Community 115`, `Community 116`, `Community 120`, `Community 121`, `Community 123`, `Community 124`, `Community 126`, `Community 130`, `Community 134`, `Community 136`, `Community 138`, `Community 140`, `Community 142`, `Community 152`, `Community 158`, `Community 161`, `Community 162`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.023850988112364656 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 23` to `Community 0`, `Community 1`, `Community 2`, `Community 131`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 132`, `Community 9`, `Community 10`, `Community 3`, `Community 8`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 139`, `Community 19`, `Community 20`, `Community 21`, `Community 145`, `Community 151`, `Community 25`, `Community 155`, `Community 27`, `Community 29`, `Community 30`, `Community 32`, `Community 160`, `Community 36`, `Community 167`, `Community 40`, `Community 45`, `Community 46`, `Community 48`, `Community 50`, `Community 53`, `Community 54`, `Community 57`, `Community 59`, `Community 61`, `Community 62`, `Community 64`, `Community 66`, `Community 67`, `Community 70`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 86`, `Community 88`, `Community 96`, `Community 97`, `Community 98`, `Community 102`, `Community 103`, `Community 114`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.04012176045321946 - nodes in this community are weakly interconnected._