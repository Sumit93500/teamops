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
| KpiCard | Layout.jsx | a value and label. The change is an arrow and words ("▲ 3.4% vs last month"); colour only repeats them. An optional mini trend has its own name. QA-FIX2: `to` makes the card a link to its records (below), `note` a line under the number, `stat` a `data-stat` name |
| StatCard | Basics.jsx | the old pages' stat (icon, label, value, delta). QA-FIX2: `to`, as KpiCard's |
| TileLink, tileTarget, useUrlFollow | TileLink.jsx | QA-FIX2: the stretched link a tile draws, the role check (openable), a page's tab or filter that follows a query parameter |
| Pill | Layout.jsx | a rounded label with a tone and an icon |
| FilterBar, DateRange, FilterSelect, FilterSearch | Controls.jsx | the filter row. Date presets are Today, Last 7 days, This month, Last month and Custom (F1: Last month is the whole calendar month before today's; Last 30 days left the list, as no page used it), and the range is said in words. Clear All is disabled while nothing is set |
| SelectField | Controls.jsx | a labelled select with an icon, a helper line and a status line (a dot and words) |
| Segmented, Toggle | Controls.jsx | a radio group (one Tab stop, arrow keys) and a switch that says On / Off |
| IconButton, DownloadMenu | Controls.jsx | icon-only, named by `aria-label`. The menu opens on its first item; arrows move, Esc closes |
| FlowArea, ModernBars, DonutList, IndiaMap | charts/Charts.jsx | the charts (Round C block 3 names); the drawing loads on first use. See [charts.md](charts.md) |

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

- **Sidebar groups** (`shell/appNav.js` `SD1_GROUPS`): the items are grouped by area: Main, My work, Time & Attendance, Money, People, IT & Assets, System. RT3 regroups the sidebar by module (see RT3); these areas stay as each page's colour and icon (`LOOK_NAV`).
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
- **Dashboards.** One primary-blue welcome banner (radius 24) with the greeting, the role and the status chips, three drifting circles and one rotated amber square (CSS only, in the existing `aria-hidden` mesh; RT4b replaced them with the day arc and the roster dots, below). The chips on it are solid white with dark ink so their text keeps its contrast on the blue in both themes. Only on a person's home dashboard.
- **Controls.** Buttons 44 px tall, radius 12: solid blue primary, outline or ghost secondary, `.btn--dark` for one key action; hover brightness, press scale .97. Fields 44 px, radius 12, a primary focus ring. Tables: 52 px rows, muted header labels, a tint on hover, status as pill chips (always with their text); wide tables scroll inside their box.
- **Motion.** Staggered rise-in (16 px, 0.6 s, steps of 80 ms), card hover lift (3 px and the deeper shadow), bars and rings draw in, a pulsing dot for "checked in", drifting banner shapes (RT4b: the dot ripples once on check-in and rests; the shapes became the day arc and the roster dots' wave). Nothing starts hidden: the final state is the element's own, the entrance is in the keyframe `from`. Off with `prefers-reduced-motion` and the person's Reduce motion choice. See [motion.md](motion.md).
- **Contrast.** `Target/tools/react/contrast.mjs`: 65 pairs, both themes, 28 settings (every role and accent): 130 measurements, 0 below the minimum. The banner's white text on `#2457f5` is 5.9:1.
- **Pins moved (marked RT1):** the checks that asserted the solid coloured header, the dark sidebar's colours, the warm canvas or the old motion limits.
- **Sweep 2** restyles the rest of the screens; those stay coherent through the shared components but are not final.

## RT2: cream, colour, depth, colour chooser, sidebar, Back, status (2026-12-19)

A richer look on RT1's tokens. Look and navigation layout only: no route, permission, stored record or data changes; the copy the tests assert stays, but for the status words (below). `design/rt2.css` is imported last in `main.jsx`.

**Cream.** No white surface anywhere: `rt2.mjs` W fails on a new white background in `app/src` (the frozen `assets/css` keeps its 6, by hash) and D reads six pages' computed backgrounds. White is only text and icons on a coloured fill.

| token | light | dark |
|---|---|---|
| page `--ds-bg` | `#F6F0E4` | `#0B1020` |
| card `--ds-surface-1` (radius 18) | `#FFFAF0` | `#131A33` |
| well `--ds-surface-2` | `#FBF4E6` | `#0F1529` |
| raised `--ds-surface-3` | `#F1E8D5` | `#1B2445` |
| hairline `--ds-border` / strong `--ds-border-strong` | `#E6DAC3` / `#D6C7A8` | as before |
| ink `--ds-text` / muted `--ds-text-2` | `#2A2218` / `#6B5D47` | as before |
| knobs and logo boxes `--ds-cream` | the card cream | the same |

**Colour.** Every area has a domain colour (`--dom-*` in `surface.css`, `[data-dom]` on a tile, chip, sidebar group, page-header tile and KPI tile; `<html data-page-dom>` gives the page's own): Approvals the accent, My to-do violet, Employees rose, Roles plum `#7E2A5E`, IT desk slate `#475569`, Payroll green, Inventory terracotta, Settings graphite `#57534E`, Roster gold `#B7791F`, and the earlier attendance, leave, money and IT hues. A domain whose hue is within 24 degrees of the person's accent takes its alternate tone (`prefs.js nearDomains`), so the accent never doubles as a module colour. Attendance is sky (`#0369A1`, dark `#7CC4F0`) for every accent, so it never meets the teal default; Settings is a warm brown (`#6E5A44`), Roster olive (`#7D7712`) and Inventory's alternate gold, so no two areas share a hue: side by side in Do next, two tiles of different areas differ by at least 7 (CIE dE2000, measured in both themes over the default; the Raise a ticket and My tickets tiles are IT desk's). Page headers sit on a tinted band with their domain tile; KPI tiles glow in their colour; table headers are on surface-2 with a tinted row hover; section titles carry a dot; empty states have a tile; two page corners carry a warm glow. The banner's square is terracotta `#D9622B` (decoration only).

**Depth.** Three warm elevations (`--ds-elev-1..3`, a 1 px inner highlight on cards), an accent shadow under primary buttons, a blurred shadow under the sticky top bar once the page scrolls (`data-scrolled`), modals that dim and blur the page. Radii: cards 18, banner and modals 24, controls 12.

**Colour chooser.** The default for everyone is Deep teal `#0B6B6B`. The chooser lives in the top bar's palette dropdown (340 px, radius 22; Esc and a click outside close it and focus returns to the icon; a bottom sheet on phones; the icon keeps a ring while it is open) and on the Appearance page: Theme (Light, Dark, Match the device), six swatches (Deep teal, Terracotta `#B4400A`, Forest `#166534`, Violet `#6D28D9`, Rose `#BE185D`, Ocean blue `#2457F5`), a hue slider, the native colour input, a hex field (3 digits accepted), Reset and a live preview. `design/accent.js derive()` is pure: it darkens a colour until white text on it and it on every cream surface reach 4.5:1 (light), lightens it until it reads 4.5:1 on every dark surface and dark text reads on it (dark), steps the soft fill until the accent reads 4.5:1 on it, and gives the ink, hover, focus and chart colours; a "Too light?" note shows only when it changed the colour. Stored per person as hex plus swatch id (`officeos:prefs:<id>`); an invalid value falls back to the default; the older accents (indigo, blue, teal, violet, slate, pink) keep working; `index.html`'s head script gives the same colours before the app loads. The colours fade over 0.4 s; the status colours never change.

**Sidebar.** 264 px, cream: brand, the person, Find a page (`/`; Ctrl K stays on the top bar's search), PINNED (four by role, a star toggles a page, per person in `officeos:pins:<id>`), then accordion groups (domain tile, name, count; one open at a time; the current page's group opens), sign-out and collapse. Groups per role: admin 7 (Main, My work, Time & Attendance, Money, People, IT & Assets, System), HR 6, Finance 6, Manager 4, Employee 4; every page each role had is still there (admin 78, HR 55, Finance 47, Manager 33, Employee 26 links, compared with RT1). A role's group with one page (HR's Money: Payroll inputs) is that page as a group row: no heading, the group's tile, no indent. The rail is 76 px; the phone drawer has the same groups. The sidebar's extra 24 px come back from the tables on a desktop up to 1439 px: cells take 14 px a side (was 18; tight tables 8, the Inventory items table 6; a page's own padding and the density preference still win), so no table scrolls sideways at 1280 (`probe-tablefit.mjs`: 0 of 133 sidebar pages; 2 before RT2). The group names are SD1's.

**Back.** Every page but the top-level ones starts with a 44 px "Back to <title>" (first in tab order, an aria-label, the arrow nudges 3 px). It follows the history: the page you came from, else the parent map (`shell/backNav.js`), else the Dashboard; never a loop. After a Save the toast shows, the form's history entry is replaced and you return to where you came from. A changed form asks "Leave without saving?" on Back, the browser's back and Alt+Left. A page you return to gets its search, filters and scroll back. The breadcrumb stays. Find a page lists your 5 most recent pages (cleared on sign-out).

**One status.** `components/StatusPill.jsx`: Pending (amber, a clock), Approved (green, a tick), Denied (red, a cross); a neutral Withdrawn or Expired; never "Rejected" or "Declined" on screen. It reads each module's stored value (`decisionOf`), writes nothing; a step that isn't a decision (Paid, In trip, Completed) keeps the module's own badge; tickets and tasks keep their own statuses. My leave's and My requests' "In review" is the Pending pill. Where a pending request says who it waits for ("Waiting for Finance") those words stay beside the pill. Detail pages show a decision line (by, when, note); lists have Pending / Approved / Denied chips with counts, and sorting by status puts Pending first. Exports keep their old words (a table the old exporter reads is drawn for it with the module's own badge). The 20 modules: Leave (leave, WFH, comp-off), Regularization, Expense claims, Asset requests, Day fixes, Shift changes and swaps, Location changes, Temporary places, Saved places, Client visits, Profile/bank/tax changes, Trips, Advances, Petty cash vouchers, Resignations and exits, Settlements, Pay items, Pay proposals, Pay recommendations, and the Approvals inbox; the Calendar shows Leave's words. `status.mjs` checks all 20 mappings and 18 on their pages (Settlements and Pay recommendations need PY2's and PM2's long chains; their own harnesses draw them).

**Motion.** See [motion.md](motion.md) (RT2).

**Contrast.** `Target/notes/rt2-wip/scripts/rt2contrast.mjs`: 38 pairs (text 4.5:1, edges and chart lines 3:1, the four pills) in both themes over the default, the six swatches, `#FFE066` and `#000000`, set through the stored choice: 76 measurements, 0 below.

**Pins moved (marked RT2):** the parity harnesses read the status words as one vocabulary on both sides and skip the new sortable Status heading; shell's rail flyout may be raised to stay on screen and its menu is compared by shape (the swatches are radios); sd2's motion limits; the sidebar's pins and groups (side, sd1: Pinned first, an accordion with nothing stored per person; te1, ad2, md1 read a folded group's labels by textContent); the Appearance pins (prefs, f1: six swatches; widths 264 / 76); qf1's 1280 grid (the wider sidebar); ci1 G4 (Back on the four parent-mapped pages); the words Denied / Withdrawn / Pending (locs, at1, ch1, fx1, e1, py1, and req's count mask and tab strips, which ran after the words became Denied); fin's Pending pill before an expense's stage and a salary proposal's shared Pending; side K1 (the pinned Approvals is named with its count); fs1's Tab budget; f1 B1's settle after a page change; prefs waits out the Appearance menu's open motion before choosing a swatch (a click while it still moves made Playwright scroll the page).

**Found and fixed by the harness sweep:** a router honours one blocker, so the shell's unsaved-changes guard mounts only where it is active (UserForm keeps its own); exports keep the old words (the pill steps aside in export rows); the accent's soft fill reaches 4.5:1 in dark; the rail's pinned links have a name; the chooser's grid wraps at 1024 with large text; Licences' Renewals title column may go to 200 px; Find a page's Esc and a chosen page close its list; a pinned Approvals shows its waiting count, and a group row leaves room for the star beside the count; the closed Appearance menu is not a dialog; the location change's words stand apart from its pill; the old violet avatar reads 4.5:1 on cream.

## RT3: the last of the old look, phone layout, the sidebar by module (2026-12-20)

Look, layout and navigation only (and two payroll rulings, see [payroll-payment-settlement.md](payroll-payment-settlement.md)). No route, id or permission changed (171 in 66 modules); no stored record is rewritten. `app/src/design/rt3.css` is imported last.

**The look audit.** `rt3.mjs` L opens every page (116) in light and dark as the first role that may open it and reads the computed styles: no white surface, no old blue (RT1's #1b45d6 on #e3ebff was the old primary's hover; info is now the person's accent: `--ds-info` / `--ds-info-soft` take `--ds-primary-ink` / `--ds-primary-soft`), no cool drop shadow that isn't one of the three elevations, a StatusPill on every request status (Regularization's list), the shared tabs (the Users list's status tabs) and tables, a Back control below the top level, and the motion layer. The master list cards are RT2 cards (surface 1, the page's domain stripe, elevation 1, 2 on hover). Kept as the design's own: the approvals domain colour (`--dom-approvals`), the accent and role swatches, the Admin role's colour on the profile avatar, inventory's "Expired" badge (an asset's state), the roster's grid, a chart's table and the profile's label-and-value table, and the shared components' own controls (segmented, chart toggle, pagination, the shared select, swatches, calendar, org chart, master cards, status and approval chips).

**Phone (412).** A tab strip that scrolls sideways shows an edge fade where more tabs wait (`data-more-start` / `data-more-end`, a CSS mask) and keeps its picked tab in view by scrolling the strip only (`ui/tabStrips.js`, started once by `main.jsx`). Pill tabs (`<Tabs pill>`, the status filters of Team attendance, Regularization, Leave approvals and Approvals) stay on one line on a phone and scroll the same way, never wrapping into a tall rounded block. A person's email under a name is one line, cut with an ellipsis, the whole of it in the title and on a tap (`components/Form.jsx` `Person`). Nova's button docks at the right end of the sticky top bar (44 px, inside the safe area), so it is never over the page; the top bar keeps that corner free; the drawer hides it while open. On a desktop the "Ask Nova" hint shows only while the button is hovered or focused, beside it.

**Nova's button today (NAV-FIX 1).** The closed button is always whole, inside the window, in its corner at every width (52 px, 44 px on a phone); the POLISH-1 dock at the window's edge is gone. Every page keeps room under its content, and a page with a sticky action bar lifts the button just above it: one rule in `design/polish1.css`, driven by `--nova-bar` (the bar's height, measured by `nova/Nova.jsx` useBarHeight, as it wraps with the fonts and the width; a new kind of sticky bar joins `BARS` there). On a phone it stands above the tab bar and still steps aside while the page scrolls down, a field has focus or a sheet is open. `polish1.mjs` N checks it.

**Nova's band (wider than a phone; RT3, as it was).** Above the phone layout (561 px and up) the orb keeps floating at the bottom right (72 px, 22 px in), and every page keeps a reserved band under its content: the main content area's bottom padding is 72 px, about the orb's height plus its margin. Scrolled to the end, the last row of any page is clear of the orb, a short page like the Audit log too, which may now scroll a little (intended). The band takes the place of the footer's own 108 px Nova padding at these widths, so the two don't add up; phones keep the orb docked in the top bar. The band is for the screen only: printed pages have no orb (with it, a printed payslip ran onto a second A4 page; `pay.mjs` Q1). `rt3.mjs` O4 checks the Audit log, Team leave and Users at 1280.

**The sidebar's fade** plays once a session, on the first paint (`sessionStorage` `officeos:nav-faded`), and when the person widens the sidebar; not on a reload or another page.

**The sidebar by module.** (Since then: RD2 made Company and Help of People and Help and Learning; POLISH-1 left only the hub of Masters in the sidebar; NAV-FIX 1 put it in Setup, first and labelled Masters, so there is no Masters group: Setup is Masters, Users, Roles & permissions, Audit log, Error log, Connected apps, Settings, Approval workflows, Notifications. As RT3 built it:) The same groups for every role, in this order, each with only the pages the person may open (permission first, then scope); an empty group isn't drawn: **Home** (fixed open, no fold button: Dashboard, Approvals, My to-do), **Me** (self-service), **My team** (manager pages), **People**, **Time**, **Pay**, **Assets and IT**, **Help and Learning**, **Reports**, **Masters** (All masters, the Departments and Designations pages, and the 15 other master lists as `system/master-data.html?list=<key>`, which opens that list; the hub's cards stay; a search still finds the hub by its own name, Master data), **Setup** (Users, Roles & permissions, Audit log, Connected apps, Settings, Approval workflows, Notifications; Policies join later). Groups per role: Admin 11, HR 11, Finance 9, Manager 7, Employee 5; pages per role unchanged (Admin 79, HR 55, Finance 47, Manager 33, Employee 26: the before and after sets are equal, `side.mjs` M against `rt3-nav.json`). PINNED, Find a page, the history-aware Back and its parent map, the active group opening by itself and the active page highlighted are as before; the group a person opens is remembered per person (`officeos:nav-open:<id>`) and opens on Home pages; the rail (76 px) has a button with an icon and a chip for each group; the phone drawer keeps Home open. Group headers keep RT2's domain colours (Home accent, Me tasks, My team leave, People people, Time attendance, Pay money, Assets and IT desk, Help and Learning growth, Reports approvals, Masters stock, Setup system); no two neighbouring groups share a colour. Each page keeps its SD1 area's colour and icon (`LOOK_NAV`), so no page changed colour.

**Audit log.** A helpdesk ticket id in a row's text shows as HD-0042 (FT1's `ticketLabel`); the stored row, the search and the data-export backup keep HD-42.

**Pins moved (marked RT3):** shell R2 (the rail's first group is Home) and Q (admin's "le": the app lists pages in the new group order); py2 (data and React) where step 4 moved a figure or a short notice now needs HR's confirmation.

## PL1: copyright and the Policy Library (2026-12-20)

**Copyright.** The sign-in page (under Powered by) and the wide sidebar's footer carry "© 2026 Sumit Yadav. All rights reserved." in the small muted text (`--ds-text-2`, 4.5:1 or better on every colour setting, light and dark); the rail and a closed phone drawer hide the footer line. About (Help and Learning) gains **About this app**: version, build, licence, the third-party notices (opened in place) and the copyright. `LICENSE` and `THIRD-PARTY-NOTICES.txt` are at the repo root (see [policies.md](policies.md)).

**Policies.** One page, `/pages/help/policies.html`, in Help and Learning (not Setup, as RT3 had pencilled in), in the growth colour: For me (the cards: an icon tile, the title, the area's colour chip, the version line, and the person's StatusPill: Acknowledged, Pending, New version; a pending card has the page colour's inset stripe), area pill tabs and a search; a policy's read view (version and date, the template note, the text, "I have read and agree"); HR and the Admin add a Manage tab and a manage card on the read view (edit as a new version, publish, retire, not acknowledged yet, earlier versions). The StatusPill gains the module `policy` (acknowledged maps to approved, new-version to pending, with their own words). Cards rise in with the motion layer and lift on hover (elevation 1 to 2); at 412 they stack, the pill under the title.

**The policy link.** One chip (`ui/PolicyLink.jsx`): a small rounded link with the policy icon in the growth colour, under a page's subtitle or at the top of a card or dialog; nothing (not an empty line) when no published policy applies; never printed. On seven pages, not on any dashboard.

## RT4a: fixes (2026-12-23)

**The payslip on paper.** A4's content box is 688 px wide, so the old payroll.css phone rule (`max-width: 700px`, written without
`screen`) stacked Earnings over Deductions on paper; November 2026 (the employer's contributions and more notes) then ran to 3 pages.
`design/rt4a.css` puts the two columns back on paper only and tightens the payslip's print padding: September and November each print on
one A4 page.

**Do next.** Every dashboard: a 2-column grid of equal tiles (52 px, a 48 px tap area and more), a small icon in the module's colour and a
3 px accent of it on the left (no filled circle), the label (two lines at most) and a live count after a dot ("Payroll run · draft",
"My to-do · 3"). At most 6 tiles a role, My to-do among them; what Needs you or a card already offers is left out; no card at all when
nothing is left (Needs you then takes the row).

**Check where I am.** On the check-in card: a 48 px pin button in the row between the place picker and Check in (the card keeps TE1's
compact height); once pressed, a line above the row shows the status as a pill in the attendance (inside), leave (outside, review) or
alert (outside or off, block) colour.

**NovaMark** (see [nova.md](nova.md)): the soft orb in the accent with one flowing N (RT4a; RT4b's Pulse bars went again in Round B); idle (the halo breathes), listening (a ring of twelve bars), thinking (three dots), unread. On a phone Nova floats at the
bottom right over an 88 px screen-only band; the phone top bar (menu, mark, title, theme, search, bell, avatar) gets 4 / 6 px insets and
2 px between its 44 px buttons, the title ending in an ellipsis.

**The check-in banner** (Round B, v2: `app/src/ui/heroBanner.jsx`, `design/roundb.css`; it replaced RT4b's day arc, marker and roster
dots, which were too faint). **Aurora**: three large soft colour fields behind the greeting, pre-blurred radial gradients (no filter, no
animated blur), flowing by transform and opacity in loops of 18, 22 and 26 s out of phase. Their colours follow the office time: morning
(5:00) warm gold and peach into the accent, daytime (11:00) the accent and its tints, evening (16:30) amber dusk, night (19:30) deep
indigo-teal; the part of the day is read once a minute and a change cross-fades over 2 s. A dark scrim keeps the white greeting at 4.5:1 in
every part of the day and state, light and dark (rt4b B12 reads the brightest pixel under the hidden words). **Hours ring** (beside the
greeting, in its row's right padding: no new height): today's worked time against the shift; it draws in once over 900 ms (`rt2-draw`)
and its number counts up once; while checked in it moves once a minute. Before a check-in the ring and its label are the warning amber at 0;
after the check-out it rests at the day's total, muted. **Not checked in**: the Check in button breathes (scale 1 to 1.03 and a soft glow,
2.4 s). **The check-in moment**: a glint once round the ring, a tick drawn, one ripple from the button (about 900 ms), then it rests.
**Checked out**: the aurora slows to a drift (72 to 104 s). Transform and opacity only (and `rt2-draw`); the loops rest while the tab is
hidden; nothing moves under reduced motion or the Motion setting (the final state is drawn).

**The check-in banner, v3** (Round C: v2 was too faint and slow on an ordinary laptop screen). **Aurora**: the three fields travel about
35 percent of the banner's width in loops of 10, 13 and 16 s (40, 50 and 60 s once checked out), colour at 0.8 or more before a lighter
scrim; the morning and daytime colours are deeper (copper and rose; teal, indigo and green tints) so the greeting keeps 4.5:1 in every
part of the day, light and dark (banner3 V4 and rt4b B12). **Rising lights**: twelve soft dots (3 to 7 px, white at most 0.6) rise from the
bottom edge and fade, 5 to 9 s each with negative delays, so they are already moving on the first paint; a mask on their layer fades them
before the greeting's row; four, slower, once checked out. **Worked time** (in place of the hours ring, at the right end of the greeting
row: no new height): "0h 28m" (the numbers 28 px, 600, tabular; h and m 13 px at 70 percent) with "worked today" under it; it counts
up once and follows the office minute; "Not checked in yet" in amber before a check-in; the day's total, muted, after the check-out;
nothing on a day off, leave or a holiday; under the greeting on a phone; one sentence for screen readers ("0 hours 28 minutes worked
today"). The check-in moment is one ripple from the button and the numbers flashing once. **Shift bar** (Round C, block 1, in place of the
live clock, which is gone with its `hb-sec` loop): a slim bar under the chips line, 6 px high, its row adding 20 px at most. The shift's
start and end sit at its ends (11 px, 10 px on a phone, on a soft dark backing so the rising lights passing under them keep them at
4.5:1). An amber segment runs from the check-in to now and draws in once from the left (`hb-seg`, scaleX, 900 ms). The minutes between
the shift's start and a late check-in are striped, a small tick marks the check-in, and the NOW dot sits at the office time with a ring
that pulses on its own layer (`hb-now` on `::after`, scale 1 to 1.6 and fading, 2 s). It moves once a minute. Before a check-in only the
NOW dot shows, in amber; after the check-out the segment is muted and the dot is gone; there is no bar on a day off, leave or a holiday,
or in print. A night shift runs past midnight as `hoursOf()` counts it (`ui/shiftBar.js`, pure, measures every part as a fraction of the
shift). Screen readers get one sentence ("0 hours 28 minutes worked; shift 9:30 to 18:30"). Settings > Appearance says under Motion what is in effect ("Animations: On", "Off by your
device", "Off by this setting"). `tests/live/react/banner3.mjs` reads it, with a pixel check: the banner's pixels between 0 s and 4 s
changed 21 percent in v2 and 56 percent in v3 with motion on, none with reduced motion.

**RT4b, every table** (`components/Table.jsx`, `components/TableTools.jsx`, `ui/tableFilters.js`, `ui/tableExport.js`): Filters (a panel,
a bottom sheet on a phone; one field per column: contains, a checkbox list of the values present, from-to numbers or dates, people) with
removable chips, "N of M" and one Clear, remembered per person (`officeos:filters:<employeeId>:<table>`); Export as Excel (.xlsx: real
numbers and dates, the Indian money format, the header frozen), PDF (A4, the title, the filters, the date, who exported it, "Page x of y",
the © footer; jsPDF, autotable and an Inter subset load only when asked for) and CSV (with a BOM). An export holds what the table shows
for this person (the filters, the search, the columns drawn) and leaves one audit row `export-created`. A table that must not have one
says why (`exportExempt` / `filterExempt`; a hand-drawn table `data-export-exempt` / `data-filter-exempt`). The tools' buttons and chips
(`tx-btn`, `tx-chip`) are the shared Table's own controls: rt3's look audit lists them with the other shared components. On a phone the
Filters sheet sits over Nova's button. The Reports page is grouped by the sidebar's modules; a catalog group the Admin renamed shows on its
reports' cards.

## Round B: the sidebar's head and user card, open-page tabs, table tools, celebrations (2026-12-24)

**The sidebar's head** (`shell/Sidebar.jsx`, `shell/Brand.jsx` OfficeMark, `design/roundb.css`): the OfficeOS mark and name link to the
person's Dashboard, the role as a small chip, the collapse button. The company's name left the sidebar (it stays on About, payslips,
documents, printed pages and the top bar's About link); so did the headcount line. The rail shows the mark only.

**One user card** at the foot of the sidebar (and in the phone drawer): the face (initials on the person's colour), the name, the email
cut short (whole on hover, or a tap), and a Sign out icon button. On the rail only the face shows; pressing it opens the menu (My account,
Sign out; arrows, Esc). Menu search (Ctrl+/ and "/") and the groups' memory are as RT3 left them.

**Open-page tabs** (`shell/OpenTabs.jsx`, `shell/openTabs.js`; 900 px and wider, none on a phone): a row between the top bar and the page,
sticky under the top bar. Each page opened is a tab: its icon in the area's colour, the title with an ellipsis, a close button on the
active tab and on the others while hovered or focused; the active one has an accent underline and a soft tint; 160 ms in and out (none
under reduced motion). The Dashboard is tab one, pinned: never closed or dragged. Opening a page that has a tab switches to it (its
address with the query, and its scroll). At most 8; the 9th closes the least recently used that isn't pinned. Closing the shown tab shows
its left neighbour; a middle click closes. Tab options at the end: "Open tabs (N)", a close per row (not the Dashboard), Close all tabs in
the danger colour (the Dashboard stays); Enter / Space, arrows, Esc. Tabs only navigate: a dirty page asks through the shell's one guard;
Back and history are RT2's. Stored per person, `officeos:tabs:<employeeId>`; a tab for a page the person can no longer open is dropped.
Round C: the Tab options chevron shows **only while the tabs overflow the row** (a ResizeObserver on the strip and its list: measured on
open, close, resize and when the fonts load; `data-overflow` on the row). Without it the tabs have the whole row (its width is not
reserved); with it the active tab is scrolled into view and the row fades at the clipped edge (a mask: no layout shift). Each tab has
its own small menu (`role="menu"`, "Tab: <title>"): right-click, a long press on touch, Shift+F10 or the context-menu key on a focused
tab; Close tab (disabled on the pinned Dashboard), Close other tabs (the tab is shown first when the page shown goes; the Dashboard
stays), Close all tabs; arrows, Home, End; Esc or Tab puts the focus back on the tab; a press elsewhere, the strip's own scroll or a
resize closes it. The same store and shape (`closeOtherTabs` in `shell/openTabs.js`), the same guard; nothing new stored.
`tests/live/react/tabs2.mjs` reads it.

**Stacking order** (Round C fix; `design/roundb.css`, from the tokens in `assets/css/base/tokens.css`: `--z-sticky` 10, `--z-dropdown`
100, `--z-modal` 200, `--z-toast` 300). Bottom to top: page content and sticky table heads (1 to 3); the open-page tab row
(`--z-tabrow`, one under `--z-sticky`); the top bar (`--z-sticky`) with its popups inside it (Appearance, the account menu and the
search list at `--z-dropdown`); the rail (`--z-sticky` + 1: its flyouts rise over the top bar); the bell panel (`--z-dropdown`, on the
page's body); Nova's launcher and panel (60, 61; 70 on a phone), the Filters sheet (62, 63), the wish sheet (64), the tab menus (66),
the pickers (80 to 90), the confetti (90). Before the fix the tab row and the top bar were both `--z-sticky`; the tab row, later in the
page, painted over the top of every top-bar popup (Sumit's screenshot at 1618 px). Every top-bar popup is also capped at the window
less the top bar and 16 px, with its own scroll, so a 1366 x 650 laptop never cuts one. `tests/live/react/zorder.mjs` reads it.

**Table tools** (`components/Table.jsx`, `components/TableTools.jsx`): the toolbar order is [Filters] [Columns] [Export], then the page's
one primary action at the right. **Columns** shows the count shown ("Columns 8"): a checkbox per column, Reset, at least one stays,
remembered per person (`officeos:cols:<employeeId>:<table>`); every export (and a module's own CSV) follows the shown columns. **Status
chips** above a table with a Status column (2 to 8 values): a count each, the StatusPill's colour as a dot, one press filters, another
clears. On a phone the buttons are 44 px icons and Columns, like Filters, is a bottom sheet over Nova. Directory and Audit log have ONE
Export, the table's; its CSV is the module's own file and audit row. My attendance, My leave and the place requests moved to the shared
Table. New shared control classes for rt3's look audit: `tx-check` (the Columns list) and `status-chip` (already listed), `otab__link`,
`otab__x`, `otabs__more`, `otabs-pop__go`, `otabs-pop__x`, `otabs-pop__all`, `otabs-menu__item` (Round C), `sidebar__brand`, `sidebar__user-face`,
`sidebar__user-out`, `sidebar__user-item`, `cb-send`, `cb-link`, `cb-quick__chip`, `cb-banner__close`.

**Nova on a phone, the cause:** the old phone card layout ends every card's action row at the right (`assets/css/layout/phone.css`,
frozen), exactly where Nova's button rests, so Approve sat under it whenever a card stopped at the bottom of the screen.
`design/roundb.css` starts the row at the left on phones (every page with cards); the 88 px band still clears the end of a page.

**Celebrations** (`ui/celebrations.jsx`, data in `assets/js/data/celebrations.js`; see
[calendar-directory-reports.md](calendar-directory-reports.md#celebrations-ce1)): one card on every role's dashboard, today's tiles
(birthday violet, work blue, wedding rose, from tokens that follow light and dark), Send wishes (44 px) opening a sheet (a bottom sheet on
a phone), "Coming up" for 7 days; not drawn when empty. The person's own day: a banner ("Happy Birthday, Arjun!") dismissible for the day,
"Wishes for you", and the bell. The confetti: one CSS burst of 48 shapes (transform and opacity, about 2.2 s, no pointer events, paused in
a hidden tab) on the first dashboard open of a day with a celebration; a still sparkle under reduced motion; never twice a day.

## NV2: Nova acts, and the Help page (Round C, 2026-12-24)

`app/src/design/nv2.css`, every rule under `:root` so it wins over SD2's Nova css without `!important`; see [nova.md](nova.md).

- **The Confirm card** is tinted with the accent (`color-mix` of `--ds-primary` into the surface, a stronger accent edge), never the plain
  panel, with its kind's mark at the left (a small emoji tile), the action's title, "Nothing changes until you confirm." and two buttons
  that say what they do ("Confirm: send the request" / "Don't send it"). Confirm is the one primary.
- **Chips** are soft: an 8 % accent fill with a 22 % accent edge, the text in the normal ink (4.5:1 or more in light and dark).
- **While listening** the microphone shows a square stop mark and the word Stop; the status line says how to stop.
- **A chart Nova draws** sits in a card inside the reply (the shared chart layer, with its table), at the reply's width.
- **Phone (560 px and under):** the panel is a bottom sheet: the full width, 86 % of the height at most (never under the top bar), a
  22 px radius on its top corners and a grab bar, the page still showing above it.
- **The Help page:** an Ask Nova card first (the field and Ask; on a phone they stack), then the step-by-step guides: topic buttons
  (pressed state shown by fill, `aria-pressed`), each guide a disclosure with its numbered steps, its page links, and "Did this help?"
  (Yes thanks you; "No, ask HR" opens My requests' Helpdesk with a ticket filled in, nothing sent until the person sends it).

## Festival themes (Round C, block 2, 2026-12-24)

`app/src/design/festivals.css`; the table, the rules, the dates and their sources are in [festivals.md](festivals.md).

- **When:** from three days before a festival to the end of its day, on every role's dashboard banner. The lead-up keeps the normal
  greeting and adds a chip ("Diwali in 3 days", "Christmas tomorrow"); on the day the greeting is the festival's ("Merry Christmas, Priya")
  and so is the chip. A solemn day (Good Friday, Muharram) keeps the normal greeting, a calm look and the chip "Good Friday today".
- **The look:** the aurora's three fields take the festival's colours (the same loops, recoloured), plus at most one decoration layer of
  simple abstract shapes in the banner's lower part, behind every word: snow and a string of lights (Christmas), diyas (Diwali), colour
  clouds (Holi), a crescent and stars (the Eids), saffron, white and green bands (Republic and Independence Day), gold bursts (New Year),
  kites (Makar Sankranti, Pongal, Baisakhi), rings of dots (Navratri, Durga Puja), sparkles (the others and the company's own holidays).
- **Words:** the day's greeting is a step smaller beside the time at laptop widths (`clamp(20px, 1.9vw, 26px)`), so the name shows; the
  shift bar's labels sit on a deeper backing (0.62) while a festival is on. The greeting, the worked time and the labels keep 4.5:1 on
  every palette, light and dark.
- **Motion:** transform and opacity only; every loop rests while the tab is hidden; nothing moves under reduced motion or the Motion
  choice (a still frame is drawn); none in print. The loops (`hf-fall`, `hf-twinkle`, `hf-flicker`, `hf-puff`, `hf-wave`, `hf-burst`,
  `hf-drift`, `hf-spin`) are on the ambient list.
- **Settings > Festival themes** (`settings:edit`): one switch for all, then a switch and the next date per festival and one for the
  company's own holidays; stored as `officeos:festival-themes` (`{ version: 1, all, off: [ids] }`, missing = all on), audited.

## Charts: FlowArea, DonutList, ModernBars (Round C, block 3, 2026-12-24)

- **Over time = FlowArea:** a 3 px monotone curve, a fill from 0.38 to 0, a dashed grid (3 4), three y ticks, the peak's ring and halo (2.4 s, on its own layer) and its darker label, the dark tooltip with a pointer on the peak at rest.
- **Parts of a whole = DonutList:** stroke 13 on r 40, gaps of 2, the total in the centre (lakh or crore for money), the list beside the ring (under it on a phone), at most 7 slices with a grey "Others".
- **Categories = ModernBars.**
- **The dark tooltip** (#171a2f, ink #f4f5fb) is the one bubble for both; text stays in the text inks, a key carries the series colour.
- Motion: transform and opacity (and `rt2-draw`), once; the halo pauses with the tab and is off under reduced motion. See [charts.md](charts.md#block-3-round-c-2026-12-24-flowarea-donutlist-modernbars).

## No text clipped inside a word (Round C fixes, 2026-12-25)

**The rule:** at any laptop width (900 to 1920) no text is cut inside a word, by an overflow, a clip, `overflow-wrap: anywhere` or `word-break`. A line may end in an ellipsis only where the whole text is one tap or one hover away (the list is `INTENT` in `tests/live/react/clip2.mjs`).

- **The sidebar's head** (`design/roundb.css`, last block): the mark, then "OfficeOS" on ONE line (`nowrap`, `min-width: max-content` on the link). The role chip sits beside the name when it fits and wraps under it when it does not (Finance Manager, HR Manager, a longer label), whole in both places; the toggle stays beside the name. The rail shows the mark only.
- **The banner's greeting** (`.dh-hero h1`): wraps to a second line instead of an ellipsis. With the sidebar open the banner is 936 px wide at 1280 and 680 at 1024, and the check-in card (440 px) left the greeting 58 px: from 1259 px down (1059 px with the rail) the card goes under the greeting, as it does at 900. The greeting is 28 px at 1280 (it was 30.7; a phone keeps its own size), so "Good afternoon, Aarav" and the wave fit the 320 px left of the worked time on one line. At 1280 and 412 the banner's height is as before (ci3's pins).
- **Accent swatches** (Settings > Appearance): as many columns as keep each name whole (`repeat(auto-fill, minmax(128px, 1fr))`); Terracotta, Deep Forest and Violet broke inside the word in a narrow card.
- **Meant to be cut with an ellipsis:** the sidebar's email (a click shows it whole), the top bar's company name at 900 and 1024, an announcement's title in the dashboard's list, a donut's slice name (the tooltip has it whole).

## Stat tiles that open their records (QA-FIX2, 2026-12-30)

**The rule:** a stat tile (StatCard in Basics.jsx, KpiCard in Layout.jsx) takes an optional `to`, the page that lists what its number counts, with that view's filter in the query. The whole tile is then one link: `components/TileLink.jsx` draws an `<a class="tile-link">` stretched over the tile by its `::after`, named "Open <the tile's label>", with an arrow (bottom right) that fades in on hover and keyboard focus. Enter opens it, and so does Space. A number that already opens its rows (FIN F26, `.stat__open`) stays its own button, above the link.

**Role safety:** `tileTarget(to)` asks `shell/appNav.js` `openable()`, the sidebar's own rule. A tile is a link only when the signed-in person may open its page; otherwise it is the plain tile: no hover, no pointer, no arrow, never a way to a 403. The Admin's Total employees falls back to the Directory when Users can't be opened. A plain KpiCard no longer lifts on hover (rt1/rt2 lifted every card).

**The look** (`design/tiles.css`, loaded last): a card lifts 2 px with `--ds-shadow-2`; a cell of a strip (a dashboard's `.stat-strip`, the IT desk's `#it-numbers`) tints in its area's colour with an inset edge instead, so the strip's dividers stay straight. The keyboard ring is the focus colour, 2 px, drawn inside the tile (`:has(.tile-link:focus-visible)`). Both themes use the same tokens. The lift is a transform and the arrow is placed absolutely, so nothing moves the layout at any width. `prefers-reduced-motion` and `<html data-motion="reduce">` drop the lift and every transition; `data-motion="off"` drops the transitions only.

**Filters a link can open** (`useUrlFollow(name, apply)` in TileLink.jsx applies `?<name>=` before paint, on arrival and on each new visit to the address). A view no tab shows (Team attendance's exceptions, the Users list's current, Stock movements' low) says so in a line with a way back to everything.

| page | parameter | view |
|---|---|---|
| Approvals | `?tab=pending\|approved\|rejected\|history`, `&type=leave\|expense…` | the tab and the type filter; the other filters start clear |
| Team attendance | `?tab=present\|late\|on-leave\|on-site\|absent\|exceptions` | the tab; `exceptions` (late or absent) is a view of its own |
| Users list | `?status=active\|on-leave\|inactive\|current`, `?joined=YYYY-MM` | `current`: everyone not inactive (what Total employees counts); `joined`: who joined that month |
| Stock movements | `?stock=low\|out`, `?tab=items\|movements` | the Items tab narrowed to low or out of stock (lowStock), or to out of stock |
| Exit | `?view=waiting\|leaving\|late`, `&month=YYYY-MM` | the Current tab narrowed; `month`: the last day in that month |
| Onboarding | `?view=late` | the plans with overdue tasks |
| Expenses, Leave approvals, My requests | `?tab=` (their tab keys) | the tab, search and filters cleared |
| Asset assignment | `?tab=held\|store\|maintenance\|left` | the tab |
| Inventory | `?status=assigned\|in-store\|under-maintenance` | the Status filter |
| Rates and rules | `?status=confirmed\|secondary\|unverified\|verified` | the Status filter |
| Vendors | `?state=active` | the Status filter |
| Helpdesk queue | `?assignee=none`, `?overdue=yes` | the Assigned or Overdue filter |
| Payroll inputs, Recruitment, IT requests | `?tab=`, `?view=` (already read) | unchanged |

**Each dashboard's tiles:**

| dashboard | tile | opens |
|---|---|---|
| Admin | Waiting for approval | Approvals, Pending |
| Admin | Total employees | Users list, everyone not inactive (the Directory if Users can't be opened) |
| Admin | Present today | Team attendance, today, Present |
| Admin | Items to reorder | Stock movements, items low or out of stock. The tile now counts the stock ledger's `lowStock`, the list that page shows (it counted the old inventory store's `reorderAlerts`, which no page lists) |
| HR | On leave today | Team attendance, today, On leave |
| HR | Leave for you to decide | Approvals, Pending, type Leave |
| HR | New joiners, <month> | Users list, not inactive, joined that month |
| HR | Leaving, <month> | Exit, approved resignations with the last day that month |
| HR | Attendance exceptions today | Team attendance, today, late or absent |
| Finance | Payroll, <month> | Payroll run |
| Finance | Reimbursements due | Expenses, Approved |
| Finance | Tax deducted (TDS) | Tax deductions |
| Finance | Claims waiting for you | Approvals, Pending, type Expense |
| Employee, Manager | Open requests | My requests, Pending |
| Employee, Manager | Leave balance, Days present, Next payslip | My leave, My attendance, Payslips |
| IT desk | the six numbers | IT requests' views, Licences, Offboarding (were `<Link class="it-link">` around the card; now the card's own `to`) |

Module pages link a tile where a tab or filter on that page (or another) lists exactly what it counts: About, Offices, Departments (its own tile copy is now KpiCard, `stat` and `note` props), Approvals, Leave approvals, Expenses, Team attendance, Exit, Onboarding, Inventory, Asset assignment, Stock movements, Vendors, Rates and rules, Helpdesk queue, Payroll inputs. A tile stays plain when there is nothing narrower to open: a total of the list right below it, a sum or average of money or time, a setting, a week's or month's count where the list has no such filter, a wizard's preview, the Gallery's samples. The full list is in the QA-FIX2 notes (Target/notes/qafix2-wip/inventory.md).

**Waiting for approval's line (QA-FIX2 C):** "All N shown above" when N is 1 to 3, "Top 3 shown above" from 4, "Nothing waiting" at 0 (`waitingNote` in AdminDashboard.jsx).

## RD1: the redesign foundation, sidebar, workspace tabs, Admin home (2026-12-30)

The spec is design-ref/ (sample data only; not in git). The look is calm: neutral surfaces, one accent for primary actions and the current place, no per-module colours. The inventory and every mapping decision are in [redesign-inventory.md](redesign-inventory.md).

**Tokens** (`design/rd1.css`, imported last in main.jsx): `--bg --card --tx --tx2 --mut --ctl --ln --chip --sh`, light and dark (`:root[data-theme="dark"]`), mapped onto the older `--ds-*` and `--color-*` names so every page picks them up. The accent stays the person's (design/accent.js, inline on `<html>`); the shell reads it as `--ac` (fill), `--act` (text on it), `--ac-ink` (accent words) and `--tint` (12% of the accent on a card). Status: `--ok --wa --info --bad --lv` for marks, `--*-ink` for words, `--*-soft` for fills. Every `--dom-*` is the same neutral. Contrast: 4.5:1 or more for body, muted, `--act`, the ink on `--tint` and on cards, all six accents, light and dark (rd1.mjs B13).

**Shared pieces** (`components/Kit.jsx`): Card (a title link and "All approvals →" only when the person may open the page), StatTile (QA-FIX2's `tileTarget` + `TileLink`: the arrow, a 2 px lift, Enter and Space; else plain), Chip, Avatar and AvatarStack (neutral, no per-person colours), ProgressBar, Steps, Sparkline (a gap for a missing day), Popover (hover, focus, tap; Esc), EmptyState, Skeleton, Select; Segmented, Dialog, Toast and Confirm are the existing ones. Motion: a 40 ms entrance stagger (`--stagger`), 180 ms hovers (`--rd-hover`), none under reduced motion or the Motion setting.

**Sidebar:** 252 px; above 820 px a 76 px rail (icons, a hairline per group, each link still named by its label (hidden from sight, not removed), the label in a dark chip beside the icon on hover or focus, Esc hides it until the pointer or focus moves, a count as a red dot). The groups are RT3's, flat headings, every item shown (no accordion). RT2's pinning is kept: a row's star (on hover or focus) pins the page for the person (`officeos:pins:<id>`), and the Pinned section shows only once they have pinned one (no default pins, so a new sidebar is the design-ref's); items, order, labels and gating as before. The current item: the tint, the accent ink and a 3.5 px bar at the edge. The only badge is Approvals' waiting count. The finder keeps "/" ("Jump to…"); Ctrl K stays the top bar's search. The person's card at the foot (the face, the name, the role) opens My account and Sign out. The head shows the company's short name (Settings, Company details, "Short name"; the seed's "Northwind Technologies") over the office, the whole name in its title. Long labels and names wrap to a second line, never an ellipsis (clip2). Collapse is kept per person (`officeos:sidebar:<id>`, the head script reads it before paint).

**Phone (under 640 px):** a bottom bar (`shell/BottomBar.jsx`): Home, the role's first three default pins, More. More opens the menu as a bottom sheet over the bar (Recent first: the recent pages are listed only here, never in the desktop sidebar); Nova's button sits above the bar; the hamburger and the workspace tabs are hidden.

**Workspace tabs (F9):** Home pinned first (a house, no ×), × on the others, a middle click closes, the left neighbour opens when the active tab closes, Delete closes the focused tab and Left / Right move. The key is the page plus `?id=` / `?list=` (a record's own tab). An amber dot marks unsaved changes (`shell/dirtyState.js`, shared by the page's guard); closing such a tab asks "Discard changes?". At most 8: the least recently used clean tab that isn't active goes. Overflow: scroll arrows and the "…" menu; otherwise the hint "Home stays pinned". The overflow is judged as if the arrows were not there (the strip's width plus theirs, less the hint's), so showing them never flips it back: that loop was React error #185 (clip2 E1). Stored per person in sessionStorage (`officeos:tabs:<id>`), cleared on sign-out and idle sign-out, re-checked against the role on restore; a re-opened tab opens fresh. Hidden under 900 px.

**The Admin home** (`ui/AdminHome.jsx`, drawn by DashFrame on the Admin's own home only): the greeting and a one-line summary; Today's rhythm (four chips with vs-yesterday and a 7-day sparkline, the arrivals step chart with a table view and NOW, the shifts' lanes, the behind banner; Today / Week, Office and Department kept for the session; "Live · updated HH:MM"); Your day (the office clock, the shift's progress, the Check in panel); Not in yet with Nudge and Nudge all; Needs you with inline Approve and Review (and, under them, the old home's other rows: an overdue or due-today task opening that task); the month's payroll steps and Running low; People, Attendance this week and Off today. The Key numbers strip and the detail cards stay below (Export reads the strip). Team attendance gained the `?tab=not-in` view.

## RD2: the redesign on every other page (2026-12-31)

RD1's tokens and Kit pieces only, on every route (`design/rd2.css`, imported after rd1.css; no hex outside rd1.css, the accent only through
`--ac` / `--act` / `--tint` / `--ac-ink`, no per-module colours). Where each route stands: [redesign-coverage.md](redesign-coverage.md)
(123 done, 4 exempt, after a sweep of every route in light and dark, at 1440 and 390 px, with two accents: test-artifacts/rd2/, not in git).

- **Role homes (RD2-A, `ui/RoleHome.jsx`, reads in `data/homeData.js`):** Employee (Quick access: Your day, leave balances, holidays, my
  pending requests; the Wall: announcements, celebrations, recognition, the poll), Manager (an employee with direct reports: the team
  today, Not in yet, Needs you, 1:1s, the review cycle, then Quick access), IT, HR and Finance each their own layout from RD1's pieces and
  the Admin home's cards, reused. Drawn by DashFrame on the person's own home only, in place of the old hero, Needs you and Do next. A
  card title or tile is a link only where the role may open its page (`tileTarget`). A widget whose data does not exist is left out.
- **Sidebar (addendum 1):** the groups People / Company / Help; "My documents" and "Office locations"; each heading folds its group, per
  person (SD1's `shell/navFolds.js`); the group of the page shown stays open; the rail always lists every icon.
- **Light mode's touch of colour (addendum 1):** a wash at the top of the page, the sidebar, its headings and icons, the current item and
  the home's stat tiles, all mixed from the accent (rd1.css's tokens); dark is unchanged. design-ref/light-with-colour.png did not exist,
  so the light tint follows the brief's words.
- **Pages and tables (RD2-B):** Table.jsx's pattern (RT4b, Round B) on RD1's surface: a quiet sticky heading row, a faint accent hover, a
  status badge with its word and an icon, the empty and loading rows, phone cards with a rule between.
- **Forms, dialogs, sign-in (RD2-C):** fields, errors, the step list, Confirm, toasts and the idle warning on the same tokens; text is never
  cut (it wraps, or keeps its one line with the whole text in the title); a month is shown as "Dec 2026".
- **Dropdowns (addendum 3, `ui/Select.jsx` FieldSelect, exported by Kit as Select and used by Form, Controls and TableTools):** every
  native select of the app is drawn through this one component. The real select stays, invisible over the pill, so its id, name,
  label, required / disabled state, default, form value and onChange event are the browser's own (a test's selectOption still works).
  The pill is 40 px with 12 px corners, an optional small label and a chevron that turns when open, the focus ring in `--tint`. The
  panel is a portal on the page (above dialogs, never clipped by a table or a dialog), 14 px corners, 6 px padding, 36 px rows with
  9 px corners; the chosen row in `--tint` with `--ac-ink` text and a tick, the active row on `--chip`; a search from 7 options (live,
  "No matches"); it opens below and turns up when there is no room, and closes on an outside click, a page scroll or a resize. Keys:
  Enter / Space / Down open, Up / Down / Home / End move, Enter picks, Esc closes and gives focus back, Tab closes, letters jump.
  ARIA: the select is the combobox, the panel a listbox. Under 640 px it is a bottom sheet (a handle, the search on top, 44 px rows).
  Date, time and number inputs keep the browser's own picker, only the box is rounded. No animation under reduced motion. There is no
  multi-select in the app. design-ref/dropdown-light.png and dropdown-dark.png did not exist: the look follows the brief's words.
- **Phone home order (addendum 4):** under 640 px every home with attendance reads greeting, then Your day (its Check in / Check out
  button in the first screen at 390 x 844), then the rest; Your day's column is first in the DOM, and wider screens place it on the
  right (from 1101 px) or under the main card (640 to 1100 px) with grid placement, so nothing is drawn twice. The Admin and HR
  rhythm card is compact on the phone: the four tiles, a one-line insight (the headline; who is missing is one tap away), one Filters button for Today / Week and the filters, and the
  arrivals chart behind "Show arrivals chart" (closed by default, kept per person in sessionStorage). Nova's button is smaller on the
  phone, above the bottom bar, and hidden while a dialog, the menu's sheet or a dropdown sheet is open.

## RD2-fix: the sidebar's accordion, the arrivals chart's labels, the look match, the master lists' pages (2026-12-31)

- **Sidebar: RT3's accordion again** (as in 6c48a6b), in RD2's look and groups. RD2 had drawn every group open and kept folds per person
  (`officeos:nav-groups:<id>`); now, on the expanded sidebar, Home is always open (no fold), every other group with more than one item is
  shut, and only one is open at a time: the group of the page shown opens by itself (after a navigation and a tab switch too); on a page
  outside every group (a Home page) the group last opened by hand is open, kept per person in `officeos:nav-open:<id>` (shell/navFolds.js,
  unchanged since RT3). The heading is a button with aria-expanded and a chevron; a shut list is inert. A single-item group has a plain
  heading. The collapsed rail never folds (its flyouts as before); the phone's More sheet keeps RD2's per-person folds, nothing folded at first.
- **Arrivals chart labels (addendum 5):** a y axis on the left with 3 or 4 round ticks (steps 1, 2, 5 x 10^k up to the larger of expected
  and actual), muted text and light gridlines; "Expected N" (the dashed line) and "Actual N" (the solid line) at NOW, the upper above its
  line and the lower below, pushed 16 px apart and kept clear of the NOW badge, on the left of NOW when NOW is near the start; the
  "N behind" bracket between the two lines; the table view's footer says the same. Text tokens only (--tx, --tx2, --mut, --bad-ink); hidden
  with the phone's chart while it is shut. No change to F1's numbers.
- **Look match** (design-ref/light-with-colour.png, dropdown-light.png, dropdown-dark.png): light only, dark unchanged. The dropdown's focus
  halo (4 px of --tint), the panel's deeper shadow, the search as a filled well (--chip) without a border, the label 13 px / 500, the chosen
  row 650; the sidebar's fold chevrons always shown. The light tint, accent headings, active tint and accent name were already RD2's.
- **Master lists on their own pages (approved routing change):** each of the 17 lists opens at `/pages/system/master-data/<list>.html`
  (routes.js masterListPage / masterListOf; pages/MasterData.jsx MasterListPage): "All masters" back link, breadcrumb Masters / name, the
  title, the Built in / Editable badge, "Last change: ..." and "Used by N records", then the same list panel (ListPanel, reused). The hub
  keeps its cards, Data quality and Seed pack; the panel is gone from it. The old `?list=<id>` redirects in place; an unknown list goes to
  the not-found page. Access as before (md1Access.js: HR and Admin; not Finance or an Employee). Each list page is its own tab (key = path);
  the sidebar highlights the list, "All masters" on the hub. Departments and Designations now open their master pages; their full pages
  are linked from there.
- **Found by the test pass:** the workspace tabs scrolled the active tab into view before the web font arrived on a fresh load, so the
  tabs then grew and the active one could end half under the strip's edge (tabs2 O2); shell/OpenTabs.jsx reveals it again once
  document.fonts is ready.

## RD2-D: the attendance punch rules (2026-12-31)

The one behaviour change of RD2 (approved by Sumit): every punch needs a location inside the place, punches only in the shift's window,
an open session at the shift's end is flagged, not closed. See [check-in.md](check-in.md#rd2-d-the-punch-rules-2026-12-31).

## Checks

QA-FIX (2026-12-29), phones: at 375 px no page scrolls sideways. `.ds-stack` keeps one shrinkable column, a card's children and filter
bar fields may shrink (`min-width: 0`), so a row of tabs scrolls inside its own strip with RT3's edge fade, and a Settings row
(`.ap-row`) stacks its label over its control under 560 px. Checked on every role's main pages (`tests/live/react/qafix.mjs` B42, B43).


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
| rt2 | `tests/live/react/rt2.mjs` | RT2: derive() over 300 random colours and 10 extremes, light and dark, and the head script's agreement; the white guard; the chooser (dropdown, sheet, swatches, custom, hex, Reset, per person, legacy); the sidebar (pins, stars, accordion, Find a page, recents, rail, drawer, no overlap); motion; no white surface on six pages |
| back | `tests/live/react/back.mjs` | RT2's Back: pages checked N of M, every child page's link and its target, the history and parent-map cases, no loop, restored search and filters, Save returning to the origin, Leave without saving (Back, browser back, Alt+Left), recents, phone |
| rt3 | `tests/live/react/rt3.mjs` | RT3: the look audit over every page in light and dark (zero findings past the documented exceptions), 412 tab strips and long emails, Nova clear of the page, the sidebar's fade once a session, ticket ids padded in the audit log, the gratuity-years setting, the RULE 1 hook |
| rt4a | `tests/live/react/rt4a.mjs` | RT4a: September and November payslips on one A4 page and what is never printed, policy acknowledgements in one place, the location rules (review on fresh data; RD2-D: no location or outside refused in every mode, check-out too; stored settings kept), Check where I am, Do next tiles on every dashboard, Nova on a phone, NovaMark and its states, voice messages and Test microphone, the phone top bar, the changed screens at 1280 and 412 light and dark |
| rt4b | `tests/live/react/rt4b.mjs` | RT4b: every table has Filters and Export (or a stated reason), Excel / CSV / PDF read back (numbers, dates, the frozen header, the BOM, the rupee sign, Page x of y, the footer), columns a viewer can't see never exported, a report for every module and the Reports page by module, the payslip and settlement PDFs on one page, Approvals' four filters and role safety, Nova's phone tuck and NovaMark (ROUNDB: the orb and the N again), Do next when empty, the check-in banner (ROUNDB: v2, the aurora and the hours ring; ROUNDC: v3, the worked time in its place), the changed screens at 1280 and 412 light and dark |
| roundb | `tests/live/react/roundb.mjs` | Round B: the sidebar's head and user card, the open-page tabs (pinned Dashboard, reopen, 8 at most, close, Tab options, per person, the guard, none on a phone), Columns and status chips, one Export on Directory and Audit log, three pages on the shared Table, Nova clear of Approve at 412 / 360, celebrations (data rules, card on every dashboard, wishes, banner, wall, confetti once), 52 screens |
| pl1 | `tests/live/react/pl1.mjs` | PL1: the Policy Library's list, acknowledging per version, the lifecycle (draft, publish, a new version keeps the old one, retire), who manages (page and store), the policy link on seven pages and none without a published policy, copyright and About, the two reports and the audit, print, 1280 and 412 light and dark |
| status | `tests/live/react/status.mjs` | RT2's one status: each module's stored values, modules checked N of M on their pages, chips and counts, Pending sorts first, decision lines, request details in three states |
| clip2 | `tests/live/react/clip2.mjs` | Round C fixes: the sidebar's head per role and width, the greeting at 1024 with the longest festival greeting, and the sweep (every dashboard and the main pages as the five roles at 900, 1024, 1100, 1280, 1618: no clipped text, broken word, wide element or sideways scroll) |
| qafix2 | `tests/live/react/qafix2.mjs` | QA-FIX2: each dashboard's tiles and targets, the landing views, never a 403, a plain tile for a role that can't open the page, Enter and Space, hover and focus (light, dark, reduced motion), 375 px; #50's dates; the Waiting for approval line |
| pixel baseline | `Target/tools/react/xbase.mjs` (outside the repo) | each round compares the app's own look with D2a's recording |