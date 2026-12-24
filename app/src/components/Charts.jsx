// Round C, block 3: ColumnChart and BarRows are gone (every chart is FlowArea, DonutList or ModernBars: components/charts/Charts.jsx);
// NoData and NO_DATA stay, for the old pages' tables. What the two components were (ui/chart.js chartColumns / barRow), with the two
// chart rulings of 2026-11-10:
//   - the value readout at every width: each column takes focus and names its value; a click, tap or focus shows it in the
//     line under the chart (phone.js did this at 560px and under only). The line's hint: "Tap a bar for its value" on a
//     phone (approved wording), "Select a bar for its value" above it.
//   - a non-colour cue for colour-only meaning: each kind of bar also carries a pattern (components.css): leave hatched,
//     absent striped across, a missing check-out dotted, a day off (muted) hatched the other way; the readout and the
//     column's name say it in words.
//   days: [{ date, height (0-100), modifier ("muted" | "leave" | "absent" | "incomplete" | "progress" | ""), what }]
import "./components.css";

// The empty-range message in a chart's place (rer's ui/chart.js showNoData): an .empty block, marked data-no-data.
export const NO_DATA = "No data in this range.";
export function NoData() {
  return <div className="empty" data-no-data=""><p className="empty__text">{NO_DATA}</p></div>;
}
