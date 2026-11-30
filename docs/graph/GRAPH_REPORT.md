# Graph Report - officeos  (2026-11-30)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 4980 nodes · 23845 edges · 115 communities (112 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 375 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 358 edges
2. `el()` - 258 edges
3. `useSession()` - 252 edges
4. `formatDay()` - 247 edges
5. `useData()` - 198 edges
6. `pageUrl()` - 188 edges
7. `nameOf()` - 175 edges
8. `getAllUsers()` - 156 edges
9. `useToast()` - 150 edges
10. `todayIso()` - 147 edges

## Surprising Connections (you probably didn't know these)
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/Expenses.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js
- `contextFor()` --indirect_call--> `can()`  [INFERRED]
  app/src/nova/Nova.jsx → assets/js/core/rbac.js
- `read()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/tasks-store.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (115 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (140): Icon(), PersonCell(), Ring(), StatCard(), StatStrip(), approvalItems(), claimItems(), activityNodes() (+132 more)

### Community 1 - "Community 1"
Cohesion: 0.05
Nodes (124): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+116 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (122): chainEvents(), row(), decisionDate(), recentRow(), buildRow(), row(), shiftBadge(), shiftCell() (+114 more)

### Community 3 - "Community 3"
Cohesion: 0.06
Nodes (102): NO_DATA, ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), useDecision(), CloseIcon(), DISCARD (+94 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (93): Content(), FAQ, Help(), APP_ALSO, ABOUT, ALL_PAGES, ANNOUNCEMENTS, APPEARANCE (+85 more)

### Community 5 - "Community 5"
Cohesion: 0.09
Nodes (103): itDeskNumbers(), dashCounts(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS (+95 more)

### Community 6 - "Community 6"
Cohesion: 0.08
Nodes (85): EmptyState(), FilterBar(), FilterSearch(), FilterSelect(), KpiCard(), PageHeader(), Pill(), detachedRows() (+77 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (92): BADGE_TEXT, correctionTitle(), expenseTitle(), FromNode(), IT_TAB, MyRequests(), names(), stepsOf() (+84 more)

### Community 8 - "Community 8"
Cohesion: 0.04
Nodes (88): assetWhat(), assetTitle(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceNodes() (+80 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (83): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+75 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (80): monthSpan(), activityItems(), claimText(), EVENT, FinanceDashboard(), ICONS, monthlyRuns(), people() (+72 more)

### Community 11 - "Community 11"
Cohesion: 0.08
Nodes (71): Kv(), Person(), tabTitle(), signOutNow(), useSession(), NotPorted(), About(), Content() (+63 more)

### Community 12 - "Community 12"
Cohesion: 0.06
Nodes (60): Badge(), badgeOf(), NotBuilt(), Reason(), Stepper(), ApplyLeave(), ERROR_ID, FOCUS (+52 more)

### Community 13 - "Community 13"
Cohesion: 0.09
Nodes (65): Tabs(), ICON, Icon(), ARROW, HeroCard(), linePath(), Content(), ItDashboard() (+57 more)

### Community 14 - "Community 14"
Cohesion: 0.08
Nodes (65): described(), Field(), Input(), Select(), Switch(), TextArea(), useAction(), CompanyProfile() (+57 more)

### Community 15 - "Community 15"
Cohesion: 0.10
Nodes (74): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+66 more)

### Community 16 - "Community 16"
Cohesion: 0.06
Nodes (63): NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace(), metres() (+55 more)

### Community 17 - "Community 17"
Cohesion: 0.07
Nodes (68): recordsStart(), allOvertimeDecisions(), copy(), decideOvertime(), decideOvertimeItem(), fail(), mayDecideOvertime(), monthOvertime() (+60 more)

### Community 18 - "Community 18"
Cohesion: 0.09
Nodes (70): TeamAttendance(), applyCorrection(), applyDayFix(), attendance, byName(), chain, checkAgainstRecord(), checkIn() (+62 more)

### Community 19 - "Community 19"
Cohesion: 0.08
Nodes (67): placeLabel(), deviceLine(), isHome(), joinsText(), longDate(), MarkAttendance(), ordinal(), pad() (+59 more)

### Community 20 - "Community 20"
Cohesion: 0.08
Nodes (66): byName(), salaryRows(), absencesIn(), actorWith(), approveProblem(), approversFor(), approveRun(), approves() (+58 more)

### Community 21 - "Community 21"
Cohesion: 0.08
Nodes (68): load(), actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedRunMonths(), approvedRuns() (+60 more)

### Community 22 - "Community 22"
Cohesion: 0.07
Nodes (58): getVersion(), listeners, subscribe(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls() (+50 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (57): initialsOf(), Card(), useData(), Content(), Content(), Form(), LIST, MONTHS (+49 more)

### Community 24 - "Community 24"
Cohesion: 0.08
Nodes (60): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage(), isActive(), isHeldFor() (+52 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (62): movementEvent(), allAssetRequests(), assetsWithOpenReports(), assetTotals(), openReportOf(), ACTIONS, actionsCell(), actionSelect (+54 more)

### Community 26 - "Community 26"
Cohesion: 0.05
Nodes (58): ColumnChart(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, emptyRow(), Icon(), ICONS (+50 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (58): registerBox, sample(), SAMPLE_AT(), qtyHundredths(), employmentState(), isEmployedOn(), stockApplyRow(), stockContext() (+50 more)

### Community 28 - "Community 28"
Cohesion: 0.06
Nodes (51): askWhom(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE (+43 more)

### Community 29 - "Community 29"
Cohesion: 0.08
Nodes (54): ACCURACY_LIMIT_M, active(), allLocationChanges(), answer(), applyChange(), blank(), cancelLocationChange(), changes (+46 more)

### Community 30 - "Community 30"
Cohesion: 0.08
Nodes (55): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+47 more)

### Community 31 - "Community 31"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 32 - "Community 32"
Cohesion: 0.10
Nodes (51): has(), MAX_EACH, pageResults(), peopleResults(), requestResults(), requestWords(), searchResults(), STATUS (+43 more)

### Community 33 - "Community 33"
Cohesion: 0.12
Nodes (51): blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount(), createAccountForRequest(), disableForRequest() (+43 more)

### Community 34 - "Community 34"
Cohesion: 0.07
Nodes (49): ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, ASSET_TYPES, CATEGORY_KEYS, CONDITION_KEYS, CONDITIONS, LOCATION_KEYS (+41 more)

### Community 35 - "Community 35"
Cohesion: 0.09
Nodes (45): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+37 more)

### Community 36 - "Community 36"
Cohesion: 0.06
Nodes (47): allVendors(), VENDOR_STATUS_KEYS, attentionCount, attentionList, attentionNote(), dateInput, deptBars, deptDate (+39 more)

### Community 37 - "Community 37"
Cohesion: 0.08
Nodes (35): MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), ASSETS_FORM, byName(), categoryOf() (+27 more)

### Community 38 - "Community 38"
Cohesion: 0.08
Nodes (46): depFields(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL (+38 more)

### Community 39 - "Community 39"
Cohesion: 0.10
Nodes (41): decider(), approve(), submit(), ActionsCell(), changesAtOnce(), editBlocked(), NAV, OTHER_PAGES (+33 more)

### Community 40 - "Community 40"
Cohesion: 0.11
Nodes (42): active(), DeclarationsReview(), MyDeclaration(), now(), STATUS, StatusPill(), holdsPayRulePermission(), active() (+34 more)

### Community 41 - "Community 41"
Cohesion: 0.08
Nodes (40): BarRows(), DateRange(), DownloadMenu(), IconButton(), PRESETS, rangeFor(), rangeWords(), Segmented() (+32 more)

### Community 42 - "Community 42"
Cohesion: 0.09
Nodes (43): leaveWhat(), BalanceCard(), Balances(), BAR, HEADS, HistoryRow(), MyLeave(), cancelRequest() (+35 more)

### Community 43 - "Community 43"
Cohesion: 0.09
Nodes (43): changeFor(), stockStatus(), stockValue(), actorWith(), allMovements(), ASSET_REFERENCE, assets, assetsHeldByInactive() (+35 more)

### Community 44 - "Community 44"
Cohesion: 0.12
Nodes (42): correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightFixHours(), nightFixWindow(), setNightFixWindow(), shiftOn(), store (+34 more)

### Community 45 - "Community 45"
Cohesion: 0.09
Nodes (40): initialsFrom(), orDash(), profileOf(), approvalChainText(), reportingManagerName(), actions, cardTitled(), closeIcon() (+32 more)

### Community 46 - "Community 46"
Cohesion: 0.18
Nodes (40): hasPermission(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit() (+32 more)

### Community 47 - "Community 47"
Cohesion: 0.08
Nodes (39): allAssets(), movementEvent(), clearError(), deptField, deptSelect, EMPTY, FIELD, fillDepartments() (+31 more)

### Community 48 - "Community 48"
Cohesion: 0.09
Nodes (35): ASSET_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERTIME_FLOW, PROFILE_FLOW, SALARY_FLOW (+27 more)

### Community 49 - "Community 49"
Cohesion: 0.08
Nodes (37): DecisionButtons(), BELL_SELECTOR, bellListeners, Card(), CardHost(), cardLink(), cardOpener(), cardState() (+29 more)

### Community 50 - "Community 50"
Cohesion: 0.09
Nodes (34): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+26 more)

### Community 51 - "Community 51"
Cohesion: 0.11
Nodes (36): alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel(), Months() (+28 more)

### Community 52 - "Community 52"
Cohesion: 0.11
Nodes (31): clearError(), form, showError(), clearError(), form, showError(), clearError(), form (+23 more)

### Community 53 - "Community 53"
Cohesion: 0.10
Nodes (36): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+28 more)

### Community 54 - "Community 54"
Cohesion: 0.12
Nodes (34): allRows, buildRow(), changeButtons(), changesAtOnce(), closeIcon(), editBlocked(), editButton(), field() (+26 more)

### Community 55 - "Community 55"
Cohesion: 0.09
Nodes (35): overWarning(), addHoliday(), dayLabel(), holidayManager(), payrollApproved(), removeHoliday(), todayIso(), LEAVE_POLICY (+27 more)

### Community 56 - "Community 56"
Cohesion: 0.10
Nodes (33): allItems(), assetsFor(), chainText(), clearError(), clearReportError(), FIELD, fillReplaces(), form (+25 more)

### Community 57 - "Community 57"
Cohesion: 0.09
Nodes (34): clock, errorLine, grace, inBtn, lateMarks, lateNote, longDate(), modeInputs (+26 more)

### Community 58 - "Community 58"
Cohesion: 0.13
Nodes (27): byDue(), Content(), dueWords(), MyTodo(), QuickAdd(), Row(), sectionOf(), SECTIONS (+19 more)

### Community 59 - "Community 59"
Cohesion: 0.12
Nodes (27): initialsFrom(), inRail(), RAIL, useMedia(), cache, listeners, memory, read() (+19 more)

### Community 60 - "Community 60"
Cohesion: 0.10
Nodes (31): balanceRows(), balanceFor(), daysIn(), overAllowance(), periodsOf(), workingDays(), balanceList, chainList (+23 more)

### Community 61 - "Community 61"
Cohesion: 0.17
Nodes (31): waitingFor(), sentTo(), managerOf(), REASON_MAX, REASON_MIN, shiftIdOn(), active(), answerSwap() (+23 more)

### Community 62 - "Community 62"
Cohesion: 0.13
Nodes (31): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+23 more)

### Community 63 - "Community 63"
Cohesion: 0.11
Nodes (29): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+21 more)

### Community 64 - "Community 64"
Cohesion: 0.14
Nodes (28): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+20 more)

### Community 65 - "Community 65"
Cohesion: 0.19
Nodes (30): Content(), BellPanel(), active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor(), audienceCount() (+22 more)

### Community 66 - "Community 66"
Cohesion: 0.17
Nodes (30): fixView(), active(), cancelDayFix(), clockWords(), copy(), DAY_FIX_KINDS, dayFixesVisibleTo(), dayFixProblem() (+22 more)

### Community 67 - "Community 67"
Cohesion: 0.13
Nodes (26): ROLES, ALSO_FOR_MANAGERS, ROUTES, getCurrentUser(), getCurrentUserLabel(), getSession(), isSignedIn(), signIn() (+18 more)

### Community 68 - "Community 68"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 69 - "Community 69"
Cohesion: 0.16
Nodes (25): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+17 more)

### Community 70 - "Community 70"
Cohesion: 0.12
Nodes (26): DEDUCTIONS, ICONS, people(), returnToFile(), SLABS, shiftLossOfPay(), annualTax(), computePay() (+18 more)

### Community 71 - "Community 71"
Cohesion: 0.19
Nodes (28): date(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals() (+20 more)

### Community 72 - "Community 72"
Cohesion: 0.14
Nodes (26): allEvents(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read(), createdOnOf(), officeDayOf() (+18 more)

### Community 73 - "Community 73"
Cohesion: 0.11
Nodes (27): openingAdjust(), account(), admin(), BAND_LABEL, closeLeaveYear(), copy(), EDITABLE, entry() (+19 more)

### Community 74 - "Community 74"
Cohesion: 0.15
Nodes (28): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), GENERAL_ID, hours() (+20 more)

### Community 75 - "Community 75"
Cohesion: 0.12
Nodes (26): getAssetRequest(), getRequest(), buildCard(), buildPanel(), cardLink(), cardState(), CHAIN_STAGE, closeApprovalCard() (+18 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 77 - "Community 77"
Cohesion: 0.25
Nodes (26): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxOn(), tdsFor(), trace() (+18 more)

### Community 78 - "Community 78"
Cohesion: 0.13
Nodes (26): skippedEntry(), applied(), applyLeave(), approvalChainFor(), at(), byManager(), CAPPED_TYPES, chain (+18 more)

### Community 79 - "Community 79"
Cohesion: 0.19
Nodes (26): amount(), approved(), buildRow(), field(), financialYear(), joinedNote(), label(), messageRow() (+18 more)

### Community 80 - "Community 80"
Cohesion: 0.21
Nodes (24): mayOpenRates(), monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain() (+16 more)

### Community 81 - "Community 81"
Cohesion: 0.13
Nodes (24): activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el(), ensureOption() (+16 more)

### Community 82 - "Community 82"
Cohesion: 0.14
Nodes (23): MARK, TEAM_ATTENDANCE, TONE_DOM, AnnouncementsCard(), Attention(), clock12(), DashFrame(), firstName() (+15 more)

### Community 83 - "Community 83"
Cohesion: 0.18
Nodes (22): save(), copy(), createCollection(), add(), commit(), get(), getAll(), loadBox() (+14 more)

### Community 84 - "Community 84"
Cohesion: 0.10
Nodes (14): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, clearError(), departmentName(), form (+6 more)

### Community 85 - "Community 85"
Cohesion: 0.18
Nodes (23): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+15 more)

### Community 86 - "Community 86"
Cohesion: 0.24
Nodes (19): parts(), runRows(), slipsFor(), withNewEngine(), approveRunWithSnapshot(), approveSnapshotProblem(), fail(), key() (+11 more)

### Community 87 - "Community 87"
Cohesion: 0.22
Nodes (20): slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label(), MessageRow() (+12 more)

### Community 88 - "Community 88"
Cohesion: 0.22
Nodes (20): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+12 more)

### Community 89 - "Community 89"
Cohesion: 0.14
Nodes (7): CountUp(), motionMs(), motionOn(), partway(), useExit(), initScrollHints(), ToastProvider()

### Community 90 - "Community 90"
Cohesion: 0.11
Nodes (15): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+7 more)

### Community 91 - "Community 91"
Cohesion: 0.14
Nodes (19): amountInput, categorySelect, chainList, clearError(), currentAmount(), dateInput, FIELD, form (+11 more)

### Community 92 - "Community 92"
Cohesion: 0.18
Nodes (15): COMPANY, PRODUCT, signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+7 more)

### Community 93 - "Community 93"
Cohesion: 0.19
Nodes (17): ROLE_COLOUR, setPref(), results(), SEARCH_ICON, SearchBox(), SearchOpener(), SIGN_OUT_ICON, applyAccent() (+9 more)

### Community 94 - "Community 94"
Cohesion: 0.14
Nodes (14): EMPLOYMENT_SAMPLE, EMPLOYMENT_TYPES, employmentKind(), bad(), byName(), COLUMNS, EMPLOYEES_FORM, example() (+6 more)

### Community 95 - "Community 95"
Cohesion: 0.19
Nodes (15): dayText(), applyRow(), displayDate(), applyRow(), COLUMNS, LEAVE_BALANCES_FORM, notes(), TYPE_LABEL (+7 more)

### Community 96 - "Community 96"
Cohesion: 0.11
Nodes (17): ALWAYS_SENSITIVE, BREAK_GLASS_MIN, CHECKLIST_KEYS, DETAILS_MAX, detailsCheck(), dueAtFor(), holds(), NOTE_MAX (+9 more)

### Community 97 - "Community 97"
Cohesion: 0.18
Nodes (14): CORRECTION_FLOW, OVERRIDE_FLOW, itItem(), shiftItem(), waitingCount(), waitingFor(), ASIDE, byId() (+6 more)

### Community 98 - "Community 98"
Cohesion: 0.24
Nodes (16): companyInitial(), showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence() (+8 more)

### Community 99 - "Community 99"
Cohesion: 0.21
Nodes (15): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+7 more)

### Community 100 - "Community 100"
Cohesion: 0.27
Nodes (14): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+6 more)

### Community 101 - "Community 101"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 102 - "Community 102"
Cohesion: 0.24
Nodes (8): ok, closeAllDropdowns(), initDropdowns(), triggerOf(), initMenuToggle(), renderHeadcount(), initTableFilters(), initTabs()

### Community 103 - "Community 103"
Cohesion: 0.24
Nodes (12): allRegularizations(), getExpense(), salaryProposals(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys() (+4 more)

### Community 104 - "Community 104"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 105 - "Community 105"
Cohesion: 0.31
Nodes (10): subscribePrefs(), apply(), listeners, NAV_KEY, read(), storedChoice(), subscribe(), useNavWide() (+2 more)

### Community 106 - "Community 106"
Cohesion: 0.32
Nodes (7): ATTENDANCE_RULES, BADGE, checkInBy(), correctionDetails(), ISSUE_LABEL, issueLabel(), pad()

### Community 107 - "Community 107"
Cohesion: 0.39
Nodes (7): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), store

### Community 108 - "Community 108"
Cohesion: 0.38
Nodes (7): b64(), b64url(), makeTempPassword(), makeToken(), passwordFields(), pbkdf2(), random()

### Community 109 - "Community 109"
Cohesion: 0.52
Nodes (6): copy(), empty(), ERRORS_KEPT, historyFor(), importedWithToken(), read()

### Community 110 - "Community 110"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 111 - "Community 111"
Cohesion: 0.67
Nodes (4): newest(), oldest(), read(), when()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1010 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 24` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 32`, `Community 33`, `Community 36`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 48`, `Community 50`, `Community 51`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 78`, `Community 79`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 87`, `Community 88`, `Community 91`, `Community 94`, `Community 97`, `Community 98`, `Community 99`, `Community 100`, `Community 109`?**
  _High betweenness centrality (0.137) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.03328496281516416 - nodes in this community are weakly interconnected._
- **Why does `getAllUsers()` connect `Community 28` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 5`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 16`, `Community 17`, `Community 18`, `Community 20`, `Community 21`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 30`, `Community 32`, `Community 33`, `Community 36`, `Community 37`, `Community 39`, `Community 40`, `Community 41`, `Community 44`, `Community 45`, `Community 46`, `Community 54`, `Community 58`, `Community 59`, `Community 61`, `Community 62`, `Community 65`, `Community 68`, `Community 69`, `Community 73`, `Community 76`, `Community 78`, `Community 81`, `Community 88`, `Community 94`, `Community 95`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.051043530113297556 - nodes in this community are weakly interconnected._
- **Why does `el()` connect `Community 2` to `Community 0`, `Community 3`, `Community 7`, `Community 8`, `Community 10`, `Community 11`, `Community 16`, `Community 18`, `Community 20`, `Community 25`, `Community 26`, `Community 34`, `Community 36`, `Community 39`, `Community 41`, `Community 42`, `Community 45`, `Community 47`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 60`, `Community 68`, `Community 70`, `Community 75`, `Community 79`, `Community 85`, `Community 91`, `Community 97`, `Community 106`?**
  _High betweenness centrality (0.028) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.041523809523809525 - nodes in this community are weakly interconnected._