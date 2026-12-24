// CH2: the one card frame around a chart: a title, a subtitle (the card's meta line), a period chip and an optional Export. Export
// writes the chart's own figures (chartTable: the same words as its data table) through the shared exportTable (Excel, PDF, CSV; one
// export-created audit row), so a file never holds more than the chart shows. Keeps the old card's classes (card, card__header,
// card__title, card__meta), so a page moving onto it keeps its ids and its look.
import { useSession } from "../../data/hooks.js";
import { ExportMenu } from "../TableTools.jsx";
import { exportTable } from "../../ui/tableExport.js";
import { chartTable } from "./Charts.jsx";

// chart + labelHeader: what Export writes (left out, or an empty chart: no Export). metaId: the meta line's id (a page's old one).
export function ChartCard({ id, title, subtitle, metaId, period, chart, labelHeader = "Item", exportName, permission, hidden, className = "", children, foot }) {
  const { userId, user } = useSession();
  const table = chart && exportName && !chart.empty && chart.series.some((s) => s.values.some((v) => v != null)) ? chartTable(chart, labelHeader) : null;
  const onExport = (format) => exportTable({ name: exportName, title, header: table.head, rows: table.rows, format, viewer: user?.name ?? "", actorId: userId,
    filters: period ? [`Period: ${period}`] : [] });
  return (
    <section className={`card ds-chart-card${className ? ` ${className}` : ""}`} id={id} data-permission={permission} hidden={hidden || undefined}>
      <div className="card__header ds-chart-card__head">
        <div className="ds-chart-card__titles">
          <h3 className="card__title">{title}</h3>
          {subtitle && <span className="card__meta" id={metaId}>{subtitle}</span>}
        </div>
        {(period || table) && (
          <div className="ds-chart-card__tools">
            {period && <span className="ds-chart-card__period" data-period="">{period}</span>}
            {table && <ExportMenu onExport={onExport} count={table.rows.length} />}
          </div>
        )}
      </div>
      <div className="card__body">{children}{foot}</div>
    </section>
  );
}