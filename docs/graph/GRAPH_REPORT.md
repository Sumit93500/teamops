# Graph Report - officeos  (2026-11-29)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 4785 nodes · 22753 edges · 108 communities (104 shown, 4 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 372 edges (avg confidence: 0.85)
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
1. `getUser()` - 337 edges
2. `el()` - 258 edges
3. `useSession()` - 241 edges
4. `formatDay()` - 237 edges
5. `useData()` - 193 edges
6. `pageUrl()` - 186 edges
7. `nameOf()` - 170 edges
8. `getAllUsers()` - 148 edges
9. `useToast()` - 143 edges
10. `todayIso()` - 140 edges

## Surprising Connections (you probably didn't know these)
- `contextFor()` --indirect_call--> `can()`  [INFERRED]
  app/src/nova/Nova.jsx → assets/js/core/rbac.js
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/Expenses.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (108 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (166): chainEvents(), activityNodes(), CardTitle(), emptyRow(), flaggedSince(), HrDashboard(), ICONS, leaveRow() (+158 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (126): Badge(), EmptyState(), NO_DATA, Tabs(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch() (+118 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (127): StatCard(), StatStrip(), Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses() (+119 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (122): ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, ASSET_TYPES, CATEGORY_KEYS, changeFor(), CONDITIONS, LOCATIONS (+114 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (119): activityItems(), claimItems(), claimText(), EVENT, FinanceDashboard(), ICONS, people(), ROW_STATUS (+111 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (114): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+106 more)

### Community 6 - "Community 6"
Cohesion: 0.06
Nodes (114): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+106 more)

### Community 7 - "Community 7"
Cohesion: 0.04
Nodes (108): flaggedCell(), row(), recentRow(), buildRow(), logRow(), ASIDE, byId(), decidedAt() (+100 more)

### Community 8 - "Community 8"
Cohesion: 0.05
Nodes (78): useCan(), NotPorted(), CompleteDetails(), ABOUT, Content(), ExportData(), firstOfMonth(), MAX (+70 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (87): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+79 more)

### Community 10 - "Community 10"
Cohesion: 0.06
Nodes (77): COMPANY, companyInitial(), PRODUCT, tabTitle(), signInAs(), signOutNow(), useSession(), refreshPrefs() (+69 more)

### Community 11 - "Community 11"
Cohesion: 0.09
Nodes (79): described(), Field(), Input(), Person(), Select(), Switch(), TextArea(), Modal() (+71 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (79): balanceRows(), skippedEntry(), seedDays(), addHoliday(), byDate(), dayLabel(), dayNumber(), dayOffChecker() (+71 more)

### Community 13 - "Community 13"
Cohesion: 0.07
Nodes (76): MODES, recordsStart(), storedRecord(), applyRow(), shiftDayOf(), example(), correctionContext(), NIGHT_WINDOW_DEFAULT (+68 more)

### Community 14 - "Community 14"
Cohesion: 0.07
Nodes (75): accountOf(), b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure() (+67 more)

### Community 15 - "Community 15"
Cohesion: 0.07
Nodes (75): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+67 more)

### Community 16 - "Community 16"
Cohesion: 0.07
Nodes (51): Icon(), NotBuilt(), Stepper(), getVersion(), listeners, subscribe(), useVersion(), clearNovaChat() (+43 more)

### Community 17 - "Community 17"
Cohesion: 0.06
Nodes (66): allAssetRequests(), CONDITION_KEYS, LOCATION_KEYS, assetsWithOpenReports(), assetTotals(), earliestHandOver(), ACTIONS, actionsCell() (+58 more)

### Community 18 - "Community 18"
Cohesion: 0.08
Nodes (62): BADGE_TEXT, correctionTitle(), expenseTitle(), FromNode(), IT_TAB, MyRequests(), names(), stepsOf() (+54 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (62): balanceNodes(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), headcountChart(), HOURS_DATA, hoursChart() (+54 more)

### Community 20 - "Community 20"
Cohesion: 0.09
Nodes (59): parts(), runRows(), withNewEngine(), monthlyRuns(), alertText(), approverNames(), B(), checks() (+51 more)

### Community 21 - "Community 21"
Cohesion: 0.08
Nodes (60): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+52 more)

### Community 22 - "Community 22"
Cohesion: 0.08
Nodes (54): Reason(), slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label() (+46 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (43): MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), ASSETS_FORM, byName() (+35 more)

### Community 24 - "Community 24"
Cohesion: 0.11
Nodes (58): applyCorrection(), attendance, byName(), chain, checkAgainstRecord(), checkIn(), checkInPlan(), checkInWindow() (+50 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (57): allItems(), assetsFor(), openReportOf(), reportProblem(), clearError(), clearReportError(), FIELD, fillReplaces() (+49 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (53): byName(), salaryRows(), SALARY_COMPONENTS, actorWith(), checkSalary(), decideSalaryProposal(), decidesProposal(), figures() (+45 more)

### Community 27 - "Community 27"
Cohesion: 0.16
Nodes (56): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, MODE_OPTIONS, optionsOf(), overrideField, PRIMARY (+48 more)

### Community 28 - "Community 28"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 29 - "Community 29"
Cohesion: 0.08
Nodes (52): FLAG_EXPORT, FLAG_LABEL, flagText(), iconOfPlace(), metres(), PLACE_ICON, PLACE_LABEL, placeLabel() (+44 more)

### Community 30 - "Community 30"
Cohesion: 0.09
Nodes (53): deviceLine(), checkInRefusal(), checkOutRefusal(), copy(), deviceLabel(), devicesFor(), deviceToken(), fail() (+45 more)

### Community 31 - "Community 31"
Cohesion: 0.09
Nodes (46): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+38 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (46): Content(), ItRequest(), NEXT, payloadRows(), Content(), MyItRequests(), NOTICE_TEXT, TABS (+38 more)

### Community 33 - "Community 33"
Cohesion: 0.10
Nodes (48): leaveWhat(), requestName(), activityText(), BalanceCard(), Balances(), BAR, HEADS, HistoryRow() (+40 more)

### Community 34 - "Community 34"
Cohesion: 0.06
Nodes (43): ANNOUNCEMENTS, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, ANNOUNCEMENTS_ITEM, APP_NAV (+35 more)

### Community 35 - "Community 35"
Cohesion: 0.09
Nodes (45): overridesOf(), permissionsOf(), text(), addRequest(), adminCount(), availableActions(), can(), createRequest() (+37 more)

### Community 36 - "Community 36"
Cohesion: 0.10
Nodes (43): showEmployerBox(), slipsFor(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence() (+35 more)

### Community 37 - "Community 37"
Cohesion: 0.12
Nodes (43): badgeOf(), Kv(), Card(), useData(), ACTION, askWhom(), ChangeForm(), Content() (+35 more)

### Community 38 - "Community 38"
Cohesion: 0.10
Nodes (38): Content(), itDeskNumbers(), latest(), percentOf(), RequestTable(), view(), IT_DASHBOARD, IT_LICENCES (+30 more)

### Community 39 - "Community 39"
Cohesion: 0.07
Nodes (30): CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), onDay(), orDash(), PLACEHOLDER (+22 more)

### Community 40 - "Community 40"
Cohesion: 0.15
Nodes (40): pct(), slabRows(), TaxExplain(), lossOfPayDaysIn(), compareRegimes(), ctcFor(), hraExemption(), money() (+32 more)

### Community 41 - "Community 41"
Cohesion: 0.09
Nodes (35): ASSET_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERTIME_FLOW, PROFILE_FLOW (+27 more)

### Community 42 - "Community 42"
Cohesion: 0.12
Nodes (36): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+28 more)

### Community 43 - "Community 43"
Cohesion: 0.15
Nodes (37): itItem(), waitingFor(), viewOf(), active(), allProfileChanges(), BANK_KEYS, bankTogether(), canReveal() (+29 more)

### Community 44 - "Community 44"
Cohesion: 0.09
Nodes (35): depthInPages(), resolvePageLink(), resolveRootLink(), rootPrefix(), STAGE_NAME, renderBadMonth(), GROUPS, moduleRow() (+27 more)

### Community 45 - "Community 45"
Cohesion: 0.09
Nodes (36): allCompOff(), compOffFor(), compOffShield(), copy(), store, isAppCreated(), openingAdjust(), account() (+28 more)

### Community 46 - "Community 46"
Cohesion: 0.17
Nodes (38): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+30 more)

### Community 47 - "Community 47"
Cohesion: 0.10
Nodes (36): ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, approvalItems(), emptyRow(), Icon(), ICONS (+28 more)

### Community 48 - "Community 48"
Cohesion: 0.12
Nodes (31): load(), save(), allEvents(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read() (+23 more)

### Community 49 - "Community 49"
Cohesion: 0.10
Nodes (30): BarRows(), ColumnChart(), NO_DATA, NoData(), assetWhat(), assetTitle(), asOld(), ASSET_VERB (+22 more)

### Community 50 - "Community 50"
Cohesion: 0.09
Nodes (35): DecisionButtons(), BELL_SELECTOR, bellListeners, BellPanel(), Card(), CardHost(), cardOpener(), cardState() (+27 more)

### Community 51 - "Community 51"
Cohesion: 0.11
Nodes (29): decider(), approve(), submit(), ActionsCell(), changesAtOnce(), editBlocked(), itLookup(), itRows() (+21 more)

### Community 52 - "Community 52"
Cohesion: 0.11
Nodes (33): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+25 more)

### Community 53 - "Community 53"
Cohesion: 0.15
Nodes (35): activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+27 more)

### Community 54 - "Community 54"
Cohesion: 0.11
Nodes (34): longDate(), getAllHolidays(), addBtn, calendarCard, clearError(), dayCell(), defaultMonth(), field() (+26 more)

### Community 55 - "Community 55"
Cohesion: 0.11
Nodes (33): actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog(), deleteBtn, departmentName(), emptyCard() (+25 more)

### Community 56 - "Community 56"
Cohesion: 0.09
Nodes (33): ATTENDANCE_RULES, clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs (+25 more)

### Community 57 - "Community 57"
Cohesion: 0.15
Nodes (32): qtyHundredths(), REASON_MAX, REASON_MIN, REVERSE_KIND, STOCK_KINDS, stockApplyRow(), stockContext(), active() (+24 more)

### Community 58 - "Community 58"
Cohesion: 0.10
Nodes (32): calendarCard, cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue(), form (+24 more)

### Community 59 - "Community 59"
Cohesion: 0.15
Nodes (29): Attachment(), DocFile(), getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile() (+21 more)

### Community 60 - "Community 60"
Cohesion: 0.11
Nodes (29): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+21 more)

### Community 61 - "Community 61"
Cohesion: 0.08
Nodes (30): openRequests(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceCard, barLook(), chart (+22 more)

### Community 62 - "Community 62"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 63 - "Community 63"
Cohesion: 0.14
Nodes (24): ALSO_FOR_MANAGERS, ROUTES, getCurrentUser(), getCurrentUserLabel(), getSession(), isSignedIn(), signIn(), signOut() (+16 more)

### Community 64 - "Community 64"
Cohesion: 0.15
Nodes (28): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), GENERAL_ID, hours() (+20 more)

### Community 65 - "Community 65"
Cohesion: 0.21
Nodes (27): active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor(), can(), copy(), day() (+19 more)

### Community 66 - "Community 66"
Cohesion: 0.11
Nodes (26): registerBox, sample(), SAMPLE_AT(), addDays(), at(), buildImport(), CONDITIONS, copy() (+18 more)

### Community 67 - "Community 67"
Cohesion: 0.15
Nodes (25): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive() (+17 more)

### Community 68 - "Community 68"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 69 - "Community 69"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 70 - "Community 70"
Cohesion: 0.20
Nodes (22): useConfirm(), useDecision(), Content(), MyVisits(), NONE, STATUS_OPTIONS, Content(), link() (+14 more)

### Community 71 - "Community 71"
Cohesion: 0.12
Nodes (22): EMPTY, Form(), permWords(), PERSONAL, TYPE_HELP, activePeople(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+14 more)

### Community 72 - "Community 72"
Cohesion: 0.15
Nodes (22): CHAIN_STAGES, createChain(), holds(), managerCanDecide(), refusal(), isActive(), EMPLOYMENT_SAMPLE, createdDay() (+14 more)

### Community 73 - "Community 73"
Cohesion: 0.13
Nodes (24): activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el(), ensureOption() (+16 more)

### Community 74 - "Community 74"
Cohesion: 0.18
Nodes (20): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), Avatar(), initialsOf() (+12 more)

### Community 75 - "Community 75"
Cohesion: 0.17
Nodes (21): CompanyMark(), initialsFrom(), inRail(), RAIL, useMedia(), cache, listeners, memory (+13 more)

### Community 76 - "Community 76"
Cohesion: 0.18
Nodes (24): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+16 more)

### Community 77 - "Community 77"
Cohesion: 0.09
Nodes (20): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP (+12 more)

### Community 78 - "Community 78"
Cohesion: 0.18
Nodes (22): PersonCell(), decidedAt(), LeaveApprovals(), stageBadge(), STATS, TABS, Calendar(), CAPPED (+14 more)

### Community 79 - "Community 79"
Cohesion: 0.14
Nodes (20): initialsOf(), Content(), Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf() (+12 more)

### Community 80 - "Community 80"
Cohesion: 0.14
Nodes (22): CAP(), DAY_STATUS, DURATION, iso(), monthsIn(), overlaps(), pad(), people() (+14 more)

### Community 81 - "Community 81"
Cohesion: 0.20
Nodes (21): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), getOffice(), headOffice(), manager() (+13 more)

### Community 82 - "Community 82"
Cohesion: 0.10
Nodes (17): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+9 more)

### Community 83 - "Community 83"
Cohesion: 0.15
Nodes (21): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+13 more)

### Community 84 - "Community 84"
Cohesion: 0.13
Nodes (21): actionsHead, arrowIcon(), byId(), decidedAt(), matches(), paginationEl, PILL_TAB, pills (+13 more)

### Community 85 - "Community 85"
Cohesion: 0.13
Nodes (21): balanceTable, calendarCard, CAPPED, dayCell(), inView(), isOff(), month, outCard (+13 more)

### Community 86 - "Community 86"
Cohesion: 0.19
Nodes (17): assignable(), LOOK, mayCompleteVisitDay(), OnSiteChip(), sentTo(), Svg(), VisitsNoCheckIn(), VisitsToday() (+9 more)

### Community 87 - "Community 87"
Cohesion: 0.17
Nodes (18): shiftLossOfPay(), annualTax(), computePay(), FILING_SAMPLE, lastDay(), leap(), lossOfPayAmount(), lossOfPayDays() (+10 more)

### Community 88 - "Community 88"
Cohesion: 0.18
Nodes (15): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), Content() (+7 more)

### Community 89 - "Community 89"
Cohesion: 0.22
Nodes (17): admin(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail(), lateHalfDays() (+9 more)

### Community 90 - "Community 90"
Cohesion: 0.22
Nodes (14): PhotoEditor(), blankRow(), EditForm(), empty(), Masked(), NUMERIC, PhotoValue(), Rows() (+6 more)

### Community 91 - "Community 91"
Cohesion: 0.28
Nodes (16): actorWith(), assetsHeldByInactive(), assignAsset(), closeReport(), isActive(), itemBySku(), listed(), moveAsset() (+8 more)

### Community 92 - "Community 92"
Cohesion: 0.16
Nodes (12): clearError(), form, showError(), clearError(), form, showError(), clearError(), form (+4 more)

### Community 93 - "Community 93"
Cohesion: 0.24
Nodes (12): NAV, OTHER_PAGES, canOpenPage(), buildOption(), closeIcon(), iconButton(), matchingPeople(), renderSearch() (+4 more)

### Community 94 - "Community 94"
Cohesion: 0.23
Nodes (13): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+5 more)

### Community 95 - "Community 95"
Cohesion: 0.25
Nodes (13): ROLE_COLOUR, setPref(), SearchBox(), SearchOpener(), SIGN_OUT_ICON, applyAccent(), applyTheme(), Bell() (+5 more)

### Community 97 - "Community 97"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 98 - "Community 98"
Cohesion: 0.44
Nodes (11): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+3 more)

### Community 99 - "Community 99"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 100 - "Community 100"
Cohesion: 0.39
Nodes (8): results(), has(), MAX_EACH, pageResults(), peopleResults(), requestResults(), searchResults(), STATUS

### Community 101 - "Community 101"
Cohesion: 0.46
Nodes (7): addOpening(), copy(), empty(), OPENING_TYPES, openingKeys(), openingsFor(), read()

### Community 102 - "Community 102"
Cohesion: 0.47
Nodes (4): DEMO, DEMO_IT_PERSON, demoItPerson(), ensureDemoItPerson()

### Community 103 - "Community 103"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 106 - "Community 106"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 982 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 72` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 29`, `Community 30`, `Community 32`, `Community 33`, `Community 35`, `Community 36`, `Community 37`, `Community 39`, `Community 41`, `Community 42`, `Community 43`, `Community 45`, `Community 46`, `Community 47`, `Community 49`, `Community 51`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 69`, `Community 70`, `Community 76`, `Community 78`, `Community 79`, `Community 81`, `Community 84`, `Community 85`, `Community 86`, `Community 89`, `Community 91`, `Community 94`, `Community 99`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.0312987012987013 - nodes in this community are weakly interconnected._
- **Why does `getAllUsers()` connect `Community 78` to `Community 0`, `Community 1`, `Community 2`, `Community 5`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 26`, `Community 27`, `Community 32`, `Community 35`, `Community 37`, `Community 38`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 53`, `Community 55`, `Community 62`, `Community 65`, `Community 67`, `Community 68`, `Community 71`, `Community 72`, `Community 73`, `Community 76`, `Community 77`, `Community 79`, `Community 80`, `Community 85`, `Community 86`, `Community 93`, `Community 100`, `Community 102`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.06269534840963413 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 33` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 7`, `Community 8`, `Community 10`, `Community 11`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 22`, `Community 25`, `Community 26`, `Community 29`, `Community 31`, `Community 32`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 44`, `Community 47`, `Community 49`, `Community 50`, `Community 54`, `Community 55`, `Community 58`, `Community 61`, `Community 70`, `Community 76`, `Community 78`, `Community 82`, `Community 84`, `Community 85`, `Community 86`, `Community 88`, `Community 100`, `Community 102`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.03668261562998405 - nodes in this community are weakly interconnected._