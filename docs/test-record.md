# Test record

What each round ran, and its result. The full catalog of cases is tests/TEST-CATALOG.md and tests/cases/*.csv
(`python tools/gen-docs.py`); the history of full runs is tests/RESULTS.csv.

## RD2 (2026-12-31): the redesign on every other page

**New harness `tests/live/react/rd2.mjs`** (`node rd2.mjs <app dist> <repo> <shots>`, ONLY=VAHSCTFDMW, port 9964; with `rd2-more.mjs` and `rd2-forms.json`):

| part | what |
|---|---|
| V | the coverage file against the router: every route once, a valid status |
| A | the role homes (Employee, Manager, IT, HR, Finance) drawn from real data, no console errors |
| H | the role matrix: every link on a home opens for that role; a tile is a link only where the role may open its page |
| S | the sidebar: People / Company / Help, "My documents", "Office locations", folds per person, the current group open |
| C | light mode's accent touch for six accents (4.5:1); dark as RD1 drew it |
| T | the table pattern on 5 pages (sort, filter, empty, phone cards) |
| F | the validation messages unchanged on Add employee, Apply leave, Expense claim |
| D | a destructive confirm; the idle warning |
| M | months as "Dec 2026", never "2026-12" |
| W | the sweep's summary (test-artifacts/rd2/summary.json): nothing flagged |

**The sweep:** every route, light and dark, 1440 and 390 px, two accents: 123 routes, 984 shots, 0 flagged (overflow, clipped text,
contrast, hard-coded hex 0); screenshots in test-artifacts/rd2/ (not in git).

**Moved pins:** each marked RD2 in its harness; the list is in the round notes (notes/rd2-wip/pins.md, 30 rows).

## RD2-D (2026-12-31): the attendance punch rules

**New suite `tests/live/rd2d.mjs`** (data layer, 3 time zones, 40 checks): A the window (early allowance or start - 60 to the shift's
end; the words; every role, the Admin included); B a night shift's window to the next morning; C the location on every punch (none,
outside in every place mode, a visit with none or a poor one: refused, nothing stored; the rounded location stored); D R4 (an open
session at the end is not closed; today's regularization refused while the window is open, accepted after); E R5 (late = first in,
worked = the sessions' sum); F R6 (weekly off, holiday, the old rules before the shift rules start).

**New harness `tests/live/react/rd2d.mjs`** (port 9967, 15 checks): A one toggle button and today's sessions; B location denied: refused
in words with the regularisation link, nothing stored, a check-out with location off refused; C before the window ("Check-in opens at
08:30.") and after the end ("Your shift ended at 18:30. ..." with the link to Attendance requests), the Admin too; D a session open at
the end; E the phone.

**Results (2026-12-31, before the commit):**

- rd2d.mjs (suite) 40 / 0 in each zone; rd2d harness 15 / 0; rd2 harness 108 / 0.
- The traced gate (202 live suites with rd2d, Asia/Kolkata, UTC, America/Los_Angeles): 29,315 checks, 29,309 passed, 6 failed
  (leftpages and notjoined X4 in each zone: the frozen checkAgainstRecord text); with uncv1.mjs putting back RD2-D's line as it puts
  back CV1's (marked RD2-D): 120 / 0, so 29,315 / 0.
- Every React harness once (82, before the time cut): 5,563 passed, 8 failed: finr B8 and ad2 S2 also fail before RD2 (ad2 pins words
  QA-FIX2 removed); p5 an old last-activity carried into a later context (setup, marked RD2); rt4b, roundb, ch2 rerun alone; gallery D2.412.
- Moved pins: each marked RD2-D (the location now required, the window, the words); listed in notes/rd2-wip/pins.md.

## RD1 (2026-12-30): the redesign foundation, sidebar, workspace tabs, Admin home

**New harness `tests/live/react/rd1.mjs`** (`node rd1.mjs <app dist> <repo> <shots>`, ONLY=URB, port 9962):

| part | checks | what |
|---|---|---|
| U | U1a-U1g, U2a-U2c, U5a-U5b, U7, U8a-U8e, U9a-U9f | the pure rules: F1 arrivals (due, expected at start + grace, actual, behind, a night shift continuing, lanes, the axis, a first-half leave), F2 not in yet (who, order, words, grace), F5 filters and week bars, F7 payroll steps, F8 chips, gaps, trends (down is good for Late and Not in yet), F9 tab keys, max 8, dirty tabs kept, re-open, close and the neighbour, restore |
| R | R3a-R3f, R7, R8 | the data layer on the seed at 30 Dec 2026 12:14 IST: who may nudge, overdue only, the audit row, once per 30 minutes, in-app only, read; the payroll state; "+N joined this month" |
| B | B1a-B17b, B99 | the pages: the Admin home's widgets on real data, every link openable, the tiles, the chips against Team attendance (and its new not-in view), F1 chart / popover / table / banner, F2 order, F3 Nudge and Nudge all, the audit, 30 minutes later, the person's bell, F4 inline Approve = the Approvals page (record, history, audit, toast), F5 kept per session, F6 Live on focus, F7, F8, F9 tabs (Home pinned, close, neighbour, middle click, Delete and arrows, record keys, max 8, overflow, dirty dot and Discard changes?, restore, sign-out, role re-check, idle sign-out), the sidebar (252 / 76, per person, RT3's groups and pages for five roles, one badge, the rail's label and Esc), the phone at 390 (bar, sheet, Recent, nothing wider), contrast for six accents light and dark, motion and reduced motion; screenshots to test-artifacts/rd1/ |

**Results (2026-12-30, before the commit):**

- rd1.mjs: 91 passed, 0 failed.
- The look-pinning harnesses, last runs after the final fixes: roundb 88 / 0, rt4a 173 / 0, qf1 61 / 0, shell 57 / 0, rt2 71 / 0,
  clip2 14 / 0, design 40 / 0, prefs 39 / 0, side 76 / 1 (M6: also fails on HEAD 6c48a6b), qafix2 89 / 0, rt3 24 / 0, rt4b 57 / 0,
  banner3 31 / 0, ci1 117 / 0 (these five on a build before the last CSS fix, the rail links' hidden labels); on the final build: smoke 360 / 0, at1 70 / 0, nv2 41 / 0, f1 123 / 0, tabs2 17 / 0, dash 45 / 0, sd2 77 / 0, sd1 94 / 0.
- The traced gate (201 live suites, Asia/Kolkata, UTC, America/Los_Angeles): 29,192 checks, 29,186 passed and 6 failed (rules E1 and
  E2 in each zone: the F3 reminder store was not yet on their lists of allowed files); with it added (marked RD1), rules 96 / 0 in all
  three zones: 29,192 / 0.
- Moved pins: each is marked RD1 in its harness (spec over look, by ruling); setup-only changes: officeos:last-activity before the
  fake-clock jumps (QA-FIX2's idle sign-out, which also crashed those harnesses on HEAD), roundb T7's scroll target.
