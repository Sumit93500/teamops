# Graph Report - officeos  (2026-12-09)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 5534 nodes · 26617 edges · 118 communities (115 shown, 3 thin omitted)
- Extraction: 98% EXTRACTED · 2% INFERRED · 0% AMBIGUOUS · INFERRED: 411 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `getUser()` - 399 edges
2. `useSession()` - 287 edges
3. `formatDay()` - 270 edges
4. `el()` - 258 edges
5. `useData()` - 218 edges
6. `pageUrl()` - 194 edges
7. `nameOf()` - 185 edges
8. `useToast()` - 176 edges
9. `bump()` - 170 edges
10. `getAllUsers()` - 163 edges

## Surprising Connections (you probably didn't know these)
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `read()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/audit-trail.js → app/src/shell/navFolds.js
- `read()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/created-on.js → app/src/shell/navFolds.js
- `recordCreated()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/created-on.js → app/src/shell/navFolds.js
- `DeptForm()` --indirect_call--> `addDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (118 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (129): buildRow(), shiftBadge(), visitBadge(), depthInPages(), resolveRootLink(), rootPrefix(), deletedName(), activity (+121 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (130): balanceRows(), Calendar(), CHAIN_STAGES, skippedEntry(), workingDaysAfter(), applyCorrection(), attendance, byName() (+122 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (121): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+113 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (119): Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS, lastAt() (+111 more)

### Community 4 - "Community 4"
Cohesion: 0.07
Nodes (121): itDeskNumbers(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf() (+113 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (108): PersonCell(), StatCard(), StatStrip(), DecisionButtons(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT (+100 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (97): ColumnChart(), NO_DATA, NoData(), FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace() (+89 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (97): useConfirm(), useDecision(), initialsOf(), Kv(), Card(), useData(), ACTION, Content() (+89 more)

### Community 8 - "Community 8"
Cohesion: 0.05
Nodes (101): ASIDE, byId(), decidedAt(), recordedTime(), Regularization(), tabRequests(), TABS, timesCell() (+93 more)

### Community 9 - "Community 9"
Cohesion: 0.08
Nodes (86): EmptyState(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS (+78 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (95): load(), save(), allEvents(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read() (+87 more)

### Community 11 - "Community 11"
Cohesion: 0.04
Nodes (86): contextFor(), Content(), FAQ, Help(), helpFor(), ANNOUNCEMENTS, APPEARANCE, ATT_REQUESTS (+78 more)

### Community 12 - "Community 12"
Cohesion: 0.05
Nodes (67): Icon(), NotBuilt(), Ring(), Stepper(), ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon() (+59 more)

### Community 13 - "Community 13"
Cohesion: 0.09
Nodes (85): described(), Field(), Input(), Person(), Select(), Switch(), TextArea(), Modal() (+77 more)

### Community 14 - "Community 14"
Cohesion: 0.07
Nodes (87): signInAs(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage() (+79 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (84): ASSET_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW (+76 more)

### Community 16 - "Community 16"
Cohesion: 0.06
Nodes (86): departmentName(), has(), MAX_EACH, pageResults(), peopleResults(), requestResults(), searchResults(), STATUS (+78 more)

### Community 17 - "Community 17"
Cohesion: 0.07
Nodes (82): approverWords(), described(), fieldError(), FIX_IDS, FIX_TONE, SC_IDS, SHIFT_TONE, ShiftChangeDialog() (+74 more)

### Community 18 - "Community 18"
Cohesion: 0.06
Nodes (73): decider(), approve(), submit(), ActionsCell(), changesAtOnce(), editBlocked(), mayOpenTeamVisits(), mayOpenTeamTasks() (+65 more)

### Community 19 - "Community 19"
Cohesion: 0.05
Nodes (81): Content(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS, UsersList() (+73 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (76): askWhom(), Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster() (+68 more)

### Community 21 - "Community 21"
Cohesion: 0.05
Nodes (74): assetWhat(), asOld(), ASSET_VERB, assetName(), assetOutcome(), barLook(), EmployeeDashboard(), emptyNote() (+66 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (75): assetApprovers(), requestItems(), requestName(), onDay(), row(), STAGE_NAME, waitingOn(), cancelLeave() (+67 more)

### Community 23 - "Community 23"
Cohesion: 0.08
Nodes (70): alertText(), approverNames(), checks(), dayOf(), DONE, monthLabel(), Months(), NoRun() (+62 more)

### Community 24 - "Community 24"
Cohesion: 0.07
Nodes (59): tabTitle(), signOutNow(), NotPorted(), About(), Content(), Details(), plural(), Appearance() (+51 more)

### Community 25 - "Community 25"
Cohesion: 0.09
Nodes (71): EndDialog(), active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetsNotReturned(), assignmentsOf() (+63 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (66): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+58 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (61): itItem(), shiftItem(), waitingFor(), personName(), sentTo(), copy(), deviceLabel(), devicesFor() (+53 more)

### Community 28 - "Community 28"
Cohesion: 0.09
Nodes (57): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+49 more)

### Community 29 - "Community 29"
Cohesion: 0.11
Nodes (58): flagSessions(), isHomeEligible(), mayManagePlaces(), placeSettings(), temporaryMaxDays(), coordsProblem(), isNum(), active() (+50 more)

### Community 30 - "Community 30"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 31 - "Community 31"
Cohesion: 0.06
Nodes (46): ISSUES, employmentState(), isEmployedOn(), applyRow(), checkRow(), COLUMNS, context(), FIELD_COLUMN (+38 more)

### Community 32 - "Community 32"
Cohesion: 0.08
Nodes (47): refreshPrefs(), waitingCount(), ABOUT, CompanyMark(), initialsFrom(), inRail(), RAIL, useMedia() (+39 more)

### Community 33 - "Community 33"
Cohesion: 0.06
Nodes (52): inventoryValueChart(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, ASSET_TYPES, CATEGORY_KEYS, CONDITION_KEYS, LOCATION_KEYS (+44 more)

### Community 34 - "Community 34"
Cohesion: 0.07
Nodes (54): allAssets(), assetsHeldByInactive(), assetsWithOpenReports(), assetTotals(), isActive(), openReportOf(), ACTIONS, actionSelect (+46 more)

### Community 35 - "Community 35"
Cohesion: 0.11
Nodes (49): AssetAssignment(), tagLink(), Inventory(), List(), PAGE, WARRANTY_OPTIONS, AssetDetail(), bookChart() (+41 more)

### Community 36 - "Community 36"
Cohesion: 0.10
Nodes (46): Content(), ItDashboard(), latest(), percentOf(), RequestTable(), view(), EMPTY, permWords() (+38 more)

### Community 37 - "Community 37"
Cohesion: 0.09
Nodes (46): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+38 more)

### Community 38 - "Community 38"
Cohesion: 0.15
Nodes (49): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+41 more)

### Community 39 - "Community 39"
Cohesion: 0.10
Nodes (39): Tabs(), getVersion(), listeners, subscribe(), acquireFileUrl(), guardViewer(), live, releaseFileUrl() (+31 more)

### Community 40 - "Community 40"
Cohesion: 0.10
Nodes (46): allAssetRequests(), getExpense(), renderPresent(), renderTotal(), setStat(), asRequest(), DECIDED, decisionDays() (+38 more)

### Community 41 - "Community 41"
Cohesion: 0.09
Nodes (44): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+36 more)

### Community 42 - "Community 42"
Cohesion: 0.13
Nodes (46): anotherSessionProblem(), asOpened(), checkIn(), checkInRefusal(), checkOut(), checkOutRefusal(), MODES, recordOf() (+38 more)

### Community 43 - "Community 43"
Cohesion: 0.10
Nodes (42): preview(), BAND_NAME, BandBadge(), bandChange(), days(), describePolicy(), Explain(), monthYear() (+34 more)

### Community 44 - "Community 44"
Cohesion: 0.09
Nodes (39): assetActions(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL (+31 more)

### Community 45 - "Community 45"
Cohesion: 0.11
Nodes (40): qtyHundredths(), REASON_MAX, REASON_MIN, REVERSE_KIND, STOCK_KINDS, stockApplyRow(), stockContext(), oldSource() (+32 more)

### Community 46 - "Community 46"
Cohesion: 0.09
Nodes (40): byDate(), dayLabel(), getAllHolidays(), HOLIDAY_KINDS, holidayManager(), holidays, isDayOff(), MONTH_NAMES (+32 more)

### Community 47 - "Community 47"
Cohesion: 0.10
Nodes (40): changeFor(), stockStatus(), stockValue(), actorWith(), allMovements(), ASSET_REFERENCE, assets, assignAsset() (+32 more)

### Community 48 - "Community 48"
Cohesion: 0.09
Nodes (35): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, ROLES (+27 more)

### Community 49 - "Community 49"
Cohesion: 0.07
Nodes (38): pendingRegularizations(), attentionCount, attentionList, attentionNote(), dateInput, deptBars, deptDate, deptSelect (+30 more)

### Community 50 - "Community 50"
Cohesion: 0.10
Nodes (37): checkInChoices(), checkInFrom(), checkOutNow(), choiceRefusal(), extraFor(), fail(), isHomeRef(), lastPunchMs() (+29 more)

### Community 51 - "Community 51"
Cohesion: 0.12
Nodes (36): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+28 more)

### Community 52 - "Community 52"
Cohesion: 0.17
Nodes (39): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+31 more)

### Community 53 - "Community 53"
Cohesion: 0.11
Nodes (34): BarRows(), DEDUCTIONS, ICONS, people(), returnToFile(), SLABS, TaxDeductions(), annualTax() (+26 more)

### Community 54 - "Community 54"
Cohesion: 0.10
Nodes (29): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+21 more)

### Community 55 - "Community 55"
Cohesion: 0.09
Nodes (34): attentionItems(), dashCounts(), dashPlan(), dashTiles(), LISTS, num(), plural(), TASK_ROWS (+26 more)

### Community 56 - "Community 56"
Cohesion: 0.09
Nodes (36): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+28 more)

### Community 57 - "Community 57"
Cohesion: 0.14
Nodes (34): advanceItem(), tripItem(), getAdvance(), decidesRoute(), noteEscalatedDecision(), active(), allTrips(), box() (+26 more)

### Community 58 - "Community 58"
Cohesion: 0.13
Nodes (30): useCan(), ABOUT, Content(), ExportData(), firstOfMonth(), MAX, Content(), ExportPay() (+22 more)

### Community 59 - "Community 59"
Cohesion: 0.08
Nodes (33): movementEvent(), movementEvent(), clearError(), deptField, deptSelect, EMPTY, FIELD, fillDepartments() (+25 more)

### Community 60 - "Community 60"
Cohesion: 0.11
Nodes (34): byName(), salaryRows(), newestFirst(), pendingSalaryProposal(), proposalDecidersFor(), salaryFor(), salaryHistory(), allRows (+26 more)

### Community 61 - "Community 61"
Cohesion: 0.10
Nodes (34): allItems(), assetsFor(), reportProblem(), chainText(), clearError(), clearReportError(), FIELD, fillReplaces() (+26 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (33): actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog(), deleteBtn, departmentName(), emptyCard() (+25 more)

### Community 63 - "Community 63"
Cohesion: 0.09
Nodes (33): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+25 more)

### Community 64 - "Community 64"
Cohesion: 0.16
Nodes (28): NO_DATA, Content(), MyVisits(), NONE, STATUS_OPTIONS, Content(), link(), NONE (+20 more)

### Community 65 - "Community 65"
Cohesion: 0.21
Nodes (30): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+22 more)

### Community 66 - "Community 66"
Cohesion: 0.12
Nodes (29): idNo(), netOfClaim(), box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor() (+21 more)

### Community 67 - "Community 67"
Cohesion: 0.13
Nodes (31): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+23 more)

### Community 68 - "Community 68"
Cohesion: 0.11
Nodes (29): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+21 more)

### Community 69 - "Community 69"
Cohesion: 0.13
Nodes (25): byDue(), Content(), dueWords(), MyTodo(), Row(), sectionOf(), SECTIONS, Sections() (+17 more)

### Community 70 - "Community 70"
Cohesion: 0.16
Nodes (29): StatusCell(), statusOf(), rupees(), ADV_TONE, advanceRows(), AdvancesTab(), CLAIM_KINDS, ClaimExtras() (+21 more)

### Community 71 - "Community 71"
Cohesion: 0.19
Nodes (30): active(), add(), addTripAdvance(), ADVANCE_MAX, ADVANCE_STATUS, advancesFor(), advancesWaitingFor(), advanceWords() (+22 more)

### Community 72 - "Community 72"
Cohesion: 0.17
Nodes (30): assetFields(), date(), money(), active(), addDaysIso(), addLicence(), assignSeat(), can() (+22 more)

### Community 73 - "Community 73"
Cohesion: 0.09
Nodes (21): isStockOnlyCategory(), MAX_QTY, anyDate(), ASSET_COLUMNS, ASSETS_FORM, byName(), categoryOf(), pastDate() (+13 more)

### Community 74 - "Community 74"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 75 - "Community 75"
Cohesion: 0.18
Nodes (28): corrRoute(), expRoute(), handedOnFor(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem(), sentDay() (+20 more)

### Community 76 - "Community 76"
Cohesion: 0.15
Nodes (28): people(), alertText(), approverNames(), askedMonth, attendanceCheck(), buildRow(), checkItem(), dayOf() (+20 more)

### Community 77 - "Community 77"
Cohesion: 0.20
Nodes (28): BellPanel(), active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor(), can(), copy() (+20 more)

### Community 78 - "Community 78"
Cohesion: 0.14
Nodes (22): ok, showSavedTheme(), themeRadios, closeAllDropdowns(), initDropdowns(), triggerOf(), initMenuToggle(), renderHeadcount() (+14 more)

### Community 79 - "Community 79"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 80 - "Community 80"
Cohesion: 0.15
Nodes (27): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+19 more)

### Community 81 - "Community 81"
Cohesion: 0.15
Nodes (24): parts(), runRows(), showEmployerBox(), slipsFor(), withNewEngine(), approved(), listed(), missingMonthText() (+16 more)

### Community 82 - "Community 82"
Cohesion: 0.16
Nodes (24): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive() (+16 more)

### Community 83 - "Community 83"
Cohesion: 0.19
Nodes (25): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+17 more)

### Community 84 - "Community 84"
Cohesion: 0.13
Nodes (25): activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el(), ensureOption() (+17 more)

### Community 85 - "Community 85"
Cohesion: 0.11
Nodes (26): activity, approvalsList, approvalsMeta, chart, leaveNote, leaveRange, leaveRows, leaveRowsMeta (+18 more)

### Community 86 - "Community 86"
Cohesion: 0.15
Nodes (22): activityItems(), claimText(), EVENT, FinanceDashboard(), ICONS, monthlyRuns(), people(), ROW_STATUS (+14 more)

### Community 87 - "Community 87"
Cohesion: 0.21
Nodes (23): approverFor(), active(), copy(), dayFixProblem(), dayFixRole(), dayProblem(), dayWords(), decideDayFix() (+15 more)

### Community 88 - "Community 88"
Cohesion: 0.18
Nodes (23): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+15 more)

### Community 89 - "Community 89"
Cohesion: 0.09
Nodes (18): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+10 more)

### Community 90 - "Community 90"
Cohesion: 0.12
Nodes (22): balanceTable, calendarCard, CAPPED, dayCell(), inView(), isOff(), month, outCard (+14 more)

### Community 91 - "Community 91"
Cohesion: 0.17
Nodes (21): Badge(), badgeOf(), StageBadge(), BADGE_TEXT, correctionTitle(), expenseTitle(), FromNode(), IT_TAB (+13 more)

### Community 92 - "Community 92"
Cohesion: 0.15
Nodes (21): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+13 more)

### Community 93 - "Community 93"
Cohesion: 0.20
Nodes (20): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), getOffice(), headOffice(), manager() (+12 more)

### Community 94 - "Community 94"
Cohesion: 0.22
Nodes (20): Reason(), slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label() (+12 more)

### Community 95 - "Community 95"
Cohesion: 0.12
Nodes (20): sample(), SAMPLE_AT(), ASSET_CATEGORIES, addDays(), at(), buildImport(), CONDITIONS, copy() (+12 more)

### Community 96 - "Community 96"
Cohesion: 0.17
Nodes (15): APP_ALSO, routeAccess(), ALL_PAGES, PUBLIC_PAGES, ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage() (+7 more)

### Community 97 - "Community 97"
Cohesion: 0.19
Nodes (15): COMPANY, companyInitial(), PRODUCT, clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+7 more)

### Community 98 - "Community 98"
Cohesion: 0.16
Nodes (15): departmentName(), initialsFrom(), Kv(), MyDevices(), orDash(), PLACEHOLDER, profileOf(), SAVED (+7 more)

### Community 99 - "Community 99"
Cohesion: 0.20
Nodes (18): admin(), compOffRule(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail() (+10 more)

### Community 100 - "Community 100"
Cohesion: 0.22
Nodes (17): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+9 more)

### Community 101 - "Community 101"
Cohesion: 0.35
Nodes (17): isUnverified(), ruleOn(), esiFor(), gratuityAccrualFor(), isIntern(), labourWelfareFor(), money(), monthOf() (+9 more)

### Community 102 - "Community 102"
Cohesion: 0.14
Nodes (17): active(), DEFAULT_SETTINGS, extraOfficesOf(), fail(), mayEditPlaceSettings(), MODE_LABEL, MODES_OF_PLACE, RADIUS_MAX (+9 more)

### Community 103 - "Community 103"
Cohesion: 0.24
Nodes (17): closeIcon(), createDecisionFlow(), approve(), buildModal(), clearError(), openReject(), showError(), submitReject() (+9 more)

### Community 104 - "Community 104"
Cohesion: 0.23
Nodes (16): closeOpen(), firstSessions(), openMore(), putVisitSession(), after(), blankSession(), closeSession(), daySummary() (+8 more)

### Community 105 - "Community 105"
Cohesion: 0.21
Nodes (15): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+7 more)

### Community 106 - "Community 106"
Cohesion: 0.20
Nodes (15): cityList(), cityTier(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS (+7 more)

### Community 107 - "Community 107"
Cohesion: 0.15
Nodes (9): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+1 more)

### Community 108 - "Community 108"
Cohesion: 0.24
Nodes (15): cellText(), COLUMNS, csvCell(), csvText(), downloadCsv(), exportStatsAsCsv(), exportTableAsCsv(), isDataColumn() (+7 more)

### Community 109 - "Community 109"
Cohesion: 0.20
Nodes (13): newest(), oldest(), read(), when(), lastNote(), shiftView(), waitingFor(), createChain() (+5 more)

### Community 110 - "Community 110"
Cohesion: 0.25
Nodes (12): allVendors(), VENDOR_STATUS_KEYS, byId(), contactLine(), matches(), renderTable(), row(), tbody (+4 more)

### Community 111 - "Community 111"
Cohesion: 0.26
Nodes (12): addProvisionalClient(), clean(), CLIENT_MAX, CLIENT_MIN, CLIENTS, clientsList(), clientsToReview(), confirmClient() (+4 more)

### Community 112 - "Community 112"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 113 - "Community 113"
Cohesion: 0.24
Nodes (8): clearError(), form, showError(), clearError(), form, showError(), ensureContainer(), initToasts()

### Community 114 - "Community 114"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1089 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 27` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 25`, `Community 26`, `Community 28`, `Community 29`, `Community 34`, `Community 36`, `Community 38`, `Community 39`, `Community 40`, `Community 42`, `Community 43`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 66`, `Community 67`, `Community 68`, `Community 70`, `Community 71`, `Community 72`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 80`, `Community 81`, `Community 82`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 90`, `Community 91`, `Community 93`, `Community 94`, `Community 98`, `Community 99`, `Community 102`, `Community 105`, `Community 106`, `Community 107`, `Community 109`, `Community 111`?**
  _High betweenness centrality (0.123) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.0313439244310863 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 22` to `Community 0`, `Community 2`, `Community 3`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 20`, `Community 21`, `Community 23`, `Community 24`, `Community 28`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 43`, `Community 46`, `Community 49`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 60`, `Community 61`, `Community 62`, `Community 64`, `Community 65`, `Community 69`, `Community 70`, `Community 76`, `Community 81`, `Community 85`, `Community 86`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 94`, `Community 98`, `Community 109`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.0434294691953765 - nodes in this community are weakly interconnected._
- **Why does `getAllUsers()` connect `Community 20` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 9`, `Community 10`, `Community 12`, `Community 13`, `Community 14`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 28`, `Community 31`, `Community 32`, `Community 34`, `Community 35`, `Community 36`, `Community 38`, `Community 40`, `Community 43`, `Community 48`, `Community 49`, `Community 52`, `Community 60`, `Community 62`, `Community 64`, `Community 67`, `Community 69`, `Community 74`, `Community 77`, `Community 79`, `Community 82`, `Community 84`, `Community 85`, `Community 90`, `Community 109`?**
  _High betweenness centrality (0.030) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.052743407074115733 - nodes in this community are weakly interconnected._