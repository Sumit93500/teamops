# Graph Report - officeos  (2026-12-15)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 7408 nodes · 37608 edges · 145 communities (142 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 552 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 533 edges
2. `useSession()` - 493 edges
3. `useData()` - 384 edges
4. `formatDay()` - 333 edges
5. `useToast()` - 327 edges
6. `bump()` - 315 edges
7. `logEvent()` - 302 edges
8. `Card()` - 261 edges
9. `el()` - 261 edges
10. `pageUrl()` - 243 edges

## Surprising Connections (you probably didn't know these)
- `DeptForm()` --indirect_call--> `addDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `DeptForm()` --indirect_call--> `updateDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `deleteEvent()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/company-events.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (145 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.04
Nodes (223): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+215 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (200): initialsOf(), PageHeader(), tabTitle(), signOutNow(), NotPorted(), About(), Appearance(), ApplyLeave() (+192 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (224): leaveWhat(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceNodes(), barLook() (+216 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (212): ColumnChart(), NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace() (+204 more)

### Community 4 - "Community 4"
Cohesion: 0.02
Nodes (204): assetWhat(), movementEvent(), applyPermissions(), allAssetRequests(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, CATEGORY_KEYS (+196 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (189): chainEvents(), claimItems(), activityNodes(), activityText(), CardTitle(), emptyRow(), flaggedSince(), HrDashboard() (+181 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (169): Badge(), badgeOf(), Icon(), NotBuilt(), PersonCell(), Reason(), Ring(), StatCard() (+161 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (151): bellWhat(), itRows(), getCurrentUserId(), assetsFor(), headcountByDepartment(), clearError(), showError(), submitAssign() (+143 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (136): names(), withText(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), expenseSpendChart(), headcountChart() (+128 more)

### Community 9 - "Community 9"
Cohesion: 0.06
Nodes (109): DownloadMenu(), FilterSearch(), IconButton(), PRESETS, rangeWords(), SelectField(), Toggle(), ICON (+101 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (116): audiencePeople(), audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box (+108 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (114): ASSET_FLOW, CORRECTION_FLOW, decider(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW (+106 more)

### Community 12 - "Community 12"
Cohesion: 0.04
Nodes (107): monthSpan(), activityItems(), claimText(), EVENT, FinanceDashboard(), ICONS, people(), ROW_STATUS (+99 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (99): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+91 more)

### Community 14 - "Community 14"
Cohesion: 0.04
Nodes (89): mayOpenTeamVisits(), mayOpenTeamTasks(), ok, NAV, OTHER_PAGES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel() (+81 more)

### Community 15 - "Community 15"
Cohesion: 0.06
Nodes (89): EmptyState(), NO_DATA, DateRange(), FilterBar(), FilterSelect(), rangeFor(), countText(), nounOf() (+81 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (94): askWhom(), viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS (+86 more)

### Community 17 - "Community 17"
Cohesion: 0.06
Nodes (100): planTaskItem(), assetsHeldBy(), logEvent(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem() (+92 more)

### Community 18 - "Community 18"
Cohesion: 0.06
Nodes (95): datesOf(), ExtraOffices(), extraOfficesStart(), LIVE, MyPlacesCard(), personName(), PLACE_FLOW, placeRows() (+87 more)

### Community 19 - "Community 19"
Cohesion: 0.05
Nodes (68): ConfirmContext, ConfirmDialog(), ConfirmProvider(), Person(), CloseIcon(), DISCARD, focusables(), useDialogFocus() (+60 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (82): ADV_TONE, ADVANCE_FLOW, advanceItem(), advanceRows(), CLAIM_KINDS, csv(), datesOf(), STATE_TONE (+74 more)

### Community 21 - "Community 21"
Cohesion: 0.06
Nodes (75): useConfirm(), Kv(), Card(), ACTION, ChangeForm(), Content(), day(), HomeCard() (+67 more)

### Community 22 - "Community 22"
Cohesion: 0.10
Nodes (79): bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), HEALTH_DOM, measureText() (+71 more)

### Community 23 - "Community 23"
Cohesion: 0.10
Nodes (76): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+68 more)

### Community 24 - "Community 24"
Cohesion: 0.09
Nodes (74): anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain, checkAgainstRecord() (+66 more)

### Community 25 - "Community 25"
Cohesion: 0.06
Nodes (72): balanceRows(), overWarning(), Calendar(), pad(), skippedEntry(), workingDaysAfter(), seedDays(), dates() (+64 more)

### Community 26 - "Community 26"
Cohesion: 0.10
Nodes (68): Calibration(), Distribution(), Steps(), uniq(), REC_TONE, adjustRating(), badReason(), boxed() (+60 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (64): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+56 more)

### Community 28 - "Community 28"
Cohesion: 0.09
Nodes (67): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+59 more)

### Community 29 - "Community 29"
Cohesion: 0.06
Nodes (60): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+52 more)

### Community 30 - "Community 30"
Cohesion: 0.08
Nodes (63): Icon(), ICONS, issuedOn(), JobHistoryCard(), LetterDialog(), LetterPaper(), MyLettersCard(), RecordChangeDialog() (+55 more)

### Community 31 - "Community 31"
Cohesion: 0.07
Nodes (63): ALSO_FOR_MANAGERS, ROUTES, actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvesRun() (+55 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (57): Content(), ItDashboard(), itDeskNumbers(), latest(), percentOf(), RequestTable(), view(), Content() (+49 more)

### Community 33 - "Community 33"
Cohesion: 0.08
Nodes (59): blank(), DelegationCard(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range() (+51 more)

### Community 34 - "Community 34"
Cohesion: 0.09
Nodes (58): monthlyRuns(), byName(), salaryRows(), absencesIn(), actorWith(), approveProblem(), approversFor(), approves() (+50 more)

### Community 35 - "Community 35"
Cohesion: 0.08
Nodes (58): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+50 more)

### Community 36 - "Community 36"
Cohesion: 0.07
Nodes (45): isStockOnlyCategory(), MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), byName() (+37 more)

### Community 37 - "Community 37"
Cohesion: 0.09
Nodes (57): checkInRefusal(), checkOutRefusal(), copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES (+49 more)

### Community 38 - "Community 38"
Cohesion: 0.11
Nodes (57): FundCard(), box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor() (+49 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (55): dashCounts(), overridesOf(), permissionsOf(), createAccountForRequest(), disableForRequest(), resetForRequest(), unlockForRequest(), adminCount() (+47 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (50): load(), save(), allEvents(), empty(), eventsFor(), read(), copy(), createCollection() (+42 more)

### Community 41 - "Community 41"
Cohesion: 0.08
Nodes (55): n(), perfNews(), CountDots(), CYCLE_TONE, Cycles(), Mine(), MyGoals(), People() (+47 more)

### Community 42 - "Community 42"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 43 - "Community 43"
Cohesion: 0.08
Nodes (45): getVersion(), listeners, subscribe(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls() (+37 more)

### Community 44 - "Community 44"
Cohesion: 0.15
Nodes (55): Content(), QuickAdd(), dueTasks(), WorkDetail(), active(), addWorkComment(), assignablePeople(), assigneeProblem() (+47 more)

### Community 45 - "Community 45"
Cohesion: 0.08
Nodes (48): Segmented(), AttendanceRequests(), Content(), newest(), oldest(), read(), when(), BulkAttendance() (+40 more)

### Community 46 - "Community 46"
Cohesion: 0.12
Nodes (53): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+45 more)

### Community 47 - "Community 47"
Cohesion: 0.09
Nodes (48): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+40 more)

### Community 48 - "Community 48"
Cohesion: 0.09
Nodes (45): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+37 more)

### Community 49 - "Community 49"
Cohesion: 0.12
Nodes (48): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+40 more)

### Community 50 - "Community 50"
Cohesion: 0.09
Nodes (49): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+41 more)

### Community 51 - "Community 51"
Cohesion: 0.13
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 52 - "Community 52"
Cohesion: 0.13
Nodes (47): noteFree(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit() (+39 more)

### Community 53 - "Community 53"
Cohesion: 0.10
Nodes (46): blankCycle(), proposedLastDay(), addDays(), active(), addAction(), addAgenda(), AHEAD_MAX, badText() (+38 more)

### Community 54 - "Community 54"
Cohesion: 0.20
Nodes (48): spec(), active(), addComment(), addRequest(), approveRequest(), assigneeOnly(), assignRequest(), audit() (+40 more)

### Community 55 - "Community 55"
Cohesion: 0.10
Nodes (43): perfNewsCount(), ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+35 more)

### Community 56 - "Community 56"
Cohesion: 0.08
Nodes (43): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+35 more)

### Community 57 - "Community 57"
Cohesion: 0.09
Nodes (43): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), resetCompOff(), store (+35 more)

### Community 58 - "Community 58"
Cohesion: 0.14
Nodes (42): Admin360(), AS, asWords(), ListsToApprove(), My360(), PeopleChips(), PeopleDialog(), Results360() (+34 more)

### Community 59 - "Community 59"
Cohesion: 0.13
Nodes (41): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), allAdvances() (+33 more)

### Community 60 - "Community 60"
Cohesion: 0.12
Nodes (42): box, companyValues(), ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest() (+34 more)

### Community 61 - "Community 61"
Cohesion: 0.14
Nodes (43): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+35 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (40): ctcFor(), holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration() (+32 more)

### Community 63 - "Community 63"
Cohesion: 0.09
Nodes (40): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), employeeResults(), GROUPS, has() (+32 more)

### Community 64 - "Community 64"
Cohesion: 0.16
Nodes (39): PersonView(), Team(), PersonReview(), ReviewAnswers(), SelfReview(), todayLocal(), cycleFor(), phaseOn() (+31 more)

### Community 65 - "Community 65"
Cohesion: 0.15
Nodes (40): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+32 more)

### Community 66 - "Community 66"
Cohesion: 0.15
Nodes (39): hrRoute(), acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan() (+31 more)

### Community 67 - "Community 67"
Cohesion: 0.09
Nodes (38): addHoliday(), byDate(), dayLabel(), HOLIDAY_KINDS, holidayManager(), holidays, MONTH_NAMES, payrollApproved() (+30 more)

### Community 68 - "Community 68"
Cohesion: 0.13
Nodes (38): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+30 more)

### Community 69 - "Community 69"
Cohesion: 0.09
Nodes (35): ANNOUNCEMENTS, initialsFrom(), attentionItems(), dashPlan(), dashTiles(), LISTS, num(), plural() (+27 more)

### Community 70 - "Community 70"
Cohesion: 0.07
Nodes (34): EMPTY, Form(), permWords(), PERSONAL, TYPE_HELP, activePeople(), BUTTON_LABEL, CONDITION_OPTIONS (+26 more)

### Community 71 - "Community 71"
Cohesion: 0.11
Nodes (29): refreshPrefs(), HostContext, inRail(), RAIL, useMedia(), cache, listeners, memory (+21 more)

### Community 72 - "Community 72"
Cohesion: 0.14
Nodes (34): itItem(), ox1Waiting(), shiftItem(), waitingCount(), waitingFor(), decidesRoute(), REASON_MAX, REASON_MIN (+26 more)

### Community 73 - "Community 73"
Cohesion: 0.09
Nodes (35): ATTENDANCE_RULES, calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths() (+27 more)

### Community 74 - "Community 74"
Cohesion: 0.15
Nodes (32): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+24 more)

### Community 75 - "Community 75"
Cohesion: 0.08
Nodes (28): IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, ANNOUNCEMENTS_ITEM, APP_OTHER_PAGES, APP_OWN (+20 more)

### Community 76 - "Community 76"
Cohesion: 0.16
Nodes (34): finalRating(), submittedReview(), wasManager(), ackOf(), appealOf(), personRow(), releaseBox(), releasedDay() (+26 more)

### Community 77 - "Community 77"
Cohesion: 0.10
Nodes (34): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+26 more)

### Community 78 - "Community 78"
Cohesion: 0.09
Nodes (33): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+25 more)

### Community 79 - "Community 79"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 80 - "Community 80"
Cohesion: 0.17
Nodes (31): qtyHundredths(), stockApplyRow(), stockContext(), active(), addMovement(), addStockItem(), copy(), fail() (+23 more)

### Community 81 - "Community 81"
Cohesion: 0.13
Nodes (31): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+23 more)

### Community 82 - "Community 82"
Cohesion: 0.11
Nodes (29): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+21 more)

### Community 83 - "Community 83"
Cohesion: 0.19
Nodes (31): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+23 more)

### Community 84 - "Community 84"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 85 - "Community 85"
Cohesion: 0.14
Nodes (27): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive() (+19 more)

### Community 86 - "Community 86"
Cohesion: 0.16
Nodes (29): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+21 more)

### Community 87 - "Community 87"
Cohesion: 0.22
Nodes (28): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), policyLossOfPay(), policyLossOfPayFrom(), taxOn() (+20 more)

### Community 88 - "Community 88"
Cohesion: 0.12
Nodes (28): resetInventoryData(), getAllUsers(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el() (+20 more)

### Community 89 - "Community 89"
Cohesion: 0.10
Nodes (27): openingAdjust(), account(), admin(), BAND_LABEL, copy(), EDITABLE, entry(), fail() (+19 more)

### Community 90 - "Community 90"
Cohesion: 0.16
Nodes (27): APPROVAL_KINDS, KIND_INFO, KIND_WORDS, SLA_DEFAULTS, active(), copy(), currentRules(), defaultRules() (+19 more)

### Community 91 - "Community 91"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 92 - "Community 92"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 93 - "Community 93"
Cohesion: 0.20
Nodes (26): active(), cancelDayFix(), copy(), DAY_FIX_KINDS, dayFixesVisibleTo(), dayFixProblem(), dayFixRole(), dayProblem() (+18 more)

### Community 94 - "Community 94"
Cohesion: 0.16
Nodes (26): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+18 more)

### Community 95 - "Community 95"
Cohesion: 0.14
Nodes (24): showEmployerBox(), departmentName(), initialsFrom(), orDash(), profileOf(), approved(), listed(), missingMonthText() (+16 more)

### Community 96 - "Community 96"
Cohesion: 0.18
Nodes (25): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), cleanAuditFilters() (+17 more)

### Community 97 - "Community 97"
Cohesion: 0.17
Nodes (23): sentTo(), accountOf(), createAccount(), issueReset(), mayHelp(), nameOfId(), setSignInEnabled(), unlockAccount() (+15 more)

### Community 98 - "Community 98"
Cohesion: 0.17
Nodes (24): AMOUNT_MAX, box(), cleanNumbers(), copy(), decideRecommendation(), fail(), find(), iso() (+16 more)

### Community 99 - "Community 99"
Cohesion: 0.23
Nodes (21): parts(), runRows(), slipsFor(), withNewEngine(), payFor(), approveRunWithSnapshot(), approveSnapshotProblem(), fail() (+13 more)

### Community 100 - "Community 100"
Cohesion: 0.18
Nodes (23): dayProblem(), employmentPeriod(), employmentState(), isEmployedOn(), joinsOn(), SEEDED, approvedMonthCovering(), approvedMonths() (+15 more)

### Community 101 - "Community 101"
Cohesion: 0.19
Nodes (22): active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check(), fail(), lastChanged() (+14 more)

### Community 102 - "Community 102"
Cohesion: 0.10
Nodes (14): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, clearError(), departmentName(), form (+6 more)

### Community 103 - "Community 103"
Cohesion: 0.09
Nodes (18): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+10 more)

### Community 104 - "Community 104"
Cohesion: 0.17
Nodes (22): active(), box(), calendarItems(), calendarPeople(), calendarScopes(), calendarSettings(), fail(), isApprover() (+14 more)

### Community 105 - "Community 105"
Cohesion: 0.18
Nodes (21): PLAN_STATUS, isDisabled(), active(), cleanFilters(), clearSavedFilters(), dateFilters, DEFS, deptFilter() (+13 more)

### Community 106 - "Community 106"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 107 - "Community 107"
Cohesion: 0.19
Nodes (22): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+14 more)

### Community 108 - "Community 108"
Cohesion: 0.21
Nodes (19): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+11 more)

### Community 109 - "Community 109"
Cohesion: 0.18
Nodes (16): COMPANY, companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+8 more)

### Community 110 - "Community 110"
Cohesion: 0.15
Nodes (17): AD1_ITEMS, isAd1Page(), mayOpenAd1Page(), isAd2Page(), APP_NAV, itemFor(), mayOpenLeavePolicy(), mayOpenOutbox() (+9 more)

### Community 111 - "Community 111"
Cohesion: 0.20
Nodes (18): protectCell(), attr(), colName(), colOf(), dec(), directory(), ENT, esc() (+10 more)

### Community 112 - "Community 112"
Cohesion: 0.17
Nodes (18): annualTax(), computePay(), FILING_SAMPLE, lastDay(), leap(), lossOfPayAmount(), lossOfPayDays(), monthlyTds() (+10 more)

### Community 113 - "Community 113"
Cohesion: 0.15
Nodes (7): CountUp(), motionMs(), motionOn(), partway(), useExit(), initScrollHints(), ToastProvider()

### Community 114 - "Community 114"
Cohesion: 0.19
Nodes (18): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+10 more)

### Community 115 - "Community 115"
Cohesion: 0.28
Nodes (17): active(), BELL_MODES, bellMode(), bellOn(), companyOn(), eventOf(), eventsFor(), fail() (+9 more)

### Community 116 - "Community 116"
Cohesion: 0.20
Nodes (16): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+8 more)

### Community 117 - "Community 117"
Cohesion: 0.21
Nodes (15): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+7 more)

### Community 118 - "Community 118"
Cohesion: 0.24
Nodes (16): cellText(), COLUMNS, csvCell(), csvText(), downloadCsv(), exportStatsAsCsv(), exportTableAsCsv(), initExports() (+8 more)

### Community 119 - "Community 119"
Cohesion: 0.23
Nodes (11): ApprovalWorkflows(), changeWords(), Content(), days(), value(), Content(), MyNotifications(), MY_NOTIFICATIONS (+3 more)

### Community 120 - "Community 120"
Cohesion: 0.26
Nodes (14): after(), blankSession(), daySummary(), forgotCheckOut(), gapMinutes(), MAX_SESSION_MIN, mins(), newSession() (+6 more)

### Community 121 - "Community 121"
Cohesion: 0.16
Nodes (11): AssignDialog(), dayText(), DueChip(), people(), PRIORITY_LABEL, PRIORITY_LOOK, PriorityChip(), STATUS (+3 more)

### Community 122 - "Community 122"
Cohesion: 0.27
Nodes (11): subscribePrefs(), apply(), listeners, NAV_KEY, read(), setWide(), storedChoice(), subscribe() (+3 more)

### Community 123 - "Community 123"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 124 - "Community 124"
Cohesion: 0.24
Nodes (10): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), quote(), toCsv(), tooMany(), utf8() (+2 more)

### Community 125 - "Community 125"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 126 - "Community 126"
Cohesion: 0.40
Nodes (9): initRail(), close(), fit(), open(), inRail(), renderFooter(), renderProfile(), renderSignOut() (+1 more)

### Community 127 - "Community 127"
Cohesion: 0.43
Nodes (6): APP_ALSO, routeAccess(), ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage()

### Community 128 - "Community 128"
Cohesion: 0.52
Nodes (6): copy(), empty(), ERRORS_KEPT, historyFor(), importedWithToken(), read()

### Community 129 - "Community 129"
Cohesion: 0.40
Nodes (5): IT_DASHBOARD, isItPage(), IT_NAV, IT_PAGES, mayOpenItPage()

### Community 130 - "Community 130"
Cohesion: 0.40
Nodes (5): CD1_ITEMS, CD1_PAGES, isCd1Page(), mayOpenCd1Page(), signedIn()

### Community 131 - "Community 131"
Cohesion: 0.40
Nodes (5): HD1_ITEMS, HD1_PAGES, isHd1Page(), mayOpenHd1Page(), signedIn()

### Community 132 - "Community 132"
Cohesion: 0.40
Nodes (5): custodian(), isMoneyPage(), mayOpenMoneyPage(), MONEY_ITEMS, MONEY_PAGES

### Community 133 - "Community 133"
Cohesion: 0.40
Nodes (5): isOx1Page(), mayOpenOx1Page(), OX1_ITEMS, OX1_PAGES, signedIn()

### Community 134 - "Community 134"
Cohesion: 0.40
Nodes (5): isPeoplePage(), mayOpenPeoplePage(), PEOPLE_PAGE_ITEMS, PEOPLE_PAGES, BellReminders()

### Community 135 - "Community 135"
Cohesion: 0.60
Nodes (5): ItReviewCard(), breakGlassOpen(), itActivity(), soleAdmin(), unreviewedCount()

### Community 136 - "Community 136"
Cohesion: 0.47
Nodes (4): DEMO, DEMO_IT_PERSON, demoItPerson(), ensureDemoItPerson()

### Community 137 - "Community 137"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 138 - "Community 138"
Cohesion: 0.40
Nodes (4): ATT_REQUESTS, ROSTER, ATT_ITEMS, ATT_PAGES

### Community 139 - "Community 139"
Cohesion: 0.40
Nodes (4): WORKFLOWS, AD2_ITEMS, ADMIN, mayOpenAd2Page()

### Community 140 - "Community 140"
Cohesion: 0.50
Nodes (4): isTaskPage(), mayOpenTaskPage(), TASK_ITEMS, TASK_PAGES

### Community 143 - "Community 143"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1273 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 97` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 72`, `Community 73`, `Community 74`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 96`, `Community 98`, `Community 100`, `Community 101`, `Community 102`, `Community 104`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 115`, `Community 117`, `Community 119`, `Community 128`, `Community 134`?**
  _High betweenness centrality (0.153) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.0440194292653309 - nodes in this community are weakly interconnected._
- **Why does `getAllUsers()` connect `Community 88` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 136`, `Community 9`, `Community 10`, `Community 8`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 19`, `Community 21`, `Community 22`, `Community 24`, `Community 25`, `Community 26`, `Community 28`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 38`, `Community 39`, `Community 41`, `Community 44`, `Community 46`, `Community 49`, `Community 52`, `Community 53`, `Community 54`, `Community 57`, `Community 58`, `Community 60`, `Community 61`, `Community 63`, `Community 65`, `Community 70`, `Community 72`, `Community 74`, `Community 77`, `Community 81`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 89`, `Community 98`, `Community 101`, `Community 104`, `Community 105`, `Community 116`, `Community 121`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.02416317991631799 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 15` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 136`, `Community 9`, `Community 8`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 27`, `Community 32`, `Community 33`, `Community 38`, `Community 41`, `Community 43`, `Community 45`, `Community 48`, `Community 51`, `Community 65`, `Community 67`, `Community 69`, `Community 73`, `Community 95`, `Community 103`, `Community 107`, `Community 119`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.021735276389036627 - nodes in this community are weakly interconnected._