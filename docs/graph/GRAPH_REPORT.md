# Graph Report - officeos  (2026-12-31)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9482 nodes · 48376 edges · 187 communities (183 shown, 4 thin omitted)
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
- Community 185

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
- `box()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/exit-recovery.js → app/src/shell/navFolds.js
- `linkItem()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/exit-recovery.js → app/src/shell/navFolds.js
- `markAsset()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/exit-recovery.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/DashFrame.jsx`
- 2-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/AdminHome.jsx`
- 2-file cycle: `app/src/ui/tally-import.jsx -> app/src/ui/tally.jsx -> app/src/ui/tally-import.jsx`
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/AdminHome.jsx`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (187 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (233): Badge(), CHIP_ARROW, Icon(), NO_DATA, NotBuilt(), Ring(), DateRange(), DownloadMenu() (+225 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (245): movementEvent(), summaryOfDays(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), expenseSpendChart(), headcountChart() (+237 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (237): DeltaChip(), PersonCell(), Spark(), StatCard(), StatStrip(), statusPillEl(), decisionNotices(), IT_TAB (+229 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (189): described(), Field(), Input(), Select(), TextArea(), Modal(), bump(), useSession() (+181 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (177): HeatGrid(), levelOf(), NO_DATA, cleanId(), CORRECTION_FLOW, TableDetached, AWAY_DEFAULT_M, AWAY_LABEL (+169 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (182): DecisionButtons(), LEAVE_FLOW, chainEvents(), activityNodes(), activityText(), CardTitle(), emptyRow(), flaggedSince() (+174 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (148): initialsOf(), PAGE, NotPorted(), AttendanceRequests(), Content(), BulkAttendance(), Content(), IDS (+140 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (133): Application(), Candidate(), Content(), DONE, LIVE_OFFER, DOM, MyOpenings(), Openings() (+125 more)

### Community 8 - "Community 8"
Cohesion: 0.06
Nodes (134): EmptyState(), Segmented(), Card(), Pill(), useData(), Engagement(), TABS, Content() (+126 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (131): ICON, ITEM_DOM, months(), PF_DOM, PROPOSAL, advanceSource(), change(), heldFor() (+123 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (109): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), useScrollLock() (+101 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (126): decider(), useDecision(), approve(), submit(), Actions(), BADGE, claimsText(), EMPTY (+118 more)

### Community 12 - "Community 12"
Cohesion: 0.04
Nodes (110): ActionsCell(), changesAtOnce(), editBlocked(), APP_ALSO, HD1_PAGES, signedIn(), mayOpenTeamTasks(), TASK_PAGES (+102 more)

### Community 13 - "Community 13"
Cohesion: 0.03
Nodes (118): applyPermissions(), allVendors(), VENDOR_STATUS_KEYS, proposalDecidersFor(), clearError(), form, showError(), activeInput (+110 more)

### Community 14 - "Community 14"
Cohesion: 0.07
Nodes (122): itDeskNumbers(), dashCounts(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS (+114 more)

### Community 15 - "Community 15"
Cohesion: 0.06
Nodes (114): itItem(), ox1Waiting(), shiftItem(), RKEY(), spread(), LAST, ResignationCard(), TONE (+106 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (106): ChartCard(), monthSpan(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, approvalItems(), assetWhat() (+98 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (104): datesOf(), extraOfficesStart(), LIVE, localDay(), MyPlacesCard(), personName(), PLACE_FLOW, placeRows() (+96 more)

### Community 18 - "Community 18"
Cohesion: 0.04
Nodes (95): badgeOf(), Reason(), useConfirm(), Kv(), ACTION, askWhom(), ChangeForm(), Content() (+87 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (102): skipMonth(), hrRoute(), S, seedRecordPeople(), noticeActions(), badReason(), clean(), copy() (+94 more)

### Community 20 - "Community 20"
Cohesion: 0.04
Nodes (84): ATT_REQUESTS, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, ROSTER, WORKFLOWS (+76 more)

### Community 21 - "Community 21"
Cohesion: 0.05
Nodes (89): mondayOf(), MONTHS, offToday(), personDay(), personDays(), viewerScope(), WEEKDAY, Cell() (+81 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (86): COMPANY, companyInitial(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf() (+78 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (87): skippedEntry(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain (+79 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (86): G, LINKS, seedDesignationGrades(), seedGrades(), seedNoticeByGrade(), ABOUT, active(), addEntry() (+78 more)

### Community 25 - "Community 25"
Cohesion: 0.05
Nodes (79): colsKey(), useColumnChoice(), KEY(), load(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk() (+71 more)

### Community 26 - "Community 26"
Cohesion: 0.05
Nodes (82): showEmployerBox(), departmentName(), initialsFrom(), orDash(), profileOf(), approved(), listed(), missingMonthText() (+74 more)

### Community 27 - "Community 27"
Cohesion: 0.08
Nodes (81): VISIT_FLOW, VISIT_LOCATION_FLOW, STATUS_OPTIONS, Content(), link(), NONE, TeamVisits(), ACTION_WORDS (+73 more)

### Community 28 - "Community 28"
Cohesion: 0.06
Nodes (79): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+71 more)

### Community 29 - "Community 29"
Cohesion: 0.05
Nodes (65): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+57 more)

### Community 30 - "Community 30"
Cohesion: 0.07
Nodes (80): ALSO_FOR_MANAGERS, ROUTES, actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering() (+72 more)

### Community 31 - "Community 31"
Cohesion: 0.06
Nodes (74): people(), allAssetRequests(), salaryProposals(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys() (+66 more)

### Community 32 - "Community 32"
Cohesion: 0.07
Nodes (42): git(), audit_kinds(), check(), files(), probe(), read(), scan(), helper_keys() (+34 more)

### Community 33 - "Community 33"
Cohesion: 0.09
Nodes (77): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsHeldBy() (+69 more)

### Community 34 - "Community 34"
Cohesion: 0.09
Nodes (75): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+67 more)

### Community 35 - "Community 35"
Cohesion: 0.05
Nodes (70): ASSET_FLOW, EXPENSE_FLOW, IT_FLOW, LOCATION_FLOW, noteFree(), OVERRIDE_FLOW, OVERTIME_FLOW, PROFILE_FLOW (+62 more)

### Community 36 - "Community 36"
Cohesion: 0.06
Nodes (68): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+60 more)

### Community 37 - "Community 37"
Cohesion: 0.07
Nodes (64): CompleteCard(), Content(), ExitPlan(), Content(), EXIT_TONE, Exits(), ICON, LIVE (+56 more)

### Community 38 - "Community 38"
Cohesion: 0.06
Nodes (69): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+61 more)

### Community 39 - "Community 39"
Cohesion: 0.07
Nodes (60): Content(), latest(), RequestTable(), view(), Content(), ItRequest(), NEXT, payloadRows() (+52 more)

### Community 40 - "Community 40"
Cohesion: 0.11
Nodes (67): goalSettingClosed(), goalSettingOpen(), goalWindow(), joined(), periodFor(), active(), addGoalComment(), addProgress() (+59 more)

### Community 41 - "Community 41"
Cohesion: 0.07
Nodes (51): PersonSub(), Switch(), useAction(), ApprovalWorkflows(), changeWords(), Content(), days(), value() (+43 more)

### Community 42 - "Community 42"
Cohesion: 0.06
Nodes (59): paymentUrl(), payNews(), recNews(), wishNews(), SearchOpener(), Bell(), Icon(), Topbar() (+51 more)

### Community 43 - "Community 43"
Cohesion: 0.07
Nodes (59): PAY_STATE, paymentMonths(), openingScope(), active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change() (+51 more)

### Community 44 - "Community 44"
Cohesion: 0.09
Nodes (57): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+49 more)

### Community 45 - "Community 45"
Cohesion: 0.09
Nodes (57): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+49 more)

### Community 46 - "Community 46"
Cohesion: 0.10
Nodes (55): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, cancelEvent() (+47 more)

### Community 47 - "Community 47"
Cohesion: 0.07
Nodes (52): ACTION_MARK, contextFor(), EMOJI, emojiFor(), hinted(), hintKey(), Icon(), markHinted() (+44 more)

### Community 48 - "Community 48"
Cohesion: 0.05
Nodes (57): LEAVE_TYPES, managerFor(), balanceList, chainList, clearError(), currentDays(), durationSelect, FIELD (+49 more)

### Community 49 - "Community 49"
Cohesion: 0.09
Nodes (54): checkOutRefusal(), MODES, copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES (+46 more)

### Community 50 - "Community 50"
Cohesion: 0.09
Nodes (54): monthlyRuns(), byName(), salaryRows(), absencesIn(), actorWith(), approversFor(), approves(), arrearsProblem() (+46 more)

### Community 51 - "Community 51"
Cohesion: 0.09
Nodes (55): BANNER, CelebrationBanner(), CelebrationPrefs(), CelebrationsCard(), clock(), Confetti(), Face(), first() (+47 more)

### Community 52 - "Community 52"
Cohesion: 0.10
Nodes (52): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+44 more)

### Community 53 - "Community 53"
Cohesion: 0.05
Nodes (40): signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage(), RAW, showError() (+32 more)

### Community 54 - "Community 54"
Cohesion: 0.15
Nodes (54): dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy() (+46 more)

### Community 55 - "Community 55"
Cohesion: 0.12
Nodes (54): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+46 more)

### Community 56 - "Community 56"
Cohesion: 0.07
Nodes (53): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+45 more)

### Community 57 - "Community 57"
Cohesion: 0.08
Nodes (44): HELP, PUBLIC_PAGES, BackLink(), bump(), FallbackBack(), may(), subs, useBack() (+36 more)

### Community 58 - "Community 58"
Cohesion: 0.12
Nodes (53): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+45 more)

### Community 59 - "Community 59"
Cohesion: 0.10
Nodes (48): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), withNewEngine(), alertText(), approverNames() (+40 more)

### Community 60 - "Community 60"
Cohesion: 0.11
Nodes (48): AssignShiftModal(), dayWords(), MOON, ShiftCard(), ShiftLine(), shiftOptions(), SUN, SwapShiftModal() (+40 more)

### Community 61 - "Community 61"
Cohesion: 0.15
Nodes (50): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+42 more)

### Community 62 - "Community 62"
Cohesion: 0.09
Nodes (49): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+41 more)

### Community 63 - "Community 63"
Cohesion: 0.08
Nodes (44): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, waitingCount(), APP_NAV, masterItem() (+36 more)

### Community 64 - "Community 64"
Cohesion: 0.08
Nodes (47): asTextFormula(), CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), RISKY_START (+39 more)

### Community 65 - "Community 65"
Cohesion: 0.08
Nodes (44): sentDay(), localDay(), pad(), active(), actorName(), areaOf(), AREAS, auditCsv() (+36 more)

### Community 66 - "Community 66"
Cohesion: 0.14
Nodes (46): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+38 more)

### Community 67 - "Community 67"
Cohesion: 0.11
Nodes (47): newest(), oldest(), read(), when(), approverWords(), DayFixDialog(), described(), fieldError() (+39 more)

### Community 68 - "Community 68"
Cohesion: 0.08
Nodes (45): depFields(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL (+37 more)

### Community 69 - "Community 69"
Cohesion: 0.11
Nodes (45): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+37 more)

### Community 70 - "Community 70"
Cohesion: 0.07
Nodes (41): bankSet(), ageOn(), BANK_SET, bankSetProblem(), dobProblem(), FIELD, FIELDS, isDay() (+33 more)

### Community 71 - "Community 71"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 72 - "Community 72"
Cohesion: 0.12
Nodes (40): Avatar(), AvatarStack(), Card(), EmptyState(), MaybeLink(), ProgressBar(), Sparkline(), StatTile() (+32 more)

### Community 73 - "Community 73"
Cohesion: 0.11
Nodes (42): discardChanges(), discardHooks, isDirty(), listeners, subscribe(), useDirty(), cache, clearTabs() (+34 more)

### Community 74 - "Community 74"
Cohesion: 0.13
Nodes (44): DOM, goalRow(), PlanBody(), PlanDialog(), stateWords(), TONE, acknowledgePlan(), active() (+36 more)

### Community 75 - "Community 75"
Cohesion: 0.11
Nodes (44): audiencePeople(), boxOf(), weekOf(), allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey() (+36 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (44): companyName(), active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy() (+36 more)

### Community 77 - "Community 77"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 78 - "Community 78"
Cohesion: 0.12
Nodes (43): save(), active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS (+35 more)

### Community 79 - "Community 79"
Cohesion: 0.10
Nodes (42): resetCompanyProfile(), resetAllDevices(), ACCURACY_LIMIT_M, active(), allLocationChanges(), answer(), applyChange(), blank() (+34 more)

### Community 80 - "Community 80"
Cohesion: 0.11
Nodes (43): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, box(), byDate() (+35 more)

### Community 81 - "Community 81"
Cohesion: 0.08
Nodes (38): ANNOUNCEMENTS, ENGAGEMENT, RECOGNITION, CardOpen(), pathOf(), attentionItems(), dashPlan(), dashTiles() (+30 more)

### Community 82 - "Community 82"
Cohesion: 0.08
Nodes (39): firstName(), Hero(), accentChosen(), bannerState(), BULBS, BURSTS, CLOUDS, dayField() (+31 more)

### Community 83 - "Community 83"
Cohesion: 0.12
Nodes (41): companyValues(), ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest(), fail() (+33 more)

### Community 84 - "Community 84"
Cohesion: 0.13
Nodes (37): allLinks(), approvedOf(), box(), claimedOf(), claimsLinkedTo(), copy(), DONE_CLAIM, linkOf() (+29 more)

### Community 85 - "Community 85"
Cohesion: 0.11
Nodes (38): AreaPlot, BarPlot, CHART_EMPTY, chartTable(), DonutList(), DonutListPlot, fillLegend(), FlowArea() (+30 more)

### Community 86 - "Community 86"
Cohesion: 0.11
Nodes (36): Stepper(), ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, statusOf(), returnTo(), rupees() (+28 more)

### Community 87 - "Community 87"
Cohesion: 0.10
Nodes (34): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive() (+26 more)

### Community 88 - "Community 88"
Cohesion: 0.14
Nodes (36): byTime(), calendarInterviews(), cancelInterview(), cardOf(), endTime(), hasBegun(), interviewsFor(), interviewsOf() (+28 more)

### Community 89 - "Community 89"
Cohesion: 0.17
Nodes (36): viewOf(), active(), allProfileChanges(), BANK_KEYS, bankTogether(), canReveal(), canSee(), changeFromText() (+28 more)

### Community 90 - "Community 90"
Cohesion: 0.17
Nodes (34): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxedOf(), taxOn(), tdsFor() (+26 more)

### Community 91 - "Community 91"
Cohesion: 0.10
Nodes (34): application(), candidateFor(), candidatesFor(), duplicatesOf(), ENDED, LIVE_OFFER, rawCandidate(), RESUME() (+26 more)

### Community 92 - "Community 92"
Cohesion: 0.12
Nodes (35): Chip(), Icon(), Popover(), Select(), TileLink(), payrollState(), waitingFor(), AdminHome() (+27 more)

### Community 93 - "Community 93"
Cohesion: 0.10
Nodes (33): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+25 more)

### Community 94 - "Community 94"
Cohesion: 0.15
Nodes (34): getOffice(), answerOffer(), cancelOffer(), CTC_MAX, decideOffer(), deptName(), issueOffer(), JOINER_STATE (+26 more)

### Community 95 - "Community 95"
Cohesion: 0.16
Nodes (33): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), choicesFor() (+25 more)

### Community 96 - "Community 96"
Cohesion: 0.20
Nodes (35): addRow(), check(), checkPerson(), linkOpening(), log(), moveStage(), newApplication(), openingProblem() (+27 more)

### Community 97 - "Community 97"
Cohesion: 0.17
Nodes (33): active(), add(), addTripAdvance(), ADVANCE_MAX, ADVANCE_STATUS, advancesFor(), advancesWaitingFor(), advanceWords() (+25 more)

### Community 98 - "Community 98"
Cohesion: 0.10
Nodes (31): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+23 more)

### Community 99 - "Community 99"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 100 - "Community 100"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 101 - "Community 101"
Cohesion: 0.14
Nodes (29): Attachment(), getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy() (+21 more)

### Community 102 - "Community 102"
Cohesion: 0.17
Nodes (30): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+22 more)

### Community 103 - "Community 103"
Cohesion: 0.11
Nodes (31): amountText(), changesXml(), CLAIM_LEDGERS, claimItem(), EARNING, entryXml(), envelope(), flag() (+23 more)

### Community 104 - "Community 104"
Cohesion: 0.17
Nodes (30): qtyHundredths(), stockApplyRow(), stockContext(), active(), addMovement(), addStockItem(), copy(), fail() (+22 more)

### Community 105 - "Community 105"
Cohesion: 0.15
Nodes (30): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), dayProblem() (+22 more)

### Community 106 - "Community 106"
Cohesion: 0.18
Nodes (30): active(), card(), clip(), dateFrom(), DAYS, done(), firstName(), HR_CATEGORY (+22 more)

### Community 107 - "Community 107"
Cohesion: 0.16
Nodes (30): cancelsOf(), fingerprint(), isBalanced(), reconcile(), stateOf(), compareVouchers(), applyTallyMasters(), compareWithTally() (+22 more)

### Community 108 - "Community 108"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 109 - "Community 109"
Cohesion: 0.13
Nodes (28): n(), perfNews(), perfNewsCount(), unreadFeedback(), plansToAcknowledge(), reviewsDue(), AMOUNT_MAX, approvedBonuses() (+20 more)

### Community 110 - "Community 110"
Cohesion: 0.15
Nodes (28): ApplyLeave(), ERROR_ID, FOCUS, Kv(), typeMeta(), applyLeaveUnderPolicy(), requestOutcome(), activeWith() (+20 more)

### Community 111 - "Community 111"
Cohesion: 0.19
Nodes (29): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+21 more)

### Community 112 - "Community 112"
Cohesion: 0.18
Nodes (29): allPacks(), box(), copy(), current(), editedPacks(), empty(), fail(), isWhole() (+21 more)

### Community 113 - "Community 113"
Cohesion: 0.13
Nodes (27): PAGES, signedIn(), BUDGET_MAX, closeRequisition(), decidedBy(), decidedRequisitions(), deptName(), DESCRIPTION_MAX (+19 more)

### Community 114 - "Community 114"
Cohesion: 0.14
Nodes (28): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+20 more)

### Community 115 - "Community 115"
Cohesion: 0.18
Nodes (26): axisFormat(), niceScale(), colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, Swatch() (+18 more)

### Community 116 - "Community 116"
Cohesion: 0.25
Nodes (27): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+19 more)

### Community 117 - "Community 117"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 118 - "Community 118"
Cohesion: 0.22
Nodes (27): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+19 more)

### Community 119 - "Community 119"
Cohesion: 0.15
Nodes (27): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+19 more)

### Community 120 - "Community 120"
Cohesion: 0.14
Nodes (27): cleanText(), apart(), cell(), COMPARE_STATE, compareRows(), count(), CSV_HEADINGS, decodeTally() (+19 more)

### Community 121 - "Community 121"
Cohesion: 0.15
Nodes (25): Tabs(), StatusPill(), StageBadge(), Content(), dates(), PlaceRequest(), Requests(), TEMP_WORDS (+17 more)

### Community 122 - "Community 122"
Cohesion: 0.11
Nodes (25): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), TallySettings(), DepartmentsMatched(), checkLedgers() (+17 more)

### Community 123 - "Community 123"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 124 - "Community 124"
Cohesion: 0.17
Nodes (25): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), isInt(), manager() (+17 more)

### Community 125 - "Community 125"
Cohesion: 0.18
Nodes (24): useTableFilters(), dateValue(), moneyValue(), numberValue(), typeOf(), valueFor(), activeCount(), applyFilters() (+16 more)

### Community 126 - "Community 126"
Cohesion: 0.18
Nodes (21): subscribe(), EVENTS, IdleGuard(), LOGIN, getSession(), IDLE_DEFAULT, IDLE_MAX, IDLE_MIN (+13 more)

### Community 127 - "Community 127"
Cohesion: 0.17
Nodes (24): HR_KINDS, KIND_INFO, SLA_DEFAULTS, active(), copy(), currentRules(), defaultRules(), fail() (+16 more)

### Community 128 - "Community 128"
Cohesion: 0.18
Nodes (24): aBox(), cancelNoticeAction(), clean(), copy(), fail(), gBox(), gradeNoticeFor(), gradeNoticeList() (+16 more)

### Community 129 - "Community 129"
Cohesion: 0.17
Nodes (22): active(), APP_STATE, appCounts(), appOf(), box(), checkSettings(), clean(), connectApp() (+14 more)

### Community 130 - "Community 130"
Cohesion: 0.12
Nodes (20): RT3_GROUPS, find(), GROUP_DOM, INFO, isPl1Page(), mayOpenPl1Page(), PL1_NAV, POLICY_ICON (+12 more)

### Community 131 - "Community 131"
Cohesion: 0.15
Nodes (23): active(), calendarItems(), calendarPeople(), calendarScopes(), dates(), fail(), isApprover(), isLeap() (+15 more)

### Community 132 - "Community 132"
Cohesion: 0.14
Nodes (22): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+14 more)

### Community 133 - "Community 133"
Cohesion: 0.10
Nodes (14): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, clearError(), departmentName(), form (+6 more)

### Community 134 - "Community 134"
Cohesion: 0.18
Nodes (22): arrivals(), AXIS, chips(), chipsOrGap(), clockOf(), DAY, expectedAt(), filterDays() (+14 more)

### Community 136 - "Community 136"
Cohesion: 0.17
Nodes (20): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+12 more)

### Community 137 - "Community 137"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 138 - "Community 138"
Cohesion: 0.13
Nodes (21): balanceTable, calendarCard, CAPPED, dayCell(), inView(), isOff(), month, outCard (+13 more)

### Community 139 - "Community 139"
Cohesion: 0.19
Nodes (19): randomCode(), base64(), FULL, toStored(), allSuggestions(), box, CATEGORIES, hashOf() (+11 more)

### Community 140 - "Community 140"
Cohesion: 0.16
Nodes (20): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+12 more)

### Community 141 - "Community 141"
Cohesion: 0.23
Nodes (19): slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label(), MessageRow() (+11 more)

### Community 142 - "Community 142"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 143 - "Community 143"
Cohesion: 0.22
Nodes (18): accountOf(), unlockAccount(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked() (+10 more)

### Community 144 - "Community 144"
Cohesion: 0.23
Nodes (18): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+10 more)

### Community 145 - "Community 145"
Cohesion: 0.24
Nodes (18): baseDark(), baseLight(), chartOrder(), contrast(), DARK, derive(), hexToHsl(), hslToHex() (+10 more)

### Community 146 - "Community 146"
Cohesion: 0.20
Nodes (18): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+10 more)

### Community 147 - "Community 147"
Cohesion: 0.20
Nodes (18): admin(), compOffRule(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail() (+10 more)

### Community 148 - "Community 148"
Cohesion: 0.21
Nodes (19): advanceVoucher(), claimVouchers(), deductionItem(), earningItem(), guidOf(), makeVoucher(), monthName(), paiseOf() (+11 more)

### Community 149 - "Community 149"
Cohesion: 0.15
Nodes (13): idleMinutes(), active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords() (+5 more)

### Community 150 - "Community 150"
Cohesion: 0.23
Nodes (17): monthText(), allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX (+9 more)

### Community 151 - "Community 151"
Cohesion: 0.28
Nodes (17): active(), BELL_MODES, bellMode(), bellOn(), companyOn(), eventOf(), eventsFor(), fail() (+9 more)

### Community 152 - "Community 152"
Cohesion: 0.17
Nodes (16): policyLossOfPay(), policyLossOfPayFrom(), shiftLossOfPay(), statutoryFrom(), computePay(), FILING_SAMPLE, lastDay(), leap() (+8 more)

### Community 153 - "Community 153"
Cohesion: 0.23
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 154 - "Community 154"
Cohesion: 0.21
Nodes (14): copyLine(), csvText(), dayText(), download(), exportTable(), INR(), MONTHS, officeStamp() (+6 more)

### Community 155 - "Community 155"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 156 - "Community 156"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 157 - "Community 157"
Cohesion: 0.20
Nodes (15): cityList(), cityTier(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS (+7 more)

### Community 158 - "Community 158"
Cohesion: 0.21
Nodes (14): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+6 more)

### Community 159 - "Community 159"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 160 - "Community 160"
Cohesion: 0.22
Nodes (14): accentHexOf(), setAccent(), setPref(), usePrefs(), parseHex(), SWATCHES, AppearancePanel(), motionWords() (+6 more)

### Community 161 - "Community 161"
Cohesion: 0.23
Nodes (11): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+3 more)

### Community 162 - "Community 162"
Cohesion: 0.29
Nodes (14): moveProblem(), offersOf(), applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openPositions() (+6 more)

### Community 163 - "Community 163"
Cohesion: 0.16
Nodes (12): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED, ICON (+4 more)

### Community 164 - "Community 164"
Cohesion: 0.25
Nodes (13): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, personKey(), read(), setWide() (+5 more)

### Community 165 - "Community 165"
Cohesion: 0.20
Nodes (13): ASK_VERB, HINGLISH, inLang(), PHRASES, RAISE_VERB, SAY, sentences(), toEnglish() (+5 more)

### Community 166 - "Community 166"
Cohesion: 0.23
Nodes (12): DECISION_CATS, fromHistory(), helpdeskNoticeSentence(), itNoticeSentence(), make(), nameOf(), norm(), NOTICES_FROM (+4 more)

### Community 167 - "Community 167"
Cohesion: 0.32
Nodes (11): applicationOf(), BONUS_DAYS, BONUS_STATE, bonusEarned(), bonusOf(), myReferrals(), referralsFor(), referralStatus() (+3 more)

### Community 168 - "Community 168"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 169 - "Community 169"
Cohesion: 0.25
Nodes (10): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+2 more)

### Community 170 - "Community 170"
Cohesion: 0.36
Nodes (10): active(), empty(), lastNudgedAt(), markReminderRead(), mayNudge(), NUDGE_GAP_MIN, nudgeWait(), overdueNow() (+2 more)

### Community 171 - "Community 171"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 172 - "Community 172"
Cohesion: 0.44
Nodes (8): ColumnsButton(), ExportMenu(), Field(), FiltersButton(), FORMATS, Icon(), usePop(), fLabel()

### Community 173 - "Community 173"
Cohesion: 0.39
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 174 - "Community 174"
Cohesion: 0.25
Nodes (8): BUDGETS, PAYROLL_INPUTS, PETTY_CASH, custodian(), isMoneyPage(), mayOpenMoneyPage(), MONEY_ITEMS, MONEY_PAGES

### Community 175 - "Community 175"
Cohesion: 0.36
Nodes (8): ATTENDANCE_KINDS, daysIn(), KIND, lastMonths(), leaveHeat(), myAttendanceHeat(), pad(), WORD

### Community 176 - "Community 176"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 177 - "Community 177"
Cohesion: 0.39
Nodes (7): DEFAULT_ACCENT, ON_ACCENT_FALLBACK, drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon()

### Community 178 - "Community 178"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 179 - "Community 179"
Cohesion: 0.57
Nodes (6): edges(), revealPicked(), scan(), startTabStrips(), wire(), wired

### Community 180 - "Community 180"
Cohesion: 0.47
Nodes (5): routeAccess(), ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage()

### Community 181 - "Community 181"
Cohesion: 0.40
Nodes (5): isPeoplePage(), mayOpenPeoplePage(), PEOPLE_PAGE_ITEMS, PEOPLE_PAGES, BellReminders()

### Community 182 - "Community 182"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 185 - "Community 185"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **3 isolated node(s):** `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1610 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 143` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 30`, `Community 31`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 69`, `Community 70`, `Community 71`, `Community 74`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 83`, `Community 84`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 91`, `Community 92`, `Community 95`, `Community 97`, `Community 98`, `Community 100`, `Community 101`, `Community 102`, `Community 104`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 114`, `Community 116`, `Community 117`, `Community 118`, `Community 119`, `Community 121`, `Community 123`, `Community 124`, `Community 127`, `Community 128`, `Community 129`, `Community 131`, `Community 133`, `Community 136`, `Community 137`, `Community 138`, `Community 141`, `Community 144`, `Community 146`, `Community 147`, `Community 148`, `Community 149`, `Community 151`, `Community 157`, `Community 158`, `Community 166`, `Community 167`, `Community 170`, `Community 181`?**
  _High betweenness centrality (0.116) - this node is a cross-community bridge._
- **What connects `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.030931170059224605 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 15` to `Community 0`, `Community 9`, `Community 11`, `Community 14`, `Community 17`, `Community 19`, `Community 22`, `Community 24`, `Community 25`, `Community 27`, `Community 33`, `Community 34`, `Community 38`, `Community 40`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 51`, `Community 54`, `Community 56`, `Community 58`, `Community 60`, `Community 61`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 69`, `Community 71`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 83`, `Community 84`, `Community 88`, `Community 89`, `Community 91`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 101`, `Community 102`, `Community 104`, `Community 105`, `Community 106`, `Community 107`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 113`, `Community 114`, `Community 116`, `Community 117`, `Community 118`, `Community 119`, `Community 122`, `Community 123`, `Community 127`, `Community 128`, `Community 129`, `Community 131`, `Community 137`, `Community 139`, `Community 146`, `Community 149`, `Community 150`, `Community 151`, `Community 154`, `Community 157`, `Community 161`, `Community 167`, `Community 170`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.018933823529411763 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 3` to `Community 0`, `Community 2`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 141`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 21`, `Community 22`, `Community 26`, `Community 155`, `Community 27`, `Community 35`, `Community 37`, `Community 39`, `Community 41`, `Community 42`, `Community 45`, `Community 47`, `Community 51`, `Community 52`, `Community 53`, `Community 57`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 66`, `Community 67`, `Community 72`, `Community 73`, `Community 74`, `Community 81`, `Community 82`, `Community 86`, `Community 92`, `Community 101`, `Community 110`, `Community 121`, `Community 122`, `Community 126`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.024085224641037517 - nodes in this community are weakly interconnected._