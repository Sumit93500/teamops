# Graph Report - officeos  (2026-12-29)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9236 nodes · 46884 edges · 178 communities (175 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 692 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 619 edges
2. `getUser()` - 603 edges
3. `useData()` - 483 edges
4. `logEvent()` - 397 edges
5. `formatDay()` - 386 edges
6. `useToast()` - 359 edges
7. `bump()` - 347 edges
8. `Card()` - 323 edges
9. `pageUrl()` - 294 edges
10. `save()` - 281 edges

## Surprising Connections (you probably didn't know these)
- `submit()` --indirect_call--> `note()`  [INFERRED]
  app/src/components/Decision.jsx → assets/js/data/visits.js
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/Expenses.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js

## Import Cycles
- 2-file cycle: `app/src/ui/tally-import.jsx -> app/src/ui/tally.jsx -> app/src/ui/tally-import.jsx`
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (178 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (250): assetWhat(), applyPermissions(), CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage() (+242 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (229): DeltaChip(), PersonCell(), Spark(), StatCard(), StatStrip(), ChartCard(), ASSET_FLOW, CORRECTION_FLOW (+221 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (189): badgeOf(), showEmployerBox(), PAGE, AttendanceRequests(), ABOUT, ExportData(), MAX, AskNova() (+181 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (191): Badge(), EmptyState(), Icon(), NO_DATA, Ring(), Stepper(), DateRange(), DownloadMenu() (+183 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (175): HeatGrid(), levelOf(), NO_DATA, TableDetached, AWAY_DEFAULT_M, AWAY_LABEL, awayOf(), awayRadiusM() (+167 more)

### Community 5 - "Community 5"
Cohesion: 0.05
Nodes (169): AnswerDialog(), Content(), FLOW, RecruitmentOffer(), steps(), WORDS, RECRUITMENT, PAGES (+161 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (158): monthSpan(), activityItems(), claimText(), EVENT, FinanceDashboard(), ICONS, people(), ROW_STATUS (+150 more)

### Community 7 - "Community 7"
Cohesion: 0.04
Nodes (156): leaveWhat(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceOf(), EmployeeDashboard() (+148 more)

### Community 8 - "Community 8"
Cohesion: 0.05
Nodes (138): useConfirm(), Switch(), Card(), DecisionLine(), StatusPill(), bump(), useData(), useSession() (+130 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (113): CHIP_ARROW, Reason(), Tabs(), ConfirmContext, ConfirmDialog(), ConfirmProvider(), Person(), PersonSub() (+105 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (141): ICON, ITEM_DOM, months(), OvertimeTab(), PF_DOM, PROPOSAL, advanceSource(), change() (+133 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (121): EXPENSE_FLOW, Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS (+113 more)

### Community 12 - "Community 12"
Cohesion: 0.04
Nodes (93): NotBuilt(), NotPorted(), ChangePassword(), Password(), Designations, ROLE_ORDER, profile(), CheckInPlaces() (+85 more)

### Community 13 - "Community 13"
Cohesion: 0.03
Nodes (108): signedIn(), signedIn(), signedIn(), signedIn(), getCurrentUserId(), LEAVE_POLICY, clearError(), form (+100 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (98): paymentUrl(), payNews(), settlementUrl(), Content(), ICON, PayrollInputs(), TABS, Candidates() (+90 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (93): Kv(), PRODUCT, tabTitle(), signOutNow(), useAction(), clearNovaChat(), About(), AboutThisApp() (+85 more)

### Community 16 - "Community 16"
Cohesion: 0.06
Nodes (99): asFields(), asForm(), BLANK, Content(), DepartmentDefaults(), MON_FIRST, NightFixWindow(), NUM (+91 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (101): Controls(), Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults() (+93 more)

### Community 18 - "Community 18"
Cohesion: 0.06
Nodes (99): datesOf(), extraOfficesStart(), LIVE, localDay(), MyPlacesCard(), personName(), PLACE_FLOW, placeDetails() (+91 more)

### Community 19 - "Community 19"
Cohesion: 0.04
Nodes (97): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), skippedEntry(), resetHolidays() (+89 more)

### Community 20 - "Community 20"
Cohesion: 0.05
Nodes (95): assetRequestDecisionsBy(), STAGE_NAME, expenseDecisionsBy(), managesAnyone(), salaryProposals(), allCorrections, allLeave, asDecidedBy() (+87 more)

### Community 21 - "Community 21"
Cohesion: 0.10
Nodes (96): itDeskNumbers(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf() (+88 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (93): openAdvancesOf(), noticeActions(), isMonth(), iso(), itemsWaitingOf(), markPayNoticeRead(), BOXES, coveredBy() (+85 more)

### Community 23 - "Community 23"
Cohesion: 0.08
Nodes (90): MyGoals(), bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), GoalRow() (+82 more)

### Community 24 - "Community 24"
Cohesion: 0.07
Nodes (87): anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain, checkAgainstRecord() (+79 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (84): NovaMark(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage() (+76 more)

### Community 26 - "Community 26"
Cohesion: 0.08
Nodes (83): Steps(), APPEAL_TONE, AppealDialog(), AppealState(), Compare(), DisagreeDialog(), MyResults(), PastReviews() (+75 more)

### Community 27 - "Community 27"
Cohesion: 0.05
Nodes (80): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+72 more)

### Community 28 - "Community 28"
Cohesion: 0.09
Nodes (81): described(), Field(), Input(), Select(), TextArea(), CloseIcon(), Modal(), useScrollLock() (+73 more)

### Community 29 - "Community 29"
Cohesion: 0.05
Nodes (78): DECISION_CATS, decisionNotices(), fromHistory(), helpdeskNoticeSentence(), itNoticeSentence(), make(), nameOf(), norm() (+70 more)

### Community 30 - "Community 30"
Cohesion: 0.07
Nodes (82): ALSO_FOR_MANAGERS, ROUTES, load(), store(), actorWith(), addDepartment(), addItDepartment(), addUser() (+74 more)

### Community 31 - "Community 31"
Cohesion: 0.06
Nodes (65): ok, NAV, OTHER_PAGES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel(), getSession(), isSignedIn() (+57 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (78): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+70 more)

### Community 33 - "Community 33"
Cohesion: 0.06
Nodes (69): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+61 more)

### Community 34 - "Community 34"
Cohesion: 0.07
Nodes (42): git(), audit_kinds(), check(), files(), probe(), read(), scan(), helper_keys() (+34 more)

### Community 35 - "Community 35"
Cohesion: 0.07
Nodes (72): rupees(), ADV_TONE, advanceItem(), advanceRows(), CLAIM_KINDS, csv(), datesOf(), Flag() (+64 more)

### Community 36 - "Community 36"
Cohesion: 0.07
Nodes (69): dayProblem(), recordsStart(), approvedBy(), flag(), FLAG_LABELS, FLAG_TONES, overtimeFor(), overtimeForRange() (+61 more)

### Community 37 - "Community 37"
Cohesion: 0.06
Nodes (67): Application(), Candidate(), Content(), DONE, LIVE_OFFER, MyOpenings(), Openings(), BONUS_DOM (+59 more)

### Community 38 - "Community 38"
Cohesion: 0.06
Nodes (65): reportingManagerName(), renderBadMonth(), approved(), asked, field(), linkBack(), listed(), missingMonthText() (+57 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (67): parseCsv(), ABOUT, active(), addEntry(), applyImport(), audit(), BAND_MAX, can() (+59 more)

### Community 40 - "Community 40"
Cohesion: 0.06
Nodes (56): Segmented(), initialsOf(), BulkAttendance(), Content(), IDS, MARK_WORDS, OUTCOME, plural() (+48 more)

### Community 41 - "Community 41"
Cohesion: 0.09
Nodes (62): blank(), CountTable(), DOM, Gauge(), measure(), Question(), Result(), scale() (+54 more)

### Community 42 - "Community 42"
Cohesion: 0.06
Nodes (57): DEFAULT_ACCENT, CardOpen(), pathOf(), Confetti(), AnnouncementsCard(), Attention(), clock12(), DashFrame() (+49 more)

### Community 43 - "Community 43"
Cohesion: 0.07
Nodes (57): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+49 more)

### Community 44 - "Community 44"
Cohesion: 0.10
Nodes (60): People(), Performance(), TeamsBelow(), Adjust(), Appeals(), Board(), Calibration(), Distribution() (+52 more)

### Community 45 - "Community 45"
Cohesion: 0.08
Nodes (58): save(), toCsv(), openingScope(), active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change() (+50 more)

### Community 46 - "Community 46"
Cohesion: 0.06
Nodes (54): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, subscribePrefs(), recentPages(), OfficeMark() (+46 more)

### Community 47 - "Community 47"
Cohesion: 0.09
Nodes (56): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+48 more)

### Community 48 - "Community 48"
Cohesion: 0.08
Nodes (56): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+48 more)

### Community 49 - "Community 49"
Cohesion: 0.09
Nodes (53): Content(), ItDashboard(), latest(), RequestTable(), view(), EMPTY, Form(), ItNew() (+45 more)

### Community 50 - "Community 50"
Cohesion: 0.10
Nodes (58): Content(), issuedOn(), IssueForm(), Letters(), TemplateForm(), VoidForm(), issuedOn(), LetterDialog() (+50 more)

### Community 51 - "Community 51"
Cohesion: 0.09
Nodes (51): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), Avatar(), initialsOf() (+43 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (56): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+48 more)

### Community 53 - "Community 53"
Cohesion: 0.10
Nodes (55): Icon(), ICONS, JobHistoryCard(), RecordChangeDialog(), RULE_ICON, RULE_TONE, STATE, active() (+47 more)

### Community 54 - "Community 54"
Cohesion: 0.07
Nodes (56): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), allCompOff(), copy() (+48 more)

### Community 55 - "Community 55"
Cohesion: 0.11
Nodes (52): DOM, goalRow(), MyPlans(), PersonPlans(), PlanBody(), PlanDialog(), PlanForm(), PlanRows() (+44 more)

### Community 56 - "Community 56"
Cohesion: 0.11
Nodes (55): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+47 more)

### Community 57 - "Community 57"
Cohesion: 0.11
Nodes (52): blankRow(), EditForm(), empty(), Masked(), NUMERIC, PhotoValue(), Rows(), RowsEditor() (+44 more)

### Community 58 - "Community 58"
Cohesion: 0.05
Nodes (53): movementEvent(), getItem(), stockOf(), activeHeadcount(), activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT (+45 more)

### Community 59 - "Community 59"
Cohesion: 0.14
Nodes (53): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+45 more)

### Community 60 - "Community 60"
Cohesion: 0.12
Nodes (50): n(), perfNews(), Mine(), AddDialog(), Admin360(), AnswerDialog(), AS, asWords() (+42 more)

### Community 61 - "Community 61"
Cohesion: 0.10
Nodes (52): BANNER, CelebrationBanner(), CelebrationsCard(), clock(), Face(), first(), hiddenKey(), OCC_EMOJI (+44 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (51): AddLine(), CADENCE_OPTIONS, NewAction(), NEXT_DAYS, Notes(), OneOnOnes(), OneOnOneView(), TONE (+43 more)

### Community 63 - "Community 63"
Cohesion: 0.13
Nodes (51): RKEY(), ResignationCard(), withdrawalOutcome(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem() (+43 more)

### Community 64 - "Community 64"
Cohesion: 0.12
Nodes (49): AskDialog(), FeedbackSection(), GiveDialog(), KIND_DOM, Piece(), VIEWS, companyValues(), ABOUT_MAX (+41 more)

### Community 65 - "Community 65"
Cohesion: 0.09
Nodes (49): copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES, mine(), peekDevice() (+41 more)

### Community 66 - "Community 66"
Cohesion: 0.17
Nodes (50): WorkDetail(), active(), addWorkComment(), assigneeProblem(), can(), cancelWorkTask(), copy(), createPersonalTask() (+42 more)

### Community 67 - "Community 67"
Cohesion: 0.10
Nodes (48): newest(), oldest(), read(), when(), approverWords(), DayFixDialog(), described(), fieldError() (+40 more)

### Community 68 - "Community 68"
Cohesion: 0.08
Nodes (47): ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost(), people() (+39 more)

### Community 69 - "Community 69"
Cohesion: 0.08
Nodes (36): ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), ASSETS_FORM, byName(), categoryOf() (+28 more)

### Community 70 - "Community 70"
Cohesion: 0.08
Nodes (44): sentDay(), localDay(), pad(), active(), actorName(), areaOf(), AREAS, auditCsv() (+36 more)

### Community 71 - "Community 71"
Cohesion: 0.14
Nodes (46): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+38 more)

### Community 72 - "Community 72"
Cohesion: 0.11
Nodes (44): alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel(), Months() (+36 more)

### Community 73 - "Community 73"
Cohesion: 0.13
Nodes (46): blankCycle(), PersonView(), Team(), blank(), TeamFeedback(), AskDialog(), Form(), PersonReview() (+38 more)

### Community 74 - "Community 74"
Cohesion: 0.11
Nodes (44): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+36 more)

### Community 75 - "Community 75"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (41): active(), DeclarationsReview(), MyDeclaration(), now(), STATUS, StatusPill(), active(), admin() (+33 more)

### Community 77 - "Community 77"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 78 - "Community 78"
Cohesion: 0.12
Nodes (41): asFields(), asForm(), dayList(), hrs(), MON_FIRST, PackForm(), packWords(), RATE_LABEL (+33 more)

### Community 79 - "Community 79"
Cohesion: 0.09
Nodes (33): byDue(), Content(), dueWords(), QuickAdd(), Row(), sectionOf(), SECTIONS, Sections() (+25 more)

### Community 80 - "Community 80"
Cohesion: 0.11
Nodes (36): monthlyRuns(), minutesText(), CHANGE_PCT, FLAG_WORDS, netOf(), newestApproved(), runFlags(), absencesIn() (+28 more)

### Community 81 - "Community 81"
Cohesion: 0.12
Nodes (37): useMedia(), cache, closeAllTabs(), closeOtherTabs(), closeTab(), emit(), homeTab(), Icon() (+29 more)

### Community 82 - "Community 82"
Cohesion: 0.17
Nodes (39): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+31 more)

### Community 83 - "Community 83"
Cohesion: 0.10
Nodes (34): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+26 more)

### Community 84 - "Community 84"
Cohesion: 0.09
Nodes (37): cancelRegularization(), calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths() (+29 more)

### Community 85 - "Community 85"
Cohesion: 0.08
Nodes (32): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+24 more)

### Community 86 - "Community 86"
Cohesion: 0.16
Nodes (35): officeOf(), compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxedOf(), taxOn() (+27 more)

### Community 87 - "Community 87"
Cohesion: 0.14
Nodes (31): ConnectedApp(), Content(), Settings(), AREAS, ConnectedApps(), Content(), dayOf(), STATE_TONE (+23 more)

### Community 88 - "Community 88"
Cohesion: 0.16
Nodes (35): AttendanceSources(), Content(), ImportDialog(), KIND_WORDS, plural(), SourceDialog(), active(), addSource() (+27 more)

### Community 89 - "Community 89"
Cohesion: 0.13
Nodes (35): CountDots(), CYCLE_TONE, Cycles(), SECTIONS, Health(), active(), allCycles(), box() (+27 more)

### Community 90 - "Community 90"
Cohesion: 0.12
Nodes (31): Content(), EXIT_TONE, Exits(), ICON, LIVE, planUrl(), Content(), MyOnboarding() (+23 more)

### Community 91 - "Community 91"
Cohesion: 0.14
Nodes (32): PollCard(), Polls(), Results(), Vote(), Bars(), box, DEFAULT_VALUES, VALUE_COLORS (+24 more)

### Community 92 - "Community 92"
Cohesion: 0.07
Nodes (34): pendingRegularizations(), attentionCount, attentionList, attentionNote(), dateInput, deptBars, deptDate, deptSelect (+26 more)

### Community 93 - "Community 93"
Cohesion: 0.07
Nodes (24): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, overridesOf() (+16 more)

### Community 94 - "Community 94"
Cohesion: 0.10
Nodes (34): active(), copy(), dateOf(), dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder(), DOC_LABEL (+26 more)

### Community 95 - "Community 95"
Cohesion: 0.09
Nodes (33): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+25 more)

### Community 96 - "Community 96"
Cohesion: 0.20
Nodes (32): AdvancesTab(), MoneyForm(), recoveryView(), active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor() (+24 more)

### Community 97 - "Community 97"
Cohesion: 0.12
Nodes (31): assetsHeldBy(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy() (+23 more)

### Community 98 - "Community 98"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 99 - "Community 99"
Cohesion: 0.18
Nodes (31): checkInChoices(), active(), card(), clip(), dateFrom(), DAYS, done(), firstName() (+23 more)

### Community 100 - "Community 100"
Cohesion: 0.18
Nodes (29): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+21 more)

### Community 101 - "Community 101"
Cohesion: 0.12
Nodes (28): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+20 more)

### Community 102 - "Community 102"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 103 - "Community 103"
Cohesion: 0.16
Nodes (29): AreaPlot, BarPlot, CHART_EMPTY, chartTable(), DonutList(), DonutListPlot, fillLegend(), FlowArea() (+21 more)

### Community 104 - "Community 104"
Cohesion: 0.14
Nodes (29): ATTENDANCE_RULES, approversFor(), prepareProblem(), alertText(), approverNames(), askedMonth, attendanceCheck(), buildRow() (+21 more)

### Community 105 - "Community 105"
Cohesion: 0.20
Nodes (28): checkInRefusal(), checkOutRefusal(), MODES, checkInDirect(), checkOutDirect(), directPlaceFor(), fail(), merge() (+20 more)

### Community 106 - "Community 106"
Cohesion: 0.17
Nodes (27): decisionOf(), colsKey(), drawnText(), isStatusCol(), slug(), useColumnChoice(), useTableFilters(), activeCount() (+19 more)

### Community 107 - "Community 107"
Cohesion: 0.15
Nodes (28): APPROVAL_KINDS, FIXED_KINDS, HR_KINDS, KIND_INFO, SLA_DEFAULTS, active(), copy(), currentRules() (+20 more)

### Community 108 - "Community 108"
Cohesion: 0.14
Nodes (28): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+20 more)

### Community 109 - "Community 109"
Cohesion: 0.24
Nodes (28): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+20 more)

### Community 110 - "Community 110"
Cohesion: 0.18
Nodes (26): motionOff(), niceScale(), colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, Swatch() (+18 more)

### Community 111 - "Community 111"
Cohesion: 0.16
Nodes (26): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), slipTotals(), withNewEngine(), amount() (+18 more)

### Community 112 - "Community 112"
Cohesion: 0.09
Nodes (8): initScrollHints(), edges(), revealPicked(), scan(), startTabStrips(), wire(), wired, ToastProvider()

### Community 113 - "Community 113"
Cohesion: 0.11
Nodes (26): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+18 more)

### Community 114 - "Community 114"
Cohesion: 0.14
Nodes (25): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+17 more)

### Community 115 - "Community 115"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 116 - "Community 116"
Cohesion: 0.17
Nodes (27): cancelsOf(), isBalanced(), reconcile(), stateOf(), compareVouchers(), applyTallyMasters(), compareWithTally(), fail() (+19 more)

### Community 117 - "Community 117"
Cohesion: 0.13
Nodes (22): celebrationFields(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+14 more)

### Community 118 - "Community 118"
Cohesion: 0.11
Nodes (25): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), TallySettings(), DepartmentsMatched(), checkLedgers() (+17 more)

### Community 119 - "Community 119"
Cohesion: 0.09
Nodes (22): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP (+14 more)

### Community 120 - "Community 120"
Cohesion: 0.20
Nodes (26): qtyHundredths(), active(), addMovement(), addStockItem(), copy(), fail(), getStockItem(), h() (+18 more)

### Community 121 - "Community 121"
Cohesion: 0.15
Nodes (26): AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box(), cleanNumbers(), copy(), decideRecommendation(), fail() (+18 more)

### Community 122 - "Community 122"
Cohesion: 0.16
Nodes (24): ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, blankExtras(), ClaimExtras(), keepClaimApproverName(), allMileage() (+16 more)

### Community 123 - "Community 123"
Cohesion: 0.09
Nodes (24): isStockOnlyCategory(), text(), payloadOf(), sensitiveNow(), ALWAYS_SENSITIVE, BREAK_GLASS_MIN, CHECKLIST_KEYS, DETAILS_MAX (+16 more)

### Community 124 - "Community 124"
Cohesion: 0.14
Nodes (24): CSV_LIMITS, decodeText(), RFC-4180, protectCell(), quote(), tooMany(), utf8(), attr() (+16 more)

### Community 125 - "Community 125"
Cohesion: 0.14
Nodes (25): amountText(), changesXml(), CLAIM_LEDGERS, EARNING, entryXml(), envelope(), fingerprint(), flag() (+17 more)

### Community 126 - "Community 126"
Cohesion: 0.16
Nodes (24): cleanText(), apart(), cell(), compareRows(), count(), decodeTally(), ENTRIES, fromCsv() (+16 more)

### Community 127 - "Community 127"
Cohesion: 0.16
Nodes (22): FileField(), IMPORT_NOTE, ImportBlock(), LEDGER_COLUMNS, many(), MastersSheet(), ReconcileSheet(), RESULT_COLUMNS (+14 more)

### Community 128 - "Community 128"
Cohesion: 0.15
Nodes (21): itItem(), ox1Waiting(), shiftItem(), waitingCount(), waitingFor(), taskPage(), EXIT_FLOW, exitItem() (+13 more)

### Community 129 - "Community 129"
Cohesion: 0.19
Nodes (21): DOM, Item(), openFile(), sentWords(), TONE, randomCode(), allSuggestions(), box (+13 more)

### Community 130 - "Community 130"
Cohesion: 0.09
Nodes (21): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX, DATE_MIN, EMAIL, GSTIN, MAX_QTY (+13 more)

### Community 131 - "Community 131"
Cohesion: 0.21
Nodes (21): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents() (+13 more)

### Community 132 - "Community 132"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 133 - "Community 133"
Cohesion: 0.16
Nodes (23): advanceVoucher(), claimItem(), claimVouchers(), deductionItem(), earningItem(), guidOf(), item(), makeVoucher() (+15 more)

### Community 134 - "Community 134"
Cohesion: 0.16
Nodes (21): ERROR_WORDS, LANG_WORD, MIC_BLOCKED, norm(), noVoiceMessage(), offline(), pickVoice(), plain() (+13 more)

### Community 135 - "Community 135"
Cohesion: 0.16
Nodes (20): cell(), ReportList(), Reports(), Run(), TONE_DOM, RT3_GROUPS, GROUP_DOM, BY_REPORT_GROUP (+12 more)

### Community 136 - "Community 136"
Cohesion: 0.26
Nodes (21): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), ctcFor() (+13 more)

### Community 137 - "Community 137"
Cohesion: 0.18
Nodes (18): csvText(), dateValue(), dayText(), download(), exportTable(), INR(), moneyValue(), MONTHS (+10 more)

### Community 138 - "Community 138"
Cohesion: 0.23
Nodes (20): anniversary(), dayNo(), depreciation(), disposalFigures(), engine(), accRaw(), fullOn(), lifeYear() (+12 more)

### Community 139 - "Community 139"
Cohesion: 0.21
Nodes (19): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+11 more)

### Community 140 - "Community 140"
Cohesion: 0.21
Nodes (19): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+11 more)

### Community 141 - "Community 141"
Cohesion: 0.18
Nodes (16): COMPANY, companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+8 more)

### Community 142 - "Community 142"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 143 - "Community 143"
Cohesion: 0.22
Nodes (18): Settings(), admin(), compOffRule(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry() (+10 more)

### Community 144 - "Community 144"
Cohesion: 0.24
Nodes (18): getChecklist(), requiredOpen(), tasksFrom(), startExitPlan(), box(), copy(), DONE_KIND, fail() (+10 more)

### Community 145 - "Community 145"
Cohesion: 0.18
Nodes (16): context(), peopleIndex(), readDays(), applyRow(), COLUMNS, context(), LEAVE_BALANCES_FORM, notes() (+8 more)

### Community 146 - "Community 146"
Cohesion: 0.14
Nodes (15): LIST_KEYS, bare(), buildSeedPack(), checkSeedPack(), countsOf(), DROP, FORBIDDEN, SEED_KIND (+7 more)

### Community 147 - "Community 147"
Cohesion: 0.20
Nodes (14): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+6 more)

### Community 148 - "Community 148"
Cohesion: 0.20
Nodes (17): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportFile() (+9 more)

### Community 149 - "Community 149"
Cohesion: 0.16
Nodes (15): attentionItems(), dashCounts(), dashPlan(), dashTiles(), LISTS, num(), payrollState(), plural() (+7 more)

### Community 150 - "Community 150"
Cohesion: 0.29
Nodes (16): active(), BELL_MODES, bellMode(), companyOn(), eventOf(), eventsFor(), fail(), mayManageNotifications() (+8 more)

### Community 151 - "Community 151"
Cohesion: 0.21
Nodes (15): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+7 more)

### Community 152 - "Community 152"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 153 - "Community 153"
Cohesion: 0.27
Nodes (14): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+6 more)

### Community 154 - "Community 154"
Cohesion: 0.15
Nodes (9): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+1 more)

### Community 155 - "Community 155"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 156 - "Community 156"
Cohesion: 0.24
Nodes (14): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+6 more)

### Community 157 - "Community 157"
Cohesion: 0.32
Nodes (12): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+4 more)

### Community 158 - "Community 158"
Cohesion: 0.22
Nodes (12): ASK_VERB, HINGLISH, inLang(), PHRASES, RAISE_VERB, SAY, sentences(), toEnglish() (+4 more)

### Community 159 - "Community 159"
Cohesion: 0.35
Nodes (12): SOURCES, applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openPositions(), SENT (+4 more)

### Community 160 - "Community 160"
Cohesion: 0.29
Nodes (11): ColumnsButton(), ExportMenu(), Field(), FilterChips(), FiltersButton(), FORMATS, Icon(), SortControl() (+3 more)

### Community 161 - "Community 161"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 162 - "Community 162"
Cohesion: 0.18
Nodes (9): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DONE_IS_APPROVED, ICON, MAP, MODULE_LABEL (+1 more)

### Community 163 - "Community 163"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 164 - "Community 164"
Cohesion: 0.27
Nodes (9): detachedRows(), Row(), tdClass(), text(), cardColumns(), cellKinds(), labelTable(), MoreButton() (+1 more)

### Community 165 - "Community 165"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 166 - "Community 166"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 167 - "Community 167"
Cohesion: 0.31
Nodes (8): AUDIT_KINDS, empty(), eventsFor(), read(), fail(), mayChangeNovaSettings(), novaVoiceEnabled(), setNovaVoice()

### Community 168 - "Community 168"
Cohesion: 0.36
Nodes (8): axisFormat(), group, inr(), inrCompact(), one, sign(), upTo1, upTo2

### Community 169 - "Community 169"
Cohesion: 0.36
Nodes (7): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS, N_PATH

### Community 170 - "Community 170"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 171 - "Community 171"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 172 - "Community 172"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 173 - "Community 173"
Cohesion: 0.70
Nodes (4): createdOnOf(), officeDayOf(), read(), recordCreated()

### Community 174 - "Community 174"
Cohesion: 0.60
Nodes (4): allMail(), empty(), links, read()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1561 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 19` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 35`, `Community 36`, `Community 38`, `Community 39`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 47`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 82`, `Community 84`, `Community 85`, `Community 87`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 104`, `Community 105`, `Community 107`, `Community 108`, `Community 109`, `Community 111`, `Community 113`, `Community 114`, `Community 115`, `Community 116`, `Community 117`, `Community 120`, `Community 121`, `Community 122`, `Community 123`, `Community 128`, `Community 132`, `Community 133`, `Community 139`, `Community 140`, `Community 143`, `Community 144`, `Community 148`, `Community 150`, `Community 151`, `Community 153`, `Community 154`, `Community 157`, `Community 163`, `Community 167`?**
  _High betweenness centrality (0.114) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.017924528301886792 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 96` to `Community 3`, `Community 5`, `Community 9`, `Community 10`, `Community 11`, `Community 14`, `Community 17`, `Community 18`, `Community 19`, `Community 21`, `Community 22`, `Community 23`, `Community 25`, `Community 26`, `Community 27`, `Community 32`, `Community 35`, `Community 37`, `Community 39`, `Community 41`, `Community 44`, `Community 45`, `Community 47`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 57`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 70`, `Community 71`, `Community 73`, `Community 74`, `Community 75`, `Community 77`, `Community 78`, `Community 82`, `Community 85`, `Community 87`, `Community 88`, `Community 89`, `Community 91`, `Community 94`, `Community 97`, `Community 99`, `Community 100`, `Community 106`, `Community 107`, `Community 108`, `Community 109`, `Community 113`, `Community 114`, `Community 115`, `Community 116`, `Community 117`, `Community 118`, `Community 120`, `Community 121`, `Community 122`, `Community 125`, `Community 129`, `Community 131`, `Community 132`, `Community 137`, `Community 139`, `Community 144`, `Community 146`, `Community 147`, `Community 148`, `Community 150`, `Community 167`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.021764477263894286 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 7` to `Community 128`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 135`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 136`, `Community 14`, `Community 15`, `Community 16`, `Community 143`, `Community 17`, `Community 18`, `Community 20`, `Community 149`, `Community 13`, `Community 23`, `Community 25`, `Community 27`, `Community 28`, `Community 29`, `Community 0`, `Community 33`, `Community 35`, `Community 37`, `Community 38`, `Community 40`, `Community 42`, `Community 43`, `Community 44`, `Community 49`, `Community 52`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 63`, `Community 67`, `Community 68`, `Community 71`, `Community 72`, `Community 76`, `Community 79`, `Community 84`, `Community 88`, `Community 90`, `Community 92`, `Community 96`, `Community 99`, `Community 103`, `Community 104`, `Community 111`, `Community 122`, `Community 127`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.024404761904761905 - nodes in this community are weakly interconnected._