# Master data, data quality and the seed pack (MD1)

Built 2026-12-17. One page, **Master data** (System group, `/pages/system/master-data.html`), with three tabs: **Lists**, **Data quality** and **Seed pack**.
No new permission: still 170 in 65 modules. It extends what exists; it is not a second copy of any list.

## Who

| what | needs | who has it |
|---|---|---|
| open the page, read every list | `settings:edit` or `departments:edit` | Admin, HR |
| change departments | `departments:edit` | Admin, HR |
| set a designation's grade; add, change and switch grades | `designations:edit` | Admin, HR |
| change offices (rename, switch off) | `offices:manage` | Admin |
| cost centres | `settings:edit` | Admin |
| see and change a grade's salary band | `payroll:settings` or `payroll:create` | HR, Finance, Admin (never a manager or an employee) |
| Data quality tab | `users:edit` | HR, Admin |
| Seed pack tab | `settings:edit` | Admin |

Finance cannot open the page (it holds none of the two opening permissions); the band rule is still enforced in the data layer.
Every data function checks again; the screen only draws what the data layer allows.

Since FT1 each card also says in one line what its list is for (`about` in `listCards`), under its name.

## The list map (how each list is stored)

| list | lives in | records keep | here |
|---|---|---|---|
| Departments | stored key `departments` (`data/store.js`; seeded from `data/users.js`) | the department code | editable through `addDepartment` / `updateDepartment`; extra fields are additive |
| Designations | code constant `DESIGNATIONS` (`data/users.js`) | the title | read only, "fixed in the app"; the grade link is new and stored |
| Grades | none before | nothing | **new** store `md-grades` |
| Offices | stored key `offices` (`data/offices-store.js`) | the office id | rename and switch on or off through its own functions; added on the Offices page (an office needs its place on the map) |
| Cost centres | none before | nothing | **new** store `md-cost-centres` |
| Employment types, document types (My documents), company document categories, exit reasons, rejection reasons, expense categories, leave types, holiday regions (region packs), helpdesk categories, competencies, course categories, announcement importance | code constants or built-in packs | the name or key | read only, shown with usage counts and the note "Fixed in the app: records keep this word as it is, so it can't be renamed here" |

A fixed list is fixed because records store it by name: a rename would have to rewrite stored records, which this round never does.

Pickers wired to the hub: the employee form's department picker offers active departments only (plus the person's own, kept on old records). Nothing else was
rewired; the other pickers read constants or their own stores and are left as they are.

## The rules

- An entry has an `id` (never used twice), a `code` (2 to 12 capital letters, digits or dashes; set at creation, never changed; a department's code keeps the older rule of 2 to 4 capital letters), a `label`, an optional description and a status.
- **Rename** changes the label only. Departments and offices are renamed in place; no person's record is touched.
- **Switch off** hides an entry from new choices (`choicesFor`); it stays on every old record.
- **Delete** exists only for the two new lists (grades, cost centres), only for an entry that is not used and never was (`usedEver`), after a confirm. Its code is kept in `retired` and never given out again. Departments and offices are never deleted here: other stores key on them.
- A department's **parent** cannot make a loop (`cycleProblem`); its **head** must be an active person; its **cost centre** must be an active one.
- **Used by** counts are worked out when read and never stored; each names where and links to the page that lists the records.
- Grade **level** is a whole number 1 to 30; a **band** is a whole number of rupees a month, both ends or neither, low not above high.

## Export and import

- **Export CSV** per list (every list the person may open): one audit row `md-exported` with the list and the count. Band columns are left out for a person without the band permission.
- **Import CSV** for the stored, id-based lists: departments, grades, cost centres. Columns `code`, `label`, optionally `description` (grades also `level`, `bandMin`, `bandMax`; departments `parent`).
  The check (`previewImport`) writes nothing and gives each row **new**, **changed label** (or **changed**), **unchanged** or **refused** with the reason. `applyImport` repeats the check and refuses a stale token, then writes
  the good rows; a refused row never blocks the others. Never deletes, never changes a code (an `id` column whose code differs is refused), never reuses a retired code. One audit row `md-imported` with counts.

## Data quality (`data/md-quality.js`)

Read only. 14 lines worked out when opened: no manager, department, designation, joining date, work email or work phone; a full-time person with no probation or confirmation date; a contract with no end date;
no bank details (a count only); a manager who left; a manager loop; a work email used twice; an office that is switched off; a role with no permissions. Each line has "how to fix" and a link. It writes nothing, not even a "last run".

## Seed pack (`data/md-seedpack.js`)

One JSON file for the server that will replace this browser build. `buildSeedPack` (Admin) writes one audit row `md-seedpack-downloaded` (counts); `checkSeedPack` re-reads a pack and writes nothing.

```
{ schemaVersion 1, kind "officeos-seed-pack", createdOn "YYYY-MM-DD", warning "This file holds salary bands (grades). Keep it confidential.",
  masterData { departments [{ id, code, label, description, status, parentCode, costCentreId }],
               designations [{ id, code, label, department, gradeId }],
               grades [{ id, code, label, description, status, level, bandMin, bandMax }],      <- salary bands
               offices [{ id, code, label, status, type, state, address, lat, lng, radiusM, regionPack }],
               costCentres [{ id, code, label, description, status }],
               fixedLists { "<list>": { label, entries [{ code, label }] } } },
  settings { company, format, region, workflow, notification, leavePolicy, holidays, shiftTemplates, payRules, payStructureTemplates },   (null = the code's defaults)
  roles { matrix { "<role>": ["module:action", ...] } },
  counts { lists, entries, departments, designations, grades, offices, costCentres, settings, roles, permissions } }
```

It holds no employee, no record, no file, no bank detail, no password data. Left out on purpose: heads of departments, who changed what, a person's office or pay structure, tax regimes and declarations, the company logo's file.
The check refuses a pack without its version, with counts that disagree, with a person's id or e-mail, or with a field named like a secret.

## Stored

```
"officeos:md-grades"            { version 1, next, list [{ id "GR-n", code, label, description, status "active" | "inactive", level, bandMin | null, bandMax | null,
                                  createdAt, createdBy, usedEver, history [{ at, by, what, fields? }] }], retired [codes] }
"officeos:md-cost-centres"      { version 1, next, list [{ id "CC-n", code, label, description, status, createdAt, createdBy, usedEver, history }], retired [codes] }
"officeos:md-designation-grades" { version 1, map { "<designation title>": "<grade id>" }, history [{ at, by, title, what }] }
department record (additive)    description, parentCode, headId (head stays the name), costCentreId, history [{ at, by, what, fields? }]
```

## Audit

`md-entry-added`, `md-entry-changed` (field names; a band is only "band"), `md-entry-status`, `md-entry-deleted`, `md-exported`, `md-imported`, `md-seedpack-downloaded`: ids, states and counts only,
never a band figure, a name or a person. All sit in the Admin area of the audit log.

## Files

| file | what |
|---|---|
| `assets/js/data/master-data.js` | the lists, the rules, export and import |
| `assets/js/data/md-quality.js`, `assets/js/data/md-seedpack.js` | the Data quality report and the Seed pack |
| `app/src/pages/MasterData.jsx`, `app/src/design/md1.css`, `app/src/shell/md1Access.js` | the page, its styles and who may open it |

## Checks

`tests/live/md1.mjs` (the data rules, three time zones) and `tests/live/react/md1.mjs` (who opens it, the lists, add and rename and switch off and delete, departments, import, data quality, the seed pack, keyboard, 412 px, light and dark).
