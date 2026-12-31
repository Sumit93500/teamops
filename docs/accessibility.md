# Accessibility: the axe scan

POLISH-1 (2026-12-31) added an automated scan with [axe-core](https://github.com/dequelabs/axe-core) 4.14.1 (MPL-2.0, a test dependency in
`tests/package.json`), driven by Playwright: `tests/live/react/a11y.mjs`. It runs in the CI set (`tools/ci-tests.py`).

## What is scanned

| Scan | Page | As |
|---|---|---|
| sign-in | `auth/login.html` | signed out, at 1440 and 390 px |
| employee-home | `dashboard/employee.html` | Arjun Kapoor (Employee) |
| admin-home | `dashboard/admin.html` | Aarav Mehta (Admin) |
| table-users | `users/users-list.html` (a table page) | Admin |
| form-apply-leave | `leave/apply-leave.html` (a form) | Employee |
| dialog-export | Users with the Export dialog open (a dialog) | Admin |

Each in the light and the dark theme: 14 scans. The rules are axe's WCAG 2.0 and 2.1 A and AA tags. A scan **fails on a "serious" or
"critical" finding**; "moderate" and "minor" findings are written to the output (`a11y.json`) but do not fail it.

## Before and after

Before: the base commit f3a7570 (RD2-fix), built and scanned the same way. After: POLISH-1.

| Finding (axe rule) | Impact | Before (elements, all 14 scans) | After |
|---|---|---|---|
| `label-content-name-mismatch`: a control's visible text is not part of its accessible name | serious | 40 | 0 |
| `select-name`: a select with no accessible name | critical | 2 | 0 |
| **Serious and critical in all** | | **42** | **0** |

The sign-in page had no finding before or after. No moderate or minor findings were reported on these pages.

## What was fixed

- **The Department filter on Today's rhythm** (`#rhythm-dept`, Admin home) had no name: the shared select (`app/src/ui/Select.jsx`) drew
  its label as text beside the pill but did not tie it to the real `<select>`. The label now has an id and the select is named by it
  (`aria-labelledby`), for every select drawn with a `label`.
- **The account card in the sidebar** was named "Aarav Mehta, Admin: account menu" while it shows "Aarav Mehta" and "Admin": the name now
  starts with the words shown ("Aarav Mehta Admin, account menu").
- **The initials on the account card and on the top bar's Account menu** were text inside the button (hidden from screen readers but still
  "visible text" for the name check). They are now drawn by CSS from `data-initials`, so the buttons are named by their labels alone.
- **Columns** on every shared table showed "Columns 6" but was named "Columns, 6 of 8 shown": now "Columns 6, 6 of 8 shown".

## Also in POLISH-1 (checked by hand and by `tests/live/react/polish1.mjs`)

- Sign-in: errors are announced (`role="alert"`), the lock notice and its countdown are an alert too, the email field takes focus, Enter
  submits, the caps-lock warning is announced (`role="status"`).
- The date field's calendar is a dialog with a grid: arrows, Page Up / Page Down, Home / End, Enter, Esc (focus back to its button), and
  days outside min / max switched off.
- The workspace tabs are a tablist (`role="tablist"`, `role="tab"`, `aria-selected`, one tab in the Tab order, arrows, Home / End, Delete,
  Alt+Left / Right to move); the close buttons are for the mouse (keyboard: Delete or the tab's menu).
- The desktop rail: each section a named button with `aria-expanded` and `aria-controls`; its flyout opens with Right / Enter / Space and
  closes with Esc / Left, giving focus back.

## Run it

```bash
node tests/live/react/a11y.mjs app/dist . tests/.out/a11y     # writes tests/.out/a11y/a11y.json
```
