# Graph Report - officeos  (2026-12-11)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 5802 nodes · 27831 edges · 112 communities (109 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 427 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 427 edges
2. `useSession()` - 305 edges
3. `formatDay()` - 270 edges
4. `el()` - 261 edges
5. `useData()` - 233 edges
6. `pageUrl()` - 197 edges
7. `useToast()` - 192 edges
8. `nameOf()` - 190 edges
9. `bump()` - 186 edges
10. `logEvent()` - 170 edges

## Surprising Connections (you probably didn't know these)
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `novaVoiceEnabled()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/nova-settings.js → app/src/shell/navFolds.js
- `setNovaVoice()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/nova-settings.js → app/src/shell/navFolds.js
- `Run()` --indirect_call--> `approveRunWithSnapshot()`  [INFERRED]
  app/src/pages/PayrollRun.jsx → assets/js/data/pay-runs.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (112 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (252): assetWhat(), movementEvent(), applyPermissions(), allAssetRequests(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, ASSET_TYPES (+244 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (235): StatCard(), StatStrip(), ColumnChart(), NO_DATA, NoData(), CORRECTION_FLOW, FLAG_EXPORT, FLAG_LABEL (+227 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (167): monthSpan(), activityItems(), claimItems(), claimText(), EVENT, FinanceDashboard(), ICONS, people() (+159 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (136): AttendanceRequests(), Content(), BulkAttendance(), Content(), IDS, MARK_WORDS, OUTCOME, plural() (+128 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (130): Segmented(), COMPANY, companyInitial(), PRODUCT, tabTitle(), signOutNow(), useSession(), refreshPrefs() (+122 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (130): EmptyState(), useConfirm(), DateRange(), FilterBar(), FilterSearch(), FilterSelect(), PRESETS, rangeFor() (+122 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (144): leaveWhat(), requestName(), activityText(), HistoryRow(), cancelRequest(), BADGE_TEXT, correctionTitle(), expenseTitle() (+136 more)

### Community 7 - "Community 7"
Cohesion: 0.04
Nodes (126): shiftWords(), chainEvents(), ApprovalsInbox(), assetTitle(), correctionTitle(), decisionDate(), expenseTitle(), leaveTitle() (+118 more)

### Community 8 - "Community 8"
Cohesion: 0.05
Nodes (111): applyCorrection(), attendance, byName(), chain, checkAgainstRecord(), checkInPlan(), checkInWindow(), checkSessions() (+103 more)

### Community 9 - "Community 9"
Cohesion: 0.07
Nodes (105): described(), Field(), Input(), Select(), Switch(), TextArea(), CloseIcon(), Modal() (+97 more)

### Community 10 - "Community 10"
Cohesion: 0.10
Nodes (92): itDeskNumbers(), dashCounts(), spec(), overridesOf(), permissionsOf(), active(), addComment(), addRequest() (+84 more)

### Community 11 - "Community 11"
Cohesion: 0.05
Nodes (86): Badge(), badgeOf(), Icon(), NO_DATA, NotBuilt(), Reason(), Ring(), showEmployerBox() (+78 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (87): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+79 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (87): itRows(), getCurrentUserId(), calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS (+79 more)

### Community 14 - "Community 14"
Cohesion: 0.05
Nodes (87): BarRows(), DecisionButtons(), EXPENSE_FLOW, Actions(), BADGE, claimsText(), EMPTY, entryOf() (+79 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (78): initialsOf(), Kv(), CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), MyProfile() (+70 more)

### Community 16 - "Community 16"
Cohesion: 0.07
Nodes (85): signInAs(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage() (+77 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (81): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+73 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (85): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+77 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (81): newest(), oldest(), read(), when(), approverWords(), DayFixDialog(), described(), fieldError() (+73 more)

### Community 20 - "Community 20"
Cohesion: 0.07
Nodes (79): load(), save(), createdOnOf(), officeDayOf(), read(), recordCreated(), actorWith(), addDepartment() (+71 more)

### Community 21 - "Community 21"
Cohesion: 0.10
Nodes (79): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+71 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (70): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), initialsOf(), SelfAvatar() (+62 more)

### Community 23 - "Community 23"
Cohesion: 0.05
Nodes (70): EMPTY, Form(), permWords(), PERSONAL, TYPE_HELP, Content(), ItRequest(), NEXT (+62 more)

### Community 24 - "Community 24"
Cohesion: 0.07
Nodes (55): Tabs(), ExportPay(), ImportEmployees(), SPEC, Content(), ItDashboard(), latest(), percentOf() (+47 more)

### Community 25 - "Community 25"
Cohesion: 0.09
Nodes (64): DayPill(), assignable(), LOOK, mayCompleteVisitDay(), OnSiteChip(), sentTo(), Svg(), visitTitle() (+56 more)

### Community 26 - "Community 26"
Cohesion: 0.06
Nodes (48): getVersion(), listeners, subscribe(), useVersion(), NotPorted(), clearNovaChat(), ChangePassword(), Password() (+40 more)

### Community 27 - "Community 27"
Cohesion: 0.05
Nodes (62): getCurrentRole(), canAll(), canAny(), currentDataScope(), getAssetRequest(), activity, ACTIVITY_SOURCES, activityMeta (+54 more)

### Community 28 - "Community 28"
Cohesion: 0.06
Nodes (60): PersonCell(), decider(), LEAVE_FLOW, useDecision(), approve(), submit(), decidedAt(), LeaveApprovals() (+52 more)

### Community 29 - "Community 29"
Cohesion: 0.08
Nodes (61): Content(), issuedOn(), Letters(), ReminderRulesCard(), COMPANY_LIMITS, companyName(), copy(), fail() (+53 more)

### Community 30 - "Community 30"
Cohesion: 0.07
Nodes (59): personName(), closeAssetRequest(), previewRoute(), submitAssetRequest(), copy(), deviceLabel(), devicesFor(), deviceToken() (+51 more)

### Community 31 - "Community 31"
Cohesion: 0.09
Nodes (59): monthlyRuns(), byName(), salaryRows(), absencesIn(), actorWith(), approveProblem(), approversFor(), approveRun() (+51 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (58): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+50 more)

### Community 33 - "Community 33"
Cohesion: 0.10
Nodes (58): managerOf(), activeUser(), allDepartmentDefaults(), assignMany(), assignmentsFor(), assignRow(), assignShift(), cancelAssignment() (+50 more)

### Community 34 - "Community 34"
Cohesion: 0.07
Nodes (57): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, qtyHundredths(), stockApplyRow(), stockContext(), addDays() (+49 more)

### Community 35 - "Community 35"
Cohesion: 0.15
Nodes (56): Content(), QuickAdd(), dueTasks(), WorkDetail(), active(), addWorkComment(), assignablePeople(), assigneeProblem() (+48 more)

### Community 36 - "Community 36"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 37 - "Community 37"
Cohesion: 0.11
Nodes (56): approverFor(), noteEscalatedDecision(), isHomeEligible(), mayManagePlaces(), placeSettings(), active(), allPlaceChanges(), ARM_DAYS (+48 more)

### Community 38 - "Community 38"
Cohesion: 0.06
Nodes (50): ASSET_FLOW, IT_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW, PROFILE_FLOW, SALARY_FLOW, SHIFT_FLOW (+42 more)

### Community 39 - "Community 39"
Cohesion: 0.10
Nodes (54): Icon(), ICONS, issuedOn(), JobHistoryCard(), LetterDialog(), LetterPaper(), MyLettersCard(), RecordChangeDialog() (+46 more)

### Community 40 - "Community 40"
Cohesion: 0.07
Nodes (51): summaryOfDays(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), expenseSpendChart(), headcountChart(), HOURS_DATA (+43 more)

### Community 41 - "Community 41"
Cohesion: 0.10
Nodes (49): ADV_TONE, ADVANCE_FLOW, advanceItem(), advanceRows(), CLAIM_KINDS, csv(), datesOf(), STATE_TONE (+41 more)

### Community 42 - "Community 42"
Cohesion: 0.14
Nodes (50): Content(), CountForm(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW (+42 more)

### Community 43 - "Community 43"
Cohesion: 0.09
Nodes (46): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+38 more)

### Community 44 - "Community 44"
Cohesion: 0.11
Nodes (45): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP (+37 more)

### Community 45 - "Community 45"
Cohesion: 0.08
Nodes (44): depthInPages(), resolvePageLink(), resolveRootLink(), rootPrefix(), LEAVE_TYPES, GROUPS, moduleRow(), renderDetails() (+36 more)

### Community 46 - "Community 46"
Cohesion: 0.13
Nodes (43): anotherSessionProblem(), asOpened(), checkIn(), checkOut(), checkOutPlan(), checkOutRefusal(), closeOpen(), firstSessions() (+35 more)

### Community 47 - "Community 47"
Cohesion: 0.08
Nodes (36): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+28 more)

### Community 48 - "Community 48"
Cohesion: 0.08
Nodes (41): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+33 more)

### Community 49 - "Community 49"
Cohesion: 0.12
Nodes (38): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+30 more)

### Community 50 - "Community 50"
Cohesion: 0.12
Nodes (39): asFields(), asForm(), dayList(), hrs(), MON_FIRST, packWords(), RATE_LABEL, allPacks() (+31 more)

### Community 51 - "Community 51"
Cohesion: 0.15
Nodes (40): POLICY_TYPES, active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+32 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (36): datesOf(), ExtraOffices(), LIVE, localDay(), PlaceChangePanel(), placeDetails(), placeRows(), PlaceSettingsCard() (+28 more)

### Community 53 - "Community 53"
Cohesion: 0.09
Nodes (35): EMPLOYMENT_TYPES, applyRow(), bad(), byName(), COLUMNS, EMPLOYEES_FORM, example(), iso() (+27 more)

### Community 54 - "Community 54"
Cohesion: 0.09
Nodes (37): addHoliday(), byDate(), dayLabel(), getAllHolidays(), HOLIDAY_KINDS, holidayManager(), holidays, holidaysIn() (+29 more)

### Community 55 - "Community 55"
Cohesion: 0.12
Nodes (35): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+27 more)

### Community 56 - "Community 56"
Cohesion: 0.12
Nodes (36): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+28 more)

### Community 57 - "Community 57"
Cohesion: 0.16
Nodes (35): Announcements(), audienceText(), Content(), dateOf(), nameOf(), Post(), AnnouncementsCard(), active() (+27 more)

### Community 58 - "Community 58"
Cohesion: 0.16
Nodes (35): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), EMPLOYMENT_SAMPLE (+27 more)

### Community 59 - "Community 59"
Cohesion: 0.11
Nodes (31): Stepper(), ABOUT, Content(), ExportData(), firstOfMonth(), MAX, Content(), Details() (+23 more)

### Community 60 - "Community 60"
Cohesion: 0.18
Nodes (34): AdvancesTab(), active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords() (+26 more)

### Community 61 - "Community 61"
Cohesion: 0.09
Nodes (34): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+26 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (31): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+23 more)

### Community 63 - "Community 63"
Cohesion: 0.12
Nodes (23): listAssets(), isStockOnlyCategory(), MAX_QTY, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), byName() (+15 more)

### Community 64 - "Community 64"
Cohesion: 0.16
Nodes (32): LicenceDialog(), SeatsDialog(), vendorsFor(), employmentState(), context(), active(), addDaysIso(), addLicence() (+24 more)

### Community 65 - "Community 65"
Cohesion: 0.11
Nodes (31): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+23 more)

### Community 66 - "Community 66"
Cohesion: 0.16
Nodes (29): parts(), runRows(), slipsFor(), withNewEngine(), copy(), createCollection(), add(), commit() (+21 more)

### Community 67 - "Community 67"
Cohesion: 0.12
Nodes (30): allEvents(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read(), active(), copy() (+22 more)

### Community 68 - "Community 68"
Cohesion: 0.13
Nodes (26): detachedRows(), Row(), tdClass(), text(), BalanceCard(), Balances(), BAR, HEADS (+18 more)

### Community 69 - "Community 69"
Cohesion: 0.14
Nodes (27): Budgets(), KIND, box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor() (+19 more)

### Community 70 - "Community 70"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 71 - "Community 71"
Cohesion: 0.11
Nodes (15): ConfirmContext, ConfirmDialog(), ConfirmProvider(), DISCARD, focusables(), useDialogFocus(), router, CountUp() (+7 more)

### Community 72 - "Community 72"
Cohesion: 0.15
Nodes (29): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), Calendar(), pad() (+21 more)

### Community 73 - "Community 73"
Cohesion: 0.12
Nodes (27): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+19 more)

### Community 74 - "Community 74"
Cohesion: 0.12
Nodes (27): getDepartment(), headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl (+19 more)

### Community 75 - "Community 75"
Cohesion: 0.16
Nodes (26): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+18 more)

### Community 76 - "Community 76"
Cohesion: 0.14
Nodes (24): skippedEntry(), applied(), applyLeave(), at(), byManager(), CAPPED_TYPES, chain, checkedInDays() (+16 more)

### Community 77 - "Community 77"
Cohesion: 0.13
Nodes (23): openingAdjust(), account(), admin(), BAND_LABEL, closeLeaveYear(), daysWorked(), EDITABLE, entry() (+15 more)

### Community 78 - "Community 78"
Cohesion: 0.13
Nodes (19): importCorrection(), ISSUES, applyRow(), ATTENDANCE_CORRECTIONS_FORM, checkRow(), COLUMNS, context(), FIELD_COLUMN (+11 more)

### Community 79 - "Community 79"
Cohesion: 0.12
Nodes (22): balanceList, chainList, clearError(), durationSelect, FIELD, form, fromInput, kvRow() (+14 more)

### Community 80 - "Community 80"
Cohesion: 0.20
Nodes (19): itItem(), shiftItem(), waitingFor(), allOvertimeDecisions(), copy(), decideOvertime(), decideOvertimeItem(), fail() (+11 more)

### Community 81 - "Community 81"
Cohesion: 0.14
Nodes (19): TEAM_ATTENDANCE, TONE_DOM, Attention(), clock12(), firstName(), greetingFor(), Hero(), Icon() (+11 more)

### Community 82 - "Community 82"
Cohesion: 0.19
Nodes (18): CHAIN, decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage(), isActive(), isHeldFor(), managerCanDecide() (+10 more)

### Community 83 - "Community 83"
Cohesion: 0.14
Nodes (20): actionsHead, arrowIcon(), byId(), decidedAt(), matches(), paginationEl, PILL_TAB, pills (+12 more)

### Community 84 - "Community 84"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 85 - "Community 85"
Cohesion: 0.17
Nodes (17): dayText(), readDays(), displayDate(), applyRow(), COLUMNS, context(), LEAVE_BALANCES_FORM, notes() (+9 more)

### Community 86 - "Community 86"
Cohesion: 0.22
Nodes (16): colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, Swatch(), AreaPlot(), axisNumber() (+8 more)

### Community 87 - "Community 87"
Cohesion: 0.22
Nodes (18): preview(), BAND_NAME, BandBadge(), bandChange(), days(), describePolicy(), Explain(), monthYear() (+10 more)

### Community 88 - "Community 88"
Cohesion: 0.22
Nodes (17): admin(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail(), lateHalfDays() (+9 more)

### Community 89 - "Community 89"
Cohesion: 0.22
Nodes (15): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+7 more)

### Community 90 - "Community 90"
Cohesion: 0.22
Nodes (14): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+6 more)

### Community 91 - "Community 91"
Cohesion: 0.23
Nodes (13): activeHeadcount(), ICONS, SECTION_ICONS, buildItem(), buildTrigger(), currentPagePath(), navItemHref(), renderHeadcount() (+5 more)

### Community 92 - "Community 92"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 93 - "Community 93"
Cohesion: 0.24
Nodes (12): NAV, OTHER_PAGES, buildOption(), closeIcon(), iconButton(), matchingPages(), renderSearch(), close() (+4 more)

### Community 94 - "Community 94"
Cohesion: 0.28
Nodes (13): fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem(), allUnlockRequests() (+5 more)

### Community 95 - "Community 95"
Cohesion: 0.47
Nodes (14): ruleOn(), esiFor(), gratuityAccrualFor(), isIntern(), labourWelfareFor(), money(), monthOf(), pfFor() (+6 more)

### Community 96 - "Community 96"
Cohesion: 0.23
Nodes (13): annualTax(), computePay(), FILING_SAMPLE, lastDay(), leap(), lossOfPayAmount(), lossOfPayDays(), monthlyTds() (+5 more)

### Community 97 - "Community 97"
Cohesion: 0.23
Nodes (12): ALSO_FOR_MANAGERS, ROUTES, getCurrentUser(), getCurrentUserLabel(), getSession(), isSignedIn(), signOut(), canOpenPage() (+4 more)

### Community 98 - "Community 98"
Cohesion: 0.27
Nodes (7): ok, closeAllDropdowns(), initDropdowns(), triggerOf(), initMenuToggle(), initTableFilters(), initTabs()

### Community 99 - "Community 99"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 100 - "Community 100"
Cohesion: 0.33
Nodes (11): initRail(), close(), fit(), open(), inRail(), renderFooter(), renderProfile(), renderSignOut() (+3 more)

### Community 101 - "Community 101"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 102 - "Community 102"
Cohesion: 0.24
Nodes (8): signIn(), redirectToLanding(), DEMO_USERS, loginForm, clearError(), form, inputs, showError()

### Community 103 - "Community 103"
Cohesion: 0.39
Nodes (7): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), store

### Community 104 - "Community 104"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 105 - "Community 105"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 106 - "Community 106"
Cohesion: 0.70
Nodes (4): fail(), mayChangeNovaSettings(), novaVoiceEnabled(), setNovaVoice()

### Community 109 - "Community 109"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 110 - "Community 110"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1130 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 30` to `Community 0`, `Community 1`, `Community 2`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 37`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 64`, `Community 65`, `Community 67`, `Community 69`, `Community 70`, `Community 72`, `Community 73`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 88`, `Community 90`, `Community 94`, `Community 97`, `Community 106`?**
  _High betweenness centrality (0.162) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.018896186196566425 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 6` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 7`, `Community 9`, `Community 11`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 19`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 32`, `Community 38`, `Community 40`, `Community 41`, `Community 42`, `Community 45`, `Community 47`, `Community 51`, `Community 52`, `Community 54`, `Community 56`, `Community 57`, `Community 58`, `Community 60`, `Community 64`, `Community 68`, `Community 69`, `Community 81`, `Community 83`, `Community 87`?**
  _High betweenness centrality (0.043) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.024383724383724385 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 21` to `Community 10`, `Community 12`, `Community 16`, `Community 18`, `Community 19`, `Community 20`, `Community 22`, `Community 25`, `Community 29`, `Community 30`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 37`, `Community 39`, `Community 41`, `Community 42`, `Community 44`, `Community 50`, `Community 52`, `Community 57`, `Community 60`, `Community 64`, `Community 65`, `Community 67`, `Community 69`, `Community 106`?**
  _High betweenness centrality (0.033) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.03212086586681902 - nodes in this community are weakly interconnected._