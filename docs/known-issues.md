# Known issues

Open items that are known and written down instead of fixed. Each line says what, why it is still open, and where it would be fixed. Started in POLISH-1.

## Left from POLISH-1

- **Static pages still show the old sample-name placeholders.** `pages/users/user-form.html` (the static app) keeps "Sneha"/"Rao" style placeholders; the React form no longer has them (D12). The static pages are kept as they are until they are retired.
- **Sign-in look on the old 403 and 404 pages.** The React 403 and 404 pages follow the theme; the static pages in `pages/errors/` keep their own simpler look.

## Old test failures (Part C)

Every old failure named in the POLISH-1 brief was looked at, each for at most ten minutes. None is left open: finr B8 and ad2 S2 were stale and re-pinned (the reason is beside each check); ci3 Admin-L, side M6, festivals B6-admin, finr B1-admin, f1 K2.hr / K2.fin, the mg1 timeout and ch2 Q1 pass on the current code (side M6 re-pinned for the Masters hub).


## Backlog

- Payroll cut-off days (currently fixed 7 days back, opens on the 8th) should become a company setting.
