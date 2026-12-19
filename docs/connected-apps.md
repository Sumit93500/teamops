# Connected apps (FT1)

Built 2026-12-19. **Admin > Connected apps** (System group, `/pages/system/connected-apps.html`) lists the outside services the company can link
to, and one page per app (`/pages/system/connected-app.html?app=<key>`, Back to Connected apps). Data: `assets/js/data/integrations.js`.

## Demo mode

The app runs without a backend, so **Connect records the intent only**. Every card and page says so: "Demo: no real connection is made until
the live backend is on." Last sync reads "Never (demo)". Nothing is sent anywhere.

## Never a secret

Only **non-secret settings** are kept: names, choices and numbers (a domain, a channel, a bank, a device count). Keys, tokens and passwords are
never typed or kept here; the live backend asks for them in its own vault. The data layer refuses:

- a setting that is not one of the app's own fields (by name);
- a field whose name reads like a credential (key, token, secret, pass, auth, private, signature, cert, bearer);
- a value shaped like one (a known token prefix, a private key block, a URL with a password, a long run of letters and digits).

## Who

| what | needs | who has it |
|---|---|---|
| open the page, connect, change, disconnect | `integrations:manage` | the Admin only; not overridable per person |

171 permissions in 66 modules after FT1 (Admin 166, HR 100, Finance 75, Employee 42, IT 57).

## The apps

Google Workspace, Microsoft 365 (Accounts); Slack, Microsoft Teams, SMS and WhatsApp (Messages); Bank payment file, Accounting export (Money);
Biometric devices (Attendance); e-Sign (Documents). Each card: the name, one line on what it is for, the state (Connected, Not connected, Needs
attention: connected with a required field empty), who connected it and when, the last sync, and Set up or Manage.

## Stored

`officeos:connected-apps` (new): `{ version: 1, next, list: [{ id "INT-n", key, status "connected" | "not-connected", by, at, settings { field: value },
demo: true, history [{ at, by, what }] }] }`. Disconnect keeps the record and its history, so the app can be connected again.

## Audit

One row per connect, change and disconnect: `integration-connected`, `integration-changed`, `integration-disconnected` (the Admin area). The
detail names the app's key and the field names or a count, never a value: "slack: demo, fields set: 2", "slack: fields channel".

## Report

**Connected apps status** (Admin group, `integrations:manage`): each app, its area, state, who connected it and since when, last sync. Settings
are never listed. See [ft1-gaps.md](ft1-gaps.md).

## Files

| file | what |
|---|---|
| `assets/js/data/integrations.js` | the catalog, the secret checks, connect / change / disconnect, the audit rows |
| `app/src/pages/ConnectedApps.jsx`, `app/src/pages/ConnectedApp.jsx` | the list and one app's page |
| `app/src/shell/ft1Access.js`, `app/src/design/ft1.css` | who may open them (sidebar, search), the styles (RT2's cream panels) |
| `tests/live/ft1.mjs`, `tests/live/react/ft1.mjs` | the data rules (three time zones) and the pages |
