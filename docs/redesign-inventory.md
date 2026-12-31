# Redesign inventory (RD1, 2026-12-30)

The visual spec is design-ref/ (sample data only, not in git). RD1 built the foundation, the shell and the Admin home; the other homes
(HR, Finance, Employee / Manager, IT) keep their layout and pick up the tokens and the shell only.

**What changed, and where**

| piece | file | notes |
|---|---|---|
| tokens, light and dark | `app/src/design/rd1.css` (imported last) | neutral surfaces; `--ac` / `--act` / `--tint` read the person's accent (design/accent.js), never hard-coded; status `--ok --wa --info --bad --lv` mark things, their `-ink` twins carry words; every `--dom-*` is neutral (no per-module colours) |
| shared pieces | `app/src/components/Kit.jsx` | Card, StatTile, Chip, Avatar(+stack), ProgressBar, Steps, Sparkline, Popover, EmptyState, Skeleton, Select; re-exports Segmented, Dialog, Toast, Confirm |
| sidebar | `app/src/shell/Sidebar.jsx` | 252 px, a 76 px rail above 820 px; flat group headings (RT3_GROUPS), same items, order, labels, gating; per person `officeos:sidebar:<id>` |
| phone | `app/src/shell/BottomBar.jsx` | under 640 px: Home + 3 + More; More opens the menu as a bottom sheet (with Recent) |
| workspace tabs (F9) | `app/src/shell/tabList.js` (rules), `openTabs.js` (storage), `OpenTabs.jsx`, `dirtyState.js` | see docs/design.md RD1 |
| Admin home | `app/src/ui/AdminHome.jsx`, `app/src/data/rhythm.js` (pure), `app/src/data/rhythmData.js` (reads) | rendered by ui/DashFrame.jsx on the Admin's own home only |
| reminders (F3) | `assets/js/data/attendance-reminders.js` (new, additive), audit kind `attendance-reminder-sent` | in-app only, in the bell |

**Contrast** (notes/rd1-wip/contrast.mjs and rd1.mjs B13, measured in the browser): body text, muted text, `--act` on `--ac`, the
accent ink on `--tint` and on cards are 4.5:1 or more for all six accents, light and dark. The spec's muted grey #7f8896 failed (4.0:1),
so muted text is #666d78 (light) / #858d9d (dark).

**Mapping decisions**

- **F1 arrivals / F2 not in yet / F8 chips:** the day's real shift days (data/shift-days.js). Due = scheduled (a check-in always counts;
  never on a holiday, weekly off, leave or no record). Expected at start + the shift's grace (`graceMin`; a first-half leave: the
  shift's middle). Not in yet = due, not on leave, no check-in by now; overdue past start + grace. A night shift past midnight is
  drawn to 24:00 and marked "continues". Past days are read at the same minute of the day; a day with nobody due is a gap, never 0.
  For Late and Not in yet, down is good.
- **F3 Nudge:** only the overdue whose shift is still open; the Admin (attendance:view-all) or the person's manager; never oneself;
  once per person per 30 minutes (`lastNudgedAt`); one audit row per send.
- **F4 inline Approve:** leave, corrections, expenses, assets, salary, locations, profile, overtime and visits use the Approvals page's
  own `useDecision` flows (same confirm, store write, audit, toast); every other kind has Review only (the shared approval card).
  "Overdue" only when the route escalated it (itemFlags).
- **F5:** `sessionStorage officeos:rhythm:<id>` { view, office, dept }. **F6:** recomputed every 60 s, on focus, on another tab's
  change; paused while hidden.
- **F7 payroll steps:** no run stored and the month open: Attendance; the month over: Inputs; prepared: Review; approved, not paid:
  Pay; paid: all done. "Opens" = the month's last day + 8 (runProblems' rule).
- **F8 People:** active people; "+N joined this month" by the joining date.
- **F9 tabs:** the key is the page plus `?id=` / `?list=`; Home pinned; max 8 (the least recently used clean tab that isn't active
  goes); per person in sessionStorage, cleared on sign-out and idle sign-out, re-checked against the role on restore.
- **Sidebar:** the first item keeps its label ("Dashboard", the role's landing) with a house icon; the only badge is Approvals'
  waiting count (the only count the nav had); the box is the "/" finder ("Jump to…"), Ctrl K stays the top bar's search. The head shows the company's short name (Settings' "Short name", made for small places) and the office; Recent is listed only in the phone's More sheet. Pinning stays (the star); Pinned shows only once the person pins a page.
- **Kept on the Admin home:** the Key numbers strip (Export reads its stat cards) and the detail cards below it.

## RD2 (2026-12-31)

Every other home, page, table, form and dialog now uses RD1's tokens and Kit pieces (`app/src/design/rd2.css`, `ui/RoleHome.jsx`,
`data/homeData.js`); [redesign-coverage.md](redesign-coverage.md) lists every route's status. The other homes no longer keep their old
layout: each role has its own (docs/design.md RD2).

**Omitted, because the data does not exist:** a due-back date for assets ("Due back" counts assets still held by people who have left),
the year of a work anniversary (never shown), a separate "access request" kind (the IT request types stand for it).

**Not in the spec folder:** design-ref/light-with-colour.png (named by addendum 1) was missing; light mode's colour follows the brief's
words, all mixed from the accent. design-ref/dropdown-light.png and dropdown-dark.png (named by addendum 3) were missing too; the
dropdown follows the brief's measures.

**Addenda 3 and 4:** every native select (50 before, 0 after) is drawn by one component, FieldSelect in `ui/Select.jsx`; on the phone
every home with attendance reads greeting, Your day, then the rest (docs/design.md RD2).
