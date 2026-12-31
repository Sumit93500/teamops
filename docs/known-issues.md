# Known issues

Open items that are known and written down instead of fixed. Each line says what, why it is still open, and where it would be fixed. Started in POLISH-1.

## Left from POLISH-1

- **Dense pages: no summary and Details expander yet (D8).** The 8 densest pages (Reports, Tax deductions, Payroll run, Shifts, Approval workflows, Salary structure, Approvals inbox, Payslips) got a sticky table header and roomier rows (`html[data-dense]`, design/polish1.css section 9). The planned per-page summary line with a "Details" expander needs a page-by-page choice of what the summary says; it is left for POLISH-2.
- **Empty states: one action each (D8).** Some empty states still have no action, or more than one. Needs a pass over every `EmptyState` use; left for POLISH-2.
- **Static pages still show the old sample-name placeholders.** `pages/users/user-form.html` (the static app) keeps "Sneha"/"Rao" style placeholders; the React form no longer has them (D12). The static pages are kept as they are until they are retired.
- **Sign-in look on the old 403 and 404 pages.** The React 403 and 404 pages follow the theme; the static pages in `pages/errors/` keep their own simpler look.

## Old test failures (Part C)

Every old failure named in the POLISH-1 brief was looked at, each for at most ten minutes. None is left open: finr B8 and ad2 S2 were stale and re-pinned (the reason is beside each check); ci3 Admin-L, side M6, festivals B6-admin, finr B1-admin, f1 K2.hr / K2.fin, the mg1 timeout and ch2 Q1 pass on the current code (side M6 re-pinned for the Masters hub).

- **The expanded sidebar's waiting count in light mode is 4.38:1** (the accent fill and its text token, RD1's rule), just under 4.5:1. The rail, now the default, shows a dot instead. Left for the theme tokens' next pass, since the accent is the person's choice.

## Backlog

- Payroll cut-off days (currently fixed 7 days back, opens on the 8th) should become a company setting.
