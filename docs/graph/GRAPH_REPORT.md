# Graph Report - officeos  (2026-12-24)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 8827 nodes · 45169 edges · 171 communities (167 shown, 4 thin omitted)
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
- `CompanyProfile()` --indirect_call--> `updateCompanyProfile()`  [INFERRED]
  app/src/pages/CompanyProfile.jsx → assets/js/data/company-store.js
- `DeptForm()` --indirect_call--> `addDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `DeptForm()` --indirect_call--> `updateDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js
- `renderTable()` --indirect_call--> `page()`  [INFERRED]
  assets/js/pages/admin-dashboard.js → app/src/pages/ImportPages.jsx
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js

## Import Cycles
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (171 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.04
Nodes (252): described(), Field(), Input(), Select(), Switch(), TextArea(), Card(), Modal() (+244 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (175): Badge(), CHIP_ARROW, EmptyState(), Icon(), Ring(), Stepper(), DateRange(), DownloadMenu() (+167 more)

### Community 2 - "Community 2"
Cohesion: 0.03
Nodes (156): initialsOf(), PAGE, AttendanceRequests(), Content(), BulkAttendance(), Content(), IDS, MARK_WORDS (+148 more)

### Community 3 - "Community 3"
Cohesion: 0.03
Nodes (137): decider(), approve(), submit(), changesAtOnce(), editBlocked(), ANNOUNCEMENTS, mayOpenTeamVisits(), HD1_ITEMS (+129 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (151): statusPillEl(), row(), recentRow(), buildRow(), logRow(), row(), row(), flagChips() (+143 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (145): applyPermissions(), ASSET_STATUSES, ASSET_TYPES, CATEGORIES, CATEGORY_KEYS, CONDITION_KEYS, CONDITIONS, LOCATION_KEYS (+137 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (134): activityItems(), claimItems(), claimText(), EVENT, FinanceDashboard(), ICONS, monthlyRuns(), people() (+126 more)

### Community 7 - "Community 7"
Cohesion: 0.04
Nodes (132): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+124 more)

### Community 8 - "Community 8"
Cohesion: 0.04
Nodes (137): Calendar(), daysIn(), skippedEntry(), workingDaysAfter(), anotherSessionProblem(), applyCorrection(), applyDayFix(), asOpened() (+129 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (134): assetWhat(), movementEvent(), allAssetRequests(), CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), getAssetRequest() (+126 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (133): leaveWhat(), requestName(), activityText(), leaveRow(), cancelRequest(), BADGE_TEXT, correctionTitle(), expenseTitle() (+125 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (112): badgeOf(), useConfirm(), getVersion(), listeners, subscribe(), acquireFileUrl(), guardViewer(), live (+104 more)

### Community 12 - "Community 12"
Cohesion: 0.03
Nodes (125): statusRank(), approvalItems(), balanceRows(), overWarning(), Holder(), CAPPED, DOW, Icon() (+117 more)

### Community 13 - "Community 13"
Cohesion: 0.06
Nodes (122): Content(), ICON, PayrollInputs(), TABS, ArrearsCard(), ArrearsTab(), RecommendedBonuses(), SKIPPED (+114 more)

### Community 14 - "Community 14"
Cohesion: 0.05
Nodes (109): DeltaChip(), NO_DATA, PersonCell(), Spark(), StatCard(), StatStrip(), Tabs(), DecisionButtons() (+101 more)

### Community 15 - "Community 15"
Cohesion: 0.03
Nodes (114): ColumnChart(), asOld(), ASSET_VERB, assetApprovers(), assetName(), assetOutcome(), balanceNodes(), barLook() (+106 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (103): Kv(), COMPANY, companyInitial(), PRODUCT, tabTitle(), signInAs(), signOutNow(), NotPorted() (+95 more)

### Community 17 - "Community 17"
Cohesion: 0.05
Nodes (114): Content(), dates(), PlaceRequest(), Requests(), TEMP_WORDS, PLACE_REQUEST, datesOf(), ExtraOffices() (+106 more)

### Community 18 - "Community 18"
Cohesion: 0.04
Nodes (109): ASSET_FLOW, CORRECTION_FLOW, EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, noteFree(), OVERTIME_FLOW (+101 more)

### Community 19 - "Community 19"
Cohesion: 0.05
Nodes (107): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), slipTotals(), withNewEngine(), alertText() (+99 more)

### Community 20 - "Community 20"
Cohesion: 0.04
Nodes (100): OVERRIDE_FLOW, FLAG_EXPORT, FLAG_LABEL, flaggedCell(), flagText(), iconOfPlace(), metres(), PLACE_ICON (+92 more)

### Community 21 - "Community 21"
Cohesion: 0.07
Nodes (90): Segmented(), Application(), Candidate(), Content(), DONE, LIVE_OFFER, DOM, Interviews() (+82 more)

### Community 22 - "Community 22"
Cohesion: 0.04
Nodes (98): colsKey(), useColumnChoice(), KEY(), load(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk() (+90 more)

### Community 23 - "Community 23"
Cohesion: 0.04
Nodes (100): CATEGORIES, CATEGORY_KEYS, chainFor(), EXPENSE_POLICY, firstStage(), needsReceipt(), nextStage(), STAGES (+92 more)

### Community 24 - "Community 24"
Cohesion: 0.05
Nodes (99): NO_DATA, NoData(), TableDetached, corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute() (+91 more)

### Community 25 - "Community 25"
Cohesion: 0.05
Nodes (89): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+81 more)

### Community 26 - "Community 26"
Cohesion: 0.05
Nodes (89): CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), toCsv(), tooMany() (+81 more)

### Community 27 - "Community 27"
Cohesion: 0.08
Nodes (92): CountDots(), MyGoals(), bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm() (+84 more)

### Community 28 - "Community 28"
Cohesion: 0.06
Nodes (89): askWhom(), hasPermission(), active(), calendarItems(), calendarPeople(), calendarScopes(), fail(), isApprover() (+81 more)

### Community 29 - "Community 29"
Cohesion: 0.04
Nodes (83): BalanceCard(), recentRow(), longDate(), recentRow(), renderRecent(), calendarCard, cancelRequest(), cellLook() (+75 more)

### Community 30 - "Community 30"
Cohesion: 0.05
Nodes (59): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+51 more)

### Community 31 - "Community 31"
Cohesion: 0.06
Nodes (70): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+62 more)

### Community 32 - "Community 32"
Cohesion: 0.08
Nodes (74): DOM, EncashCard(), GratuityYearsCard(), netWords(), EMPLOYMENT_SAMPLE, EMPLOYMENT_TYPES, employmentKind(), employmentOf() (+66 more)

### Community 33 - "Community 33"
Cohesion: 0.07
Nodes (75): checkOutRefusal(), MODES, copy(), deviceLabel(), devicesFor(), deviceToken(), fail(), MAX_DEVICES (+67 more)

### Community 34 - "Community 34"
Cohesion: 0.07
Nodes (78): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+70 more)

### Community 35 - "Community 35"
Cohesion: 0.05
Nodes (67): active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords(), saveSection() (+59 more)

### Community 36 - "Community 36"
Cohesion: 0.06
Nodes (71): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+63 more)

### Community 37 - "Community 37"
Cohesion: 0.07
Nodes (65): NotBuilt(), Reason(), BarRows(), Designations, ROLE_ORDER, amount(), approved(), financialYear() (+57 more)

### Community 38 - "Community 38"
Cohesion: 0.10
Nodes (74): active(), addAsset(), addDaysIso(), addVendor(), ASSET_FIELDS, assetEvents(), assetFields(), assetsNotReturned() (+66 more)

### Community 39 - "Community 39"
Cohesion: 0.06
Nodes (58): rangeFor(), detachedRows(), drawnText(), isStatusCol(), Row(), slug(), Table(), tdClass() (+50 more)

### Community 40 - "Community 40"
Cohesion: 0.08
Nodes (68): itDeskNumbers(), permissionsOf(), active(), addRequest(), adminCount(), availableActions(), can(), copy() (+60 more)

### Community 41 - "Community 41"
Cohesion: 0.10
Nodes (69): Steps(), adjustRating(), badReason(), boxed(), calibrated(), calibrationBoard(), calibrationHistory(), distributionOf() (+61 more)

### Community 42 - "Community 42"
Cohesion: 0.06
Nodes (56): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+48 more)

### Community 43 - "Community 43"
Cohesion: 0.08
Nodes (65): DOC_CATEGORIES, EXIT_REASONS, COURSE_CATEGORIES, ABOUT, active(), addEntry(), applyImport(), audit() (+57 more)

### Community 44 - "Community 44"
Cohesion: 0.08
Nodes (32): git(), area_for(), catalog(), header(), index_page(), job_suite(), load_suites(), main() (+24 more)

### Community 45 - "Community 45"
Cohesion: 0.08
Nodes (60): hrRoute(), addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr() (+52 more)

### Community 46 - "Community 46"
Cohesion: 0.10
Nodes (62): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+54 more)

### Community 47 - "Community 47"
Cohesion: 0.10
Nodes (59): shiftName(), ShiftChangeDialog(), activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor() (+51 more)

### Community 48 - "Community 48"
Cohesion: 0.10
Nodes (56): FeedbackSection(), GiveDialog(), KIND_DOM, Piece(), TeamFeedback(), VIEWS, companyValues(), ABOUT_MAX (+48 more)

### Community 49 - "Community 49"
Cohesion: 0.07
Nodes (58): registerBox, sample(), SAMPLE_AT(), ASSET_CATEGORIES, qtyHundredths(), employmentState(), stockApplyRow(), stockContext() (+50 more)

### Community 50 - "Community 50"
Cohesion: 0.08
Nodes (54): addMessage(), chatFor(), clearNovaChat(), emit(), listeners, set(), setOpen(), state (+46 more)

### Community 51 - "Community 51"
Cohesion: 0.10
Nodes (54): saveEvent(), box, DEFAULT_VALUES, saveValues(), VALUE_COLORS, VALUES_MAX, VALUES_MIN, active() (+46 more)

### Community 52 - "Community 52"
Cohesion: 0.12
Nodes (55): AckButton(), DOM, goalRow(), MyPlans(), PersonPlans(), PlanBody(), PlanDialog(), PlanForm() (+47 more)

### Community 53 - "Community 53"
Cohesion: 0.12
Nodes (55): active(), addComment(), addNote(), agentOnly(), agentsFor(), assignTicket(), block(), box() (+47 more)

### Community 54 - "Community 54"
Cohesion: 0.13
Nodes (53): RKEY(), ResignationCard(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem(), copy() (+45 more)

### Community 55 - "Community 55"
Cohesion: 0.15
Nodes (53): dueTasks(), active(), addWorkComment(), assignablePeople(), assigneeProblem(), can(), cancelWorkTask(), copy() (+45 more)

### Community 56 - "Community 56"
Cohesion: 0.12
Nodes (52): AddLine(), CADENCE_OPTIONS, NEXT_DAYS, Notes(), OneOnOnes(), OneOnOneView(), TONE, save() (+44 more)

### Community 57 - "Community 57"
Cohesion: 0.07
Nodes (49): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+41 more)

### Community 58 - "Community 58"
Cohesion: 0.08
Nodes (43): byDue(), Content(), dueWords(), MyTodo(), QuickAdd(), Row(), sectionOf(), SECTIONS (+35 more)

### Community 59 - "Community 59"
Cohesion: 0.15
Nodes (50): itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf(), overrideField (+42 more)

### Community 60 - "Community 60"
Cohesion: 0.13
Nodes (46): n(), perfNews(), Admin360(), AnswerDialog(), AS, asWords(), ListsToApprove(), My360() (+38 more)

### Community 61 - "Community 61"
Cohesion: 0.08
Nodes (48): decisionDate(), assetRequestDecisionsBy(), expenseDecisionsBy(), decidedBy(), allCorrections, allLeave, asDecidedBy(), assetsDecided() (+40 more)

### Community 62 - "Community 62"
Cohesion: 0.14
Nodes (46): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+38 more)

### Community 63 - "Community 63"
Cohesion: 0.08
Nodes (46): depFields(), ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), date(), DATE_MAX, DATE_MIN (+38 more)

### Community 64 - "Community 64"
Cohesion: 0.12
Nodes (43): People(), Adjust(), Appeals(), Board(), Calibration(), Distribution(), Reviewers(), SelfDoor() (+35 more)

### Community 65 - "Community 65"
Cohesion: 0.08
Nodes (40): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, recentPages(), OfficeMark(), inRail() (+32 more)

### Community 66 - "Community 66"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 67 - "Community 67"
Cohesion: 0.09
Nodes (39): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), BLANK (+31 more)

### Community 68 - "Community 68"
Cohesion: 0.10
Nodes (38): refreshPrefs(), HostContext, RAIL, useMedia(), cache, closeAllTabs(), closeTab(), emit() (+30 more)

### Community 69 - "Community 69"
Cohesion: 0.09
Nodes (41): initialsFrom(), CelebrationsCard(), Confetti(), Face(), useCelebrationState(), dashPlan(), AnnouncementsCard(), Attention() (+33 more)

### Community 70 - "Community 70"
Cohesion: 0.11
Nodes (42): audiencePeople(), boxOf(), allSurveys(), answeredBy(), answersKey(), answersOf(), answerSurvey(), box (+34 more)

### Community 71 - "Community 71"
Cohesion: 0.14
Nodes (43): aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment(), catalogue() (+35 more)

### Community 72 - "Community 72"
Cohesion: 0.12
Nodes (43): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+35 more)

### Community 73 - "Community 73"
Cohesion: 0.09
Nodes (40): initialsFrom(), orDash(), profileOf(), assetsFor(), approvalChainText(), deactivateUser(), actions, cardTitled() (+32 more)

### Community 74 - "Community 74"
Cohesion: 0.12
Nodes (38): tripItem(), allLinks(), approvedOf(), box(), claimedOf(), claimsLinkedTo(), copy(), DONE_CLAIM (+30 more)

### Community 75 - "Community 75"
Cohesion: 0.10
Nodes (41): active(), adminFor(), allDelegations(), approvalRules(), awayCheck(), cannotDecide(), clean(), copy() (+33 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (38): holdsPayRulePermission(), active(), admin(), applied(), ASK_FINANCE, CALCS, checkDeclaration(), chooseNewRegime() (+30 more)

### Community 77 - "Community 77"
Cohesion: 0.16
Nodes (41): change(), checkCard(), log(), recordOutcome(), reviseScorecard(), scheduleInterview(), answerOffer(), cancelOffer() (+33 more)

### Community 78 - "Community 78"
Cohesion: 0.15
Nodes (39): PersonView(), Team(), Form(), PersonReview(), Rating(), ReviewAnswers(), SelfReview(), cycleFor() (+31 more)

### Community 79 - "Community 79"
Cohesion: 0.12
Nodes (38): blankCycle(), CYCLE_TONE, Cycles(), Mine(), Performance(), SECTIONS, TeamsBelow(), CycleLine() (+30 more)

### Community 80 - "Community 80"
Cohesion: 0.18
Nodes (39): FundCard(), active(), allFunds(), allVouchers(), askIfLow(), askTopup(), balanceOf(), bookOf() (+31 more)

### Community 81 - "Community 81"
Cohesion: 0.11
Nodes (38): ADV_TONE, CLAIM_KINDS, ClaimExtras(), csv(), datesOf(), Flag(), payBackWords(), STATE_TONE (+30 more)

### Community 82 - "Community 82"
Cohesion: 0.15
Nodes (39): holidaysIn(), active(), addTask(), applyLeave(), approvals(), attendanceToday(), capabilities(), CHIPS (+31 more)

### Community 83 - "Community 83"
Cohesion: 0.11
Nodes (31): ChartCard(), INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf() (+23 more)

### Community 84 - "Community 84"
Cohesion: 0.11
Nodes (37): wishNews(), useCelebrationBurst(), calendarSettings(), active(), celebratedKey(), celebratedOn(), celebrationProfile(), celebrationsFor() (+29 more)

### Community 85 - "Community 85"
Cohesion: 0.16
Nodes (37): viewOf(), active(), allProfileChanges(), BANK_KEYS, bankTogether(), canReveal(), canSee(), changeFromText() (+29 more)

### Community 86 - "Community 86"
Cohesion: 0.06
Nodes (29): FIELD, FIELDS, PAN_HOLDER, PROFILE_SECTIONS, RULES, SECTIONS, VD, VP (+21 more)

### Community 87 - "Community 87"
Cohesion: 0.13
Nodes (34): paymentUrl(), payNews(), perfNewsCount(), setPref(), usePrefs(), recNews(), SearchOpener(), SIGN_OUT_ICON (+26 more)

### Community 88 - "Community 88"
Cohesion: 0.09
Nodes (36): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+28 more)

### Community 89 - "Community 89"
Cohesion: 0.08
Nodes (32): clearError(), form, showError(), activeInput, addBtn, buildCard(), clearError(), codeInput (+24 more)

### Community 90 - "Community 90"
Cohesion: 0.10
Nodes (31): BackLink(), bump(), FallbackBack(), may(), subs, useBack(), useBackDrawn(), BACK_LINKS (+23 more)

### Community 91 - "Community 91"
Cohesion: 0.18
Nodes (33): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxedOf(), taxOn(), tdsFor() (+25 more)

### Community 92 - "Community 92"
Cohesion: 0.15
Nodes (35): addRow(), application(), candidateFor(), candidatesFor(), check(), checkPerson(), duplicatesOf(), ENDED (+27 more)

### Community 93 - "Community 93"
Cohesion: 0.15
Nodes (33): itItem(), ox1Waiting(), shiftItem(), waitingCount(), waitingFor(), planTaskItem(), assetsHeldBy(), activeUser() (+25 more)

### Community 94 - "Community 94"
Cohesion: 0.15
Nodes (33): actionWords(), Countdown(), NoticeCard(), NoticeCell(), NoticeKv(), NoticeLine(), NoticeNote(), reasonField (+25 more)

### Community 95 - "Community 95"
Cohesion: 0.13
Nodes (34): PayDialog(), localDay(), isMonth(), peopleOf(), approvedRun(), bankOf(), change(), csvOf() (+26 more)

### Community 96 - "Community 96"
Cohesion: 0.16
Nodes (32): RecoveryCard(), active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow() (+24 more)

### Community 97 - "Community 97"
Cohesion: 0.17
Nodes (33): advanceRows(), active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords() (+25 more)

### Community 98 - "Community 98"
Cohesion: 0.10
Nodes (31): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+23 more)

### Community 99 - "Community 99"
Cohesion: 0.08
Nodes (25): ANNOUNCEMENTS_ITEM, APP_NAV, APP_OWN, BASE_ITEMS, COMPLETE_ITEM, HELP_ITEM, MASTER_PAGES, masterItem() (+17 more)

### Community 100 - "Community 100"
Cohesion: 0.15
Nodes (32): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+24 more)

### Community 101 - "Community 101"
Cohesion: 0.09
Nodes (31): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow() (+23 more)

### Community 102 - "Community 102"
Cohesion: 0.15
Nodes (31): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), dayProblem() (+23 more)

### Community 103 - "Community 103"
Cohesion: 0.12
Nodes (26): approvalChainFor(), buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form (+18 more)

### Community 104 - "Community 104"
Cohesion: 0.15
Nodes (30): AreaChart(), AreaPlot, BarChart(), BarPlot, CHART_EMPTY, chartTable(), DonutChart(), DonutPlot (+22 more)

### Community 105 - "Community 105"
Cohesion: 0.12
Nodes (28): PAGES, getOffice(), BUDGET_MAX, check(), closeRequisition(), decidedBy(), decidedRequisitions(), deptName() (+20 more)

### Community 106 - "Community 106"
Cohesion: 0.12
Nodes (28): Hit(), results(), SEARCH_ICON, SearchBox(), GROUPS, ADVANCE_STATUS, letterPerson(), GOAL_STATUS (+20 more)

### Community 107 - "Community 107"
Cohesion: 0.14
Nodes (25): DEMO, DEMO_IT_PERSON, demoItPerson(), ensureDemoItPerson(), active(), appCounts(), appOf(), box() (+17 more)

### Community 108 - "Community 108"
Cohesion: 0.14
Nodes (29): APPROVAL_KINDS, FIXED_KINDS, HR_KINDS, KIND_INFO, KIND_WORDS, SLA_DEFAULTS, active(), copy() (+21 more)

### Community 109 - "Community 109"
Cohesion: 0.18
Nodes (28): context(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals() (+20 more)

### Community 110 - "Community 110"
Cohesion: 0.14
Nodes (27): PLAN_STATUS, PAY_STATE, openingScope(), isDisabled(), active(), cleanFilters(), clearSavedFilters(), dateFilters (+19 more)

### Community 111 - "Community 111"
Cohesion: 0.16
Nodes (26): n(), REC_TONE, AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box(), cleanNumbers(), copy() (+18 more)

### Community 112 - "Community 112"
Cohesion: 0.26
Nodes (27): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+19 more)

### Community 113 - "Community 113"
Cohesion: 0.16
Nodes (27): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), check(), endTime(), hasBegun() (+19 more)

### Community 114 - "Community 114"
Cohesion: 0.16
Nodes (25): useTableFilters(), ColumnsButton(), ExportMenu(), Field(), FiltersButton(), FORMATS, Icon(), usePop() (+17 more)

### Community 115 - "Community 115"
Cohesion: 0.11
Nodes (26): active(), BACK_DAYS, BACK_DAYS_MAX, byDate(), dueProblem(), EMPLOYMENT_TYPES, employmentAt(), employmentNow() (+18 more)

### Community 116 - "Community 116"
Cohesion: 0.23
Nodes (26): active(), assignReviewer(), box(), clean(), completionOf(), copy(), fail(), goalsIn() (+18 more)

### Community 117 - "Community 117"
Cohesion: 0.20
Nodes (24): motionOff(), niceScale(), colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, arcPoint() (+16 more)

### Community 118 - "Community 118"
Cohesion: 0.13
Nodes (24): box(), CHECKLIST_KINDS, checklistProblem(), clean(), copy(), DEFAULT_CHECKLISTS, defaults(), fail() (+16 more)

### Community 119 - "Community 119"
Cohesion: 0.19
Nodes (24): active(), actorName(), areaOf(), auditCsv(), auditRows(), byName(), cleanAuditFilters(), CSV_COLS (+16 more)

### Community 120 - "Community 120"
Cohesion: 0.19
Nodes (22): active(), CATALOG_KINDS, catalogFor(), catalogGroups(), change(), check(), fail(), lastChanged() (+14 more)

### Community 121 - "Community 121"
Cohesion: 0.14
Nodes (21): itemFor(), LOOK_NAV, mayOpenLeavePolicy(), mayOpenOutbox(), openable(), EN1_ITEMS, isEn1Page(), mayOpenEn1Page() (+13 more)

### Community 122 - "Community 122"
Cohesion: 0.21
Nodes (21): audienceProblem(), audienceWords(), inAudience(), officeId(), allEvents(), answersFor(), box, calendarEvents() (+13 more)

### Community 123 - "Community 123"
Cohesion: 0.10
Nodes (18): AREAS, AUDIT_LABEL, BAND_LABEL, LEAVE_BANDS, leavePolicy(), POLICY_TYPES, activeUsers(), byMonth() (+10 more)

### Community 124 - "Community 124"
Cohesion: 0.20
Nodes (20): approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER, has(), letterResults(), MAX_EACH, pageResults() (+12 more)

### Community 125 - "Community 125"
Cohesion: 0.10
Nodes (13): EXIT_STATUS, PLAN_STATUS, SALARY_CATEGORY, SALARY_REASONS, APP_STATE, dateFilters, daysBetween(), deptName() (+5 more)

### Community 126 - "Community 126"
Cohesion: 0.21
Nodes (19): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+11 more)

### Community 127 - "Community 127"
Cohesion: 0.21
Nodes (19): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+11 more)

### Community 128 - "Community 128"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 130 - "Community 130"
Cohesion: 0.20
Nodes (18): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+10 more)

### Community 131 - "Community 131"
Cohesion: 0.25
Nodes (17): scored(), applications(), base(), hiringFunnel(), offerAcceptance(), openings(), openPositions(), SENT (+9 more)

### Community 132 - "Community 132"
Cohesion: 0.21
Nodes (16): blank(), DelegationCard(), DelegationRow(), FlagChips(), HandedOnCard(), nameOf(), range(), RouteFlags() (+8 more)

### Community 133 - "Community 133"
Cohesion: 0.19
Nodes (16): ACK_VIEWS, AREA_DOM, blank(), Content(), day(), Detail(), FormModal(), inView() (+8 more)

### Community 134 - "Community 134"
Cohesion: 0.20
Nodes (16): box(), markRecNoticeRead(), person(), recent(), recNotices(), WORDS, applicationOf(), BONUS_DAYS (+8 more)

### Community 135 - "Community 135"
Cohesion: 0.24
Nodes (15): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+7 more)

### Community 136 - "Community 136"
Cohesion: 0.31
Nodes (17): allJobChanges(), applyDueChanges(), applyToUser(), box(), cancelJobChange(), changeWords(), clean(), copy() (+9 more)

### Community 137 - "Community 137"
Cohesion: 0.24
Nodes (16): allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX, LITRES_MAX (+8 more)

### Community 138 - "Community 138"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 139 - "Community 139"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 140 - "Community 140"
Cohesion: 0.19
Nodes (14): ReportList(), RT3_GROUPS, GROUP_DOM, BY_REPORT_GROUP, FIRST, GROUP_ORDER, groupDom(), groupOf() (+6 more)

### Community 141 - "Community 141"
Cohesion: 0.17
Nodes (12): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, overridesOf() (+4 more)

### Community 142 - "Community 142"
Cohesion: 0.23
Nodes (13): admin(), copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth() (+5 more)

### Community 143 - "Community 143"
Cohesion: 0.15
Nodes (13): IMPORT_ASSETS, IMPORT_ATTENDANCE, IMPORT_LEAVE, IMPORT_LICENCES, IMPORT_STOCK, AREA_IMPORT_ITEMS, EXPORT_DATA_PERMISSIONS, IMPORT_PAGES (+5 more)

### Community 144 - "Community 144"
Cohesion: 0.30
Nodes (13): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+5 more)

### Community 145 - "Community 145"
Cohesion: 0.34
Nodes (14): mayRecordOutcome(), mayDecideOffer(), offersFor(), offersWaitingFor(), relation(), seesPay(), view(), mayDecideRequisition() (+6 more)

### Community 146 - "Community 146"
Cohesion: 0.17
Nodes (11): CsvExport, DECIDED, DECISION_LABEL, DECISION_ORDER, DecisionLine(), decisionOf(), DONE_IS_APPROVED, ICON (+3 more)

### Community 147 - "Community 147"
Cohesion: 0.23
Nodes (12): LIST_KEYS, maySeedPack(), bare(), buildSeedPack(), checkSeedPack(), countsOf(), DROP, FORBIDDEN (+4 more)

### Community 148 - "Community 148"
Cohesion: 0.18
Nodes (12): BONUS_MAX, CLOSED_LABELS, DEFAULT_CRITERIA, LEVELS, MAX_CRITERIA, number(), problem(), RETENTION (+4 more)

### Community 149 - "Community 149"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 150 - "Community 150"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 151 - "Community 151"
Cohesion: 0.33
Nodes (7): Select(), choose(), hide(), onKeyDown(), show(), typeAhead(), Svg()

### Community 152 - "Community 152"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 153 - "Community 153"
Cohesion: 0.36
Nodes (8): axisFormat(), group, inr(), inrCompact(), one, sign(), upTo1, upTo2

### Community 154 - "Community 154"
Cohesion: 0.36
Nodes (7): drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS, N_PATH

### Community 155 - "Community 155"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 156 - "Community 156"
Cohesion: 0.33
Nodes (6): ATT_REQUESTS, ROSTER, ATT_ITEMS, ATT_PAGES, isAttPage(), mayOpenAttPage()

### Community 157 - "Community 157"
Cohesion: 0.33
Nodes (6): PAYROLL_INPUTS, custodian(), isMoneyPage(), mayOpenMoneyPage(), MONEY_ITEMS, MONEY_PAGES

### Community 158 - "Community 158"
Cohesion: 0.57
Nodes (6): edges(), revealPicked(), scan(), startTabStrips(), wire(), wired

### Community 159 - "Community 159"
Cohesion: 0.47
Nodes (5): routeAccess(), ASSET_NAV_PERMISSION, ASSET_PAGES, isAssetPage(), mayOpenAssetPage()

### Community 160 - "Community 160"
Cohesion: 0.33
Nodes (5): WORKFLOWS, AD2_ITEMS, ADMIN, isAd2Page(), mayOpenAd2Page()

### Community 161 - "Community 161"
Cohesion: 0.40
Nodes (5): CD1_ITEMS, CD1_PAGES, isCd1Page(), mayOpenCd1Page(), signedIn()

### Community 162 - "Community 162"
Cohesion: 0.40
Nodes (5): isPeoplePage(), mayOpenPeoplePage(), PEOPLE_PAGE_ITEMS, PEOPLE_PAGES, BellReminders()

### Community 163 - "Community 163"
Cohesion: 0.40
Nodes (5): INFO, isPl1Page(), mayOpenPl1Page(), PL1_NAV, POLICY_ICON

### Community 164 - "Community 164"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 165 - "Community 165"
Cohesion: 0.40
Nodes (4): APP_OTHER_PAGES, BASE_NAV, isPlaceholder(), PLACEHOLDER_PAGES

### Community 166 - "Community 166"
Cohesion: 0.83
Nodes (3): HeatGrid(), levelOf(), cleanId()

### Community 167 - "Community 167"
Cohesion: 0.67
Nodes (3): AD1_ITEMS, isAd1Page(), mayOpenAd1Page()

## Knowledge Gaps
- **3 isolated node(s):** `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1481 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 12` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 31`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 43`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 64`, `Community 66`, `Community 67`, `Community 69`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 84`, `Community 85`, `Community 87`, `Community 88`, `Community 93`, `Community 94`, `Community 95`, `Community 96`, `Community 97`, `Community 98`, `Community 100`, `Community 102`, `Community 103`, `Community 106`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 113`, `Community 115`, `Community 116`, `Community 118`, `Community 119`, `Community 120`, `Community 124`, `Community 125`, `Community 126`, `Community 127`, `Community 130`, `Community 131`, `Community 132`, `Community 134`, `Community 135`, `Community 136`, `Community 142`, `Community 144`, `Community 145`, `Community 150`, `Community 162`?**
  _High betweenness centrality (0.134) - this node is a cross-community bridge._
- **What connects `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.03679866737336261 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 97` to `Community 1`, `Community 13`, `Community 17`, `Community 22`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 32`, `Community 33`, `Community 35`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 43`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 59`, `Community 60`, `Community 62`, `Community 64`, `Community 66`, `Community 70`, `Community 71`, `Community 72`, `Community 74`, `Community 75`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 83`, `Community 84`, `Community 85`, `Community 87`, `Community 88`, `Community 92`, `Community 93`, `Community 94`, `Community 95`, `Community 96`, `Community 100`, `Community 102`, `Community 105`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 113`, `Community 115`, `Community 116`, `Community 118`, `Community 119`, `Community 120`, `Community 122`, `Community 126`, `Community 130`, `Community 132`, `Community 134`, `Community 136`, `Community 137`, `Community 147`, `Community 148`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.041295057599405424 - nodes in this community are weakly interconnected._
- **Why does `formatDay()` connect `Community 14` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 133`, `Community 6`, `Community 7`, `Community 132`, `Community 9`, `Community 138`, `Community 11`, `Community 10`, `Community 12`, `Community 13`, `Community 15`, `Community 16`, `Community 17`, `Community 18`, `Community 19`, `Community 20`, `Community 21`, `Community 23`, `Community 24`, `Community 25`, `Community 5`, `Community 27`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 37`, `Community 39`, `Community 42`, `Community 54`, `Community 57`, `Community 58`, `Community 61`, `Community 62`, `Community 64`, `Community 67`, `Community 69`, `Community 73`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 94`, `Community 96`, `Community 104`, `Community 107`, `Community 124`?**
  _High betweenness centrality (0.034) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.03148016155856498 - nodes in this community are weakly interconnected._