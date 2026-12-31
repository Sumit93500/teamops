// POLISH-1 (D13): the one date field. It keeps the real <input type="date"> (same id, value, min/max, onChange, typing and the
// form's own checks), drawn in the pill style, and swaps the browser's own picker for one calendar the same on every page:
//   - the calendar button (named "Choose a date for <label>") opens a month grid under the field (a sheet at the bottom on a phone);
//   - keys: arrows move a day / a week, PageUp / PageDown a month, Home / End the week's ends, Enter or Space picks, Esc closes and
//     gives focus back to the button; a press outside closes;
//   - days before min or after max are switched off; Today and Clear under the grid.
// A pick sets the input's value the way typing does (the native setter, then an input event), so every page's onChange runs as before.
import { forwardRef, useEffect, useId, useRef, useState } from "react";

const CAL_D = "M7 3v3M17 3v3M4 8h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1";
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const pad = (n) => String(n).padStart(2, "0");
const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = (s) => { const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(s ?? ""); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; };
const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const addMonths = (d, n) => { const t = new Date(d.getFullYear(), d.getMonth() + n, 1); const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(); return new Date(t.getFullYear(), t.getMonth(), Math.min(d.getDate(), last)); };

function setNative(input, value) {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
  setter.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

const DateInput = forwardRef(function DateInput({ className, ...props }, outerRef) {
  const input = useRef(null);
  const btn = useRef(null);
  const box = useRef(null);
  const grid = useRef(null);
  const gid = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  useEffect(() => { const n = label(); if (n !== name) setName(n); });   // the field's label once drawn: the button and the calendar say which date
  const [focus, setFocus] = useState(() => new Date());
  const setRefs = (el) => { input.current = el; if (typeof outerRef === "function") outerRef(el); else if (outerRef) outerRef.current = el; };
  const min = parse(props.min), max = parse(props.max);
  const off = (d) => (min && iso(d) < iso(min)) || (max && iso(d) > iso(max));
  const label = () => { const el = input.current; const l = el?.id ? document.querySelector(`label[for="${CSS.escape(el.id)}"]`) : null; return (l?.textContent ?? el?.getAttribute("aria-label") ?? "").replace(/\s*\*\s*$/, "").trim(); };

  const show = () => {
    const now = parse(input.current?.value) ?? new Date();
    setFocus(min && iso(now) < iso(min) ? min : max && iso(now) > iso(max) ? max : now);
    setOpen(true);
  };
  const close = (back = true) => { setOpen(false); if (back) btn.current?.focus(); };
  const pick = (d) => { if (off(d) || !input.current) return; setNative(input.current, iso(d)); close(); };

  useEffect(() => {
    if (!open) return undefined;
    const down = (e) => { if (box.current && !box.current.contains(e.target)) close(false); };
    document.addEventListener("pointerdown", down);
    return () => document.removeEventListener("pointerdown", down);
  }, [open]);
  useEffect(() => { if (open) grid.current?.querySelector('[data-focus="1"]')?.focus(); }, [open, focus]);

  const onKey = (e) => {
    const moves = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    let next = null;
    if (e.key in moves) next = add(focus, moves[e.key]);
    else if (e.key === "PageUp") next = addMonths(focus, -1);
    else if (e.key === "PageDown") next = addMonths(focus, 1);
    else if (e.key === "Home") next = add(focus, -((focus.getDay() + 6) % 7));
    else if (e.key === "End") next = add(focus, 6 - ((focus.getDay() + 6) % 7));
    else if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(focus); return; }
    else return;
    e.preventDefault();
    setFocus(next);
  };

  const first = new Date(focus.getFullYear(), focus.getMonth(), 1);
  const start = add(first, -((first.getDay() + 6) % 7));
  const cells = Array.from({ length: 42 }, (_, i) => add(start, i));
  const picked = input.current?.value ?? "";
  const today = iso(new Date());
  return (
    <span className={`ds-date${open ? " is-open" : ""}`} ref={box}>
      <input {...props} type="date" ref={setRefs} className={className} />
      <button type="button" className="ds-date__btn" ref={btn} aria-label={`Choose a date${name ? ` for ${name}` : ""}`} aria-haspopup="dialog" aria-expanded={String(open)}
        aria-controls={open ? `${gid}-cal` : undefined} disabled={props.disabled || props.readOnly || undefined} onClick={() => (open ? close() : show())}>
        <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={CAL_D} /></svg>
      </button>
      {open && (
        <div className="ds-cal" id={`${gid}-cal`} role="dialog" aria-modal="false" aria-label={`Choose a date${name ? ` for ${name}` : ""}`} onKeyDown={onKey}>
          <div className="ds-cal__head">
            <button type="button" className="ds-cal__nav" aria-label="Previous month" onClick={() => setFocus(addMonths(focus, -1))}>‹</button>
            <strong className="ds-cal__title" aria-live="polite">{MONTHS[focus.getMonth()]} {focus.getFullYear()}</strong>
            <button type="button" className="ds-cal__nav" aria-label="Next month" onClick={() => setFocus(addMonths(focus, 1))}>›</button>
          </div>
          <div className="ds-cal__grid" role="grid" ref={grid} aria-label={`${MONTHS[focus.getMonth()]} ${focus.getFullYear()}`}>
            <div className="ds-cal__row" role="row">{DAYS.map((d) => <span key={d} role="columnheader" className="ds-cal__dow">{d}</span>)}</div>
            {[0, 1, 2, 3, 4, 5].map((w) => (
              <div className="ds-cal__row" role="row" key={w}>
                {cells.slice(w * 7, w * 7 + 7).map((d) => {
                  const k = iso(d), isFocus = k === iso(focus);
                  return (
                    <button key={k} type="button" role="gridcell" className="ds-cal__day" data-date={k} data-focus={isFocus ? "1" : undefined} tabIndex={isFocus ? 0 : -1}
                      data-out={d.getMonth() !== focus.getMonth() ? "" : undefined} data-today={k === today ? "" : undefined} aria-selected={String(k === picked)}
                      aria-label={`${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`} disabled={off(d) || undefined} onClick={() => pick(d)}>{d.getDate()}</button>
                  );
                })}
              </div>
            ))}
          </div>
          <div className="ds-cal__foot">
            <button type="button" className="ds-cal__link" disabled={off(new Date()) || undefined} onClick={() => pick(new Date())}>Today</button>
            {!props.required && <button type="button" className="ds-cal__link" onClick={() => { setNative(input.current, ""); close(); }}>Clear</button>}
          </div>
        </div>
      )}
    </span>
  );
});
export default DateInput;