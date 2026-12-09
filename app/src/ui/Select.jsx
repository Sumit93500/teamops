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
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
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