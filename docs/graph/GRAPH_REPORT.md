# Graph Report - officeos  (2026-12-30)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9331 nodes · 47507 edges · 165 communities (162 shown, 3 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 693 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 619 edges
2. `getUser()` - 606 edges
3. `useData()` - 483 edges
4. `logEvent()` - 401 edges
5. `formatDay()` - 385 edges
6. `useToast()` - 359 edges
7. `bump()` - 347 edges
8. `Card()` - 323 edges
9. `pageUrl()` - 304 edges
10. `save()` - 281 edges

## Surprising Connections (you probably didn't know these)
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `Run()` --indirect_call--> `approveRunWithSnapshot()`  [INFERRED]
  app/src/pages/PayrollRun.jsx → assets/js/data/pay-runs.js
- `Run()` --indirect_call--> `prepareRunWithSnapshot()`  [INFERRED]
  app/src/pages/PayrollRun.jsx → assets/js/data/pay-runs.js
- `monthYear()` --calls--> `monthName()`  [EXTRACTED]
  app/src/ui/leaveband.jsx → assets/js/ui/leave-view.js
- `addSource()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/attendance-sources.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/ui/tally-import.jsx -> app/src/ui/tally.jsx -> app/src/ui/tally-import.jsx`
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (165 total, 3 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (278): assetWhat(), movementEvent(), applyPermissions(), CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), holdersOf() (+270 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (198): CHIP_ARROW, EmptyState(), NO_DATA, DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect() (+190 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (208): DeltaChip(), Icon(), Ring(), Spark(), StatCard(), StatStrip(), ChartCard(), HeatGrid() (+200 more)

### Community 3 - "Community 3"
Cohesion: 0.04
Nodes (198): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+190 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (178): Badge(), NotBuilt(), PersonCell(), Stepper(), StatusPill(), statusRank(), decisionNotices(), IT_TAB (+170 more)

### Community 5 - "Community 5"
Cohesion: 0.04
Nodes (151): Segmented(), Engagement(), TABS, Mine(), monthWords(), Praise(), Recognition(), Wall() (+143 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (148): ASSET_FLOW, CORRECTION_FLOW, decider(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, noteFree() (+140 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (145): OVERRIDE_FLOW, statusPillEl(), buildRow(), claimItems(), leaveRow(), ASIDE, byId(), decidedAt() (+137 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (118): HeroCard(), signOutNow(), NotPorted(), clearNovaChat(), About(), AboutThisApp(), Content(), Details() (+110 more)

### Community 9 - "Community 9"
Cohesion: 0.06
Nodes (127): Card(), Pill(), useData(), Referrals(), CountDots(), CYCLE_TONE, Cycles(), Mine() (+119 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (123): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), withNewEngine(), monthlyRuns(), alertText() (+115 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (125): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+117 more)

### Community 12 - "Community 12"
Cohesion: 0.07
Nodes (123): itDeskNumbers(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf() (+115 more)

### Community 13 - "Community 13"
Cohesion: 0.03
Nodes (107): routeAccess(), ATT_REQUESTS, BUDGETS, IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK (+99 more)

### Community 14 - "Community 14"
Cohesion: 0.03
Nodes (119): headcountByDepartment(), clearError(), form, showError(), activeInput, addBtn, buildCard(), clearError() (+111 more)

### Community 15 - "Community 15"
Cohesion: 0.06
Nodes (114): ox1Waiting(), RKEY(), planTaskItem(), LAST, ResignationCard(), TONE, withdrawalOutcome(), people() (+106 more)

### Community 16 - "Community 16"
Cohesion: 0.03
Nodes (109): asOld(), assetApprovers(), assetName(), balanceOf(), EmployeeDashboard(), emptyNote(), hoursPoint(), ICONS (+101 more)

### Community 17 - "Community 17"
Cohesion: 0.06
Nodes (110): advanceSource(), change(), heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue(), PLAN_MONTHS_DEFAULT (+102 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (110): ADV_TONE, advanceItem(), advanceRows(), AdvancesTab(), CLAIM_KINDS, csv(), datesOf(), MoneyForm() (+102 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (110): CHAIN_STAGES, skippedEntry(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened(), attendance, byName() (+102 more)

### Community 20 - "Community 20"
Cohesion: 0.04
Nodes (104): DEDUCTIONS, ICONS, people(), returnToFile(), SLABS, TaxDeductions(), annualTax(), computePay() (+96 more)

### Community 21 - "Community 21"
Cohesion: 0.04
Nodes (100): KEY(), remove(), save(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), deleteEvent() (+92 more)

### Community 22 - "Community 22"
Cohesion: 0.05
Nodes (102): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+94 more)

### Community 23 - "Community 23"
Cohesion: 0.05
Nodes (98): ClaimExpense(), EXTRA_ID, FIELD_ID, TAB_KEYS, blankExtras(), ClaimExtras(), daysText(), dayText() (+90 more)

### Community 24 - "Community 24"
Cohesion: 0.06
Nodes (96): paymentUrl(), payNews(), Manage(), SETTLEMENT, EncashCard(), GratuityYearsCard(), hrRoute(), S (+88 more)

### Community 25 - "Community 25"
Cohesion: 0.06
Nodes (95): datesOf(), extraOfficesStart(), LIVE, MyPlacesCard(), personName(), PLACE_FLOW, placeRows(), point() (+87 more)

### Community 26 - "Community 26"
Cohesion: 0.05
Nodes (92): corrRoute(), expRoute(), handedOnFor(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem(), sentDay() (+84 more)

### Community 27 - "Community 27"
Cohesion: 0.05
Nodes (87): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+79 more)

### Community 28 - "Community 28"
Cohesion: 0.08
Nodes (81): Content(), ICON, PayrollInputs(), piTab(), TABS, AnswerDialog(), Content(), FLOW (+73 more)

### Community 29 - "Community 29"
Cohesion: 0.04
Nodes (89): Reason(), Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS (+81 more)

### Community 30 - "Community 30"
Cohesion: 0.04
Nodes (72): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+64 more)

### Community 31 - "Community 31"
Cohesion: 0.06
Nodes (86): dayProblem(), recordsStart(), correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightFixHours(), nightFixWindow(), resetNightFix() (+78 more)

### Community 32 - "Community 32"
Cohesion: 0.06
Nodes (89): createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay(), employmentPeriod(), employmentState(), isEmployedOn() (+81 more)

### Community 33 - "Community 33"
Cohesion: 0.06
Nodes (76): actionWords(), Countdown(), NoticeCard(), NoticeCell(), NoticeKv(), NoticeLine(), reasonField, STATE_TONE (+68 more)

### Community 34 - "Community 34"
Cohesion: 0.08
Nodes (84): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+76 more)

### Community 35 - "Community 35"
Cohesion: 0.05
Nodes (74): Tabs(), RequestTable(), Content(), ItRequest(), NEXT, payloadRows(), BLANK_COURSE, CAT_DOM (+66 more)

### Community 36 - "Community 36"
Cohesion: 0.05
Nodes (74): ConfirmContext, ConfirmDialog(), ConfirmProvider(), useConfirm(), Kv(), CloseIcon(), DISCARD, focusables() (+66 more)

### Community 37 - "Community 37"
Cohesion: 0.09
Nodes (83): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+75 more)

### Community 38 - "Community 38"
Cohesion: 0.06
Nodes (78): ABOUT, active(), addEntry(), applyImport(), audit(), BAND_MAX, can(), changeEntry() (+70 more)

### Community 39 - "Community 39"
Cohesion: 0.08
Nodes (78): audienceProblem(), aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments() (+70 more)

### Community 40 - "Community 40"
Cohesion: 0.08
Nodes (75): STATUS_OPTIONS, Content(), link(), NONE, TeamVisits(), TEAM_VISITS, mayOpenTeamVisits(), DayPill() (+67 more)

### Community 41 - "Community 41"
Cohesion: 0.07
Nodes (42): git(), audit_kinds(), check(), files(), probe(), read(), scan(), helper_keys() (+34 more)

### Community 42 - "Community 42"
Cohesion: 0.06
Nodes (69): badgeOf(), showEmployerBox(), slipTotals(), amount(), approved(), financialYear(), ICONS, joinedNote() (+61 more)

### Community 43 - "Community 43"
Cohesion: 0.07
Nodes (56): ok, NAV, OTHER_PAGES, ALSO_FOR_MANAGERS, ROUTES, getCurrentUser(), getCurrentUserLabel(), isSignedIn() (+48 more)

### Community 44 - "Community 44"
Cohesion: 0.09
Nodes (67): adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf(), fail() (+59 more)

### Community 45 - "Community 45"
Cohesion: 0.07
Nodes (64): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+56 more)

### Community 46 - "Community 46"
Cohesion: 0.08
Nodes (65): decisionDate(), on(), assetRequestDecisionsBy(), expenseDecisionsBy(), managesAnyone(), allCorrections, allLeave, asDecidedBy() (+57 more)

### Community 47 - "Community 47"
Cohesion: 0.07
Nodes (61): allEvents(), empty(), eventsFor(), read(), letterPerson(), paymentMonths(), active(), CATALOG_KINDS (+53 more)

### Community 48 - "Community 48"
Cohesion: 0.11
Nodes (66): goalSettingClosed(), goalSettingOpen(), goalWindow(), joined(), periodFor(), active(), addGoalComment(), addProgress() (+58 more)

### Community 49 - "Community 49"
Cohesion: 0.07
Nodes (62): newest(), oldest(), read(), when(), Cell(), Content(), hueOf(), HUES (+54 more)

### Community 50 - "Community 50"
Cohesion: 0.07
Nodes (56): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+48 more)

### Community 51 - "Community 51"
Cohesion: 0.10
Nodes (59): pct(), slabRows(), slabText(), TaxExplain(), compareRegimes(), ctcFor(), hraExemption(), money() (+51 more)

### Community 52 - "Community 52"
Cohesion: 0.07
Nodes (57): AreaPlot, BarPlot, CHART_EMPTY, chartTable(), DonutList(), DonutListPlot, fillLegend(), FlowArea() (+49 more)

### Community 53 - "Community 53"
Cohesion: 0.07
Nodes (57): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, qtyHundredths(), stockApplyRow(), stockContext(), addDays() (+49 more)

### Community 54 - "Community 54"
Cohesion: 0.10
Nodes (59): accountOf(), b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure() (+51 more)

### Community 55 - "Community 55"
Cohesion: 0.07
Nodes (55): DECISION_CATS, fromHistory(), make(), norm(), NOTICES_FROM, REFUSED, rupees(), VERB (+47 more)

### Community 56 - "Community 56"
Cohesion: 0.14
Nodes (58): Content(), QuickAdd(), dueTasks(), AssignDialog(), WorkDetail(), active(), addWorkComment(), assignablePeople() (+50 more)

### Community 57 - "Community 57"
Cohesion: 0.07
Nodes (52): rangeFor(), Area(), AuditLog(), clock(), Content(), DOM, KindSelect(), LogCheck() (+44 more)

### Community 58 - "Community 58"
Cohesion: 0.10
Nodes (55): blankRow(), ChangeRequests(), EditForm(), empty(), History(), Masked(), NUMERIC, PhotoValue() (+47 more)

### Community 59 - "Community 59"
Cohesion: 0.10
Nodes (54): DOM, MyOpenings(), Openings(), Candidates(), Content(), RecruitmentOpening(), route(), WORDS (+46 more)

### Community 60 - "Community 60"
Cohesion: 0.09
Nodes (55): BANNER, CelebrationBanner(), CelebrationPrefs(), CelebrationsCard(), clock(), Confetti(), Face(), first() (+47 more)

### Community 61 - "Community 61"
Cohesion: 0.11
Nodes (55): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+47 more)

### Community 62 - "Community 62"
Cohesion: 0.07
Nodes (53): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+45 more)

### Community 63 - "Community 63"
Cohesion: 0.07
Nodes (48): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, OfficeMark(), inRail(), useMedia() (+40 more)

### Community 64 - "Community 64"
Cohesion: 0.08
Nodes (51): resetCompanyProfile(), copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES, mine() (+43 more)

### Community 65 - "Community 65"
Cohesion: 0.08
Nodes (42): BackLink(), bump(), FallbackBack(), may(), subs, useBack(), useBackDrawn(), BACK_LINKS (+34 more)

### Community 66 - "Community 66"
Cohesion: 0.14
Nodes (47): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+39 more)

### Community 67 - "Community 67"
Cohesion: 0.06
Nodes (43): bankSet(), ageOn(), BANK_SET, bankSetProblem(), dobProblem(), FIELD, FIELDS, isDay() (+35 more)

### Community 68 - "Community 68"
Cohesion: 0.12
Nodes (48): RecordChangeDialog(), active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays() (+40 more)

### Community 69 - "Community 69"
Cohesion: 0.08
Nodes (46): contentsText(), listWords(), asTextFormula(), CSV_LIMITS, RFC-4180, parseCsv(), protectCell(), quote() (+38 more)

### Community 70 - "Community 70"
Cohesion: 0.11
Nodes (46): decodeText(), utf8(), active(), allKeys(), applyChecked(), applyImport(), can(), checkImport() (+38 more)

### Community 71 - "Community 71"
Cohesion: 0.13
Nodes (45): addRow(), application(), candidateFor(), candidatesFor(), check(), checkPerson(), duplicatesOf(), linkOpening() (+37 more)

### Community 72 - "Community 72"
Cohesion: 0.12
Nodes (45): InterviewDialog(), InterviewItem(), OUTCOME_DOM, OutcomeDialog(), REC_DOM, Scale(), Scorecards(), ScoreDialog() (+37 more)

### Community 73 - "Community 73"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 74 - "Community 74"
Cohesion: 0.09
Nodes (40): Application(), Candidate(), Content(), DONE, LIVE_OFFER, BONUS_DOM, ICON, REF_DOM (+32 more)

### Community 75 - "Community 75"
Cohesion: 0.08
Nodes (38): openMyRequests(), ANNOUNCEMENTS, CardOpen(), pathOf(), attentionItems(), dashCounts(), dashPlan(), dashTiles() (+30 more)

### Community 76 - "Community 76"
Cohesion: 0.14
Nodes (41): DOM, OfferDialog(), STATE_DOM, getOffice(), answerOffer(), cancelOffer(), CTC_MAX, decideOffer() (+33 more)

### Community 77 - "Community 77"
Cohesion: 0.12
Nodes (41): ABOUT_MAX, active(), askForFeedback(), box, copy(), declineRequest(), fail(), FEEDBACK_KINDS (+33 more)

### Community 78 - "Community 78"
Cohesion: 0.13
Nodes (42): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+34 more)

### Community 79 - "Community 79"
Cohesion: 0.08
Nodes (34): Icon(), RolesList(), ROWS, celebrationFields(), EXTRA_IDS, Form(), LIST, MONTHS (+26 more)

### Community 80 - "Community 80"
Cohesion: 0.09
Nodes (39): allCompOff(), compOffFor(), compOffShield(), copy(), creditOvertime(), plusDays(), resetCompOff(), store (+31 more)

### Community 81 - "Community 81"
Cohesion: 0.08
Nodes (38): firstName(), greetingFor(), Hero(), accentChosen(), bannerState(), BULBS, BURSTS, CLOUDS (+30 more)

### Community 82 - "Community 82"
Cohesion: 0.14
Nodes (40): acknowledgePlan(), active(), allPlans(), box(), CHECK_RESULT, cleanPlan(), closePlan(), commit() (+32 more)

### Community 83 - "Community 83"
Cohesion: 0.11
Nodes (36): minutesText(), monthKey(), approveRunWithSnapshot(), approveSnapshotProblem(), fail(), key(), liveRows(), payForFinal() (+28 more)

### Community 84 - "Community 84"
Cohesion: 0.11
Nodes (35): CompleteDialog(), CompleteCard(), Content(), ExitPlan(), Content(), EXIT_TONE, Exits(), ICON (+27 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (36): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+28 more)

### Community 86 - "Community 86"
Cohesion: 0.11
Nodes (29): initialsOf(), Person(), PersonSub(), PRODUCT, Content(), Departments(), plural(), Stat() (+21 more)

### Community 87 - "Community 87"
Cohesion: 0.08
Nodes (36): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, DATE_MAX, DATE_MIN, EMAIL, GSTIN, PHONE (+28 more)

### Community 88 - "Community 88"
Cohesion: 0.17
Nodes (35): active(), addToList(), answer360(), ANSWER_COMMENT_MAX, approveList(), asksFor(), box(), choicesFor() (+27 more)

### Community 89 - "Community 89"
Cohesion: 0.13
Nodes (33): axisFormat(), group, inr(), inrCompact(), niceScale(), one, sign(), upTo1 (+25 more)

### Community 90 - "Community 90"
Cohesion: 0.12
Nodes (30): listeners, BLANK, Content(), HelpdeskQueue(), ICON, opts(), Queue(), bytesOf() (+22 more)

### Community 91 - "Community 91"
Cohesion: 0.07
Nodes (26): CheckInPlaces(), departmentName(), initialsFrom(), Kv(), MyDevices(), onDay(), orDash(), PLACEHOLDER (+18 more)

### Community 92 - "Community 92"
Cohesion: 0.17
Nodes (34): auditRequest(), activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor(), assignRow() (+26 more)

### Community 93 - "Community 93"
Cohesion: 0.09
Nodes (32): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+24 more)

### Community 94 - "Community 94"
Cohesion: 0.13
Nodes (32): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+24 more)

### Community 95 - "Community 95"
Cohesion: 0.11
Nodes (30): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+22 more)

### Community 96 - "Community 96"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 97 - "Community 97"
Cohesion: 0.14
Nodes (28): signInAs(), NovaMark(), AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf() (+20 more)

### Community 98 - "Community 98"
Cohesion: 0.13
Nodes (30): n(), perfNews(), perfNewsCount(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box() (+22 more)

### Community 99 - "Community 99"
Cohesion: 0.11
Nodes (31): amountText(), changesXml(), CLAIM_LEDGERS, claimItem(), EARNING, entryXml(), envelope(), flag() (+23 more)

### Community 100 - "Community 100"
Cohesion: 0.15
Nodes (29): cache, closeAllTabs(), closeOtherTabs(), closeTab(), emit(), homeTab(), Icon(), leaving (+21 more)

### Community 101 - "Community 101"
Cohesion: 0.16
Nodes (28): Attachment(), DocFile(), PhotoEditor(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile() (+20 more)

### Community 102 - "Community 102"
Cohesion: 0.18
Nodes (30): active(), card(), clip(), dateFrom(), DAYS, done(), firstName(), HR_CATEGORY (+22 more)

### Community 103 - "Community 103"
Cohesion: 0.16
Nodes (30): cancelsOf(), fingerprint(), isBalanced(), reconcile(), stateOf(), compareVouchers(), applyTallyMasters(), compareWithTally() (+22 more)

### Community 104 - "Community 104"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 105 - "Community 105"
Cohesion: 0.16
Nodes (28): colsKey(), drawnText(), isStatusCol(), slug(), TableDetached, useColumnChoice(), useTableFilters(), activeCount() (+20 more)

### Community 106 - "Community 106"
Cohesion: 0.12
Nodes (28): getAssetRequest(), getRequest(), bellItem(), buildCard(), buildPanel(), cardState(), CHAIN_STAGE, closeApprovalCard() (+20 more)

### Community 107 - "Community 107"
Cohesion: 0.16
Nodes (29): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), edit() (+21 more)

### Community 108 - "Community 108"
Cohesion: 0.19
Nodes (28): date(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals() (+20 more)

### Community 109 - "Community 109"
Cohesion: 0.19
Nodes (28): cycleFor(), phaseOn(), active(), answerReopen(), askReopen(), box(), clean(), COMMENT_MAX (+20 more)

### Community 110 - "Community 110"
Cohesion: 0.09
Nodes (7): initScrollHints(), edges(), revealPicked(), scan(), startTabStrips(), wire(), wired

### Community 111 - "Community 111"
Cohesion: 0.22
Nodes (27): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+19 more)

### Community 112 - "Community 112"
Cohesion: 0.16
Nodes (27): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), getShift(), hours() (+19 more)

### Community 113 - "Community 113"
Cohesion: 0.14
Nodes (27): cleanText(), apart(), cell(), COMPARE_STATE, compareRows(), count(), CSV_HEADINGS, decodeTally() (+19 more)

### Community 114 - "Community 114"
Cohesion: 0.11
Nodes (25): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), TallySettings(), DepartmentsMatched(), checkLedgers() (+17 more)

### Community 115 - "Community 115"
Cohesion: 0.17
Nodes (24): BudgetGrid(), Budgets(), Content(), KIND, monthWords(), Flag(), box(), BUDGET_CATEGORIES (+16 more)

### Community 116 - "Community 116"
Cohesion: 0.17
Nodes (22): subscribe(), EVENTS, IdleGuard(), LOGIN, getSession(), IDLE_DEFAULT, IDLE_MAX, IDLE_MIN (+14 more)

### Community 117 - "Community 117"
Cohesion: 0.15
Nodes (25): active(), allCycles(), box(), clash(), clashWords(), cleanCompetencies(), COMPETENCY_MAX, copy() (+17 more)

### Community 118 - "Community 118"
Cohesion: 0.16
Nodes (21): recNews(), wishNews(), initialsFrom(), RAIL, SearchOpener(), SIGN_OUT_ICON, applyTheme(), Bell() (+13 more)

### Community 119 - "Community 119"
Cohesion: 0.15
Nodes (23): ACTION_LABEL, addDays(), assetActions(), AssetFormDialog(), CATEGORY_OPTIONS, CloseMaintenanceDialog(), CONDITION_OPTIONS, CONDITION_TONE (+15 more)

### Community 120 - "Community 120"
Cohesion: 0.16
Nodes (22): copyLine(), csvText(), dateValue(), dayText(), download(), exportTable(), INR(), moneyValue() (+14 more)

### Community 121 - "Community 121"
Cohesion: 0.18
Nodes (24): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), CSV_COLS (+16 more)

### Community 122 - "Community 122"
Cohesion: 0.13
Nodes (20): PAGE, CANDIDATE, MY_INTERVIEWS, MY_OPENINGS, MY_REFERRALS, OFFER, ONBOARDING, OPENING (+12 more)

### Community 123 - "Community 123"
Cohesion: 0.14
Nodes (22): account(), admin(), closeLeaveYear(), EDITABLE, entry(), fail(), FLAT_POLICY, halfDown() (+14 more)

### Community 124 - "Community 124"
Cohesion: 0.20
Nodes (23): active(), copy(), currentRules(), defaultRules(), fail(), lockReason(), mayManageWorkflows(), pick() (+15 more)

### Community 125 - "Community 125"
Cohesion: 0.19
Nodes (20): active(), appCounts(), appOf(), box(), checkSettings(), clean(), connectApp(), connectedApp() (+12 more)

### Community 126 - "Community 126"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 127 - "Community 127"
Cohesion: 0.18
Nodes (17): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), Avatar(), initialsOf() (+9 more)

### Community 128 - "Community 128"
Cohesion: 0.15
Nodes (21): readChosen(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent() (+13 more)

### Community 129 - "Community 129"
Cohesion: 0.21
Nodes (20): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+12 more)

### Community 130 - "Community 130"
Cohesion: 0.14
Nodes (18): ReportList(), RT3_GROUPS, find(), GROUP_DOM, INFO, PL1_NAV, POLICY_ICON, BY_REPORT_GROUP (+10 more)

### Community 131 - "Community 131"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 132 - "Community 132"
Cohesion: 0.22
Nodes (19): preview(), BAND_NAME, bandChange(), bandText(), days(), describePolicy(), Explain(), monthYear() (+11 more)

### Community 133 - "Community 133"
Cohesion: 0.23
Nodes (18): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+10 more)

### Community 134 - "Community 134"
Cohesion: 0.12
Nodes (15): BAND_LABEL, LEAVE_BANDS, leavePolicy(), POLICY_TYPES, activeUsers(), byMonth(), dateFilters, deptName() (+7 more)

### Community 135 - "Community 135"
Cohesion: 0.21
Nodes (19): advanceVoucher(), claimVouchers(), deductionItem(), earningItem(), guidOf(), makeVoucher(), monthName(), paiseOf() (+11 more)

### Community 136 - "Community 136"
Cohesion: 0.20
Nodes (14): COMPANY, companyInitial(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage(), RAW (+6 more)

### Community 137 - "Community 137"
Cohesion: 0.28
Nodes (17): active(), BELL_MODES, bellMode(), bellOn(), companyOn(), eventOf(), eventsFor(), fail() (+9 more)

### Community 138 - "Community 138"
Cohesion: 0.23
Nodes (17): attr(), colName(), colOf(), dec(), directory(), ENT, esc(), fail() (+9 more)

### Community 139 - "Community 139"
Cohesion: 0.16
Nodes (12): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+4 more)

### Community 140 - "Community 140"
Cohesion: 0.26
Nodes (15): showSavedTheme(), themeRadios, ACCENTS, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme() (+7 more)

### Community 141 - "Community 141"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 142 - "Community 142"
Cohesion: 0.26
Nodes (14): unlockAccount(), fail(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem(), allUnlockRequests() (+6 more)

### Community 143 - "Community 143"
Cohesion: 0.33
Nodes (14): applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openingScope(), openPositions(), SENT (+6 more)

### Community 144 - "Community 144"
Cohesion: 0.24
Nodes (10): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+2 more)

### Community 145 - "Community 145"
Cohesion: 0.20
Nodes (13): ASK_VERB, HINGLISH, inLang(), PHRASES, RAISE_VERB, SAY, sentences(), toEnglish() (+5 more)

### Community 146 - "Community 146"
Cohesion: 0.32
Nodes (13): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+5 more)

### Community 147 - "Community 147"
Cohesion: 0.17
Nodes (11): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED, ICON (+3 more)

### Community 148 - "Community 148"
Cohesion: 0.24
Nodes (10): byDue(), dueWords(), MyTodo(), Row(), sectionOf(), SECTIONS, Sections(), STATUS_WORD (+2 more)

### Community 149 - "Community 149"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 150 - "Community 150"
Cohesion: 0.31
Nodes (10): ColumnsButton(), ExportMenu(), Field(), FilterChips(), FiltersButton(), FORMATS, Icon(), SortControl() (+2 more)

### Community 151 - "Community 151"
Cohesion: 0.36
Nodes (10): bytesOf(), CAT_DOM, CompanyTab(), Content(), Documents(), fileText(), MyTab(), PolicyAcks() (+2 more)

### Community 152 - "Community 152"
Cohesion: 0.22
Nodes (9): signIn(), redirectToLanding(), DEMO_USERS, idleNotice, loginForm, clearError(), form, inputs (+1 more)

### Community 153 - "Community 153"
Cohesion: 0.44
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 154 - "Community 154"
Cohesion: 0.27
Nodes (9): detachedRows(), Row(), tdClass(), text(), cardColumns(), cellKinds(), labelTable(), MoreButton() (+1 more)

### Community 155 - "Community 155"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 156 - "Community 156"
Cohesion: 0.39
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 157 - "Community 157"
Cohesion: 0.36
Nodes (7): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS, N_PATH

### Community 158 - "Community 158"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 159 - "Community 159"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 160 - "Community 160"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 161 - "Community 161"
Cohesion: 0.60
Nodes (5): byName(), MAX_LEVELS, orgChart(), orgLineOf(), orgPathTo()

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1586 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **3 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 68` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 42`, `Community 43`, `Community 44`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 64`, `Community 66`, `Community 67`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 75`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 88`, `Community 91`, `Community 92`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 98`, `Community 101`, `Community 102`, `Community 103`, `Community 104`, `Community 107`, `Community 108`, `Community 109`, `Community 111`, `Community 112`, `Community 115`, `Community 117`, `Community 121`, `Community 123`, `Community 124`, `Community 125`, `Community 126`, `Community 129`, `Community 132`, `Community 133`, `Community 135`, `Community 137`, `Community 139`, `Community 142`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.0170184114601472 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 15` to `Community 1`, `Community 5`, `Community 137`, `Community 139`, `Community 12`, `Community 11`, `Community 144`, `Community 17`, `Community 18`, `Community 146`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 28`, `Community 33`, `Community 34`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 44`, `Community 47`, `Community 48`, `Community 49`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 58`, `Community 59`, `Community 60`, `Community 62`, `Community 64`, `Community 66`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 76`, `Community 77`, `Community 78`, `Community 82`, `Community 88`, `Community 92`, `Community 94`, `Community 97`, `Community 98`, `Community 101`, `Community 102`, `Community 103`, `Community 105`, `Community 107`, `Community 108`, `Community 109`, `Community 111`, `Community 114`, `Community 115`, `Community 117`, `Community 120`, `Community 121`, `Community 124`, `Community 125`, `Community 126`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.03776339804214369 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 3` to `Community 1`, `Community 2`, `Community 129`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 136`, `Community 12`, `Community 15`, `Community 16`, `Community 18`, `Community 148`, `Community 20`, `Community 22`, `Community 23`, `Community 151`, `Community 24`, `Community 26`, `Community 25`, `Community 28`, `Community 29`, `Community 33`, `Community 34`, `Community 35`, `Community 36`, `Community 40`, `Community 42`, `Community 43`, `Community 45`, `Community 49`, `Community 50`, `Community 52`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 63`, `Community 65`, `Community 66`, `Community 68`, `Community 72`, `Community 74`, `Community 75`, `Community 76`, `Community 79`, `Community 81`, `Community 84`, `Community 86`, `Community 90`, `Community 91`, `Community 97`, `Community 100`, `Community 101`, `Community 105`, `Community 114`, `Community 115`, `Community 116`, `Community 118`, `Community 119`, `Community 127`?**
  _High betweenness centrality (0.031) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.02221378393772546 - nodes in this community are weakly interconnected._