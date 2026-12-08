# Graph Report - officeos  (2026-12-08)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 5287 nodes · 25274 edges · 127 communities (123 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 379 edges (avg confidence: 0.85)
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
1. `getUser()` - 384 edges
2. `useSession()` - 270 edges
3. `el()` - 258 edges
4. `formatDay()` - 258 edges
5. `useData()` - 209 edges
6. `pageUrl()` - 194 edges
7. `nameOf()` - 178 edges
8. `getAllUsers()` - 161 edges
9. `useToast()` - 160 edges
10. `bump()` - 155 edges

## Surprising Connections (you probably didn't know these)
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `loadBox()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/company-store.js → app/src/shell/navFolds.js
- `CompanyProfile()` --indirect_call--> `updateCompanyProfile()`  [INFERRED]
  app/src/pages/CompanyProfile.jsx → assets/js/data/company-store.js
- `updateCompanyProfile()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/company-store.js → app/src/shell/navFolds.js
- `addHistory()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/import-history.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (127 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (119): NotPorted(), ABOUT, ExportData(), firstOfMonth(), MAX, Content(), FAQ, Help() (+111 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (132): PersonCell(), ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), decidedAt() (+124 more)

### Community 2 - "Community 2"
Cohesion: 0.07
Nodes (124): useConfirm(), described(), Field(), initialsOf(), Input(), Person(), Select(), Switch() (+116 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (128): applyPermissions(), previewRoute(), allAssets(), allItems(), assetsFor(), assetsWithOpenReports(), assetTotals(), assetTypeOf() (+120 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (112): movementEvent(), ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, CATEGORIES, changeFor(), CONDITION_KEYS, CONDITIONS (+104 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (103): ASSET_FLOW, CORRECTION_FLOW, DecisionButtons(), IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW (+95 more)

### Community 6 - "Community 6"
Cohesion: 0.05
Nodes (104): CheckInPanel(), ShiftCard(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords(), PLACE_TYPES (+96 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (75): Badge(), badgeOf(), Icon(), NotBuilt(), Reason(), Ring(), COMPANY, PRODUCT (+67 more)

### Community 8 - "Community 8"
Cohesion: 0.06
Nodes (99): leaveWhat(), assetApprovers(), assetName(), emptyNote(), isAsset(), requestItems(), requestName(), updateNodes() (+91 more)

### Community 9 - "Community 9"
Cohesion: 0.07
Nodes (95): STATE_OPTIONS, stateOf(), Vendors(), active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS (+87 more)

### Community 10 - "Community 10"
Cohesion: 0.07
Nodes (86): TEMP_WORDS, lookOf(), datesOf(), ExtraOffices(), extraOfficesStart(), MyPlacesCard(), placeDetails(), placeRows() (+78 more)

### Community 11 - "Community 11"
Cohesion: 0.06
Nodes (82): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+74 more)

### Community 12 - "Community 12"
Cohesion: 0.06
Nodes (69): decider(), approve(), submit(), cardState(), waitingList(), waitingNow(), ok, NAV (+61 more)

### Community 13 - "Community 13"
Cohesion: 0.07
Nodes (80): monthlyRuns(), alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel() (+72 more)

### Community 14 - "Community 14"
Cohesion: 0.09
Nodes (69): ICON, ARROW, PageHeader(), useCan(), CompleteDetails(), Content(), LABEL, Content() (+61 more)

### Community 15 - "Community 15"
Cohesion: 0.08
Nodes (76): TeamAttendance(), skippedEntry(), applyCorrection(), applyDayFix(), attendance, byName(), chain, checkAgainstRecord() (+68 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (75): registerBox, sample(), SAMPLE_AT(), qtyHundredths(), REASON_MAX, REASON_MIN, REVERSE_KIND, STOCK_KINDS (+67 more)

### Community 17 - "Community 17"
Cohesion: 0.06
Nodes (71): buildRow(), claimText(), renderWhoApproves(), actionsCell(), categoryCell(), claimsText(), decidableIds(), EMPTY (+63 more)

### Community 18 - "Community 18"
Cohesion: 0.06
Nodes (63): BarRows(), ColumnChart(), NO_DATA, NoData(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT (+55 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (65): personName(), AUDIT_KINDS, AUDIT_LABEL, empty(), eventsFor(), read(), addProvisionalClient(), clean() (+57 more)

### Community 20 - "Community 20"
Cohesion: 0.05
Nodes (67): allAssetRequests(), allRegularizations(), pendingRegularizations(), allExpenses(), allRequests(), salaryProposals(), asRequest(), DECIDED (+59 more)

### Community 21 - "Community 21"
Cohesion: 0.08
Nodes (62): chainEvents(), decisionDate(), activityItems(), chainEvents(), allCorrections, allLeave, asDecidedBy(), assetRow() (+54 more)

### Community 22 - "Community 22"
Cohesion: 0.07
Nodes (60): approvalItems(), claimItems(), leaveRow(), attentionItems(), cardLink(), STAGE_NAME, allVendors(), VENDOR_STATUS_KEYS (+52 more)

### Community 23 - "Community 23"
Cohesion: 0.08
Nodes (62): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvesRun(), byNonAdmin(), carriesAdmin() (+54 more)

### Community 24 - "Community 24"
Cohesion: 0.14
Nodes (59): Content(), MyTodo(), QuickAdd(), SECTIONS, STATUS_WORD, dueTasks(), AssignDialog(), WorkDetail() (+51 more)

### Community 25 - "Community 25"
Cohesion: 0.06
Nodes (58): approvalItem(), actionsHead, decidedAt(), matches(), outCard, overlapAlert, paginationEl, PILL_TAB (+50 more)

### Community 26 - "Community 26"
Cohesion: 0.10
Nodes (54): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), EMPLOYMENT_SAMPLE (+46 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (43): MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), ASSETS_FORM, byName(), categoryOf() (+35 more)

### Community 28 - "Community 28"
Cohesion: 0.08
Nodes (55): minutesSince(), correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightFixHours(), nightFixWindow(), setNightFixHours(), setNightFixWindow() (+47 more)

### Community 29 - "Community 29"
Cohesion: 0.10
Nodes (58): AccountGate(), b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure() (+50 more)

### Community 30 - "Community 30"
Cohesion: 0.07
Nodes (55): overridesOf(), permissionsOf(), isStockOnlyCategory(), text(), createAccountForRequest(), resetForRequest(), unlockForRequest(), adminCount() (+47 more)

### Community 31 - "Community 31"
Cohesion: 0.17
Nodes (58): itDeskNumbers(), dashCounts(), spec(), logEvent(), active(), addComment(), addRequest(), approveRequest() (+50 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (51): StatCard(), StatStrip(), monthSpan(), EVENT, FinanceDashboard(), ICONS, people(), ROW_STATUS (+43 more)

### Community 33 - "Community 33"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 34 - "Community 34"
Cohesion: 0.12
Nodes (50): Pill(), AssetAssignment(), ITEMS, tagLink(), WARRANTY_DAYS, Inventory(), List(), PAGE (+42 more)

### Community 35 - "Community 35"
Cohesion: 0.08
Nodes (52): balanceNodes(), summaryOfDays(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), expenseSpendChart(), headcountChart() (+44 more)

### Community 36 - "Community 36"
Cohesion: 0.07
Nodes (51): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+43 more)

### Community 37 - "Community 37"
Cohesion: 0.09
Nodes (52): Content(), departmentName(), plural(), RESET_CONFIRM, roleLabel(), STATUS, statusLabel(), TABS (+44 more)

### Community 38 - "Community 38"
Cohesion: 0.09
Nodes (47): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+39 more)

### Community 39 - "Community 39"
Cohesion: 0.11
Nodes (43): EmptyState(), NO_DATA, useDecision(), VISIT_FLOW, VISIT_LOCATION_FLOW, countText(), nounOf(), Content() (+35 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (45): preview(), BAND_NAME, BandBadge(), bandChange(), days(), describePolicy(), Explain(), monthYear() (+37 more)

### Community 41 - "Community 41"
Cohesion: 0.09
Nodes (45): Kv(), tabTitle(), ACTION, askWhom(), ChangeForm(), Content(), day(), HomeCard() (+37 more)

### Community 42 - "Community 42"
Cohesion: 0.11
Nodes (43): dayWords(), MOON, shiftBadge(), ShiftLine(), SUN, visitBadge(), WEEKDAY, activeUser() (+35 more)

### Community 43 - "Community 43"
Cohesion: 0.10
Nodes (43): FIELD_ID, CATEGORIES, CATEGORY_KEYS, chainFor(), EXPENSE_POLICY, firstStage(), needsReceipt(), nextStage() (+35 more)

### Community 44 - "Community 44"
Cohesion: 0.08
Nodes (40): FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace(), metres(), PLACE_ICON, PLACE_LABEL (+32 more)

### Community 45 - "Community 45"
Cohesion: 0.07
Nodes (39): asOld(), ASSET_VERB, assetOutcome(), barLook(), EmployeeDashboard(), ICONS, isOff(), recentRows() (+31 more)

### Community 46 - "Community 46"
Cohesion: 0.10
Nodes (35): Stepper(), ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus() (+27 more)

### Community 47 - "Community 47"
Cohesion: 0.15
Nodes (40): viewOf(), hasPermission(), active(), allProfileChanges(), BANK_KEYS, bankTogether(), canReveal(), canSee() (+32 more)

### Community 48 - "Community 48"
Cohesion: 0.12
Nodes (39): parseCsv(), tooMany(), active(), allKeys(), applyChecked(), applyImport(), can(), checkImport() (+31 more)

### Community 49 - "Community 49"
Cohesion: 0.15
Nodes (39): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+31 more)

### Community 50 - "Community 50"
Cohesion: 0.17
Nodes (39): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+31 more)

### Community 51 - "Community 51"
Cohesion: 0.13
Nodes (37): itItem(), shiftItem(), waitingCount(), waitingFor(), newest(), oldest(), read(), when() (+29 more)

### Community 52 - "Community 52"
Cohesion: 0.11
Nodes (34): Tabs(), getVersion(), listeners, subscribe(), useVersion(), AttendanceRequests(), Content(), CorrectDialog() (+26 more)

### Community 53 - "Community 53"
Cohesion: 0.12
Nodes (35): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+27 more)

### Community 54 - "Community 54"
Cohesion: 0.17
Nodes (34): Announcements(), audienceText(), Content(), dateOf(), nameOf(), Post(), active(), allAnnouncements() (+26 more)

### Community 55 - "Community 55"
Cohesion: 0.09
Nodes (36): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+28 more)

### Community 56 - "Community 56"
Cohesion: 0.10
Nodes (31): ANNOUNCEMENTS, attentionItems(), dashPlan(), dashTiles(), LISTS, num(), plural(), TASK_ROWS (+23 more)

### Community 57 - "Community 57"
Cohesion: 0.10
Nodes (30): LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf(), RULES, sectionIndex(), todayIso() (+22 more)

### Community 58 - "Community 58"
Cohesion: 0.12
Nodes (30): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+22 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (33): ATTENDANCE_RULES, clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs (+25 more)

### Community 60 - "Community 60"
Cohesion: 0.07
Nodes (33): reorderAlerts(), activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, assetWhat(), chart (+25 more)

### Community 61 - "Community 61"
Cohesion: 0.13
Nodes (26): initialsFrom(), inRail(), RAIL, useMedia(), cache, listeners, memory, read() (+18 more)

### Community 62 - "Community 62"
Cohesion: 0.14
Nodes (31): active(), BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock(), copy() (+23 more)

### Community 63 - "Community 63"
Cohesion: 0.12
Nodes (26): approvalChainFor(), buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 64 - "Community 64"
Cohesion: 0.11
Nodes (29): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+21 more)

### Community 65 - "Community 65"
Cohesion: 0.08
Nodes (30): attentionCount, attentionList, attentionNote(), dateInput, deptBars, deptDate, deptSelect, emptyRow() (+22 more)

### Community 66 - "Community 66"
Cohesion: 0.12
Nodes (29): actions, cardTitled(), daysAway(), deleteBtn, departmentName(), emptyCard(), formatAccount(), initialsFrom() (+21 more)

### Community 67 - "Community 67"
Cohesion: 0.22
Nodes (28): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), policyLossOfPay(), policyLossOfPayFrom(), taxOn() (+20 more)

### Community 68 - "Community 68"
Cohesion: 0.15
Nodes (25): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+17 more)

### Community 69 - "Community 69"
Cohesion: 0.13
Nodes (26): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+18 more)

### Community 70 - "Community 70"
Cohesion: 0.09
Nodes (23): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP (+15 more)

### Community 71 - "Community 71"
Cohesion: 0.12
Nodes (24): allEvents(), createdDay(), employmentPeriod(), employmentState(), isEmployedOn(), joinsOn(), SEEDED, approvedMonthCovering() (+16 more)

### Community 72 - "Community 72"
Cohesion: 0.16
Nodes (25): getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy(), fail() (+17 more)

### Community 73 - "Community 73"
Cohesion: 0.12
Nodes (27): resetInventoryData(), avatarClass(), buildRow(), departmentName(), departmentSelect, deptParam, el(), emptyRow() (+19 more)

### Community 74 - "Community 74"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 75 - "Community 75"
Cohesion: 0.15
Nodes (27): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+19 more)

### Community 76 - "Community 76"
Cohesion: 0.16
Nodes (22): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), initialsOf(), SelfAvatar() (+14 more)

### Community 77 - "Community 77"
Cohesion: 0.13
Nodes (22): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+14 more)

### Community 78 - "Community 78"
Cohesion: 0.15
Nodes (24): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive() (+16 more)

### Community 79 - "Community 79"
Cohesion: 0.13
Nodes (25): CSV_LIMITS, decodeText(), RFC-4180, protectCell(), quote(), toCsv(), utf8(), active() (+17 more)

### Community 80 - "Community 80"
Cohesion: 0.13
Nodes (26): addBtn, calendarCard, clearError(), dayCell(), defaultMonth(), field(), FIELDS, fillYears() (+18 more)

### Community 81 - "Community 81"
Cohesion: 0.15
Nodes (26): alertText(), approverNames(), askedMonth, attendanceCheck(), buildRow(), checkItem(), dayOf(), monthLabel() (+18 more)

### Community 82 - "Community 82"
Cohesion: 0.19
Nodes (26): amount(), approved(), buildRow(), field(), financialYear(), joinedNote(), label(), messageRow() (+18 more)

### Community 83 - "Community 83"
Cohesion: 0.20
Nodes (25): active(), cancelDayFix(), clockWords(), copy(), DAY_FIX_KINDS, dayFixesVisibleTo(), dayFixProblem(), dayFixRole() (+17 more)

### Community 84 - "Community 84"
Cohesion: 0.13
Nodes (24): activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el(), ensureOption() (+16 more)

### Community 85 - "Community 85"
Cohesion: 0.14
Nodes (24): approverFor(), awayCheck(), cannotDecide(), covers(), delegateChoices(), DELEGATION_DAYS_DEFAULT, ESCALATION_FROM, flagBox() (+16 more)

### Community 86 - "Community 86"
Cohesion: 0.23
Nodes (20): parts(), runRows(), slipsFor(), withNewEngine(), approveRunWithSnapshot(), approveSnapshotProblem(), fail(), key() (+12 more)

### Community 87 - "Community 87"
Cohesion: 0.15
Nodes (21): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+13 more)

### Community 88 - "Community 88"
Cohesion: 0.25
Nodes (20): corrRoute(), expRoute(), handedOnFor(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem(), sentDay() (+12 more)

### Community 89 - "Community 89"
Cohesion: 0.22
Nodes (20): slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote(), label(), MessageRow() (+12 more)

### Community 90 - "Community 90"
Cohesion: 0.18
Nodes (19): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), store, copy() (+11 more)

### Community 91 - "Community 91"
Cohesion: 0.14
Nodes (19): amountInput, categorySelect, chainList, clearError(), currentAmount(), dateInput, FIELD, form (+11 more)

### Community 92 - "Community 92"
Cohesion: 0.20
Nodes (18): admin(), compOffRule(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail() (+10 more)

### Community 93 - "Community 93"
Cohesion: 0.21
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 94 - "Community 94"
Cohesion: 0.23
Nodes (15): colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, AreaPlot(), axisNumber(), BarPlot() (+7 more)

### Community 95 - "Community 95"
Cohesion: 0.25
Nodes (16): load(), loadDeletedNames(), showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme() (+8 more)

### Community 96 - "Community 96"
Cohesion: 0.25
Nodes (16): save(), copy(), createCollection(), add(), commit(), get(), getAll(), loadBox() (+8 more)

### Community 97 - "Community 97"
Cohesion: 0.24
Nodes (15): setPref(), usePrefs(), results(), SEARCH_ICON, SearchBox(), SearchOpener(), SIGN_OUT_ICON, applyAccent() (+7 more)

### Community 98 - "Community 98"
Cohesion: 0.15
Nodes (14): BulkAttendance(), IDS, MARK_WORDS, OUTCOME, plural(), RANK, ATT_REQUESTS, BULK_ATTENDANCE (+6 more)

### Community 99 - "Community 99"
Cohesion: 0.22
Nodes (13): companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage(), RAW (+5 more)

### Community 100 - "Community 100"
Cohesion: 0.16
Nodes (15): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+7 more)

### Community 101 - "Community 101"
Cohesion: 0.27
Nodes (14): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+6 more)

### Community 102 - "Community 102"
Cohesion: 0.15
Nodes (9): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+1 more)

### Community 103 - "Community 103"
Cohesion: 0.24
Nodes (15): cellText(), COLUMNS, csvCell(), csvText(), downloadCsv(), exportStatsAsCsv(), exportTableAsCsv(), isDataColumn() (+7 more)

### Community 104 - "Community 104"
Cohesion: 0.23
Nodes (13): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+5 more)

### Community 105 - "Community 105"
Cohesion: 0.24
Nodes (13): CAP(), DAY_STATUS, DURATION, iso(), monthsIn(), overlaps(), pad(), people() (+5 more)

### Community 106 - "Community 106"
Cohesion: 0.17
Nodes (12): EXPENSE_FLOW, BADGE, claimsText(), EMPTY, entryOf(), ICONS, lastAt(), Muted() (+4 more)

### Community 107 - "Community 107"
Cohesion: 0.17
Nodes (10): dayText(), DueChip(), people(), PRIORITY_LABEL, PRIORITY_LOOK, PRIORITY_OPTIONS, STATUS, STATUS_OPTIONS (+2 more)

### Community 109 - "Community 109"
Cohesion: 0.27
Nodes (11): subscribePrefs(), apply(), listeners, NAV_KEY, read(), setWide(), storedChoice(), subscribe() (+3 more)

### Community 110 - "Community 110"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 111 - "Community 111"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 112 - "Community 112"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 113 - "Community 113"
Cohesion: 0.38
Nodes (8): CHAIN_STAGES, createChain(), holds(), managerCanDecide(), refusal(), isActive(), decidesRoute(), routeWords()

### Community 114 - "Community 114"
Cohesion: 0.40
Nodes (9): initRail(), close(), fit(), open(), inRail(), renderFooter(), renderProfile(), renderSignOut() (+1 more)

### Community 115 - "Community 115"
Cohesion: 0.33
Nodes (9): closeCards(), BellPanel(), CardHost(), closeApprovalCard(), closeBellPanel(), connected(), currentBell(), setBellOpen() (+1 more)

### Community 116 - "Community 116"
Cohesion: 0.46
Nodes (7): has(), MAX_EACH, pageResults(), peopleResults(), requestResults(), searchResults(), STATUS

### Community 117 - "Community 117"
Cohesion: 0.50
Nodes (7): addHistory(), copy(), empty(), ERRORS_KEPT, historyFor(), importedWithToken(), read()

### Community 118 - "Community 118"
Cohesion: 0.46
Nodes (7): addOpening(), copy(), empty(), OPENING_TYPES, openingKeys(), openingsFor(), read()

### Community 119 - "Community 119"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 120 - "Community 120"
Cohesion: 0.73
Nodes (5): CountUp(), motionMs(), motionOn(), partway(), useExit()

### Community 121 - "Community 121"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 122 - "Community 122"
Cohesion: 0.40
Nodes (5): byDue(), dueWords(), Row(), sectionOf(), Sections()

### Community 125 - "Community 125"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1057 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 19` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 35`, `Community 36`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 59`, `Community 60`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 68`, `Community 71`, `Community 72`, `Community 74`, `Community 75`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 85`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 100`, `Community 101`, `Community 102`, `Community 104`, `Community 106`, `Community 111`, `Community 113`, `Community 117`?**
  _High betweenness centrality (0.134) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.03344355219650449 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 8` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 10`, `Community 11`, `Community 13`, `Community 14`, `Community 17`, `Community 18`, `Community 20`, `Community 21`, `Community 22`, `Community 24`, `Community 25`, `Community 26`, `Community 32`, `Community 34`, `Community 36`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 44`, `Community 45`, `Community 49`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 60`, `Community 65`, `Community 66`, `Community 68`, `Community 80`, `Community 81`, `Community 82`, `Community 89`, `Community 98`, `Community 106`, `Community 116`, `Community 122`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.03607399794450154 - nodes in this community are weakly interconnected._
- **Why does `getAllUsers()` connect `Community 13` to `Community 1`, `Community 2`, `Community 3`, `Community 5`, `Community 7`, `Community 8`, `Community 11`, `Community 12`, `Community 14`, `Community 15`, `Community 17`, `Community 18`, `Community 20`, `Community 22`, `Community 23`, `Community 24`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 34`, `Community 37`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 47`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 57`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 65`, `Community 66`, `Community 68`, `Community 70`, `Community 73`, `Community 77`, `Community 78`, `Community 79`, `Community 84`, `Community 85`, `Community 90`, `Community 100`, `Community 105`, `Community 107`, `Community 113`, `Community 116`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.06706865545329525 - nodes in this community are weakly interconnected._