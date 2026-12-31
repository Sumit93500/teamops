// CI2: the design system's own select (a listbox), for choices that carry more than a word: an icon in the option's area colour, a hint line
// ("Saved, 100 m radius"), a tick on the chosen one. The check-in place picker uses it first; the other native selects are listed in the
// parking lot for the restyle rounds.
//   Keyboard (the select-only combobox pattern, WAI-ARIA APG): focus stays on the button. Down / Up / Enter / Space / Alt+Down open it;
//   open: Down / Up move (disabled options are skipped), Home / End, Page Up / Page Down, Enter / Space choose, Esc closes without choosing,
//   Tab closes; typing letters jumps to the next option that starts with them (type-ahead, also while closed).
//   At 560 px and under it opens as a bottom sheet (a backdrop, a handle, the label as its title). Animations come from design/motion.css
//   (m-drop for the popover, m-rise for the sheet) and stop with reduced motion.
//   options: [{ value, label, hint?, icon? (an svg path), dom? (an area: attendance, leave, ...), disabled? }]
//   footer (MG1): a line under the options (a link), outside the listbox; Tab from the open list moves into it, Esc closes.
import { Children, Fragment, isValidElement, useEffect, useId, useLayoutEffect, useMemo, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { usePhone } from "./phone.jsx";
import "../design/select.css";

const TICK = "M5 12.5l4.5 4.5L19 7.5";
const CHEVRON = "M6 9l6 6 6-6";
const Svg = ({ d, className }) => <svg className={className} viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;
const CLOSE_MS = 120;

export default function Select({ id, label, value, options, onChange, disabled = false, placeholder = "Choose", describedBy, className = "", footer = null }) {
  const uid = useId().replace(/:/g, "");
  const listId = `${id}-list`;
  const labelId = `${id}-label`;
  const phone = usePhone();
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [active, setActive] = useState(-1);
  const button = useRef(null);
  const list = useRef(null);
  const pop = useRef(null);   // MG1: the popover with a footer
  const typed = useRef({ text: "", at: 0 });
  const chosenIndex = options.findIndex((o) => o.value === value);
  const chosen = chosenIndex >= 0 ? options[chosenIndex] : null;
  const usable = (i) => i >= 0 && i < options.length && !options[i].disabled;
  const optId = (i) => `${id}-opt-${i}`;

  const step = (from, dir) => {
    for (let i = from + dir; i >= 0 && i < options.length; i += dir) if (usable(i)) return i;
    return from;
  };
  const first = () => step(-1, 1);
  const last = () => step(options.length, -1);

  function show(at = usable(chosenIndex) ? chosenIndex : first()) {
    if (disabled) return;
    setClosing(false);
    setActive(at);
    setOpen(true);
  }
  function hide(focus = true) {
    if (!open) return;
    setClosing(true);
    setTimeout(() => { setOpen(false); setClosing(false); }, CLOSE_MS);
    if (focus) button.current?.focus();
  }
  function choose(i) {
    if (!usable(i)) return;
    if (options[i].value !== value) onChange(options[i].value);
    hide();
  }
  // type-ahead: letters typed within half a second form one word (timed by the key event, not Date.now(): the office clock can be pinned)
  function typeAhead(ch, now) {
    const t = typed.current;
    t.text = now - t.at < 500 ? t.text + ch.toLowerCase() : ch.toLowerCase();
    t.at = now;
    const start = open ? active : chosenIndex;
    const order = [...options.keys()].map((k) => (start + 1 + k) % options.length);
    const same = t.text.split("").every((c) => c === t.text[0]);
    const hit = order.find((i) => usable(i) && options[i].label.toLowerCase().startsWith(t.text))
      ?? (same ? order.find((i) => usable(i) && options[i].label.toLowerCase().startsWith(t.text[0])) : undefined);
    if (hit === undefined) return;
    if (open) setActive(hit); else if (options[hit].value !== value) onChange(options[hit].value);
  }

  function onKeyDown(e) {
    if (disabled) return;
    const k = e.key;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(k)) { e.preventDefault(); show(k === "ArrowUp" && !usable(chosenIndex) ? last() : undefined); return; }
      if (k === "Home" || k === "End") { e.preventDefault(); show(k === "Home" ? first() : last()); return; }
    } else {
      if (k === "ArrowDown" && e.altKey) { e.preventDefault(); return; }
      if (k === "ArrowUp" && e.altKey) { e.preventDefault(); choose(active); return; }
      if (k === "ArrowDown") { e.preventDefault(); setActive((a) => step(a, 1)); return; }
      if (k === "ArrowUp") { e.preventDefault(); setActive((a) => step(a, -1)); return; }
      if (k === "Home") { e.preventDefault(); setActive(first()); return; }
      if (k === "End") { e.preventDefault(); setActive(last()); return; }
      if (k === "PageDown") { e.preventDefault(); setActive((a) => { let x = a; for (let n = 0; n < 5; n++) x = step(x, 1); return x; }); return; }
      if (k === "PageUp") { e.preventDefault(); setActive((a) => { let x = a; for (let n = 0; n < 5; n++) x = step(x, -1); return x; }); return; }
      if (k === "Enter" || k === " ") { e.preventDefault(); choose(active); return; }
      if (k === "Escape") { e.preventDefault(); e.stopPropagation(); hide(); return; }
      if (k === "Tab" && footer && !e.shiftKey) { const a = pop.current?.querySelector("a, button"); if (a) { e.preventDefault(); a.focus(); return; } }   // MG1: into the footer
      if (k === "Tab") { hide(false); return; }
    }
    if (k.length === 1 && k !== " " && !e.ctrlKey && !e.metaKey && !e.altKey) typeAhead(k, e.timeStamp);
  }

  // a click outside closes it (the sheet's backdrop does the same)
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!button.current?.contains(e.target) && !list.current?.contains(e.target) && !pop.current?.contains(e.target)) hide(false); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  });
  // keep the active option in view
  useLayoutEffect(() => {
    if (open && active >= 0) document.getElementById(optId(active))?.scrollIntoView?.({ block: "nearest" });
  }, [open, active]);
  // The popover lives on document.body (a portal), fixed to the button: no card's overflow or stacking can cover or clip it. It opens upwards
  // when there is more room above than below.
  const [pos, setPos] = useState(null);
  useLayoutEffect(() => {
    if (!open || phone) return undefined;
    const place = () => {
      const r = button.current?.getBoundingClientRect();
      if (!r) return;
      const below = window.innerHeight - r.bottom - 12, above = r.top - 12;
      const up = below < 240 && above > below;
      setPos({ left: r.left, width: r.width, up, room: Math.max(120, up ? above : below), top: r.bottom + 6, bottom: window.innerHeight - r.top + 6 });
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => { window.removeEventListener("scroll", place, true); window.removeEventListener("resize", place); };
  }, [open, phone]);

  const sheet = open && phone;
  const popStyle = !sheet && pos ? { left: pos.left, width: pos.width, maxHeight: Math.min(340, pos.room), ...(pos.up ? { bottom: pos.bottom } : { top: pos.top }) } : undefined;
  const inPop = Boolean(footer) && !sheet;   // MG1: with a footer the popover is a frame around the list and the footer
  const listbox = open && (
    <ul ref={list} id={listId} role="listbox" aria-labelledby={labelId} tabIndex={-1} style={inPop ? undefined : popStyle}
      className={`sel-list${sheet ? " sel-list--sheet" : ""}${inPop ? " sel-list--in-pop" : ""}${!sheet && !inPop && pos?.up ? " sel-list--up" : ""}${closing && !inPop ? " is-closing" : ""}`}>
      {options.map((o, i) => (
        <li key={o.value} id={optId(i)} role="option" aria-selected={i === chosenIndex} aria-disabled={o.disabled || undefined} data-value={o.value}
          className={`sel-opt${i === active ? " is-active" : ""}${o.disabled ? " is-disabled" : ""}`} data-dom={o.dom ?? "neutral"}
          onPointerEnter={() => usable(i) && setActive(i)} onClick={() => choose(i)}>
          {o.icon && <span className="sel-opt__icon" aria-hidden="true"><Svg d={o.icon} /></span>}
          <span className="sel-opt__text">
            <span className="sel-opt__label">{o.label}</span>
            {o.hint && <span className="sel-opt__hint">{o.hint}</span>}
          </span>
          <Svg d={TICK} className="sel-opt__tick" />
        </li>
      ))}
    </ul>
  );
  const foot = footer && <div className="sel-foot" onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); hide(); } }}>{footer}</div>;
  const popover = inPop ? (
    <div ref={pop} className={`sel-pop${pos?.up ? " sel-pop--up" : ""}${closing ? " is-closing" : ""}`} style={popStyle}
      onBlur={(e) => { if (e.relatedTarget && !pop.current?.contains(e.relatedTarget) && e.relatedTarget !== button.current) hide(false); }}>{listbox}{foot}</div>
  ) : listbox;

  return (
    <div className={`sel${open ? " is-open" : ""}${disabled ? " is-disabled" : ""} ${className}`.trim()} data-select={uid}>
      {label && <span className="sel-label" id={labelId}>{label}</span>}
      <button ref={button} type="button" id={id} className="sel-button m-ring" role="combobox" aria-haspopup="listbox" aria-expanded={open}
        aria-controls={listId} aria-labelledby={label ? `${labelId} ${id}` : undefined} aria-activedescendant={open && active >= 0 ? optId(active) : undefined}
        aria-describedby={describedBy} disabled={disabled} data-dom={chosen?.dom ?? "neutral"}
        onClick={() => (open ? hide() : show())} onKeyDown={onKeyDown}>
        {chosen?.icon && <span className="sel-opt__icon" aria-hidden="true"><Svg d={chosen.icon} /></span>}
        <span className="sel-opt__text">
          <span className="sel-opt__label sel-button__value">{chosen ? chosen.label : placeholder}</span>
          {chosen?.hint && <span className="sel-opt__hint">{chosen.hint}</span>}
        </span>
        <Svg d={CHEVRON} className="sel-button__chevron" />
      </button>
      {open && createPortal(sheet ? (
        <div className={`sel-sheet${closing ? " is-closing" : ""}`} role="presentation">
          <div className="sel-sheet__backdrop" aria-hidden="true" onClick={() => hide()} />
          <div className="sel-sheet__panel">
            <span className="sel-sheet__handle" aria-hidden="true" />
            {label && <p className="sel-sheet__title" aria-hidden="true">{label}</p>}
            {listbox}
            {footer && <div ref={pop}>{foot}</div>}
          </div>
        </div>
      ) : popover, document.body)}
    </div>
  );
}
// ---------- RD2 (addendum 3): the field select, the one shared Select (components/Kit.jsx exports it as Select) ----------
// Every native <select> of the app is drawn through this. The real <select> stays: it lies over the pill, invisible (opacity 0), so it keeps
// the id, name, value, required / disabled, the label (<label for>), form submission, the browser's validation and the onChange payload (a
// real change event), and a test's selectOption still drives it. It never opens the system popup: a press, Enter / Space / Down open the
// panel below instead (a portal on document.body, so no card, table, dialog or scroll box clips it; it flips up when there is no room below;
// it closes on a press outside, a scroll of the page or a resize). The select itself is the combobox (aria-expanded, aria-controls,
// aria-activedescendant); the panel is the listbox (aria-selected), as the CI2 Select above.
//   Keyboard: Enter / Space / Down / Up / Alt+Down open; open: Up / Down move, Home / End, Page Up / Down, Enter (or Space) chooses, Esc
//   closes and keeps the focus, Tab closes and moves on; typing jumps to the next option that starts with the letters (type-ahead). With 7 or
//   more options the panel has a search box on top (focused on open): it filters as you type, with a "No matches" line.
//   Under 640 px it opens as a bottom sheet (a handle, the field's name, the search on top, 44 px rows). Reduced motion: no animation
//   (motion.css's keyframes stop there).
//   options: the <option> / <optgroup> children (as a native select), or options={[{ value, label, count?, group?, disabled? } | [value, label]
//   | "text"]} with allLabel (a first "" option). label: a small name inside the pill ("Office"). icon: an svg path at its start.
const PHONE_SHEET = "(max-width: 639px)";
const subscribeSheet = (fn) => { const m = window.matchMedia(PHONE_SHEET); m.addEventListener("change", fn); return () => m.removeEventListener("change", fn); };
const useSheet = () => useSyncExternalStore(subscribeSheet, () => window.matchMedia(PHONE_SHEET).matches, () => false);
export const SEARCH_FROM = 7;
const textOf = (n) => (n == null || typeof n === "boolean" ? "" : typeof n === "string" || typeof n === "number" ? String(n) : Array.isArray(n) ? n.map(textOf).join("") : isValidElement(n) ? textOf(n.props.children) : "");
// the options the native select will hold, in its order: [{ value, label, disabled, group, count }]
function readOptions(children, options, allLabel) {
  const out = [];
  if (allLabel !== undefined) out.push({ value: "", label: String(allLabel), disabled: false, group: null, count: null });
  if (options) for (const o of options) {
    if (Array.isArray(o)) out.push({ value: String(o[0]), label: String(o[1]), disabled: false, group: null, count: null });
    else if (typeof o === "object" && o) out.push({ value: String(o.value), label: String(o.label ?? o.value), disabled: Boolean(o.disabled), group: o.group ?? null, count: o.count ?? null });
    else out.push({ value: String(o), label: String(o), disabled: false, group: null, count: null });
  }
  const walk = (nodes, group) => Children.forEach(nodes, (c) => {
    if (!isValidElement(c)) return;
    if (c.type === Fragment) { walk(c.props.children, group); return; }
    if (c.type === "optgroup") { walk(c.props.children, c.props.label ?? null); return; }
    if (c.type === "option") {
      const label = textOf(c.props.children);
      out.push({ value: c.props.value === undefined ? label : String(c.props.value), label, disabled: Boolean(c.props.disabled), group, count: c.props["data-count"] ?? null });
    }
  });
  walk(children, null);
  return out;
}
const nativeOptions = (list) => {
  const groups = [];
  for (const o of list) { const g = groups.at(-1); if (g && g.group === o.group) g.items.push(o); else groups.push({ group: o.group, items: [o] }); }
  return groups.map((g, k) => {
    const items = g.items.map((o) => <option key={`${o.value}-${k}`} value={o.value} disabled={o.disabled || undefined}>{o.label}</option>);
    return g.group ? <optgroup key={`g${k}`} label={g.group}>{items}</optgroup> : items;
  });
};
// letters typed within half a second form one word (timed by the key event: the office clock can be pinned)
function typedMatch(typed, ch, now, list, start) {
  typed.text = now - typed.at < 500 ? typed.text + ch.toLowerCase() : ch.toLowerCase();
  typed.at = now;
  const order = [...list.keys()].map((k) => (start + 1 + k) % list.length);
  const same = typed.text.split("").every((c) => c === typed.text[0]);
  return order.find((i) => !list[i].disabled && list[i].label.toLowerCase().startsWith(typed.text))
    ?? (same ? order.find((i) => !list[i].disabled && list[i].label.toLowerCase().startsWith(typed.text[0])) : undefined);
}
const TABBABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
function focusNext(from, back) {
  const all = [...document.querySelectorAll(TABBABLE)].filter((e) => e.offsetParent !== null || e === from);
  const i = all.indexOf(from);
  all[i + (back ? -1 : 1)]?.focus();
}

export function FieldSelect({ id: idProp, label, options, allLabel, icon, search, className = "", hidden, style, children, onKeyDown: ownKeyDown, ...native }) {
  const auto = useId().replace(/:/g, "");
  const id = idProp ?? `ks-${auto}`;
  const listId = `${id}-ks-list`, optId = (i) => `${id}-ks-opt-${i}`;
  const list = useMemo(() => readOptions(children, options, allLabel), [children, options, allLabel]);
  const sel = useRef(null), box = useRef(null), panel = useRef(null), find = useRef(null), typed = useRef({ text: "", at: 0 });
  const sheet = useSheet();
  const [, redraw] = useReducer((n) => n + 1, 0);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [active, setActive] = useState(-1);
  const [query, setQuery] = useState("");
  const [pos, setPos] = useState(null);
  // the value shown is the select's own (controlled or not): read after each render and on each change
  const current = native.value !== undefined && native.value !== null ? String(native.value)
    : sel.current ? sel.current.value : String(native.defaultValue ?? list.find((o) => !o.disabled)?.value ?? "");
  useLayoutEffect(() => { redraw(); }, []);
  useEffect(() => {
    const el = sel.current; if (!el) return undefined;
    const on = () => redraw();
    el.addEventListener("change", on); el.form?.addEventListener("reset", () => setTimeout(on));
    return () => el.removeEventListener("change", on);
  }, []);
  const chosen = list.find((o) => o.value === current) ?? null;
  const disabled = Boolean(native.disabled);
  const searching = search ?? list.length >= SEARCH_FROM;
  const q = query.trim().toLowerCase();
  const shown = useMemo(() => list.map((o, i) => ({ ...o, i })).filter((o) => !q || o.label.toLowerCase().includes(q) || (o.group ?? "").toLowerCase().includes(q)), [list, q]);
  const usable = (i) => i >= 0 && i < list.length && !list[i].disabled && shown.some((o) => o.i === i);
  const step = (from, dir) => {
    const at = shown.findIndex((o) => o.i === from);
    for (let k = (at < 0 ? (dir > 0 ? -1 : shown.length) : at) + dir; k >= 0 && k < shown.length; k += dir) if (!shown[k].disabled) return shown[k].i;
    return from;
  };
  const first = () => step(-2, 1), last = () => { for (let k = shown.length - 1; k >= 0; k--) if (!shown[k].disabled) return shown[k].i; return -1; };

  function show(at) {
    if (disabled || open) return;
    const ci = list.findIndex((o) => o.value === current);
    setQuery(""); setClosing(false); setActive(at ?? (ci >= 0 && !list[ci].disabled ? ci : list.findIndex((o) => !o.disabled))); setOpen(true);
  }
  function hide(focus = true) {
    if (!open) return;
    setClosing(true);
    setTimeout(() => { setOpen(false); setClosing(false); }, 120);
    if (focus) sel.current?.focus({ preventScroll: true });
  }
  function choose(i) {
    const el = sel.current;
    if (!el || i < 0 || list[i]?.disabled) return;
    if (el.value !== list[i].value) {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(el, list[i].value);
      el.dispatchEvent(new Event("input", { bubbles: true }));
      el.dispatchEvent(new Event("change", { bubbles: true }));   // React's onChange, as a real choice in the system popup
    }
    hide();
  }
  function keys(e, fromFind = false) {
    if (disabled) return;
    const k = e.key;
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(k)) { e.preventDefault(); show(); return; }
      if (k === "Home" || k === "End") { e.preventDefault(); show(k === "Home" ? list.findIndex((o) => !o.disabled) : list.findLastIndex((o) => !o.disabled)); return; }
      if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {   // type-ahead on the closed field chooses, as a select does
        e.preventDefault();
        const hit = typedMatch(typed.current, k, e.timeStamp, list, list.findIndex((o) => o.value === current));
        if (hit !== undefined) { const keep = open; choose(hit); if (!keep) setOpen(false); }
      }
      return;
    }
    if (k === "ArrowDown" && e.altKey) { e.preventDefault(); return; }
    if (k === "ArrowUp" && e.altKey) { e.preventDefault(); choose(active); return; }
    if (k === "ArrowDown") { e.preventDefault(); setActive((a) => step(a, 1)); return; }
    if (k === "ArrowUp") { e.preventDefault(); setActive((a) => step(a, -1)); return; }
    if (k === "Home") { e.preventDefault(); setActive(first()); return; }
    if (k === "End") { e.preventDefault(); setActive(last()); return; }
    if (k === "PageDown" || k === "PageUp") { e.preventDefault(); setActive((a) => { let x = a; for (let n = 0; n < 5; n++) x = step(x, k === "PageDown" ? 1 : -1); return x; }); return; }
    if (k === "Enter" || (k === " " && !fromFind)) { e.preventDefault(); if (usable(active)) choose(active); return; }
    if (k === "Escape") { e.preventDefault(); e.stopPropagation(); hide(); return; }
    if (k === "Tab") { e.preventDefault(); hide(false); focusNext(sel.current, e.shiftKey); return; }
    if (fromFind) return;
    if (k.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      if (searching) { setQuery((s) => s + k); find.current?.focus({ preventScroll: true }); return; }
      const hit = typedMatch(typed.current, k, e.timeStamp, list, active);
      if (hit !== undefined) setActive(hit);
    }
  }
  // a filter keeps the active option among those shown
  useEffect(() => { if (open && !usable(active)) setActive(shown.find((o) => !o.disabled)?.i ?? -1); }, [q]);   // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => { if (open && active >= 0) document.getElementById(optId(active))?.scrollIntoView?.({ block: "nearest" }); }, [open, active]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (open && searching) find.current?.focus({ preventScroll: true }); }, [open, searching]);
  // place it under the pill (or over it), and close on a press outside, a scroll of the page or a resize
  useLayoutEffect(() => {
    if (!open || sheet) return undefined;
    const r = box.current?.getBoundingClientRect();
    if (r) {
      const want = Math.min(320, 12 + (searching ? 48 : 0) + Math.max(1, shown.length) * 36);
      const below = window.innerHeight - r.bottom - 12, above = r.top - 12;
      const up = below < want && above > below;
      setPos({ left: Math.max(8, Math.min(r.left, window.innerWidth - Math.max(r.width, 200) - 8)), width: r.width, up, room: Math.max(140, up ? above : below), top: r.bottom + 6, bottom: window.innerHeight - r.top + 6 });
    }
    return undefined;
  }, [open, sheet]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!open) return undefined;
    const away = (e) => { if (!box.current?.contains(e.target) && !panel.current?.contains(e.target)) hide(false); };
    const scrolled = (e) => { if (!panel.current?.contains(e.target)) hide(false); };
    const resized = () => hide(false);
    document.addEventListener("pointerdown", away);
    if (!sheet) { window.addEventListener("scroll", scrolled, true); window.addEventListener("resize", resized); }
    return () => { document.removeEventListener("pointerdown", away); window.removeEventListener("scroll", scrolled, true); window.removeEventListener("resize", resized); };
  });

  const press = (e) => {   // the system popup never opens: the panel does
    if (e.button !== undefined && e.button !== 0) return;
    e.preventDefault();
    if (disabled) return;
    sel.current?.focus({ preventScroll: true });
    if (open) hide(); else show();
  };
  const name = label ?? native["aria-label"] ?? (typeof document !== "undefined" && sel.current?.labels?.[0]?.textContent) ?? "";
  const rows = [];
  let lastGroup = null;
  shown.forEach((o) => {
    if (o.group && o.group !== lastGroup) rows.push(<li key={`g-${o.group}-${o.i}`} className="ks-group" role="presentation">{o.group}</li>);
    lastGroup = o.group;
    rows.push(
      <li key={`${o.value}-${o.i}`} id={optId(o.i)} role="option" aria-selected={o.value === current} aria-disabled={o.disabled || undefined} data-value={o.value}
        className={`ks-opt${o.i === active ? " is-active" : ""}${o.disabled ? " is-disabled" : ""}`}
        onPointerEnter={() => !o.disabled && setActive(o.i)} onPointerDown={(e) => e.preventDefault()} onClick={() => choose(o.i)}>
        <span className="ks-opt__label">{o.label}</span>
        {o.count != null && <span className="ks-opt__count">{o.count}</span>}
        <Svg d={TICK} className="ks-opt__tick" />
      </li>,
    );
  });
  const findBox = searching && (
    <div className="ks-find">
      <Svg d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zm9 16l-4.35-4.35" className="ks-find__icon" />
      <input ref={find} type="search" className="ks-find__input" id={`${id}-ks-find`} value={query} placeholder="Search" autoComplete="off" spellCheck={false}
        role="combobox" aria-expanded="true" aria-controls={listId} aria-autocomplete="list" aria-label={name ? `Search ${name}` : "Search"}
        aria-activedescendant={usable(active) ? optId(active) : undefined} onChange={(e) => setQuery(e.target.value)} onKeyDown={(e) => keys(e, true)} />
    </div>
  );
  const listbox = (
    <ul id={listId} role="listbox" className="ks-list" aria-label={name || undefined} tabIndex={-1}>
      {rows}
      {!shown.length && <li className="ks-empty" role="presentation">No matches</li>}
    </ul>
  );
  const popStyle = !sheet && pos ? { left: pos.left, minWidth: pos.width, maxHeight: Math.min(320, pos.room), ...(pos.up ? { bottom: pos.bottom } : { top: pos.top }) } : undefined;
  return (
    <span ref={box} className={`ks${open ? " is-open" : ""}${disabled ? " is-disabled" : ""}${className ? ` ${className}` : ""}`} hidden={hidden} style={style} data-ks="">
      <span className="ks__box" aria-hidden="true">
        {icon && <Svg d={icon} className="ks__icon" />}
        {label && <span className="ks__label" id={`${id}-ks-label`}>{label}</span>}{/* POLISH-1 (D16): the select is named by it (axe select-name) */}
        <span className="ks__value">
          <span className="ks__now" data-label={chosen ? chosen.label : ""} />
          <span className="ks__sizer">{list.map((o, i) => <span key={i}>{o.label}</span>)}</span>
        </span>
        <Svg d={CHEVRON} className="ks__chevron" />
      </span>
      <select ref={sel} id={id} className="ks__native" {...native} aria-labelledby={native["aria-labelledby"] ?? (label && !native["aria-label"] ? `${id}-ks-label` : undefined)} hidden={hidden} aria-expanded={open} aria-controls={open ? listId : undefined} aria-haspopup="listbox"
        aria-activedescendant={open && !searching && usable(active) ? optId(active) : undefined}
        onMouseDown={press} onTouchEnd={(e) => { if (e.cancelable) press(e); }} onKeyDown={(e) => { ownKeyDown?.(e); if (!e.defaultPrevented) keys(e); }}>
        {nativeOptions(list)}
      </select>
      {open && createPortal(sheet ? (
        <div className={`ks-sheet${closing ? " is-closing" : ""}`} role="presentation">
          <div className="ks-sheet__backdrop" aria-hidden="true" onClick={() => hide()} />
          <div ref={panel} className="ks-sheet__panel" onKeyDown={(e) => { if (e.target === e.currentTarget || e.target.tagName === "LI") keys(e); }}>
            <span className="ks-sheet__handle" aria-hidden="true" />
            {name && <p className="ks-sheet__title" aria-hidden="true">{name}</p>}
            {findBox}
            {listbox}
          </div>
        </div>
      ) : (
        <div ref={panel} className={`ks-pop${pos?.up ? " ks-pop--up" : ""}${closing ? " is-closing" : ""}`} style={popStyle} data-ks-for={id}>
          {findBox}
          {listbox}
        </div>
      ), document.body)}
    </span>
  );
}