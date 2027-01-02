# Graph Report - officeos  (2027-01-02 13:49)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9665 nodes · 49686 edges · 173 communities (169 shown, 4 thin omitted)
- Extraction: 99% EXTRACTED · 1% INFERRED · 0% AMBIGUOUS · INFERRED: 706 edges (avg confidence: 0.85)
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

## God Nodes (most connected - your core abstractions)
1. `useSession()` - 632 edges
2. `getUser()` - 621 edges
3. `useData()` - 506 edges
4. `logEvent()` - 408 edges
5. `formatDay()` - 400 edges
6. `useToast()` - 364 edges
7. `bump()` - 352 edges
8. `pageUrl()` - 334 edges
9. `Card()` - 325 edges
10. `save()` - 288 edges

## Surprising Connections (you probably didn't know these)
- `assetApprovers()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/EmployeeDashboard.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/Expenses.jsx → assets/js/ui/leave-view.js
- `names()` --indirect_call--> `nameOf()`  [INFERRED]
  app/src/pages/MyRequests.jsx → assets/js/ui/leave-view.js
- `MyLeave()` --indirect_call--> `cancelShortLeave()`  [INFERRED]
  app/src/pages/MyLeave.jsx → assets/js/data/leave-rules.js
- `box()` --indirect_call--> `KEY()`  [INFERRED]
  assets/js/data/exit-recovery.js → app/src/shell/navFolds.js

## Import Cycles
- 2-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/AdminHome.jsx`
- 2-file cycle: `app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/DashFrame.jsx`
- 2-file cycle: `app/src/ui/tally-import.jsx -> app/src/ui/tally.jsx -> app/src/ui/tally-import.jsx`
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 3-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/AdminHome.jsx`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (173 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (248): ChartCard(), monthSpan(), emptyNode(), statusPillEl(), ACTIVITY_SOURCES, activityItems(), AdminDashboard(), APPROVAL_TEXT (+240 more)

### Community 1 - "Community 1"
Cohesion: 0.02
Nodes (189): HeatGrid(), levelOf(), cleanId(), statusRank(), DECISION_CATS, decisionNotices(), fromHistory(), make() (+181 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (174): described(), Field(), Input(), Select(), Switch(), TextArea(), Modal(), bump() (+166 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (165): StatStrip(), Segmented(), EmptyState(), Card(), useData(), settlementUrl(), Application(), Candidate() (+157 more)

### Community 4 - "Community 4"
Cohesion: 0.03
Nodes (153): NO_DATA, TableDetached, AWAY_DEFAULT_M, AWAY_LABEL, awayOf(), awayRadiusM(), awayText(), FLAG_EXPORT (+145 more)

### Community 5 - "Community 5"
Cohesion: 0.03
Nodes (149): badgeOf(), NotBuilt(), Reason(), DecisionButtons(), useDecision(), NumberOpen(), RowsSheet(), SkeletonRows() (+141 more)

### Community 6 - "Community 6"
Cohesion: 0.04
Nodes (152): Engagement(), TABS, ManageEvents(), Upcoming(), when(), PollForm(), Polls(), Results() (+144 more)

### Community 7 - "Community 7"
Cohesion: 0.05
Nodes (137): Badge(), CHIP_ARROW, DeltaChip(), Icon(), PersonCell(), Ring(), Spark(), StatCard() (+129 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (136): useConfirm(), Act(), EmptyLine(), Glyph(), iconFor(), Kv(), PRODUCT, tabTitle() (+128 more)

### Community 9 - "Community 9"
Cohesion: 0.03
Nodes (145): Clamp(), Actions(), BADGE, claimsText(), EMPTY, entryOf(), Expenses(), ICONS (+137 more)

### Community 10 - "Community 10"
Cohesion: 0.04
Nodes (130): NO_DATA, DateRange(), FilterBar(), FilterSearch(), FilterSelect(), PRESETS, rangeFor(), initialsOf() (+122 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (138): ASSET_STATUS_KEYS, ASSET_STATUSES, ASSET_TYPES, CATEGORIES, CATEGORY_KEYS, changeFor(), CONDITIONS, LOCATIONS (+130 more)

### Community 12 - "Community 12"
Cohesion: 0.03
Nodes (140): assetWhat(), assetTitle(), requestWords(), allAssetRequests(), CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest() (+132 more)

### Community 13 - "Community 13"
Cohesion: 0.03
Nodes (120): itRows(), ok, NAV, OTHER_PAGES, getCurrentRole(), getCurrentUser(), getCurrentUserId(), getCurrentUserLabel() (+112 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (133): Adjust(), Appeals(), Board(), Calibration(), Distribution(), Reviewers(), SelfDoor(), Sheet() (+125 more)

### Community 15 - "Community 15"
Cohesion: 0.03
Nodes (127): ASSET_FLOW, CORRECTION_FLOW, decider(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW (+119 more)

### Community 16 - "Community 16"
Cohesion: 0.05
Nodes (120): runRows(), monthlyRuns(), alertText(), approverNames(), B(), checks(), dayOf(), DONE (+112 more)

### Community 17 - "Community 17"
Cohesion: 0.04
Nodes (118): people(), applyPermissions(), salaryProposals(), renderHeadcount(), asRequest(), DECIDED, decisionDays(), DECISIONS (+110 more)

### Community 18 - "Community 18"
Cohesion: 0.04
Nodes (102): Guides(), Helped(), pageElement(), router, ATT_REQUESTS, ATTENDANCE_SOURCES, BULK_ATTENDANCE, CALENDAR (+94 more)

### Community 19 - "Community 19"
Cohesion: 0.05
Nodes (103): Hit(), results(), SEARCH_ICON, SearchBox(), approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER (+95 more)

### Community 20 - "Community 20"
Cohesion: 0.06
Nodes (99): datesOf(), extraOfficesStart(), LIVE, MyPlacesCard(), personName(), PLACE_FLOW, placeDetails(), placeRows() (+91 more)

### Community 21 - "Community 21"
Cohesion: 0.05
Nodes (54): git(), escaped(), first_failure(), main(), one(), summary(), audit_kinds(), check() (+46 more)

### Community 22 - "Community 22"
Cohesion: 0.05
Nodes (76): ConfirmContext, ConfirmDialog(), ConfirmProvider(), CloseIcon(), DISCARD, focusables(), useDialogFocus(), useScrollLock() (+68 more)

### Community 23 - "Community 23"
Cohesion: 0.06
Nodes (96): ADDABLE, cardHref(), CardLink(), Content(), EntryDialog(), FULL_PAGES, GROUPS, ImportDialog() (+88 more)

### Community 24 - "Community 24"
Cohesion: 0.05
Nodes (84): Pill(), StatusPill(), Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF (+76 more)

### Community 25 - "Community 25"
Cohesion: 0.07
Nodes (90): reviewCycle(), blankCycle(), CountDots(), CYCLE_TONE, Cycles(), Mine(), MyGoals(), People() (+82 more)

### Community 26 - "Community 26"
Cohesion: 0.05
Nodes (84): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+76 more)

### Community 27 - "Community 27"
Cohesion: 0.06
Nodes (87): MoreText(), blank(), DelegationCard(), DelegationRow(), FlagChips(), flagWords(), HandedOnCard(), nameOf() (+79 more)

### Community 28 - "Community 28"
Cohesion: 0.04
Nodes (80): bankSet(), celebrationFields(), EXTRA_IDS, Form(), LIST, MONTHS, OVERRIDES_HINT, plural() (+72 more)

### Community 29 - "Community 29"
Cohesion: 0.12
Nodes (86): itDeskNumbers(), dashCounts(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS (+78 more)

### Community 30 - "Community 30"
Cohesion: 0.10
Nodes (84): addAsset(), ASSET_FIELDS, assetFields(), blankField(), completeDetails(), DEP_FIELDS, depFields(), DETAIL_FIELDS (+76 more)

### Community 31 - "Community 31"
Cohesion: 0.04
Nodes (68): ASSETS, ATTENDANCE, ImportAssets, ImportAttendance, ImportLeave, ImportLicences, ImportStock, LEAVE (+60 more)

### Community 32 - "Community 32"
Cohesion: 0.09
Nodes (87): bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), GoalStatus(), HEALTH_DOM (+79 more)

### Community 33 - "Community 33"
Cohesion: 0.06
Nodes (81): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+73 more)

### Community 34 - "Community 34"
Cohesion: 0.07
Nodes (80): actorWith(), addDepartment(), addItDepartment(), addUser(), adminOnly(), approvedMonthCovering(), approvedMonths(), approvedRunMonths() (+72 more)

### Community 35 - "Community 35"
Cohesion: 0.07
Nodes (80): addRecommendedBonus(), bonusesFor(), bonusRange(), grossNow(), incrementsFor(), linkOf(), proposalOf(), proposeFromRecommendation() (+72 more)

### Community 36 - "Community 36"
Cohesion: 0.05
Nodes (76): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+68 more)

### Community 37 - "Community 37"
Cohesion: 0.06
Nodes (78): ApplyLeave(), balanceOn(), balanceRows(), ERROR_ID, FOCUS, Kv(), typeMeta(), Calendar() (+70 more)

### Community 38 - "Community 38"
Cohesion: 0.05
Nodes (73): ActionsCell(), changesAtOnce(), editBlocked(), proposalDecidersFor(), actionsHead, arrowIcon(), byId(), decidedAt() (+65 more)

### Community 39 - "Community 39"
Cohesion: 0.06
Nodes (70): empty(), eventsFor(), read(), PAY_STATE, applications(), base(), hiringFunnel(), offerAcceptance() (+62 more)

### Community 40 - "Community 40"
Cohesion: 0.05
Nodes (64): PAGE, APPEARANCE, BUDGETS, CANDIDATE, CONNECTED_APP, CONNECTED_APPS, DOCUMENTS, EXITS (+56 more)

### Community 41 - "Community 41"
Cohesion: 0.08
Nodes (70): advanceSource(), change(), heldFor(), instalmentFor(), instalmentsFor(), monthAfter(), nextDue(), PLAN_MONTHS_DEFAULT (+62 more)

### Community 42 - "Community 42"
Cohesion: 0.10
Nodes (71): applyCorrection(), applyDayFix(), asOpened(), attendance, byName(), chain, checkAgainstRecord(), checkIn() (+63 more)

### Community 43 - "Community 43"
Cohesion: 0.07
Nodes (69): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+61 more)

### Community 44 - "Community 44"
Cohesion: 0.08
Nodes (63): Avatar(), AvatarStack(), Card(), Chip(), EmptyState(), Icon(), MaybeLink(), ProgressBar() (+55 more)

### Community 45 - "Community 45"
Cohesion: 0.11
Nodes (67): Content(), dueTasks(), AssignDialog(), dayText(), DueChip(), people(), PRIORITY_LABEL, PRIORITY_LOOK (+59 more)

### Community 46 - "Community 46"
Cohesion: 0.08
Nodes (63): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), taxedOf(), taxOn(), tdsFor() (+55 more)

### Community 47 - "Community 47"
Cohesion: 0.06
Nodes (60): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+52 more)

### Community 48 - "Community 48"
Cohesion: 0.09
Nodes (62): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+54 more)

### Community 49 - "Community 49"
Cohesion: 0.09
Nodes (64): b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure(), createAccount() (+56 more)

### Community 50 - "Community 50"
Cohesion: 0.06
Nodes (53): APP_ALSO, routeAccess(), ALL_PAGES, LEAVE_POLICY_PAGE, MAIL_OUTBOX, PUBLIC_PAGES, RATES_RULES, ASSET_NAV_PERMISSION (+45 more)

### Community 51 - "Community 51"
Cohesion: 0.10
Nodes (59): BLANK_COURSE, CAT_DOM, Catalogue(), Content(), Learning(), Manage(), meta(), Mine() (+51 more)

### Community 52 - "Community 52"
Cohesion: 0.06
Nodes (55): TEAM_ATTENDANCE, TONE_DOM, Attention(), clock12(), DashFrame(), firstName(), greetingFor(), Hero() (+47 more)

### Community 53 - "Community 53"
Cohesion: 0.10
Nodes (58): openAdvancesOf(), copy(), iso(), itemsWaitingOf(), markPayNoticeRead(), payNotices(), keepPay(), payBox() (+50 more)

### Community 54 - "Community 54"
Cohesion: 0.07
Nodes (45): CrashForTests(), ErrorBoundary, COMPANY, companyInitial(), signInAs(), AuthLayout(), BrandPanel(), DEMO_PICKS (+37 more)

### Community 55 - "Community 55"
Cohesion: 0.08
Nodes (55): asTextFormula(), CSV_LIMITS, decodeText(), RFC-4180, parseCsv(), protectCell(), quote(), RISKY_START (+47 more)

### Community 56 - "Community 56"
Cohesion: 0.10
Nodes (53): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+45 more)

### Community 57 - "Community 57"
Cohesion: 0.08
Nodes (55): registerBox, sample(), SAMPLE_AT(), qtyHundredths(), stockApplyRow(), stockContext(), addDays(), at() (+47 more)

### Community 58 - "Community 58"
Cohesion: 0.09
Nodes (53): peopleMoves(), itItem(), ox1Waiting(), shiftItem(), planTaskItem(), activeUser(), box(), changeTask() (+45 more)

### Community 59 - "Community 59"
Cohesion: 0.09
Nodes (54): wishNews(), BANNER, CelebrationBanner(), CelebrationsCard(), clock(), Confetti(), Face(), first() (+46 more)

### Community 60 - "Community 60"
Cohesion: 0.07
Nodes (56): KEY(), remove(), resetAnnouncements(), resetAssetRegister(), resetAttendanceBulk(), resetAuditTrail(), creditOvertime(), plusDays() (+48 more)

### Community 61 - "Community 61"
Cohesion: 0.11
Nodes (54): AckButton(), DOM, goalRow(), MyPlans(), PersonPlans(), PlanBody(), PlanDialog(), PlanForm() (+46 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (53): viewOf(), mayCompleteVisitDay(), hasPermission(), resetDevices(), active(), allProfileChanges(), BANK_KEYS, bankTogether() (+45 more)

### Community 63 - "Community 63"
Cohesion: 0.08
Nodes (52): allCompOff(), compOffFor(), compOffShield(), copy(), store, copy(), deviceLabel(), devicesFor() (+44 more)

### Community 64 - "Community 64"
Cohesion: 0.09
Nodes (53): newest(), oldest(), read(), when(), shiftName(), approverWords(), DayFixDialog(), described() (+45 more)

### Community 65 - "Community 65"
Cohesion: 0.07
Nodes (51): BellReminders(), Icon(), ICONS, issuedOn(), LetterDialog(), LetterPaper(), MyLettersCard(), RemindersCard() (+43 more)

### Community 66 - "Community 66"
Cohesion: 0.12
Nodes (53): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+45 more)

### Community 67 - "Community 67"
Cohesion: 0.08
Nodes (47): waitingCount(), masterListOf(), APP_NAV, masterItem(), recentPages(), BottomBar(), Icon(), PHONE (+39 more)

### Community 68 - "Community 68"
Cohesion: 0.12
Nodes (51): Content(), issuedOn(), IssueForm(), Letters(), VoidForm(), active(), addLetter(), allLetters() (+43 more)

### Community 69 - "Community 69"
Cohesion: 0.13
Nodes (52): RKEY(), dayText(), applyDueExits(), clean(), close(), completeExit(), completeExitProblem(), copy() (+44 more)

### Community 70 - "Community 70"
Cohesion: 0.10
Nodes (49): discardChanges(), discardHooks, isDirty(), listeners, setDirty(), subscribe(), useDirty(), cache (+41 more)

### Community 71 - "Community 71"
Cohesion: 0.12
Nodes (51): AddLine(), CADENCE_OPTIONS, NEXT_DAYS, Notes(), OneOnOnes(), OneOnOneView(), TONE, save() (+43 more)

### Community 72 - "Community 72"
Cohesion: 0.10
Nodes (46): Content(), ItDashboard(), latest(), RequestTable(), view(), EMPTY, Form(), ItNew() (+38 more)

### Community 73 - "Community 73"
Cohesion: 0.12
Nodes (49): FeedbackSection(), GiveDialog(), KIND_DOM, Piece(), TeamFeedback(), VIEWS, companyValues(), ABOUT_MAX (+41 more)

### Community 74 - "Community 74"
Cohesion: 0.12
Nodes (49): noteFree(), ACCURACY_FLAG_M, ACCURACY_REFUSE_M, active(), ADDRESS_MAX, assignVisit(), build(), cancelVisit() (+41 more)

### Community 75 - "Community 75"
Cohesion: 0.07
Nodes (41): ALL_LOCATION_PERMISSIONS, ALL_PERMISSIONS, LOCATION_PERMISSIONS, PERMISSIONS, ADMIN_HELD_BACK, LOCATION_GRANTS, OVERRIDABLE, ROLE_KEYS (+33 more)

### Community 76 - "Community 76"
Cohesion: 0.13
Nodes (45): n(), perfNews(), Admin360(), AnswerDialog(), AS, asWords(), ListsToApprove(), My360() (+37 more)

### Community 77 - "Community 77"
Cohesion: 0.08
Nodes (47): decisionDate(), assetRequestDecisionsBy(), expenseDecisionsBy(), allCorrections, allLeave, asDecidedBy(), assetsDecided(), assetsPending() (+39 more)

### Community 78 - "Community 78"
Cohesion: 0.08
Nodes (43): permissionsOf(), adminCount(), IT_WAITING_KIND, MONTHS, SAVE_FAILED, sensitiveNow(), showDate(), subjectOf() (+35 more)

### Community 79 - "Community 79"
Cohesion: 0.15
Nodes (45): FundCard(), STATUS, today(), TOP, TOPUP_FLOW, VOUCHER_FLOW, custodian(), active() (+37 more)

### Community 80 - "Community 80"
Cohesion: 0.08
Nodes (43): ASSET_CATEGORY_KEYS, ASSET_STATE_KEYS, ASSET_STATES, canMove(), DATE_MAX, DATE_MIN, moveRefusal(), percent() (+35 more)

### Community 81 - "Community 81"
Cohesion: 0.10
Nodes (42): ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active(), allPolicies(), appliesTo() (+34 more)

### Community 82 - "Community 82"
Cohesion: 0.12
Nodes (46): check(), checkPerson(), moveStage(), checkCard(), reviseScorecard(), refer(), BUDGET_MAX, check() (+38 more)

### Community 83 - "Community 83"
Cohesion: 0.09
Nodes (43): ADV_TONE, ADVANCE_FLOW, advanceItem(), advanceRows(), CLAIM_KINDS, ClaimExtras(), csv(), datesOf() (+35 more)

### Community 84 - "Community 84"
Cohesion: 0.12
Nodes (45): JobHistoryCard(), RecordChangeDialog(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays() (+37 more)

### Community 85 - "Community 85"
Cohesion: 0.10
Nodes (41): rangeText(), active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns() (+33 more)

### Community 86 - "Community 86"
Cohesion: 0.10
Nodes (39): ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice(), DEFAULTS (+31 more)

### Community 87 - "Community 87"
Cohesion: 0.12
Nodes (37): paymentUrl(), payNews(), perfNewsCount(), usePrefs(), recNews(), SearchOpener(), applyTheme(), Bell() (+29 more)

### Community 88 - "Community 88"
Cohesion: 0.08
Nodes (32): AskNova(), Content(), FAQ, Help(), helpFor(), ANNOUNCEMENTS, COMPLETE_DETAILS, HELP (+24 more)

### Community 89 - "Community 89"
Cohesion: 0.11
Nodes (37): applyRows(), compactRows(), key(), setCompactRows(), load(), aBox(), cancelNoticeAction(), clean() (+29 more)

### Community 90 - "Community 90"
Cohesion: 0.13
Nodes (36): allLinks(), approvedOf(), box(), claimedOf(), claimsLinkedTo(), copy(), linkOf(), LIVE_CLAIM (+28 more)

### Community 91 - "Community 91"
Cohesion: 0.11
Nodes (38): addRow(), application(), candidateFor(), duplicatesOf(), ENDED, linkOpening(), LIVE_OFFER, log() (+30 more)

### Community 92 - "Community 92"
Cohesion: 0.16
Nodes (38): AnnouncementsCard(), active(), allAnnouncements(), ANNOUNCEMENT_LIMITS, announcementNoticesFor(), announcementsFor(), can(), confirmAnnouncement() (+30 more)

### Community 93 - "Community 93"
Cohesion: 0.16
Nodes (36): AttendanceSources(), Content(), ImportDialog(), KIND_WORDS, plural(), SourceDialog(), active(), addSource() (+28 more)

### Community 94 - "Community 94"
Cohesion: 0.10
Nodes (36): assetsFor(), actions, cardTitled(), closeIcon(), daysAway(), deactivateDialog(), deleteBtn, departmentName() (+28 more)

### Community 95 - "Community 95"
Cohesion: 0.11
Nodes (30): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+22 more)

### Community 96 - "Community 96"
Cohesion: 0.17
Nodes (35): dayProblem(), anotherSessionProblem(), checkInRefusal(), checkOutRefusal(), MODES, storedRecord(), missedCheckOut(), openRecord() (+27 more)

### Community 97 - "Community 97"
Cohesion: 0.13
Nodes (33): nameOf(), blank(), DecideDialog(), n(), Numbers(), REC_TONE, Recommendation(), recWords() (+25 more)

### Community 98 - "Community 98"
Cohesion: 0.17
Nodes (34): auditRequest(), STAGE, activeUser(), allAssignmentRows(), allDepartmentDefaults(), allSwaps(), assignMany(), assignmentsFor() (+26 more)

### Community 99 - "Community 99"
Cohesion: 0.13
Nodes (34): linkedItems(), cancelsOf(), cleanName(), isBalanced(), isObj(), readConfig(), reconcile(), stateOf() (+26 more)

### Community 100 - "Community 100"
Cohesion: 0.09
Nodes (34): clock, errorLine, grace, inBtn, lateMarks, lateNote, longDate(), modeInputs (+26 more)

### Community 101 - "Community 101"
Cohesion: 0.12
Nodes (28): figuresOf(), lopOf(), parts(), showEmployerBox(), slipsFor(), withNewEngine(), approved(), listed() (+20 more)

### Community 102 - "Community 102"
Cohesion: 0.16
Nodes (32): byTime(), calendarInterviews(), cancelInterview(), cardOf(), cardView(), change(), check(), endTime() (+24 more)

### Community 103 - "Community 103"
Cohesion: 0.14
Nodes (30): arrivals(), AXIS, chips(), chipsOrGap(), clockOf(), DAY, expectedAt(), filterDays() (+22 more)

### Community 104 - "Community 104"
Cohesion: 0.15
Nodes (29): Attachment(), DocFile(), getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile() (+21 more)

### Community 105 - "Community 105"
Cohesion: 0.10
Nodes (31): resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), resetDemoData(), avatarClass(), buildRow(), departmentName() (+23 more)

### Community 106 - "Community 106"
Cohesion: 0.18
Nodes (31): checkInChoices(), active(), card(), clip(), dateFrom(), DAYS, done(), firstName() (+23 more)

### Community 107 - "Community 107"
Cohesion: 0.17
Nodes (30): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+22 more)

### Community 108 - "Community 108"
Cohesion: 0.12
Nodes (29): addArrears(), arrearsCounts(), arrearsFor(), arrearsMonth(), arrearsOf(), dayWords(), inr(), liveItems() (+21 more)

### Community 109 - "Community 109"
Cohesion: 0.17
Nodes (31): answerOffer(), cancelOffer(), CTC_MAX, decideOffer(), deptName(), issueOffer(), JOINER_STATE, joinerDrafts() (+23 more)

### Community 110 - "Community 110"
Cohesion: 0.16
Nodes (31): allPacks(), box(), BUILT_IN_PACKS, copy(), current(), DEFAULT_PACK, editedPacks(), empty() (+23 more)

### Community 111 - "Community 111"
Cohesion: 0.14
Nodes (27): AREAS, ConnectedApps(), Content(), dayOf(), STATE_TONE, active(), appCounts(), appOf() (+19 more)

### Community 112 - "Community 112"
Cohesion: 0.12
Nodes (30): amountText(), changesXml(), CLAIM_LEDGERS, claimItem(), claimVouchers(), EARNING, entryXml(), envelope() (+22 more)

### Community 113 - "Community 113"
Cohesion: 0.14
Nodes (28): approved(), asked, field(), linkBack(), listed(), missingMonthText(), monthLabel(), openAbsence() (+20 more)

### Community 114 - "Community 114"
Cohesion: 0.17
Nodes (27): AreaPlot, BarPlot, CHART_EMPTY, chartTable(), DonutList(), DonutListPlot, fillLegend(), FlowArea() (+19 more)

### Community 115 - "Community 115"
Cohesion: 0.19
Nodes (28): date(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals() (+20 more)

### Community 116 - "Community 116"
Cohesion: 0.13
Nodes (28): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+20 more)

### Community 117 - "Community 117"
Cohesion: 0.18
Nodes (26): motionOff(), niceScale(), colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, Swatch() (+18 more)

### Community 118 - "Community 118"
Cohesion: 0.10
Nodes (20): departmentName(), initialsFrom(), orDash(), profileOf(), approvalChainText(), byName(), MAX_LEVELS, orgChart() (+12 more)

### Community 119 - "Community 119"
Cohesion: 0.22
Nodes (27): active(), add(), addTripAdvance(), ADVANCE_MAX, advancesFor(), advancesWaitingFor(), advanceWords(), allAdvances() (+19 more)

### Community 120 - "Community 120"
Cohesion: 0.16
Nodes (27): copy(), createShift(), deactivateShift(), entry(), fail(), firstProblem(), hours(), isInt() (+19 more)

### Community 121 - "Community 121"
Cohesion: 0.14
Nodes (27): cleanText(), apart(), cell(), COMPARE_STATE, compareRows(), count(), CSV_HEADINGS, decodeTally() (+19 more)

### Community 122 - "Community 122"
Cohesion: 0.11
Nodes (24): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, reportError(), startErrorLog(), who() (+16 more)

### Community 123 - "Community 123"
Cohesion: 0.17
Nodes (26): active(), actorName(), areaOf(), AREAS, auditCsv(), auditRows(), byName(), cleanAuditFilters() (+18 more)

### Community 124 - "Community 124"
Cohesion: 0.13
Nodes (25): activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el(), ensureOption() (+17 more)

### Community 125 - "Community 125"
Cohesion: 0.13
Nodes (26): addBtn, calendarCard, clearError(), dayCell(), defaultMonth(), field(), FIELDS, fillYears() (+18 more)

### Community 126 - "Community 126"
Cohesion: 0.18
Nodes (21): subscribe(), EVENTS, IdleGuard(), LOGIN, getSession(), IDLE_DEFAULT, IDLE_MAX, IDLE_MIN (+13 more)

### Community 127 - "Community 127"
Cohesion: 0.20
Nodes (23): accentHexOf(), setAccent(), baseDark(), baseLight(), chartOrder(), contrast(), DARK, derive() (+15 more)

### Community 129 - "Community 129"
Cohesion: 0.16
Nodes (21): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+13 more)

### Community 130 - "Community 130"
Cohesion: 0.11
Nodes (23): PAST_DAY_WINDOW, balanceList, chainList, clearError(), durationSelect, FIELD, form, fromInput (+15 more)

### Community 131 - "Community 131"
Cohesion: 0.16
Nodes (22): active(), box(), calendarItems(), calendarPeople(), calendarScopes(), dates(), fail(), isApprover() (+14 more)

### Community 132 - "Community 132"
Cohesion: 0.18
Nodes (17): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), Avatar(), initialsOf() (+9 more)

### Community 133 - "Community 133"
Cohesion: 0.13
Nodes (19): ABOUT, MASTER_DATA, POLICIES, LOOK_NAV, RT3_GROUPS, GROUP_DOM, INFO, PL1_NAV (+11 more)

### Community 134 - "Community 134"
Cohesion: 0.15
Nodes (21): readChosen(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent() (+13 more)

### Community 135 - "Community 135"
Cohesion: 0.18
Nodes (22): advanceVoucher(), deductionItem(), earningItem(), fyName(), guidOf(), lastDayOf(), makeVoucher(), monthName() (+14 more)

### Community 136 - "Community 136"
Cohesion: 0.13
Nodes (19): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), TallySettings(), DepartmentsMatched(), checkLedgers() (+11 more)

### Community 137 - "Community 137"
Cohesion: 0.18
Nodes (20): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+12 more)

### Community 138 - "Community 138"
Cohesion: 0.23
Nodes (18): daysText(), activeWith(), allShortLeaves(), cancelShortLeave(), copy(), fail(), intIn(), LEAVE_RULE_DEFAULTS (+10 more)

### Community 139 - "Community 139"
Cohesion: 0.21
Nodes (18): monthText(), allMileage(), box(), clean(), copy(), fail(), fuelInMonth(), KM_MAX (+10 more)

### Community 140 - "Community 140"
Cohesion: 0.15
Nodes (13): idleMinutes(), active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords() (+5 more)

### Community 141 - "Community 141"
Cohesion: 0.21
Nodes (17): admin(), compOffRule(), copy(), DEFAULT_COMP_OFF, DEFAULT_LATE_POLICY, DEFAULT_SHIFT_RULES_FROM, entry(), fail() (+9 more)

### Community 142 - "Community 142"
Cohesion: 0.24
Nodes (15): FileField(), IMPORT_NOTE, ImportBlock(), LEDGER_COLUMNS, many(), MastersSheet(), ReconcileSheet(), RESULT_COLUMNS (+7 more)

### Community 143 - "Community 143"
Cohesion: 0.22
Nodes (15): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+7 more)

### Community 144 - "Community 144"
Cohesion: 0.25
Nodes (14): axisFormat(), group, inr, sign(), upTo1, upTo2, grouped(), nf() (+6 more)

### Community 145 - "Community 145"
Cohesion: 0.30
Nodes (15): addDays(), Calendar(), Chip(), chipText(), DAY_NAMES, DayList(), DayPanel(), dayWords() (+7 more)

### Community 146 - "Community 146"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 147 - "Community 147"
Cohesion: 0.27
Nodes (14): accountOf(), fail(), lockedOnly(), mayUnlock(), pendingUnlockRequests(), resolveUnlockRequest(), stillLocked(), unlockRequestItem() (+6 more)

### Community 148 - "Community 148"
Cohesion: 0.12
Nodes (8): APP_STATE, dateFilters, daysBetween(), deptName(), FT1_DEFS, FT1_GROUPS, LIVE_EXIT, nameOf()

### Community 149 - "Community 149"
Cohesion: 0.25
Nodes (14): candidatesFor(), searchCandidates(), mayRecordOutcome(), box(), markRecNoticeRead(), person(), recent(), recNotices() (+6 more)

### Community 150 - "Community 150"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 151 - "Community 151"
Cohesion: 0.29
Nodes (14): openMore(), after(), blankSession(), daySummary(), gapMinutes(), MAX_SESSION_MIN, mins(), newSession() (+6 more)

### Community 152 - "Community 152"
Cohesion: 0.18
Nodes (14): ASK_VERB, HINGLISH, inLang(), novaLang(), PHRASES, RAISE_VERB, SAY, sentences() (+6 more)

### Community 153 - "Community 153"
Cohesion: 0.28
Nodes (14): itemOfSource(), referralsDue(), panelChoices(), applicationOf(), BONUS_DAYS, BONUS_STATE, bonusEarned(), bonusOf() (+6 more)

### Community 154 - "Community 154"
Cohesion: 0.25
Nodes (13): subscribePrefs(), apply(), fadeOnce(), listeners, NAV_KEY, personKey(), read(), setWide() (+5 more)

### Community 155 - "Community 155"
Cohesion: 0.21
Nodes (13): chipFor(), COMPANY_ROW, fail(), festivalDays(), festivalFor(), FESTIVALS, festivalThemes(), KNOWN (+5 more)

### Community 156 - "Community 156"
Cohesion: 0.23
Nodes (12): copy(), DEFAULT_LEAVE_FROM, DEFAULT_STATUTORY_FROM, entry(), fail(), isDay(), isMonth(), newestApproved() (+4 more)

### Community 157 - "Community 157"
Cohesion: 0.33
Nodes (11): useMedia(), askTour(), clearTourAsk(), HOME, key(), markTourSeen(), shownBox(), Tour() (+3 more)

### Community 158 - "Community 158"
Cohesion: 0.27
Nodes (11): allEvents(), createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay(), employmentPeriod(), employmentState() (+3 more)

### Community 159 - "Community 159"
Cohesion: 0.26
Nodes (10): RESET_WORD, RESET_CONFIRM, KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything() (+2 more)

### Community 160 - "Community 160"
Cohesion: 0.33
Nodes (11): active(), empty(), lastNudgedAt(), markReminderRead(), mayNudge(), NUDGE_GAP_MIN, nudgeWait(), overdueNow() (+3 more)

### Community 161 - "Community 161"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 162 - "Community 162"
Cohesion: 0.27
Nodes (9): DEFAULT_ACCENT, ON_ACCENT_FALLBACK, drawNovaFavicon(), faviconSvg(), hex(), resolved(), startNovaFavicon(), BARS (+1 more)

### Community 163 - "Community 163"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 164 - "Community 164"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 165 - "Community 165"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 166 - "Community 166"
Cohesion: 0.48
Nodes (5): arrange(), band(), columnsFor(), HomeLayout(), place()

### Community 167 - "Community 167"
Cohesion: 0.57
Nodes (6): edges(), revealPicked(), scan(), startTabStrips(), wire(), wired

### Community 168 - "Community 168"
Cohesion: 0.67
Nodes (6): Select(), choose(), hide(), onKeyDown(), show(), typeAhead()

### Community 169 - "Community 169"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

## Knowledge Gaps
- **3 isolated node(s):** `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1629 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 62` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 16`, `Community 17`, `Community 19`, `Community 20`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 32`, `Community 33`, `Community 34`, `Community 35`, `Community 37`, `Community 38`, `Community 39`, `Community 41`, `Community 42`, `Community 43`, `Community 44`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 56`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 63`, `Community 64`, `Community 65`, `Community 66`, `Community 68`, `Community 69`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 81`, `Community 83`, `Community 84`, `Community 85`, `Community 87`, `Community 89`, `Community 90`, `Community 92`, `Community 93`, `Community 94`, `Community 96`, `Community 97`, `Community 98`, `Community 99`, `Community 100`, `Community 101`, `Community 102`, `Community 104`, `Community 106`, `Community 107`, `Community 110`, `Community 111`, `Community 113`, `Community 115`, `Community 116`, `Community 118`, `Community 119`, `Community 120`, `Community 123`, `Community 125`, `Community 129`, `Community 130`, `Community 131`, `Community 135`, `Community 137`, `Community 138`, `Community 140`, `Community 141`, `Community 143`, `Community 147`, `Community 148`, `Community 149`, `Community 153`, `Community 155`, `Community 156`, `Community 158`, `Community 160`, `Community 163`?**
  _High betweenness centrality (0.108) - this node is a cross-community bridge._
- **What connects `RFC-4180`, `RFC-4180`, `../../../THIRD-PARTY-NOTICES.txt?raw` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.02342321423388384 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 6` to `Community 5`, `Community 9`, `Community 10`, `Community 14`, `Community 19`, `Community 20`, `Community 23`, `Community 25`, `Community 27`, `Community 29`, `Community 30`, `Community 32`, `Community 35`, `Community 37`, `Community 39`, `Community 41`, `Community 43`, `Community 45`, `Community 48`, `Community 49`, `Community 51`, `Community 53`, `Community 55`, `Community 57`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 68`, `Community 69`, `Community 71`, `Community 73`, `Community 74`, `Community 76`, `Community 78`, `Community 79`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 87`, `Community 89`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 95`, `Community 97`, `Community 98`, `Community 99`, `Community 102`, `Community 104`, `Community 106`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 115`, `Community 116`, `Community 119`, `Community 123`, `Community 131`, `Community 137`, `Community 138`, `Community 139`, `Community 140`, `Community 142`, `Community 153`, `Community 155`, `Community 160`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.024923181973369752 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 2` to `Community 0`, `Community 1`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 136`, `Community 132`, `Community 13`, `Community 14`, `Community 15`, `Community 142`, `Community 145`, `Community 18`, `Community 19`, `Community 20`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 27`, `Community 28`, `Community 29`, `Community 157`, `Community 32`, `Community 33`, `Community 36`, `Community 37`, `Community 44`, `Community 45`, `Community 50`, `Community 51`, `Community 52`, `Community 54`, `Community 56`, `Community 59`, `Community 61`, `Community 64`, `Community 65`, `Community 67`, `Community 68`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 76`, `Community 79`, `Community 83`, `Community 84`, `Community 86`, `Community 87`, `Community 88`, `Community 92`, `Community 93`, `Community 97`, `Community 101`, `Community 104`, `Community 111`, `Community 114`, `Community 126`?**
  _High betweenness centrality (0.037) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.04982088729677597 - nodes in this community are weakly interconnected._