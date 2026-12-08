# Graph Report - officeos  (2026-12-08)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 5194 nodes · 24762 edges · 108 communities (105 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 380 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 374 edges
2. `useSession()` - 267 edges
3. `el()` - 258 edges
4. `formatDay()` - 256 edges
5. `useData()` - 206 edges
6. `pageUrl()` - 192 edges
7. `nameOf()` - 177 edges
8. `useToast()` - 157 edges
9. `getAllUsers()` - 156 edges
10. `bump()` - 152 edges

## Surprising Connections (you probably didn't know these)
- `queueMail()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/mail-outbox.js → app/src/shell/navFolds.js
- `read()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/mail-outbox.js → app/src/shell/navFolds.js
- `submit()` --indirect_call--> `note()`  [INFERRED]
  app/src/components/Decision.jsx → assets/js/data/visits.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js
- `MyLeave()` --indirect_call--> `cancelLeave()`  [INFERRED]
  app/src/pages/MyLeave.jsx → assets/js/data/leave-store.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (108 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (170): stampsBy(), chainEvents(), activityNodes(), CardTitle(), emptyRow(), flaggedSince(), HrDashboard(), ICONS (+162 more)

### Community 1 - "Community 1"
Cohesion: 0.03
Nodes (150): BarRows(), ColumnChart(), NO_DATA, NoData(), flaggedCell(), stampKey(), row(), recentRow() (+142 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (141): balanceRows(), defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon() (+133 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (126): Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS, lastAt() (+118 more)

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (119): dashCounts(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf() (+111 more)

### Community 5 - "Community 5"
Cohesion: 0.05
Nodes (103): PersonCell(), StatCard(), StatStrip(), DecisionButtons(), useDecision(), approvalItems(), leaveWhat(), ApprovalsInbox() (+95 more)

### Community 6 - "Community 6"
Cohesion: 0.08
Nodes (88): described(), Field(), Input(), Person(), Select(), Switch(), TextArea(), Modal() (+80 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (82): FAQ, Help(), AUTH_PAGES, PORTED, ABOUT, ALL_PAGES, ANNOUNCEMENTS, APPEARANCE (+74 more)

### Community 8 - "Community 8"
Cohesion: 0.07
Nodes (89): Content(), dates(), PlaceRequest(), Requests(), TEMP_WORDS, TemporaryForm(), datesOf(), localDay() (+81 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (88): asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceNodes(), barLook(), EmployeeDashboard() (+80 more)

### Community 10 - "Community 10"
Cohesion: 0.09
Nodes (81): EmptyState(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS (+73 more)

### Community 11 - "Community 11"
Cohesion: 0.06
Nodes (86): BADGE_TEXT, correctionTitle(), expenseTitle(), FromNode(), IT_TAB, MyRequests(), names(), stepsOf() (+78 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (82): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+74 more)

### Community 13 - "Community 13"
Cohesion: 0.09
Nodes (81): byDue(), Content(), dueWords(), MyTodo(), QuickAdd(), Row(), sectionOf(), SECTIONS (+73 more)

### Community 14 - "Community 14"
Cohesion: 0.05
Nodes (83): openAbsencesText(), allAssetRequests(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys(), PASSED (+75 more)

### Community 15 - "Community 15"
Cohesion: 0.07
Nodes (78): itItem(), shiftItem(), waitingFor(), assignable(), CHAIN_STAGES, createChain(), holds(), managerCanDecide() (+70 more)

### Community 16 - "Community 16"
Cohesion: 0.10
Nodes (78): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+70 more)

### Community 17 - "Community 17"
Cohesion: 0.07
Nodes (73): recordsStart(), correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightFixHours(), nightFixWindow(), setNightFixHours(), setNightFixWindow() (+65 more)

### Community 18 - "Community 18"
Cohesion: 0.06
Nodes (66): initialsOf(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), ClaimExpense() (+58 more)

### Community 19 - "Community 19"
Cohesion: 0.07
Nodes (61): ICON, ARROW, nounOf(), LABEL, Content(), ItDashboard(), itDeskNumbers(), latest() (+53 more)

### Community 20 - "Community 20"
Cohesion: 0.07
Nodes (77): load(), actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths() (+69 more)

### Community 21 - "Community 21"
Cohesion: 0.06
Nodes (68): CheckInPanel(), ShiftCard(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords(), lookOf() (+60 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (59): ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel() (+51 more)

### Community 23 - "Community 23"
Cohesion: 0.04
Nodes (70): monthSpan(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, assetWhat(), emptyRow(), Icon() (+62 more)

### Community 24 - "Community 24"
Cohesion: 0.09
Nodes (63): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), EMPLOYMENT_SAMPLE (+55 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (66): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+58 more)

### Community 26 - "Community 26"
Cohesion: 0.08
Nodes (59): HeroCard(), linePath(), PRODUCT, tabTitle(), signOutNow(), useSession(), About(), Content() (+51 more)

### Community 27 - "Community 27"
Cohesion: 0.08
Nodes (55): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+47 more)

### Community 28 - "Community 28"
Cohesion: 0.08
Nodes (57): checkOutRefusal(), copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES, mine() (+49 more)

### Community 29 - "Community 29"
Cohesion: 0.06
Nodes (50): ISSUES, EMPLOYMENT_TYPES, anyDate(), assetApplyRow(), pastDate(), textCol(), applyRow(), ATTENDANCE_CORRECTIONS_FORM (+42 more)

### Community 30 - "Community 30"
Cohesion: 0.08
Nodes (52): parts(), runRows(), slipsFor(), withNewEngine(), alertText(), approverNames(), B(), checks() (+44 more)

### Community 31 - "Community 31"
Cohesion: 0.10
Nodes (54): monthlyRuns(), salaryRows(), absencesIn(), actorWith(), approveProblem(), approversFor(), approveRun(), approves() (+46 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 33 - "Community 33"
Cohesion: 0.06
Nodes (54): ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, CATEGORIES, CATEGORY_KEYS, CONDITION_KEYS, CONDITIONS, LOCATION_KEYS (+46 more)

### Community 34 - "Community 34"
Cohesion: 0.07
Nodes (48): ConfirmContext, ConfirmDialog(), ConfirmProvider(), Segmented(), CloseIcon(), DISCARD, focusables(), useDialogFocus() (+40 more)

### Community 35 - "Community 35"
Cohesion: 0.07
Nodes (55): allAssets(), assetsWithOpenReports(), assetTotals(), openReportOf(), ACTIONS, actionSelect, assetSelect, ASSIGN_FIELD (+47 more)

### Community 36 - "Community 36"
Cohesion: 0.12
Nodes (50): skippedEntry(), applyCorrection(), attendance, byName(), chain, checkAgainstRecord(), checkInPlan(), checkInWindow() (+42 more)

### Community 37 - "Community 37"
Cohesion: 0.09
Nodes (45): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+37 more)

### Community 38 - "Community 38"
Cohesion: 0.11
Nodes (49): useConfirm(), Kv(), Card(), useData(), ACTION, askWhom(), ChangeForm(), Content() (+41 more)

### Community 39 - "Community 39"
Cohesion: 0.10
Nodes (50): b64(), b64url(), blank(), COMMON_PASSWORDS, countFailure(), createAccount(), createAccountForRequest(), disableForRequest() (+42 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (47): Reason(), ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+39 more)

### Community 41 - "Community 41"
Cohesion: 0.08
Nodes (46): getExpense(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent() (+38 more)

### Community 42 - "Community 42"
Cohesion: 0.08
Nodes (36): Badge(), Icon(), NotBuilt(), Ring(), Stepper(), Tabs(), ApplyLeave(), ERROR_ID (+28 more)

### Community 43 - "Community 43"
Cohesion: 0.09
Nodes (45): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+37 more)

### Community 44 - "Community 44"
Cohesion: 0.10
Nodes (42): isStockOnlyCategory(), MAX_QTY, qtyHundredths(), ASSET_COLUMNS, ASSETS_FORM, byName(), categoryOf(), STOCK_COLUMNS (+34 more)

### Community 45 - "Community 45"
Cohesion: 0.10
Nodes (45): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+37 more)

### Community 46 - "Community 46"
Cohesion: 0.11
Nodes (45): peopleResults(), viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS (+37 more)

### Community 47 - "Community 47"
Cohesion: 0.09
Nodes (45): changeFor(), stockStatus(), stockValue(), actorWith(), allMovements(), ASSET_REFERENCE, assets, assetsHeldByInactive() (+37 more)

### Community 48 - "Community 48"
Cohesion: 0.08
Nodes (41): ASSET_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW (+33 more)

### Community 49 - "Community 49"
Cohesion: 0.08
Nodes (42): assetActions(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL (+34 more)

### Community 50 - "Community 50"
Cohesion: 0.13
Nodes (38): Content(), inr(), LicenceDialog(), Licences(), SeatsDialog(), WINDOWS, activePeople(), vendorsFor() (+30 more)

### Community 51 - "Community 51"
Cohesion: 0.13
Nodes (32): NO_DATA, getVersion(), listeners, subscribe(), useVersion(), ImportEmployees(), SPEC, Content() (+24 more)

### Community 52 - "Community 52"
Cohesion: 0.17
Nodes (42): hasPermission(), managerOf(), deciderFor(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit() (+34 more)

### Community 53 - "Community 53"
Cohesion: 0.09
Nodes (38): depthInPages(), resolvePageLink(), resolveRootLink(), rootPrefix(), renderBadMonth(), GROUPS, moduleRow(), renderDetails() (+30 more)

### Community 54 - "Community 54"
Cohesion: 0.09
Nodes (39): departmentName(), initialsFrom(), orDash(), profileOf(), approvalChainText(), reportingManagerName(), actions, cardTitled() (+31 more)

### Community 55 - "Community 55"
Cohesion: 0.15
Nodes (39): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+31 more)

### Community 56 - "Community 56"
Cohesion: 0.08
Nodes (37): BELL_SELECTOR, bellListeners, BellPanel(), Card(), CardHost(), cardState(), CHAIN_STAGE, closeBellPanel() (+29 more)

### Community 57 - "Community 57"
Cohesion: 0.11
Nodes (32): detachedRows(), Row(), tdClass(), text(), Content(), Details(), ImportHistory(), nameOf() (+24 more)

### Community 58 - "Community 58"
Cohesion: 0.11
Nodes (30): refreshPrefs(), HostContext, initialsFrom(), inRail(), RAIL, useMedia(), cache, listeners (+22 more)

### Community 59 - "Community 59"
Cohesion: 0.17
Nodes (35): Announcements(), audienceText(), Content(), dateOf(), nameOf(), Post(), active(), allAnnouncements() (+27 more)

### Community 60 - "Community 60"
Cohesion: 0.11
Nodes (34): DEDUCTIONS, ICONS, people(), returnToFile(), SLABS, TaxDeductions(), active(), DeclarationsReview() (+26 more)

### Community 61 - "Community 61"
Cohesion: 0.14
Nodes (32): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+24 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (30): Content(), APP_ALSO, routeAccess(), PUBLIC_PAGES, mayOpenLeavePolicy(), mayOpenRates(), mayOpenTeamVisits(), openable() (+22 more)

### Community 63 - "Community 63"
Cohesion: 0.12
Nodes (31): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+23 more)

### Community 64 - "Community 64"
Cohesion: 0.12
Nodes (34): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+26 more)

### Community 65 - "Community 65"
Cohesion: 0.10
Nodes (33): assetsFor(), clearError(), clearReportError(), FIELD, fillReplaces(), form, ICON, icon() (+25 more)

### Community 66 - "Community 66"
Cohesion: 0.09
Nodes (33): nowMinutes(), clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs (+25 more)

### Community 67 - "Community 67"
Cohesion: 0.14
Nodes (30): anotherSessionProblem(), asOpened(), checkIn(), checkOut(), checkOutPlan(), checkSessions(), closeOpen(), firstSessions() (+22 more)

### Community 68 - "Community 68"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 69 - "Community 69"
Cohesion: 0.15
Nodes (25): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage(), isActive(), isHeldFor() (+17 more)

### Community 70 - "Community 70"
Cohesion: 0.19
Nodes (27): active(), cancelDayFix(), copy(), DAY_FIX_KINDS, dayFixesVisibleTo(), dayFixProblem(), dayFixRole(), dayProblem() (+19 more)

### Community 71 - "Community 71"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 72 - "Community 72"
Cohesion: 0.15
Nodes (27): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+19 more)

### Community 73 - "Community 73"
Cohesion: 0.11
Nodes (25): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 74 - "Community 74"
Cohesion: 0.10
Nodes (25): allItems(), clearError(), deptField, deptSelect, EMPTY, FIELD, fillDepartments(), fillItems() (+17 more)

### Community 75 - "Community 75"
Cohesion: 0.19
Nodes (26): amount(), approved(), buildRow(), field(), financialYear(), joinedNote(), label(), messageRow() (+18 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (24): openingAdjust(), account(), admin(), BAND_LABEL, closeLeaveYear(), EDITABLE, entry(), fail() (+16 more)

### Community 77 - "Community 77"
Cohesion: 0.13
Nodes (24): activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el(), ensureOption() (+16 more)

### Community 78 - "Community 78"
Cohesion: 0.13
Nodes (23): CAP(), DAY_STATUS, DURATION, iso(), monthsIn(), overlaps(), pad(), people() (+15 more)

### Community 79 - "Community 79"
Cohesion: 0.12
Nodes (11): NotPorted(), Rebuilding(), pageElement(), router, CountUp(), motionMs(), motionOn(), partway() (+3 more)

### Community 80 - "Community 80"
Cohesion: 0.10
Nodes (14): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, clearError(), departmentName(), form (+6 more)

### Community 81 - "Community 81"
Cohesion: 0.22
Nodes (20): badgeOf(), slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label() (+12 more)

### Community 82 - "Community 82"
Cohesion: 0.10
Nodes (16): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+8 more)

### Community 83 - "Community 83"
Cohesion: 0.15
Nodes (17): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+9 more)

### Community 84 - "Community 84"
Cohesion: 0.22
Nodes (19): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), getOffice(), headOffice(), manager() (+11 more)

### Community 85 - "Community 85"
Cohesion: 0.18
Nodes (16): COMPANY, companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+8 more)

### Community 86 - "Community 86"
Cohesion: 0.17
Nodes (18): FLAG_EXPORT, FLAG_LABEL, flagText(), iconOfPlace(), metres(), PLACE_ICON, PLACE_LABEL, placeLabel() (+10 more)

### Community 87 - "Community 87"
Cohesion: 0.21
Nodes (19): preview(), BAND_NAME, bandChange(), bandText(), days(), describePolicy(), Explain(), monthYear() (+11 more)

### Community 88 - "Community 88"
Cohesion: 0.18
Nodes (17): allEvents(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read(), createdOnOf(), officeDayOf() (+9 more)

### Community 89 - "Community 89"
Cohesion: 0.20
Nodes (18): admin(), compOffRule(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail() (+10 more)

### Community 90 - "Community 90"
Cohesion: 0.22
Nodes (16): ABOUT, Content(), ExportData(), firstOfMonth(), MAX, Content(), ExportPay(), mayOpenExportData() (+8 more)

### Community 91 - "Community 91"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 92 - "Community 92"
Cohesion: 0.24
Nodes (15): cellText(), COLUMNS, csvCell(), csvText(), downloadCsv(), exportStatsAsCsv(), exportTableAsCsv(), isDataColumn() (+7 more)

### Community 93 - "Community 93"
Cohesion: 0.28
Nodes (13): accountOf(), fail(), lockedOnly(), mayUnlock(), resolveUnlockRequest(), stillLocked(), unlockRequestItem(), allUnlockRequests() (+5 more)

### Community 94 - "Community 94"
Cohesion: 0.38
Nodes (12): save(), copy(), createCollection(), add(), commit(), get(), getAll(), loadBox() (+4 more)

### Community 95 - "Community 95"
Cohesion: 0.28
Nodes (11): allVendors(), byId(), contactLine(), matches(), renderTable(), row(), tbody, vendorCell() (+3 more)

### Community 96 - "Community 96"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 97 - "Community 97"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 98 - "Community 98"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 99 - "Community 99"
Cohesion: 0.39
Nodes (7): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), store

### Community 100 - "Community 100"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 101 - "Community 101"
Cohesion: 0.53
Nodes (5): allMail(), empty(), links, queueMail(), read()

### Community 104 - "Community 104"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 105 - "Community 105"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 106 - "Community 106"
Cohesion: 0.67
Nodes (3): decider(), approve(), submit()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1048 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 15` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 28`, `Community 30`, `Community 31`, `Community 34`, `Community 35`, `Community 36`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 50`, `Community 51`, `Community 52`, `Community 54`, `Community 55`, `Community 57`, `Community 59`, `Community 61`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 72`, `Community 73`, `Community 75`, `Community 76`, `Community 80`, `Community 81`, `Community 84`, `Community 88`, `Community 89`, `Community 90`, `Community 93`, `Community 97`?**
  _High betweenness centrality (0.153) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.027932960893854747 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 5` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 13`, `Community 14`, `Community 19`, `Community 21`, `Community 23`, `Community 24`, `Community 26`, `Community 30`, `Community 33`, `Community 34`, `Community 35`, `Community 37`, `Community 38`, `Community 40`, `Community 42`, `Community 43`, `Community 48`, `Community 50`, `Community 51`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 65`, `Community 75`, `Community 81`, `Community 82`, `Community 87`?**
  _High betweenness centrality (0.049) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.031129288798000455 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 26` to `Community 0`, `Community 1`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 13`, `Community 18`, `Community 19`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 27`, `Community 34`, `Community 38`, `Community 40`, `Community 42`, `Community 43`, `Community 48`, `Community 50`, `Community 51`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 79`, `Community 81`, `Community 85`, `Community 90`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.03337010479867623 - nodes in this community are weakly interconnected._