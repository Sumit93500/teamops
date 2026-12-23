// ui/tableExport.js (RT4b): the ONE export every table shares (components/Table.jsx's Export menu: Excel, PDF, CSV). It writes exactly what the
// person sees: the rows their filters, search and sort leave (every page of them), the columns shown (an action column never), and each cell as
// it is drawn for them (a cell's data-csv when the page gave one, else its visible text), so a column or a value the person can't see (bank,
// PAN, salary) can never reach a file. One audit row per file, kind export-created: the table's name, the format and the row count, never data.
//   valuesOf(columns, rows)          -> the typed values: [{ header, type, cells: [{ text, value }] }]   (type: money | number | date | text)
//   exportTable({ name, title, header, rows, types?, filters, viewer, format, actorId, now? })  -> Promise<{ ok, file, count }>
// CSV: UTF-8 with a BOM (Excel then shows the rupee sign), CRLF, every cell guarded like csv-export.js (a leading = + - @ never runs as a formula).
// Excel: ui/xlsxWrite.js (numbers and dates are real cells, Indian money format, the header frozen). PDF: jsPDF and jspdf-autotable, loaded
// only when PDF is pressed, with Inter (ui/pdfFont.js, OFL) so the rupee sign prints: the title, the filters in use, the date and who
// exported it, the header row repeated on every page, "Page x of y" and a (c) line at the foot.
import { csvCell } from "../../../assets/js/ui/csv-export.js";
import { logEvent } from "../../../assets/js/data/audit-trail.js";
import { COMPANY, PRODUCT } from "../data/company.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const pad = (n) => String(n).padStart(2, "0");
// today in office time (India), whatever the browser's own zone
export const officeToday = (now = Date.now()) => new Date(now + 330 * 60000).toISOString().slice(0, 10);
const officeStamp = (now = Date.now()) => { const d = new Date(now + 330 * 60000); const h = d.getUTCHours(); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}, ${((h + 11) % 12) + 1}:${pad(d.getUTCMinutes())} ${h < 12 ? "AM" : "PM"}`; };

// "₹1,23,456.50" / "-₹300" / "₹ 12,000" -> 123456.5 / -300 / 12000; null when it isn't money
export function moneyValue(text) {
  const t = String(text ?? "").replace(/\s+/g, "").replace(/[−–]/g, "-");
  const m = /^(-?)₹(-?)([\d,]+(?:\.\d+)?)$/.exec(t);
  return m ? Number(`${m[1] || m[2]}${m[3].replace(/,/g, "")}`) : null;
}
// "1,234" / "12" / "-6" / "3.5" -> a number; null otherwise
export function numberValue(text) {
  const t = String(text ?? "").trim().replace(/[−–]/g, "-");
  return /^-?\d{1,3}(,\d{2,3})*(\.\d+)?$|^-?\d+(\.\d+)?$/.test(t) ? Number(t.replace(/,/g, "")) : null;
}
// "2026-12-23" / "23 Dec 2026" / "Wed, 23 Dec 2026" / "23 December 2026" -> "2026-12-23"; null otherwise
export function dateValue(text) {
  const t = String(text ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return t;
  const m = /^(?:[A-Za-z]{3,9},?\s+)?(\d{1,2})\s+([A-Za-z]{3,9})\s+(\d{4})$/.exec(t);
  if (!m) return null;
  const mo = MONTHS.findIndex((x) => m[2].slice(0, 3).toLowerCase() === x.toLowerCase());
  return mo < 0 ? null : `${m[3]}-${pad(mo + 1)}-${pad(Number(m[1]))}`;
}
// A column's type from its values (most of the filled cells must read as that type, and all of them must for money and dates)
export function typeOf(texts, hint) {
  if (hint === "text") return "text";
  const filled = texts.filter((t) => String(t ?? "").trim() !== "" && t !== "—");
  if (!filled.length) return hint ?? "text";
  if (hint === "money" || filled.every((t) => moneyValue(t) !== null)) return filled.every((t) => moneyValue(t) !== null || numberValue(t) !== null) ? "money" : "text";
  if (hint === "date" || filled.every((t) => dateValue(t) !== null)) return filled.every((t) => dateValue(t) !== null) ? "date" : "text";
  if (filled.every((t) => numberValue(t) !== null)) return "number";
  return "text";
}
const valueFor = (type, text) => {
  if (text === "" || text == null || text === "—") return "";
  if (type === "money") return moneyValue(text) ?? numberValue(text) ?? text;
  if (type === "number") return numberValue(text) ?? text;
  if (type === "date") return dateValue(text) ?? text;
  return String(text);
};
// header: the column headings; rows: arrays of the drawn texts; types: per column, a type the column declared (or undefined)
export function typedTable(header, rows, declared = []) {
  const types = header.map((_, i) => typeOf(rows.map((r) => r[i]), declared[i]));
  return { types, values: rows.map((r) => r.map((t, i) => valueFor(types[i], t))) };
}

export const INR = (n) => `${n < 0 ? "-" : ""}₹${Math.abs(n).toLocaleString("en-IN", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const dayText = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const shown = (type, v) => (v === "" ? "" : type === "money" && typeof v === "number" ? INR(v) : type === "number" && typeof v === "number" ? v.toLocaleString("en-IN") : type === "date" && /^\d{4}-\d{2}-\d{2}$/.test(v) ? dayText(v) : String(v));

const slug = (s) => String(s ?? "table").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "table";
function download(name, mime, data) {
  const blob = new Blob(Array.isArray(data) ? data : [data], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = name; a.hidden = true;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function csvText(header, types, values) {
  return [header.map((h) => csvCell(h)), ...values.map((r) => r.map((v, i) => csvCell(v, types[i] === "money" || types[i] === "number")))].map((r) => r.join(",")).join("\r\n");
}

let pdfLibs = null;
// jsPDF and autotable, fetched the first time PDF is pressed (never in the page's own bundle)
export function loadPdf() {
  pdfLibs ??= Promise.all([import("jspdf"), import("jspdf-autotable"), import("./pdfFont.js")]).then(([j, a, f]) => ({ jsPDF: j.jsPDF ?? j.default, autoTable: a.autoTable ?? a.default, font: f }));
  return pdfLibs;
}
export function pdfDoc({ jsPDF, font }, orientation = "portrait") {
  const doc = new jsPDF({ orientation, unit: "pt", format: "a4", compress: true });
  doc.addFileToVFS("Inter-Regular.ttf", font.INTER_REGULAR); doc.addFont("Inter-Regular.ttf", "Inter", "normal");
  doc.addFileToVFS("Inter-SemiBold.ttf", font.INTER_BOLD); doc.addFont("Inter-SemiBold.ttf", "Inter", "bold");
  doc.setFont("Inter", "normal");
  doc.setProperties({ title: "", creator: PRODUCT });
  return doc;
}
export const copyLine = (now = Date.now()) => `© ${officeToday(now).slice(0, 4)} ${COMPANY.name} · ${PRODUCT}`;
// the foot of every page: the (c) line on the left, "Page x of y" on the right (y filled in once the last page is drawn)
export function pdfFooter(doc, now, total = "{total}") {
  const n = doc.getNumberOfPages(), w = doc.internal.pageSize.getWidth(), h = doc.internal.pageSize.getHeight();
  for (let p = 1; p <= n; p += 1) {
    doc.setPage(p);
    doc.setFont("Inter", "normal"); doc.setFontSize(8); doc.setTextColor(90);
    doc.setDrawColor(200); doc.line(36, h - 34, w - 36, h - 34);
    doc.text(copyLine(now), 36, h - 22);
    doc.text(`Page ${p} of ${total === "{total}" ? n : total}`, w - 36, h - 22, { align: "right" });
  }
}

async function pdfBytes({ title, header, types, values, filters, viewer, now }) {
  const libs = await loadPdf();
  const doc = pdfDoc(libs, header.length > 6 ? "landscape" : "portrait");
  doc.setProperties({ title, subject: "Table export", author: viewer ?? "", creator: PRODUCT });
  const w = doc.internal.pageSize.getWidth();
  doc.setFont("Inter", "bold"); doc.setFontSize(15); doc.setTextColor(20); doc.text(title, 36, 44);
  doc.setFont("Inter", "normal"); doc.setFontSize(9); doc.setTextColor(70);
  const lines = doc.splitTextToSize(`Filters: ${filters.length ? filters.join("; ") : "none"}`, w - 72);
  doc.text(lines, 36, 62);
  const by = `Exported on ${officeStamp(now)}${viewer ? ` by ${viewer}` : ""} · ${values.length} ${values.length === 1 ? "row" : "rows"}`;
  doc.text(by, 36, 62 + lines.length * 12);
  libs.autoTable(doc, {
    startY: 74 + lines.length * 12,
    head: [header],
    body: values.map((r) => r.map((v, i) => shown(types[i], v))),
    showHead: "everyPage",
    margin: { top: 40, left: 36, right: 36, bottom: 48 },
    styles: { font: "Inter", fontStyle: "normal", fontSize: 8.5, cellPadding: 4, overflow: "linebreak", textColor: 30, lineColor: 225, lineWidth: 0.4 },
    headStyles: { font: "Inter", fontStyle: "bold", fillColor: [238, 241, 246], textColor: 20 },
    alternateRowStyles: { fillColor: [250, 251, 253] },
    columnStyles: Object.fromEntries(types.map((t, i) => [i, t === "money" || t === "number" ? { halign: "right" } : {}])),
  });
  pdfFooter(doc, now);
  return doc.output("arraybuffer");
}

// name: the file's base name; title: the PDF's heading (the table's title or the page's); header, rows: the drawn texts; filters: the active
// filters in words ("Status: Pending"); viewer: who is exporting (their name, for the PDF); actorId: their employee id (the audit row)
export async function exportTable({ name, title, header, rows, types: declared = [], filters = [], viewer = "", format, actorId = null, now = Date.now() }) {
  const base = `${slug(name)}-${officeToday(now)}`;
  const { types, values } = typedTable(header, rows, declared);
  let file;
  if (format === "csv") { file = `${base}.csv`; download(file, "text/csv;charset=utf-8", ["\uFEFF" + csvText(header, types, values)]); }
  else if (format === "xlsx") {
    const { writeTableXlsx } = await import("./xlsxWrite.js");
    file = `${base}.xlsx`;
    download(file, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", writeTableXlsx({ sheet: title || name, header, types, rows: values }));
  } else if (format === "pdf") { file = `${base}.pdf`; download(file, "application/pdf", await pdfBytes({ title: title || name, header, types, values, filters, viewer, now })); }
  else return { ok: false, error: "Unknown format." };
  try { logEvent({ actorId, kind: "export-created", detail: `${slug(name)}: ${format}, ${values.length} ${values.length === 1 ? "row" : "rows"}` }, now); } catch { /* the file is already saved */ }
  return { ok: true, file, count: values.length, types };
}