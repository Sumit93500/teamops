# Graph Report - officeos  (2026-12-24)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8682 nodes · 44610 edges · 153 communities (150 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 669 edges (avg confidence: 0.85)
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
- Community 145
- Community 146
- Community 147
- Community 148
- Community 149
- Community 150
- Community 151

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 589 edges
2. `getUser()` - 577 edges
3. `useData()` - 458 edges
4. `logEvent()` - 373 edges
5. `formatDay()` - 367 edges
6. `useToast()` - 342 edges
7. `bump()` - 327 edges
8. `Card()` - 315 edges
9. `pageUrl()` - 282 edges
10. `save()` - 262 edges

## Surprising Connections (you probably didn't know these)
- `assetWhat()` --calls--> `assetTypeLabel()`  [EXTRACTED]
  app/src/pages/AdminDashboard.jsx → assets/js/ui/inventory-view.js
- `submit()` --indirect_call--> `note()`  [INFERRED]
  app/src/components/Decision.jsx → assets/js/data/visits.js
- `visitDates()` --calls--> `formatDay()`  [EXTRACTED]
  app/src/components/Decision.jsx → assets/js/ui/leave-view.js
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/Expenses.jsx → assets/js/ui/leave-view.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (153 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (246): StatCard(), StatStrip(), BarRows(), monthSpan(), ColumnChart(), NO_DATA, NoData(), statusPillEl() (+238 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (243): ASSET_FLOW, CORRECTION_FLOW, decider(), DecisionButtons(), IT_FLOW, LOCATION_FLOW, noteFree(), OVERRIDE_FLOW (+235 more)

### Community 2 - "Community 2"
Cohesion: 0.04
Nodes (188): NO_DATA, NotBuilt(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton() (+180 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (221): ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, ASSET_TYPES, CATEGORY_KEYS, changeFor(), CONDITION_KEYS, CONDITIONS (+213 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (199): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+191 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (188): Badge(), PersonCell(), LEAVE_FLOW, statusRank(), leaveWhat(), ApplyLeave(), balanceRows(), ERROR_ID (+180 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (185): Calendar(), skippedEntry(), workingDaysAfter(), previewRoute(), applyCorrection(), applyDayFix(), attendance, byName() (+177 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (172): byName(), people(), salaryRows(), DEDUCTIONS, ICONS, people(), returnToFile(), SLABS (+164 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (148): initialsOf(), PAGE, NotPorted(), ConnectedApp(), Content(), AREAS, ConnectedApps(), Content() (+140 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (160): chainEvents(), sentOn(), applyPermissions(), assetRequestDecisionsBy(), expenseDecisionsBy(), managesAnyone(), allVendors(), VENDOR_STATUS_KEYS (+152 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (136): useConfirm(), Segmented(), Kv(), PersonSub(), Application(), Candidate(), Content(), DONE (+128 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (134): mayOpenTeamVisits(), dashCounts(), ok, NAV, OTHER_PAGES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel() (+126 more)

### Community 12 - "Community 12"
Cohesion: 0.04
Nodes (120): EXPENSE_FLOW, Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS (+112 more)

### Community 13 - "Community 13"
Cohesion: 0.07
Nodes (119): itDeskNumbers(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf() (+111 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (116): Content(), PayrollInputs(), ICON, ITEM_DOM, months(), PF_DOM, PROPOSAL, change() (+108 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (111): badgeOf(), EmptyState(), Tabs(), Card(), StatusPill(), useData(), AttendanceRequests(), Content() (+103 more)

### Community 16 - "Community 16"
Cohesion: 0.06
Nodes (112): TeamsBelow(), Steps(), APPEAL_TONE, AppealState(), Compare(), DisagreeDialog(), MyResults(), PastReviews() (+104 more)

### Community 17 - "Community 17"
Cohesion: 0.03
Nodes (96): ATT_REQUESTS, EXPORT_PAY, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, AD1_ITEMS (+88 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (101): claimText(), ActionsCell(), changesAtOnce(), editBlocked(), getCurrentUserId(), proposalDecidersFor(), showError(), submitAssign() (+93 more)

### Community 19 - "Community 19"
Cohesion: 0.05
Nodes (105): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+97 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (103): datesOf(), ExtraOffices(), extraOfficesStart(), LIVE, localDay(), MyPlacesCard(), personName(), placeRows() (+95 more)

### Community 21 - "Community 21"
Cohesion: 0.07
Nodes (104): AssetAssignment(), tagLink(), AssetDetail(), bookChart(), Depreciation(), addDays(), AssetActionButtons(), ConditionBadge() (+96 more)

### Community 22 - "Community 22"
Cohesion: 0.05
Nodes (96): ALSO_FOR_MANAGERS, ROUTES, dayProblem(), createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay() (+88 more)

### Community 23 - "Community 23"
Cohesion: 0.05
Nodes (94): BADGE_TEXT, correctionTitle(), expenseTitle(), FromNode(), IT_TAB, MyRequests(), names(), stepsOf() (+86 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (94): NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightCheckOutJudge(), nightFixHours(), nightFixWindow(), setNightFixHours(), setNightFixWindow(), shiftOn() (+86 more)

### Community 25 - "Community 25"
Cohesion: 0.08
Nodes (91): CountDots(), MyGoals(), PersonView(), PERFORMANCE, bytesOf(), CycleLine(), EMPTY, FORM (+83 more)

### Community 26 - "Community 26"
Cohesion: 0.04
Nodes (67): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+59 more)

### Community 27 - "Community 27"
Cohesion: 0.06
Nodes (78): Icon(), Reason(), Ring(), Stepper(), BudgetGrid(), Budgets(), Content(), KIND (+70 more)

### Community 28 - "Community 28"
Cohesion: 0.06
Nodes (76): BulkAttendance(), Content(), IDS, MARK_WORDS, OUTCOME, plural(), RANK, Content() (+68 more)

### Community 29 - "Community 29"
Cohesion: 0.07
Nodes (81): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+73 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (71): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+63 more)

### Community 31 - "Community 31"
Cohesion: 0.08
Nodes (73): Results(), Bars(), blank(), CountTable(), DOM, Gauge(), ManageSurveys(), measure() (+65 more)

### Community 32 - "Community 32"
Cohesion: 0.06
Nodes (65): figuresOf(), lopOf(), parts(), slipsFor(), slipTotals(), withNewEngine(), alertText(), approverNames() (+57 more)

### Community 33 - "Community 33"
Cohesion: 0.06
Nodes (69): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), resetCompOff(), COMPANY_LIMITS (+61 more)

### Community 34 - "Community 34"
Cohesion: 0.06
Nodes (58): PRODUCT, tabTitle(), signOutNow(), About(), AboutThisApp(), Content(), Details(), plural() (+50 more)

### Community 35 - "Community 35"
Cohesion: 0.08
Nodes (68): EXIT_REASONS, ABOUT, active(), addEntry(), applyImport(), audit(), BAND_MAX, can() (+60 more)

### Community 36 - "Community 36"
Cohesion: 0.08
Nodes (59): viewOf(), FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD (+51 more)

### Community 37 - "Community 37"
Cohesion: 0.08
Nodes (32): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+24 more)

### Community 38 - "Community 38"
Cohesion: 0.08
Nodes (61): checkIn(), checkInRefusal(), checkOut(), checkOutRefusal(), stampFields(), copy(), deviceLabel(), devicesFor() (+53 more)

### Community 39 - "Community 39"
Cohesion: 0.09
Nodes (60): n(), perfNews(), Mine(), monthWords(), Praise(), Wall(), FeedbackSection(), GiveDialog() (+52 more)

### Community 40 - "Community 40"
Cohesion: 0.09
Nodes (61): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+53 more)

### Community 41 - "Community 41"
Cohesion: 0.06
Nodes (52): getVersion(), listeners, subscribe(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls() (+44 more)

### Community 42 - "Community 42"
Cohesion: 0.10
Nodes (61): People(), Performance(), Appeals(), Calibration(), Reviewers(), nameOf(), plural(), AckButton() (+53 more)

### Community 43 - "Community 43"
Cohesion: 0.10
Nodes (60): noticeActions(), exitPlanRecord(), inputsFor(), copy(), iso(), itemsWaitingOf(), keepPay(), payBox() (+52 more)

### Community 44 - "Community 44"
Cohesion: 0.08
Nodes (56): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+48 more)

### Community 45 - "Community 45"
Cohesion: 0.07
Nodes (55): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+47 more)

### Community 46 - "Community 46"
Cohesion: 0.08
Nodes (56): registerBox, sample(), SAMPLE_AT(), qtyHundredths(), stockApplyRow(), stockContext(), addDays(), at() (+48 more)

### Community 47 - "Community 47"
Cohesion: 0.07
Nodes (49): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), BLANK (+41 more)

### Community 48 - "Community 48"
Cohesion: 0.08
Nodes (53): load(), allEvents(), empty(), eventsFor(), read(), store(), PLAN_STATUS, paymentMonths() (+45 more)

### Community 49 - "Community 49"
Cohesion: 0.09
Nodes (53): itItem(), ox1Waiting(), shiftItem(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem() (+45 more)

### Community 50 - "Community 50"
Cohesion: 0.09
Nodes (54): anotherSessionProblem(), asOpened(), closeOpen(), firstSessions(), isValidTime(), MODES, openMore(), recordOf() (+46 more)

### Community 51 - "Community 51"
Cohesion: 0.08
Nodes (46): refreshPrefs(), AutoBackLink(), BackLink(), bump(), FallbackBack(), may(), subs, useBack() (+38 more)

### Community 52 - "Community 52"
Cohesion: 0.13
Nodes (55): RKEY(), ResignationCard(), save(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem() (+47 more)

### Community 53 - "Community 53"
Cohesion: 0.15
Nodes (54): dueTasks(), myTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask() (+46 more)

### Community 54 - "Community 54"
Cohesion: 0.11
Nodes (49): Adjust(), Distribution(), SelfDoor(), Sheet(), uniq(), DOM, Form(), ManagerAnswers() (+41 more)

### Community 55 - "Community 55"
Cohesion: 0.11
Nodes (52): AddLine(), CADENCE_OPTIONS, NewAction(), NEXT_DAYS, Notes(), OneOnOnes(), OneOnOneView(), TONE (+44 more)

### Community 56 - "Community 56"
Cohesion: 0.10
Nodes (51): advanceItem(), advanceRows(), advanceSource(), heldFor(), instalmentFor(), instalmentsFor(), recordRunRecoveries(), recoveryTable() (+43 more)

### Community 57 - "Community 57"
Cohesion: 0.07
Nodes (46): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, subscribePrefs(), inRail(), cache (+38 more)

### Community 58 - "Community 58"
Cohesion: 0.09
Nodes (45): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+37 more)

### Community 59 - "Community 59"
Cohesion: 0.08
Nodes (46): sentDay(), daysIn(), localDay(), pad(), active(), actorName(), areaOf(), AREAS (+38 more)

### Community 60 - "Community 60"
Cohesion: 0.09
Nodes (47): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+39 more)

### Community 61 - "Community 61"
Cohesion: 0.12
Nodes (49): addRow(), application(), candidateFor(), check(), checkPerson(), duplicatesOf(), ENDED, linkOpening() (+41 more)

### Community 62 - "Community 62"
Cohesion: 0.09
Nodes (44): Attachment(), KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), getExpense() (+36 more)

### Community 63 - "Community 63"
Cohesion: 0.12
Nodes (46): askNova(), chipsFor(), confirmNova(), greetingFor(), PROVIDER, providerNote, holidaysIn(), active() (+38 more)

### Community 64 - "Community 64"
Cohesion: 0.11
Nodes (47): RecordChangeDialog(), active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays() (+39 more)

### Community 65 - "Community 65"
Cohesion: 0.11
Nodes (44): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+36 more)

### Community 66 - "Community 66"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 67 - "Community 67"
Cohesion: 0.10
Nodes (44): DelegationRow(), scopeWords(), active(), adminFor(), allDelegations(), cannotDecide(), clean(), copy() (+36 more)

### Community 68 - "Community 68"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 69 - "Community 69"
Cohesion: 0.14
Nodes (41): runRows(), compareRegimes(), ctcFor(), hraExemption(), money(), oldRegimeDeductions(), payFor(), payMonth() (+33 more)

### Community 70 - "Community 70"
Cohesion: 0.08
Nodes (39): ANNOUNCEMENTS, attentionItems(), dashPlan(), dashTiles(), LISTS, num(), plural(), TASK_ROWS (+31 more)

### Community 71 - "Community 71"
Cohesion: 0.12
Nodes (43): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+35 more)

### Community 72 - "Community 72"
Cohesion: 0.12
Nodes (38): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+30 more)

### Community 73 - "Community 73"
Cohesion: 0.16
Nodes (40): Content(), AnnouncementsCard(), active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor(), audienceCount() (+32 more)

### Community 74 - "Community 74"
Cohesion: 0.08
Nodes (38): assetActions(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL (+30 more)

### Community 75 - "Community 75"
Cohesion: 0.16
Nodes (38): Admin360(), AnswerDialog(), AS, asWords(), ListsToApprove(), My360(), PeopleChips(), PeopleDialog() (+30 more)

### Community 76 - "Community 76"
Cohesion: 0.16
Nodes (38): Team(), Form(), PersonReview(), Rating(), ReviewAnswers(), SelfReview(), todayLocal(), cycleFor() (+30 more)

### Community 77 - "Community 77"
Cohesion: 0.11
Nodes (38): PAGES, RC1_ITEMS, signedIn(), BUDGET_MAX, check(), closeRequisition(), decidedBy(), decidedRequisitions() (+30 more)

### Community 78 - "Community 78"
Cohesion: 0.13
Nodes (38): tripItem(), tripRows(), approvedOf(), claimedOf(), cityTier(), active(), allTrips(), box() (+30 more)

### Community 79 - "Community 79"
Cohesion: 0.12
Nodes (37): blankCycle(), CYCLE_TONE, Cycles(), SECTIONS, REVIEW_TONE, active(), allCycles(), box() (+29 more)

### Community 80 - "Community 80"
Cohesion: 0.19
Nodes (37): FundCard(), active(), askIfLow(), askTopup(), balanceOf(), bookOf(), box(), clean() (+29 more)

### Community 81 - "Community 81"
Cohesion: 0.09
Nodes (37): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+29 more)

### Community 82 - "Community 82"
Cohesion: 0.09
Nodes (36): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+28 more)

### Community 83 - "Community 83"
Cohesion: 0.16
Nodes (35): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), change(), check(), endTime() (+27 more)

### Community 84 - "Community 84"
Cohesion: 0.12
Nodes (29): CompleteDialog(), LicenceDialog(), byDue(), Content(), dueWords(), MyTodo(), Row(), sectionOf() (+21 more)

### Community 85 - "Community 85"
Cohesion: 0.09
Nodes (29): askWhom(), GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_LOCATION_PERMISSIONS (+21 more)

### Community 86 - "Community 86"
Cohesion: 0.09
Nodes (29): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+21 more)

### Community 87 - "Community 87"
Cohesion: 0.09
Nodes (29): RT3_GROUPS, parentOf(), find(), GROUP_DOM, pageLook(), INFO, PL1_NAV, POLICY_ICON (+21 more)

### Community 88 - "Community 88"
Cohesion: 0.10
Nodes (31): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+23 more)

### Community 89 - "Community 89"
Cohesion: 0.09
Nodes (14): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), PULSE_BARS, PULSE_HEIGHTS, initScrollHints() (+6 more)

### Community 90 - "Community 90"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 91 - "Community 91"
Cohesion: 0.12
Nodes (32): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+24 more)

### Community 92 - "Community 92"
Cohesion: 0.16
Nodes (31): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+23 more)

### Community 93 - "Community 93"
Cohesion: 0.15
Nodes (31): companyName(), getOffice(), answerOffer(), CTC_MAX, deptName(), issueOffer(), JOINER_STATE, joinerDrafts() (+23 more)

### Community 94 - "Community 94"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 95 - "Community 95"
Cohesion: 0.16
Nodes (29): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+21 more)

### Community 96 - "Community 96"
Cohesion: 0.14
Nodes (29): isMonth(), peopleOf(), approvedRun(), bankOf(), csvOf(), DONE, downloadBankFile(), duties() (+21 more)

### Community 97 - "Community 97"
Cohesion: 0.18
Nodes (29): allPacks(), box(), copy(), current(), editedPacks(), empty(), fail(), isWhole() (+21 more)

### Community 98 - "Community 98"
Cohesion: 0.12
Nodes (22): COMPANY, companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+14 more)

### Community 99 - "Community 99"
Cohesion: 0.07
Nodes (20): ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, ROLE_KEYS, ROLES, SELF_SERVICE, KIND_WORDS, EXIT_STATUS (+12 more)

### Community 100 - "Community 100"
Cohesion: 0.15
Nodes (28): APPROVAL_KINDS, FIXED_KINDS, HR_KINDS, KIND_INFO, SLA_DEFAULTS, active(), copy(), currentRules() (+20 more)

### Community 101 - "Community 101"
Cohesion: 0.24
Nodes (28): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+20 more)

### Community 102 - "Community 102"
Cohesion: 0.12
Nodes (26): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), quote(), toCsv(), tooMany(), utf8() (+18 more)

### Community 103 - "Community 103"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 104 - "Community 104"
Cohesion: 0.19
Nodes (25): candidatesFor(), box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS, applications() (+17 more)

### Community 105 - "Community 105"
Cohesion: 0.14
Nodes (25): showEmployerBox(), initialsFrom(), orDash(), profileOf(), approved(), listed(), missingMonthText(), monthLabel() (+17 more)

### Community 106 - "Community 106"
Cohesion: 0.16
Nodes (26): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+18 more)

### Community 107 - "Community 107"
Cohesion: 0.13
Nodes (25): headcountByDepartment(), activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el() (+17 more)

### Community 108 - "Community 108"
Cohesion: 0.16
Nodes (24): useTableFilters(), ExportMenu(), Field(), FiltersButton(), FORMATS, Icon(), usePop(), activeCount() (+16 more)

### Community 109 - "Community 109"
Cohesion: 0.17
Nodes (23): perfNewsCount(), setPref(), usePrefs(), recNews(), waitingCount(), initialsFrom(), SearchOpener(), SIGN_OUT_ICON (+15 more)

### Community 110 - "Community 110"
Cohesion: 0.18
Nodes (24): aBox(), cancelNoticeAction(), clean(), copy(), fail(), gBox(), gradeNoticeFor(), gradeNoticeList() (+16 more)

### Community 111 - "Community 111"
Cohesion: 0.20
Nodes (22): audiencePeople(), audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box (+14 more)

### Community 112 - "Community 112"
Cohesion: 0.16
Nodes (23): active(), box(), calendarItems(), calendarPeople(), calendarScopes(), calendarSettings(), dates(), fail() (+15 more)

### Community 113 - "Community 113"
Cohesion: 0.19
Nodes (20): active(), appCounts(), appOf(), box(), checkSettings(), clean(), connectApp(), connectedApp() (+12 more)

### Community 114 - "Community 114"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 115 - "Community 115"
Cohesion: 0.19
Nodes (22): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+14 more)

### Community 116 - "Community 116"
Cohesion: 0.22
Nodes (20): paymentUrl(), payNews(), settlementUrl(), active(), BELL_MODES, bellMode(), bellOn(), companyOn() (+12 more)

### Community 117 - "Community 117"
Cohesion: 0.18
Nodes (19): csvText(), dateValue(), dayText(), download(), exportTable(), INR(), moneyValue(), MONTHS (+11 more)

### Community 118 - "Community 118"
Cohesion: 0.21
Nodes (20): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+12 more)

### Community 119 - "Community 119"
Cohesion: 0.20
Nodes (19): Content(), EXIT_TONE, Exits(), ICON, LIVE, planUrl(), Content(), ICON (+11 more)

### Community 120 - "Community 120"
Cohesion: 0.19
Nodes (20): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+12 more)

### Community 121 - "Community 121"
Cohesion: 0.21
Nodes (19): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+11 more)

### Community 122 - "Community 122"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 123 - "Community 123"
Cohesion: 0.22
Nodes (18): protectCell(), attr(), colName(), colOf(), dec(), directory(), ENT, esc() (+10 more)

### Community 124 - "Community 124"
Cohesion: 0.28
Nodes (17): active(), box, closePoll(), dashboardPoll(), inPollAudience(), isOpenPoll(), mayClose(), MIN_VOTES (+9 more)

### Community 125 - "Community 125"
Cohesion: 0.22
Nodes (17): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+9 more)

### Community 126 - "Community 126"
Cohesion: 0.23
Nodes (16): nameOf(), allSuggestions(), box, CATEGORIES, hashOf(), myCodes(), mySuggestions(), receiptsKey() (+8 more)

### Community 127 - "Community 127"
Cohesion: 0.22
Nodes (16): admin(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail(), lateOn() (+8 more)

### Community 128 - "Community 128"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 129 - "Community 129"
Cohesion: 0.22
Nodes (12): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+4 more)

### Community 130 - "Community 130"
Cohesion: 0.27
Nodes (14): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+6 more)

### Community 131 - "Community 131"
Cohesion: 0.15
Nodes (9): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+1 more)

### Community 132 - "Community 132"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 133 - "Community 133"
Cohesion: 0.22
Nodes (14): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+6 more)

### Community 134 - "Community 134"
Cohesion: 0.30
Nodes (13): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+5 more)

### Community 135 - "Community 135"
Cohesion: 0.17
Nodes (11): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED, ICON (+3 more)

### Community 136 - "Community 136"
Cohesion: 0.23
Nodes (12): LIST_KEYS, listLabel(), bare(), buildSeedPack(), checkSeedPack(), countsOf(), DROP, FORBIDDEN (+4 more)

### Community 137 - "Community 137"
Cohesion: 0.35
Nodes (12): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+4 more)

### Community 138 - "Community 138"
Cohesion: 0.18
Nodes (12): BONUS_MAX, CLOSED_LABELS, DEFAULT_CRITERIA, LEVELS, MAX_CRITERIA, number(), problem(), RETENTION (+4 more)

### Community 139 - "Community 139"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 140 - "Community 140"
Cohesion: 0.44
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 141 - "Community 141"
Cohesion: 0.42
Nodes (10): active(), copy(), deleteView(), fail(), MAX_NAME, read(), reportOf(), saveView() (+2 more)

### Community 142 - "Community 142"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 143 - "Community 143"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 144 - "Community 144"
Cohesion: 0.29
Nodes (8): box(), claimsLinkedTo(), copy(), DONE_CLAIM, linkOf(), LIVE_CLAIM, writeLink(), claimTripOf()

### Community 145 - "Community 145"
Cohesion: 0.33
Nodes (7): Announcements(), audienceText(), dateOf(), nameOf(), OFF, Post(), Words()

### Community 146 - "Community 146"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 149 - "Community 149"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 150 - "Community 150"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 151 - "Community 151"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1455 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 6` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 45`, `Community 46`, `Community 48`, `Community 49`, `Community 50`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 59`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 75`, `Community 76`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 85`, `Community 86`, `Community 88`, `Community 91`, `Community 92`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 110`, `Community 112`, `Community 113`, `Community 114`, `Community 115`, `Community 116`, `Community 118`, `Community 119`, `Community 120`, `Community 121`, `Community 124`, `Community 126`, `Community 127`, `Community 130`, `Community 131`, `Community 133`, `Community 134`, `Community 141`, `Community 145`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.02184176253527241 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 21` to `Community 129`, `Community 2`, `Community 1`, `Community 133`, `Community 136`, `Community 137`, `Community 138`, `Community 13`, `Community 14`, `Community 141`, `Community 16`, `Community 19`, `Community 20`, `Community 25`, `Community 29`, `Community 31`, `Community 33`, `Community 35`, `Community 36`, `Community 38`, `Community 39`, `Community 40`, `Community 42`, `Community 43`, `Community 46`, `Community 48`, `Community 49`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 59`, `Community 61`, `Community 62`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 71`, `Community 73`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 83`, `Community 86`, `Community 91`, `Community 92`, `Community 93`, `Community 95`, `Community 96`, `Community 97`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 110`, `Community 111`, `Community 112`, `Community 113`, `Community 114`, `Community 116`, `Community 117`, `Community 118`, `Community 120`, `Community 124`, `Community 125`, `Community 126`?**
  _High betweenness centrality (0.052) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.022007722007722007 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 4` to `Community 0`, `Community 1`, `Community 2`, `Community 128`, `Community 5`, `Community 7`, `Community 8`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 145`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 23`, `Community 25`, `Community 27`, `Community 28`, `Community 29`, `Community 31`, `Community 34`, `Community 39`, `Community 41`, `Community 42`, `Community 47`, `Community 51`, `Community 52`, `Community 54`, `Community 55`, `Community 57`, `Community 60`, `Community 62`, `Community 64`, `Community 70`, `Community 73`, `Community 75`, `Community 76`, `Community 79`, `Community 84`, `Community 98`, `Community 105`, `Community 109`, `Community 119`?**
  _High betweenness centrality (0.045) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.0387035336530286 - nodes in this community are weakly interconnected._