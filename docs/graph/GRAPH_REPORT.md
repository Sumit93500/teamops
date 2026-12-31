# Graph Report - officeos  (2026-12-31)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9549 nodes · 48691 edges · 182 communities (179 shown, 3 thin omitted)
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
- `CompanyProfile()` --indirect_call--> `updateCompanyProfile()`  [INFERRED]
  app/src/pages/CompanyProfile.jsx → assets/js/data/company-store.js
- `DeptForm()` --indirect_call--> `addDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `DeptForm()` --indirect_call--> `updateDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `Cycles()` --indirect_call--> `closeCycle()`  [INFERRED]
  app/src/pages/Performance.jsx → assets/js/data/perf-cycles.js
- `Cycles()` --indirect_call--> `deleteCycle()`  [INFERRED]
  app/src/pages/Performance.jsx → assets/js/data/perf-cycles.js

## Import Cycles
- 2-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/AdminHome.jsx`
- 2-file cycle: `app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/DashFrame.jsx`
- 2-file cycle: `app/src/ui/tally-import.jsx -> app/src/ui/tally.jsx -> app/src/ui/tally-import.jsx`
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/AdminHome.jsx`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (182 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.04
Nodes (218): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+210 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (220): assetWhat(), movementEvent(), assetTitle(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, ASSET_TYPES, CATEGORY_KEYS (+212 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (201): Badge(), badgeOf(), DeltaChip(), PersonCell(), Spark(), StatCard(), StatStrip(), ChartCard() (+193 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (179): chainEvents(), activityItems(), activityNodes(), activityText(), onDay(), on(), steps(), clock() (+171 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (146): EmptyState(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS (+138 more)

### Community 5 - "Community 5"
Cohesion: 0.05
Nodes (126): CHIP_ARROW, Icon(), Ring(), Stepper(), ICON, Icon(), ARROW, HeroCard() (+118 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (135): statusRank(), DECISION_CATS, decisionNotices(), fromHistory(), make(), norm(), NOTICES_FROM, REFUSED (+127 more)

### Community 7 - "Community 7"
Cohesion: 0.04
Nodes (119): NO_DATA, NotPorted(), AttendanceRequests(), Content(), BudgetGrid(), Budgets(), Content(), KIND (+111 more)

### Community 8 - "Community 8"
Cohesion: 0.04
Nodes (123): useConfirm(), Kv(), PRODUCT, tabTitle(), signOutNow(), clearNovaChat(), About(), AboutThisApp() (+115 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (115): ATTENDANCE_SOURCES, BUDGETS, CALENDAR, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK (+107 more)

### Community 10 - "Community 10"
Cohesion: 0.07
Nodes (118): Person(), Card(), Pill(), useData(), CountDots(), CYCLE_TONE, Cycles(), Mine() (+110 more)

### Community 11 - "Community 11"
Cohesion: 0.05
Nodes (116): audiencePeople(), audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box (+108 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (117): noteFree(), corrRoute(), expRoute(), handedOnFor(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+109 more)

### Community 13 - "Community 13"
Cohesion: 0.04
Nodes (114): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+106 more)

### Community 14 - "Community 14"
Cohesion: 0.05
Nodes (115): monthlyRuns(), alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel() (+107 more)

### Community 15 - "Community 15"
Cohesion: 0.04
Nodes (109): openMyRequests(), asOld(), assetApprovers(), assetName(), balanceOf(), EmployeeDashboard(), emptyNote(), hoursPoint() (+101 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (114): IT_FLOW, SHIFT_FLOW, shiftWords(), UNLOCK_FLOW, VISIT_LOCATION_FLOW, itemFlags(), helpdeskNoticeSentence(), itNoticeSentence() (+106 more)

### Community 17 - "Community 17"
Cohesion: 0.06
Nodes (105): ox1Waiting(), RKEY(), ResignationCard(), withdrawalOutcome(), logEvent(), activeUser(), box(), changeTask() (+97 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (103): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+95 more)

### Community 19 - "Community 19"
Cohesion: 0.03
Nodes (92): ok, getCurrentRole(), getCurrentUserLabel(), signIn(), redirectToLanding(), depthInPages(), resolvePageLink(), resolveRootLink() (+84 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (101): shiftDayOf(), dayProblem(), anotherSessionProblem(), asOpened(), checkIn(), checkInRefusal(), checkOut(), checkOutRefusal() (+93 more)

### Community 21 - "Community 21"
Cohesion: 0.06
Nodes (100): datesOf(), ExtraOffices(), extraOfficesStart(), LIVE, localDay(), MyPlacesCard(), personName(), placeRows() (+92 more)

### Community 22 - "Community 22"
Cohesion: 0.05
Nodes (88): Tabs(), Content(), ItDashboard(), latest(), RequestTable(), view(), EMPTY, Form() (+80 more)

### Community 23 - "Community 23"
Cohesion: 0.06
Nodes (90): ASSET_FLOW, CORRECTION_FLOW, decider(), EXPENSE_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW (+82 more)

### Community 24 - "Community 24"
Cohesion: 0.04
Nodes (91): CHAIN, decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage(), isActive(), isHeldFor(), managerCanDecide() (+83 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (86): NovaMark(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage() (+78 more)

### Community 26 - "Community 26"
Cohesion: 0.08
Nodes (81): Content(), ICON, PayrollInputs(), piTab(), TABS, ArrearsCard(), ArrearsTab(), RecommendedBonuses() (+73 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (85): paymentUrl(), Content(), Manage(), ORDER, Settlement(), steps(), WHAT, PayDialog() (+77 more)

### Community 28 - "Community 28"
Cohesion: 0.05
Nodes (80): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+72 more)

### Community 29 - "Community 29"
Cohesion: 0.05
Nodes (82): Receipt(), claimText(), allAssetRequests(), needsReceipt(), asRequest(), DECIDED, decisionDays(), DECISIONS (+74 more)

### Community 30 - "Community 30"
Cohesion: 0.11
Nodes (83): itDeskNumbers(), dashCounts(), overridesOf(), permissionsOf(), active(), addComment(), addRequest(), adminCount() (+75 more)

### Community 31 - "Community 31"
Cohesion: 0.07
Nodes (84): load(), createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay(), actorWith(), addDepartment() (+76 more)

### Community 32 - "Community 32"
Cohesion: 0.05
Nodes (76): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+68 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (78): parseCsv(), ABOUT, active(), addEntry(), applyImport(), audit(), BAND_MAX, can() (+70 more)

### Community 34 - "Community 34"
Cohesion: 0.08
Nodes (76): KEY(), advanceSource(), change(), heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue() (+68 more)

### Community 35 - "Community 35"
Cohesion: 0.07
Nodes (43): git(), main(), audit_kinds(), check(), files(), probe(), read(), scan() (+35 more)

### Community 36 - "Community 36"
Cohesion: 0.06
Nodes (69): cell(), d(), FIELD_LABEL, FIELDS, preview(), TYPES, Calendar(), CAPPED (+61 more)

### Community 37 - "Community 37"
Cohesion: 0.10
Nodes (73): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetsHeldBy(), assetsNotReturned() (+65 more)

### Community 38 - "Community 38"
Cohesion: 0.06
Nodes (57): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+49 more)

### Community 39 - "Community 39"
Cohesion: 0.05
Nodes (66): remove(), resetAssetRegister(), resetAttendanceBulk(), copy(), createCollection(), add(), commit(), get() (+58 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (70): skippedEntry(), closeAssetRequest(), applyCorrection(), applyDayFix(), attendance, byName(), chain, checkAgainstRecord() (+62 more)

### Community 41 - "Community 41"
Cohesion: 0.05
Nodes (59): bankSet(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+51 more)

### Community 42 - "Community 42"
Cohesion: 0.10
Nodes (68): hrRoute(), adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf() (+60 more)

### Community 43 - "Community 43"
Cohesion: 0.06
Nodes (54): CrashForTests(), ErrorBoundary, refreshPrefs(), APP_ALSO, routeAccess(), LEAVE_POLICY_PAGE, PUBLIC_PAGES, ASSET_NAV_PERMISSION (+46 more)

### Community 44 - "Community 44"
Cohesion: 0.05
Nodes (60): NO_DATA, AWAY_DEFAULT_M, AWAY_LABEL, awayOf(), awayRadiusM(), FLAG_EXPORT, FLAG_LABEL, flagText() (+52 more)

### Community 45 - "Community 45"
Cohesion: 0.08
Nodes (63): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxedOf(), taxOn(), tdsFor() (+55 more)

### Community 46 - "Community 46"
Cohesion: 0.06
Nodes (64): shiftBadge(), visitBadge(), row(), recentRow(), recentRow(), renderRecent(), logRow(), renderBadMonth() (+56 more)

### Community 47 - "Community 47"
Cohesion: 0.07
Nodes (62): allEvents(), empty(), eventsFor(), read(), resetAuditTrail(), PLAN_STATUS, openingScope(), active() (+54 more)

### Community 48 - "Community 48"
Cohesion: 0.06
Nodes (61): RECOGNITION, CardOpen(), pathOf(), CelebrationsCard(), Confetti(), whenWords(), AnnouncementsCard(), Attention() (+53 more)

### Community 49 - "Community 49"
Cohesion: 0.11
Nodes (66): goalSettingClosed(), goalSettingOpen(), goalWindow(), joined(), periodFor(), active(), addGoalComment(), addProgress() (+58 more)

### Community 50 - "Community 50"
Cohesion: 0.09
Nodes (59): rupees(), ADV_TONE, advanceDetails(), advanceItem(), advanceRows(), CLAIM_KINDS, ClaimExtras(), csv() (+51 more)

### Community 51 - "Community 51"
Cohesion: 0.09
Nodes (57): runRows(), monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain() (+49 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (58): Icon(), ICONS, issuedOn(), JobHistoryCard(), RecordChangeDialog(), RULE_ICON, RULE_TONE, STATE (+50 more)

### Community 53 - "Community 53"
Cohesion: 0.10
Nodes (59): Content(), issuedOn(), IssueForm(), Letters(), VoidForm(), LetterDialog(), LetterPaper(), usePrintLetter() (+51 more)

### Community 54 - "Community 54"
Cohesion: 0.08
Nodes (55): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+47 more)

### Community 55 - "Community 55"
Cohesion: 0.07
Nodes (57): applied(), approverMustPay(), at(), auto(), averageProcessingDays(), blank(), by(), canPay() (+49 more)

### Community 56 - "Community 56"
Cohesion: 0.08
Nodes (56): mayAskCancel(), workingDaysAfter(), seedDays(), cleanAuditFilters(), logCheck(), plusDays(), rangeText(), dayNumber() (+48 more)

### Community 57 - "Community 57"
Cohesion: 0.11
Nodes (56): celebrationsFor(), holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday() (+48 more)

### Community 58 - "Community 58"
Cohesion: 0.07
Nodes (53): slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label(), MessageRow() (+45 more)

### Community 59 - "Community 59"
Cohesion: 0.15
Nodes (54): dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy() (+46 more)

### Community 60 - "Community 60"
Cohesion: 0.08
Nodes (50): resetCompanyProfile(), copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES, mine() (+42 more)

### Community 61 - "Community 61"
Cohesion: 0.07
Nodes (51): assetFields(), depFields(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), date(), DATE_MAX (+43 more)

### Community 62 - "Community 62"
Cohesion: 0.08
Nodes (50): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+42 more)

### Community 63 - "Community 63"
Cohesion: 0.08
Nodes (43): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), useScrollLock() (+35 more)

### Community 64 - "Community 64"
Cohesion: 0.08
Nodes (45): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, waitingCount(), masterListOf(), APP_NAV (+37 more)

### Community 65 - "Community 65"
Cohesion: 0.09
Nodes (50): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), TallySettings(), DepartmentsMatched(), cancelsOf() (+42 more)

### Community 66 - "Community 66"
Cohesion: 0.10
Nodes (48): discardChanges(), discardHooks, isDirty(), listeners, setDirty(), subscribe(), useDirty(), cache (+40 more)

### Community 67 - "Community 67"
Cohesion: 0.12
Nodes (49): FeedbackSection(), GiveDialog(), KIND_DOM, Piece(), VIEWS, companyValues(), ABOUT_MAX, active() (+41 more)

### Community 68 - "Community 68"
Cohesion: 0.09
Nodes (40): Content(), ExitPlan(), Content(), EXIT_TONE, Exits(), ICON, LIVE, planUrl() (+32 more)

### Community 69 - "Community 69"
Cohesion: 0.15
Nodes (49): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+41 more)

### Community 70 - "Community 70"
Cohesion: 0.13
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 71 - "Community 71"
Cohesion: 0.09
Nodes (47): NotBuilt(), Reason(), ActionsCell(), B(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+39 more)

### Community 72 - "Community 72"
Cohesion: 0.13
Nodes (47): submit(), dayText(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build() (+39 more)

### Community 73 - "Community 73"
Cohesion: 0.06
Nodes (22): DEFAULT_ACCENT, ON_ACCENT_FALLBACK, drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS (+14 more)

### Community 74 - "Community 74"
Cohesion: 0.09
Nodes (46): ApplyLeave(), balanceOn(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), returnTo() (+38 more)

### Community 75 - "Community 75"
Cohesion: 0.11
Nodes (47): save(), fail(), mayChangeNovaSettings(), novaVoiceEnabled(), setNovaVoice(), active(), addAction(), addAgenda() (+39 more)

### Community 76 - "Community 76"
Cohesion: 0.10
Nodes (41): MAX_QTY, qtyHundredths(), ASSET_COLUMNS, assetApplyRow(), ASSETS_FORM, byName(), categoryOf(), STOCK_COLUMNS (+33 more)

### Community 77 - "Community 77"
Cohesion: 0.11
Nodes (45): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+37 more)

### Community 78 - "Community 78"
Cohesion: 0.09
Nodes (47): advanceVoucher(), amountText(), changesXml(), CLAIM_LEDGERS, claimItem(), claimVouchers(), deductionItem(), EARNING (+39 more)

### Community 79 - "Community 79"
Cohesion: 0.09
Nodes (45): celebrationFields(), useCelebrationBurst(), active(), celebratedKey(), celebratedOn(), celebrationProfile(), checkNote(), clean() (+37 more)

### Community 80 - "Community 80"
Cohesion: 0.09
Nodes (41): AreaPlot, DonutListPlot, lineLegend(), axisFormat(), group, inr(), inrCompact(), niceScale() (+33 more)

### Community 81 - "Community 81"
Cohesion: 0.08
Nodes (39): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+31 more)

### Community 82 - "Community 82"
Cohesion: 0.13
Nodes (45): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+37 more)

### Community 83 - "Community 83"
Cohesion: 0.10
Nodes (38): payNews(), setPref(), usePrefs(), PAGE, recNews(), wishNews(), initialsFrom(), RAIL (+30 more)

### Community 84 - "Community 84"
Cohesion: 0.09
Nodes (40): figuresOf(), lopOf(), parts(), slipsFor(), withNewEngine(), S, seedRecordPeople(), isMonth() (+32 more)

### Community 85 - "Community 85"
Cohesion: 0.13
Nodes (40): n(), perfNews(), perfNewsCount(), reviewsDue(), active(), addToList(), answer360(), ANSWER_COMMENT_MAX (+32 more)

### Community 86 - "Community 86"
Cohesion: 0.15
Nodes (41): viewOf(), bankFromIfsc(), IFSC_BANKS, hasPermission(), active(), allProfileChanges(), BANK_KEYS, bankTogether() (+33 more)

### Community 87 - "Community 87"
Cohesion: 0.12
Nodes (40): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+32 more)

### Community 88 - "Community 88"
Cohesion: 0.12
Nodes (39): actionWords(), Countdown(), NoticeCard(), NoticeCell(), NoticeKv(), NoticeLine(), NoticeNote(), reasonField (+31 more)

### Community 89 - "Community 89"
Cohesion: 0.11
Nodes (37): stamp(), dayWords(), FileField(), IMPORT_NOTE, ImportBlock(), LEDGER_COLUMNS, many(), MastersSheet() (+29 more)

### Community 90 - "Community 90"
Cohesion: 0.09
Nodes (36): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), CSV_COLS (+28 more)

### Community 91 - "Community 91"
Cohesion: 0.14
Nodes (40): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+32 more)

### Community 92 - "Community 92"
Cohesion: 0.12
Nodes (38): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+30 more)

### Community 93 - "Community 93"
Cohesion: 0.09
Nodes (37): CAP(), DAY_STATUS, DURATION, hours2(), iso(), isRecordModule(), monthsIn(), otColumns() (+29 more)

### Community 94 - "Community 94"
Cohesion: 0.09
Nodes (30): ApprovalWorkflows(), changeWords(), Content(), days(), value(), ChangePassword(), Password(), Designations (+22 more)

### Community 95 - "Community 95"
Cohesion: 0.08
Nodes (34): BulkAttendance(), Content(), IDS, MARK_WORDS, OUTCOME, plural(), RANK, ClaimExpense() (+26 more)

### Community 96 - "Community 96"
Cohesion: 0.11
Nodes (38): active(), allDelegations(), approvalRules(), cannotDecide(), clean(), copy(), covers(), delegateChoices() (+30 more)

### Community 97 - "Community 97"
Cohesion: 0.09
Nodes (28): active(), appCounts(), appOf(), box(), checkSettings(), clean(), connectApp(), connectedApp() (+20 more)

### Community 98 - "Community 98"
Cohesion: 0.13
Nodes (34): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+26 more)

### Community 99 - "Community 99"
Cohesion: 0.12
Nodes (32): BalanceCard(), Balances(), BAR, HEADS, historyColumns(), MyLeave(), waitingWords(), CancelWaitNote() (+24 more)

### Community 100 - "Community 100"
Cohesion: 0.13
Nodes (34): BUDGET_MAX, check(), closeRequisition(), decidedBy(), decidedRequisitions(), decideRequisition(), deptName(), DESCRIPTION_MAX (+26 more)

### Community 101 - "Community 101"
Cohesion: 0.17
Nodes (34): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+26 more)

### Community 102 - "Community 102"
Cohesion: 0.15
Nodes (32): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+24 more)

### Community 103 - "Community 103"
Cohesion: 0.14
Nodes (33): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+25 more)

### Community 104 - "Community 104"
Cohesion: 0.09
Nodes (33): clock, errorLine, grace, inBtn, lateMarks, lateNote, longDate(), modeInputs (+25 more)

### Community 105 - "Community 105"
Cohesion: 0.12
Nodes (32): RemindersCard(), active(), copy(), dateOf(), dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+24 more)

### Community 106 - "Community 106"
Cohesion: 0.18
Nodes (32): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), allAdvances() (+24 more)

### Community 107 - "Community 107"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 108 - "Community 108"
Cohesion: 0.17
Nodes (32): checkInChoices(), officeType(), active(), card(), clip(), dateFrom(), DAYS, done() (+24 more)

### Community 109 - "Community 109"
Cohesion: 0.20
Nodes (31): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+23 more)

### Community 110 - "Community 110"
Cohesion: 0.13
Nodes (25): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+17 more)

### Community 111 - "Community 111"
Cohesion: 0.14
Nodes (30): addRow(), application(), candidateFor(), candidatesFor(), duplicatesOf(), ENDED, linkOpening(), LIVE_OFFER (+22 more)

### Community 112 - "Community 112"
Cohesion: 0.14
Nodes (29): arrivals(), AXIS, chips(), chipsOrGap(), clockOf(), DAY, expectedAt(), filterDays() (+21 more)

### Community 113 - "Community 113"
Cohesion: 0.10
Nodes (26): ABOUT, RT3_GROUPS, find(), GROUP_DOM, INFO, PL1_NAV, POLICY_ICON, EVERYDAY (+18 more)

### Community 114 - "Community 114"
Cohesion: 0.12
Nodes (28): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+20 more)

### Community 115 - "Community 115"
Cohesion: 0.16
Nodes (30): getOffice(), cancelOffer(), CTC_MAX, decideOffer(), deptName(), issueOffer(), JOINER_STATE, joinerDrafts() (+22 more)

### Community 116 - "Community 116"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 117 - "Community 117"
Cohesion: 0.15
Nodes (25): subscribe(), EVENTS, IdleGuard(), LOGIN, getSession(), isSignedIn(), signOut(), currentPagePath() (+17 more)

### Community 118 - "Community 118"
Cohesion: 0.11
Nodes (23): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), Icon(), ROWS (+15 more)

### Community 119 - "Community 119"
Cohesion: 0.15
Nodes (26): getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy(), fail() (+18 more)

### Community 120 - "Community 120"
Cohesion: 0.18
Nodes (28): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+20 more)

### Community 121 - "Community 121"
Cohesion: 0.14
Nodes (28): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+20 more)

### Community 122 - "Community 122"
Cohesion: 0.19
Nodes (28): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+20 more)

### Community 123 - "Community 123"
Cohesion: 0.14
Nodes (22): NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES, canOpenPage(), PUBLIC_PAGES, buildOption(), closeIcon() (+14 more)

### Community 124 - "Community 124"
Cohesion: 0.22
Nodes (27): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+19 more)

### Community 125 - "Community 125"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 126 - "Community 126"
Cohesion: 0.19
Nodes (26): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), endTime(), hasBegun(), interviewsFor() (+18 more)

### Community 127 - "Community 127"
Cohesion: 0.13
Nodes (24): colsKey(), detachedRows(), drawnText(), isStatusCol(), Row(), slug(), TableDetached, tdClass() (+16 more)

### Community 128 - "Community 128"
Cohesion: 0.17
Nodes (21): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), Avatar(), initialsOf() (+13 more)

### Community 129 - "Community 129"
Cohesion: 0.17
Nodes (25): HR_KINDS, KIND_INFO, SLA_DEFAULTS, active(), copy(), currentRules(), defaultRules(), fail() (+17 more)

### Community 130 - "Community 130"
Cohesion: 0.16
Nodes (23): StatusPill(), ChangeForm(), Content(), dates(), PlaceRequest(), Requests(), TEMP_WORDS, ACK_VIEWS (+15 more)

### Community 131 - "Community 131"
Cohesion: 0.18
Nodes (24): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+16 more)

### Community 132 - "Community 132"
Cohesion: 0.17
Nodes (24): AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box(), cleanNumbers(), copy(), decideRecommendation(), fail() (+16 more)

### Community 133 - "Community 133"
Cohesion: 0.16
Nodes (24): cleanText(), apart(), cell(), compareRows(), count(), decodeTally(), ENTRIES, fromCsv() (+16 more)

### Community 134 - "Community 134"
Cohesion: 0.12
Nodes (24): balanceList, chainList, clearError(), currentDays(), durationSelect, FIELD, form, fromInput (+16 more)

### Community 135 - "Community 135"
Cohesion: 0.20
Nodes (19): DemoTools(), FestivalSettings(), nextDate(), NovaSettings(), label(), PayrollSettings(), SECTIONS, Settings() (+11 more)

### Community 136 - "Community 136"
Cohesion: 0.11
Nodes (21): ATT_REQUESTS, BULK_ATTENDANCE, ROSTER, ATT_ITEMS, ATT_PAGES, isAttPage(), mayOpenAttPage(), attentionItems() (+13 more)

### Community 137 - "Community 137"
Cohesion: 0.18
Nodes (22): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportContents() (+14 more)

### Community 138 - "Community 138"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 139 - "Community 139"
Cohesion: 0.16
Nodes (20): blank(), DelegationCard(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range() (+12 more)

### Community 140 - "Community 140"
Cohesion: 0.13
Nodes (19): choose(), hide(), keys(), show(), focusNext(), nativeOptions(), readOptions(), SEARCH_FROM (+11 more)

### Community 141 - "Community 141"
Cohesion: 0.15
Nodes (21): readChosen(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent() (+13 more)

### Community 142 - "Community 142"
Cohesion: 0.32
Nodes (22): check(), checkPerson(), moveStage(), change(), check(), checkCard(), log(), recordOutcome() (+14 more)

### Community 143 - "Community 143"
Cohesion: 0.13
Nodes (21): balanceTable, calendarCard, CAPPED, dayCell(), inView(), isOff(), month, outCard (+13 more)

### Community 144 - "Community 144"
Cohesion: 0.17
Nodes (16): COMPANY, companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+8 more)

### Community 145 - "Community 145"
Cohesion: 0.22
Nodes (20): dateValue(), moneyValue(), numberValue(), typedTable(), typeOf(), valueFor(), applyFilters(), cellText() (+12 more)

### Community 146 - "Community 146"
Cohesion: 0.21
Nodes (19): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+11 more)

### Community 147 - "Community 147"
Cohesion: 0.20
Nodes (19): panelChoices(), box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS, applicationOf() (+11 more)

### Community 148 - "Community 148"
Cohesion: 0.15
Nodes (13): idleMinutes(), active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords() (+5 more)

### Community 149 - "Community 149"
Cohesion: 0.23
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 150 - "Community 150"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 151 - "Community 151"
Cohesion: 0.12
Nodes (16): ALWAYS_SENSITIVE, BREAK_GLASS_MIN, canMove(), CHECKLIST, CHECKLIST_KEYS, DETAILS_MAX, NOTE_MAX, NOTE_MIN (+8 more)

### Community 152 - "Community 152"
Cohesion: 0.24
Nodes (16): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+8 more)

### Community 153 - "Community 153"
Cohesion: 0.27
Nodes (16): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+8 more)

### Community 154 - "Community 154"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 155 - "Community 155"
Cohesion: 0.21
Nodes (14): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+6 more)

### Community 156 - "Community 156"
Cohesion: 0.15
Nodes (9): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+1 more)

### Community 157 - "Community 157"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 158 - "Community 158"
Cohesion: 0.22
Nodes (14): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+6 more)

### Community 159 - "Community 159"
Cohesion: 0.20
Nodes (14): chipFor(), COMPANY_ROW, fail(), festivalDays(), festivalFor(), FESTIVALS, festivalThemes(), KNOWN (+6 more)

### Community 160 - "Community 160"
Cohesion: 0.25
Nodes (13): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, personKey(), read(), setWide() (+5 more)

### Community 161 - "Community 161"
Cohesion: 0.36
Nodes (13): scored(), applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openPositions(), SENT (+5 more)

### Community 162 - "Community 162"
Cohesion: 0.16
Nodes (13): BONUS_MAX, CLOSED_LABELS, DEFAULT_CRITERIA, LEVELS, MAX_CRITERIA, number(), problem(), RETENTION (+5 more)

### Community 163 - "Community 163"
Cohesion: 0.35
Nodes (11): initialsOf(), allIds(), initialOpen(), Mark(), Node(), OrgChart(), byName(), MAX_LEVELS (+3 more)

### Community 164 - "Community 164"
Cohesion: 0.17
Nodes (11): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED, ICON (+3 more)

### Community 165 - "Community 165"
Cohesion: 0.22
Nodes (12): ASK_VERB, HINGLISH, inLang(), PHRASES, RAISE_VERB, SAY, sentences(), toEnglish() (+4 more)

### Community 166 - "Community 166"
Cohesion: 0.26
Nodes (10): RESET_WORD, RESET_CONFIRM, KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything() (+2 more)

### Community 167 - "Community 167"
Cohesion: 0.33
Nodes (11): active(), empty(), lastNudgedAt(), markReminderRead(), mayNudge(), NUDGE_GAP_MIN, nudgeWait(), overdueNow() (+3 more)

### Community 168 - "Community 168"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 169 - "Community 169"
Cohesion: 0.31
Nodes (10): ColumnsButton(), ExportMenu(), Field(), FilterChips(), FiltersButton(), FORMATS, Icon(), SortControl() (+2 more)

### Community 170 - "Community 170"
Cohesion: 0.36
Nodes (10): getCurrentUser(), initRail(), close(), fit(), open(), inRail(), renderFooter(), renderProfile() (+2 more)

### Community 171 - "Community 171"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 172 - "Community 172"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 173 - "Community 173"
Cohesion: 0.24
Nodes (9): asTextFormula(), CSV_LIMITS, decodeText(), RFC-4180, protectCell(), quote(), RISKY_START, tooMany() (+1 more)

### Community 174 - "Community 174"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 175 - "Community 175"
Cohesion: 0.70
Nodes (4): itItem(), shiftItem(), waitingFor(), pendingOvertime()

### Community 176 - "Community 176"
Cohesion: 0.60
Nodes (4): allMail(), empty(), links, read()

### Community 177 - "Community 177"
Cohesion: 0.40
Nodes (3): POLICY_AREAS, areaFilter, PL1_DEFS

### Community 180 - "Community 180"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1625 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 40` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 33`, `Community 34`, `Community 36`, `Community 37`, `Community 39`, `Community 41`, `Community 42`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 62`, `Community 65`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 90`, `Community 91`, `Community 92`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 98`, `Community 99`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 108`, `Community 109`, `Community 111`, `Community 114`, `Community 115`, `Community 116`, `Community 119`, `Community 120`, `Community 121`, `Community 122`, `Community 124`, `Community 125`, `Community 126`, `Community 129`, `Community 130`, `Community 131`, `Community 132`, `Community 134`, `Community 135`, `Community 137`, `Community 138`, `Community 139`, `Community 143`, `Community 146`, `Community 147`, `Community 148`, `Community 150`, `Community 153`, `Community 155`, `Community 156`, `Community 158`, `Community 159`, `Community 167`, `Community 170`, `Community 172`, `Community 175`, `Community 177`?**
  _High betweenness centrality (0.109) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.0395537870285345 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 17` to `Community 4`, `Community 5`, `Community 11`, `Community 12`, `Community 18`, `Community 21`, `Community 25`, `Community 26`, `Community 27`, `Community 30`, `Community 33`, `Community 34`, `Community 37`, `Community 40`, `Community 42`, `Community 47`, `Community 49`, `Community 50`, `Community 52`, `Community 53`, `Community 55`, `Community 56`, `Community 59`, `Community 60`, `Community 65`, `Community 67`, `Community 69`, `Community 70`, `Community 72`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 79`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 96`, `Community 97`, `Community 98`, `Community 99`, `Community 100`, `Community 102`, `Community 103`, `Community 105`, `Community 106`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 114`, `Community 115`, `Community 119`, `Community 120`, `Community 121`, `Community 122`, `Community 124`, `Community 125`, `Community 126`, `Community 127`, `Community 129`, `Community 131`, `Community 132`, `Community 137`, `Community 138`, `Community 139`, `Community 142`, `Community 147`, `Community 148`, `Community 152`, `Community 153`, `Community 158`, `Community 159`, `Community 162`, `Community 167`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.020892151326933936 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 3` to `Community 0`, `Community 1`, `Community 2`, `Community 130`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 135`, `Community 8`, `Community 136`, `Community 139`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 10`, `Community 18`, `Community 17`, `Community 19`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 36`, `Community 38`, `Community 44`, `Community 46`, `Community 48`, `Community 50`, `Community 51`, `Community 57`, `Community 58`, `Community 62`, `Community 63`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 143`, `Community 81`, `Community 88`, `Community 89`, `Community 92`, `Community 94`, `Community 95`, `Community 99`, `Community 108`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.02869838163955811 - nodes in this community are weakly interconnected._