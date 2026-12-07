# Check in and Check out (CI1)

Built in CI1 (2026-12-07). One **Check in / Check out** button on the dashboard hero replaces the Mark attendance page. Additive on the
data side: `data/direct-punch.js` (QF1) and the visits (CV1) still write; `data/check-in.js` chooses between them and adds the punch's
source and the optional location. Nothing stored before CI1 changes.

## What the person sees

- **Where:** the hero of the person's own home dashboard (every role). One button, in one place: Do next doesn't repeat it, and there is no
  Mark attendance item in the sidebar, the menu search or Help.
- **Check in from** (a list): the person's places (`placesFor`: their Head or Branch office; the Admin, who holds `attendance:any-office`, every
  active office), **Permanent home** and **Temporary home** only when HR has turned on working from home for them (`users:edit`
  through Users) and they have set that home (My locations), and **Client visit**.
- **Client visit:** a client from the list (`data/clients.js` `CLIENTS`: five demo clients, not part of `data/users.js`), or **Another client**
  with a typed name. A typed name is saved as a **provisional** client (`status: "review"`) and flagged: the person's manager and HR / the Admin
  (`visits:view-all`) see it through `clientsToReview()` and settle it with `confirmClient()`. If today already has a visit of the person's, that
  visit is used and the list isn't shown.
- **Then Check out:** the same button, with the working time so far ("7h 05m so far", moving each minute) and where it started.
- **After the check-out:** "Checked out at 5:05 PM. Wrong time? Ask for a fix" (the existing AT1 day-fix flow, Attendance requests).
- **A missing check-out** (an earlier day left open, within 7 days): "You didn't check out on 8 Dec 2026. Ask for a fix", with the same link.
  Today's check-in still works.
- A day with nothing to punch (a weekly off, a holiday, leave) has no button; the chip says where the day stands.

## The location

- Read **once, on the press** of Check in or Check out (`app/src/ui/readLocation.js`): never on load, never on a timer, never in a watch.
  The short notice is on screen next to the button: "Your location is read once to record where you checked in."
- **Never blocks.** A denied permission, a browser without location, an error or an 8-second wait all give no reading, and the punch is made
  and stored as `location not captured` (`checkInLocationNote`). A visit punch with no usable reading (or one worse than 200 m) is stored as
  "location not available" with that reason: it waits for the manager's OK, as CV1 always did.
- **Rounded before it is stored:** 3 decimals (about 110 m) and the accuracy to the nearest 10 m (`roundCoord`, `locationFields`). The exact
  position is never stored.

## The source of a punch

Every punch has a source: `manual`, `mobile`, `biometric` or `integration` (`PUNCH_SOURCES`). A web check-in or check-out is `manual`,
written as `checkInSource` / `checkOutSource` on the attendance record (the record's own `source` field already means "punch" or "seed" and is
untouched). A record with no such field, every record made before CI1, **reads as `manual`**: `punchSourceOf(record, side)` derives it at read
time and writes nothing, so a dump of the existing records is byte-identical.

## Files

| file | what |
|---|---|
| `assets/js/data/check-in.js` | `punchSourceOf`, `roundCoord`, `locationFields`, `checkInChoices`, `punchStatus`, `choiceRefusal`, `missedCheckOut`, `checkInFrom`, `checkOutNow`, `soFar` |
| `assets/js/data/clients.js` | `CLIENTS`, `clientsList`, `findClient`, `addProvisionalClient`, `clientsToReview`, `confirmClient` |
| `assets/js/data/direct-punch.js` (additive) | `checkInDirect` and `checkOutDirect` take a last argument `{ source, location }`, carried on the stamp |
| `assets/js/data/attendance-store.js` (additive) | `stampFields` writes `checkInSource`, `checkInLat`, `checkInLng`, `checkInAccuracyM`, `checkInLocationNote` (and `checkOut...`) only when the stamp has them |
| `app/src/ui/CheckInPanel.jsx`, `app/src/ui/readLocation.js`, `app/src/design/checkin.css` | the panel, the one-time reading |
| `app/src/ui/DashFrame.jsx` | the hero draws the panel while today needs a punch |
| `app/src/shell/ShellHost.jsx` | keeps the shell mounted between pages (below) |
| `app/src/shell/backLinks.js`, `app/src/shell/BackLink.jsx`, `app/src/design/backlink.css` | the shared back link (below) |

## The old route

`/pages/attendance/mark-attendance.html` opens the person's own dashboard. `attendance:mark` is kept: it is what lets a person check in at
all (the hero's panel, the old site's page and its route use it), so the permission count stays 142.

## The sidebar

- **Kept mounted.** `ShellHost` (the router's layout) draws the shell once; each page's `Frame` / `OwnPage` draws a `ShellSlot` that tells the
  host the page, title and back target and draws only its content. A page on its own (a test) still draws the whole shell.
- **Scroll.** The sidebar keeps its scroll position (also in `NAV_SCROLL`, so a sidebar drawn again starts there). On a page change the
  current item is brought into view **only when it is out of view** (`revealActive`), by a plain jump, so rapid clicks can't queue
  animations or fight each other.

## The back link

A **child page** is reached from a parent page: a detail, an edit, a sub-page. `PageHeader` shows "Back to <parent>" above the title on those
pages and never on a page opened from the sidebar (`sidebarPages()` is checked before the list, so a sidebar page can't get one). The label
names the real parent.

| child page | parent named |
|---|---|
| Apply for leave | My leave |
| Add / edit employee (`users/user-form.html`) | Users |
| Employee profile | Users |
| Role editor | Roles & permissions |
| Change password | My profile |
| My locations | My profile |
| Visit | My visits (the person's own) or Team visits |
| IT request | My IT requests (the person's own) or IT requests |

Left as they were: the payslip's own back button (an older header), Holidays, Rates and rules and Leave policy (each is reached from more than
one page, or only by search).

## Checks

`tests/live/ci1.mjs` (the data layer, three time zones) and `tests/live/react/ci1.mjs` (the screens).
