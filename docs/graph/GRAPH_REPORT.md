# Graph Report - officeos  (2026-12-15)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 7264 nodes · 36764 edges · 142 communities (139 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 541 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 521 edges
2. `useSession()` - 480 edges
3. `useData()` - 373 edges
4. `formatDay()` - 327 edges
5. `useToast()` - 316 edges
6. `bump()` - 305 edges
7. `logEvent()` - 290 edges
8. `el()` - 261 edges
9. `Card()` - 249 edges
10. `pageUrl()` - 237 edges

## Surprising Connections (you probably didn't know these)
- `submit()` --indirect_call--> `note()`  [INFERRED]
  app/src/components/Decision.jsx → assets/js/data/visits.js
- `monthYear()` --calls--> `monthName()`  [EXTRACTED]
  app/src/ui/leaveband.jsx → assets/js/ui/leave-view.js
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `addHistory()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/import-history.js → app/src/shell/navFolds.js
- `read()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/import-history.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (142 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (239): StatCard(), StatStrip(), decider(), DecisionButtons(), useDecision(), approve(), submit(), ApplyLeave() (+231 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (196): ColumnChart(), NO_DATA, NoData(), OVERRIDE_FLOW, FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText() (+188 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (190): monthSpan(), AdminDashboard(), approvalItems(), balanceNodes(), activityItems(), claimItems(), claimText(), EVENT (+182 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (194): movementEvent(), allAssetRequests(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPES, CATEGORIES, CATEGORY_KEYS, changeFor() (+186 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (159): NO_DATA, DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS (+151 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (167): assetWhat(), leaveWhat(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), barLook() (+159 more)

### Community 6 - "Community 6"
Cohesion: 0.05
Nodes (158): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+150 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (161): ASSET_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERTIME_FLOW, PROFILE_FLOW (+153 more)

### Community 8 - "Community 8"
Cohesion: 0.06
Nodes (149): EmptyState(), useConfirm(), Segmented(), Person(), Card(), Pill(), useData(), Engagement() (+141 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (112): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+104 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (107): assetRequestDecisionsBy(), CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage() (+99 more)

### Community 11 - "Community 11"
Cohesion: 0.05
Nodes (104): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+96 more)

### Community 12 - "Community 12"
Cohesion: 0.06
Nodes (105): LAST, ResignationCard(), TONE, assetsHeldBy(), activeUser(), box(), changeTask(), CHECKLIST_KINDS (+97 more)

### Community 13 - "Community 13"
Cohesion: 0.04
Nodes (104): applyPermissions(), allRegularizations(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys(), PASSED (+96 more)

### Community 14 - "Community 14"
Cohesion: 0.09
Nodes (101): itDeskNumbers(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf() (+93 more)

### Community 15 - "Community 15"
Cohesion: 0.06
Nodes (99): skippedEntry(), noteEscalatedDecision(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain (+91 more)

### Community 16 - "Community 16"
Cohesion: 0.07
Nodes (93): STATUS_OPTIONS, Content(), link(), NONE, TeamVisits(), ACTION_WORDS, Content(), inWords() (+85 more)

### Community 17 - "Community 17"
Cohesion: 0.08
Nodes (96): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+88 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (85): getCurrentUserId(), ASSET_TYPE_KEYS, clearError(), showError(), submitAssign(), submitUpdate(), clearError(), form (+77 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (68): ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel() (+60 more)

### Community 20 - "Community 20"
Cohesion: 0.05
Nodes (70): NotPorted(), ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock (+62 more)

### Community 21 - "Community 21"
Cohesion: 0.09
Nodes (77): BLANK, Content(), ICON, opts(), Queue(), Settings(), bytesOf(), Content() (+69 more)

### Community 22 - "Community 22"
Cohesion: 0.07
Nodes (73): monthlyRuns(), absencesIn(), actorWith(), approveProblem(), approversFor(), approveRun(), approves(), awayThrough() (+65 more)

### Community 23 - "Community 23"
Cohesion: 0.06
Nodes (67): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), Avatar(), initialsOf() (+59 more)

### Community 24 - "Community 24"
Cohesion: 0.05
Nodes (64): AttendanceRequests(), BulkAttendance(), ATT_REQUESTS, BUDGETS, BULK_ATTENDANCE, ENGAGEMENT, LETTERS, PERFORMANCE (+56 more)

### Community 25 - "Community 25"
Cohesion: 0.10
Nodes (74): active(), addAsset(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned(), assignmentHistory() (+66 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (64): Content(), ItDashboard(), latest(), percentOf(), RequestTable(), view(), EMPTY, permWords() (+56 more)

### Community 27 - "Community 27"
Cohesion: 0.06
Nodes (64): initialsOf(), Kv(), ACTION, askWhom(), ChangeForm(), Content(), day(), HomeCard() (+56 more)

### Community 28 - "Community 28"
Cohesion: 0.07
Nodes (68): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+60 more)

### Community 29 - "Community 29"
Cohesion: 0.09
Nodes (63): corrRoute(), expRoute(), handedOnFor(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem(), waitingItems() (+55 more)

### Community 30 - "Community 30"
Cohesion: 0.12
Nodes (64): goalSettingClosed(), goalSettingOpen(), active(), addGoalComment(), addProgress(), alignChoices(), answerSuggestion(), box() (+56 more)

### Community 31 - "Community 31"
Cohesion: 0.07
Nodes (61): CATEGORIES, CATEGORY_KEYS, chainFor(), EXPENSE_POLICY, firstStage(), needsReceipt(), nextStage(), STAGES (+53 more)

### Community 32 - "Community 32"
Cohesion: 0.10
Nodes (62): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+54 more)

### Community 33 - "Community 33"
Cohesion: 0.08
Nodes (55): perfNewsCount(), ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+47 more)

### Community 34 - "Community 34"
Cohesion: 0.09
Nodes (57): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+49 more)

### Community 35 - "Community 35"
Cohesion: 0.08
Nodes (58): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+50 more)

### Community 36 - "Community 36"
Cohesion: 0.07
Nodes (49): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), Content() (+41 more)

### Community 37 - "Community 37"
Cohesion: 0.10
Nodes (54): saveEvent(), box, DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, active() (+46 more)

### Community 38 - "Community 38"
Cohesion: 0.08
Nodes (57): addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths(), approvedRuns(), approvesRun() (+49 more)

### Community 39 - "Community 39"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 40 - "Community 40"
Cohesion: 0.15
Nodes (53): dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy() (+45 more)

### Community 41 - "Community 41"
Cohesion: 0.07
Nodes (43): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+35 more)

### Community 42 - "Community 42"
Cohesion: 0.09
Nodes (47): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+39 more)

### Community 43 - "Community 43"
Cohesion: 0.11
Nodes (50): Content(), issuedOn(), IssueForm(), Letters(), VoidForm(), LetterDialog(), LetterPaper(), usePrintLetter() (+42 more)

### Community 44 - "Community 44"
Cohesion: 0.14
Nodes (50): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+42 more)

### Community 45 - "Community 45"
Cohesion: 0.09
Nodes (44): load(), empty(), eventsFor(), read(), copy(), createCollection(), add(), commit() (+36 more)

### Community 46 - "Community 46"
Cohesion: 0.13
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 47 - "Community 47"
Cohesion: 0.10
Nodes (43): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+35 more)

### Community 48 - "Community 48"
Cohesion: 0.13
Nodes (48): flagSessions(), mayManagePlaces(), active(), allPlaceChanges(), asRequest(), cancelPlaceChange(), cancelTemporaryPlace(), CAPTURE_ACCURACY_M (+40 more)

### Community 49 - "Community 49"
Cohesion: 0.09
Nodes (45): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), employeeResults(), GROUP_ORDER, GROUPS (+37 more)

### Community 50 - "Community 50"
Cohesion: 0.11
Nodes (43): active(), DeclarationsReview(), MyDeclaration(), now(), STATUS, StatusPill(), holdsPayRulePermission(), active() (+35 more)

### Community 51 - "Community 51"
Cohesion: 0.10
Nodes (44): PLAN_STATUS, active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check(), fail() (+36 more)

### Community 52 - "Community 52"
Cohesion: 0.07
Nodes (41): Exits(), Content(), FAQ, Help(), HelpdeskQueue(), Onboarding(), ANNOUNCEMENTS, APPEARANCE (+33 more)

### Community 53 - "Community 53"
Cohesion: 0.11
Nodes (46): JobHistoryCard(), active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, backDays(), box() (+38 more)

### Community 54 - "Community 54"
Cohesion: 0.13
Nodes (45): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+37 more)

### Community 55 - "Community 55"
Cohesion: 0.11
Nodes (41): advanceItem(), tripItem(), getAdvance(), allLinks(), box(), claimedOf(), claimsLinkedTo(), copy() (+33 more)

### Community 56 - "Community 56"
Cohesion: 0.11
Nodes (43): audiencePeople(), randomCode(), weekOf(), allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey() (+35 more)

### Community 57 - "Community 57"
Cohesion: 0.12
Nodes (43): companyValues(), ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest(), fail() (+35 more)

### Community 58 - "Community 58"
Cohesion: 0.09
Nodes (41): preview(), BAND_NAME, bandChange(), bandText(), days(), describePolicy(), Explain(), monthYear() (+33 more)

### Community 59 - "Community 59"
Cohesion: 0.12
Nodes (43): save(), active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS (+35 more)

### Community 60 - "Community 60"
Cohesion: 0.12
Nodes (41): newest(), oldest(), read(), when(), FIX_IDS, FIX_TONE, fixView(), lastNote() (+33 more)

### Community 61 - "Community 61"
Cohesion: 0.09
Nodes (39): assetActions(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL (+31 more)

### Community 62 - "Community 62"
Cohesion: 0.14
Nodes (40): hrRoute(), acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan() (+32 more)

### Community 63 - "Community 63"
Cohesion: 0.15
Nodes (40): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+32 more)

### Community 64 - "Community 64"
Cohesion: 0.14
Nodes (37): n(), perfNews(), reviewsDue(), active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList() (+29 more)

### Community 65 - "Community 65"
Cohesion: 0.09
Nodes (36): ExtraOffices(), extraOfficesStart(), LIVE, localDay(), personName(), PlaceSettingsCard(), PlacesReview(), point() (+28 more)

### Community 66 - "Community 66"
Cohesion: 0.12
Nodes (32): Tabs(), getVersion(), listeners, subscribe(), useVersion(), Content(), ExitPlan(), Content() (+24 more)

### Community 67 - "Community 67"
Cohesion: 0.13
Nodes (37): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+29 more)

### Community 68 - "Community 68"
Cohesion: 0.11
Nodes (36): PersonCell(), Reason(), BarRows(), Actions(), BADGE, claimsText(), EMPTY, entryOf() (+28 more)

### Community 69 - "Community 69"
Cohesion: 0.10
Nodes (36): BellReminders(), active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy() (+28 more)

### Community 70 - "Community 70"
Cohesion: 0.13
Nodes (35): qtyHundredths(), REASON_MAX, REASON_MIN, REVERSE_KIND, STOCK_KINDS, employmentState(), isEmployedOn(), stockApplyRow() (+27 more)

### Community 71 - "Community 71"
Cohesion: 0.10
Nodes (34): assetsFor(), actions, cardTitled(), closeIcon(), daysAway(), deleteBtn, departmentName(), emptyCard() (+26 more)

### Community 72 - "Community 72"
Cohesion: 0.07
Nodes (34): attentionCount, attentionList, attentionNote(), dateInput, deptBars, deptDate, deptSelect, emptyRow() (+26 more)

### Community 73 - "Community 73"
Cohesion: 0.16
Nodes (34): advanceRows(), active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords() (+26 more)

### Community 74 - "Community 74"
Cohesion: 0.14
Nodes (30): BudgetGrid(), Budgets(), Content(), KIND, monthWords(), ClaimExpense(), EXTRA_ID, FIELD_ID (+22 more)

### Community 75 - "Community 75"
Cohesion: 0.14
Nodes (33): ACCURACY_LIMIT_M, active(), allLocationChanges(), answer(), applyChange(), blank(), cancelLocationChange(), changes (+25 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (27): refreshPrefs(), inRail(), RAIL, useMedia(), cache, listeners, memory, read() (+19 more)

### Community 77 - "Community 77"
Cohesion: 0.08
Nodes (22): departmentName(), initialsFrom(), orDash(), profileOf(), approvalChainText(), reportingManagerName(), DEPARTMENTS, DESIGNATIONS (+14 more)

### Community 78 - "Community 78"
Cohesion: 0.13
Nodes (32): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+24 more)

### Community 79 - "Community 79"
Cohesion: 0.20
Nodes (31): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+23 more)

### Community 80 - "Community 80"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 81 - "Community 81"
Cohesion: 0.13
Nodes (24): badgeOf(), NotBuilt(), Designations, ROLE_ORDER, CheckInPlaces(), Kv(), MyDevices(), MyProfile() (+16 more)

### Community 82 - "Community 82"
Cohesion: 0.09
Nodes (26): Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+18 more)

### Community 83 - "Community 83"
Cohesion: 0.09
Nodes (22): MAX_QTY, anyDate(), ASSET_COLUMNS, assetApplyRow(), ASSETS_FORM, byName(), categoryOf(), pastDate() (+14 more)

### Community 84 - "Community 84"
Cohesion: 0.11
Nodes (29): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+21 more)

### Community 85 - "Community 85"
Cohesion: 0.19
Nodes (31): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+23 more)

### Community 86 - "Community 86"
Cohesion: 0.20
Nodes (27): Badge(), AssetAssignment(), ITEMS, tagLink(), WARRANTY_DAYS, Inventory(), List(), PAGE (+19 more)

### Community 87 - "Community 87"
Cohesion: 0.14
Nodes (27): tabTitle(), signOutNow(), clearNovaChat(), About(), Appearance(), Gallery(), cell(), Content() (+19 more)

### Community 88 - "Community 88"
Cohesion: 0.11
Nodes (25): ISSUES, applyRow(), ATTENDANCE_CORRECTIONS_FORM, checkRow(), COLUMNS, FIELD_COLUMN, lowerFirst(), shiftDayOf() (+17 more)

### Community 89 - "Community 89"
Cohesion: 0.14
Nodes (29): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+21 more)

### Community 90 - "Community 90"
Cohesion: 0.16
Nodes (28): sentDay(), localDay(), pad(), active(), actorName(), areaOf(), AREAS, auditCsv() (+20 more)

### Community 91 - "Community 91"
Cohesion: 0.19
Nodes (28): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+20 more)

### Community 92 - "Community 92"
Cohesion: 0.12
Nodes (28): avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow(), exportBtn (+20 more)

### Community 93 - "Community 93"
Cohesion: 0.16
Nodes (24): signInAs(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage() (+16 more)

### Community 94 - "Community 94"
Cohesion: 0.17
Nodes (26): logEvent(), active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments() (+18 more)

### Community 95 - "Community 95"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 96 - "Community 96"
Cohesion: 0.12
Nodes (26): headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el() (+18 more)

### Community 97 - "Community 97"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 98 - "Community 98"
Cohesion: 0.26
Nodes (25): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxOn(), tdsFor(), trace() (+17 more)

### Community 99 - "Community 99"
Cohesion: 0.16
Nodes (26): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+18 more)

### Community 100 - "Community 100"
Cohesion: 0.20
Nodes (24): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), EMPLOYMENT_SAMPLE (+16 more)

### Community 101 - "Community 101"
Cohesion: 0.15
Nodes (24): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportFile() (+16 more)

### Community 102 - "Community 102"
Cohesion: 0.16
Nodes (22): assetContext(), context(), dayText(), lower(), officeToday(), peopleIndex(), readDays(), displayDate() (+14 more)

### Community 103 - "Community 103"
Cohesion: 0.18
Nodes (23): parts(), runRows(), slipsFor(), slipTotals(), withNewEngine(), amount(), approved(), financialYear() (+15 more)

### Community 104 - "Community 104"
Cohesion: 0.16
Nodes (23): Icon(), Ring(), Stepper(), alertText(), approverNames(), B(), checks(), dayOf() (+15 more)

### Community 105 - "Community 105"
Cohesion: 0.17
Nodes (20): COMPANY, companyInitial(), PRODUCT, showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel() (+12 more)

### Community 106 - "Community 106"
Cohesion: 0.20
Nodes (22): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents() (+14 more)

### Community 107 - "Community 107"
Cohesion: 0.16
Nodes (21): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+13 more)

### Community 108 - "Community 108"
Cohesion: 0.10
Nodes (21): ALWAYS_SENSITIVE, BREAK_GLASS_MIN, CHECKLIST, CHECKLIST_KEYS, DETAILS_MAX, dueAtFor(), executionRefusal(), holds() (+13 more)

### Community 109 - "Community 109"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 110 - "Community 110"
Cohesion: 0.13
Nodes (20): dashCounts(), TEAM_ATTENDANCE, TONE_DOM, Attention(), clock12(), firstName(), greetingFor(), Hero() (+12 more)

### Community 111 - "Community 111"
Cohesion: 0.19
Nodes (19): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+11 more)

### Community 112 - "Community 112"
Cohesion: 0.23
Nodes (18): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+10 more)

### Community 113 - "Community 113"
Cohesion: 0.15
Nodes (7): CountUp(), motionMs(), motionOn(), partway(), useExit(), initScrollHints(), ToastProvider()

### Community 114 - "Community 114"
Cohesion: 0.19
Nodes (18): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+10 more)

### Community 115 - "Community 115"
Cohesion: 0.14
Nodes (15): bankFromIfsc(), IFSC_BANKS, applyRow(), bad(), byName(), COLUMNS, context(), EMPLOYEES_FORM (+7 more)

### Community 116 - "Community 116"
Cohesion: 0.23
Nodes (19): actorWith(), addDepartment(), commit(), copy(), deactivateUser(), deleteUser(), fail(), hasName() (+11 more)

### Community 117 - "Community 117"
Cohesion: 0.21
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 118 - "Community 118"
Cohesion: 0.20
Nodes (14): BLANK_COURSE, CAT_DOM, Catalogue(), Content(), Learning(), meta(), Mine(), Team() (+6 more)

### Community 119 - "Community 119"
Cohesion: 0.20
Nodes (13): APP_ALSO, RequireRoute(), routeAccess(), ALL_PAGES, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage() (+5 more)

### Community 120 - "Community 120"
Cohesion: 0.18
Nodes (17): MyPlacesCard(), isHomeEligible(), ADDRESS_MAX, coordsProblem(), distanceM(), isNum(), placeProblem(), rad() (+9 more)

### Community 121 - "Community 121"
Cohesion: 0.27
Nodes (18): viewOf(), active(), bankTogether(), canReveal(), canSee(), clean(), editMode(), exportReader() (+10 more)

### Community 122 - "Community 122"
Cohesion: 0.22
Nodes (17): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+9 more)

### Community 123 - "Community 123"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 124 - "Community 124"
Cohesion: 0.20
Nodes (15): cityList(), cityTier(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS (+7 more)

### Community 125 - "Community 125"
Cohesion: 0.33
Nodes (14): approveRunWithSnapshot(), approveSnapshotProblem(), fail(), key(), liveRows(), prepareRunWithSnapshot(), usesNewRules(), approvedRow() (+6 more)

### Community 126 - "Community 126"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 127 - "Community 127"
Cohesion: 0.23
Nodes (13): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+5 more)

### Community 128 - "Community 128"
Cohesion: 0.16
Nodes (12): Icon(), ICONS, issuedOn(), MyLettersCard(), RULE_ICON, RULE_TONE, STATE, JOB_FIELDS (+4 more)

### Community 129 - "Community 129"
Cohesion: 0.24
Nodes (11): clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage(), RAW, showError(), styleObject() (+3 more)

### Community 130 - "Community 130"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 131 - "Community 131"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 132 - "Community 132"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 133 - "Community 133"
Cohesion: 0.36
Nodes (6): ChangePassword(), Password(), AutoBackLink(), BackLink(), backLinkFor(), sidebarPages()

### Community 134 - "Community 134"
Cohesion: 0.46
Nodes (7): ChangeForm(), Content(), dates(), PlaceRequest(), Requests(), TEMP_WORDS, PlaceChangePanel()

### Community 135 - "Community 135"
Cohesion: 0.39
Nodes (7): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), store

### Community 136 - "Community 136"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 139 - "Community 139"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 140 - "Community 140"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1258 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 29` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 21`, `Community 22`, `Community 23`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 30`, `Community 31`, `Community 32`, `Community 34`, `Community 36`, `Community 37`, `Community 38`, `Community 40`, `Community 41`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 53`, `Community 54`, `Community 55`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 84`, `Community 85`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 93`, `Community 94`, `Community 95`, `Community 97`, `Community 99`, `Community 100`, `Community 101`, `Community 103`, `Community 104`, `Community 105`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 116`, `Community 121`, `Community 123`, `Community 124`, `Community 127`, `Community 128`, `Community 132`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.02183109464258144 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 5` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 6`, `Community 7`, `Community 8`, `Community 134`, `Community 9`, `Community 11`, `Community 12`, `Community 10`, `Community 13`, `Community 16`, `Community 18`, `Community 20`, `Community 21`, `Community 22`, `Community 26`, `Community 27`, `Community 28`, `Community 34`, `Community 36`, `Community 44`, `Community 46`, `Community 47`, `Community 49`, `Community 50`, `Community 52`, `Community 58`, `Community 60`, `Community 63`, `Community 65`, `Community 66`, `Community 68`, `Community 71`, `Community 72`, `Community 74`, `Community 81`, `Community 86`, `Community 87`, `Community 93`, `Community 99`, `Community 100`, `Community 103`, `Community 104`, `Community 105`, `Community 110`, `Community 118`, `Community 120`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.025954468952077245 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 6` to `Community 0`, `Community 1`, `Community 2`, `Community 129`, `Community 4`, `Community 133`, `Community 5`, `Community 7`, `Community 8`, `Community 134`, `Community 128`, `Community 11`, `Community 12`, `Community 14`, `Community 16`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 23`, `Community 26`, `Community 27`, `Community 28`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 42`, `Community 43`, `Community 44`, `Community 46`, `Community 49`, `Community 50`, `Community 52`, `Community 53`, `Community 60`, `Community 65`, `Community 66`, `Community 68`, `Community 74`, `Community 76`, `Community 81`, `Community 82`, `Community 86`, `Community 87`, `Community 93`, `Community 100`, `Community 103`, `Community 105`, `Community 110`, `Community 118`, `Community 119`, `Community 120`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.024389065971216074 - nodes in this community are weakly interconnected._