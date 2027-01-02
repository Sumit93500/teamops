# Graph Report - officeos  (2027-01-02 13:16)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 9664 nodes · 49684 edges · 179 communities (175 shown, 4 thin omitted)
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
- Community 172
- Community 173
- Community 174
- Community 175
- Community 176
- Community 177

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
- `Content()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `Guides()` --indirect_call--> `can()`  [INFERRED]
  app/src/pages/Help.jsx → assets/js/core/rbac.js
- `signedIn()` --calls--> `getCurrentUserId()`  [EXTRACTED]
  app/src/shell/ox1Access.js → assets/js/core/auth.js
- `CompanyProfile()` --indirect_call--> `updateCompanyProfile()`  [INFERRED]
  app/src/pages/CompanyProfile.jsx → assets/js/data/company-store.js
- `DeptForm()` --indirect_call--> `addDepartment()`  [INFERRED]
  app/src/pages/Departments.jsx → assets/js/data/store.js

## Import Cycles
- 2-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/AdminHome.jsx`
- 2-file cycle: `app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/DashFrame.jsx`
- 2-file cycle: `app/src/ui/tally-import.jsx -> app/src/ui/tally.jsx -> app/src/ui/tally-import.jsx`
- 2-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approvers.js`
- 2-file cycle: `assets/js/data/holidays.js -> assets/js/data/store.js -> assets/js/data/holidays.js`
- 2-file cycle: `app/src/components/Confirm.jsx -> app/src/components/Modal.jsx -> app/src/components/Confirm.jsx`
- 3-file cycle: `app/src/ui/AdminHome.jsx -> app/src/ui/DashFrame.jsx -> app/src/ui/RoleHome.jsx -> app/src/ui/AdminHome.jsx`
- 3-file cycle: `assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/workflow-settings.js -> assets/js/data/approvers.js`
- 3-file cycle: `assets/js/data/approval-chain.js -> assets/js/data/approvers.js -> assets/js/data/leave-store.js -> assets/js/data/approval-chain.js`
- 4-file cycle: `app/src/nova/Nova.jsx -> app/src/pages/Help.jsx -> app/src/ui/OwnPage.jsx -> app/src/shell/Shell.jsx -> app/src/nova/Nova.jsx`

## Communities (179 total, 4 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.02
Nodes (243): PAGE, NotPorted(), ABOUT, Content(), ExportData(), firstOfMonth(), MAX, AskNova() (+235 more)

### Community 1 - "Community 1"
Cohesion: 0.04
Nodes (248): useConfirm(), described(), Field(), Input(), Select(), Switch(), TextArea(), Card() (+240 more)

### Community 2 - "Community 2"
Cohesion: 0.02
Nodes (210): Badge(), badgeOf(), CHIP_ARROW, DeltaChip(), Icon(), NotBuilt(), PersonCell(), Reason() (+202 more)

### Community 3 - "Community 3"
Cohesion: 0.02
Nodes (194): ChartCard(), emptyNode(), statusPillEl(), TableDetached, awayText(), stampKey(), ACTIVITY_SOURCES, activityItems() (+186 more)

### Community 4 - "Community 4"
Cohesion: 0.04
Nodes (170): DateRange(), DownloadMenu(), FilterBar(), FilterSearch(), FilterSelect(), IconButton(), PRESETS, rangeFor() (+162 more)

### Community 5 - "Community 5"
Cohesion: 0.02
Nodes (180): CHAIN, closeAssetRequest(), decideAssetRequest(), fulfilAssetRequest(), holdersOf(), holdsStage(), isActive(), isHeldFor() (+172 more)

### Community 6 - "Community 6"
Cohesion: 0.03
Nodes (158): monthSpan(), HeatGrid(), levelOf(), cleanId(), CORRECTION_FLOW, activityNodes(), activityText(), CardTitle() (+150 more)

### Community 7 - "Community 7"
Cohesion: 0.03
Nodes (143): DECISION_CATS, decisionNotices(), fromHistory(), make(), norm(), NOTICES_FROM, REFUSED, VERB (+135 more)

### Community 8 - "Community 8"
Cohesion: 0.03
Nodes (133): ok, NAV, OTHER_PAGES, getCurrentRole(), getCurrentUser(), getCurrentUserLabel(), isSignedIn(), signOut() (+125 more)

### Community 9 - "Community 9"
Cohesion: 0.04
Nodes (122): Segmented(), initialsOf(), getVersion(), subscribe(), tabTitle(), signOutNow(), useVersion(), clearNovaChat() (+114 more)

### Community 10 - "Community 10"
Cohesion: 0.03
Nodes (124): ASSET_FLOW, decider(), EXPENSE_FLOW, IT_FLOW, LEAVE_FLOW, LOCATION_FLOW, OVERRIDE_FLOW, OVERTIME_FLOW (+116 more)

### Community 11 - "Community 11"
Cohesion: 0.03
Nodes (102): refreshPrefs(), ChangePassword(), Password(), celebrationFields(), Content(), EXTRA_IDS, Form(), LIST (+94 more)

### Community 12 - "Community 12"
Cohesion: 0.04
Nodes (118): names(), withText(), withWords(), CATEGORIES, CATEGORY_KEYS, chainFor(), EXPENSE_POLICY, needsReceipt() (+110 more)

### Community 13 - "Community 13"
Cohesion: 0.05
Nodes (112): chainEvents(), Actions(), entryOf(), Muted(), names(), onDay(), on(), taskDetails() (+104 more)

### Community 14 - "Community 14"
Cohesion: 0.06
Nodes (107): Content(), ICON, PayrollInputs(), piTab(), TABS, ArrearsCard(), ArrearsTab(), RecommendedBonuses() (+99 more)

### Community 15 - "Community 15"
Cohesion: 0.05
Nodes (108): balanceOn(), balanceRows(), FinanceDashboard(), monthlyRuns(), people(), short(), shortWithYear(), alertText() (+100 more)

### Community 16 - "Community 16"
Cohesion: 0.04
Nodes (103): movementEvent(), applyPermissions(), inventoryValueChart(), ASSET_STATUSES, stockBarPercent(), allItems(), allVendors(), inventoryTotals() (+95 more)

### Community 17 - "Community 17"
Cohesion: 0.09
Nodes (101): itDeskNumbers(), dashCounts(), overridesOf(), permissionsOf(), listAssets(), active(), adminCount(), audit() (+93 more)

### Community 18 - "Community 18"
Cohesion: 0.05
Nodes (54): git(), escaped(), first_failure(), main(), one(), summary(), audit_kinds(), check() (+46 more)

### Community 19 - "Community 19"
Cohesion: 0.06
Nodes (96): datesOf(), LIVE, MyPlacesCard(), personName(), PLACE_FLOW, placeRows(), PlaceSettingsCard(), REVIEW_FLOW (+88 more)

### Community 20 - "Community 20"
Cohesion: 0.05
Nodes (94): ALSO_FOR_MANAGERS, ROUTES, allEvents(), createdOnOf(), officeDayOf(), read(), recordCreated(), createdDay() (+86 more)

### Community 21 - "Community 21"
Cohesion: 0.05
Nodes (86): Clamp(), Skeleton(), SkeletonCard(), SkeletonRows(), SkeletonStats(), decisionOf(), cellNode(), colsKey() (+78 more)

### Community 22 - "Community 22"
Cohesion: 0.07
Nodes (78): Application(), Candidate(), Content(), DONE, LIVE_OFFER, Referrals(), AnswerDialog(), Content() (+70 more)

### Community 23 - "Community 23"
Cohesion: 0.08
Nodes (87): BLANK, Content(), HelpdeskQueue(), ICON, opts(), Queue(), bytesOf(), Content() (+79 more)

### Community 24 - "Community 24"
Cohesion: 0.08
Nodes (86): anotherSessionProblem(), applyCorrection(), asOpened(), attendance, byName(), chain, checkAgainstRecord(), checkIn() (+78 more)

### Community 25 - "Community 25"
Cohesion: 0.05
Nodes (81): CheckInPanel(), ShiftTop(), Summary(), Timeline(), useMinute(), whereWords(), duration(), FLAG_WORDS (+73 more)

### Community 26 - "Community 26"
Cohesion: 0.08
Nodes (86): Appeals(), Board(), Calibration(), Distribution(), Reviewers(), SelfDoor(), Sheet(), Steps() (+78 more)

### Community 27 - "Community 27"
Cohesion: 0.05
Nodes (79): Act(), EmptyLine(), Glyph(), iconFor(), Kv(), ACTION, askWhom(), ChangeForm() (+71 more)

### Community 28 - "Community 28"
Cohesion: 0.06
Nodes (82): NightFixWindow(), recordsStart(), lockedMessage(), correctionContext(), NIGHT_WINDOW_DEFAULT, NIGHT_WINDOW_MAX, nightCheckOutJudge(), nightFixHours() (+74 more)

### Community 29 - "Community 29"
Cohesion: 0.09
Nodes (84): getOffice(), addRow(), application(), candidateFor(), candidatesFor(), check(), checkPerson(), duplicatesOf() (+76 more)

### Community 30 - "Community 30"
Cohesion: 0.06
Nodes (81): defaultMonth(), DOW, EMPTY, FIELD_ID, Holidays(), holidaysOf(), Icon(), overWarning() (+73 more)

### Community 31 - "Community 31"
Cohesion: 0.06
Nodes (77): bankSet(), typed(), viewOf(), ageOn(), BANK_SET, bankSetProblem(), dobProblem(), FIELD (+69 more)

### Community 32 - "Community 32"
Cohesion: 0.07
Nodes (77): Avatar(), AvatarStack(), Card(), Chip(), EmptyState(), Icon(), MaybeLink(), Popover() (+69 more)

### Community 33 - "Community 33"
Cohesion: 0.10
Nodes (79): bytesOf(), EMPTY, FORM, fromGoal(), GoalDialog(), GoalForm(), GoalStatus(), HEALTH_DOM (+71 more)

### Community 34 - "Community 34"
Cohesion: 0.07
Nodes (77): accountOf(), b64(), b64url(), blank(), changeOwnPassword(), checkToken(), COMMON_PASSWORDS, countFailure() (+69 more)

### Community 35 - "Community 35"
Cohesion: 0.06
Nodes (74): expenseTotals(), annualTax(), computePay(), FILING_SAMPLE, filingDates(), lastDay(), leap(), lossOfPayDays() (+66 more)

### Community 36 - "Community 36"
Cohesion: 0.05
Nodes (75): activeInput, addBtn, buildCard(), clearError(), codeInput, descEl, el(), ensureOption() (+67 more)

### Community 37 - "Community 37"
Cohesion: 0.07
Nodes (72): asFields(), asForm(), BLANK, Content(), DepartmentDefaults(), MON_FIRST, NUM, Settings() (+64 more)

### Community 38 - "Community 38"
Cohesion: 0.05
Nodes (72): showEmployerBox(), approved(), listed(), missingMonthText(), monthLabel(), notesOf(), openAbsence(), orDash() (+64 more)

### Community 39 - "Community 39"
Cohesion: 0.07
Nodes (73): initialsFrom(), BANNER, CelebrationBanner(), CelebrationPrefs(), CelebrationsCard(), clock(), Confetti(), Face() (+65 more)

### Community 40 - "Community 40"
Cohesion: 0.10
Nodes (71): Content(), QuickAdd(), attentionItems(), dashPlan(), dashTiles(), dueTasks(), LISTS, num() (+63 more)

### Community 41 - "Community 41"
Cohesion: 0.08
Nodes (66): ADV_TONE, advanceItem(), advanceRows(), CLAIM_KINDS, csv(), datesOf(), payBackWords(), STATE_TONE (+58 more)

### Community 42 - "Community 42"
Cohesion: 0.08
Nodes (66): addAsset(), ASSET_FIELDS, assetFields(), blankField(), completeDetails(), DEP_FIELDS, depFields(), DETAIL_FIELDS (+58 more)

### Community 43 - "Community 43"
Cohesion: 0.06
Nodes (64): accentHexOf(), ALLOWED, applyAccentVars(), applyPrefs(), carryOver(), changed(), clean(), darkDevice() (+56 more)

### Community 44 - "Community 44"
Cohesion: 0.06
Nodes (53): MAX_QTY, ISSUES, anyDate(), ASSET_COLUMNS, assetApplyRow(), assetContext(), ASSETS_FORM, byName() (+45 more)

### Community 45 - "Community 45"
Cohesion: 0.07
Nodes (61): actionWords(), Countdown(), GradeNoticeCard(), NoticeCard(), NoticeCell(), NoticeKv(), NoticeLine(), reasonField (+53 more)

### Community 46 - "Community 46"
Cohesion: 0.08
Nodes (65): blankCycle(), CountDots(), CYCLE_TONE, Cycles(), Mine(), MyGoals(), People(), Performance() (+57 more)

### Community 47 - "Community 47"
Cohesion: 0.07
Nodes (61): Content(), GroupNames(), whoWords(), applications(), base(), hiringFunnel(), offerAcceptance(), openings() (+53 more)

### Community 48 - "Community 48"
Cohesion: 0.07
Nodes (63): active(), BULK_LEAVE_TYPES, BULK_MARKS, bulkBatches(), bulkMark(), bulkPeople(), bulkPreview(), clock() (+55 more)

### Community 49 - "Community 49"
Cohesion: 0.09
Nodes (63): daysText(), dayText(), MON, MONTH, pad(), rangeText(), activeWith(), allShortLeaves() (+55 more)

### Community 50 - "Community 50"
Cohesion: 0.08
Nodes (61): active(), allKeys(), applyChecked(), applyImport(), can(), checkImport(), checkTable(), clean() (+53 more)

### Community 51 - "Community 51"
Cohesion: 0.08
Nodes (60): MoreText(), blank(), DelegationCard(), DelegationRow(), flagWords(), HandedOnCard(), nameOf(), range() (+52 more)

### Community 52 - "Community 52"
Cohesion: 0.07
Nodes (56): figuresOf(), lopOf(), parts(), runRows(), slipsFor(), withNewEngine(), cell(), minutesText() (+48 more)

### Community 53 - "Community 53"
Cohesion: 0.07
Nodes (60): claimText(), ActionsCell(), B(), byName(), changesAtOnce(), editBlocked(), formulaText(), monthlyCost() (+52 more)

### Community 54 - "Community 54"
Cohesion: 0.11
Nodes (60): RKEY(), activeUser(), changeTask(), mayManage(), ownersOf(), runsPlan(), visibleTasks(), applyDueExits() (+52 more)

### Community 55 - "Community 55"
Cohesion: 0.10
Nodes (54): monthLabel(), now(), pct(), SalaryPlan(), slabRows(), slabText(), TaxExplain(), UnverifiedNote() (+46 more)

### Community 56 - "Community 56"
Cohesion: 0.10
Nodes (55): AnswerForm(), blank(), CountTable(), DOM, Gauge(), ManageSurveys(), measure(), Question() (+47 more)

### Community 57 - "Community 57"
Cohesion: 0.10
Nodes (57): recordSettlementRecoveries(), logEvent(), copy(), noticeActions(), inputsFor(), copy(), iso(), itemsWaitingOf() (+49 more)

### Community 58 - "Community 58"
Cohesion: 0.10
Nodes (52): DOM, MyOpenings(), MyReferrals(), Openings(), Referrals(), Candidates(), Content(), RecruitmentOpening() (+44 more)

### Community 59 - "Community 59"
Cohesion: 0.13
Nodes (53): Content(), CountForm(), FundCard(), FundForm(), PettyCash(), STATUS, today(), TOP (+45 more)

### Community 60 - "Community 60"
Cohesion: 0.08
Nodes (50): sentTo(), active(), box(), calendarItems(), calendarPeople(), calendarScopes(), dates(), fail() (+42 more)

### Community 61 - "Community 61"
Cohesion: 0.11
Nodes (51): FeedbackSection(), GiveDialog(), KIND_DOM, Piece(), VIEWS, dayOf(), box, companyValues() (+43 more)

### Community 62 - "Community 62"
Cohesion: 0.11
Nodes (51): average(), InterviewItem(), OUTCOME_DOM, OutcomeDialog(), REC_DOM, Scale(), Scorecard(), Scorecards() (+43 more)

### Community 63 - "Community 63"
Cohesion: 0.08
Nodes (48): subscribePrefs(), recentPages(), cache, listeners, memory, OPEN_KEY(), read(), rememberedOpen() (+40 more)

### Community 64 - "Community 64"
Cohesion: 0.08
Nodes (48): ACTION_MARK, contextFor(), EMOJI, emojiFor(), hinted(), hintKey(), Icon(), markHinted() (+40 more)

### Community 65 - "Community 65"
Cohesion: 0.12
Nodes (51): DOM, goalRow(), MyPlans(), PersonPlans(), PlanBody(), PlanRows(), PlansTab(), spread() (+43 more)

### Community 66 - "Community 66"
Cohesion: 0.12
Nodes (52): holidaysIn(), active(), answer(), applyLeave(), approvals(), attendanceMonth(), attendanceToday(), bare() (+44 more)

### Community 67 - "Community 67"
Cohesion: 0.05
Nodes (37): companyInitial(), signInAs(), clearError(), DEMO_USERS, escapeHtml(), MAIN, PublicPage(), RAW (+29 more)

### Community 68 - "Community 68"
Cohesion: 0.10
Nodes (45): Detail(), PolicyText(), ACK_STATUS, acknowledgePolicy(), ackRowsFor(), acks, ackState(), active() (+37 more)

### Community 69 - "Community 69"
Cohesion: 0.14
Nodes (46): Announcements(), audienceText(), Content(), dateOf(), nameOf(), OFF, Post(), Words() (+38 more)

### Community 70 - "Community 70"
Cohesion: 0.13
Nodes (47): CADENCE_OPTIONS, NEXT_DAYS, OneOnOneView(), TONE, save(), active(), addAction(), addAgenda() (+39 more)

### Community 71 - "Community 71"
Cohesion: 0.08
Nodes (43): sentDay(), localDay(), pad(), active(), actorName(), areaOf(), AREAS, auditCsv() (+35 more)

### Community 72 - "Community 72"
Cohesion: 0.10
Nodes (44): preview(), BAND_NAME, BandBadge(), bandChange(), bandText(), days(), describePolicy(), Explain() (+36 more)

### Community 73 - "Community 73"
Cohesion: 0.11
Nodes (46): Check(), HISTORY_COLUMNS, Known, LIVE_NOTE, Steps(), TallySettings(), DepartmentsMatched(), cancelsOf() (+38 more)

### Community 74 - "Community 74"
Cohesion: 0.11
Nodes (42): APPEAL_TONE, RatingMark(), ResultBody(), SIDES, wasManager(), SAVE_FAILED, ackOf(), anotherHolder() (+34 more)

### Community 75 - "Community 75"
Cohesion: 0.10
Nodes (45): newest(), oldest(), read(), when(), approverWords(), DayFixDialog(), described(), fieldError() (+37 more)

### Community 76 - "Community 76"
Cohesion: 0.12
Nodes (44): checkInRefusal(), checkOutRefusal(), MODES, storedRecord(), missedCheckOut(), openRecord(), punchStatus(), openSessionOf() (+36 more)

### Community 77 - "Community 77"
Cohesion: 0.13
Nodes (45): Manage(), aBox, active(), addMonths(), assignCourse(), assignmentRows(), assignmentsFor(), cancelAssignment() (+37 more)

### Community 78 - "Community 78"
Cohesion: 0.07
Nodes (43): G, LINKS, seedDesignationGrades(), seedGrades(), ABOUT, BAND_MAX, can(), CODE_RULE (+35 more)

### Community 79 - "Community 79"
Cohesion: 0.16
Nodes (42): setAssetDepreciation(), active(), addDaysIso(), can(), eventsOf(), findAsset(), hasLeft(), holderHasLeft() (+34 more)

### Community 80 - "Community 80"
Cohesion: 0.11
Nodes (40): S, seedRecordPeople(), isMonth(), nameOf(), markPayNoticeRead(), payNotices(), BOXES, coveredBy() (+32 more)

### Community 81 - "Community 81"
Cohesion: 0.12
Nodes (44): active(), addLetter(), allLetters(), BODY_MAX, BODY_MIN, clean(), copy(), DEFAULT_TEMPLATES (+36 more)

### Community 82 - "Community 82"
Cohesion: 0.12
Nodes (43): active(), allJobChanges(), applyDueChanges(), applyToUser(), BACK_DAYS, BACK_DAYS_MAX, backDays(), box() (+35 more)

### Community 83 - "Community 83"
Cohesion: 0.12
Nodes (38): DOM, Item(), MySuggestions(), openFile(), sentWords(), TONE, saveEvent(), DEFAULT_VALUES (+30 more)

### Community 84 - "Community 84"
Cohesion: 0.09
Nodes (42): KEY(), remove(), resetAnnouncements(), resetAuditTrail(), allCompOff(), copy(), creditOvertime(), plusDays() (+34 more)

### Community 85 - "Community 85"
Cohesion: 0.12
Nodes (41): ItemsTab(), advanceSource(), recordRunRecoveries(), hrRoute(), commitInputs(), inputsProblem(), boxOf(), isPayFinance() (+33 more)

### Community 86 - "Community 86"
Cohesion: 0.15
Nodes (40): Admin360(), AnswerDialog(), AS, asWords(), ListsToApprove(), My360(), PeopleChips(), PeopleDialog() (+32 more)

### Community 87 - "Community 87"
Cohesion: 0.12
Nodes (40): asFields(), asForm(), dayList(), hrs(), MON_FIRST, packWords(), RATE_LABEL, employmentAt() (+32 more)

### Community 88 - "Community 88"
Cohesion: 0.13
Nodes (34): NO_DATA, noteFree(), useDecision(), AttendanceRequests(), Content(), Content(), MyVisits(), NONE (+26 more)

### Community 89 - "Community 89"
Cohesion: 0.15
Nodes (37): compareRegimes(), hraExemption(), money(), oldRegimeDeductions(), payMonth(), policyLossOfPay(), policyLossOfPayFrom(), taxedOf() (+29 more)

### Community 90 - "Community 90"
Cohesion: 0.11
Nodes (30): CrashForTests(), ErrorBoundary, AuthLayout(), BrandPanel(), DEMO_PICKS, demoPeople(), ForgotPassword(), landingOf() (+22 more)

### Community 91 - "Community 91"
Cohesion: 0.16
Nodes (37): AdvancesTab(), MoneyForm(), recoveryView(), active(), add(), addTripAdvance(), ADVANCE_MAX, advanceRoute() (+29 more)

### Community 92 - "Community 92"
Cohesion: 0.10
Nodes (36): active(), cellOf(), DATE_KEYS, dayNumberOf(), EXPORT_LIMIT, EXPORT_MODULES, exportColumns(), exportContents() (+28 more)

### Community 93 - "Community 93"
Cohesion: 0.09
Nodes (37): active(), copy(), dateOf(), DAYS_MAX, dBox(), DEFAULT_RULES, dismissedBy(), dismissReminder() (+29 more)

### Community 94 - "Community 94"
Cohesion: 0.10
Nodes (37): amountText(), changesXml(), checkLedgers(), CLAIM_LEDGERS, claimItem(), EARNING, entryXml(), envelope() (+29 more)

### Community 95 - "Community 95"
Cohesion: 0.12
Nodes (31): helpdeskNoticeSentence(), itNoticeSentence(), nameOf(), settlementNoticeSentence(), paymentUrl(), payNews(), setPref(), usePrefs() (+23 more)

### Community 96 - "Community 96"
Cohesion: 0.09
Nodes (33): firstName(), Hero(), accentChosen(), bannerState(), BULBS, BURSTS, CLOUDS, dayField() (+25 more)

### Community 97 - "Community 97"
Cohesion: 0.13
Nodes (34): ACCURACY_LIMIT_M, active(), allLocationChanges(), answer(), applyChange(), blank(), cancelLocationChange(), changes (+26 more)

### Community 98 - "Community 98"
Cohesion: 0.14
Nodes (32): corrRoute(), expRoute(), handedOnFor(), itemFlags(), leaveRoute(), movedUpNotices(), nameOf(), routeOfItem() (+24 more)

### Community 99 - "Community 99"
Cohesion: 0.17
Nodes (33): Form(), PersonReview(), Rating(), REVIEW_TONE, cycleFor(), active(), answerReopen(), askReopen() (+25 more)

### Community 100 - "Community 100"
Cohesion: 0.13
Nodes (29): AREAS, ConnectedApps(), Content(), dayOf(), STATE_TONE, active(), APP_STATE, appCounts() (+21 more)

### Community 101 - "Community 101"
Cohesion: 0.12
Nodes (30): stamp(), dayWords(), FileField(), IMPORT_NOTE, ImportBlock(), LEDGER_COLUMNS, many(), MastersSheet() (+22 more)

### Community 102 - "Community 102"
Cohesion: 0.17
Nodes (34): EntryDialog(), ImportDialog(), ListPanel(), money(), plural(), parseCsv(), active(), addEntry() (+26 more)

### Community 103 - "Community 103"
Cohesion: 0.09
Nodes (33): resetAssetRequestData(), resetAttendanceData(), resetExpenseData(), resetInventoryData(), resetPayrollData(), getAllDepartments(), resetDemoData(), avatarClass() (+25 more)

### Community 104 - "Community 104"
Cohesion: 0.13
Nodes (23): COMPANY, PRODUCT, AboutThisApp(), Content(), Details(), plural(), DemoTools(), RESET_WORD (+15 more)

### Community 105 - "Community 105"
Cohesion: 0.13
Nodes (31): arrivals(), AXIS, chips(), chipsOrGap(), clockOf(), DAY, expectedAt(), filterDays() (+23 more)

### Community 106 - "Community 106"
Cohesion: 0.15
Nodes (31): activePeople(), itPeople(), BUTTON_LABEL, CONDITION_OPTIONS, DONE_TEXT, full(), MODE_OPTIONS, optionsOf() (+23 more)

### Community 107 - "Community 107"
Cohesion: 0.14
Nodes (31): active(), addSource(), applyImport(), box(), changeSource(), clean(), copy(), dayProblem() (+23 more)

### Community 108 - "Community 108"
Cohesion: 0.20
Nodes (31): aBox(), acknowledgeDocument(), acknowledgementsOf(), ackOf(), active(), addDocumentVersion(), allCompanyDocuments(), bare() (+23 more)

### Community 109 - "Community 109"
Cohesion: 0.11
Nodes (32): getAllHolidays(), addBtn, calendarCard, clearError(), dayCell(), defaultMonth(), field(), FIELDS (+24 more)

### Community 110 - "Community 110"
Cohesion: 0.09
Nodes (32): clock, errorLine, grace, inBtn, lateMarks, lateNote, modeInputs, note (+24 more)

### Community 111 - "Community 111"
Cohesion: 0.18
Nodes (31): checkInChoices(), active(), card(), clip(), dateFrom(), DAYS, done(), firstName() (+23 more)

### Community 112 - "Community 112"
Cohesion: 0.17
Nodes (30): active(), AMOUNT_MAX, box(), checkAmount(), clean(), copy(), deductibleRow(), fail() (+22 more)

### Community 113 - "Community 113"
Cohesion: 0.11
Nodes (29): addRule(), admin(), ALL, allRules(), CONFIDENCE, copy(), entry(), fail() (+21 more)

### Community 114 - "Community 114"
Cohesion: 0.20
Nodes (31): auditRequest(), activeUser(), allAssignmentRows(), allSwaps(), assignMany(), assignmentsFor(), assignRow(), assignShift() (+23 more)

### Community 115 - "Community 115"
Cohesion: 0.14
Nodes (29): n(), perfNews(), perfNewsCount(), reviewsDue(), AMOUNT_MAX, approvedBonuses(), approvedIncrements(), box() (+21 more)

### Community 116 - "Community 116"
Cohesion: 0.16
Nodes (29): isDirty(), cache, clearTabs(), closeAllTabs(), closeOtherTabs(), closeRightTabs(), closeTab(), emit() (+21 more)

### Community 117 - "Community 117"
Cohesion: 0.14
Nodes (28): DocFile(), getExpense(), active(), allFileMeta(), audit(), BANK_OR_TAX, canViewFile(), copy() (+20 more)

### Community 118 - "Community 118"
Cohesion: 0.13
Nodes (24): INTER_BOLD, INTER_REGULAR, clean(), draw(), pairs(), readSheet(), sheetPdf(), visible() (+16 more)

### Community 119 - "Community 119"
Cohesion: 0.17
Nodes (30): qtyHundredths(), stockApplyRow(), stockContext(), active(), addMovement(), addStockItem(), copy(), fail() (+22 more)

### Community 120 - "Community 120"
Cohesion: 0.12
Nodes (25): buildRecord(), clearError(), defaultRoleInput, designationSelect, editId, field(), form, managerChoice() (+17 more)

### Community 121 - "Community 121"
Cohesion: 0.18
Nodes (27): PollCard(), Polls(), Results(), Vote(), Bars(), audienceProblem(), audienceWords(), inAudience() (+19 more)

### Community 122 - "Community 122"
Cohesion: 0.17
Nodes (28): AreaPlot, BarPlot, CHART_EMPTY, chartTable(), DonutList(), DonutListPlot, fillLegend(), FlowArea() (+20 more)

### Community 123 - "Community 123"
Cohesion: 0.19
Nodes (28): employmentState(), active(), addDaysIso(), addLicence(), assignSeat(), can(), copy(), expiringRenewals() (+20 more)

### Community 124 - "Community 124"
Cohesion: 0.14
Nodes (25): box(), BUDGET_CATEGORIES, BUDGET_KEYS, BUDGET_MAX, budgetAndSpent(), budgetFlagFor(), budgetFor(), budgetsOf() (+17 more)

### Community 125 - "Community 125"
Cohesion: 0.19
Nodes (25): motionOff(), colorVar(), dashFor(), MARKS, PatternDefs(), SERIES_COUNT, Swatch(), AreaPlot() (+17 more)

### Community 126 - "Community 126"
Cohesion: 0.11
Nodes (25): sample(), SAMPLE_AT(), ASSET_CATEGORIES, addDays(), at(), buildImport(), CONDITIONS, copy() (+17 more)

### Community 127 - "Community 127"
Cohesion: 0.12
Nodes (25): box(), CHECKLIST_KINDS, checklistProblem(), clean(), copy(), DEFAULT_CHECKLISTS, defaults(), EMPLOYMENT_TYPES (+17 more)

### Community 128 - "Community 128"
Cohesion: 0.13
Nodes (24): AWAY_DEFAULT_M, AWAY_LABEL, awayOf(), awayRadiusM(), FLAG_EXPORT, FLAG_LABEL, flagText(), iconOfPlace() (+16 more)

### Community 130 - "Community 130"
Cohesion: 0.12
Nodes (23): BONUS_DOM, Content(), ICON, Interviews(), Recruitment(), REF_DOM, Settings(), TABS (+15 more)

### Community 131 - "Community 131"
Cohesion: 0.18
Nodes (24): approvalResults(), candidateResults(), employeeResults(), GROUP_ORDER, has(), letterResults(), MAX_EACH, pageResults() (+16 more)

### Community 132 - "Community 132"
Cohesion: 0.16
Nodes (24): cleanText(), apart(), cell(), compareRows(), count(), CSV_HEADINGS, decodeTally(), ENTRIES (+16 more)

### Community 133 - "Community 133"
Cohesion: 0.14
Nodes (22): Hit(), results(), SEARCH_ICON, SearchBox(), GROUPS, GOAL_STATUS, active(), addRecentSearch() (+14 more)

### Community 134 - "Community 134"
Cohesion: 0.20
Nodes (23): active(), copy(), currentRules(), defaultRules(), fail(), lockReason(), mayManageWorkflows(), pick() (+15 more)

### Community 135 - "Community 135"
Cohesion: 0.19
Nodes (22): active(), allArticles(), BODY_MAX, box(), byTitle(), copy(), dBox(), deflectionCount() (+14 more)

### Community 136 - "Community 136"
Cohesion: 0.16
Nodes (18): acquireFileUrl(), guardViewer(), live, releaseFileUrl(), revokeAllFileUrls(), useFileUrl(), ACCEPT, ImageViewer() (+10 more)

### Community 137 - "Community 137"
Cohesion: 0.13
Nodes (16): NO_DATA, flaggedCell(), attentionNote(), emptyRow(), forSummary(), ICONS, isAbsent(), isMissing() (+8 more)

### Community 138 - "Community 138"
Cohesion: 0.20
Nodes (18): IdleGuard(), getSession(), IDLE_DEFAULT, IDLE_MAX, IDLE_MIN, idleSignOut(), idleState(), isLeaving() (+10 more)

### Community 139 - "Community 139"
Cohesion: 0.27
Nodes (19): ManageEvents(), when(), allEvents(), answersFor(), box, cancelEvent(), deleteEvent(), EVENT_STATUS (+11 more)

### Community 140 - "Community 140"
Cohesion: 0.16
Nodes (20): readChosen(), ascii(), checkFile(), cleanName(), EXT_TYPE, extensionOf(), fail(), hiddenContent() (+12 more)

### Community 141 - "Community 141"
Cohesion: 0.19
Nodes (20): ClaimExtras(), today(), monthText(), allMileage(), box(), clean(), copy(), fail() (+12 more)

### Community 142 - "Community 142"
Cohesion: 0.20
Nodes (20): anniversary(), dayNo(), depreciation(), disposalFigures(), engine(), accRaw(), fullOn(), lifeYear() (+12 more)

### Community 143 - "Community 143"
Cohesion: 0.21
Nodes (19): copy(), createOffice(), deactivateOffice(), EDITABLE, fail(), headOffice(), manager(), OFFICE_RADIUS (+11 more)

### Community 144 - "Community 144"
Cohesion: 0.18
Nodes (19): cache, clean(), DEFAULTS, emit(), getRaw(), key(), LANGS, listeners (+11 more)

### Community 145 - "Community 145"
Cohesion: 0.19
Nodes (20): advanceVoucher(), claimVouchers(), deductionItem(), earningItem(), makeVoucher(), monthName(), paiseOf(), payLines() (+12 more)

### Community 146 - "Community 146"
Cohesion: 0.26
Nodes (18): peopleMoves(), requiredOpen(), tasksFrom(), addDays(), box(), copy(), DONE_KIND, fail() (+10 more)

### Community 147 - "Community 147"
Cohesion: 0.15
Nodes (13): idleMinutes(), active(), checkLogo(), copy(), fail(), mayEditSection(), OPTIONS, optionWords() (+5 more)

### Community 148 - "Community 148"
Cohesion: 0.22
Nodes (15): axisFormat(), group, niceScale(), sign(), upTo1, upTo2, grouped(), nf() (+7 more)

### Community 149 - "Community 149"
Cohesion: 0.27
Nodes (16): active(), addMyDocument(), box(), clean(), DOCS_MAX, EXPIRING_DAYS, expiringDocuments(), fail() (+8 more)

### Community 150 - "Community 150"
Cohesion: 0.29
Nodes (16): active(), BELL_MODES, bellMode(), companyOn(), eventOf(), eventsFor(), fail(), mayManageNotifications() (+8 more)

### Community 151 - "Community 151"
Cohesion: 0.13
Nodes (9): raw(), dir, fields(), mem, mods, NOW, out, ROOT (+1 more)

### Community 152 - "Community 152"
Cohesion: 0.18
Nodes (15): ASK_VERB, HINGLISH, inLang(), novaLang(), PHRASES, RAISE_VERB, SAY, sentences() (+7 more)

### Community 153 - "Community 153"
Cohesion: 0.15
Nodes (9): clearError(), departmentName(), form, role, save(), SAVED, showError(), STATUS (+1 more)

### Community 154 - "Community 154"
Cohesion: 0.29
Nodes (14): showSavedTheme(), themeRadios, announce(), applyAccent(), applyTheme(), deviceScheme(), loadTheme(), onAppearanceChange() (+6 more)

### Community 155 - "Community 155"
Cohesion: 0.27
Nodes (14): active(), DIRECTORY_COLUMNS, directoryChoices(), directoryColumns(), directoryCsv(), directoryRows(), HR_COLUMNS, isPeople() (+6 more)

### Community 156 - "Community 156"
Cohesion: 0.20
Nodes (14): chipFor(), COMPANY_ROW, fail(), festivalDays(), festivalFor(), FESTIVALS, festivalThemes(), KNOWN (+6 more)

### Community 157 - "Community 157"
Cohesion: 0.26
Nodes (11): Cell(), Content(), hueOf(), HUES, initials(), KIND_WORD, Roster(), SHORT (+3 more)

### Community 158 - "Community 158"
Cohesion: 0.21
Nodes (12): all(), cleanRoute(), last, log, MAX, MESSAGE_MAX, recordError(), REPEAT_MS (+4 more)

### Community 159 - "Community 159"
Cohesion: 0.32
Nodes (12): addDays(), Calendar(), Chip(), chipText(), DayList(), DayPanel(), dayWords(), Grid() (+4 more)

### Community 160 - "Community 160"
Cohesion: 0.36
Nodes (10): askTour(), clearTourAsk(), HOME, key(), markTourSeen(), shownBox(), Tour(), tourAsked() (+2 more)

### Community 161 - "Community 161"
Cohesion: 0.33
Nodes (11): addBack(), addMore(), cellKinds(), DETAIL_PAGES, headText(), initPhone(), isActions(), labelTable() (+3 more)

### Community 162 - "Community 162"
Cohesion: 0.36
Nodes (10): active(), empty(), lastNudgedAt(), markReminderRead(), mayNudge(), NUDGE_GAP_MIN, nudgeWait(), overdueNow() (+2 more)

### Community 163 - "Community 163"
Cohesion: 0.44
Nodes (10): copy(), createCollection(), add(), commit(), get(), getAll(), loadBox(), remove() (+2 more)

### Community 164 - "Community 164"
Cohesion: 0.33
Nodes (10): COMPANY_LIMITS, companyName(), copy(), fail(), fieldProblem(), FIELDS, getCompanyProfile(), loadBox() (+2 more)

### Community 165 - "Community 165"
Cohesion: 0.25
Nodes (10): asTextFormula(), CSV_LIMITS, decodeText(), RFC-4180, protectCell(), quote(), RISKY_START, toCsv() (+2 more)

### Community 166 - "Community 166"
Cohesion: 0.27
Nodes (10): bare(), buildSeedPack(), checkSeedPack(), countsOf(), DROP, FORBIDDEN, SEED_KIND, SEED_SCHEMA (+2 more)

### Community 167 - "Community 167"
Cohesion: 0.27
Nodes (8): BUILD, COPYRIGHT, COPYRIGHT_YEAR, LICENCE, OWNER, reportError(), startErrorLog(), who()

### Community 168 - "Community 168"
Cohesion: 0.27
Nodes (9): addMessage(), chatFor(), emit(), listeners, set(), setOpen(), state, updateMessage() (+1 more)

### Community 169 - "Community 169"
Cohesion: 0.36
Nodes (8): cellXml(), colName(), esc(), excelDay(), STYLE, stylesXml(), writeTableXlsx(), XLSX_FORMATS

### Community 170 - "Community 170"
Cohesion: 0.36
Nodes (8): KEPT, KEPT_PREFIXES, keptKey(), keys(), leftBehind(), resetEverything(), clearFileBytes(), resetMailOutbox()

### Community 171 - "Community 171"
Cohesion: 0.38
Nodes (5): clampView(), IndiaPlot(), STATE_NAMES, [, , W, H], ZoomButton()

### Community 172 - "Community 172"
Cohesion: 0.57
Nodes (6): edges(), revealPicked(), scan(), startTabStrips(), wire(), wired

### Community 173 - "Community 173"
Cohesion: 0.33
Nodes (3): LEAVE_BALANCES, LEAVE_REQUESTS, LEAVE_TYPES

### Community 174 - "Community 174"
Cohesion: 0.70
Nodes (4): fail(), mayChangeNovaSettings(), novaVoiceEnabled(), setNovaVoice()

### Community 175 - "Community 175"
Cohesion: 0.67
Nodes (3): IT_TAB, myRequestRows(), openMyRequests()

## Knowledge Gaps
- **3 isolated node(s):** `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180`
  These have ≤1 connection - possible missing edges. (Counts symbols only; 1629 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **4 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `getUser()` connect `Community 34` to `Community 0`, `Community 1`, `Community 2`, `Community 3`, `Community 4`, `Community 5`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 10`, `Community 11`, `Community 12`, `Community 13`, `Community 14`, `Community 15`, `Community 17`, `Community 19`, `Community 20`, `Community 21`, `Community 22`, `Community 23`, `Community 24`, `Community 25`, `Community 26`, `Community 27`, `Community 28`, `Community 29`, `Community 30`, `Community 31`, `Community 32`, `Community 33`, `Community 35`, `Community 36`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 53`, `Community 54`, `Community 55`, `Community 57`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 65`, `Community 66`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 72`, `Community 73`, `Community 74`, `Community 75`, `Community 76`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 90`, `Community 91`, `Community 92`, `Community 93`, `Community 95`, `Community 97`, `Community 98`, `Community 99`, `Community 100`, `Community 102`, `Community 104`, `Community 106`, `Community 107`, `Community 108`, `Community 109`, `Community 110`, `Community 111`, `Community 112`, `Community 113`, `Community 114`, `Community 115`, `Community 117`, `Community 119`, `Community 120`, `Community 123`, `Community 124`, `Community 126`, `Community 127`, `Community 131`, `Community 133`, `Community 134`, `Community 135`, `Community 139`, `Community 143`, `Community 145`, `Community 146`, `Community 147`, `Community 149`, `Community 150`, `Community 153`, `Community 155`, `Community 156`, `Community 162`, `Community 164`, `Community 174`?**
  _High betweenness centrality (0.134) - this node is a cross-community bridge._
- **What connects `../../../THIRD-PARTY-NOTICES.txt?raw`, `RFC-4180`, `RFC-4180` to the rest of the system?**
  _3 weakly-connected nodes found - possible missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.01892179636082075 - nodes in this community are weakly interconnected._
- **Why does `logEvent()` connect `Community 57` to `Community 4`, `Community 12`, `Community 14`, `Community 17`, `Community 19`, `Community 21`, `Community 23`, `Community 26`, `Community 29`, `Community 30`, `Community 31`, `Community 33`, `Community 34`, `Community 39`, `Community 40`, `Community 41`, `Community 42`, `Community 45`, `Community 46`, `Community 47`, `Community 48`, `Community 49`, `Community 50`, `Community 51`, `Community 52`, `Community 54`, `Community 56`, `Community 58`, `Community 59`, `Community 60`, `Community 61`, `Community 62`, `Community 65`, `Community 68`, `Community 69`, `Community 70`, `Community 71`, `Community 73`, `Community 74`, `Community 75`, `Community 77`, `Community 78`, `Community 79`, `Community 80`, `Community 81`, `Community 82`, `Community 83`, `Community 84`, `Community 85`, `Community 86`, `Community 87`, `Community 91`, `Community 92`, `Community 93`, `Community 94`, `Community 97`, `Community 99`, `Community 100`, `Community 102`, `Community 106`, `Community 107`, `Community 108`, `Community 111`, `Community 112`, `Community 114`, `Community 115`, `Community 117`, `Community 118`, `Community 119`, `Community 121`, `Community 123`, `Community 124`, `Community 126`, `Community 127`, `Community 130`, `Community 134`, `Community 135`, `Community 139`, `Community 141`, `Community 146`, `Community 147`, `Community 149`, `Community 150`, `Community 156`, `Community 162`, `Community 166`, `Community 174`?**
  _High betweenness centrality (0.046) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.03813259910820886 - nodes in this community are weakly interconnected._
- **Why does `useSession()` connect `Community 1` to `Community 0`, `Community 2`, `Community 3`, `Community 4`, `Community 130`, `Community 6`, `Community 7`, `Community 8`, `Community 9`, `Community 138`, `Community 10`, `Community 11`, `Community 137`, `Community 14`, `Community 15`, `Community 139`, `Community 136`, `Community 141`, `Community 19`, `Community 21`, `Community 22`, `Community 23`, `Community 26`, `Community 27`, `Community 28`, `Community 157`, `Community 133`, `Community 159`, `Community 32`, `Community 33`, `Community 160`, `Community 37`, `Community 38`, `Community 39`, `Community 40`, `Community 41`, `Community 45`, `Community 46`, `Community 47`, `Community 51`, `Community 53`, `Community 55`, `Community 56`, `Community 58`, `Community 59`, `Community 61`, `Community 62`, `Community 63`, `Community 64`, `Community 65`, `Community 67`, `Community 68`, `Community 69`, `Community 70`, `Community 73`, `Community 74`, `Community 75`, `Community 77`, `Community 83`, `Community 85`, `Community 86`, `Community 87`, `Community 88`, `Community 90`, `Community 91`, `Community 95`, `Community 96`, `Community 99`, `Community 100`, `Community 101`, `Community 104`, `Community 106`, `Community 117`, `Community 121`?**
  _High betweenness centrality (0.038) - this node is a cross-community bridge._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.020778519867773057 - nodes in this community are weakly interconnected._