# Graph Report - officeos  (2026-12-12)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 6415 nodes · 31516 edges · 127 communities (124 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 467 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 462 edges
2. `useSession()` - 372 edges
3. `formatDay()` - 318 edges
4. `useData()` - 290 edges
5. `el()` - 261 edges
6. `useToast()` - 246 edges
7. `bump()` - 232 edges
8. `logEvent()` - 220 edges
9. `pageUrl()` - 219 edges
10. `nameOf()` - 209 edges

## Surprising Connections (you probably didn't know these)
- `CompanyProfile()` --indirect_call--> `updateCompanyProfile()`  [INFERRED]
  app/src/pages/CompanyProfile.jsx → assets/js/data/company-store.js
- `logEvent()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/audit-trail.js → app/src/shell/navFolds.js
- `saveChecklist()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/checklists.js → app/src/shell/navFolds.js
- `setChecklistActive()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/checklists.js → app/src/shell/navFolds.js
- `stored()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/checklists.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (127 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (220): movementEvent(), applyPermissions(), allAssetRequests(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, CATEGORY_KEYS, changeFor() (+212 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (190): described(), Field(), Input(), Select(), TextArea(), Modal(), bump(), useSession() (+182 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (191): DecisionButtons(), approvalItems(), leaveTitle(), activityNodes(), activityText(), CardTitle(), emptyRow(), flaggedSince() (+183 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (169): assetWhat(), leaveWhat(), assetTitle(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome() (+161 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (147): StatCard(), StatStrip(), BarRows(), ColumnChart(), NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL (+139 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (132): EmptyState(), Icon(), NO_DATA, Ring(), Stepper(), DateRange(), DownloadMenu(), FilterBar() (+124 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (141): balanceNodes(), activityItems(), buildRow(), claimItems(), claimText(), EVENT, FinanceDashboard(), ICONS (+133 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (132): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), Calendar(), pad() (+124 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (121): previewRoute(), assetsFor(), clearError(), form, showError(), chainText(), clearError(), clearReportError() (+113 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (107): Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS, lastAt() (+99 more)

### Community 10 - "Community 10"
Cohesion: 0.07
Nodes (99): ResignationCard(), logEvent(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean() (+91 more)

### Community 11 - "Community 11"
Cohesion: 0.06
Nodes (96): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), employeeResults(), GROUP_ORDER, GROUPS (+88 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (91): recordsStart(), correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightFixHours(), nightFixWindow(), setNightFixHours(), setNightFixWindow() (+83 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (91): PersonCell(), chainEvents(), decisionDate(), decidedAt(), LeaveApprovals(), stageBadge(), STATS, TABS (+83 more)

### Community 14 - "Community 14"
Cohesion: 0.05
Nodes (72): Badge(), NotBuilt(), initialsOf(), Person(), Switch(), useAction(), NotPorted(), ChangePassword() (+64 more)

### Community 15 - "Community 15"
Cohesion: 0.07
Nodes (90): skippedEntry(), anotherSessionProblem(), applyCorrection(), asOpened(), attendance, byName(), chain, checkAgainstRecord() (+82 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (81): useConfirm(), Kv(), Card(), ACTION, askWhom(), ChangeForm(), Content(), day() (+73 more)

### Community 17 - "Community 17"
Cohesion: 0.07
Nodes (76): useDecision(), Content(), MyVisits(), NONE, STATUS_OPTIONS, Content(), dates(), PlaceRequest() (+68 more)

### Community 18 - "Community 18"
Cohesion: 0.04
Nodes (75): ATT_REQUESTS, BUDGETS, BULK_ATTENDANCE, CALENDAR, DIRECTORY, EXPORT_DATA, EXPORT_PAY, IMPORT_ASSETS (+67 more)

### Community 19 - "Community 19"
Cohesion: 0.05
Nodes (75): allRegularizations(), salaryProposals(), activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, assetWhat() (+67 more)

### Community 20 - "Community 20"
Cohesion: 0.07
Nodes (63): Tabs(), useData(), CompleteCard(), Content(), ExitPlan(), Content(), EXIT_TONE, Exits() (+55 more)

### Community 21 - "Community 21"
Cohesion: 0.07
Nodes (60): decider(), approve(), submit(), ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES (+52 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (61): tabTitle(), signOutNow(), ROLE_COLOUR, setPref(), usePrefs(), About(), Content(), Details() (+53 more)

### Community 23 - "Community 23"
Cohesion: 0.10
Nodes (74): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsHeldBy() (+66 more)

### Community 24 - "Community 24"
Cohesion: 0.07
Nodes (64): BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField, PRIMARY (+56 more)

### Community 25 - "Community 25"
Cohesion: 0.06
Nodes (60): ASSET_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW (+52 more)

### Community 26 - "Community 26"
Cohesion: 0.09
Nodes (61): checkInRefusal(), checkOutRefusal(), MODES, storedRecord(), checkInChoices(), checkInFrom(), checkOutNow(), choiceRefusal() (+53 more)

### Community 27 - "Community 27"
Cohesion: 0.08
Nodes (54): SPEC, Content(), ItDashboard(), itDeskNumbers(), latest(), percentOf(), RequestTable(), view() (+46 more)

### Community 28 - "Community 28"
Cohesion: 0.07
Nodes (44): ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), byName(), categoryOf(), pastDate(), STOCK_COLUMNS (+36 more)

### Community 29 - "Community 29"
Cohesion: 0.10
Nodes (58): FundCard(), custodian(), box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor() (+50 more)

### Community 30 - "Community 30"
Cohesion: 0.08
Nodes (58): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+50 more)

### Community 31 - "Community 31"
Cohesion: 0.10
Nodes (54): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), EMPLOYMENT_SAMPLE (+46 more)

### Community 32 - "Community 32"
Cohesion: 0.11
Nodes (58): noteEscalatedDecision(), flagSessions(), isHomeEligible(), mayManagePlaces(), placeSettings(), coordsProblem(), active(), allPlaceChanges() (+50 more)

### Community 33 - "Community 33"
Cohesion: 0.06
Nodes (41): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+33 more)

### Community 34 - "Community 34"
Cohesion: 0.15
Nodes (57): Content(), QuickAdd(), dueTasks(), WorkDetail(), directReportsOf(), active(), addWorkComment(), assignablePeople() (+49 more)

### Community 35 - "Community 35"
Cohesion: 0.10
Nodes (57): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+49 more)

### Community 36 - "Community 36"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 37 - "Community 37"
Cohesion: 0.08
Nodes (54): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+46 more)

### Community 38 - "Community 38"
Cohesion: 0.17
Nodes (54): spec(), active(), addComment(), addRequest(), approveRequest(), assigneeOnly(), assignRequest(), audit() (+46 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (49): Attachment(), getExpense(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail() (+41 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (50): copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES, mine(), peekDevice() (+42 more)

### Community 41 - "Community 41"
Cohesion: 0.09
Nodes (46): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+38 more)

### Community 42 - "Community 42"
Cohesion: 0.09
Nodes (47): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+39 more)

### Community 43 - "Community 43"
Cohesion: 0.08
Nodes (51): DelegationRow(), flagWords(), nameOf(), RouteFlags(), scopeWords(), active(), allDelegations(), APPROVAL_KINDS (+43 more)

### Community 44 - "Community 44"
Cohesion: 0.10
Nodes (47): datesOf(), tripDetails(), tripRows(), getAdvance(), allLinks(), approvedOf(), box(), claimedOf() (+39 more)

### Community 45 - "Community 45"
Cohesion: 0.10
Nodes (47): monthlyRuns(), absencesIn(), actorWith(), approversFor(), approves(), awayThrough(), byName(), checkSalary() (+39 more)

### Community 46 - "Community 46"
Cohesion: 0.11
Nodes (47): RecordChangeDialog(), active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays() (+39 more)

### Community 47 - "Community 47"
Cohesion: 0.10
Nodes (47): addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths(), approvedRuns(), byNonAdmin() (+39 more)

### Community 48 - "Community 48"
Cohesion: 0.09
Nodes (44): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+36 more)

### Community 49 - "Community 49"
Cohesion: 0.13
Nodes (46): departmentName(), initialsFrom(), orDash(), profileOf(), viewOf(), hasPermission(), active(), allProfileChanges() (+38 more)

### Community 50 - "Community 50"
Cohesion: 0.12
Nodes (43): alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel(), Months() (+35 more)

### Community 51 - "Community 51"
Cohesion: 0.07
Nodes (44): closeCards(), BELL_SELECTOR, bellListeners, BellPanel(), bellWhat(), Card(), CardHost(), cardState() (+36 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (40): Segmented(), AttendanceRequests(), Content(), newest(), oldest(), read(), when(), BulkAttendance() (+32 more)

### Community 53 - "Community 53"
Cohesion: 0.09
Nodes (42): depFields(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL (+34 more)

### Community 54 - "Community 54"
Cohesion: 0.14
Nodes (43): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+35 more)

### Community 55 - "Community 55"
Cohesion: 0.08
Nodes (38): COMPLETE_DETAILS, DOCUMENTS, EXIT_PLAN, EXITS, HELPDESK_QUEUE, HELPDESK_TICKET, IT_DASHBOARD, IT_LICENCES (+30 more)

### Community 56 - "Community 56"
Cohesion: 0.15
Nodes (40): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+32 more)

### Community 57 - "Community 57"
Cohesion: 0.08
Nodes (36): datesOf(), ExtraOffices(), extraOfficesStart(), LIVE, personName(), PLACE_FLOW, placeDetails(), placeRows() (+28 more)

### Community 58 - "Community 58"
Cohesion: 0.17
Nodes (39): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+31 more)

### Community 59 - "Community 59"
Cohesion: 0.13
Nodes (38): active(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES, defaultsBox() (+30 more)

### Community 60 - "Community 60"
Cohesion: 0.12
Nodes (28): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), BLANK (+20 more)

### Community 61 - "Community 61"
Cohesion: 0.17
Nodes (37): active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor(), can(), confirmAnnouncement(), copy() (+29 more)

### Community 62 - "Community 62"
Cohesion: 0.14
Nodes (36): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+28 more)

### Community 63 - "Community 63"
Cohesion: 0.14
Nodes (35): itItem(), ox1Waiting(), shiftItem(), waitingFor(), planTaskItem(), onboardingTasksFor(), managerOf(), REASON_MAX (+27 more)

### Community 64 - "Community 64"
Cohesion: 0.09
Nodes (34): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+26 more)

### Community 65 - "Community 65"
Cohesion: 0.15
Nodes (33): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+25 more)

### Community 66 - "Community 66"
Cohesion: 0.09
Nodes (34): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+26 more)

### Community 67 - "Community 67"
Cohesion: 0.12
Nodes (30): save(), allEvents(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read(), fail() (+22 more)

### Community 68 - "Community 68"
Cohesion: 0.13
Nodes (33): MAX_QTY, qtyHundredths(), REASON_MAX, REASON_MIN, REVERSE_KIND, STOCK_KINDS, CATEGORIES, active() (+25 more)

### Community 69 - "Community 69"
Cohesion: 0.09
Nodes (31): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), store, openingAdjust() (+23 more)

### Community 70 - "Community 70"
Cohesion: 0.11
Nodes (33): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+25 more)

### Community 71 - "Community 71"
Cohesion: 0.09
Nodes (33): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+25 more)

### Community 72 - "Community 72"
Cohesion: 0.08
Nodes (32): attentionCount, attentionList, attentionNote(), dateInput, deptBars, deptDate, deptSelect, emptyRow() (+24 more)

### Community 73 - "Community 73"
Cohesion: 0.12
Nodes (30): Reason(), ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+22 more)

### Community 74 - "Community 74"
Cohesion: 0.10
Nodes (26): waitingCount(), Content(), FAQ, Help(), ANNOUNCEMENTS, HELP, MY_TODO, TEAM_TASKS (+18 more)

### Community 75 - "Community 75"
Cohesion: 0.18
Nodes (32): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), allAdvances() (+24 more)

### Community 76 - "Community 76"
Cohesion: 0.20
Nodes (31): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+23 more)

### Community 77 - "Community 77"
Cohesion: 0.11
Nodes (31): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+23 more)

### Community 78 - "Community 78"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 79 - "Community 79"
Cohesion: 0.18
Nodes (32): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+24 more)

### Community 80 - "Community 80"
Cohesion: 0.12
Nodes (26): getVersion(), listeners, subscribe(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls() (+18 more)

### Community 81 - "Community 81"
Cohesion: 0.11
Nodes (26): OVERRIDABLE, buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 82 - "Community 82"
Cohesion: 0.12
Nodes (26): ABOUT, inRail(), RAIL, useMedia(), cache, listeners, memory, read() (+18 more)

### Community 83 - "Community 83"
Cohesion: 0.21
Nodes (29): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), policyLossOfPay(), policyLossOfPayFrom(), taxOn() (+21 more)

### Community 84 - "Community 84"
Cohesion: 0.12
Nodes (28): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+20 more)

### Community 85 - "Community 85"
Cohesion: 0.18
Nodes (29): date(), employmentState(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy() (+21 more)

### Community 86 - "Community 86"
Cohesion: 0.08
Nodes (22): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP (+14 more)

### Community 87 - "Community 87"
Cohesion: 0.11
Nodes (26): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, addDays(), at(), buildImport(), CONDITIONS (+18 more)

### Community 88 - "Community 88"
Cohesion: 0.16
Nodes (27): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+19 more)

### Community 89 - "Community 89"
Cohesion: 0.12
Nodes (26): headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el() (+18 more)

### Community 90 - "Community 90"
Cohesion: 0.16
Nodes (23): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+15 more)

### Community 91 - "Community 91"
Cohesion: 0.17
Nodes (24): audiencePeople(), audienceProblem(), audienceWords(), inAudience(), officeId(), copy(), createOffice(), deactivateOffice() (+16 more)

### Community 92 - "Community 92"
Cohesion: 0.11
Nodes (26): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+18 more)

### Community 93 - "Community 93"
Cohesion: 0.15
Nodes (26): alertText(), askedMonth, attendanceCheck(), buildRow(), checkItem(), dayOf(), monthLabel(), openAbsencesText() (+18 more)

### Community 94 - "Community 94"
Cohesion: 0.17
Nodes (24): badgeOf(), parts(), runRows(), slipsFor(), slipTotals(), withNewEngine(), amount(), approved() (+16 more)

### Community 95 - "Community 95"
Cohesion: 0.13
Nodes (21): COMPANY, companyInitial(), PRODUCT, signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN (+13 more)

### Community 96 - "Community 96"
Cohesion: 0.16
Nodes (22): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+14 more)

### Community 97 - "Community 97"
Cohesion: 0.15
Nodes (22): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportFile() (+14 more)

### Community 98 - "Community 98"
Cohesion: 0.17
Nodes (22): active(), cleanFilters(), clearSavedFilters(), dateFilters, DEFS, deptFilter(), deptName(), fail() (+14 more)

### Community 99 - "Community 99"
Cohesion: 0.09
Nodes (18): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+10 more)

### Community 100 - "Community 100"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 101 - "Community 101"
Cohesion: 0.10
Nodes (13): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, clearError(), departmentName(), form, role (+5 more)

### Community 102 - "Community 102"
Cohesion: 0.16
Nodes (18): initialsFrom(), Attention(), clock12(), firstName(), greetingFor(), Hero(), Icon(), ITEM_ICON (+10 more)

### Community 103 - "Community 103"
Cohesion: 0.18
Nodes (16): ABOUT, Content(), ExportData(), firstOfMonth(), MAX, Content(), ExportPay(), IMPORT_HISTORY (+8 more)

### Community 104 - "Community 104"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 105 - "Community 105"
Cohesion: 0.23
Nodes (19): actorWith(), addDepartment(), commit(), copy(), deactivateUser(), deleteUser(), fail(), hasName() (+11 more)

### Community 106 - "Community 106"
Cohesion: 0.21
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 107 - "Community 107"
Cohesion: 0.25
Nodes (16): accountOf(), unlockAccount(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked() (+8 more)

### Community 108 - "Community 108"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 109 - "Community 109"
Cohesion: 0.17
Nodes (12): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, ROLES, SELF_SERVICE (+4 more)

### Community 110 - "Community 110"
Cohesion: 0.16
Nodes (16): load(), payrollApproved(), store(), approvesRun(), decidesStage(), deletedName(), deleteProblem(), isLastAdmin() (+8 more)

### Community 111 - "Community 111"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 112 - "Community 112"
Cohesion: 0.23
Nodes (13): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+5 more)

### Community 113 - "Community 113"
Cohesion: 0.25
Nodes (12): ApprovalsInbox(), openApprovalCard(), blank(), DelegationCard(), FlagChips(), HandedOnCard(), range(), RulesCard() (+4 more)

### Community 114 - "Community 114"
Cohesion: 0.25
Nodes (10): APP_ALSO, routeAccess(), ALL_PAGES, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage() (+2 more)

### Community 115 - "Community 115"
Cohesion: 0.26
Nodes (12): addProvisionalClient(), clean(), CLIENT_MAX, CLIENT_MIN, CLIENTS, clientsList(), clientsToReview(), confirmClient() (+4 more)

### Community 116 - "Community 116"
Cohesion: 0.26
Nodes (10): createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay(), employmentPeriod(), isEmployedOn(), joinsOn() (+2 more)

### Community 117 - "Community 117"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 118 - "Community 118"
Cohesion: 0.44
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 119 - "Community 119"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 120 - "Community 120"
Cohesion: 0.40
Nodes (9): initRail(), close(), fit(), open(), inRail(), renderFooter(), renderProfile(), renderSignOut() (+1 more)

### Community 121 - "Community 121"
Cohesion: 0.46
Nodes (7): addOpening(), copy(), empty(), OPENING_TYPES, openingKeys(), openingsFor(), read()

### Community 122 - "Community 122"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 123 - "Community 123"
Cohesion: 0.60
Nodes (5): byName(), MAX_LEVELS, orgChart(), orgLineOf(), orgPathTo()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1209 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 107` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 19`, `Community 20`, `Community 21`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 29`, `Community 31`, `Community 32`, `Community 34`, `Community 35`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 52`, `Community 54`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 84`, `Community 85`, `Community 87`, `Community 88`, `Community 90`, `Community 91`, `Community 93`, `Community 94`, `Community 96`, `Community 97`, `Community 98`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 105`, `Community 112`, `Community 113`, `Community 115`, `Community 116`, `Community 119`?**
  _High betweenness centrality (0.160) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.021343873517786563 - nodes in this community are weakly interconnected._
- **Why does `getAllUsers()` connect `Community 13` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 24`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 34`, `Community 35`, `Community 37`, `Community 38`, `Community 43`, `Community 45`, `Community 46`, `Community 47`, `Community 49`, `Community 50`, `Community 52`, `Community 54`, `Community 56`, `Community 58`, `Community 63`, `Community 64`, `Community 65`, `Community 67`, `Community 69`, `Community 70`, `Community 72`, `Community 73`, `Community 74`, `Community 79`, `Community 80`, `Community 81`, `Community 86`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 96`, `Community 97`, `Community 98`, `Community 105`, `Community 109`, `Community 113`, `Community 123`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.03932558669400775 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 17` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 13`, `Community 14`, `Community 16`, `Community 19`, `Community 20`, `Community 22`, `Community 25`, `Community 27`, `Community 29`, `Community 31`, `Community 41`, `Community 44`, `Community 48`, `Community 50`, `Community 51`, `Community 52`, `Community 56`, `Community 57`, `Community 60`, `Community 66`, `Community 72`, `Community 73`, `Community 74`, `Community 80`, `Community 90`, `Community 93`, `Community 94`, `Community 99`, `Community 102`, `Community 108`, `Community 113`?**
  _High betweenness centrality (0.039) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.026205605635190386 - nodes in this community are weakly interconnected._