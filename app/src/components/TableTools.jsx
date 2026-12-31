// components/TableTools.jsx (RT4b): the shared Table's own tools, the same on every page: "Filters" (with the number in use) opening a panel
// (a bottom sheet on a phone) with one field per column, chosen by the column (ui/tableFilters.js kindOf), the chips of the filters in use with
// "12 of 87" and one Clear, and "Export" (Excel, PDF, CSV; ui/tableExport.js). Colours come from the accent (design/rt4b.css); the panel
// opens in 160 ms, with no motion under reduced motion.
import { useEffect, useId, useRef, useState } from "react";
import { FieldSelect } from "../ui/Select.jsx";   // RD2 (addendum 3): the one field select
import { fLabel } from "../ui/tableFilters.js";

const FILTER_ICON = "M3 5h18M6 12h12M10 19h4";
const DOWN_ICON = "M12 4v11M7 10l5 5 5-5M5 20h14";
const Icon = ({ d }) => <svg className="tx-icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

// closes on Escape and on a press outside; returns [open, setOpen, boxRef]
function usePop() {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const key = (e) => { if (e.key === "Escape") { setOpen(false); box.current?.querySelector("[data-tx-toggle]")?.focus(); } };
    const down = (e) => { if (box.current && !box.current.contains(e.target)) setOpen(false); };
    document.addEventListener("keydown", key); document.addEventListener("pointerdown", down);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("pointerdown", down); };
  }, [open]);
  return [open, setOpen, box];
}

export const FORMATS = [{ key: "xlsx", label: "Excel (.xlsx)", hint: "Numbers and dates you can sum and sort" }, { key: "pdf", label: "PDF", hint: "A4, ready to print or share" },
  { key: "csv", label: "CSV", hint: "Plain text for any spreadsheet" }];

export function ExportMenu({ onExport, count, disabled, csvId }) {
  const [open, setOpen, box] = usePop();
  const [busy, setBusy] = useState("");
  const id = useId();
  const pick = async (f) => { setBusy(f); try { await onExport(f); } finally { setBusy(""); setOpen(false); } };
  return (
    <div className="tx-menu" ref={box}>
      <button type="button" className="tx-btn tx-btn--export" data-tx-toggle="" aria-haspopup="menu" aria-expanded={String(open)} aria-controls={`${id}-m`}
        disabled={disabled || undefined} onClick={() => setOpen((o) => !o)}><Icon d={DOWN_ICON} /><span className="tx-btn__label">Export</span></button>
      {open && (
        <div className="tx-pop tx-pop--menu" role="menu" id={`${id}-m`} aria-label={`Export ${count} ${count === 1 ? "row" : "rows"}`}>
          {FORMATS.map((f) => (
            <button key={f.key} type="button" role="menuitem" className="tx-menu__item" data-format={f.key} id={f.key === "csv" ? csvId : undefined} disabled={Boolean(busy) || undefined} onClick={() => pick(f.key)}>
              <span className="tx-menu__label">{busy === f.key ? "Preparing…" : f.label}</span><span className="tx-menu__hint">{f.hint}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Field({ c, kind, f, set, options, uid }) {
  const id = `${uid}-${c.key}`, label = fLabel(c) + (c.filterUnit ? ` (${c.filterUnit})` : "");
  const [find, setFind] = useState("");
  if (kind === "text") return (
    <div className="tx-field"><label className="tx-field__label" htmlFor={id}>{label}</label>
      <input className="tx-input" id={id} type="search" placeholder="Contains…" value={f?.q ?? ""} onChange={(e) => set({ kind, q: e.target.value })} /></div>
  );
  if (kind === "range" || kind === "date") {
    const a = kind === "range" ? "min" : "from", b = kind === "range" ? "max" : "to", type = kind === "range" ? "number" : "date";
    return (
      <fieldset className="tx-field tx-field--pair"><legend className="tx-field__label">{label}</legend>
        <label className="tx-pair"><span>From</span><input className="tx-input" type={type} inputMode={kind === "range" ? "decimal" : undefined} value={f?.[a] ?? ""}
          aria-label={`${label} from`} onChange={(e) => set({ kind, [a]: e.target.value, [b]: f?.[b] ?? "" })} /></label>
        <label className="tx-pair"><span>To</span><input className="tx-input" type={type} inputMode={kind === "range" ? "decimal" : undefined} value={f?.[b] ?? ""}
          aria-label={`${label} to`} onChange={(e) => set({ kind, [b]: e.target.value, [a]: f?.[a] ?? "" })} /></label>
      </fieldset>
    );
  }
  const chosen = f?.in ?? [];
  const toggle = (v) => set({ kind, in: chosen.includes(v) ? chosen.filter((x) => x !== v) : [...chosen, v] });
  const list = kind === "people" && find.trim() ? options.filter((o) => o.value.toLowerCase().includes(find.trim().toLowerCase())) : options;
  return (
    <fieldset className={`tx-field tx-field--${kind}`} data-tx-kind={kind}><legend className="tx-field__label">{label}</legend>
      {kind === "people" && <input className="tx-input tx-input--find" type="search" placeholder="Search names…" aria-label={`Search ${label}`} value={find} onChange={(e) => setFind(e.target.value)} />}
      <div className="tx-checks">
        {list.slice(0, 60).map((o) => (
          <label key={o.value} className="tx-check"><input type="checkbox" checked={chosen.includes(o.value)} onChange={() => toggle(o.value)} />
            <span className="tx-check__text">{o.value}</span><span className="tx-check__n">{o.count}</span></label>
        ))}
        {!list.length && <p className="tx-none">{options.length ? "No name matches." : "Nothing to choose from."}</p>}
      </div>
    </fieldset>
  );
}

export function FiltersButton({ fields, state, setOne, clear, active, total, shownCount }) {
  const [open, setOpen, box] = usePop();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const panel = useRef(null);
  useEffect(() => { if (open) panel.current?.querySelector("input")?.focus({ preventScroll: true }); }, [open]);
  return (
    <div className="tx-filters" ref={box}>
      <button type="button" className={`tx-btn tx-btn--filters${active ? " is-active" : ""}`} data-tx-toggle="" aria-expanded={String(open)} aria-controls={`${uid}-p`}
        onClick={() => setOpen((o) => !o)}><Icon d={FILTER_ICON} /><span className="tx-btn__label">Filters</span>{active > 0 && <span className="tx-count" aria-label={`${active} in use`}>{active}</span>}</button>
      {open && (
        <>
          <div className="tx-scrim" aria-hidden="true" onClick={() => setOpen(false)} />
          <div className="tx-pop tx-pop--panel" id={`${uid}-p`} role="dialog" aria-label="Filters" ref={panel}>
            <header className="tx-panel__head"><h2 className="tx-panel__title">Filters</h2><span className="tx-panel__of">{shownCount} of {total}</span></header>
            <div className="tx-panel__body">
              {fields.map(({ c, kind, options }) => <Field key={c.key} c={c} kind={kind} f={state[c.key]} options={options} uid={uid} set={(f) => setOne(c.key, f)} />)}
            </div>
            <footer className="tx-panel__foot">
              <button type="button" className="tx-btn tx-btn--ghost" onClick={clear} disabled={!active || undefined}>Clear</button>
              <button type="button" className="tx-btn tx-btn--primary" onClick={() => setOpen(false)}>Done</button>
            </footer>
          </div>
        </>
      )}
    </div>
  );
}

// Round B (RT4c): "Columns 8": a checkbox per column the person may hide (the action column and hidden ones aren't offered), Reset; at least one
// stays on (its box can't be cleared). The choice is kept per person per table (Table.jsx: officeos:cols:<employeeId>:<tableKey>); the exports
// follow the columns shown. A bottom sheet on a phone, as Filters.
const COLS_ICON = "M4 5h16v14H4zM9.5 5v14M14.5 5v14";
export function ColumnsButton({ list, onToggle, onReset, changed, compact = false, onCompact }) {
  const [open, setOpen, box] = usePop();
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const panel = useRef(null);
  const on = list.filter((c) => c.on).length;
  useEffect(() => { if (open) panel.current?.querySelector("input:not(:disabled)")?.focus({ preventScroll: true }); }, [open]);
  return (
    <div className="tx-cols" ref={box}>
      <button type="button" className={`tx-btn tx-btn--columns${changed ? " is-active" : ""}`} data-tx-toggle="" aria-expanded={String(open)} aria-controls={`${uid}-c`}
        aria-label={`Columns ${on}, ${on} of ${list.length} shown`} onClick={() => setOpen((o) => !o)}><Icon d={COLS_ICON} /><span className="tx-btn__label">Columns</span> <span className="tx-btn__n" aria-hidden="true">{on}</span></button>
      {open && (
        <>
          <div className="tx-scrim" aria-hidden="true" onClick={() => setOpen(false)} />
          <div className="tx-pop tx-pop--panel tx-pop--cols" id={`${uid}-c`} role="dialog" aria-label="Columns" ref={panel}>
            <header className="tx-panel__head"><h2 className="tx-panel__title">Columns</h2><span className="tx-panel__of">{on} of {list.length} shown</span></header>
            <div className="tx-panel__body">
              <div className="tx-checks tx-checks--cols">
                {list.map((c) => (
                  <label key={c.key} className="tx-check" data-col={c.key}>
                    <input type="checkbox" checked={c.on} disabled={(c.on && on === 1) || undefined} onChange={() => onToggle(c.key)} />
                    <span className="tx-check__text">{c.label}</span>
                  </label>
                ))}
              </div>
              {on === 1 && <p className="tx-none" role="status">At least one column stays shown.</p>}
              {onCompact && (
                <label className="tx-rowsopt" data-compact-rows="">{/* POLISH-2 (H5): for every table, kept for this person */}
                  <input type="checkbox" checked={compact} onChange={(e) => onCompact(e.target.checked)} />
                  <span>Compact rows, in every table</span>
                </label>
              )}
            </div>
            <footer className="tx-panel__foot">
              <button type="button" className="tx-btn tx-btn--ghost" data-cols-reset="" onClick={onReset} disabled={!changed || undefined}>Reset</button>
              <button type="button" className="tx-btn tx-btn--primary" onClick={() => setOpen(false)}>Done</button>
            </footer>
          </div>
        </>
      )}
    </div>
  );
}

// Round B (RT4c): quick status chips above a table whose rows have a status: one per status with its count, in StatusPill's colours; one press
// filters to it (the Filters' own status field, so the chips, "N of M" and Clear stay in step), another press clears it.
export function StatusQuick({ items, picked, onPick, label = "Status" }) {
  if (items.length < 2) return null;
  return (
    <div className="tx-chips-row tx-status" data-tx-status="">
      <div className="status-chips" role="group" aria-label={`Quick filter: ${label}`}>
        {items.map((s) => (
          <button key={s.value} type="button" className={`status-chip${picked === s.value ? " is-on" : ""}`} data-status-quick={s.value} aria-pressed={String(picked === s.value)} onClick={() => onPick(s.value)}>
            <span className={`status-chip__dot status-chip__dot--${s.tone}`} aria-hidden="true" />{s.value}<span className="status-chip__n">{s.count}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function FilterChips({ chips, onRemove, onClear, shownCount, total }) {
  if (!chips.length) return null;
  return (
    <div className="tx-chips-row">
      <ul className="tx-chips" aria-label="Filters in use">
        {chips.map((ch) => (
          <li key={ch.key}><button type="button" className="tx-chip" data-chip={ch.key} aria-label={`Remove filter ${ch.text}`} onClick={() => onRemove(ch.key)}>
            <span>{ch.text}</span><span className="tx-chip__x" aria-hidden="true">×</span></button></li>
        ))}
      </ul>
      <span className="tx-of" role="status">{shownCount} of {total}</span>
      <button type="button" className="tx-clear" onClick={onClear}>Clear</button>
    </div>
  );
}
// FIN (B8): on a phone the table becomes cards and its headings are gone, so the sort is a control in the filter bar: one choice per sortable
// column and way ("Date, newest last" / "Date, newest first" read as A to Z and Z to A), "Not sorted" clears it.
export function SortControl({ list, sort, onSort }) {
  const id = useId();
  const value = sort ? `${sort.key}|${sort.dir}` : "";
  return (
    <label className="tx-sort" htmlFor={id} data-tx-sort="">
      <span className="tx-sort__label">Sort</span>
      <FieldSelect id={id} className="tx-sort__select" value={value} onChange={(e) => { const [key, dir] = e.target.value.split("|"); onSort(key ? { key, dir } : null); }}>
        <option value="">Not sorted</option>
        {list.flatMap((c) => [
          <option key={`${c.key}-a`} value={`${c.key}|ascending`}>{c.label} ▲</option>,
          <option key={`${c.key}-d`} value={`${c.key}|descending`}>{c.label} ▼</option>,
        ])}
      </FieldSelect>
    </label>
  );
}