# Graph Report - officeos  (2026-12-21)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8539 nodes · 44162 edges · 146 communities (143 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 664 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 586 edges
2. `getUser()` - 577 edges
3. `useData()` - 457 edges
4. `formatDay()` - 367 edges
5. `logEvent()` - 366 edges
6. `useToast()` - 341 edges
7. `bump()` - 327 edges
8. `Card()` - 315 edges
9. `pageUrl()` - 280 edges
10. `el()` - 261 edges

## Surprising Connections (you probably didn't know these)
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `CompanyProfile()` --indirect_call--> `updateCompanyProfile()`  [INFERRED]
  app/src/pages/CompanyProfile.jsx → assets/js/data/company-store.js
- `DeptForm()` --indirect_call--> `addDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `DeptForm()` --indirect_call--> `updateDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (146 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (280): ICON, Icon(), ARROW, HeroCard(), KpiCard(), linePath(), PageHeader(), PRODUCT (+272 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (276): Segmented(), described(), Field(), Input(), Select(), Switch(), TextArea(), Modal() (+268 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (202): ColumnChart(), NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace() (+194 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (168): Badge(), badgeOf(), Icon(), NotBuilt(), PersonCell(), Reason(), Ring(), StatCard() (+160 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (176): ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, approvalItems(), emptyRow(), Icon(), ICONS (+168 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (154): EmptyState(), useConfirm(), Card(), Application(), Candidate(), Content(), DONE, LIVE_OFFER (+146 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (170): chainEvents(), leaveWhat(), requestName(), updateNodes(), activityNodes(), activityText(), CardTitle(), emptyRow() (+162 more)

### Community 7 - "Community 7"
Cohesion: 0.04
Nodes (172): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), Calendar(), returnTo() (+164 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (124): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), getVersion() (+116 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (120): decider(), approve(), submit(), ATT_REQUESTS, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES (+112 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (138): hrRoute(), todayLocal(), adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory() (+130 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (132): statusRank(), asOld(), assetApprovers(), barLook(), EmployeeDashboard(), isAsset(), requestItems(), defaultMonth() (+124 more)

### Community 12 - "Community 12"
Cohesion: 0.03
Nodes (135): assetWhat(), movementEvent(), assetName(), allAssetRequests(), CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest() (+127 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (118): audiencePeople(), audienceProblem(), audienceWords(), inAudience(), officeId(), empty(), eventsFor(), logEvent() (+110 more)

### Community 14 - "Community 14"
Cohesion: 0.03
Nodes (116): ASSET_TYPE_KEYS, allItems(), assetsFor(), clearError(), form, showError(), addBtn, calendarCard (+108 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (110): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+102 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (103): NO_DATA, DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS (+95 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (108): ChangeForm(), Content(), dates(), PlaceRequest(), Requests(), TEMP_WORDS, PLACE_REQUEST, datesOf() (+100 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (106): noteFree(), corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), nameOf(), routeOfItem() (+98 more)

### Community 19 - "Community 19"
Cohesion: 0.04
Nodes (100): applyPermissions(), ASSET_STATUSES, ASSET_TYPES, CATEGORIES, CATEGORY_KEYS, CONDITION_KEYS, CONDITIONS, LOCATION_KEYS (+92 more)

### Community 20 - "Community 20"
Cohesion: 0.04
Nodes (99): ASSET_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW (+91 more)

### Community 21 - "Community 21"
Cohesion: 0.04
Nodes (90): initialsOf(), Kv(), CheckInPlaces(), Kv(), MyDevices(), MyProfile(), onDay(), PLACEHOLDER (+82 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (90): FundCard(), custodian(), box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor() (+82 more)

### Community 23 - "Community 23"
Cohesion: 0.06
Nodes (86): blank(), DelegationCard(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range() (+78 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (82): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+74 more)

### Community 25 - "Community 25"
Cohesion: 0.06
Nodes (85): alertText(), byName(), salaryRows(), absencesIn(), actorWith(), approveProblem(), approversFor(), approveRun() (+77 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (83): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+75 more)

### Community 27 - "Community 27"
Cohesion: 0.05
Nodes (80): preview(), CAPPED, DOW, Icon(), isOff(), pad(), person(), profileTo() (+72 more)

### Community 28 - "Community 28"
Cohesion: 0.06
Nodes (84): Icon(), JobHistoryCard(), RecordChangeDialog(), active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS (+76 more)

### Community 29 - "Community 29"
Cohesion: 0.08
Nodes (78): ICON, ITEM_DOM, months(), PF_DOM, PROPOSAL, advanceSource(), change(), heldFor() (+70 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (65): ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel() (+57 more)

### Community 31 - "Community 31"
Cohesion: 0.07
Nodes (79): ABOUT, active(), addEntry(), applyImport(), audit(), BAND_MAX, can(), changeEntry() (+71 more)

### Community 32 - "Community 32"
Cohesion: 0.07
Nodes (80): load(), store(), actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonths() (+72 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (76): dayProblem(), checkInRefusal(), checkOutRefusal(), MODES, storedRecord(), copy(), deviceLabel(), devicesFor() (+68 more)

### Community 34 - "Community 34"
Cohesion: 0.04
Nodes (72): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED, ICON (+64 more)

### Community 35 - "Community 35"
Cohesion: 0.05
Nodes (72): asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys(), PASSED, render(), renderExample() (+64 more)

### Community 36 - "Community 36"
Cohesion: 0.08
Nodes (66): Pill(), Content(), EXIT_TONE, Exits(), ICON, LIVE, planUrl(), Content() (+58 more)

### Community 37 - "Community 37"
Cohesion: 0.10
Nodes (74): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+66 more)

### Community 38 - "Community 38"
Cohesion: 0.08
Nodes (70): askWhom(), hasPermission(), active(), box(), calendarItems(), calendarPeople(), calendarScopes(), calendarSettings() (+62 more)

### Community 39 - "Community 39"
Cohesion: 0.06
Nodes (59): refreshPrefs(), APP_ALSO, routeAccess(), ABOUT, HELP, POLICIES, PUBLIC_PAGES, isAssetPage() (+51 more)

### Community 40 - "Community 40"
Cohesion: 0.11
Nodes (71): MyGoals(), fromGoal(), GoalForm(), toFields(), goalSettingClosed(), goalSettingOpen(), goalWindow(), joined() (+63 more)

### Community 41 - "Community 41"
Cohesion: 0.06
Nodes (52): isStockOnlyCategory(), MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), byName() (+44 more)

### Community 42 - "Community 42"
Cohesion: 0.07
Nodes (61): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+53 more)

### Community 43 - "Community 43"
Cohesion: 0.08
Nodes (30): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+22 more)

### Community 44 - "Community 44"
Cohesion: 0.07
Nodes (57): assignable(), planPeople(), active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS (+49 more)

### Community 45 - "Community 45"
Cohesion: 0.07
Nodes (57): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, qtyHundredths(), stockApplyRow(), stockContext(), addDays() (+49 more)

### Community 46 - "Community 46"
Cohesion: 0.07
Nodes (54): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+46 more)

### Community 47 - "Community 47"
Cohesion: 0.05
Nodes (57): getRequest(), activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, chart, deptSelect (+49 more)

### Community 48 - "Community 48"
Cohesion: 0.14
Nodes (58): Content(), QuickAdd(), dueTasks(), AssignDialog(), people(), WorkDetail(), active(), addWorkComment() (+50 more)

### Community 49 - "Community 49"
Cohesion: 0.08
Nodes (54): active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check(), fail(), lastChanged() (+46 more)

### Community 50 - "Community 50"
Cohesion: 0.10
Nodes (57): inputsFor(), copy(), iso(), itemsWaitingOf(), keepPay(), payBox(), statutoryFrom(), paymentMonths() (+49 more)

### Community 51 - "Community 51"
Cohesion: 0.09
Nodes (53): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+45 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (51): figuresOf(), lopOf(), parts(), slipsFor(), withNewEngine(), PayDialog(), badReason(), clean() (+43 more)

### Community 53 - "Community 53"
Cohesion: 0.16
Nodes (55): itDeskNumbers(), dashCounts(), active(), addComment(), addRequest(), approveRequest(), assigneeOnly(), assignRequest() (+47 more)

### Community 54 - "Community 54"
Cohesion: 0.12
Nodes (54): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+46 more)

### Community 55 - "Community 55"
Cohesion: 0.10
Nodes (51): departmentName(), initialsFrom(), orDash(), profileOf(), viewOf(), FIELD, FIELDS, PAN_HOLDER (+43 more)

### Community 56 - "Community 56"
Cohesion: 0.12
Nodes (53): RKEY(), ResignationCard(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem(), copy() (+45 more)

### Community 57 - "Community 57"
Cohesion: 0.08
Nodes (49): sentDay(), daysIn(), localDay(), active(), actorName(), areaOf(), AREAS, auditCsv() (+41 more)

### Community 58 - "Community 58"
Cohesion: 0.09
Nodes (50): assetsHeldBy(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy() (+42 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (47): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+39 more)

### Community 60 - "Community 60"
Cohesion: 0.10
Nodes (46): Detail(), on(), PolicyText(), ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState() (+38 more)

### Community 61 - "Community 61"
Cohesion: 0.09
Nodes (47): applyRow(), bad(), byName(), COLUMNS, context(), EMPLOYEES_FORM, example(), lower() (+39 more)

### Community 62 - "Community 62"
Cohesion: 0.09
Nodes (44): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+36 more)

### Community 63 - "Community 63"
Cohesion: 0.09
Nodes (45): movedUpNotices(), paymentUrl(), payNews(), settlementUrl(), perfNewsCount(), PAGE, recNews(), MY_INTERVIEWS (+37 more)

### Community 64 - "Community 64"
Cohesion: 0.11
Nodes (44): tripItem(), tripRows(), approvedOf(), box(), claimedOf(), claimsLinkedTo(), copy(), linkOf() (+36 more)

### Community 65 - "Community 65"
Cohesion: 0.11
Nodes (46): save(), fail(), mayChangeNovaSettings(), novaVoiceEnabled(), setNovaVoice(), active(), addAction(), addAgenda() (+38 more)

### Community 66 - "Community 66"
Cohesion: 0.08
Nodes (45): depFields(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL (+37 more)

### Community 67 - "Community 67"
Cohesion: 0.08
Nodes (44): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+36 more)

### Community 68 - "Community 68"
Cohesion: 0.11
Nodes (45): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+37 more)

### Community 69 - "Community 69"
Cohesion: 0.09
Nodes (43): itItem(), ox1Waiting(), shiftItem(), waitingCount(), waitingFor(), creditOvertime(), plusDays(), resetCompOff() (+35 more)

### Community 70 - "Community 70"
Cohesion: 0.14
Nodes (42): runRows(), compareRegimes(), ctcFor(), hraExemption(), money(), oldRegimeDeductions(), payFor(), payMonth() (+34 more)

### Community 71 - "Community 71"
Cohesion: 0.10
Nodes (42): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+34 more)

### Community 72 - "Community 72"
Cohesion: 0.09
Nodes (41): overridesOf(), permissionsOf(), adminCount(), availableActions(), EXEC_ACTION, IT_WAITING_KIND, MONTHS, overdueRequests() (+33 more)

### Community 73 - "Community 73"
Cohesion: 0.12
Nodes (43): box, companyValues(), ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest() (+35 more)

### Community 74 - "Community 74"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 75 - "Community 75"
Cohesion: 0.10
Nodes (42): approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER, has(), letterResults(), MAX_EACH, pageResults() (+34 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (43): companyName(), active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy() (+35 more)

### Community 77 - "Community 77"
Cohesion: 0.09
Nodes (37): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, initialsFrom(), inRail(), RAIL (+29 more)

### Community 78 - "Community 78"
Cohesion: 0.12
Nodes (38): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+30 more)

### Community 79 - "Community 79"
Cohesion: 0.15
Nodes (40): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+32 more)

### Community 80 - "Community 80"
Cohesion: 0.15
Nodes (35): n(), perfNews(), plansToAcknowledge(), active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList() (+27 more)

### Community 81 - "Community 81"
Cohesion: 0.19
Nodes (36): addRow(), candidateFor(), check(), checkPerson(), duplicatesOf(), ENDED, linkOpening(), LIVE_OFFER (+28 more)

### Community 82 - "Community 82"
Cohesion: 0.15
Nodes (35): acknowledgePlan(), active(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit(), copy() (+27 more)

### Community 83 - "Community 83"
Cohesion: 0.09
Nodes (34): clock, errorLine, grace, inBtn, lateMarks, lateNote, longDate(), modeInputs (+26 more)

### Community 84 - "Community 84"
Cohesion: 0.17
Nodes (33): advanceRows(), recoveryTable(), active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor() (+25 more)

### Community 85 - "Community 85"
Cohesion: 0.13
Nodes (31): PAGES, BUDGET_MAX, check(), closeRequisition(), decidedBy(), decidedRequisitions(), decideRequisition(), deptName() (+23 more)

### Community 86 - "Community 86"
Cohesion: 0.16
Nodes (31): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+23 more)

### Community 87 - "Community 87"
Cohesion: 0.11
Nodes (30): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+22 more)

### Community 88 - "Community 88"
Cohesion: 0.11
Nodes (30): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+22 more)

### Community 89 - "Community 89"
Cohesion: 0.11
Nodes (26): OVERRIDABLE, buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 90 - "Community 90"
Cohesion: 0.17
Nodes (31): vendorsFor(), date(), employmentState(), context(), active(), addDaysIso(), addLicence(), assignSeat() (+23 more)

### Community 91 - "Community 91"
Cohesion: 0.21
Nodes (30): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+22 more)

### Community 92 - "Community 92"
Cohesion: 0.12
Nodes (30): allRows, buildRow(), changeButtons(), changesAtOnce(), closeIcon(), currentRows(), editBlocked(), editButton() (+22 more)

### Community 93 - "Community 93"
Cohesion: 0.16
Nodes (29): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+21 more)

### Community 94 - "Community 94"
Cohesion: 0.11
Nodes (29): resetAttendanceData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam (+21 more)

### Community 95 - "Community 95"
Cohesion: 0.15
Nodes (27): getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy(), fail() (+19 more)

### Community 96 - "Community 96"
Cohesion: 0.19
Nodes (29): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+21 more)

### Community 97 - "Community 97"
Cohesion: 0.13
Nodes (28): application(), rawCandidate(), resumeFor(), retentionOf(), view(), panelChoices(), box(), markRecNoticeRead() (+20 more)

### Community 98 - "Community 98"
Cohesion: 0.13
Nodes (29): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), resetCompanyProfile(), resetCredentials() (+21 more)

### Community 99 - "Community 99"
Cohesion: 0.15
Nodes (28): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+20 more)

### Community 100 - "Community 100"
Cohesion: 0.14
Nodes (28): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+20 more)

### Community 101 - "Community 101"
Cohesion: 0.12
Nodes (27): getDepartment(), headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl (+19 more)

### Community 102 - "Community 102"
Cohesion: 0.11
Nodes (22): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+14 more)

### Community 103 - "Community 103"
Cohesion: 0.17
Nodes (27): getOffice(), answerOffer(), cancelOffer(), CTC_MAX, decideOffer(), deptName(), issueOffer(), JOINER_STATE (+19 more)

### Community 104 - "Community 104"
Cohesion: 0.18
Nodes (25): accentHexOf(), setAccent(), baseDark(), baseLight(), chartOrder(), contrast(), DARK, DEFAULT_ACCENT (+17 more)

### Community 105 - "Community 105"
Cohesion: 0.17
Nodes (26): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), check(), endTime(), hasBegun() (+18 more)

### Community 106 - "Community 106"
Cohesion: 0.19
Nodes (24): aBox(), cancelNoticeAction(), clean(), copy(), fail(), gBox(), gradeNoticeFor(), gradeNoticeList() (+16 more)

### Community 107 - "Community 107"
Cohesion: 0.21
Nodes (22): nowMinutes(), summaryOfDays(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), expenseSpendChart(), headcountChart() (+14 more)

### Community 108 - "Community 108"
Cohesion: 0.18
Nodes (21): active(), appCounts(), appOf(), box(), checkSettings(), clean(), connectApp(), connectedApp() (+13 more)

### Community 109 - "Community 109"
Cohesion: 0.10
Nodes (14): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, clearError(), departmentName(), form (+6 more)

### Community 110 - "Community 110"
Cohesion: 0.12
Nodes (8): initScrollHints(), edges(), revealPicked(), scan(), startTabStrips(), wire(), wired, ToastProvider()

### Community 111 - "Community 111"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 112 - "Community 112"
Cohesion: 0.10
Nodes (17): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+9 more)

### Community 113 - "Community 113"
Cohesion: 0.15
Nodes (21): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+13 more)

### Community 114 - "Community 114"
Cohesion: 0.22
Nodes (19): MY_OPENINGS, CHILD_PAGES, INBOX_LINK, PAGES, candidatesFor(), mayRecordOutcome(), relation(), seesPay() (+11 more)

### Community 115 - "Community 115"
Cohesion: 0.10
Nodes (13): EXIT_STATUS, PLAN_STATUS, SALARY_CATEGORY, SALARY_REASONS, APP_STATE, dateFilters, daysBetween(), deptName() (+5 more)

### Community 116 - "Community 116"
Cohesion: 0.18
Nodes (16): COMPANY, companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+8 more)

### Community 117 - "Community 117"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 118 - "Community 118"
Cohesion: 0.23
Nodes (18): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+10 more)

### Community 119 - "Community 119"
Cohesion: 0.18
Nodes (19): clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX, CYCLE_STATUS, cycleProblem(), DEFAULT_SCALE (+11 more)

### Community 120 - "Community 120"
Cohesion: 0.18
Nodes (17): annualTax(), computePay(), FILING_SAMPLE, lastDay(), leap(), lossOfPayDays(), monthlyTds(), nextMonth() (+9 more)

### Community 121 - "Community 121"
Cohesion: 0.27
Nodes (16): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+8 more)

### Community 122 - "Community 122"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 123 - "Community 123"
Cohesion: 0.22
Nodes (13): byDue(), dueWords(), MyTodo(), Row(), sectionOf(), SECTIONS, Sections(), STATUS_WORD (+5 more)

### Community 124 - "Community 124"
Cohesion: 0.17
Nodes (11): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+3 more)

### Community 125 - "Community 125"
Cohesion: 0.30
Nodes (15): scored(), applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope(), openPositions() (+7 more)

### Community 126 - "Community 126"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 127 - "Community 127"
Cohesion: 0.24
Nodes (15): cellText(), COLUMNS, csvCell(), csvText(), downloadCsv(), exportStatsAsCsv(), exportTableAsCsv(), isDataColumn() (+7 more)

### Community 128 - "Community 128"
Cohesion: 0.16
Nodes (13): BONUS_MAX, CLOSED_LABELS, DEFAULT_CRITERIA, LEVELS, MAX_CRITERIA, number(), problem(), RETENTION (+5 more)

### Community 129 - "Community 129"
Cohesion: 0.26
Nodes (12): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, read(), setWide(), storedChoice() (+4 more)

### Community 130 - "Community 130"
Cohesion: 0.35
Nodes (11): Settings(), T1_ROWS(), AboutApp(), Buttons(), changedWords(), CompanyDetails(), DataKept(), FormatSettings() (+3 more)

### Community 131 - "Community 131"
Cohesion: 0.32
Nodes (12): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+4 more)

### Community 132 - "Community 132"
Cohesion: 0.32
Nodes (11): Hit(), results(), SEARCH_ICON, SearchBox(), SearchOpener(), GROUPS, active(), addRecentSearch() (+3 more)

### Community 133 - "Community 133"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 134 - "Community 134"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 135 - "Community 135"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 136 - "Community 136"
Cohesion: 0.31
Nodes (9): resetPrefs(), setPref(), usePrefs(), AppearancePanel(), options(), Row(), applyTheme(), ThemeMenu() (+1 more)

### Community 137 - "Community 137"
Cohesion: 0.39
Nodes (8): allIds(), initialOpen(), OrgChart(), byName(), MAX_LEVELS, orgChart(), orgLineOf(), orgPathTo()

### Community 138 - "Community 138"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 139 - "Community 139"
Cohesion: 0.39
Nodes (6): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl()

### Community 140 - "Community 140"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 141 - "Community 141"
Cohesion: 0.60
Nodes (4): allMail(), empty(), links, read()

### Community 144 - "Community 144"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **3 isolated node(s):** `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1427 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 7` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 40`, `Community 42`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 60`, `Community 61`, `Community 63`, `Community 64`, `Community 65`, `Community 67`, `Community 68`, `Community 69`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 78`, `Community 79`, `Community 80`, `Community 82`, `Community 83`, `Community 84`, `Community 86`, `Community 87`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 95`, `Community 96`, `Community 97`, `Community 99`, `Community 100`, `Community 102`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 109`, `Community 111`, `Community 114`, `Community 115`, `Community 118`, `Community 119`, `Community 122`, `Community 124`, `Community 130`, `Community 131`, `Community 132`, `Community 135`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **What connects `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.02474330618043193 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 13` to `Community 128`, `Community 10`, `Community 17`, `Community 18`, `Community 22`, `Community 23`, `Community 24`, `Community 26`, `Community 28`, `Community 29`, `Community 31`, `Community 33`, `Community 37`, `Community 38`, `Community 40`, `Community 44`, `Community 45`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 60`, `Community 63`, `Community 64`, `Community 65`, `Community 67`, `Community 68`, `Community 72`, `Community 73`, `Community 74`, `Community 76`, `Community 80`, `Community 81`, `Community 82`, `Community 84`, `Community 85`, `Community 86`, `Community 90`, `Community 91`, `Community 93`, `Community 95`, `Community 96`, `Community 97`, `Community 98`, `Community 99`, `Community 100`, `Community 103`, `Community 105`, `Community 106`, `Community 108`, `Community 111`, `Community 119`, `Community 124`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.03825011452130096 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 36` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 130`, `Community 8`, `Community 11`, `Community 12`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 29`, `Community 34`, `Community 35`, `Community 42`, `Community 47`, `Community 56`, `Community 60`, `Community 62`, `Community 63`, `Community 71`, `Community 75`, `Community 79`, `Community 92`, `Community 112`, `Community 121`, `Community 123`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.02242152466367713 - nodes in this community are weakly interconnected._