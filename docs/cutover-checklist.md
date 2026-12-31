# Cutover checklist: from the browser demo to real use

Written in Round C (2026-12-24) for whoever takes OfficeOS from the demo (everything in one browser's storage) to a live company with a
backend. Each item says what to change, where, and how to check it. Do them in this order; none is optional. The short list in
[master-checklist.md](master-checklist.md) section 22 points here.

## 1. Demo settings off

- [ ] **Demo mode off.** `assets/js/config/demo.js`: `DEMO = { mode: false, ... }` (the one change; see [accounts.md](accounts.md),
      Demo mode). Check: the sign-in page has no demo password hint and no role buttons, and `Northwind@2026` signs nobody in. A build
      with `OFFICEOS_DEMO_OFF=1` (or `OFFICEOS_DEMO=off`) is the same as a test (`app/vite.config.js`, the demoSwitch plugin; POLISH-1).
- [ ] **Flip demo OFF and remove the demo cards and password when real login and sign-up work.** Until the server's sign-in and
      sign-up exist the demo needs them; on that day build with the switch off, so the role cards, the shared password and
      Settings > Demo tools (Reset demo data) are all gone.
- [ ] **No demo people or records.** The seed (`assets/js/data/users.js` and each store's seed) is sample data: Northwind Technologies,
      its people, attendance, leave, pay. A live company starts from an empty store plus its own import (Imports: Import employees,
      Import leave balances and the rest). Do not run a
      live company on a browser that ever held the demo: Reset demo data (Settings > Demo tools, Admin) clears this browser only.
- [ ] **Policy templates are not published.** In the demo some of the ten starter policies (`assets/js/data/policy-templates.js`, for
      example Leave and Payroll) are seeded as `status: "published"` so the Policy Library and Nova have something to read. For live use
      seed every template as `"draft"` (the `status` field of each template), so nothing is shown to employees until HR has read it,
      changed it and published it as its own version (Policy Library > Publish). Check: on a fresh store an employee's Policy Library is
      empty and Nova says "There is no published policy you can read yet."

## 2. Accounts

- [ ] **The first Admin is made by the backend**, not by a seeded person: a one-time bootstrap (a command or a sealed invitation link)
      creates one Admin with a temporary password that must be changed at first sign-in. The demo's seeded Admin (Aarav, EMP-1001) must
      not exist in a live store.
- [ ] **Password reset by email.** The demo's Forgot password puts the reset link in the in-app Mail outbox only
      ([accounts.md](accounts.md), What the demo can't do). Live: the backend sends the 60-minute link by email, owns the tokens, the
      rate limits and the lockout (5 failed sign-ins, 15 minutes). Check with a real mailbox: the link arrives, works once, and expires.
- [ ] **Sessions on the server.** Sign out everywhere, disabling a person, and two-factor sign-in need server sessions.

## 3. Outside services, in test mode first

- [ ] **Messaging (Slack, Microsoft Teams, SMS, WhatsApp, email).** Admin > Connected apps records the intent only in the demo
      ([connected-apps.md](connected-apps.md)). Connect each provider first in its **test / sandbox mode** (a test workspace, test numbers,
      a sandbox sender) and send to the team's own accounts for a week; only then switch to live senders. Secrets go into the backend's
      vault, never into the app's settings (the data layer refuses them).
- [ ] **Bank payment file and accounting export:** test files only to the bank's UAT channel first; a finance person checks one full
      month before a live payment.

## 4. Sensitive data

- [ ] **Field-level encryption for bank and PAN** (and Aadhaar, UAN, ESI and document numbers): in the demo these sit in browser storage,
      masked on screen but readable by anyone with the device ([employee-record.md](employee-record.md)). Live: encrypt each of these
      fields at rest with a key held by the backend's key service, decrypt only for the roles that may Show them, and log every Show.
- [ ] **Nova stays local.** Nova answers by rules over the person's own data and sends nothing anywhere ([nova.md](nova.md)). If a real
      assistant replaces `answerProvider` later, it gets only the documented context, and its provider's data terms are reviewed first.

## 5. Legal and payroll review

- [ ] **A lawyer reviews every policy** before it is published (the templates say so until then), with special care for POSH and Data
      privacy.
- [ ] **DPDP Act, 2023 review:** a privacy notice for employees and candidates, the purpose of each data field, consent where it's
      needed, how long each record is kept and how it is erased, the grievance contact, and where the data is stored. The audit trail and
      the data list in [data-shapes.md](data-shapes.md) are the inventory to start from.
- [ ] **A compliance and tax advisor checks the payroll rules** before a real pay run: the final settlement's notice rate a day, the
      gratuity years, and PY1/PY2's statutory rates, which are marked unverified ([payroll-rules.md](payroll-rules.md)).

## 6. The day itself

- [ ] Retire the old static site (`pages/`), keeping a redirect to the React app.
- [ ] Back up the live store before the first import, and after the first pay run.
- [ ] A sanity pass by role (Admin, HR, Finance, a manager, an employee, IT): sign in, the dashboard, one request each way, no console
      error.
