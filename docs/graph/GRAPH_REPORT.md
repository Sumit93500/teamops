# Graph Report - officeos  (2026-12-17)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8077 nodes · 42015 edges · 157 communities (154 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 625 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 564 edges
2. `getUser()` - 554 edges
3. `useData()` - 433 edges
4. `formatDay()` - 360 edges
5. `logEvent()` - 345 edges
6. `useToast()` - 332 edges
7. `bump()` - 319 edges
8. `Card()` - 306 edges
9. `pageUrl()` - 265 edges
10. `el()` - 261 edges

## Surprising Connections (you probably didn't know these)
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `monthYear()` --calls--> `monthName()`  [EXTRACTED]
  app/src/ui/leaveband.jsx → assets/js/ui/leave-view.js
- `people()` --calls--> `plural()`  [EXTRACTED]
  app/src/pages/SalaryStructure.jsx → assets/js/ui/leave-view.js
- `resetPayRules()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/pay-rules.js → app/src/shell/navFolds.js
- `catalogSettings()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/report-settings.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (157 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (233): assetWhat(), movementEvent(), assetName(), applyPermissions(), CHAIN, decideAssetRequest(), fulfilAssetRequest(), holdersOf() (+225 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (170): DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS, rangeFor() (+162 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (181): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+173 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (180): NO_DATA, FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace(), metres(), PLACE_ICON (+172 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (166): monthSpan(), chainEvents(), activityNodes(), CardTitle(), emptyRow(), flaggedSince(), HrDashboard(), ICONS (+158 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (150): leaveWhat(), asOld(), ASSET_VERB, assetApprovers(), assetOutcome(), balanceNodes(), barLook(), EmployeeDashboard() (+142 more)

### Community 6 - "Community 6"
Cohesion: 0.06
Nodes (134): Person(), Card(), Pill(), useData(), Content(), EXIT_TONE, ICON, LIVE (+126 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (120): EmptyState(), Segmented(), Application(), Content(), DONE, LIVE_OFFER, DOM, Interviews() (+112 more)

### Community 8 - "Community 8"
Cohesion: 0.04
Nodes (116): PAGE, ATTENDANCE_SOURCES, BUDGETS, CALENDAR, CANDIDATE, DIRECTORY, DOCUMENTS, ENGAGEMENT (+108 more)

### Community 9 - "Community 9"
Cohesion: 0.05
Nodes (123): askNova(), chipsFor(), confirmNova(), greetingFor(), PROVIDER, providerNote, byDue(), Content() (+115 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (118): ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT, emptyRow(), Icon(), ICONS, listText() (+110 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (117): allItems(), assetsFor(), clearError(), form, showError(), activeInput, addBtn, buildCard() (+109 more)

### Community 12 - "Community 12"
Cohesion: 0.06
Nodes (107): ADV_TONE, CLAIM_KINDS, ClaimExtras(), csv(), datesOf(), Flag(), STATE_TONE, today() (+99 more)

### Community 13 - "Community 13"
Cohesion: 0.04
Nodes (100): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), Kv(), CloseIcon(), DISCARD, focusables() (+92 more)

### Community 14 - "Community 14"
Cohesion: 0.04
Nodes (99): CATEGORIES, CATEGORY_KEYS, chainFor(), EXPENSE_POLICY, firstStage(), needsReceipt(), nextStage(), STAGES (+91 more)

### Community 15 - "Community 15"
Cohesion: 0.06
Nodes (86): NO_DATA, VISIT_FLOW, VISIT_LOCATION_FLOW, getVersion(), listeners, subscribe(), useVersion(), BudgetGrid() (+78 more)

### Community 16 - "Community 16"
Cohesion: 0.06
Nodes (92): shiftDayOf(), anotherSessionProblem(), checkInRefusal(), checkOutRefusal(), MODES, storedRecord(), checkInChoices(), checkInFrom() (+84 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (79): Badge(), Icon(), NotBuilt(), PersonCell(), Ring(), StatCard(), StatStrip(), Stepper() (+71 more)

### Community 18 - "Community 18"
Cohesion: 0.06
Nodes (79): tabTitle(), signOutNow(), About(), Content(), Details(), plural(), Appearance(), Gallery() (+71 more)

### Community 19 - "Community 19"
Cohesion: 0.04
Nodes (81): NotPorted(), AttendanceRequests(), newest(), oldest(), read(), when(), BulkAttendance(), IDS (+73 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (73): decider(), approve(), submit(), ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES (+65 more)

### Community 21 - "Community 21"
Cohesion: 0.05
Nodes (84): balanceRows(), defaultMonth(), Holidays(), holidaysOf(), Icon(), overWarning(), pad(), Calendar() (+76 more)

### Community 22 - "Community 22"
Cohesion: 0.09
Nodes (85): bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), GoalStatus(), HEALTH_DOM (+77 more)

### Community 23 - "Community 23"
Cohesion: 0.08
Nodes (82): applyCorrection(), asOpened(), attendance, byName(), chain, checkAgainstRecord(), checkIn(), checkInPlan() (+74 more)

### Community 24 - "Community 24"
Cohesion: 0.07
Nodes (77): monthlyRuns(), ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+69 more)

### Community 25 - "Community 25"
Cohesion: 0.09
Nodes (79): change(), recordSettlementRecoveries(), setRecoveryLimit(), setRecoveryPlan(), skipMonth(), stopRecovery(), hrRoute(), logEvent() (+71 more)

### Community 26 - "Community 26"
Cohesion: 0.07
Nodes (78): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+70 more)

### Community 27 - "Community 27"
Cohesion: 0.07
Nodes (73): audiencePeople(), saveEvent(), box, DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN (+65 more)

### Community 28 - "Community 28"
Cohesion: 0.05
Nodes (60): COMPANY, companyInitial(), PRODUCT, signInAs(), refreshPrefs(), waitingCount(), clearError(), DEMO_USERS (+52 more)

### Community 29 - "Community 29"
Cohesion: 0.07
Nodes (71): recordsStart(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightCheckOutJudge(), nightFixHours(), nightFixWindow(), resetNightFix(), setNightFixHours() (+63 more)

### Community 30 - "Community 30"
Cohesion: 0.13
Nodes (73): overridesOf(), permissionsOf(), active(), addComment(), addRequest(), adminCount(), approveRequest(), assigneeOnly() (+65 more)

### Community 31 - "Community 31"
Cohesion: 0.06
Nodes (57): ISSUES, employmentState(), anyDate(), ASSET_COLUMNS, assetApplyRow(), ASSETS_FORM, byName(), categoryOf() (+49 more)

### Community 32 - "Community 32"
Cohesion: 0.07
Nodes (69): FIX_IDS, FIX_TONE, fixView(), lastNote(), RequestRow(), SC_IDS, SHIFT_TONE, shiftView() (+61 more)

### Community 33 - "Community 33"
Cohesion: 0.09
Nodes (67): bytesOf(), capital(), MyTickets(), PRIORITY_TONE, STATUS_TONE, Suggestions(), Words(), active() (+59 more)

### Community 34 - "Community 34"
Cohesion: 0.09
Nodes (67): Content(), CountForm(), FundCard(), PettyCash(), STATUS, today(), TOP, TOPUP_FLOW (+59 more)

### Community 35 - "Community 35"
Cohesion: 0.10
Nodes (65): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+57 more)

### Community 36 - "Community 36"
Cohesion: 0.09
Nodes (62): Content(), ICON, PayrollInputs(), TABS, advancePast(), EligibleDialog(), FormDialog(), ICON (+54 more)

### Community 37 - "Community 37"
Cohesion: 0.11
Nodes (66): active(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetsNotReturned(), assignmentHistory(), assignmentsOf() (+58 more)

### Community 38 - "Community 38"
Cohesion: 0.06
Nodes (64): activity, ACTIVITY_SOURCES, activityMeta, APPROVAL_TEXT, approvalsCard, chainEvents(), chart, deptSelect (+56 more)

### Community 39 - "Community 39"
Cohesion: 0.07
Nodes (58): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+50 more)

### Community 40 - "Community 40"
Cohesion: 0.08
Nodes (58): blank(), DelegationCard(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf(), range() (+50 more)

### Community 41 - "Community 41"
Cohesion: 0.09
Nodes (58): Content(), issuedOn(), IssueForm(), Letters(), VoidForm(), LetterPaper(), usePrintLetter(), companyName() (+50 more)

### Community 42 - "Community 42"
Cohesion: 0.09
Nodes (58): viewOf(), FIELD, bankFromIfsc(), IFSC_BANKS, hasPermission(), active(), BANK_KEYS, bankTogether() (+50 more)

### Community 43 - "Community 43"
Cohesion: 0.11
Nodes (59): LAST, ResignationCard(), TONE, assetsHeldBy(), applyDueExits(), clean(), close(), completeExit() (+51 more)

### Community 44 - "Community 44"
Cohesion: 0.10
Nodes (59): decidesRoute(), activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow() (+51 more)

### Community 45 - "Community 45"
Cohesion: 0.10
Nodes (60): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+52 more)

### Community 46 - "Community 46"
Cohesion: 0.06
Nodes (55): ASSET_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW, PROFILE_FLOW (+47 more)

### Community 47 - "Community 47"
Cohesion: 0.06
Nodes (53): CORRECTION_FLOW, ASIDE, byId(), decidedAt(), recordedTime(), Regularization(), row(), tabRequests() (+45 more)

### Community 48 - "Community 48"
Cohesion: 0.11
Nodes (57): noteEscalatedDecision(), flagSessions(), isHomeEligible(), mayManagePlaces(), coordsProblem(), active(), allPlaceChanges(), armedFor() (+49 more)

### Community 49 - "Community 49"
Cohesion: 0.09
Nodes (54): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+46 more)

### Community 50 - "Community 50"
Cohesion: 0.09
Nodes (25): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+17 more)

### Community 51 - "Community 51"
Cohesion: 0.07
Nodes (54): addAsset(), assetFields(), defaultsIn(), depFields(), setDepreciationDefault(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES (+46 more)

### Community 52 - "Community 52"
Cohesion: 0.09
Nodes (52): itItem(), ox1Waiting(), shiftItem(), waitingFor(), planTaskItem(), activeUser(), box(), changeTask() (+44 more)

### Community 53 - "Community 53"
Cohesion: 0.06
Nodes (47): Content(), FAQ, Help(), helpFor(), ANNOUNCEMENTS, COMPLETE_DETAILS, EXPORT_DATA, EXPORT_PAY (+39 more)

### Community 54 - "Community 54"
Cohesion: 0.08
Nodes (47): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+39 more)

### Community 55 - "Community 55"
Cohesion: 0.12
Nodes (49): employmentPeriod(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit() (+41 more)

### Community 56 - "Community 56"
Cohesion: 0.14
Nodes (46): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+38 more)

### Community 57 - "Community 57"
Cohesion: 0.09
Nodes (46): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+38 more)

### Community 58 - "Community 58"
Cohesion: 0.12
Nodes (46): KIND_DOM, VIEWS, companyValues(), ABOUT_MAX, active(), askForFeedback(), box, colleagues() (+38 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (45): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+37 more)

### Community 60 - "Community 60"
Cohesion: 0.08
Nodes (45): BAND_NAME, bandChange(), bandText(), days(), describePolicy(), Explain(), monthYear(), NAME (+37 more)

### Community 61 - "Community 61"
Cohesion: 0.12
Nodes (46): CADENCE_OPTIONS, NEXT_DAYS, TONE, save(), active(), addAction(), addAgenda(), AHEAD_MAX (+38 more)

### Community 62 - "Community 62"
Cohesion: 0.10
Nodes (43): advanceSource(), heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue(), PLAN_MONTHS_DEFAULT, PLAN_MONTHS_MAX (+35 more)

### Community 63 - "Community 63"
Cohesion: 0.12
Nodes (44): byTime(), calendarInterviews(), cardOf(), cardView(), endTime(), hasBegun(), interviewsFor(), interviewsOf() (+36 more)

### Community 64 - "Community 64"
Cohesion: 0.10
Nodes (42): alertText(), approverNames(), B(), checks(), dayOf(), DONE, monthLabel(), Months() (+34 more)

### Community 65 - "Community 65"
Cohesion: 0.06
Nodes (40): EMPTY, Form(), ItNew(), permWords(), PERSONAL, TYPE_HELP, activePeople(), ALL_LOCATION_PERMISSIONS (+32 more)

### Community 66 - "Community 66"
Cohesion: 0.06
Nodes (43): BELL_SELECTOR, BellCounts(), bellListeners, Card(), CardHost(), cardState(), CHAIN_STAGE, closeBellPanel() (+35 more)

### Community 67 - "Community 67"
Cohesion: 0.14
Nodes (44): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+36 more)

### Community 68 - "Community 68"
Cohesion: 0.09
Nodes (41): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), resetCompOff(), store (+33 more)

### Community 69 - "Community 69"
Cohesion: 0.12
Nodes (43): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays(), box() (+35 more)

### Community 70 - "Community 70"
Cohesion: 0.11
Nodes (41): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+33 more)

### Community 71 - "Community 71"
Cohesion: 0.11
Nodes (40): registerBox, sample(), SAMPLE_AT(), date(), qtyHundredths(), text(), addDays(), buildImport() (+32 more)

### Community 72 - "Community 72"
Cohesion: 0.14
Nodes (38): AttendanceSources(), Content(), ImportDialog(), KIND_WORDS, plural(), SourceDialog(), active(), addSource() (+30 more)

### Community 73 - "Community 73"
Cohesion: 0.13
Nodes (38): preview(), monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain() (+30 more)

### Community 74 - "Community 74"
Cohesion: 0.11
Nodes (37): cell(), Run(), applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope() (+29 more)

### Community 75 - "Community 75"
Cohesion: 0.13
Nodes (37): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, cancelEvent() (+29 more)

### Community 76 - "Community 76"
Cohesion: 0.15
Nodes (39): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+31 more)

### Community 77 - "Community 77"
Cohesion: 0.12
Nodes (36): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+28 more)

### Community 78 - "Community 78"
Cohesion: 0.16
Nodes (36): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), shiftLossOfPay(), taxedOf(), taxOn() (+28 more)

### Community 79 - "Community 79"
Cohesion: 0.12
Nodes (34): isMonth(), BOXES, coveredBy(), payBox(), peopleOf(), approvedRun(), bankOf(), csvOf() (+26 more)

### Community 80 - "Community 80"
Cohesion: 0.20
Nodes (37): check(), checkPerson(), moveStage(), change(), check(), checkCard(), log(), recordOutcome() (+29 more)

### Community 81 - "Community 81"
Cohesion: 0.10
Nodes (32): datesOf(), LIVE, personName(), PLACE_FLOW, placeDetails(), placeRows(), PlaceSettingsCard(), REVIEW_FLOW (+24 more)

### Community 82 - "Community 82"
Cohesion: 0.10
Nodes (35): BellReminders(), active(), copy(), dateOf(), dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+27 more)

### Community 83 - "Community 83"
Cohesion: 0.13
Nodes (33): proposalDecidersFor(), allRows, buildRow(), changeButtons(), changesAtOnce(), closeIcon(), currentRows(), editBlocked() (+25 more)

### Community 84 - "Community 84"
Cohesion: 0.17
Nodes (34): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), cleanPeople() (+26 more)

### Community 85 - "Community 85"
Cohesion: 0.09
Nodes (34): calendarCard, cancelRequest(), cellLook(), clearErrors(), field(), FIELDS, fillMonths(), fixableIssue() (+26 more)

### Community 86 - "Community 86"
Cohesion: 0.13
Nodes (29): Directory(), NONE, PersonCard(), BLANK_COURSE, CAT_DOM, Catalogue(), Content(), meta() (+21 more)

### Community 87 - "Community 87"
Cohesion: 0.14
Nodes (31): Attachment(), DocFile(), PhotoEditor(), getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX (+23 more)

### Community 88 - "Community 88"
Cohesion: 0.20
Nodes (32): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+24 more)

### Community 89 - "Community 89"
Cohesion: 0.14
Nodes (32): ACCURACY_LIMIT_M, active(), allLocationChanges(), answer(), applyChange(), blank(), cancelLocationChange(), changes (+24 more)

### Community 90 - "Community 90"
Cohesion: 0.09
Nodes (33): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+25 more)

### Community 91 - "Community 91"
Cohesion: 0.09
Nodes (27): initialsOf(), Content(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural() (+19 more)

### Community 92 - "Community 92"
Cohesion: 0.13
Nodes (31): n(), perfNews(), perfNewsCount(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box() (+23 more)

### Community 93 - "Community 93"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 94 - "Community 94"
Cohesion: 0.08
Nodes (21): allEvents(), createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay(), SEEDED, DEPARTMENTS (+13 more)

### Community 95 - "Community 95"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 96 - "Community 96"
Cohesion: 0.13
Nodes (29): ALLOWED, applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS, DENSITIES (+21 more)

### Community 97 - "Community 97"
Cohesion: 0.12
Nodes (26): approvalChainFor(), buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 98 - "Community 98"
Cohesion: 0.14
Nodes (25): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), ClaimExpense(), EXTRA_ID (+17 more)

### Community 99 - "Community 99"
Cohesion: 0.14
Nodes (23): ApprovalWorkflows(), changeWords(), Content(), days(), value(), Content(), NovaSettings(), Settings() (+15 more)

### Community 100 - "Community 100"
Cohesion: 0.11
Nodes (28): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+20 more)

### Community 101 - "Community 101"
Cohesion: 0.15
Nodes (28): badgeOf(), Reason(), figuresOf(), lopOf(), parts(), runRows(), slipsFor(), slipTotals() (+20 more)

### Community 102 - "Community 102"
Cohesion: 0.15
Nodes (26): AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf(), LinkPage(), Login() (+18 more)

### Community 103 - "Community 103"
Cohesion: 0.17
Nodes (28): mayRecordOutcome(), CTC_MAX, deptName(), JOINER_STATE, joinerDrafts(), joinerPrefill(), joinerView(), linkJoiner() (+20 more)

### Community 104 - "Community 104"
Cohesion: 0.18
Nodes (26): Content(), GroupNames(), ReportCatalog(), whoWords(), active(), CATALOG_KINDS, catalogFor(), catalogGroups() (+18 more)

### Community 105 - "Community 105"
Cohesion: 0.14
Nodes (28): APPROVAL_KINDS, FIXED_KINDS, HR_KINDS, KIND_INFO, KIND_WORDS, SLA_DEFAULTS, active(), copy() (+20 more)

### Community 106 - "Community 106"
Cohesion: 0.15
Nodes (28): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), GENERAL_ID, hours() (+20 more)

### Community 107 - "Community 107"
Cohesion: 0.17
Nodes (27): sentDay(), localDay(), active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows() (+19 more)

### Community 108 - "Community 108"
Cohesion: 0.13
Nodes (26): initialsFrom(), TEAM_ATTENDANCE, TONE_DOM, AnnouncementsCard(), Attention(), clock12(), DashFrame(), firstName() (+18 more)

### Community 109 - "Community 109"
Cohesion: 0.13
Nodes (26): STAGE_NAME, card(), bellItem(), buildCard(), buildPanel(), cardOpener(), CHAIN_STAGE, closeApprovalCard() (+18 more)

### Community 110 - "Community 110"
Cohesion: 0.20
Nodes (27): active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals(), fail() (+19 more)

### Community 111 - "Community 111"
Cohesion: 0.15
Nodes (27): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), closeCycle(), COMPETENCY_MAX (+19 more)

### Community 112 - "Community 112"
Cohesion: 0.15
Nodes (27): addRow(), application(), candidateFor(), candidatesFor(), duplicatesOf(), ENDED, linkOpening(), LIVE_OFFER (+19 more)

### Community 113 - "Community 113"
Cohesion: 0.14
Nodes (27): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), resetCompanyProfile(), resetCredentials() (+19 more)

### Community 114 - "Community 114"
Cohesion: 0.16
Nodes (22): load(), empty(), eventsFor(), read(), allMail(), empty(), links, read() (+14 more)

### Community 115 - "Community 115"
Cohesion: 0.21
Nodes (26): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+18 more)

### Community 116 - "Community 116"
Cohesion: 0.19
Nodes (25): AreaChart(), AreaPlot, BarChart(), BarPlot, DonutChart(), DonutPlot, fillLegend(), Frame() (+17 more)

### Community 117 - "Community 117"
Cohesion: 0.17
Nodes (25): BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField, PRIMARY (+17 more)

### Community 118 - "Community 118"
Cohesion: 0.24
Nodes (25): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+17 more)

### Community 119 - "Community 119"
Cohesion: 0.19
Nodes (23): KnowledgeBase(), active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox() (+15 more)

### Community 120 - "Community 120"
Cohesion: 0.25
Nodes (22): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), nameOf(), routeOfItem(), waitingItems() (+14 more)

### Community 121 - "Community 121"
Cohesion: 0.22
Nodes (20): movedUpNotices(), paymentUrl(), payNews(), settlementUrl(), setPref(), usePrefs(), recNews(), SearchOpener() (+12 more)

### Community 122 - "Community 122"
Cohesion: 0.15
Nodes (16): ChangePassword(), Password(), GROUPS, Holder(), matrixGroups(), RoleEditor(), ROLES_LIST, Tick() (+8 more)

### Community 123 - "Community 123"
Cohesion: 0.16
Nodes (21): BUDGET_MAX, check(), decidedBy(), decidedRequisitions(), deptName(), DESCRIPTION_MAX, designationChoices(), leaverChoices() (+13 more)

### Community 124 - "Community 124"
Cohesion: 0.13
Nodes (21): balanceTable, calendarCard, CAPPED, dayCell(), inView(), isOff(), month, outCard (+13 more)

### Community 125 - "Community 125"
Cohesion: 0.16
Nodes (20): ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent(), KINDS (+12 more)

### Community 126 - "Community 126"
Cohesion: 0.23
Nodes (18): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+10 more)

### Community 127 - "Community 127"
Cohesion: 0.15
Nodes (7): CountUp(), motionMs(), motionOn(), partway(), useExit(), initScrollHints(), ToastProvider()

### Community 128 - "Community 128"
Cohesion: 0.21
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 129 - "Community 129"
Cohesion: 0.23
Nodes (15): colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, AreaPlot(), axisNumber(), BarPlot() (+7 more)

### Community 130 - "Community 130"
Cohesion: 0.22
Nodes (17): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+9 more)

### Community 131 - "Community 131"
Cohesion: 0.16
Nodes (12): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+4 more)

### Community 132 - "Community 132"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 133 - "Community 133"
Cohesion: 0.27
Nodes (16): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+8 more)

### Community 134 - "Community 134"
Cohesion: 0.29
Nodes (16): active(), BELL_MODES, bellMode(), companyOn(), eventOf(), eventsFor(), fail(), mayManageNotifications() (+8 more)

### Community 135 - "Community 135"
Cohesion: 0.16
Nodes (15): ASSET_CATEGORIES, at(), CONDITIONS, copy(), DEFAULT_ASSETS, DEFAULT_ITEMS, DEFAULT_MOVEMENTS, DEFAULT_VENDORS (+7 more)

### Community 136 - "Community 136"
Cohesion: 0.19
Nodes (15): ATTENDANCE_RULES, alertText(), approverNames(), askedMonth, dayOf(), monthLabel(), renderApproval(), renderHeader() (+7 more)

### Community 137 - "Community 137"
Cohesion: 0.16
Nodes (13): EMPLOYMENT_TYPES, bad(), byName(), COLUMNS, context(), EMPLOYEES_FORM, example(), lower() (+5 more)

### Community 138 - "Community 138"
Cohesion: 0.21
Nodes (14): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+6 more)

### Community 139 - "Community 139"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 140 - "Community 140"
Cohesion: 0.24
Nodes (14): CAP(), DAY_STATUS, DURATION, hours2(), iso(), monthsIn(), otColumns(), overlaps() (+6 more)

### Community 141 - "Community 141"
Cohesion: 0.20
Nodes (13): taskPage(), EXIT_FLOW, exitDetails(), exitItem(), exitRows(), lastDay(), PENDING, taskLink() (+5 more)

### Community 142 - "Community 142"
Cohesion: 0.22
Nodes (10): duration(), FLAG_WORDS, PLACE_TYPES, TYPE_DOM, TYPE_ICON, TYPE_WORDS, make(), ORD (+2 more)

### Community 143 - "Community 143"
Cohesion: 0.35
Nodes (12): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+4 more)

### Community 144 - "Community 144"
Cohesion: 0.18
Nodes (12): BONUS_MAX, CLOSED_LABELS, DEFAULT_CRITERIA, LEVELS, MAX_CRITERIA, number(), problem(), RETENTION (+4 more)

### Community 145 - "Community 145"
Cohesion: 0.38
Nodes (10): allIds(), initialOpen(), Mark(), Node(), OrgChart(), byName(), MAX_LEVELS, orgChart() (+2 more)

### Community 146 - "Community 146"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 147 - "Community 147"
Cohesion: 0.31
Nodes (10): subscribePrefs(), apply(), listeners, NAV_KEY, read(), storedChoice(), subscribe(), useNavWide() (+2 more)

### Community 148 - "Community 148"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 149 - "Community 149"
Cohesion: 0.36
Nodes (9): COMPANY_LIMITS, copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox(), SEED (+1 more)

### Community 150 - "Community 150"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 151 - "Community 151"
Cohesion: 0.39
Nodes (7): CATEGORIES, IT_STATUS, PRIORITIES, RequestAssetDialog(), RequestReturnDialog(), Shell(), useAsk()

### Community 152 - "Community 152"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 153 - "Community 153"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

## Knowledge Gaps
- **2 isolated node(s):** `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1338 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 45` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 29`, `Community 30`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 52`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 79`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 94`, `Community 95`, `Community 97`, `Community 98`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 105`, `Community 106`, `Community 107`, `Community 108`, `Community 110`, `Community 111`, `Community 114`, `Community 115`, `Community 117`, `Community 118`, `Community 119`, `Community 120`, `Community 121`, `Community 124`, `Community 126`, `Community 131`, `Community 132`, `Community 133`, `Community 134`, `Community 136`, `Community 138`, `Community 149`?**
  _High betweenness centrality (0.117) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180` to the rest of the system?**
  _2 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.01892630262335012 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 2` to `Community 1`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 9`, `Community 10`, `Community 12`, `Community 13`, `Community 15`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 145`, `Community 22`, `Community 151`, `Community 24`, `Community 28`, `Community 32`, `Community 33`, `Community 34`, `Community 36`, `Community 39`, `Community 40`, `Community 41`, `Community 43`, `Community 46`, `Community 47`, `Community 53`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 61`, `Community 65`, `Community 70`, `Community 72`, `Community 73`, `Community 74`, `Community 81`, `Community 86`, `Community 87`, `Community 91`, `Community 96`, `Community 98`, `Community 99`, `Community 101`, `Community 102`, `Community 104`, `Community 108`, `Community 117`, `Community 119`, `Community 121`, `Community 122`?**
  _High betweenness centrality (0.042) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.04135678391959799 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 15` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 136`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 141`, `Community 14`, `Community 17`, `Community 18`, `Community 19`, `Community 21`, `Community 22`, `Community 24`, `Community 32`, `Community 33`, `Community 34`, `Community 36`, `Community 38`, `Community 40`, `Community 43`, `Community 46`, `Community 47`, `Community 53`, `Community 54`, `Community 56`, `Community 57`, `Community 59`, `Community 60`, `Community 64`, `Community 66`, `Community 70`, `Community 72`, `Community 73`, `Community 74`, `Community 81`, `Community 83`, `Community 85`, `Community 86`, `Community 99`, `Community 101`, `Community 102`, `Community 104`, `Community 108`, `Community 109`, `Community 116`, `Community 119`, `Community 121`, `Community 124`?**
  _High betweenness centrality (0.041) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.04884491867813115 - nodes in this community are weakly interconnected._