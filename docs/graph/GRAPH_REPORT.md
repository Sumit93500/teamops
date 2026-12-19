# Graph Report - officeos  (2026-12-20)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8418 nodes · 43630 edges · 219 communities (216 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 653 edges (avg confidence: 0.85)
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
- Community 152
- Community 153
- Community 154
- Community 155
- Community 156
- Community 157
- Community 158
- Community 159
- Community 160
- Community 161
- Community 162
- Community 163
- Community 164
- Community 165
- Community 166
- Community 167
- Community 168
- Community 169
- Community 170
- Community 171
- Community 172
- Community 173
- Community 174
- Community 175
- Community 176
- Community 177
- Community 178
- Community 179
- Community 180
- Community 181
- Community 182
- Community 183
- Community 184
- Community 185
- Community 186
- Community 187
- Community 188
- Community 189
- Community 190
- Community 191
- Community 192
- Community 193
- Community 194
- Community 195
- Community 196
- Community 197
- Community 198
- Community 199
- Community 200
- Community 201
- Community 202
- Community 203
- Community 204
- Community 205
- Community 206
- Community 207
- Community 208
- Community 209
- Community 210
- Community 211
- Community 212
- Community 213
- Community 214
- Community 215
- Community 216
- Community 217

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 577 edges
2. `getUser()` - 574 edges
3. `useData()` - 449 edges
4. `formatDay()` - 364 edges
5. `logEvent()` - 358 edges
6. `useToast()` - 338 edges
7. `bump()` - 324 edges
8. `Card()` - 310 edges
9. `pageUrl()` - 277 edges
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
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (219 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.04
Nodes (196): EmptyState(), NO_DATA, Tabs(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect() (+188 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (202): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+194 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (149): Person(), Card(), useData(), Interviews(), MyInterviews(), MyReferrals(), Referrals(), CountDots() (+141 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (114): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), duration(), FLAG_WORDS, flagWords() (+106 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (106): adminFor(), ISSUES, recordsStart(), CAP(), DAY_STATUS, DURATION, hours2(), iso() (+98 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (108): DecisionLine(), StatusPill(), ChangeForm(), Content(), dates(), PlaceRequest(), Requests(), TEMP_WORDS (+100 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (92): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), Kv(), CloseIcon(), DISCARD, focusables() (+84 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (99): corrRoute(), expRoute(), handedOnFor(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem(), sentDay() (+91 more)

### Community 8 - "Community 8"
Cohesion: 0.07
Nodes (93): recordedTime(), skippedEntry(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName() (+85 more)

### Community 9 - "Community 9"
Cohesion: 0.06
Nodes (83): blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range(), RouteFlags() (+75 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (75): departmentName(), initialsFrom(), MyDevices(), onDay(), orDash(), PLACEHOLDER, profileOf(), SAVED (+67 more)

### Community 11 - "Community 11"
Cohesion: 0.07
Nodes (75): Content(), ItDashboard(), itDeskNumbers(), latest(), percentOf(), view(), permissionsOf(), active() (+67 more)

### Community 12 - "Community 12"
Cohesion: 0.09
Nodes (77): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+69 more)

### Community 13 - "Community 13"
Cohesion: 0.08
Nodes (74): hasPermission(), active(), box(), calendarItems(), calendarPeople(), calendarScopes(), calendarSettings(), fail() (+66 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (62): rangeFor(), detachedRows(), Row(), Table(), tdClass(), text(), getVersion(), listeners (+54 more)

### Community 15 - "Community 15"
Cohesion: 0.08
Nodes (68): paymentUrl(), payNews(), settlementUrl(), Content(), Manage(), ORDER, Settlement(), steps() (+60 more)

### Community 16 - "Community 16"
Cohesion: 0.06
Nodes (61): NAV, OTHER_PAGES, depthInPages(), resolvePageLink(), resolveRootLink(), rootPrefix(), getRequest(), renderDetails() (+53 more)

### Community 17 - "Community 17"
Cohesion: 0.08
Nodes (69): calibrationHistory(), submittedReview(), wasManager(), AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box(), cleanNumbers() (+61 more)

### Community 18 - "Community 18"
Cohesion: 0.08
Nodes (70): parseCsv(), ABOUT, active(), addEntry(), applyImport(), audit(), BAND_MAX, can() (+62 more)

### Community 19 - "Community 19"
Cohesion: 0.07
Nodes (60): Pill(), CompleteDialog(), ConnectedApp(), Content(), AREAS, ConnectedApps(), Content(), dayOf() (+52 more)

### Community 20 - "Community 20"
Cohesion: 0.08
Nodes (65): ADV_TONE, advanceItem(), CLAIM_KINDS, ClaimExtras(), csv(), datesOf(), Flag(), payBackWords() (+57 more)

### Community 21 - "Community 21"
Cohesion: 0.07
Nodes (69): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedRunMonths(), approvedRuns(), approvesRun() (+61 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (57): ENGAGEMENT, LETTERS, MASTER_DATA, PERFORMANCE, RECOGNITION, REPORT_CATALOG, AD1_ITEMS, isAd1Page() (+49 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (61): load(), empty(), eventsFor(), read(), PLAN_STATUS, paymentMonths(), active(), CATALOG_KINDS (+53 more)

### Community 24 - "Community 24"
Cohesion: 0.11
Nodes (58): Content(), ICON, PayrollInputs(), TABS, ArrearsCard(), ArrearsTab(), RecommendedBonuses(), SKIPPED (+50 more)

### Community 25 - "Community 25"
Cohesion: 0.08
Nodes (53): vendorsFor(), money(), anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), byName(), categoryOf() (+45 more)

### Community 26 - "Community 26"
Cohesion: 0.13
Nodes (61): Content(), MyTodo(), QuickAdd(), SECTIONS, STATUS_WORD, dueTasks(), AssignDialog(), people() (+53 more)

### Community 27 - "Community 27"
Cohesion: 0.12
Nodes (62): goalSettingClosed(), active(), addGoalComment(), addProgress(), alignChoices(), answerSuggestion(), box(), changeAfterClose() (+54 more)

### Community 28 - "Community 28"
Cohesion: 0.08
Nodes (55): PAGE, AUTH_PAGES, PORTED, ALL_PAGES, CALENDAR, CANDIDATE, COMPLETE_DETAILS, CONNECTED_APP (+47 more)

### Community 29 - "Community 29"
Cohesion: 0.06
Nodes (52): EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural(), problemsOf(), RULES (+44 more)

### Community 30 - "Community 30"
Cohesion: 0.07
Nodes (48): Segmented(), initialsOf(), addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList() (+40 more)

### Community 31 - "Community 31"
Cohesion: 0.08
Nodes (56): ACTION, askWhom(), ChangeForm(), Content(), day(), HomeCard(), KIND_HINT, KIND_NAME (+48 more)

### Community 32 - "Community 32"
Cohesion: 0.10
Nodes (59): accountOf(), b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure() (+51 more)

### Community 33 - "Community 33"
Cohesion: 0.08
Nodes (51): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+43 more)

### Community 34 - "Community 34"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 35 - "Community 35"
Cohesion: 0.10
Nodes (53): saveEvent(), DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, active(), badText() (+45 more)

### Community 36 - "Community 36"
Cohesion: 0.09
Nodes (52): DOM, MyOpenings(), Openings(), Content(), RecruitmentOpening(), route(), WORDS, ageDom() (+44 more)

### Community 37 - "Community 37"
Cohesion: 0.06
Nodes (45): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, ROLES (+37 more)

### Community 38 - "Community 38"
Cohesion: 0.12
Nodes (54): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+46 more)

### Community 39 - "Community 39"
Cohesion: 0.14
Nodes (52): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+44 more)

### Community 40 - "Community 40"
Cohesion: 0.07
Nodes (53): allAssets(), assetsHeldByInactive(), assetsWithOpenReports(), assetTotals(), assetTypeOf(), openReportOf(), ACTIONS, actionSelect (+45 more)

### Community 41 - "Community 41"
Cohesion: 0.08
Nodes (49): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+41 more)

### Community 42 - "Community 42"
Cohesion: 0.14
Nodes (52): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+44 more)

### Community 43 - "Community 43"
Cohesion: 0.13
Nodes (51): RKEY(), ResignationCard(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem(), copy() (+43 more)

### Community 44 - "Community 44"
Cohesion: 0.09
Nodes (49): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+41 more)

### Community 45 - "Community 45"
Cohesion: 0.10
Nodes (46): ICON, more(), PayDialog(), STATE_DOM, localDay(), clean(), fail(), isMonth() (+38 more)

### Community 46 - "Community 46"
Cohesion: 0.13
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 47 - "Community 47"
Cohesion: 0.13
Nodes (48): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), distributionOf(), fail(), finalRating() (+40 more)

### Community 48 - "Community 48"
Cohesion: 0.12
Nodes (46): hrRoute(), addRecommendedBonus(), bonusesFor(), bonusRange(), grossNow(), incrementsFor(), linkOf(), proposalOf() (+38 more)

### Community 49 - "Community 49"
Cohesion: 0.10
Nodes (45): assetsHeldBy(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), clean(), copy() (+37 more)

### Community 50 - "Community 50"
Cohesion: 0.09
Nodes (41): AreaChart(), AreaPlot, BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame(), hasValue() (+33 more)

### Community 51 - "Community 51"
Cohesion: 0.13
Nodes (45): average(), InterviewItem(), OUTCOME_DOM, OutcomeDialog(), REC_DOM, Scale(), Scorecard(), Scorecards() (+37 more)

### Community 52 - "Community 52"
Cohesion: 0.13
Nodes (46): planPeople(), aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment() (+38 more)

### Community 53 - "Community 53"
Cohesion: 0.09
Nodes (43): minutesText(), badReason(), BOXES, isObj(), lastEntry(), LIMIT_DEFAULT, LIMIT_MAX, LIMIT_MIN (+35 more)

### Community 54 - "Community 54"
Cohesion: 0.09
Nodes (44): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), leavePolicyOn(), balanceFor() (+36 more)

### Community 55 - "Community 55"
Cohesion: 0.08
Nodes (43): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+35 more)

### Community 56 - "Community 56"
Cohesion: 0.11
Nodes (43): allAssetRequests(), asRequest(), DECIDED, decisionDays(), DECISIONS, monthKeys(), PASSED, render() (+35 more)

### Community 57 - "Community 57"
Cohesion: 0.11
Nodes (45): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays(), box() (+37 more)

### Community 58 - "Community 58"
Cohesion: 0.09
Nodes (43): assetRequestDecisionsBy(), expenseDecisionsBy(), managesAnyone(), allCorrections, allLeave, asDecidedBy(), assetsDecided(), assetsPending() (+35 more)

### Community 59 - "Community 59"
Cohesion: 0.08
Nodes (42): itemFlags(), BELL_SELECTOR, BellCounts(), bellListeners, BellPanel(), bellWhat(), Card(), CardHost() (+34 more)

### Community 60 - "Community 60"
Cohesion: 0.09
Nodes (35): APP_ALSO, routeAccess(), ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage(), BackLink(), bump() (+27 more)

### Community 61 - "Community 61"
Cohesion: 0.11
Nodes (42): audiencePeople(), weekOf(), allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey(), box (+34 more)

### Community 62 - "Community 62"
Cohesion: 0.12
Nodes (43): companyName(), active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy() (+35 more)

### Community 63 - "Community 63"
Cohesion: 0.10
Nodes (40): BulkAttendance(), Content(), IDS, MARK_WORDS, OUTCOME, plural(), RANK, active() (+32 more)

### Community 64 - "Community 64"
Cohesion: 0.13
Nodes (39): dayWords(), MOON, shiftBadge(), ShiftLine(), SUN, visitBadge(), WEEKDAY, activeUser() (+31 more)

### Community 65 - "Community 65"
Cohesion: 0.12
Nodes (42): save(), active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS (+34 more)

### Community 66 - "Community 66"
Cohesion: 0.13
Nodes (41): box, companyValues(), ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest() (+33 more)

### Community 67 - "Community 67"
Cohesion: 0.12
Nodes (40): absencesIn(), actorWith(), arrearsProblem(), awayThrough(), byName(), checkSalary(), correctableUntil(), decideSalaryProposal() (+32 more)

### Community 68 - "Community 68"
Cohesion: 0.13
Nodes (39): n(), perfNews(), reviewsDue(), recommendationsWaiting(), active(), addToList(), answer360(), ANSWER_COMMENT_MAX (+31 more)

### Community 69 - "Community 69"
Cohesion: 0.10
Nodes (38): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+30 more)

### Community 70 - "Community 70"
Cohesion: 0.11
Nodes (38): DEDUCTIONS, ICONS, people(), returnToFile(), SLABS, TaxDeductions(), annualTax(), computePay() (+30 more)

### Community 71 - "Community 71"
Cohesion: 0.16
Nodes (41): addRow(), application(), candidateFor(), check(), checkPerson(), duplicatesOf(), ENDED, linkOpening() (+33 more)

### Community 72 - "Community 72"
Cohesion: 0.09
Nodes (40): shiftWords(), timeOf(), statusRank(), waitingCount(), ApprovalsInbox(), assetTitle(), correctionTitle(), decisionDate() (+32 more)

### Community 73 - "Community 73"
Cohesion: 0.10
Nodes (37): tabTitle(), signOutNow(), clearNovaChat(), About(), Appearance(), Gallery(), cell(), Content() (+29 more)

### Community 74 - "Community 74"
Cohesion: 0.12
Nodes (37): accentHexOf(), ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+29 more)

### Community 75 - "Community 75"
Cohesion: 0.12
Nodes (38): AssetAssignment(), tagLink(), AssetDetail(), bookChart(), Depreciation(), ACTION_LABEL, addDays(), AssetActionButtons() (+30 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (39): AnswerDialog(), Content(), FLOW, RecruitmentOffer(), steps(), WORDS, dayTime(), ReasonDialog() (+31 more)

### Community 77 - "Community 77"
Cohesion: 0.15
Nodes (39): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+31 more)

### Community 78 - "Community 78"
Cohesion: 0.15
Nodes (39): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+31 more)

### Community 79 - "Community 79"
Cohesion: 0.11
Nodes (38): activityItems(), FinanceDashboard(), monthlyRuns(), people(), approverNames(), people(), ATTENDANCE_RULES, approversFor() (+30 more)

### Community 80 - "Community 80"
Cohesion: 0.11
Nodes (38): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), resetCompOff(), resetCompanyProfile() (+30 more)

### Community 81 - "Community 81"
Cohesion: 0.10
Nodes (36): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX, DATE_MIN, EMAIL, GSTIN, isStockOnlyCategory() (+28 more)

### Community 82 - "Community 82"
Cohesion: 0.13
Nodes (37): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+29 more)

### Community 83 - "Community 83"
Cohesion: 0.08
Nodes (37): allItems(), allMovements(), movementsFor(), newestFirst(), clearError(), deptField, deptSelect, EMPTY (+29 more)

### Community 84 - "Community 84"
Cohesion: 0.10
Nodes (30): LEARNING, MY_TODO, TEAM_TASKS, mayOpenTeamVisits(), HD1_ITEMS, HD1_PAGES, mayOpenTeamTasks(), TASK_ITEMS (+22 more)

### Community 85 - "Community 85"
Cohesion: 0.09
Nodes (37): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+29 more)

### Community 86 - "Community 86"
Cohesion: 0.10
Nodes (32): noteRecent(), recentPages(), inRail(), RAIL, useMedia(), cache, listeners, memory (+24 more)

### Community 87 - "Community 87"
Cohesion: 0.16
Nodes (35): AttendanceSources(), Content(), ImportDialog(), KIND_WORDS, plural(), SourceDialog(), active(), addSource() (+27 more)

### Community 88 - "Community 88"
Cohesion: 0.16
Nodes (36): viewOf(), active(), allProfileChanges(), BANK_KEYS, bankTogether(), canReveal(), canSee(), changeFromText() (+28 more)

### Community 89 - "Community 89"
Cohesion: 0.07
Nodes (35): pendingRegularizations(), attentionCount, attentionList, attentionNote(), dateInput, deptBars, deptDate, deptSelect (+27 more)

### Community 90 - "Community 90"
Cohesion: 0.11
Nodes (36): expenseSpendChart(), renderWhoApproves(), actionsCell(), categoryCell(), claimsText(), decidableIds(), EMPTY, entryOf() (+28 more)

### Community 91 - "Community 91"
Cohesion: 0.12
Nodes (36): firstStage(), nextStage(), applied(), approverMustPay(), at(), auto(), averageProcessingDays(), blank() (+28 more)

### Community 92 - "Community 92"
Cohesion: 0.13
Nodes (35): MAX_QTY, qtyHundredths(), REASON_MAX, REASON_MIN, REVERSE_KIND, STOCK_KINDS, stockApplyRow(), CATEGORIES (+27 more)

### Community 93 - "Community 93"
Cohesion: 0.12
Nodes (34): actorWith(), ASSET_REFERENCE, assets, assignAsset(), at(), availableTagged(), closeReport(), CLOSES_REPORT (+26 more)

### Community 94 - "Community 94"
Cohesion: 0.13
Nodes (31): PersonCell(), Stepper(), decidedAt(), LeaveApprovals(), stageBadge(), STATS, TABS, CAPPED (+23 more)

### Community 95 - "Community 95"
Cohesion: 0.10
Nodes (31): BarRows(), ColumnChart(), NO_DATA, NoData(), Card(), ChartsGallery(), Content(), asDayFix() (+23 more)

### Community 96 - "Community 96"
Cohesion: 0.10
Nodes (31): flaggedCell(), stampKey(), stampsBy(), attentionItems(), attentionNote(), emptyRow(), forSummary(), ICONS (+23 more)

### Community 97 - "Community 97"
Cohesion: 0.08
Nodes (34): assetWhat(), openRequests(), assetWhat(), renderFulfilNote(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome() (+26 more)

### Community 98 - "Community 98"
Cohesion: 0.07
Nodes (24): LIST_KEYS, bare(), checkSeedPack(), countsOf(), DROP, FORBIDDEN, SEED_KIND, SEED_SCHEMA (+16 more)

### Community 99 - "Community 99"
Cohesion: 0.14
Nodes (31): holdsPayRulePermission(), active(), admin(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime(), DECLARATION_STATUSES (+23 more)

### Community 100 - "Community 100"
Cohesion: 0.07
Nodes (34): activeHeadcount(), activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, chainEvents(), chart (+26 more)

### Community 101 - "Community 101"
Cohesion: 0.09
Nodes (34): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+26 more)

### Community 102 - "Community 102"
Cohesion: 0.15
Nodes (32): badgeOf(), alertText(), B(), checks(), dayOf(), DONE, monthLabel(), Months() (+24 more)

### Community 103 - "Community 103"
Cohesion: 0.16
Nodes (32): advanceSource(), change(), heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue(), PLAN_MONTHS_DEFAULT (+24 more)

### Community 104 - "Community 104"
Cohesion: 0.14
Nodes (33): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+25 more)

### Community 105 - "Community 105"
Cohesion: 0.16
Nodes (33): row(), recentRow(), buildRow(), row(), timesCell(), withSessions(), statusNodes(), row() (+25 more)

### Community 106 - "Community 106"
Cohesion: 0.13
Nodes (31): balanceNodes(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), headcountChart(), HOURS_DATA, hoursChart() (+23 more)

### Community 107 - "Community 107"
Cohesion: 0.10
Nodes (32): Calendar(), pad(), workingDaysAfter(), dates(), dayNumber(), isoFromDayNumber(), daysWorked(), lossOfPayDaysIn() (+24 more)

### Community 108 - "Community 108"
Cohesion: 0.11
Nodes (31): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+23 more)

### Community 109 - "Community 109"
Cohesion: 0.11
Nodes (30): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+22 more)

### Community 110 - "Community 110"
Cohesion: 0.09
Nodes (32): activity, approvalItem(), approvalsList, approvalsMeta, chart, leaveNote, leaveRange, leaveRows (+24 more)

### Community 111 - "Community 111"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 112 - "Community 112"
Cohesion: 0.16
Nodes (26): Content(), MyVisits(), NONE, STATUS_OPTIONS, Content(), link(), NONE, TeamVisits() (+18 more)

### Community 113 - "Community 113"
Cohesion: 0.09
Nodes (31): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+23 more)

### Community 114 - "Community 114"
Cohesion: 0.17
Nodes (30): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+22 more)

### Community 115 - "Community 115"
Cohesion: 0.13
Nodes (25): Badge(), NotBuilt(), ChangePassword(), Password(), Departments(), Designations, ROLE_ORDER, Inventory() (+17 more)

### Community 116 - "Community 116"
Cohesion: 0.10
Nodes (25): FAQ, Help(), ANNOUNCEMENTS, ATT_REQUESTS, BULK_ATTENDANCE, EXPORT_DATA, IMPORT_EMPLOYEES, IT_DASHBOARD (+17 more)

### Community 117 - "Community 117"
Cohesion: 0.15
Nodes (30): actionWords(), Countdown(), NoticeCard(), NoticeKv(), NoticeLine(), aBox(), cancelNoticeAction(), clean() (+22 more)

### Community 118 - "Community 118"
Cohesion: 0.20
Nodes (30): AdvancesTab(), recoveryView(), active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor() (+22 more)

### Community 119 - "Community 119"
Cohesion: 0.15
Nodes (28): getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy(), fail() (+20 more)

### Community 120 - "Community 120"
Cohesion: 0.15
Nodes (26): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+18 more)

### Community 121 - "Community 121"
Cohesion: 0.12
Nodes (29): CATEGORY_KEYS, needsReorder(), STOCK_STATUS_KEYS, stockBarPercent(), reorderAlerts(), byCategory(), categoryCell(), ICON (+21 more)

### Community 122 - "Community 122"
Cohesion: 0.14
Nodes (29): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), COMPETENCY_MAX, copy() (+21 more)

### Community 123 - "Community 123"
Cohesion: 0.08
Nodes (24): ASSET_FLOW, decider(), EXPENSE_FLOW, IT_FLOW, LOCATION_FLOW, noteFree(), OVERTIME_FLOW, PROFILE_FLOW (+16 more)

### Community 124 - "Community 124"
Cohesion: 0.11
Nodes (26): FLAG_EXPORT, FLAG_LABEL, flagText(), iconOfPlace(), metres(), PLACE_ICON, PLACE_LABEL, placeLabel() (+18 more)

### Community 125 - "Community 125"
Cohesion: 0.15
Nodes (26): BLANK, Content(), HelpdeskQueue(), ICON, opts(), Queue(), bytesOf(), Content() (+18 more)

### Community 126 - "Community 126"
Cohesion: 0.12
Nodes (27): BONUS_DOM, Content(), ICON, Interviews(), Openings(), Recruitment(), REF_DOM, Referrals() (+19 more)

### Community 127 - "Community 127"
Cohesion: 0.11
Nodes (27): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, addDays(), at(), buildImport(), CONDITIONS (+19 more)

### Community 128 - "Community 128"
Cohesion: 0.12
Nodes (28): cancelAssetRequest(), cancelExpense(), allRows(), assetWith(), cancelAsset(), cancelClaim(), cancelCorrection(), correctionRow() (+20 more)

### Community 129 - "Community 129"
Cohesion: 0.24
Nodes (28): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+20 more)

### Community 130 - "Community 130"
Cohesion: 0.17
Nodes (27): leaveWhat(), activityText(), leaveRow(), BalanceCard(), Balances(), BAR, HEADS, HistoryRow() (+19 more)

### Community 131 - "Community 131"
Cohesion: 0.16
Nodes (26): BADGE_TEXT, correctionTitle(), expenseTitle(), FromNode(), IT_TAB, MyRequests(), names(), stepsOf() (+18 more)

### Community 132 - "Community 132"
Cohesion: 0.12
Nodes (27): allRegularizations(), actionsHead, arrowIcon(), byId(), decidedAt(), matches(), paginationEl, PILL_TAB (+19 more)

### Community 133 - "Community 133"
Cohesion: 0.09
Nodes (26): ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPE_KEYS, changeFor(), CONDITION_KEYS, LOCATION_KEYS, LOCATIONS, MOVEMENT_TYPE_KEYS (+18 more)

### Community 134 - "Community 134"
Cohesion: 0.13
Nodes (24): claimText(), EVENT, ICONS, ROW_STATUS, short(), shortWithYear(), allExpenses(), expenseTotals() (+16 more)

### Community 135 - "Community 135"
Cohesion: 0.08
Nodes (21): ABOUT, APPEARANCE, ATTENDANCE_SOURCES, HELP, MY_NOTIFICATIONS, NOTIFICATIONS_ADMIN, RATES_RULES, WORKFLOWS (+13 more)

### Community 136 - "Community 136"
Cohesion: 0.13
Nodes (26): allRequests(), actionsHead, decidedAt(), matches(), outCard, overlapAlert, paginationEl, PILL_TAB (+18 more)

### Community 137 - "Community 137"
Cohesion: 0.16
Nodes (24): rawCandidate(), resumeFor(), box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS (+16 more)

### Community 138 - "Community 138"
Cohesion: 0.13
Nodes (25): activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el(), ensureOption() (+17 more)

### Community 139 - "Community 139"
Cohesion: 0.11
Nodes (26): clearError(), clearReportError(), FIELD, fillReplaces(), form, ICON, icon(), isOpen() (+18 more)

### Community 140 - "Community 140"
Cohesion: 0.21
Nodes (25): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), ctcFor() (+17 more)

### Community 141 - "Community 141"
Cohesion: 0.16
Nodes (23): CHAIN, decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive(), isHeldFor() (+15 more)

### Community 142 - "Community 142"
Cohesion: 0.18
Nodes (25): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), cleanAuditFilters() (+17 more)

### Community 143 - "Community 143"
Cohesion: 0.13
Nodes (24): CSV_LIMITS, decodeText(), RFC-4180, quote(), toCsv(), tooMany(), utf8(), active() (+16 more)

### Community 144 - "Community 144"
Cohesion: 0.17
Nodes (25): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+17 more)

### Community 145 - "Community 145"
Cohesion: 0.16
Nodes (24): applyAccentVars(), nearDomains(), accentVars(), baseDark(), baseLight(), chartOrder(), contrast(), DARK (+16 more)

### Community 146 - "Community 146"
Cohesion: 0.10
Nodes (9): initScrollHints(), Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg() (+1 more)

### Community 147 - "Community 147"
Cohesion: 0.15
Nodes (23): applyPermissions(), renderAssets(), allRows, buildRow(), editButton(), field(), formulaText(), historyRow() (+15 more)

### Community 148 - "Community 148"
Cohesion: 0.13
Nodes (24): resetHolidays(), applied(), applyLeave(), at(), byManager(), CAPPED_TYPES, chain, checkedInDays() (+16 more)

### Community 149 - "Community 149"
Cohesion: 0.18
Nodes (23): Icon(), Ring(), StatCard(), StatStrip(), slipTotals(), amount(), approved(), financialYear() (+15 more)

### Community 150 - "Community 150"
Cohesion: 0.17
Nodes (22): figuresOf(), lopOf(), parts(), runRows(), showEmployerBox(), slipsFor(), withNewEngine(), approved() (+14 more)

### Community 151 - "Community 151"
Cohesion: 0.13
Nodes (21): applyRow(), context(), dayText(), peopleIndex(), readDays(), applyRow(), displayDate(), applyRow() (+13 more)

### Community 152 - "Community 152"
Cohesion: 0.18
Nodes (21): active(), appCounts(), appOf(), box(), checkSettings(), clean(), connectApp(), connectedApp() (+13 more)

### Community 153 - "Community 153"
Cohesion: 0.18
Nodes (22): Reason(), B(), byName(), changesAtOnce(), formulaText(), monthlyCost(), salaryRows(), SalaryStructure() (+14 more)

### Community 154 - "Community 154"
Cohesion: 0.16
Nodes (22): movementEvent(), getItem(), stockOf(), movementEvent(), cellText(), COLUMNS, csvCell(), csvText() (+14 more)

### Community 155 - "Community 155"
Cohesion: 0.16
Nodes (20): asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), barLook(), EmployeeDashboard(), emptyNote() (+12 more)

### Community 156 - "Community 156"
Cohesion: 0.09
Nodes (18): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+10 more)

### Community 157 - "Community 157"
Cohesion: 0.21
Nodes (21): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents() (+13 more)

### Community 158 - "Community 158"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 159 - "Community 159"
Cohesion: 0.14
Nodes (22): listItem(), longDate(), balanceCard(), balanceGrid, BAR, fillYears(), holidayList, paginationEl (+14 more)

### Community 160 - "Community 160"
Cohesion: 0.16
Nodes (21): TEAM_ATTENDANCE, TONE_DOM, Attention(), clock12(), DashFrame(), firstName(), greetingFor(), Hero() (+13 more)

### Community 161 - "Community 161"
Cohesion: 0.19
Nodes (20): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+12 more)

### Community 162 - "Community 162"
Cohesion: 0.19
Nodes (16): COMPANY, companyInitial(), PRODUCT, signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN (+8 more)

### Community 163 - "Community 163"
Cohesion: 0.16
Nodes (18): ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, returnTo(), blankExtras(), CATEGORIES, CATEGORY_KEYS (+10 more)

### Community 164 - "Community 164"
Cohesion: 0.16
Nodes (20): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+12 more)

### Community 165 - "Community 165"
Cohesion: 0.21
Nodes (19): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+11 more)

### Community 166 - "Community 166"
Cohesion: 0.21
Nodes (18): perfNewsCount(), recNews(), initialsFrom(), SearchOpener(), applyTheme(), Bell(), Icon(), ThemeMenu() (+10 more)

### Community 167 - "Community 167"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 168 - "Community 168"
Cohesion: 0.20
Nodes (18): protectCell(), attr(), colName(), colOf(), dec(), directory(), ENT, esc() (+10 more)

### Community 169 - "Community 169"
Cohesion: 0.23
Nodes (18): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxedOf(), taxOn(), tdsFor() (+10 more)

### Community 170 - "Community 170"
Cohesion: 0.14
Nodes (19): amountInput, categorySelect, chainList, clearError(), currentAmount(), dateInput, FIELD, form (+11 more)

### Community 171 - "Community 171"
Cohesion: 0.18
Nodes (16): BarChart(), monthSpan(), DecisionButtons(), LEAVE_FLOW, activityNodes(), CardTitle(), emptyRow(), flaggedSince() (+8 more)

### Community 172 - "Community 172"
Cohesion: 0.16
Nodes (17): ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, chainEvents(), emptyRow(), Icon(), ICONS (+9 more)

### Community 173 - "Community 173"
Cohesion: 0.13
Nodes (18): taskPage(), EXIT_FLOW, exitDetails(), exitItem(), exitRows(), exitTitle(), lastDay(), PENDING (+10 more)

### Community 174 - "Community 174"
Cohesion: 0.19
Nodes (17): Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS, lastAt() (+9 more)

### Community 175 - "Community 175"
Cohesion: 0.18
Nodes (17): closeAssetRequest(), STAGE_NAME, renderRequestCard(), assetRow(), assetRequestFlow, assetRequestSteps(), BADGE, closeFlow (+9 more)

### Community 176 - "Community 176"
Cohesion: 0.22
Nodes (17): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+9 more)

### Community 177 - "Community 177"
Cohesion: 0.28
Nodes (17): active(), BELL_MODES, bellMode(), bellOn(), companyOn(), eventOf(), eventsFor(), fail() (+9 more)

### Community 178 - "Community 178"
Cohesion: 0.27
Nodes (18): assetRow(), assetTitle(), correctionRow(), correctionTitle(), decidedRow(), decisionDate(), expenseRow(), expenseTitle() (+10 more)

### Community 179 - "Community 179"
Cohesion: 0.27
Nodes (16): closeIcon(), createDecisionFlow(), approve(), buildModal(), clearError(), openReject(), showError(), submitReject() (+8 more)

### Community 180 - "Community 180"
Cohesion: 0.29
Nodes (13): NovaSettings(), Settings(), T1_COLUMNS, T1_ROWS(), AboutApp(), Buttons(), changedWords(), CompanyDetails() (+5 more)

### Community 181 - "Community 181"
Cohesion: 0.19
Nodes (17): ActionsCell(), editBlocked(), signedIn(), signedIn(), signedIn(), signedIn(), getCurrentUserId(), proposalDecidersFor() (+9 more)

### Community 182 - "Community 182"
Cohesion: 0.16
Nodes (12): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+4 more)

### Community 183 - "Community 183"
Cohesion: 0.21
Nodes (15): allVendors(), renderTable(), byId(), contactLine(), matches(), renderTable(), row(), tbody (+7 more)

### Community 184 - "Community 184"
Cohesion: 0.41
Nodes (16): ruleOn(), esiFor(), GRATUITY_YEARS, gratuityAccrualFor(), gratuityPayoutFor(), isIntern(), labourWelfareFor(), money() (+8 more)

### Community 185 - "Community 185"
Cohesion: 0.26
Nodes (15): showSavedTheme(), themeRadios, ACCENTS, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme() (+7 more)

### Community 186 - "Community 186"
Cohesion: 0.20
Nodes (12): CORRECTION_FLOW, OVERRIDE_FLOW, ASIDE, byId(), decidedAt(), Regularization(), tabRequests(), TABS (+4 more)

### Community 187 - "Community 187"
Cohesion: 0.25
Nodes (14): fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem(), allUnlockRequests() (+6 more)

### Community 188 - "Community 188"
Cohesion: 0.21
Nodes (14): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+6 more)

### Community 189 - "Community 189"
Cohesion: 0.12
Nodes (8): dateFilters, daysBetween(), deptName(), FT1_DEFS, FT1_GROUPS, LIVE_EXIT, nameOf(), REPORT_COVERAGE

### Community 190 - "Community 190"
Cohesion: 0.33
Nodes (14): applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope(), openPositions(), SENT (+6 more)

### Community 191 - "Community 191"
Cohesion: 0.26
Nodes (7): ok, initMenuToggle(), initTableFilters(), initTabs(), ensureContainer(), initToasts(), showToast()

### Community 192 - "Community 192"
Cohesion: 0.32
Nodes (12): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+4 more)

### Community 193 - "Community 193"
Cohesion: 0.18
Nodes (10): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, decisionOf(), DONE_IS_APPROVED, ICON, MAP (+2 more)

### Community 194 - "Community 194"
Cohesion: 0.27
Nodes (11): subscribePrefs(), apply(), listeners, NAV_KEY, read(), setWide(), storedChoice(), subscribe() (+3 more)

### Community 195 - "Community 195"
Cohesion: 0.29
Nodes (11): itItem(), ox1Waiting(), shiftItem(), waitingFor(), ownersOf(), teamIds(), exitsWaitingFor(), exitTasksFor() (+3 more)

### Community 196 - "Community 196"
Cohesion: 0.21
Nodes (8): NotPorted(), Rebuilding(), pageElement(), router, APP_OTHER_PAGES, BASE_NAV, isPlaceholder(), PLACEHOLDER_PAGES

### Community 197 - "Community 197"
Cohesion: 0.39
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 198 - "Community 198"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 199 - "Community 199"
Cohesion: 0.33
Nodes (10): approvalItems(), claimItems(), cardLink(), getCurrentRole(), currentDataScope(), renderApprovals(), renderPendingApprovals(), renderHolders() (+2 more)

### Community 200 - "Community 200"
Cohesion: 0.22
Nodes (9): IMPORT_ATTENDANCE, AREA_IMPORT_ITEMS, EXPORT_DATA_PERMISSIONS, IMPORT_PAGES, isImportPage(), mayOpenExportData(), mayOpenImportPage(), PAYROLL_ITEMS (+1 more)

### Community 201 - "Community 201"
Cohesion: 0.20
Nodes (8): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP

### Community 202 - "Community 202"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 203 - "Community 203"
Cohesion: 0.31
Nodes (10): clearError(), showError(), submitAssign(), submitUpdate(), clearError(), field(), removeOne(), save() (+2 more)

### Community 204 - "Community 204"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 205 - "Community 205"
Cohesion: 0.42
Nodes (8): addHistory(), copy(), empty(), ERRORS_KEPT, historyFor(), importedWithToken(), read(), resetImportHistory()

### Community 206 - "Community 206"
Cohesion: 0.39
Nodes (7): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), store

### Community 207 - "Community 207"
Cohesion: 0.33
Nodes (6): BUDGETS, PETTY_CASH, isMoneyPage(), mayOpenMoneyPage(), MONEY_ITEMS, MONEY_PAGES

### Community 208 - "Community 208"
Cohesion: 0.47
Nodes (6): applyView(), autoId(), fieldKey(), fieldsOf(), setValue(), snapshot()

### Community 209 - "Community 209"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 210 - "Community 210"
Cohesion: 0.53
Nodes (5): belowHundred(), belowThousand(), ONES, rupeesInWords(), TENS

### Community 211 - "Community 211"
Cohesion: 0.40
Nodes (5): byDue(), dueWords(), Row(), sectionOf(), Sections()

### Community 212 - "Community 212"
Cohesion: 0.60
Nodes (4): allMail(), empty(), links, read()

### Community 215 - "Community 215"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 216 - "Community 216"
Cohesion: 0.67
Nodes (3): clearError(), form, showError()

### Community 217 - "Community 217"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1407 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 3` to `Community 0`, `Community 1`, `Community 2`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 29`, `Community 31`, `Community 32`, `Community 33`, `Community 35`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 72`, `Community 73`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 82`, `Community 84`, `Community 85`, `Community 87`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 97`, `Community 98`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 104`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 114`, `Community 117`, `Community 118`, `Community 119`, `Community 120`, `Community 122`, `Community 127`, `Community 128`, `Community 129`, `Community 130`, `Community 131`, `Community 132`, `Community 134`, `Community 136`, `Community 137`, `Community 139`, `Community 141`, `Community 142`, `Community 143`, `Community 144`, `Community 147`, `Community 148`, `Community 149`, `Community 150`, `Community 152`, `Community 153`, `Community 155`, `Community 158`, `Community 159`, `Community 160`, `Community 163`, `Community 165`, `Community 170`, `Community 172`, `Community 174`, `Community 175`, `Community 176`, `Community 177`, `Community 180`, `Community 181`, `Community 182`, `Community 186`, `Community 187`, `Community 188`, `Community 189`, `Community 192`, `Community 195`, `Community 199`, `Community 202`, `Community 205`?**
  _High betweenness centrality (0.158) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.039111655273271435 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 128` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 5`, `Community 6`, `Community 7`, `Community 9`, `Community 10`, `Community 11`, `Community 14`, `Community 15`, `Community 16`, `Community 19`, `Community 20`, `Community 24`, `Community 26`, `Community 30`, `Community 31`, `Community 36`, `Community 39`, `Community 40`, `Community 41`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 50`, `Community 51`, `Community 55`, `Community 56`, `Community 58`, `Community 59`, `Community 63`, `Community 64`, `Community 69`, `Community 70`, `Community 72`, `Community 73`, `Community 75`, `Community 76`, `Community 77`, `Community 79`, `Community 87`, `Community 89`, `Community 90`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 100`, `Community 101`, `Community 102`, `Community 105`, `Community 107`, `Community 110`, `Community 112`, `Community 116`, `Community 117`, `Community 118`, `Community 120`, `Community 123`, `Community 125`, `Community 126`, `Community 130`, `Community 131`, `Community 132`, `Community 133`, `Community 134`, `Community 136`, `Community 139`, `Community 140`, `Community 147`, `Community 149`, `Community 150`, `Community 153`, `Community 154`, `Community 155`, `Community 156`, `Community 159`, `Community 160`, `Community 163`, `Community 171`, `Community 172`, `Community 173`, `Community 174`, `Community 175`, `Community 178`, `Community 179`, `Community 180`, `Community 181`, `Community 186`, `Community 203`, `Community 211`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.0445186657083668 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 1` to `Community 0`, `Community 130`, `Community 2`, `Community 131`, `Community 5`, `Community 134`, `Community 6`, `Community 7`, `Community 9`, `Community 10`, `Community 11`, `Community 140`, `Community 14`, `Community 15`, `Community 19`, `Community 20`, `Community 149`, `Community 150`, `Community 24`, `Community 153`, `Community 26`, `Community 155`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 160`, `Community 33`, `Community 162`, `Community 163`, `Community 36`, `Community 166`, `Community 39`, `Community 42`, `Community 171`, `Community 172`, `Community 44`, `Community 46`, `Community 174`, `Community 45`, `Community 43`, `Community 51`, `Community 180`, `Community 181`, `Community 54`, `Community 186`, `Community 60`, `Community 63`, `Community 64`, `Community 196`, `Community 69`, `Community 70`, `Community 199`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 79`, `Community 211`, `Community 84`, `Community 86`, `Community 87`, `Community 94`, `Community 95`, `Community 96`, `Community 112`, `Community 115`, `Community 116`, `Community 117`, `Community 118`, `Community 120`, `Community 125`, `Community 126`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.048524844720496896 - nodes in this community are weakly interconnected._