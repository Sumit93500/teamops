# Charts

**Files:** `assets/js/data/chart-data.js` (the numbers), `assets/js/ui/chart.js` (the static site's drawing), `app/src/components/Charts.jsx` (the React drawing that ported pages still use: `ColumnChart`, `BarRows`, `NoData`), `app/src/components/charts/` (the design system's charts, D2b, below).

## The contract

One function per chart, and every one returns the same shape:

```js
{ title, unit, labels: [...], series: [{ name, values: [...] }], marks?: [...], period?, empty, emptyReason? }
```

- `labels` and each series' `values` run in the same order. Values are plain numbers (`null` where a point has none), never formatted: the page turns them into bars, words and money.
- `marks` carries what isn't a number (a day off, today still filling in); `period` dates a dated chart.
- `empty` is true when no point has a value. `emptyReason` is `"nobody-expected"` (every day had nobody expected at work) or `"no-records"`. The page then shows "No data in this range." in the chart's place (round 5, ruled).
- Everything is read through the stores' own functions; no rule is decided in chart-data.

## Drawing rules (ruled 2026-11-10)

- **The value readout:** a column chart names a bar's value under it at every width: "Select a bar for its value", or "Tap a bar for its value" on a phone. Each column takes focus.
- **Not by colour alone:** leave is hatched, absent striped across, a missing check-out dotted, a day off hatched the other way.

## CH2 (Round C, 2026-12-24): one chart layer

- **Hand-built SVG.** `plots.jsx` draws `AreaPlot`, `BarPlot` and `DonutPlot` itself (no chart library); the public props of `AreaChart`, `BarChart`, `DonutChart` and `IndiaMap` are unchanged (new, optional: `AreaChart line`, `emptyNext` on each). A light grid, a baseline, round ticks (`niceScale`), bars at most 28 px thick with 4 px rounded data ends and square baselines, a 2 px surface gap between stacked parts, soft area gradients (20 % for one series, 10 % for several), monotone lines that never overshoot their points, one direct label (the latest or highest point; every bar's value on a horizontal single-series chart), a legend for two or more series. Text wears the text tokens, never a series colour.
- **Formats (`format.js`).** Money in words, tooltips and tables: full Indian grouping, whole rupees (`₹9,65,500`). A money axis: compact Indian, one style per axis picked by its top tick (`₹0, ₹2.5 L, ₹5 L` or `₹1.2 Cr`; full below a lakh). A direct money label: `₹9.7 L`. Percent: one decimal in words and tables (`33.9%`), round ticks on an axis. Dates: short (`28 Sep`, `Sep 2026`).
- **Palette.** Unchanged tokens (series 1 the accent from `accent.js derive()`, then the fixed order without the accent's nearest hue). The dataviz validator's run is in `notes/roundc-wip/palette-validation.txt` (Target): contrast 3:1 or more for every series on the light and dark card and CVD separation 6.7 or more with the patterns, as F1 measured; it also flags the deep-teal accent's low chroma and the dark hues sitting above its dark lightness band (they are stepped for the navy card, and pass 3:1 there). ch2 L3 measures 3:1 marks and 4.5:1 labels for the default and two chosen accents, light and dark.
- **`ChartCard`** (`ChartCard.jsx`): the one card frame: title, subtitle (a page's old meta id kept), a period chip, Export (Excel, PDF, CSV through the shared `exportTable`, writing the chart's own table: `chartTable(chart, labelHeader)`; one `export-created` audit row). The Admin, HR and Finance dashboards' chart cards use it, with their old ids and classes.
- **KPI tiles.** `StatCard` takes `trend` (a sparkline, named in words) and `delta` (a chip: `{ direction, text, good }`): Admin's "Present today" (the finished working days' rates; points on the day before) and Finance's "Payroll" (gross pay per month; percent on the month before). `KpiCard` already had both.
- **`HeatGrid`** (`HeatGrid.jsx`, data from `ui/heatData.js`): month by day, six months. My attendance: the person's own days in six kinds (present, late with a dot, half day with the lower half, leave hatched, absent crossed, day off). HR dashboard: how many people are on approved leave each day (five steps of the accent; counts only, no names). One Tab stop, the arrow keys, a tooltip and a readout; fits a 412 px phone without sideways scroll, labels 11 px and up.
- **The audit** (every chart, its data, who sees it, and the one type fixed: an asset's book value is now a line): `notes/roundc-wip/PLAN.md` (Target).

## The design system's charts (D2b)

**Files:** `app/src/components/charts/`: `Charts.jsx` (main bundle: the frame and `AreaChart`, `BarChart`, `DonutChart`, `IndiaMap`), `plots.jsx` (hand-built SVG since CH2, a lazy chunk of 14 kB), `IndiaPlot.jsx` (the map's shapes, a lazy chunk), `patterns.jsx`, `format.js` (CH2: the Indian formats), `ChartCard.jsx` (CH2: the card frame), `HeatGrid.jsx` (CH2: month by day), `charts.css`. Colours are tokens (`--ds-chart-1..6`, `--ds-seq-1..5`, `--ds-map-*`, see [design.md](design.md)).

**The shared chart theme (F1):** the colours are defined once, in `design/tokens.css`, and every chart reads them: the design system's charts, the old `ColumnChart` and `BarRows`, and the map's legend.
- **Series 1 is the person's accent** (`--ds-primary`: their role's colour or the accent they chose, light or dark). Changing the theme or the accent recolours every chart at once, in other open tabs too (the preferences' storage event).
- **Series 2-6** are the validated hues in one fixed order (orange, blue, green, red, violet, cyan) without the hue nearest the accent (indigo and blue drop blue, teal drops green, the Finance colour orange, violet violet, slate cyan, pink red). Measured with Machado 2009 colour-vision simulation and OKLab: neighbouring series are 6.7 or more apart for colour-blind readers (the floor band, so the patterns and dashes stay) and 16.6 or more with full colour vision, light and dark, every role and accent. Each is 3:1 or more on the card.
- **The map's five steps** are series 1 mixed into the card (14 % to 100 %), light to dark (dark to light in the dark theme).
- The old column bars keep their status colours where a bar means leave, absent or a missing check-out.

Each takes a contract object as `chart` and draws it:

| component | for | options |
|---|---|---|
| `AreaChart` | values over dates or steps; smooth line with a gradient | `dateFilter` + `today`: a FilterBar with the date presets and Clear All |
| `BarChart` | values per label; rounded bars | `horizontal` (long labels), `stacked`; several series are grouped |
| `DonutChart` | shares of one series | the share is printed outside the ring and in the legend |
| `IndiaMap` | one value per state (labels are the map's state names) | five equal steps from 0, a legend with the numbers, zoom in / out / reset, drag when zoomed |

What every chart does:
- **Empty (CH2):** "No data for this period", an icon and the next step (`emptyNext`, else the contract's `emptyReason`, else a default; a date range says "Pick a longer date range, or press Clear All.") when `empty` is true or the chosen range holds no value. The old pages' tables keep "No data in this range.".
- **Readout:** a line under the plot, at every width: the point under the pointer, the tapped one, or the one picked with the arrow keys (the plot is one Tab stop; Home / End). Before that: the latest point (area) or the highest (bars, donut, map).
- **Not by colour alone:** lines are solid or dashed; bars and slices carry a pattern per series; the legend names each; the map's states are outlined, a state with no value is hatched, and the value is in the readout, a tooltip and the table.
- **Table:** a data table is always there for screen readers; "Show as table" shows it on screen. It has no `data-export-name`, so a page's Export doesn't pick it up.
- **Tooltip (CH2):** on hover, keyboard focus (and the arrow keys) and a tap: the point's label and each series' value, with a key beside each. It is built from the rows the chart shows, so a row a date range hides never reaches it (ch2 T5).
- **Draw-in (CH2):** once per chart per session, the first time it comes into view: columns grow from the baseline (`m-grow-y` / `m-grow-x`, 560 ms, staggered up to 160 ms), lines draw and the donut sweeps (`rt2-draw` on a mask), labels and area fills fade in, the donut's total counts up. Transform, opacity and `rt2-draw` only; paused while the tab is hidden; nothing under reduced motion (the final frame at once); no layout jump.
- **Loading:** a skeleton of five bars while the drawing chunk loads, a status for screen readers.

**Keep the lazy chunks lean:** `plots.jsx` imports only React, `patterns.jsx` and `format.js`, and `IndiaPlot.jsx` its map (none of them imports an app module). Formatters come in as props, and the map draws its own zoom buttons. If a lazy chunk imports an app module, the bundler moves the shared modules and their css (ds.css) into a separate chunk that loads before the old css, and the D2a look changes (D2b's first build did this; the pixel baseline caught it).

**Libraries:** none for the plots since CH2 (Recharts 3.10.1 is no longer imported; the package stays in package.json until the cutover tidy-up removes it with a lockfile change, see DECISIONS) and @svg-maps/india 2.0.0 (MapSVG's map, CC BY 4.0: the map shows the credit under it). The map's shapes predate 2019: Jammu and Kashmir includes Ladakh, and Dadra and Nagar Haveli and Daman and Diu are separate.

**In use:** the Admin dashboard's "Headcount by department" (`BarChart`, horizontal); since F1 the HR dashboard's "Leave requests, last 6 months" (`BarChart`, from `leaveRequestsByMonthChart(today, 6)`: requests counted in the month they were sent) and the Finance dashboard's "Monthly payroll cost" (`BarChart`, from `payrollByMonthChart(runs)`: each month's run as the payroll run page reads it, approved or live; empty when no month has gross pay) and "Payroll cost by department" (`BarChart`, horizontal); and every chart and case in `/gallery`. A month label ("2026-11") reads "Nov 2026". The other dashboard charts move in the restyle sweep. The map has no store data yet (no state on employees): gallery only.

**Checks:** `tests/live/react/ch2.mjs` (CH2: the layer, formats, tooltips, draw-in, empty and loading, the card and its Export, KPI tiles, the heat grids, phone, screens; mutants: a raw money axis fails F1, a tooltip fed every row fails T5); `tests/live/react/charts.mjs` (loading, empty, one point, many points, long labels, negative values, keyboard, phone taps, the map's zoom and keys, the table, dark colours, the Admin headcount against the store); `tests/live/react/f1.mjs` (H: HR's and Finance's charts with their real values, after a reload, empty only when the months have none; C: series 1 is the accent for every accent and theme, live and from another tab, 3:1 on the card, colour-vision separation, the map's steps); `tests/live/f1data.mjs` (the two month functions).
