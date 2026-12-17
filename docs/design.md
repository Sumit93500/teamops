# Design system

Built in D2a (2026-11-12). One look across the React app, light and dark. Old pages restyle through the tokens alone; their own CSS is rewritten in a later restyle round.

## Tokens: `app/src/design/tokens.css`

Imported after `assets/css/style.css`. Where a name overlaps (`--color-*`, `--radius-*`, `--shadow-float`, `--transition`), the new value wins. New code uses the `--ds-*` names.

| group | tokens |
|---|---|
| surfaces | `--ds-bg` (page), `--ds-surface-1` (card), `-2` (well), `-3` (raised, hover), `--ds-border`, `--ds-border-strong`, `--ds-border-control` |
| text | `--ds-text`, `--ds-text-2` (secondary), `--ds-text-3` (small print) |
| semantic | `--ds-primary` (the role's colour, or the person's accent), `--ds-success`, `--ds-warning`, `--ds-danger`, `--ds-info`, each with `-soft` |
| hero | `--ds-hero-bg` (dark in both themes), `--ds-hero-text`, `--ds-hero-text-2`, `--ds-hero-line`, `--ds-hero-hatch` |
| type | `--ds-text-xs` 12 to `--ds-text-3xl` 34 px (Inter), weights 400 / 500 / 600 |
| spacing | `--ds-space-1` to `--ds-space-10` (4 px steps) |
| radius | `--ds-radius-sm` 8, `-md` 10, `-lg` 14, `-xl` 18, `-pill` |
| shadow | `--ds-shadow-1` (cards), `-2` (hero), `--ds-shadow-float` (menus) |
| motion | `--ds-fast` 120 ms, `--ds-normal` 200 ms. With `prefers-reduced-motion` both are 0 and every transition finishes at once. SD2: the motion system's own tokens (`--dur-fast` 120, `--dur` 220, `--dur-slow` 420 ms and the easings), see [motion.md](motion.md) |
| SD2 surfaces (`design/surface.css`) | a warm neutral canvas (light) and a deep ink one (dark); `--ds-radius-lg` 16, `-xl` 20; soft elevation (`--ds-shadow-1`, `-2`, `--ds-shadow-lift`) instead of card borders: a card keeps its 1 px border, transparent, so no box moves; borders stay for fields, focus and dividers |
| SD2 domain colours | one per area, used the same way everywhere (icon blobs, rings, chart series, chips, badges): attendance teal, leave amber, tasks violet, money green, approvals blue, alerts red, IT cyan, and a neutral. Each has `--dom-<area>` (icons, rings, lines: 3:1), `-soft` (a tinted fill) and `-ink` (text: 4.5:1). `data-dom="<area>"` on an element sets `--dom`, `--dom-soft` and `--dom-ink` for what is inside; `.dom-chip` is the chip |
| SD2 type | `--ds-display-1` 40, `--ds-display-2` 32 px for big numerals and the greeting; tabular numerals on stat and KPI values and table numbers |
| focus | a 2 px ring in the role colour (`--ds-focus-color`), with a 2 px gap |
| charts (D2b, F1) | `--ds-chart-1` to `-6` (series; 1 is `--ds-primary`, the person's accent; 2-6 from `--ds-hue-*` without the hue nearest it; each 3:1 or more on every surface), `--ds-chart-ink` (pattern marks), `--ds-chart-grid`, `--ds-seq-1` to `-5` (the map's steps, series 1 mixed into the card), `--ds-map-none`, `--ds-map-edge` (3:1). See [charts.md](charts.md) |

**Contrast:** every text pair is at least 4.5:1, and every field edge, focus ring, knob and chart line at least 3:1 (WCAG AA). That holds in both themes, for every role and accent. It is measured in Edge on the built app by `Target/tools/react/contrast.mjs`; D2a's table is in `Target/shots/shots-D2a/contrast.md`.

## Components: `app/src/components`

| component | file | what |
|---|---|---|
| PageHeader | Layout.jsx | title, breadcrumb, subtitle, actions |
| Card | Layout.jsx | a titled surface: header, body, footer |
| HeroCard | Layout.jsx | the dark glass summary: pills, a big value, a small plot with a hatched band; the band and lines are named in words |
| KpiCard | Layout.jsx | a value and label. The change is an arrow and words ("▲ 3.4% vs last month"); colour only repeats them. An optional mini trend has its own name |
| Pill | Layout.jsx | a rounded label with a tone and an icon |
| FilterBar, DateRange, FilterSelect, FilterSearch | Controls.jsx | the filter row. Date presets are Today, Last 7 days, This month, Last month and Custom (F1: Last month is the whole calendar month before today's; Last 30 days left the list, as no page used it), and the range is said in words. Clear All is disabled while nothing is set |
| SelectField | Controls.jsx | a labelled select with an icon, a helper line and a status line (a dot and words) |
| Segmented, Toggle | Controls.jsx | a radio group (one Tab stop, arrow keys) and a switch that says On / Off |
| IconButton, DownloadMenu | Controls.jsx | icon-only, named by `aria-label`. The menu opens on its first item; arrows move, Esc closes |
| AreaChart, BarChart, DonutChart, IndiaMap | charts/Charts.jsx | D2b's charts; the drawing loads on first use. See [charts.md](charts.md) |

The old Tabs, Badge, Table, Modal, Toast and EmptyState keep their behaviour and take the tokens. Tabs gain the arrow, Home and End keys.

Every component is on `/gallery` under "Design foundation".

## Shell and branding

- **Company details:** `app/src/data/company.js` holds them. The Settings page, the shell, About, the tab title and the payslip all read it. OfficeOS doesn't store company settings yet, so these are the Settings page's sample values (ruled 2026-11-12).
- **Brand:** the company's name, or its mark on phones and in the rail, is a link to About (`/pages/company/about.html`). The tab title is "page | company". "Powered by OfficeOS" ends every page, including sign-in and the error pages.
- **The sidebar collapses (S1, desktop only):** a chevron button under the company's mark ("Collapse sidebar" / "Expand sidebar", `aria-expanded`).
  - **Expanded** (240 px): every item's icon and label under its group's heading, the company's name beside its mark, the person's avatar, name and role, and the Approvals count as a pill. A thin scrollbar shows when the list is taller than the window.
  - **Collapsed** (64 px): the rail as before. Icons only, each label as a chip on hover and on keyboard focus, sections open as flyouts, the active item filled, the count a small number on its icon, the brand only its mark (its name stays the link's accessible name). The person's avatar stays in the header.
  - **Default:** expanded from 1280 px, collapsed below it, following the window until the person chooses. The choice is kept in `officeos:sidebar` and applied by the page's head script before the first paint, so nothing flashes. `app/src/shell/navWide.js` and `app/src/design/sidebar.css`.
  - The width moves in 0.2 s, not at all with reduced motion; the content, charts and tables re-measure. At 820 px and below the drawer is unchanged.
  - A1: the person's "Sidebar on a computer" preference comes first (Expanded or Collapsed on every page); "Remember my last choice" (the default) is the rule above.

## Forms by sections (E0)

The user form (Add and Edit employee) is the first form in sections (`app/src/pages/UserForm.jsx`, `design/sections.css`):

- **The sections:** Personal details, Contact details, Employment (with the office and home check-in), Pay and tax, Role and access, then Review. A section with no fields isn't shown.
- **The section list:** on the left, with "Step n of 6", a progress bar, each section's number (a tick once it's checked and fine) and its error count. From 1000 px down it's a stepper across the top that scrolls sideways. From 1440 px the access summary sits on the right; below that, under the section.
- **Next and Back:** Next checks the section it leaves, with the errors under the fields and focus on the first; any section opens by its name. "n sections need attention" counts the sections with errors.
- **Review:** every value, read-only ("Not given" for blanks), each group with Edit back to its section, then Create employee. Saving checks every section and opens the first one with an error.
- **Editing:** Save changes works from any section. `?section=<key>` opens one; the profile's cards link there.
- **Leaving:** leaving with unsaved changes asks first ("Leave without saving?", Stay or Leave), and so does closing the tab.

## Appearance preferences (A1)

One store, `app/src/data/prefs.js`, read and written by the header's Appearance menu, the Appearance page (`/pages/account/appearance.html`, everyone signed in) and Settings > Appearance (the same panel). A change shows everywhere at once, other open tabs included (the storage event).

| preference | choices (default first) | how it applies |
|---|---|---|
| Theme | Match the device (the default since A2), Light, Dark | `data-theme`; Match the device follows the device's setting live |
| Accent colour | My role's colour, Indigo, Blue, Teal, Violet, Slate, Pink | `data-accent` sets `--primary-base`: the header, buttons, links and, since F1, every chart's series 1 (the shared chart theme, [charts.md](charts.md)) |
| Density | Comfortable, Compact | `data-density="compact"`: the spacing scale and the padding tokens (`--ds-pad-*`, `--ds-control-h`) shrink |
| Text size | Default, Small, Large | `data-text`: the type scale (`--text-*`, `--ds-text-*`) steps down or up; chart text follows `--ds-text-xs` |
| Sidebar on a computer | Remember my last choice, Expanded, Collapsed | the S1 sidebar's opening state |
| Motion | Follow the device, Always reduce | `data-motion="reduce"`: as the device's reduced-motion setting |

- **Saved per person:** under `officeos:prefs:<employee id>` (before sign-in: `officeos:prefs`, this device's). The theme and accent are also written to the old keys (`officeos:theme`, `officeos:accent`), which nothing in the app reads back.
- **A new person starts at the defaults (A2):** someone with nothing saved gets the theme that follows the device, their role's colour, comfortable density and default text, never the previous person's theme and accent on the same browser. They also don't take this device's signed-out choices.
- **The one-time carry-over (A2):** on the first load after the update, whoever is signed in and has nothing saved keeps the browser's old theme and accent, written as their own record. The marker `officeos:prefs:carried` then stays, so it happens once; with nobody signed in at that first load, nothing is carried.
- **Before the first paint:** index.html's head script sets the same attributes, so nothing flashes.
- **Defaults look exactly as before:** at the defaults no density, text or motion attribute is set, and `design/prefs.css` applies nothing. On a light device the default theme is light, as it was; on a dark device a new person now opens dark.
- **Storage blocked:** every choice still applies for the visit (kept in memory) and the panel says so.
- **The panel:** every choice applies and saves at once and says "Saved". There is no Save button. Reset to default puts every choice back.

## Sidebar, search and dashboards (SD1)

- **Sidebar groups** (`shell/appNav.js` `SD1_GROUPS`): the items are grouped by area: Main, My work, Time & Attendance, Money, People, IT & Assets, System.
  - Each item still shows only with its own permission, as before, and a group with nothing left is not drawn. SD1 added no permission.
  - In the expanded sidebar, a group's heading folds it. The folded groups are kept per person under `officeos:nav-groups:<employee id>` (`shell/navFolds.js`). The group of the page you're on is always open, and its heading can't fold it.
  - The rail (collapsed to icons) and the phone drawer work as before, with the new groups. The drawer focuses the page you're on when its group is open, else its first stop.
- **Find a page** (the menu's search box, `#menu-search`): lists the pages the person may open whose name or group matches, eight at most. Arrows move, Enter opens and Esc clears. `/` (outside a field) or Ctrl+/ jumps to it. In the rail, the shortcut goes to the top bar's search instead.
- **The top bar's search** (`shell/searchResults.js`) finds three kinds, five of each at most:
  - pages (as Find a page);
  - people, by name and department only, and only those whose profile the viewer may open (read through `exportReader`, so masked fields stay masked);
  - the viewer's own requests (leave, attendance corrections, claims, IT requests), in words with readable dates.
  Each result names its kind; arrows, Enter and Esc work as before.
- **One dashboard frame** (`ui/DashFrame.jsx`, `ui/dashConfig.js`, `design/dash.css`): every dashboard (Admin, HR, Finance, Employee with its manager part, IT) opens with:
  - the greeting: the day in words, "Good morning, <name>", the role, today's attendance status and Mark attendance;
  - the page's key numbers;
  - **Do next**: up to eight tiles to the role's main pages. Each tile is shown by permission and carries a count badge when something waits.
  - **Needs you**: approvals, overdue tasks, IT requests waiting for the Admin and the like, each a link;
  - the Announcements card.
  The page's own charts and tables follow, unchanged. Each role's main pages are one click from its dashboard.
- **The IT desk** (`it/dashboard.html`) is on the same frame and live: it reads `data/it-desk.js` and `data/licences.js` on every draw, and the app re-reads on a change in this tab, another tab (the storage event), or when the window regains focus (`data/bus.js`).
- **My to-do** (`pages/MyTodo.jsx`, `design/todo2.css`): sections Overdue, Today, Upcoming, No date and Done (folded); compact rows (tick, title, due chip in words, Work / Personal tag, who assigned it); a one-line quick add; tabs Mine, Assigned by me, Team. See [todo.md](todo.md).
- **Help** (`help/help.html`): short questions and answers for the person's roles, each linking to the pages they may open.
- **Nova** (NOVA, [nova.md](nova.md)): a round button at the bottom right of every signed-in page opens the assistant's panel (380 px; the whole screen on a phone), on the design system's tokens; the sign-in page's IT shortcut adds the demo's IT person on first use.
- **Sign in:** the demo shortcuts are a grid, one per seeded role. They show only when `DEMO_MODE` is on (`OFFICEOS_DEMO_OFF=1` at build time turns it off).

## Dashboards, page headers and Nova (SD2)

- **One PageHeader** (`components/Layout.jsx`): title, a one-line subtitle, an optional breadcrumb, the primary action on the right. The greeting is only on the person's **home** dashboard (their role's landing page). Any other page a dashboard frames, and the IT desk, has its own PageHeader.
- **The dashboards** (`ui/DashFrame.jsx`, `ui/dashConfig.js`, `design/dash.css`), Admin, HR, Finance, Employee (with a manager's team card) and the IT person's:
  - **The hero:** a soft mesh of the accent and two area colours (CSS only; its shapes settle once), a large "Good morning, Sneha" with a wave, and chips for the office date, today's attendance ("Checked in at 9:12 AM ✓", office time) and the shift. Mark attendance lives here only ("Check out" once checked in, nothing when the day is done).
  - **The numbers:** one surface, no boxes: big numerals on a faint tint of their area, a ring where a share means something (days present of days so far, leave left of the year's).
  - **Needs you:** rows with a status dot, the area's icon, the words and a way in; hairline dividers.
  - **Do next:** pills of different widths with an icon blob in their area's colour and a count; by permission.
  - **My team today** (someone with direct reports): who is in, late, on leave or not in yet, as numbers and faces with a coloured ring, and the team's overdue tasks.
  - **Announcements:** three one-line items at most (pinned first, a date chip, 📣), View all; a fixed height.
  - **ONE ACTION, ONE PLACE:** `dashPlan()` hands each destination out once: the hero first, then Needs you, then the cards' links, then the tiles (a tile whose page is offered above is left out, and the next one takes its place). `planDuplicates()` is the check.
  - **My to-do, always (QF1):** every role's Do next has the My to-do pill (its open count; the overdue ones beside it as "N overdue" in the alert colour, the same badge), outside the 8-pill limit, so no other pill is pushed out; its page is taken before Needs you, so it never steps aside. The overdue and due-today rows in Needs you are one per task (at most 3, the most overdue first: "Overdue since 2 Dec: Renew my bus pass", "Due today: Call the bank") and each opens THAT task (`tasks/my-todo.html?task=<id>`, a different destination than the list): My to-do opens it as a click on its title would, then drops the `?task`.
  - **One grid:** rows aligned and of equal height, the page's own cards included. At 768 one column in a fixed order; at 412 in priority order: the hero, Needs you, Do next, the numbers, the team, announcements, the rest.
  - Every role's top pages stay one click away (`tests/live/react/sd2.mjs` C).
- **The IT desk:** its own PageHeader and its numbers as one strip in the IT colour.
- **Motion:** [motion.md](motion.md).
- **Nova:** a 72 px orb launcher, a 440 x 720 panel with a side-panel mode, suggestion cards, result cards; see [nova.md](nova.md).

## Attendance pages (AT1)

Attendance requests, Roster and Bulk attendance follow SD2's look: the shared PageHeader, one soft surface per panel (no boxed cards), rows divided by hairlines with a status dot (waiting amber, approved green, rejected red, ended neutral), the attendance teal for the area, and chips in the area colours' soft fill with their ink text. The roster's shifts take three of the area colours (General teal, Early blue, Night violet; later ones, Part-time among them, neutral); leave amber, a holiday red, a visit cyan, the weekly off plain text. The grid scrolls inside its own region. No animation of its own (`design/at1.css`). See [attendance-requests.md](attendance-requests.md).

## Attendance pages (AT1)

Attendance requests, Roster and Bulk attendance follow SD2's look: the shared PageHeader, one soft surface per panel (no boxed cards), rows divided by hairlines with a status dot (waiting amber, approved green, rejected red, ended neutral), the attendance teal for the area, and chips in the area colours' soft fill with their ink text. The roster's shifts take three of the area colours (General teal, Early blue, Night violet; later ones, Part-time among them, neutral); leave amber, a holiday red, a visit cyan, the weekly off plain text. The grid scrolls inside its own region. No animation of its own (`design/at1.css`). See [attendance-requests.md](attendance-requests.md).

## Attendance pages (AT1)

Attendance requests, Roster and Bulk attendance follow SD2's look: the shared PageHeader, one soft surface per panel (no boxed cards), rows divided by hairlines with a status dot (waiting amber, approved green, rejected red, ended neutral), the attendance teal for the area, and chips in the area colours' soft fill with their ink text. The roster's shifts take three of the area colours (General teal, Early blue, Night violet; later ones, Part-time among them, neutral); leave amber, a holiday red, a visit cyan, the weekly off plain text. The grid scrolls inside its own region. No animation of its own (`design/at1.css`). See [attendance-requests.md](attendance-requests.md).

## Restyle sweep 1 (RT1, 2026-12-17)

A new look, drawn from the tokens: bright, friendly and colour-coded. Look only: no copy, data, permission, route or stored record changed. `design/tokens.css` is the one variable file (the colour, radius and shadow variables `surface.css` used to repeat moved into it); `design/rt1.css` draws the components and is imported last in `main.jsx`, so it wins over every page's own css; the motion additions are in `design/motion.css`.

| token | light | dark |
|---|---|---|
| page ground `--ds-bg` | `#f3f5fb` | `#0b1020` |
| card `--ds-surface-1` (radius 18, banner 24) | `#ffffff` | `#131a33` |
| ink `--ds-text` / muted `--ds-text-2` | `#111936` / `#5b6690` (4.5:1 or more) | `#eceffa` / `#a5aed0` |
| hairline `--ds-border` | `#e6eaf5` | `#263055` |
| primary `--primary-base` | `#2457f5` for every role; hover `--ds-primary-hover` (`#1b45d6`); tint `--ds-primary-soft` | the dark theme lightens `--ds-primary` as before; the banner keeps the base blue |
| amber accent `--ds-accent` | `#ffb020`: decoration only (the banner's rotated square), never text | the same |
| success / warning / danger / info (text on soft fill) | `#0b7a4b` on `#ddf6e8`, `#8a4b00` on `#ffebc8`, `#b3261e` on `#fde4e2`, `#1b45d6` on `#e3ebff` | the earlier dark pairs |
| shadows | `--ds-shadow-1`: `0 1px 2px rgb(20 30 80 / .06), 0 8px 24px rgb(20 30 80 / .05)`; `--ds-shadow-lift` when a card lifts 3 px | deeper black shadows |

- **A person's accent still wins.** The default blue is `:root:not([data-accent]) { --primary-base: #2457f5 }`; Appearance's accents are `[data-accent]` rules and are unchanged. The role colour (`--role-primary`) stays on avatars and the role swatches.
- **Shell.** White sidebar (line icons, stroke 2, 18 px; 44 px rows; the active row a primary tint with primary text), a white top bar with a rounded pill search and an avatar circle, a plain title row on pages.
- **Dashboards.** One primary-blue welcome banner (radius 24) with the greeting, the role and the status chips, three drifting circles and one rotated amber square (CSS only, in the existing `aria-hidden` mesh). The chips on it are solid white with dark ink so their text keeps its contrast on the blue in both themes. Only on a person's home dashboard.
- **Controls.** Buttons 44 px tall, radius 12: solid blue primary, outline or ghost secondary, `.btn--dark` for one key action; hover brightness, press scale .97. Fields 44 px, radius 12, a primary focus ring. Tables: 52 px rows, muted header labels, a tint on hover, status as pill chips (always with their text); wide tables scroll inside their box.
- **Motion.** Staggered rise-in (16 px, 0.6 s, steps of 80 ms), card hover lift (3 px and the deeper shadow), bars and rings draw in, a pulsing dot for "checked in", drifting banner shapes. Nothing starts hidden: the final state is the element's own, the entrance is in the keyframe `from`. Off with `prefers-reduced-motion` and the person's Reduce motion choice. See [motion.md](motion.md).
- **Contrast.** `Target/tools/react/contrast.mjs`: 65 pairs, both themes, 28 settings (every role and accent): 130 measurements, 0 below the minimum. The banner's white text on `#2457f5` is 5.9:1.
- **Pins moved (marked RT1):** the checks that asserted the solid coloured header, the dark sidebar's colours, the warm canvas or the old motion limits.
- **Sweep 2** restyles the rest of the screens; those stay coherent through the shared components but are not final.

## Checks

| check | file | what it covers |
|---|---|---|
| design | `tests/live/react/design.mjs` | branding, About, the public pages, reduced motion |
| gallery | `tests/live/react/gallery.mjs` | sections N and K: the components and the keyboard |
| prefs | `tests/live/react/prefs.mjs` | A1's appearance store: header and Settings in sync, two tabs, per person, Match the device, density and text sizes measured, accent, reset, sidebar default, no flash, blocked storage, keyboard and names, 412 and combinations, contrast for every accent x theme |
| side | `tests/live/react/side.mjs` | S1's sidebar: defaults by width, the toggle and its memory, no flash, labels on focus, every role's items, keyboard, layout at 1440 / 1280 / 1024, contrast, the drawer at 412 |
| sd1 | `tests/live/react/sd1.mjs` | SD1: the sidebar's groups, folding and Find a page, the top bar's search, every dashboard's frame and tiles, the live IT desk, the to-do, announcements, Help, the demo shortcuts on and off, 17 screens at 412 / 768 / 1280, light and dark, contrast |
| nova | `tests/live/react/nova.mjs` | NOVA's assistant: the button and panel, focus and Esc, quick replies by role, answers, privacy, Confirm, the phone, sign out, 6 states at 412 / 768 / 1280, light and dark, contrast |
| sd2 | `tests/live/react/sd2.mjs` | SD2: the greeting on the home route only, one action one place, the announcements limit, the grid's alignment and orders, the numbers and the count-up, motion (none when off, the motion.css rules, no layout shift, the ambient loops resting), Nova's redesign, the review set at 412 / 768 / 1280, light and dark, contrast of the new pieces |
| at1 | `tests/live/react/at1.mjs` | AT1: Attendance requests (a day fix, deciding, overrides, the payroll month and visit refusals), shift swaps and consent, the inbox, bell and card, the roster's scope and cells, bulk attendance's preview and confirm, the hero's Mark attendance, 12 screen states at 412 / 768 / 1280, light and dark, contrast |
| at1 | `tests/live/react/at1.mjs` | AT1: Attendance requests (a day fix, deciding, overrides, the payroll month and visit refusals), shift swaps and consent, the inbox, bell and card, the roster's scope and cells, bulk attendance's preview and confirm, the hero's Mark attendance, 12 screen states at 412 / 768 / 1280, light and dark, contrast |
| at1 | `tests/live/react/at1.mjs` | AT1: Attendance requests (a day fix, deciding, overrides, the payroll month and visit refusals), shift swaps and consent, the inbox, bell and card, the roster's scope and cells, bulk attendance's preview and confirm, the hero's Mark attendance, 12 screen states at 412 / 768 / 1280, light and dark, contrast |
| pixel baseline | `Target/tools/react/xbase.mjs` (outside the repo) | each round compares the app's own look with D2a's recording |