# Test record

What each round ran, and its result. The full catalog of cases is tests/TEST-CATALOG.md and tests/cases/*.csv
(`python tools/gen-docs.py`); the history of full runs is tests/RESULTS.csv.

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
