# Graph Report - officeos  (2026-12-25)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9085 nodes · 46165 edges · 177 communities (174 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 680 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 609 edges
2. `getUser()` - 592 edges
3. `useData()` - 474 edges
4. `logEvent()` - 384 edges
5. `formatDay()` - 380 edges
6. `useToast()` - 352 edges
7. `bump()` - 338 edges
8. `Card()` - 321 edges
9. `pageUrl()` - 291 edges
10. `save()` - 276 edges

## Surprising Connections (you probably didn't know these)
- `personName()` --calls--> `getUser()`  [EXTRACTED]
  app/src/ui/places.jsx → assets/js/data/store.js
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `monthYear()` --calls--> `monthName()`  [EXTRACTED]
  app/src/ui/leaveband.jsx → assets/js/ui/leave-view.js
- `people()` --calls--> `plural()`  [EXTRACTED]
  app/src/pages/SalaryStructure.jsx → assets/js/ui/leave-view.js
- `contextFor()` --indirect_call--> `can()`  [INFERRED]
  app/src/nova/Nova.jsx → assets/js/core/rbac.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (177 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (239): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), defaultMonth(), DOW (+231 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (207): DeltaChip(), PersonCell(), Spark(), StatCard(), StatStrip(), ChartCard(), AreaPlot, BarPlot (+199 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (206): Reason(), ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+198 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (197): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+189 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (200): Badge(), Stepper(), ASSET_FLOW, CORRECTION_FLOW, DecisionButtons(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW (+192 more)

### Community 5 - "Community 5"
Cohesion: 0.02
Nodes (196): statusPillEl(), row(), recentRow(), buildRow(), leaveRow(), logRow(), ASIDE, byId() (+188 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (151): ICON, Icon(), ARROW, HeroCard(), KpiCard(), linePath(), PageHeader(), useCan() (+143 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (143): CHIP_ARROW, EmptyState(), Icon(), Ring(), Person(), Card(), Pill(), useData() (+135 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (154): statusRank(), leaveWhat(), requestName(), BalanceCard(), Balances(), BAR, HEADS, historyColumns() (+146 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (145): ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, ASSET_TYPES, CATEGORY_KEYS, changeFor(), CONDITION_KEYS, LOCATION_KEYS (+137 more)

### Community 10 - "Community 10"
Cohesion: 0.03
Nodes (120): movementEvent(), ok, NAV, OTHER_PAGES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel(), getSession() (+112 more)

### Community 11 - "Community 11"
Cohesion: 0.05
Nodes (126): ArrearsCard(), ArrearsTab(), SKIPPED, advanceSource(), change(), heldFor(), instalmentFor(), instalmentsFor() (+118 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (115): anotherSessionProblem(), applyCorrection(), asOpened(), checkAgainstRecord(), checkIn(), checkInPlan(), checkInRefusal(), checkInWindow() (+107 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (101): DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS, rangeFor() (+93 more)

### Community 14 - "Community 14"
Cohesion: 0.05
Nodes (106): correctionContext(), NIGHT_WINDOW_MAX, nightCheckOutJudge(), nightFixHours(), nightFixWindow(), setNightFixHours(), setNightFixWindow(), shiftOn() (+98 more)

### Community 15 - "Community 15"
Cohesion: 0.06
Nodes (95): Segmented(), PersonSub(), Application(), Candidate(), Content(), DONE, LIVE_OFFER, DOM (+87 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (103): NO_DATA, asFields(), asForm(), BLANK, MON_FIRST, NUM, ShiftForm(), Shifts() (+95 more)

### Community 17 - "Community 17"
Cohesion: 0.04
Nodes (100): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), Kv(), CloseIcon(), DISCARD, focusables() (+92 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (103): datesOf(), extraOfficesStart(), LIVE, localDay(), MyPlacesCard(), personName(), PLACE_FLOW, placeRows() (+95 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (91): createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay(), employmentPeriod(), joinsOn(), SEEDED (+83 more)

### Community 20 - "Community 20"
Cohesion: 0.04
Nodes (92): CATEGORY_KEYS, chainFor(), EXPENSE_POLICY, firstStage(), needsReceipt(), nextStage(), STAGES, applied() (+84 more)

### Community 21 - "Community 21"
Cohesion: 0.07
Nodes (89): decider(), noteFree(), useDecision(), approve(), submit(), VISIT_FLOW, VISIT_LOCATION_FLOW, Content() (+81 more)

### Community 22 - "Community 22"
Cohesion: 0.10
Nodes (92): dashCounts(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+84 more)

### Community 23 - "Community 23"
Cohesion: 0.05
Nodes (88): figuresOf(), lopOf(), parts(), runRows(), withNewEngine(), monthlyRuns(), alertText(), approverNames() (+80 more)

### Community 24 - "Community 24"
Cohesion: 0.08
Nodes (89): MyGoals(), bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), GoalRow() (+81 more)

### Community 25 - "Community 25"
Cohesion: 0.04
Nodes (76): Roster(), ATT_REQUESTS, BULK_ATTENDANCE, MASTER_DATA, RATES_RULES, ROSTER, WORKFLOWS, AD1_ITEMS (+68 more)

### Community 26 - "Community 26"
Cohesion: 0.09
Nodes (80): byDue(), Content(), dueWords(), MyTodo(), QuickAdd(), Row(), sectionOf(), SECTIONS (+72 more)

### Community 27 - "Community 27"
Cohesion: 0.06
Nodes (72): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), dayProblem() (+64 more)

### Community 28 - "Community 28"
Cohesion: 0.08
Nodes (72): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+64 more)

### Community 29 - "Community 29"
Cohesion: 0.07
Nodes (42): git(), audit_kinds(), check(), files(), probe(), read(), scan(), helper_keys() (+34 more)

### Community 30 - "Community 30"
Cohesion: 0.09
Nodes (69): settlementUrl(), DOM, EncashCard(), GratuityYearsCard(), PlanSettlement(), SettlementsTab(), exitPlanRecord(), copy() (+61 more)

### Community 31 - "Community 31"
Cohesion: 0.06
Nodes (65): PAGE, AUTH_PAGES, PORTED, ALL_PAGES, ATTENDANCE_SOURCES, BUDGETS, CALENDAR, CANDIDATE (+57 more)

### Community 32 - "Community 32"
Cohesion: 0.10
Nodes (72): active(), addAsset(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned(), assignmentHistory() (+64 more)

### Community 33 - "Community 33"
Cohesion: 0.08
Nodes (70): COURSE_CATEGORIES, ABOUT, active(), addEntry(), applyImport(), audit(), BAND_MAX, can() (+62 more)

### Community 34 - "Community 34"
Cohesion: 0.06
Nodes (66): badgeOf(), NotBuilt(), showEmployerBox(), slipsFor(), slipTotals(), amount(), approved(), financialYear() (+58 more)

### Community 35 - "Community 35"
Cohesion: 0.07
Nodes (69): newest(), oldest(), read(), when(), fixView(), active(), BULK_LEAVE_TYPES, BULK_MARKS (+61 more)

### Community 36 - "Community 36"
Cohesion: 0.10
Nodes (67): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+59 more)

### Community 37 - "Community 37"
Cohesion: 0.07
Nodes (57): getVersion(), listeners, subscribe(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls() (+49 more)

### Community 38 - "Community 38"
Cohesion: 0.06
Nodes (65): allAssetRequests(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys(), PASSED, render() (+57 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (61): viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD (+53 more)

### Community 40 - "Community 40"
Cohesion: 0.07
Nodes (62): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+54 more)

### Community 41 - "Community 41"
Cohesion: 0.09
Nodes (63): addRow(), application(), candidateFor(), candidatesFor(), check(), checkPerson(), duplicatesOf(), ENDED (+55 more)

### Community 42 - "Community 42"
Cohesion: 0.09
Nodes (64): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+56 more)

### Community 43 - "Community 43"
Cohesion: 0.07
Nodes (61): blank(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+53 more)

### Community 44 - "Community 44"
Cohesion: 0.07
Nodes (57): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+49 more)

### Community 45 - "Community 45"
Cohesion: 0.12
Nodes (60): RKEY(), LAST, ResignationCard(), TONE, save(), assetsHeldBy(), logEvent(), applyDueExits() (+52 more)

### Community 46 - "Community 46"
Cohesion: 0.09
Nodes (58): saveEvent(), DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, active(), badText() (+50 more)

### Community 47 - "Community 47"
Cohesion: 0.06
Nodes (57): setPref(), usePrefs(), recNews(), wishNews(), SearchOpener(), SIGN_OUT_ICON, applyTheme(), Bell() (+49 more)

### Community 48 - "Community 48"
Cohesion: 0.06
Nodes (59): ATTENDANCE_RULES, clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs (+51 more)

### Community 49 - "Community 49"
Cohesion: 0.07
Nodes (54): CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), orDash(), PLACEHOLDER, profileOf() (+46 more)

### Community 50 - "Community 50"
Cohesion: 0.09
Nodes (57): BANNER, CelebrationBanner(), CelebrationPrefs(), CelebrationsCard(), clock(), Confetti(), Face(), first() (+49 more)

### Community 51 - "Community 51"
Cohesion: 0.06
Nodes (50): TEAM_ATTENDANCE, TONE_DOM, Attention(), clock12(), firstName(), greetingFor(), Hero(), Icon() (+42 more)

### Community 52 - "Community 52"
Cohesion: 0.12
Nodes (54): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+46 more)

### Community 53 - "Community 53"
Cohesion: 0.08
Nodes (45): COMPANY, companyInitial(), signInAs(), BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER (+37 more)

### Community 54 - "Community 54"
Cohesion: 0.12
Nodes (53): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+45 more)

### Community 55 - "Community 55"
Cohesion: 0.09
Nodes (49): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+41 more)

### Community 56 - "Community 56"
Cohesion: 0.07
Nodes (45): NO_DATA, FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace(), metres(), PLACE_ICON (+37 more)

### Community 57 - "Community 57"
Cohesion: 0.08
Nodes (42): APP_ALSO, routeAccess(), PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage(), AutoBackLink() (+34 more)

### Community 58 - "Community 58"
Cohesion: 0.09
Nodes (49): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+41 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (49): planTaskItem(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy() (+41 more)

### Community 60 - "Community 60"
Cohesion: 0.05
Nodes (47): assetActions(), registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES (+39 more)

### Community 61 - "Community 61"
Cohesion: 0.13
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 62 - "Community 62"
Cohesion: 0.09
Nodes (40): recoveryRowsOf(), active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow() (+32 more)

### Community 63 - "Community 63"
Cohesion: 0.07
Nodes (41): initialsOf(), BulkAttendance(), Content(), IDS, MARK_WORDS, OUTCOME, plural(), RANK (+33 more)

### Community 64 - "Community 64"
Cohesion: 0.12
Nodes (45): Content(), ICON, PayrollInputs(), TABS, RecommendedBonuses(), advancePast(), AdvancesPayTab(), BonusesTab() (+37 more)

### Community 65 - "Community 65"
Cohesion: 0.07
Nodes (39): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, ROLE_KEYS, ROLES (+31 more)

### Community 66 - "Community 66"
Cohesion: 0.09
Nodes (48): idNo(), netOfClaim(), cancelsOf(), checkLedgers(), cleanName(), fingerprint(), isBalanced(), isObj() (+40 more)

### Community 67 - "Community 67"
Cohesion: 0.10
Nodes (42): MAX_QTY, qtyHundredths(), employmentState(), ASSET_COLUMNS, assetApplyRow(), ASSETS_FORM, byName(), categoryOf() (+34 more)

### Community 68 - "Community 68"
Cohesion: 0.11
Nodes (46): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays(), box() (+38 more)

### Community 69 - "Community 69"
Cohesion: 0.11
Nodes (44): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+36 more)

### Community 70 - "Community 70"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 71 - "Community 71"
Cohesion: 0.10
Nodes (42): itItem(), ox1Waiting(), shiftItem(), waitingCount(), waitingFor(), CycleLine(), personUrl(), ProfileGoals() (+34 more)

### Community 72 - "Community 72"
Cohesion: 0.11
Nodes (44): box, companyValues(), ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest() (+36 more)

### Community 73 - "Community 73"
Cohesion: 0.09
Nodes (39): recentPages(), OfficeMark(), initialsFrom(), inRail(), RAIL, cache, listeners, memory (+31 more)

### Community 74 - "Community 74"
Cohesion: 0.07
Nodes (43): isPeoplePage(), mayOpenPeoplePage(), PEOPLE_PAGE_ITEMS, PEOPLE_PAGES, BellReminders(), oneOnOnesDue(), active(), copy() (+35 more)

### Community 75 - "Community 75"
Cohesion: 0.13
Nodes (43): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), change(), check(), endTime() (+35 more)

### Community 76 - "Community 76"
Cohesion: 0.11
Nodes (40): ICON, more(), PayDialog(), STATE_DOM, clean(), isMonth(), peopleOf(), approvedRun() (+32 more)

### Community 77 - "Community 77"
Cohesion: 0.14
Nodes (43): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+35 more)

### Community 78 - "Community 78"
Cohesion: 0.12
Nodes (43): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+35 more)

### Community 79 - "Community 79"
Cohesion: 0.10
Nodes (42): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), resetCompOff(), resetCompanyProfile() (+34 more)

### Community 80 - "Community 80"
Cohesion: 0.12
Nodes (39): actionWords(), Countdown(), NoticeCard(), NoticeCell(), NoticeKv(), NoticeLine(), NoticeNote(), reasonField (+31 more)

### Community 81 - "Community 81"
Cohesion: 0.12
Nodes (41): active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS, cadenceOf() (+33 more)

### Community 82 - "Community 82"
Cohesion: 0.11
Nodes (37): useMedia(), cache, closeAllTabs(), closeOtherTabs(), closeTab(), emit(), homeTab(), Icon() (+29 more)

### Community 83 - "Community 83"
Cohesion: 0.13
Nodes (39): datesOf(), tripDetails(), tripItem(), tripRows(), approvedOf(), claimedOf(), cityTier(), active() (+31 more)

### Community 84 - "Community 84"
Cohesion: 0.09
Nodes (35): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+27 more)

### Community 85 - "Community 85"
Cohesion: 0.18
Nodes (39): FundCard(), custodian(), active(), allVouchers(), askIfLow(), askTopup(), balanceOf(), bookOf() (+31 more)

### Community 86 - "Community 86"
Cohesion: 0.14
Nodes (39): hrRoute(), acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan() (+31 more)

### Community 87 - "Community 87"
Cohesion: 0.08
Nodes (32): FAQ, Help(), Helped(), ANNOUNCEMENTS, EXPORT_DATA, HELP, IMPORT_EMPLOYEES, IT_DASHBOARD (+24 more)

### Community 88 - "Community 88"
Cohesion: 0.12
Nodes (37): allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey(), box, breakdown(), card() (+29 more)

### Community 89 - "Community 89"
Cohesion: 0.14
Nodes (31): ConnectedApp(), Content(), Settings(), AREAS, ConnectedApps(), Content(), dayOf(), STATE_TONE (+23 more)

### Community 90 - "Community 90"
Cohesion: 0.17
Nodes (35): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), choicesFor() (+27 more)

### Community 91 - "Community 91"
Cohesion: 0.09
Nodes (36): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+28 more)

### Community 92 - "Community 92"
Cohesion: 0.13
Nodes (33): axisFormat(), group, inr(), inrCompact(), niceScale(), one, sign(), upTo1 (+25 more)

### Community 93 - "Community 93"
Cohesion: 0.14
Nodes (33): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+25 more)

### Community 94 - "Community 94"
Cohesion: 0.12
Nodes (28): BLANK, Content(), HelpdeskQueue(), ICON, opts(), bytesOf(), Content(), SalaryLine() (+20 more)

### Community 95 - "Community 95"
Cohesion: 0.09
Nodes (29): ABOUT, POLICIES, RT3_GROUPS, find(), GROUP_DOM, INFO, PL1_NAV, POLICY_ICON (+21 more)

### Community 96 - "Community 96"
Cohesion: 0.17
Nodes (33): getOffice(), answerOffer(), cancelOffer(), CTC_MAX, decideOffer(), deptName(), issueOffer(), JOINER_STATE (+25 more)

### Community 97 - "Community 97"
Cohesion: 0.13
Nodes (33): advanceVoucher(), amountText(), CLAIM_LEDGERS, claimItem(), claimVouchers(), cleanText(), deductionItem(), EARNING (+25 more)

### Community 98 - "Community 98"
Cohesion: 0.13
Nodes (31): n(), perfNews(), perfNewsCount(), plansToAcknowledge(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements() (+23 more)

### Community 99 - "Community 99"
Cohesion: 0.17
Nodes (30): AssetAssignment(), ITEMS, tagLink(), WARRANTY_DAYS, Inventory(), List(), PAGE, WARRANTY_OPTIONS (+22 more)

### Community 100 - "Community 100"
Cohesion: 0.12
Nodes (26): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+18 more)

### Community 101 - "Community 101"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 102 - "Community 102"
Cohesion: 0.17
Nodes (32): checkInChoices(), officeType(), active(), card(), clip(), dateFrom(), DAYS, done() (+24 more)

### Community 103 - "Community 103"
Cohesion: 0.20
Nodes (31): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+23 more)

### Community 104 - "Community 104"
Cohesion: 0.13
Nodes (30): PLAN_STATUS, paymentMonths(), openingScope(), catalogSettings(), groupLabel(), isDisabled(), textList(), active() (+22 more)

### Community 105 - "Community 105"
Cohesion: 0.13
Nodes (32): BUDGET_MAX, check(), decidedBy(), decidedRequisitions(), decideRequisition(), deleteDraft(), deptName(), DESCRIPTION_MAX (+24 more)

### Community 106 - "Community 106"
Cohesion: 0.12
Nodes (28): Tabs(), StatusPill(), AttendanceRequests(), Content(), ChangeForm(), Content(), dates(), PlaceRequest() (+20 more)

### Community 107 - "Community 107"
Cohesion: 0.07
Nodes (27): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+19 more)

### Community 108 - "Community 108"
Cohesion: 0.15
Nodes (28): getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy(), fail() (+20 more)

### Community 109 - "Community 109"
Cohesion: 0.20
Nodes (29): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), allAdvances() (+21 more)

### Community 110 - "Community 110"
Cohesion: 0.13
Nodes (27): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+19 more)

### Community 111 - "Community 111"
Cohesion: 0.18
Nodes (29): allPacks(), box(), copy(), current(), editedPacks(), empty(), fail(), isWhole() (+21 more)

### Community 112 - "Community 112"
Cohesion: 0.13
Nodes (25): colsKey(), detachedRows(), drawnText(), Row(), slug(), TableDetached, tdClass(), text() (+17 more)

### Community 113 - "Community 113"
Cohesion: 0.16
Nodes (26): KIND_INFO, empty(), read(), active(), copy(), currentRules(), defaultRules(), fail() (+18 more)

### Community 114 - "Community 114"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 115 - "Community 115"
Cohesion: 0.22
Nodes (27): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+19 more)

### Community 116 - "Community 116"
Cohesion: 0.10
Nodes (8): initScrollHints(), edges(), revealPicked(), scan(), startTabStrips(), wire(), wired, ToastProvider()

### Community 117 - "Community 117"
Cohesion: 0.17
Nodes (26): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), cleanAuditFilters() (+18 more)

### Community 118 - "Community 118"
Cohesion: 0.15
Nodes (26): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+18 more)

### Community 119 - "Community 119"
Cohesion: 0.17
Nodes (25): isStatusCol(), useTableFilters(), dateValue(), moneyValue(), numberValue(), typedTable(), typeOf(), valueFor() (+17 more)

### Community 120 - "Community 120"
Cohesion: 0.19
Nodes (24): Content(), GroupNames(), ReportCatalog(), whoWords(), allEvents(), active(), CATALOG_KINDS, catalogFor() (+16 more)

### Community 121 - "Community 121"
Cohesion: 0.18
Nodes (25): depFields(), money(), percent(), anniversary(), dayNo(), depreciation(), disposalFigures(), engine() (+17 more)

### Community 122 - "Community 122"
Cohesion: 0.12
Nodes (24): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), quote(), toCsv(), tooMany(), utf8() (+16 more)

### Community 123 - "Community 123"
Cohesion: 0.21
Nodes (22): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+14 more)

### Community 124 - "Community 124"
Cohesion: 0.11
Nodes (21): text(), ALWAYS_SENSITIVE, BREAK_GLASS_MIN, CHECKLIST, CHECKLIST_KEYS, detailsCheck(), dueAtFor(), executionRefusal() (+13 more)

### Community 125 - "Community 125"
Cohesion: 0.21
Nodes (21): audiencePeople(), audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box (+13 more)

### Community 126 - "Community 126"
Cohesion: 0.16
Nodes (22): active(), box(), calendarItems(), calendarPeople(), calendarScopes(), dates(), fail(), isApprover() (+14 more)

### Community 127 - "Community 127"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 128 - "Community 128"
Cohesion: 0.22
Nodes (16): PRODUCT, FestivalSettings(), nextDate(), NovaSettings(), Settings(), T1_COLUMNS, T1_ROWS(), AboutApp() (+8 more)

### Community 129 - "Community 129"
Cohesion: 0.13
Nodes (20): openingAdjust(), account(), admin(), EDITABLE, entry(), fail(), FLAT_POLICY, halfDown() (+12 more)

### Community 130 - "Community 130"
Cohesion: 0.23
Nodes (19): paymentUrl(), payNews(), active(), BELL_MODES, bellMode(), bellOn(), companyOn(), eventOf() (+11 more)

### Community 131 - "Community 131"
Cohesion: 0.16
Nodes (20): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+12 more)

### Community 132 - "Community 132"
Cohesion: 0.21
Nodes (19): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+11 more)

### Community 133 - "Community 133"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 134 - "Community 134"
Cohesion: 0.22
Nodes (18): protectCell(), attr(), colName(), colOf(), dec(), directory(), ENT, esc() (+10 more)

### Community 135 - "Community 135"
Cohesion: 0.12
Nodes (15): BAND_LABEL, LEAVE_BANDS, POLICY_TYPES, activeUsers(), byMonth(), dateFilters, deptName(), FILES (+7 more)

### Community 136 - "Community 136"
Cohesion: 0.20
Nodes (16): dayWords(), inrPaise(), LINE_COLUMNS, many(), Period(), RECON_COLUMNS, Sheet(), STATE_TONE (+8 more)

### Community 137 - "Community 137"
Cohesion: 0.22
Nodes (17): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+9 more)

### Community 138 - "Community 138"
Cohesion: 0.22
Nodes (17): admin(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail(), lateHalfDays() (+9 more)

### Community 139 - "Community 139"
Cohesion: 0.20
Nodes (12): ChangePassword(), Password(), Designations, ROLE_ORDER, Icon(), RolesList(), ROWS, APPEARANCE (+4 more)

### Community 140 - "Community 140"
Cohesion: 0.16
Nodes (12): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+4 more)

### Community 141 - "Community 141"
Cohesion: 0.27
Nodes (16): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+8 more)

### Community 142 - "Community 142"
Cohesion: 0.21
Nodes (15): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+7 more)

### Community 143 - "Community 143"
Cohesion: 0.26
Nodes (14): ADDABLE, Content(), day(), GROUPS, ImportDialog(), linkOf(), ListPanel(), Lists() (+6 more)

### Community 144 - "Community 144"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 145 - "Community 145"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 146 - "Community 146"
Cohesion: 0.27
Nodes (14): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+6 more)

### Community 147 - "Community 147"
Cohesion: 0.18
Nodes (15): ASK_VERB, HINGLISH, inLang(), novaLang(), PHRASES, RAISE_VERB, SAY, sentences() (+7 more)

### Community 148 - "Community 148"
Cohesion: 0.15
Nodes (9): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+1 more)

### Community 149 - "Community 149"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 150 - "Community 150"
Cohesion: 0.22
Nodes (14): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+6 more)

### Community 151 - "Community 151"
Cohesion: 0.20
Nodes (14): chipFor(), COMPANY_ROW, fail(), festivalDays(), festivalFor(), FESTIVALS, festivalThemes(), KNOWN (+6 more)

### Community 152 - "Community 152"
Cohesion: 0.17
Nodes (11): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED, ICON (+3 more)

### Community 153 - "Community 153"
Cohesion: 0.26
Nodes (12): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, read(), setWide(), storedChoice() (+4 more)

### Community 154 - "Community 154"
Cohesion: 0.29
Nodes (9): ApprovalWorkflows(), changeWords(), Content(), days(), value(), Content(), MyNotifications(), EventRow() (+1 more)

### Community 155 - "Community 155"
Cohesion: 0.32
Nodes (12): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+4 more)

### Community 156 - "Community 156"
Cohesion: 0.23
Nodes (12): LIST_KEYS, maySeedPack(), bare(), buildSeedPack(), checkSeedPack(), countsOf(), DROP, FORBIDDEN (+4 more)

### Community 157 - "Community 157"
Cohesion: 0.41
Nodes (12): applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openPositions(), SENT, sourceQuality() (+4 more)

### Community 158 - "Community 158"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 159 - "Community 159"
Cohesion: 0.44
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 160 - "Community 160"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 161 - "Community 161"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 162 - "Community 162"
Cohesion: 0.24
Nodes (8): NotPorted(), Rebuilding(), pageElement(), router, APP_OTHER_PAGES, BASE_NAV, isPlaceholder(), PLACEHOLDER_PAGES

### Community 163 - "Community 163"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 164 - "Community 164"
Cohesion: 0.47
Nodes (9): active(), copy(), deleteView(), fail(), MAX_NAME, read(), reportOf(), saveView() (+1 more)

### Community 165 - "Community 165"
Cohesion: 0.33
Nodes (10): changesXml(), entryXml(), envelope(), flag(), ledgersXml(), tag(), tagDate(), vouchersXml() (+2 more)

### Community 166 - "Community 166"
Cohesion: 0.36
Nodes (7): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS, N_PATH

### Community 167 - "Community 167"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 168 - "Community 168"
Cohesion: 0.28
Nodes (7): EMPLOYMENT_SAMPLE, EMPLOYMENT_TYPES, employmentKind(), clean(), dataQuality(), mayOpenQualityReport(), SECTIONS

### Community 169 - "Community 169"
Cohesion: 0.39
Nodes (7): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), store

### Community 170 - "Community 170"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 171 - "Community 171"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 172 - "Community 172"
Cohesion: 0.60
Nodes (6): cellText(), csvText(), exportTableAsCsv(), isDataColumn(), isHidden(), personParts()

### Community 175 - "Community 175"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1537 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 0` to `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 26`, `Community 27`, `Community 28`, `Community 30`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 41`, `Community 42`, `Community 43`, `Community 45`, `Community 46`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 80`, `Community 81`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 89`, `Community 90`, `Community 91`, `Community 93`, `Community 98`, `Community 102`, `Community 103`, `Community 104`, `Community 106`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 113`, `Community 114`, `Community 115`, `Community 117`, `Community 118`, `Community 120`, `Community 122`, `Community 123`, `Community 124`, `Community 126`, `Community 127`, `Community 128`, `Community 129`, `Community 130`, `Community 132`, `Community 138`, `Community 140`, `Community 141`, `Community 142`, `Community 146`, `Community 148`, `Community 150`, `Community 151`, `Community 154`, `Community 155`, `Community 160`, `Community 164`, `Community 168`?**
  _High betweenness centrality (0.097) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.02243433852140078 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 4` to `Community 128`, `Community 1`, `Community 0`, `Community 3`, `Community 2`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 136`, `Community 10`, `Community 9`, `Community 13`, `Community 15`, `Community 144`, `Community 17`, `Community 16`, `Community 18`, `Community 20`, `Community 21`, `Community 23`, `Community 24`, `Community 26`, `Community 154`, `Community 28`, `Community 30`, `Community 34`, `Community 35`, `Community 37`, `Community 38`, `Community 43`, `Community 45`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 53`, `Community 54`, `Community 56`, `Community 58`, `Community 61`, `Community 63`, `Community 64`, `Community 71`, `Community 76`, `Community 80`, `Community 83`, `Community 84`, `Community 85`, `Community 87`, `Community 91`, `Community 94`, `Community 99`, `Community 102`, `Community 106`, `Community 107`, `Community 120`, `Community 123`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.027795709132333396 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 45` to `Community 11`, `Community 13`, `Community 16`, `Community 18`, `Community 21`, `Community 22`, `Community 24`, `Community 26`, `Community 27`, `Community 30`, `Community 32`, `Community 33`, `Community 35`, `Community 36`, `Community 39`, `Community 41`, `Community 42`, `Community 43`, `Community 46`, `Community 49`, `Community 50`, `Community 52`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 83`, `Community 85`, `Community 86`, `Community 88`, `Community 89`, `Community 90`, `Community 96`, `Community 98`, `Community 100`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 113`, `Community 114`, `Community 115`, `Community 117`, `Community 118`, `Community 120`, `Community 122`, `Community 125`, `Community 126`, `Community 127`, `Community 130`, `Community 137`, `Community 140`, `Community 141`, `Community 150`, `Community 151`, `Community 156`, `Community 164`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.020197449609214314 - nodes in this community are weakly interconnected._