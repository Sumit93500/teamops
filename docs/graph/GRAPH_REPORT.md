# Graph Report - officeos  (2026-12-24)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8970 nodes · 45679 edges · 166 communities (163 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 677 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 604 edges
2. `getUser()` - 588 edges
3. `useData()` - 469 edges
4. `logEvent()` - 381 edges
5. `formatDay()` - 378 edges
6. `useToast()` - 348 edges
7. `bump()` - 334 edges
8. `Card()` - 319 edges
9. `pageUrl()` - 289 edges
10. `save()` - 273 edges

## Surprising Connections (you probably didn't know these)
- `monthYear()` --calls--> `monthName()`  [EXTRACTED]
  app/src/ui/leaveband.jsx → assets/js/ui/leave-view.js
- `people()` --calls--> `plural()`  [EXTRACTED]
  app/src/pages/SalaryStructure.jsx → assets/js/ui/leave-view.js
- `submit()` --indirect_call--> `note()`  [INFERRED]
  app/src/components/Decision.jsx → assets/js/data/visits.js
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js
- `box()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/exit-recovery.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (166 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (293): badgeOf(), DeltaChip(), Icon(), Reason(), Ring(), Spark(), StatCard(), StatStrip() (+285 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (289): assetWhat(), movementEvent(), assetTitle(), applyPermissions(), CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest() (+281 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (266): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), monthlyRuns(), defaultMonth() (+258 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (194): initialsOf(), PAGE, NotPorted(), AttendanceRequests(), Content(), BulkAttendance(), Content(), IDS (+186 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (198): described(), Field(), Input(), Select(), TextArea(), Modal(), useSession(), RulesDialog() (+190 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (165): CHIP_ARROW, NO_DATA, Tabs(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect() (+157 more)

### Community 6 - "Community 6"
Cohesion: 0.05
Nodes (174): EmptyState(), useConfirm(), Segmented(), Person(), Card(), Pill(), useData(), Engagement() (+166 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (151): statusPillEl(), chainEvents(), assetApprovers(), Actions(), entryOf(), Muted(), names(), activityItems() (+143 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (147): leaveWhat(), assetName(), assetOutcome(), emptyNote(), isAsset(), requestItems(), requestName(), updateNodes() (+139 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (120): ConfirmContext, ConfirmDialog(), ConfirmProvider(), PersonSub(), Switch(), CloseIcon(), DISCARD, focusables() (+112 more)

### Community 10 - "Community 10"
Cohesion: 0.03
Nodes (123): ASSET_FLOW, CORRECTION_FLOW, decider(), DecisionButtons(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW (+115 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (124): approvalItems(), claimItems(), leaveRow(), cardLink(), shiftBadge(), visitBadge(), getCurrentRole(), depthInPages() (+116 more)

### Community 12 - "Community 12"
Cohesion: 0.03
Nodes (101): ATT_REQUESTS, EXPORT_PAY, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, PETTY_CASH (+93 more)

### Community 13 - "Community 13"
Cohesion: 0.04
Nodes (98): Kv(), bump(), Content(), issuedOn(), IssueForm(), JobRulesCard(), Letters(), ReminderRulesCard() (+90 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (102): datesOf(), LIVE, localDay(), MyPlacesCard(), personName(), placeRows(), PlaceSettingsCard(), PlacesReview() (+94 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (103): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+95 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (97): CATEGORIES, CATEGORY_KEYS, chainFor(), EXPENSE_POLICY, needsReceipt(), STAGES, applied(), approverMustPay() (+89 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (95): createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay(), employmentPeriod(), employmentState(), isEmployedOn() (+87 more)

### Community 18 - "Community 18"
Cohesion: 0.06
Nodes (96): localDay(), noticeActions(), exitPlanRecord(), badReason(), clean(), copy(), fail(), isMonth() (+88 more)

### Community 19 - "Community 19"
Cohesion: 0.05
Nodes (82): NotBuilt(), rangeFor(), CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf() (+74 more)

### Community 20 - "Community 20"
Cohesion: 0.05
Nodes (86): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+78 more)

### Community 21 - "Community 21"
Cohesion: 0.05
Nodes (82): claimText(), ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+74 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (77): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+69 more)

### Community 23 - "Community 23"
Cohesion: 0.05
Nodes (75): LEAVE_POLICY, clearError(), form, showError(), activeInput, addBtn, buildCard(), clearError() (+67 more)

### Community 24 - "Community 24"
Cohesion: 0.07
Nodes (79): parseCsv(), ABOUT, active(), addEntry(), applyImport(), audit(), BAND_MAX, can() (+71 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (74): audiencePeople(), DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, badText(), boxOf() (+66 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (42): git(), audit_kinds(), check(), files(), probe(), read(), scan(), helper_keys() (+34 more)

### Community 27 - "Community 27"
Cohesion: 0.08
Nodes (70): Content(), ICON, PayrollInputs(), TABS, advancePast(), AdvancesPayTab(), BonusesTab(), EligibleDialog() (+62 more)

### Community 28 - "Community 28"
Cohesion: 0.05
Nodes (73): allAssetRequests(), allRegularizations(), activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, chainEvents() (+65 more)

### Community 29 - "Community 29"
Cohesion: 0.10
Nodes (74): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+66 more)

### Community 30 - "Community 30"
Cohesion: 0.08
Nodes (69): dayProblem(), checkInRefusal(), checkOutRefusal(), MODES, storedRecord(), checkInFrom(), checkOutNow(), choiceRefusal() (+61 more)

### Community 31 - "Community 31"
Cohesion: 0.08
Nodes (67): expenseTitle(), salaryTitle(), ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, rupees(), UNVERIFIED_TEXT (+59 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (67): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+59 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (65): correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightCheckOutJudge(), nightFixHours(), nightFixWindow(), setNightFixHours(), setNightFixWindow() (+57 more)

### Community 34 - "Community 34"
Cohesion: 0.06
Nodes (52): isStockOnlyCategory(), MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), byName() (+44 more)

### Community 35 - "Community 35"
Cohesion: 0.11
Nodes (66): goalSettingClosed(), goalSettingOpen(), goalWindow(), joined(), periodFor(), active(), addGoalComment(), addProgress() (+58 more)

### Community 36 - "Community 36"
Cohesion: 0.07
Nodes (53): getVersion(), listeners, subscribe(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls() (+45 more)

### Community 37 - "Community 37"
Cohesion: 0.14
Nodes (66): itDeskNumbers(), itLookup(), spec(), active(), addComment(), addRequest(), approveRequest(), assigneeOnly() (+58 more)

### Community 38 - "Community 38"
Cohesion: 0.08
Nodes (57): tabTitle(), signOutNow(), About(), AboutThisApp(), Content(), Details(), plural(), Appearance() (+49 more)

### Community 39 - "Community 39"
Cohesion: 0.07
Nodes (58): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+50 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (60): hrRoute(), addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr() (+52 more)

### Community 41 - "Community 41"
Cohesion: 0.09
Nodes (62): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+54 more)

### Community 42 - "Community 42"
Cohesion: 0.07
Nodes (51): APP_ALSO, RequireRoute(), routeAccess(), PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage() (+43 more)

### Community 43 - "Community 43"
Cohesion: 0.07
Nodes (53): NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES, getCurrentUser(), getCurrentUserLabel(), getSession(), isSignedIn() (+45 more)

### Community 44 - "Community 44"
Cohesion: 0.08
Nodes (58): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+50 more)

### Community 45 - "Community 45"
Cohesion: 0.07
Nodes (55): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+47 more)

### Community 46 - "Community 46"
Cohesion: 0.09
Nodes (57): BANNER, CelebrationBanner(), CelebrationPrefs(), CelebrationsCard(), clock(), Confetti(), Face(), first() (+49 more)

### Community 47 - "Community 47"
Cohesion: 0.12
Nodes (57): RKEY(), ResignationCard(), assetsHeldBy(), logEvent(), applyDueExits(), clean(), close(), completeExit() (+49 more)

### Community 48 - "Community 48"
Cohesion: 0.07
Nodes (54): CSV_LIMITS, decodeText(), RFC-4180, protectCell(), quote(), toCsv(), tooMany(), utf8() (+46 more)

### Community 49 - "Community 49"
Cohesion: 0.07
Nodes (52): Attention(), clock12(), firstName(), greetingFor(), Hero(), Icon(), ITEM_ICON, markNeeded() (+44 more)

### Community 50 - "Community 50"
Cohesion: 0.11
Nodes (56): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+48 more)

### Community 51 - "Community 51"
Cohesion: 0.08
Nodes (49): ACTION_MARK, contextFor(), EMOJI, emojiFor(), hinted(), hintKey(), Icon(), markHinted() (+41 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (50): cell(), advanceSource(), change(), heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue() (+42 more)

### Community 53 - "Community 53"
Cohesion: 0.07
Nodes (44): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+36 more)

### Community 54 - "Community 54"
Cohesion: 0.08
Nodes (51): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), empty(), eventsFor(), read() (+43 more)

### Community 55 - "Community 55"
Cohesion: 0.16
Nodes (52): active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy(), createPersonalTask() (+44 more)

### Community 56 - "Community 56"
Cohesion: 0.08
Nodes (47): Badge(), PersonCell(), Stepper(), statusRank(), decidedAt(), LeaveApprovals(), stageBadge(), STATS (+39 more)

### Community 57 - "Community 57"
Cohesion: 0.13
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 58 - "Community 58"
Cohesion: 0.09
Nodes (47): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+39 more)

### Community 59 - "Community 59"
Cohesion: 0.11
Nodes (47): viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD (+39 more)

### Community 60 - "Community 60"
Cohesion: 0.10
Nodes (47): activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy(), DEFAULT_CHECKLISTS (+39 more)

### Community 61 - "Community 61"
Cohesion: 0.08
Nodes (37): COMPANY, companyInitial(), PRODUCT, clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+29 more)

### Community 62 - "Community 62"
Cohesion: 0.08
Nodes (44): subscribePrefs(), OfficeMark(), inRail(), useMedia(), cache, listeners, memory, OPEN_KEY() (+36 more)

### Community 63 - "Community 63"
Cohesion: 0.10
Nodes (47): newest(), oldest(), read(), when(), approverWords(), DayFixDialog(), described(), fieldError() (+39 more)

### Community 64 - "Community 64"
Cohesion: 0.11
Nodes (47): departmentName(), initialsFrom(), orDash(), profileOf(), active(), addLetter(), allLetters(), BODY_MAX (+39 more)

### Community 65 - "Community 65"
Cohesion: 0.11
Nodes (47): RecordChangeDialog(), active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays() (+39 more)

### Community 66 - "Community 66"
Cohesion: 0.08
Nodes (45): depFields(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL (+37 more)

### Community 67 - "Community 67"
Cohesion: 0.11
Nodes (44): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents() (+36 more)

### Community 68 - "Community 68"
Cohesion: 0.08
Nodes (43): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), cleanAuditFilters() (+35 more)

### Community 69 - "Community 69"
Cohesion: 0.11
Nodes (45): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+37 more)

### Community 70 - "Community 70"
Cohesion: 0.13
Nodes (46): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+38 more)

### Community 71 - "Community 71"
Cohesion: 0.11
Nodes (45): box, companyValues(), ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest() (+37 more)

### Community 72 - "Community 72"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 73 - "Community 73"
Cohesion: 0.10
Nodes (43): copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES, mine(), randomHex() (+35 more)

### Community 74 - "Community 74"
Cohesion: 0.11
Nodes (43): load(), box(), aBox(), cancelNoticeAction(), clean(), copy(), fail(), gBox() (+35 more)

### Community 75 - "Community 75"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (42): save(), active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS (+34 more)

### Community 77 - "Community 77"
Cohesion: 0.08
Nodes (32): EXIT_STATUS, PLAN_STATUS, SALARY_CATEGORY, SALARY_REASONS, active(), APP_STATE, appCounts(), appOf() (+24 more)

### Community 78 - "Community 78"
Cohesion: 0.13
Nodes (38): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), box() (+30 more)

### Community 79 - "Community 79"
Cohesion: 0.15
Nodes (39): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+31 more)

### Community 80 - "Community 80"
Cohesion: 0.09
Nodes (38): oneOnOnesDue(), active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy() (+30 more)

### Community 81 - "Community 81"
Cohesion: 0.12
Nodes (35): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+27 more)

### Community 82 - "Community 82"
Cohesion: 0.17
Nodes (38): check(), checkPerson(), answerOffer(), cancelOffer(), CTC_MAX, decideOffer(), deptName(), issueOffer() (+30 more)

### Community 83 - "Community 83"
Cohesion: 0.13
Nodes (36): AreaChart(), AreaPlot, BarChart(), BarPlot, CHART_EMPTY, chartTable(), DonutChart(), DonutPlot (+28 more)

### Community 84 - "Community 84"
Cohesion: 0.12
Nodes (35): cache, closeAllTabs(), closeOtherTabs(), closeTab(), emit(), homeTab(), Icon(), leaving (+27 more)

### Community 85 - "Community 85"
Cohesion: 0.11
Nodes (31): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+23 more)

### Community 86 - "Community 86"
Cohesion: 0.15
Nodes (32): Content(), MyVisits(), NONE, STATUS_OPTIONS, Content(), link(), NONE, TeamVisits() (+24 more)

### Community 87 - "Community 87"
Cohesion: 0.17
Nodes (35): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), choicesFor() (+27 more)

### Community 88 - "Community 88"
Cohesion: 0.11
Nodes (31): signInAs(), BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, AuthLayout(), BrandPanel() (+23 more)

### Community 89 - "Community 89"
Cohesion: 0.16
Nodes (35): shiftName(), activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow() (+27 more)

### Community 90 - "Community 90"
Cohesion: 0.10
Nodes (31): applyRow(), bad(), byName(), COLUMNS, context(), EMPLOYEES_FORM, example(), lower() (+23 more)

### Community 91 - "Community 91"
Cohesion: 0.18
Nodes (33): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), policyLossOfPay(), policyLossOfPayFrom(), shiftLossOfPay() (+25 more)

### Community 92 - "Community 92"
Cohesion: 0.14
Nodes (31): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+23 more)

### Community 93 - "Community 93"
Cohesion: 0.10
Nodes (31): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+23 more)

### Community 94 - "Community 94"
Cohesion: 0.15
Nodes (33): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), change(), check(), checkCard() (+25 more)

### Community 95 - "Community 95"
Cohesion: 0.09
Nodes (33): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+25 more)

### Community 96 - "Community 96"
Cohesion: 0.12
Nodes (29): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+21 more)

### Community 97 - "Community 97"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 98 - "Community 98"
Cohesion: 0.16
Nodes (32): date(), qtyHundredths(), stockApplyRow(), stockContext(), active(), addMovement(), addStockItem(), copy() (+24 more)

### Community 99 - "Community 99"
Cohesion: 0.20
Nodes (31): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+23 more)

### Community 100 - "Community 100"
Cohesion: 0.16
Nodes (31): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+23 more)

### Community 101 - "Community 101"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 102 - "Community 102"
Cohesion: 0.13
Nodes (30): n(), perfNews(), perfNewsCount(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box() (+22 more)

### Community 103 - "Community 103"
Cohesion: 0.17
Nodes (30): itItem(), ox1Waiting(), shiftItem(), waitingFor(), planTaskItem(), exitTasksFor(), shiftIdOn(), active() (+22 more)

### Community 104 - "Community 104"
Cohesion: 0.14
Nodes (28): Content(), EXIT_TONE, Exits(), ICON, LIVE, NoticeCard(), planUrl(), Content() (+20 more)

### Community 105 - "Community 105"
Cohesion: 0.14
Nodes (29): Attachment(), getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy() (+21 more)

### Community 106 - "Community 106"
Cohesion: 0.18
Nodes (31): checkInChoices(), active(), card(), clip(), dateFrom(), DAYS, done(), firstName() (+23 more)

### Community 107 - "Community 107"
Cohesion: 0.14
Nodes (29): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+21 more)

### Community 108 - "Community 108"
Cohesion: 0.12
Nodes (29): PAGES, signedIn(), getOffice(), BUDGET_MAX, check(), closeRequisition(), decidedBy(), decidedRequisitions() (+21 more)

### Community 109 - "Community 109"
Cohesion: 0.14
Nodes (30): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+22 more)

### Community 110 - "Community 110"
Cohesion: 0.12
Nodes (29): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), RANGES, RATE_RANGE (+21 more)

### Community 111 - "Community 111"
Cohesion: 0.16
Nodes (29): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+21 more)

### Community 112 - "Community 112"
Cohesion: 0.19
Nodes (29): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+21 more)

### Community 113 - "Community 113"
Cohesion: 0.18
Nodes (27): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), withNewEngine(), monthLabel(), now() (+19 more)

### Community 114 - "Community 114"
Cohesion: 0.13
Nodes (27): PLAN_STATUS, PAY_STATE, active(), cleanFilters(), clearSavedFilters(), dateFilters, DEFS, deptFilter() (+19 more)

### Community 115 - "Community 115"
Cohesion: 0.21
Nodes (28): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+20 more)

### Community 116 - "Community 116"
Cohesion: 0.14
Nodes (28): alertText(), approverNames(), askedMonth, attendanceCheck(), buildRow(), checkItem(), dayOf(), monthLabel() (+20 more)

### Community 117 - "Community 117"
Cohesion: 0.15
Nodes (26): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+18 more)

### Community 118 - "Community 118"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 119 - "Community 119"
Cohesion: 0.16
Nodes (27): addRow(), application(), candidateFor(), duplicatesOf(), ENDED, linkOpening(), LIVE_OFFER, log() (+19 more)

### Community 120 - "Community 120"
Cohesion: 0.10
Nodes (8): initScrollHints(), edges(), revealPicked(), scan(), startTabStrips(), wire(), wired, ToastProvider()

### Community 121 - "Community 121"
Cohesion: 0.12
Nodes (22): celebrationFields(), Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural() (+14 more)

### Community 122 - "Community 122"
Cohesion: 0.17
Nodes (26): HR_KINDS, KIND_INFO, SLA_DEFAULTS, active(), copy(), currentRules(), defaultRules(), fail() (+18 more)

### Community 123 - "Community 123"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 124 - "Community 124"
Cohesion: 0.21
Nodes (24): axisFormat(), niceScale(), colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, arcPoint() (+16 more)

### Community 125 - "Community 125"
Cohesion: 0.16
Nodes (25): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+17 more)

### Community 126 - "Community 126"
Cohesion: 0.18
Nodes (23): allEvents(), active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check(), fail() (+15 more)

### Community 127 - "Community 127"
Cohesion: 0.12
Nodes (19): RT3_GROUPS, GROUP_DOM, INFO, isPl1Page(), mayOpenPl1Page(), PL1_NAV, POLICY_ICON, BY_REPORT_GROUP (+11 more)

### Community 128 - "Community 128"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 129 - "Community 129"
Cohesion: 0.32
Nodes (22): active(), askIfLow(), askTopup(), bookOf(), clean(), copy(), decideTopup(), decideVoucher() (+14 more)

### Community 130 - "Community 130"
Cohesion: 0.15
Nodes (21): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+13 more)

### Community 131 - "Community 131"
Cohesion: 0.10
Nodes (17): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+9 more)

### Community 132 - "Community 132"
Cohesion: 0.19
Nodes (20): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+12 more)

### Community 133 - "Community 133"
Cohesion: 0.18
Nodes (20): active(), calendarItems(), calendarPeople(), calendarScopes(), dates(), fail(), isApprover(), isLeap() (+12 more)

### Community 134 - "Community 134"
Cohesion: 0.24
Nodes (20): candidatesFor(), searchCandidates(), mayRecordOutcome(), mayDecideOffer(), offersFor(), offersWaitingFor(), relation(), seesPay() (+12 more)

### Community 135 - "Community 135"
Cohesion: 0.14
Nodes (18): waitingCount(), ANNOUNCEMENTS, attentionItems(), dashCounts(), dashPlan(), dashTiles(), dueTasks(), LISTS (+10 more)

### Community 136 - "Community 136"
Cohesion: 0.21
Nodes (18): panelChoices(), box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS, applicationOf() (+10 more)

### Community 137 - "Community 137"
Cohesion: 0.20
Nodes (18): cache, clean(), DEFAULTS, emit(), getRaw(), key(), listeners, markNoticeSeen() (+10 more)

### Community 138 - "Community 138"
Cohesion: 0.19
Nodes (16): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+8 more)

### Community 139 - "Community 139"
Cohesion: 0.22
Nodes (17): admin(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail(), lateHalfDays() (+9 more)

### Community 140 - "Community 140"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 141 - "Community 141"
Cohesion: 0.27
Nodes (16): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+8 more)

### Community 142 - "Community 142"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 143 - "Community 143"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 144 - "Community 144"
Cohesion: 0.17
Nodes (11): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+3 more)

### Community 145 - "Community 145"
Cohesion: 0.30
Nodes (15): SOURCES, applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope(), openPositions() (+7 more)

### Community 146 - "Community 146"
Cohesion: 0.15
Nodes (9): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+1 more)

### Community 147 - "Community 147"
Cohesion: 0.26
Nodes (14): after(), blankSession(), daySummary(), forgotCheckOut(), gapMinutes(), MAX_SESSION_MIN, mins(), newSession() (+6 more)

### Community 148 - "Community 148"
Cohesion: 0.16
Nodes (14): BONUS_MAX, CLOSED_LABELS, DEFAULT_CRITERIA, LEVELS, MAX_CRITERIA, number(), problem(), recSettings() (+6 more)

### Community 149 - "Community 149"
Cohesion: 0.21
Nodes (13): chipFor(), COMPANY_ROW, fail(), festivalFor(), FESTIVALS, festivalThemes(), KNOWN, LEAD_DAYS (+5 more)

### Community 150 - "Community 150"
Cohesion: 0.24
Nodes (12): addProvisionalClient(), clean(), CLIENT_MAX, CLIENT_MIN, CLIENTS, clientsToReview(), confirmClient(), fail() (+4 more)

### Community 151 - "Community 151"
Cohesion: 0.22
Nodes (12): ASK_VERB, HINGLISH, inLang(), PHRASES, RAISE_VERB, SAY, sentences(), toEnglish() (+4 more)

### Community 152 - "Community 152"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 153 - "Community 153"
Cohesion: 0.25
Nodes (10): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+2 more)

### Community 154 - "Community 154"
Cohesion: 0.44
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 155 - "Community 155"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 156 - "Community 156"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 157 - "Community 157"
Cohesion: 0.36
Nodes (7): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS, N_PATH

### Community 158 - "Community 158"
Cohesion: 0.36
Nodes (8): ATTENDANCE_KINDS, daysIn(), KIND, lastMonths(), leaveHeat(), myAttendanceHeat(), pad(), WORD

### Community 159 - "Community 159"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 160 - "Community 160"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 161 - "Community 161"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 162 - "Community 162"
Cohesion: 0.60
Nodes (5): byName(), MAX_LEVELS, orgChart(), orgLineOf(), orgPathTo()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1521 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 2` to `Community 0`, `Community 1`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 23`, `Community 24`, `Community 25`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 35`, `Community 37`, `Community 39`, `Community 40`, `Community 41`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 63`, `Community 64`, `Community 65`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 90`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 98`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 114`, `Community 115`, `Community 116`, `Community 118`, `Community 121`, `Community 122`, `Community 123`, `Community 125`, `Community 126`, `Community 128`, `Community 129`, `Community 132`, `Community 133`, `Community 134`, `Community 136`, `Community 138`, `Community 139`, `Community 140`, `Community 141`, `Community 144`, `Community 146`, `Community 149`, `Community 150`, `Community 155`?**
  _High betweenness centrality (0.143) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.019443133553563002 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 4` to `Community 0`, `Community 2`, `Community 3`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 13`, `Community 142`, `Community 15`, `Community 14`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 27`, `Community 31`, `Community 36`, `Community 38`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 49`, `Community 51`, `Community 56`, `Community 57`, `Community 58`, `Community 61`, `Community 62`, `Community 63`, `Community 65`, `Community 84`, `Community 86`, `Community 88`, `Community 104`, `Community 105`, `Community 113`, `Community 117`, `Community 121`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.016177739430543573 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 47` to `Community 128`, `Community 129`, `Community 132`, `Community 5`, `Community 133`, `Community 136`, `Community 141`, `Community 14`, `Community 15`, `Community 144`, `Community 18`, `Community 19`, `Community 148`, `Community 149`, `Community 24`, `Community 25`, `Community 27`, `Community 29`, `Community 31`, `Community 32`, `Community 35`, `Community 37`, `Community 40`, `Community 41`, `Community 44`, `Community 45`, `Community 46`, `Community 48`, `Community 52`, `Community 54`, `Community 55`, `Community 57`, `Community 59`, `Community 60`, `Community 63`, `Community 64`, `Community 65`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 82`, `Community 85`, `Community 87`, `Community 94`, `Community 98`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 105`, `Community 106`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 114`, `Community 115`, `Community 118`, `Community 119`, `Community 122`, `Community 123`, `Community 125`, `Community 126`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.02314388120839734 - nodes in this community are weakly interconnected._