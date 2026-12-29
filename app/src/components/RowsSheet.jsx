// FIN (F26): the rows behind a number, in a sheet: the shared Table (its search, sort and Export: CSV and Excel) in the shared Modal. A
// number opens it only where its rows are already on the page (StatCard's `rows`); the sheet reads nothing of its own.
//   rows: { title, columns (the Table's), list, exportName, rowKey? }
import { useState } from "react";
import Modal from "./Modal.jsx";
import Table from "./Table.jsx";

export function RowsSheet({ rows, onClose }) {
  return (
    <Modal open onClose={onClose} title={rows.title} desc={`${rows.list.length} ${rows.list.length === 1 ? "row" : "rows"}`} size="lg" guard={false} id="rows-sheet"
      footer={<button type="button" className="ds-btn" onClick={onClose}>Close</button>}>
      <Table bare columns={rows.columns} rows={rows.list} rowKey={rows.rowKey ?? ((r, i) => r.id ?? i)} pageSize={10} tableId="rows-sheet-table"
        exportName={rows.exportName} exportTitle={rows.title} empty="No rows behind this number." />
    </Modal>
  );
}

// the number as a button that opens its rows
export function NumberOpen({ rows, label, children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="stat__open" data-rows-open={rows.exportName} aria-haspopup="dialog" title={`See the rows behind ${label}`} onClick={() => setOpen(true)}>
        {children}<span className="visually-hidden">: see the rows</span>
      </button>
      {open && <RowsSheet rows={rows} onClose={() => setOpen(false)} />}
    </>
  );
}