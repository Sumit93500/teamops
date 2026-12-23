// ui/sheetPdf.js (RT4b): "Download PDF" for a payslip or a final settlement: the sheet on screen (article.payslip: the company, the period, the
// details, the two columns of lines, the employer box, the net, the words, the notes and the footer), read from what the page drew (so a masked
// bank account stays masked), written with jsPDF in the same Inter as the tables' PDFs (ui/tableExport.js, loaded only when pressed), on
// EXACTLY ONE A4 page: the type is drawn at 9.5 pt and made smaller, step by step, until the whole sheet fits (never below 6 pt; the notes
// are the last to be shortened). The same foot as every exported PDF: the (c) line and "Page 1 of 1". One audit row export-created.
import { loadPdf, pdfDoc, pdfFooter, officeToday } from "./tableExport.js";
import { logEvent } from "../../../assets/js/data/audit-trail.js";

const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const visible = (el) => el && !el.hidden && !el.closest("[hidden]");
const pairs = (dl) => [...(dl?.children ?? [])].filter(visible).map((d) => [clean(d.querySelector("dt")?.textContent), clean(d.querySelector("dd")?.textContent)]).filter(([a, b]) => a || b);

// the sheet as data, from the drawn article
export function readSheet(article) {
  const q = (s) => article.querySelector(s);
  const cols = [...article.querySelectorAll(".payslip__cols > .payslip__col")].filter(visible).map((c) => ({ title: clean(c.querySelector("h3")?.textContent), lines: pairs(c.querySelector("dl")) }));
  const employer = q(".payslip__employer");
  return {
    company: clean(q(".payslip__company strong")?.textContent), address: clean(q(".payslip__company span")?.textContent),
    kind: clean(q(".payslip__period span")?.textContent), period: clean(q(".payslip__period strong")?.textContent), sub: clean(q(".payslip__period small")?.textContent),
    info: pairs(q(".payslip__info")), cols,
    employer: visible(employer) ? { title: clean(employer.querySelector("h3")?.textContent), lines: pairs(employer.querySelector("dl")) } : null,
    net: [clean(q(".payslip__net span")?.textContent), clean(q(".payslip__net strong")?.textContent), clean(q(".payslip__net .badge, .payslip__net [id$='status']")?.textContent)],
    words: [...article.querySelectorAll(":scope > .payslip__words, :scope > .payslip__pf, :scope > #payslip-notes > .payslip__words, :scope > .ds-note, :scope > .unverified")].filter(visible).map((p) => clean(p.textContent)).filter(Boolean),
    foot: [...article.querySelectorAll(".payslip__foot span")].map((s) => clean(s.textContent)).filter(Boolean),
  };
}

function draw(doc, autoTable, s, pt) {
  const W = doc.internal.pageSize.getWidth(), L = 36, R = W - 36, inner = R - L, lh = pt * 1.35;
  let y = 44;
  doc.setTextColor(20);
  doc.setFont("Inter", "bold"); doc.setFontSize(pt + 4); doc.text(s.company, L, y);
  doc.setFontSize(pt + 2.5); doc.text(s.period, R, y, { align: "right" });
  y += lh;
  doc.setFont("Inter", "normal"); doc.setFontSize(pt - 0.5); doc.setTextColor(80);
  doc.text(doc.splitTextToSize(s.address, inner * 0.55), L, y);
  doc.text(s.kind, R, y, { align: "right" }); doc.text(s.sub, R, y + lh, { align: "right" });
  y += lh * 2.2;
  doc.setDrawColor(210); doc.line(L, y - lh * 0.6, R, y - lh * 0.6);
  // the details, two pairs to a row
  const rows = [];
  for (let i = 0; i < s.info.length; i += 2) rows.push([s.info[i][0], s.info[i][1], s.info[i + 1]?.[0] ?? "", s.info[i + 1]?.[1] ?? ""]);
  const base = { font: "Inter", fontSize: pt, cellPadding: { top: pt * 0.25, bottom: pt * 0.25, left: 3, right: 3 }, textColor: 30, lineWidth: 0 };
  autoTable(doc, { startY: y, body: rows, theme: "plain", margin: { left: L, right: 36 }, styles: base,
    columnStyles: { 0: { textColor: 90, cellWidth: inner * 0.2 }, 1: { fontStyle: "bold", cellWidth: inner * 0.3 }, 2: { textColor: 90, cellWidth: inner * 0.2 }, 3: { fontStyle: "bold", cellWidth: inner * 0.3 } } });
  y = doc.lastAutoTable.finalY + lh * 0.8;
  // the two columns side by side
  const half = (inner - 12) / 2;
  let low = y;
  s.cols.forEach((c, i) => {
    autoTable(doc, { startY: y, head: [[c.title, ""]], body: c.lines, theme: "grid", margin: { left: L + i * (half + 12), right: W - (L + i * (half + 12) + half) }, tableWidth: half,
      styles: { ...base, lineWidth: 0.3, lineColor: 225 }, headStyles: { fontStyle: "bold", fillColor: [238, 241, 246], textColor: 20 },
      columnStyles: { 1: { halign: "right", cellWidth: half * 0.34 } },
      didParseCell: (d) => { if (d.section === "body" && d.row.index === c.lines.length - 1) d.cell.styles.fontStyle = "bold"; } });
    low = Math.max(low, doc.lastAutoTable.finalY);
  });
  y = low + lh * 0.8;
  if (s.employer) {
    autoTable(doc, { startY: y, head: [[s.employer.title, ""]], body: s.employer.lines, theme: "grid", margin: { left: L, right: 36 }, styles: { ...base, lineWidth: 0.3, lineColor: 225 },
      headStyles: { fontStyle: "bold", fillColor: [238, 241, 246], textColor: 20 }, columnStyles: { 1: { halign: "right", cellWidth: inner * 0.25 } } });
    y = doc.lastAutoTable.finalY + lh * 0.8;
  }
  // the net
  doc.setFillColor(240, 244, 248); doc.roundedRect(L, y, inner, lh * 2, 4, 4, "F");
  doc.setFont("Inter", "normal"); doc.setFontSize(pt); doc.setTextColor(40); doc.text(s.net[0], L + 8, y + lh * 1.25);
  doc.setFont("Inter", "bold"); doc.setFontSize(pt + 3); doc.setTextColor(15); doc.text([s.net[1], s.net[2]].filter(Boolean).join("   "), R - 8, y + lh * 1.3, { align: "right" });
  y += lh * 2.8;
  doc.setFont("Inter", "normal"); doc.setFontSize(pt - 0.5); doc.setTextColor(60);
  for (const p of s.words) { const ls = doc.splitTextToSize(p, inner); doc.text(ls, L, y); y += ls.length * lh * 0.95 + lh * 0.3; }
  y += lh * 0.3;
  doc.setDrawColor(210); doc.line(L, y, R, y); y += lh;
  doc.setFontSize(pt - 1); doc.setTextColor(90);
  for (const f of s.foot) { const ls = doc.splitTextToSize(f, inner); doc.text(ls, L, y); y += ls.length * lh * 0.9; }
  return y;
}

// article: the drawn sheet; name: the file's base name ("payslip-2026-11"); title: the PDF's title
export async function sheetPdf(article, { name, title, actorId = null, now = Date.now() }) {
  const libs = await loadPdf();
  const s = readSheet(article);
  const limit = 297 * 72 / 25.4 - 48;   // the A4 page less the foot
  let doc, pt = 9.5;
  for (;;) {
    doc = pdfDoc(libs, "portrait");
    doc.setProperties({ title, subject: title, creator: "OfficeOS" });
    const end = draw(doc, libs.autoTable, s, pt);
    if ((end <= limit && doc.getNumberOfPages() === 1) || pt <= 6) break;
    pt = Math.round((pt - 0.5) * 10) / 10;
  }
  while (doc.getNumberOfPages() > 1) doc.deletePage(doc.getNumberOfPages());   // never a second page, even at the smallest type
  pdfFooter(doc, now, 1);
  const blob = new Blob([doc.output("arraybuffer")], { type: "application/pdf" });
  const url = URL.createObjectURL(blob), a = document.createElement("a");
  const file = `${name}-${officeToday(now)}.pdf`;
  a.href = url; a.download = file; a.hidden = true; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  try { logEvent({ actorId, kind: "export-created", detail: `${name}: pdf, 1 row` }, now); } catch { /* the file is saved */ }
  return { ok: true, file, pt };
}