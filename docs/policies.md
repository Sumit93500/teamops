# Policy Library (PL1)

Built 2026-12-20. **Help and Learning > Policies** (`/pages/help/policies.html`) is the one place for the company's rules in plain words: everyone
reads the policies that apply to them and says when they have read them; HR and the Admin write, publish and retire them on the same page.
Data: `assets/js/data/policies.js`. The ten starter policies are templates (below).

This is separate from OX1's **Documents** (`data/company-documents.js`): those are uploaded files with their own acknowledgements and the report
"policy-acknowledgements". The Policy Library keeps text policies, versioned, and links them from the pages they govern.

## Who

| what | needs | who has it |
|---|---|---|
| read the list and a policy, "I have read and agree" | `policies:read` | everyone (self-service) |
| new, edit (as a new version), publish, retire, who applies, who has not acknowledged, the two reports | `policies:manage` | HR and the Admin |

173 permissions in 67 modules after PL1 (Admin 168, HR 102, Finance 76, Employee 43, IT 58). A person without `policies:manage` sees no Manage
tab and no manage card, and the data layer refuses every write from them.

## A policy's life

- **Draft.** New policy saves a draft, version 1. A draft is changed in place and only HR and the Admin see it.
- **Published.** Publish puts it in everyone's list (those it applies to). A published version is **never changed in place**: "Edit as a new
  version" saves the change as the next version (a draft beside it); everyone keeps reading the published one until "Publish version n+1".
  Then the old version moves to the history (its words, date, who published it and when it was replaced) and the number goes up by one.
- **Retired.** Retire takes it out of everyone's list. The policy, its versions and its acknowledgements are kept. A retired policy can't be
  changed or published again; add a new one instead.

Only one published policy may have a given link key at a time.

## Acknowledging

"I have read and agree" stores one row for the person and the policy's **current version**. The person's state, a StatusPill: **Acknowledged**
(this version), **New version** (they agreed to an older version only: read it again), **Pending** (never). The list counts "N of M
acknowledged". A second row for the same version is refused. HR's "Not acknowledged yet" card lists the people it applies to who are New
version or Pending.

## Who a policy applies to

Everyone, some roles, or some departments (`appliesTo`). The list, the page links and the counts use the same rule.

## The policy link

`app/src/ui/PolicyLink.jsx` is the one chip, used by key on seven pages: Apply for leave (`leave`), My attendance (`attendance-wfh`), My
onboarding (`onboarding`), the Resignation card on My requests (`offboarding`), a new helpdesk ticket (`helpdesk`), My assets (`asset-use`) and
My payslips (`payroll`). It opens the published policy with that key that applies to the person, and draws nothing at all (not even an empty
line) when there is none. It is never printed (`@media print`), and no dashboard carries it. A policy with no page link ("Not linked from a
page") is read on the Policies page only.

## Starter templates

Ten policies are shown until HR's first write (the seed path, as other modules: a read never writes, no stored record is rewritten). Each says
**"Template: have HR or a lawyer review before real use."** until a new version of it is published. Published: Code of conduct, Leave,
Attendance and work from home, Onboarding, Offboarding and notice period, Helpdesk and grievance, Acceptable use of assets and IT, Payroll and
salary queries. Drafts: Data privacy, Prevention of sexual harassment (POSH).

## Stored

- `officeos:policies` (new): `{ version: 1, next, list: [{ id "POL-n", key, title, area, body, version, effectiveFrom, appliesTo { kind "all" |
  "roles" | "departments", roles?, departments? }, status "draft" | "published" | "retired", template, history [{ version, title, area, body,
  effectiveFrom, appliesTo, publishedBy, publishedAt, replacedAt }], nextDraft { title, key, area, body, effectiveFrom, appliesTo, savedBy,
  savedAt } | null, createdBy, createdAt, updatedBy, updatedAt, publishedBy, publishedAt, retiredBy, retiredAt }] }`
- `officeos:policy-acks` (new): `{ version: 1, list: [{ policyId, version, employeeId, at }] }`

Areas: Conduct, Time, People, Pay, Assets and IT, Help, Privacy.

## Audit

`policy-drafted` (a new policy, a draft changed, a next version saved), `policy-published`, `policy-retired`, `policy-acknowledged` (the
Documents area). The detail names the policy, its key and the version: "POL-2 (leave), version 2".

## One place for policy acknowledgements (RT4a)

The Documents page's Company documents tab opens with one line, **Policy acknowledgements** ("2 of 10 policies wait for you to read and
agree, in the Policy Library"), that opens this page's pending view, `help/policies.html?view=pending` (or `?view=acknowledged` when nothing
waits). The list's **Acknowledgement** filter (Every policy, Pending, Acknowledged) is the same view; Pending means not yet agreed to the
version in use (pending, or a new version). Nothing is stored by the line or the view.

## Reports

In the Documents group, both `policies:manage`, counts only (never a policy's words): **Policy Library acknowledgement status** (RT4a: the
title, so it can't be taken for the Documents page's report, now **Company document acknowledgements**; the id is kept)
(`policy-ack-status`: each published policy, its audience, acknowledged this version, an older version only, not yet) and **Policy versions**
(`policy-versions`: every version, the one in use, the replaced ones and a next version in draft). Both are in `REPORT_COVERAGE.policies`.

## Copyright and About

`LICENSE` at the repo root: proprietary, "Copyright (c) 2026 Sumit Yadav. All rights reserved.", no open-source grant.
`THIRD-PARTY-NOTICES.txt` lists the app's installed packages and their licences; `python tools/third-party-notices.py` writes it (`--check`
compares). The sign-in page and the wide sidebar's footer carry "© 2026 Sumit Yadav. All rights reserved." The About page (Help and Learning)
gains **About this app**: version, build (the commit, `__APP_BUILD__`), licence, a link that opens the third-party notices, the copyright.

## Files

| file | what |
|---|---|
| `assets/js/data/policies.js`, `assets/js/data/policy-templates.js` | the stores, the rules, the ten templates |
| `assets/js/data/reports-pl1.js` | the two reports |
| `app/src/pages/Policies.jsx`, `app/src/ui/PolicyLink.jsx` | the page and the chip |
| `app/src/shell/pl1Access.js`, `app/src/design/pl1.css` | the sidebar items, the styles |
| `app/src/data/legal.js`, `tools/third-party-notices.py`, `LICENSE`, `THIRD-PARTY-NOTICES.txt` | the copyright and the notices |
| `tests/live/react/pl1.mjs` | the lifecycle, acknowledging, who manages, the seven links, copyright and About, reports and audit, print, 412 |
