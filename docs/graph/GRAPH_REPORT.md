# Graph Report - officeos  (2026-12-24)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8835 nodes · 45188 edges · 175 communities (172 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 672 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 601 edges
2. `getUser()` - 582 edges
3. `useData()` - 464 edges
4. `logEvent()` - 377 edges
5. `formatDay()` - 373 edges
6. `useToast()` - 346 edges
7. `bump()` - 332 edges
8. `Card()` - 315 edges
9. `pageUrl()` - 287 edges
10. `save()` - 271 edges

## Surprising Connections (you probably didn't know these)
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `CompanyProfile()` --indirect_call--> `updateCompanyProfile()`  [INFERRED]
  app/src/pages/CompanyProfile.jsx → assets/js/data/company-store.js
- `Cycles()` --indirect_call--> `closeCycle()`  [INFERRED]
  app/src/pages/Performance.jsx → assets/js/data/perf-cycles.js
- `Cycles()` --indirect_call--> `deleteCycle()`  [INFERRED]
  app/src/pages/Performance.jsx → assets/js/data/perf-cycles.js
- `Cycles()` --indirect_call--> `openCycle()`  [INFERRED]
  app/src/pages/Performance.jsx → assets/js/data/perf-cycles.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (175 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (245): EmptyState(), NO_DATA, Stepper(), BarRows(), DateRange(), DownloadMenu(), FilterBar(), FilterSearch() (+237 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (250): useConfirm(), described(), Field(), Input(), Select(), TextArea(), Modal(), bump() (+242 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (215): ColumnChart(), NO_DATA, NoData(), TableDetached, FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText() (+207 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (215): DeltaChip(), PersonCell(), Spark(), StatCard(), StatStrip(), ChartCard(), monthSpan(), HeatGrid() (+207 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (173): CHIP_ARROW, Icon(), Ring(), initialsOf(), Person(), PersonSub(), Switch(), ARROW (+165 more)

### Community 5 - "Community 5"
Cohesion: 0.02
Nodes (215): assetWhat(), movementEvent(), assetName(), attendanceRateChart(), dayKind(), departmentPresenceChart(), emptyAs(), headcountChart() (+207 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (178): ApplyLeave(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), overWarning(), preview() (+170 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (152): Badge(), badgeOf(), NotBuilt(), Reason(), Kv(), HeroCard(), linePath(), PRODUCT (+144 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (167): ASSET_FLOW, CORRECTION_FLOW, decider(), DecisionButtons(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW (+159 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (165): Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS, lastAt() (+157 more)

### Community 10 - "Community 10"
Cohesion: 0.05
Nodes (129): Segmented(), Card(), useData(), Application(), Candidate(), Content(), DONE, LIVE_OFFER (+121 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (129): AttendanceRequests(), Content(), BulkAttendance(), Content(), IDS, MARK_WORDS, OUTCOME, plural() (+121 more)

### Community 12 - "Community 12"
Cohesion: 0.03
Nodes (125): signedIn(), ok, NAV, OTHER_PAGES, getCurrentRole(), getCurrentUser(), getCurrentUserId(), getCurrentUserLabel() (+117 more)

### Community 13 - "Community 13"
Cohesion: 0.04
Nodes (135): statusRank(), leaveWhat(), requestName(), activityText(), BalanceCard(), Balances(), BAR, HEADS (+127 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (122): Content(), advancePast(), EligibleDialog(), FormDialog(), ICON, ITEM_DOM, ItemDialog(), MonthField() (+114 more)

### Community 15 - "Community 15"
Cohesion: 0.03
Nodes (116): assetsFor(), clearError(), form, showError(), activeInput, addBtn, buildCard(), clearError() (+108 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (107): ATTENDANCE_KINDS, daysIn(), KIND, lastMonths(), leaveHeat(), myAttendanceHeat(), pad(), WORD (+99 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (103): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+95 more)

### Community 18 - "Community 18"
Cohesion: 0.04
Nodes (97): rangeFor(), detachedRows(), drawnText(), isStatusCol(), Row(), slug(), Table(), tdClass() (+89 more)

### Community 19 - "Community 19"
Cohesion: 0.08
Nodes (108): itDeskNumbers(), dashCounts(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS (+100 more)

### Community 20 - "Community 20"
Cohesion: 0.05
Nodes (99): monthlyRuns(), alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel() (+91 more)

### Community 21 - "Community 21"
Cohesion: 0.06
Nodes (98): datesOf(), extraOfficesStart(), LIVE, localDay(), MyPlacesCard(), placeRows(), PlaceSettingsCard(), PlacesReview() (+90 more)

### Community 22 - "Community 22"
Cohesion: 0.06
Nodes (82): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+74 more)

### Community 23 - "Community 23"
Cohesion: 0.07
Nodes (88): anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain, checkAgainstRecord() (+80 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (81): shiftName(), approverWords(), DayFixDialog(), described(), fieldError(), FIX_IDS, FIX_TONE, lastNote() (+73 more)

### Community 25 - "Community 25"
Cohesion: 0.10
Nodes (77): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+69 more)

### Community 26 - "Community 26"
Cohesion: 0.06
Nodes (71): ActionsCell(), byName(), changesAtOnce(), editBlocked(), people(), salaryRows(), annualTax(), computePay() (+63 more)

### Community 27 - "Community 27"
Cohesion: 0.10
Nodes (71): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+63 more)

### Community 28 - "Community 28"
Cohesion: 0.07
Nodes (65): AreaChart(), AreaPlot, BarChart(), BarPlot, CHART_EMPTY, chartTable(), DonutChart(), DonutPlot (+57 more)

### Community 29 - "Community 29"
Cohesion: 0.07
Nodes (67): ALSO_FOR_MANAGERS, ROUTES, actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvesRun() (+59 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (64): applyPermissions(), allVendors(), VENDOR_STATUS_KEYS, renderAssets(), amount(), approved(), buildRow(), field() (+56 more)

### Community 31 - "Community 31"
Cohesion: 0.06
Nodes (51): listAssets(), isStockOnlyCategory(), MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext() (+43 more)

### Community 32 - "Community 32"
Cohesion: 0.11
Nodes (67): goalSettingClosed(), goalSettingOpen(), goalWindow(), joined(), periodFor(), active(), addGoalComment(), addProgress() (+59 more)

### Community 33 - "Community 33"
Cohesion: 0.08
Nodes (32): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+24 more)

### Community 34 - "Community 34"
Cohesion: 0.07
Nodes (57): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, qtyHundredths(), stockApplyRow(), stockContext(), addDays() (+49 more)

### Community 35 - "Community 35"
Cohesion: 0.08
Nodes (52): allEvents(), empty(), eventsFor(), read(), createdDay(), PLAN_STATUS, officeOf(), active() (+44 more)

### Community 36 - "Community 36"
Cohesion: 0.08
Nodes (50): Tabs(), acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), ClaimExpense() (+42 more)

### Community 37 - "Community 37"
Cohesion: 0.12
Nodes (56): RKEY(), ResignationCard(), assetsHeldBy(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem() (+48 more)

### Community 38 - "Community 38"
Cohesion: 0.07
Nodes (53): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+45 more)

### Community 39 - "Community 39"
Cohesion: 0.10
Nodes (53): saveEvent(), DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, active(), badText() (+45 more)

### Community 40 - "Community 40"
Cohesion: 0.10
Nodes (53): paymentUrl(), payNews(), inputsFor(), iso(), itemsWaitingOf(), markPayNoticeRead(), payNotices(), keepPay() (+45 more)

### Community 41 - "Community 41"
Cohesion: 0.09
Nodes (52): ox1Waiting(), planTaskItem(), activeUser(), box(), changeTask(), CHECKLIST_KINDS, checklistProblem(), checklistTemplates() (+44 more)

### Community 42 - "Community 42"
Cohesion: 0.10
Nodes (53): advanceItem(), advanceRows(), advanceSource(), heldFor(), instalmentFor(), instalmentsFor(), recordRunRecoveries(), recordSettlementRecoveries() (+45 more)

### Community 43 - "Community 43"
Cohesion: 0.12
Nodes (54): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+46 more)

### Community 44 - "Community 44"
Cohesion: 0.08
Nodes (48): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+40 more)

### Community 45 - "Community 45"
Cohesion: 0.09
Nodes (50): OFFICE_STATES, addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry() (+42 more)

### Community 46 - "Community 46"
Cohesion: 0.12
Nodes (50): FeedbackSection(), GiveDialog(), KIND_DOM, Piece(), VIEWS, box, companyValues(), ABOUT_MAX (+42 more)

### Community 47 - "Community 47"
Cohesion: 0.16
Nodes (52): active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy(), createPersonalTask() (+44 more)

### Community 48 - "Community 48"
Cohesion: 0.11
Nodes (51): ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit(), completeVisitDay() (+43 more)

### Community 49 - "Community 49"
Cohesion: 0.08
Nodes (51): DelegationRow(), scopeWords(), active(), adminFor(), allDelegations(), APPROVAL_KINDS, awayCheck(), cannotDecide() (+43 more)

### Community 50 - "Community 50"
Cohesion: 0.09
Nodes (47): setOpen(), updateMessage(), contextFor(), EMOJI, emojiFor(), hinted(), hintKey(), Icon() (+39 more)

### Community 51 - "Community 51"
Cohesion: 0.09
Nodes (49): BANNER, CelebrationBanner(), CelebrationPrefs(), clock(), first(), hiddenKey(), OCC_EMOJI, PIECES (+41 more)

### Community 52 - "Community 52"
Cohesion: 0.11
Nodes (50): Icon(), JobHistoryCard(), RecordChangeDialog(), active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS (+42 more)

### Community 53 - "Community 53"
Cohesion: 0.08
Nodes (45): sentDay(), localDay(), pad(), active(), actorName(), areaOf(), AREAS, auditCsv() (+37 more)

### Community 54 - "Community 54"
Cohesion: 0.13
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 55 - "Community 55"
Cohesion: 0.06
Nodes (39): ANNOUNCEMENTS_ITEM, APP_NAV, APP_OTHER_PAGES, APP_OWN, BASE_ITEMS, BASE_NAV, COMPLETE_ITEM, HELP_ITEM (+31 more)

### Community 56 - "Community 56"
Cohesion: 0.09
Nodes (47): copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES, mine(), randomHex() (+39 more)

### Community 57 - "Community 57"
Cohesion: 0.08
Nodes (45): initialsFrom(), RAIL, CelebrationsCard(), Confetti(), Face(), Tile(), useCelebrationState(), Attention() (+37 more)

### Community 58 - "Community 58"
Cohesion: 0.13
Nodes (47): assignable(), aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment() (+39 more)

### Community 59 - "Community 59"
Cohesion: 0.08
Nodes (41): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, recentPages(), OfficeMark(), inRail() (+33 more)

### Community 60 - "Community 60"
Cohesion: 0.11
Nodes (44): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+36 more)

### Community 61 - "Community 61"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 62 - "Community 62"
Cohesion: 0.06
Nodes (22): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS, N_PATH, initScrollHints() (+14 more)

### Community 63 - "Community 63"
Cohesion: 0.13
Nodes (44): askWhom(), viewOf(), bankFromIfsc(), IFSC_BANKS, hasPermission(), active(), allProfileChanges(), BANK_KEYS (+36 more)

### Community 64 - "Community 64"
Cohesion: 0.08
Nodes (43): CSV_LIMITS, decodeText(), RFC-4180, protectCell(), quote(), toCsv(), tooMany(), utf8() (+35 more)

### Community 65 - "Community 65"
Cohesion: 0.08
Nodes (42): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, EMAIL, GSTIN (+34 more)

### Community 66 - "Community 66"
Cohesion: 0.09
Nodes (42): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), resetCompOff(), store (+34 more)

### Community 67 - "Community 67"
Cohesion: 0.07
Nodes (43): EXIT_REASONS, COURSE_CATEGORIES, ABOUT, BAND_MAX, can(), CODE_RULE, COLUMNS, copy() (+35 more)

### Community 68 - "Community 68"
Cohesion: 0.10
Nodes (42): approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER, has(), letterResults(), MAX_EACH, pageResults() (+34 more)

### Community 69 - "Community 69"
Cohesion: 0.11
Nodes (42): audiencePeople(), boxOf(), weekOf(), allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey() (+34 more)

### Community 70 - "Community 70"
Cohesion: 0.12
Nodes (43): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+35 more)

### Community 71 - "Community 71"
Cohesion: 0.16
Nodes (43): addRow(), candidateFor(), check(), checkPerson(), duplicatesOf(), ENDED, linkOpening(), LIVE_OFFER (+35 more)

### Community 72 - "Community 72"
Cohesion: 0.10
Nodes (36): HELP, AutoBackLink(), BackLink(), bump(), FallbackBack(), may(), subs, useBack() (+28 more)

### Community 73 - "Community 73"
Cohesion: 0.11
Nodes (38): refreshPrefs(), useMedia(), cache, closeAllTabs(), closeOtherTabs(), closeTab(), emit(), homeTab() (+30 more)

### Community 74 - "Community 74"
Cohesion: 0.13
Nodes (41): save(), active(), addAction(), addAgenda(), AHEAD_MAX, badText(), box(), CADENCE_DAYS (+33 more)

### Community 75 - "Community 75"
Cohesion: 0.10
Nodes (38): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), getExpense(), readBytes() (+30 more)

### Community 76 - "Community 76"
Cohesion: 0.13
Nodes (39): datesOf(), tripDetails(), tripItem(), tripRows(), approvedOf(), claimedOf(), cityTier(), active() (+31 more)

### Community 77 - "Community 77"
Cohesion: 0.15
Nodes (40): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+32 more)

### Community 78 - "Community 78"
Cohesion: 0.14
Nodes (37): n(), perfNews(), perfNewsCount(), reviewsDue(), active(), addToList(), answer360(), ANSWER_COMMENT_MAX (+29 more)

### Community 79 - "Community 79"
Cohesion: 0.17
Nodes (39): FundCard(), active(), askIfLow(), askTopup(), balanceOf(), bookOf(), box(), clean() (+31 more)

### Community 80 - "Community 80"
Cohesion: 0.12
Nodes (39): b64(), b64url(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, createAccount(), createAccountForRequest(), enc (+31 more)

### Community 81 - "Community 81"
Cohesion: 0.15
Nodes (39): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+31 more)

### Community 82 - "Community 82"
Cohesion: 0.09
Nodes (38): oneOnOnesDue(), active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy() (+30 more)

### Community 83 - "Community 83"
Cohesion: 0.06
Nodes (31): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+23 more)

### Community 84 - "Community 84"
Cohesion: 0.14
Nodes (35): candidatesFor(), byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), endTime(), interviewsFor() (+27 more)

### Community 85 - "Community 85"
Cohesion: 0.11
Nodes (36): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), resetCompanyProfile(), resetCredentials() (+28 more)

### Community 86 - "Community 86"
Cohesion: 0.09
Nodes (29): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+21 more)

### Community 87 - "Community 87"
Cohesion: 0.13
Nodes (33): isMonth(), peopleOf(), approvedRun(), bankOf(), change(), csvOf(), DONE, downloadBankFile() (+25 more)

### Community 88 - "Community 88"
Cohesion: 0.13
Nodes (29): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), slipTotals(), withNewEngine(), amount() (+21 more)

### Community 89 - "Community 89"
Cohesion: 0.11
Nodes (31): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+23 more)

### Community 90 - "Community 90"
Cohesion: 0.14
Nodes (32): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), dayProblem() (+24 more)

### Community 91 - "Community 91"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 92 - "Community 92"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 93 - "Community 93"
Cohesion: 0.17
Nodes (30): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+22 more)

### Community 94 - "Community 94"
Cohesion: 0.09
Nodes (30): resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow(), departmentName() (+22 more)

### Community 95 - "Community 95"
Cohesion: 0.12
Nodes (28): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+20 more)

### Community 96 - "Community 96"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 97 - "Community 97"
Cohesion: 0.12
Nodes (25): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), Content() (+17 more)

### Community 98 - "Community 98"
Cohesion: 0.12
Nodes (26): AD1_ITEMS, isAd1Page(), mayOpenAd1Page(), AD2_ITEMS, ADMIN, isAd2Page(), mayOpenAd2Page(), itemFor() (+18 more)

### Community 99 - "Community 99"
Cohesion: 0.18
Nodes (29): date(), employmentState(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy() (+21 more)

### Community 100 - "Community 100"
Cohesion: 0.16
Nodes (29): getOffice(), answerOffer(), cancelOffer(), CTC_MAX, decideOffer(), deptName(), issueOffer(), JOINER_STATE (+21 more)

### Community 101 - "Community 101"
Cohesion: 0.19
Nodes (29): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+21 more)

### Community 102 - "Community 102"
Cohesion: 0.14
Nodes (26): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest(), holdersOf(), holdsStage(), isActive() (+18 more)

### Community 103 - "Community 103"
Cohesion: 0.24
Nodes (28): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+20 more)

### Community 104 - "Community 104"
Cohesion: 0.21
Nodes (28): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+20 more)

### Community 105 - "Community 105"
Cohesion: 0.14
Nodes (26): DecisionLine(), decisionOf(), StatusPill(), ChangeForm(), Content(), dates(), PlaceRequest(), Requests() (+18 more)

### Community 106 - "Community 106"
Cohesion: 0.13
Nodes (26): PAGES, BUDGET_MAX, closeRequisition(), decidedBy(), decidedRequisitions(), deptName(), DESCRIPTION_MAX, holdRequisition() (+18 more)

### Community 107 - "Community 107"
Cohesion: 0.15
Nodes (26): colsKey(), useColumnChoice(), load(), store(), active(), allArticles(), BODY_MAX, box() (+18 more)

### Community 108 - "Community 108"
Cohesion: 0.18
Nodes (25): accentHexOf(), setAccent(), baseDark(), baseLight(), chartOrder(), contrast(), DARK, DEFAULT_ACCENT (+17 more)

### Community 109 - "Community 109"
Cohesion: 0.17
Nodes (23): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+15 more)

### Community 110 - "Community 110"
Cohesion: 0.15
Nodes (26): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+18 more)

### Community 111 - "Community 111"
Cohesion: 0.18
Nodes (25): aBox(), cancelNoticeAction(), clean(), copy(), fail(), gBox(), gradeNoticeFor(), gradeNoticeList() (+17 more)

### Community 112 - "Community 112"
Cohesion: 0.15
Nodes (22): setPref(), usePrefs(), PAGE, recNews(), wishNews(), AppearancePanel(), motionWords(), options() (+14 more)

### Community 113 - "Community 113"
Cohesion: 0.19
Nodes (24): approvalRules(), active(), copy(), currentRules(), defaultRules(), fail(), lockReason(), mayManageWorkflows() (+16 more)

### Community 114 - "Community 114"
Cohesion: 0.16
Nodes (22): showEmployerBox(), initialsFrom(), orDash(), profileOf(), approved(), listed(), missingMonthText(), monthLabel() (+14 more)

### Community 115 - "Community 115"
Cohesion: 0.10
Nodes (19): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP (+11 more)

### Community 116 - "Community 116"
Cohesion: 0.18
Nodes (23): AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box(), cleanNumbers(), copy(), decideRecommendation(), fail() (+15 more)

### Community 117 - "Community 117"
Cohesion: 0.11
Nodes (23): application(), rawCandidate(), resumeFor(), retentionOf(), view(), rawRequisition(), requisitionsAtManager(), BONUS_MAX (+15 more)

### Community 118 - "Community 118"
Cohesion: 0.10
Nodes (14): DEPARTMENTS, DESIGNATIONS, MANAGER_OF, PROFILE_DETAILS, USERS, clearError(), departmentName(), form (+6 more)

### Community 119 - "Community 119"
Cohesion: 0.18
Nodes (23): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+15 more)

### Community 120 - "Community 120"
Cohesion: 0.16
Nodes (23): AccountGate(), accountOf(), blank(), countFailure(), disableForRequest(), empty(), enableCore(), linkFor() (+15 more)

### Community 121 - "Community 121"
Cohesion: 0.17
Nodes (20): csvText(), dateValue(), dayText(), download(), exportTable(), INR(), moneyValue(), MONTHS (+12 more)

### Community 122 - "Community 122"
Cohesion: 0.21
Nodes (21): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents() (+13 more)

### Community 123 - "Community 123"
Cohesion: 0.17
Nodes (22): active(), box(), calendarItems(), calendarPeople(), calendarScopes(), calendarSettings(), dates(), fail() (+14 more)

### Community 124 - "Community 124"
Cohesion: 0.17
Nodes (21): createdOnOf(), officeDayOf(), read(), recordCreated(), employmentPeriod(), joinsOn(), SEEDED, approvedMonthCovering() (+13 more)

### Community 125 - "Community 125"
Cohesion: 0.26
Nodes (23): parseCsv(), active(), addEntry(), applyImport(), audit(), changeEntry(), checkChange(), checkNew() (+15 more)

### Community 126 - "Community 126"
Cohesion: 0.19
Nodes (20): active(), appCounts(), appOf(), box(), checkSettings(), clean(), connectApp(), connectedApp() (+12 more)

### Community 127 - "Community 127"
Cohesion: 0.21
Nodes (20): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+12 more)

### Community 128 - "Community 128"
Cohesion: 0.13
Nodes (21): balanceTable, calendarCard, CAPPED, dayCell(), inView(), isOff(), month, outCard (+13 more)

### Community 129 - "Community 129"
Cohesion: 0.28
Nodes (20): corrRoute(), expRoute(), handedOnFor(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem(), waitingItems() (+12 more)

### Community 130 - "Community 130"
Cohesion: 0.14
Nodes (18): ReportList(), RT3_GROUPS, find(), GROUP_DOM, INFO, PL1_NAV, POLICY_ICON, BY_REPORT_GROUP (+10 more)

### Community 131 - "Community 131"
Cohesion: 0.15
Nodes (17): GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick(), ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS (+9 more)

### Community 132 - "Community 132"
Cohesion: 0.10
Nodes (13): KIND_WORDS, EXIT_STATUS, PLAN_STATUS, SALARY_CATEGORY, SALARY_REASONS, APP_STATE, dateFilters, daysBetween() (+5 more)

### Community 133 - "Community 133"
Cohesion: 0.20
Nodes (19): onPanel(), scorecardsDue(), box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS (+11 more)

### Community 134 - "Community 134"
Cohesion: 0.23
Nodes (18): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+10 more)

### Community 135 - "Community 135"
Cohesion: 0.19
Nodes (15): COMPANY, companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage() (+7 more)

### Community 136 - "Community 136"
Cohesion: 0.19
Nodes (18): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+10 more)

### Community 137 - "Community 137"
Cohesion: 0.22
Nodes (17): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+9 more)

### Community 138 - "Community 138"
Cohesion: 0.28
Nodes (17): active(), BELL_MODES, bellMode(), bellOn(), companyOn(), eventOf(), eventsFor(), fail() (+9 more)

### Community 139 - "Community 139"
Cohesion: 0.24
Nodes (16): useTableFilters(), activeCount(), applyFilters(), cellText(), chipsOf(), cleanState(), dmy(), filterable() (+8 more)

### Community 140 - "Community 140"
Cohesion: 0.15
Nodes (15): ANNOUNCEMENTS, attentionItems(), dashPlan(), dashTiles(), dueTasks(), LISTS, num(), plural() (+7 more)

### Community 141 - "Community 141"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 142 - "Community 142"
Cohesion: 0.14
Nodes (15): text(), ALWAYS_SENSITIVE, CHECKLIST_KEYS, DETAILS_MAX, detailsCheck(), NOTE_MAX, PRIVILEGED_ROLES, SLA_DEFAULTS (+7 more)

### Community 143 - "Community 143"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 144 - "Community 144"
Cohesion: 0.22
Nodes (14): cityList(), copy(), EXPENSE_DEFAULTS, expenseSettings(), fail(), mayChangeExpenseSettings(), MODE_WORDS, RANGES (+6 more)

### Community 145 - "Community 145"
Cohesion: 0.26
Nodes (14): cellText(), COLUMNS, csvText(), downloadCsv(), exportStatsAsCsv(), exportTableAsCsv(), isDataColumn(), isHidden() (+6 more)

### Community 146 - "Community 146"
Cohesion: 0.29
Nodes (13): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+5 more)

### Community 147 - "Community 147"
Cohesion: 0.31
Nodes (12): fail(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem(), allUnlockRequests(), closeUnlockRequest() (+4 more)

### Community 148 - "Community 148"
Cohesion: 0.22
Nodes (13): LIST_KEYS, listLabel(), maySeedPack(), bare(), buildSeedPack(), checkSeedPack(), countsOf(), DROP (+5 more)

### Community 149 - "Community 149"
Cohesion: 0.37
Nodes (13): applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope(), openPositions(), SENT (+5 more)

### Community 150 - "Community 150"
Cohesion: 0.26
Nodes (12): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, read(), setWide(), storedChoice() (+4 more)

### Community 151 - "Community 151"
Cohesion: 0.35
Nodes (12): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+4 more)

### Community 152 - "Community 152"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 153 - "Community 153"
Cohesion: 0.18
Nodes (9): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DONE_IS_APPROVED, ICON, MAP, MODULE_LABEL (+1 more)

### Community 154 - "Community 154"
Cohesion: 0.36
Nodes (10): Hit(), results(), SEARCH_ICON, SearchBox(), GROUPS, active(), addRecentSearch(), clearRecentSearches() (+2 more)

### Community 155 - "Community 155"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 156 - "Community 156"
Cohesion: 0.42
Nodes (9): clean(), draw(), pairs(), readSheet(), sheetPdf(), visible(), copyLine(), officeToday() (+1 more)

### Community 157 - "Community 157"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 158 - "Community 158"
Cohesion: 0.47
Nodes (9): active(), copy(), deleteView(), fail(), MAX_NAME, read(), reportOf(), saveView() (+1 more)

### Community 159 - "Community 159"
Cohesion: 0.44
Nodes (8): ColumnsButton(), ExportMenu(), Field(), FiltersButton(), FORMATS, Icon(), usePop(), fLabel()

### Community 160 - "Community 160"
Cohesion: 0.33
Nodes (8): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), state, useChat()

### Community 161 - "Community 161"
Cohesion: 0.39
Nodes (7): CHAIN_STAGES, createChain(), holds(), managerCanDecide(), refusal(), isActive(), routeWords()

### Community 162 - "Community 162"
Cohesion: 0.47
Nodes (5): routeAccess(), ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage()

### Community 163 - "Community 163"
Cohesion: 0.40
Nodes (5): CD1_ITEMS, CD1_PAGES, isCd1Page(), mayOpenCd1Page(), signedIn()

### Community 164 - "Community 164"
Cohesion: 0.40
Nodes (5): HD1_ITEMS, HD1_PAGES, isHd1Page(), mayOpenHd1Page(), signedIn()

### Community 165 - "Community 165"
Cohesion: 0.40
Nodes (5): isOx1Page(), mayOpenOx1Page(), OX1_ITEMS, OX1_PAGES, signedIn()

### Community 166 - "Community 166"
Cohesion: 0.33
Nodes (3): INTER_BOLD, INTER_REGULAR, loadPdf()

### Community 167 - "Community 167"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 168 - "Community 168"
Cohesion: 0.53
Nodes (5): allMail(), empty(), links, queueMail(), read()

### Community 169 - "Community 169"
Cohesion: 0.50
Nodes (4): isTaskPage(), mayOpenTaskPage(), TASK_ITEMS, TASK_PAGES

### Community 170 - "Community 170"
Cohesion: 0.70
Nodes (4): fail(), mayChangeNovaSettings(), novaVoiceEnabled(), setNovaVoice()

### Community 173 - "Community 173"
Cohesion: 1.00
Nodes (3): closeAllDropdowns(), initDropdowns(), triggerOf()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1483 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 6` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 29`, `Community 30`, `Community 32`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 56`, `Community 57`, `Community 58`, `Community 60`, `Community 61`, `Community 63`, `Community 64`, `Community 66`, `Community 67`, `Community 68`, `Community 70`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 84`, `Community 86`, `Community 87`, `Community 88`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 95`, `Community 96`, `Community 97`, `Community 99`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 107`, `Community 109`, `Community 110`, `Community 111`, `Community 113`, `Community 114`, `Community 116`, `Community 118`, `Community 119`, `Community 120`, `Community 123`, `Community 124`, `Community 125`, `Community 126`, `Community 127`, `Community 128`, `Community 129`, `Community 132`, `Community 133`, `Community 134`, `Community 138`, `Community 144`, `Community 146`, `Community 147`, `Community 154`, `Community 155`, `Community 158`, `Community 161`, `Community 170`?**
  _High betweenness centrality (0.132) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.027699530516431925 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 1` to `Community 0`, `Community 2`, `Community 3`, `Community 4`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 141`, `Community 13`, `Community 14`, `Community 135`, `Community 18`, `Community 19`, `Community 21`, `Community 22`, `Community 24`, `Community 154`, `Community 36`, `Community 37`, `Community 46`, `Community 50`, `Community 51`, `Community 52`, `Community 54`, `Community 57`, `Community 59`, `Community 72`, `Community 73`, `Community 88`, `Community 97`, `Community 105`, `Community 109`, `Community 112`, `Community 114`, `Community 120`?**
  _High betweenness centrality (0.044) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.040892193308550186 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 4` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 128`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 140`, `Community 141`, `Community 13`, `Community 14`, `Community 16`, `Community 17`, `Community 18`, `Community 12`, `Community 20`, `Community 21`, `Community 22`, `Community 15`, `Community 24`, `Community 26`, `Community 28`, `Community 30`, `Community 36`, `Community 37`, `Community 38`, `Community 51`, `Community 54`, `Community 57`, `Community 68`, `Community 76`, `Community 77`, `Community 79`, `Community 83`, `Community 88`, `Community 105`, `Community 109`, `Community 114`, `Community 119`?**
  _High betweenness centrality (0.035) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.02156927478815891 - nodes in this community are weakly interconnected._