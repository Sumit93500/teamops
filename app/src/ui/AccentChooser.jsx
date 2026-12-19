// RT2: the accent colour chooser, in the header's Appearance dropdown and on the Appearance page (the only two places). Six quick
// swatches (a radio group: one Tab stop, the arrows move and choose), then "Or pick any colour": a hue slider, the browser's own
// colour picker for saturation and lightness, a hex field (#RRGGBB, 3 digits accepted; checked before it applies), Reset, and a live
// preview (a button, a chip and a link in the colour as it will apply). Any colour is made readable by design/accent.js derive();
// the line "Too light? ..." says so only when it had to darken it. Saved per person through data/prefs.js setAccent().
import { useEffect, useRef, useState } from "react";
import { usePrefs, setAccent, accentHexOf, SWATCHES } from "../data/prefs.js";
import { derive, parseHex, hexToHsl, hslToHex } from "../design/accent.js";

export function AccentChooser({ idPrefix = "acc", onSaved, labelledBy }) {
  const prefs = usePrefs();
  const current = accentHexOf(prefs);
  const [hex, setHex] = useState(current);
  const [bad, setBad] = useState(false);
  useEffect(() => { setHex(current); setBad(false); }, [current]);
  const refs = useRef([]);
  // the swatch whose colour is in force: Deep teal when nothing is chosen, a legacy accent's equal (pink is Rose), else none
  const index = SWATCHES.findIndex(([, , h]) => h.toUpperCase() === String(current).toUpperCase());
  const done = (ok) => onSaved?.(ok);
  const pick = (id) => done(setAccent(id));
  const custom = (h) => { const p = parseHex(h); if (p) done(setAccent("custom", p)); };
  const onKeyDown = (e) => {
    const from = index < 0 ? 0 : index;
    const to = { ArrowRight: from + 1, ArrowDown: from + 1, ArrowLeft: from - 1, ArrowUp: from - 1, Home: 0, End: SWATCHES.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    const i = (to + SWATCHES.length) % SWATCHES.length;
    pick(SWATCHES[i][0]); refs.current[i]?.focus();
  };
  const [hue, sat, light] = hexToHsl(current);
  const d = derive(current);
  const id = (s) => `${idPrefix}-${s}`;
  return (
    <div className="acc" data-accent-chooser="">
      <div className="acc__swatches" role="radiogroup" aria-label="Accent colour" aria-labelledby={labelledBy} onKeyDown={onKeyDown}>
        {SWATCHES.map(([v, label, h], i) => (
          <button key={v} ref={(el) => { refs.current[i] = el; }} type="button" role="radio" className="acc__swatch" aria-checked={String(i === index)}
            tabIndex={i === (index < 0 ? 0 : index) ? 0 : -1} data-accent-choice={v} title={label} onClick={() => pick(v)}>
            <span className="acc__dot" style={{ "--sw": h }} aria-hidden="true" /><span className="acc__name">{label}</span>
          </button>
        ))}
      </div>
      <p className="acc__or" id={id("any")}>Or pick any colour</p>
      <div className="acc__any" role="group" aria-labelledby={id("any")}>
        <label className="acc__hue">
          <span className="visually-hidden">Hue</span>
          <input type="range" min="0" max="359" step="1" value={hue} id={id("hue")} aria-valuetext={`Hue ${hue} degrees`}
            onChange={(e) => custom(hslToHex(Number(e.target.value), Math.max(sat, 45), Math.min(Math.max(light, 25), 60)))} />
        </label>
        <div className="acc__row">
          <label className="acc__native" title="Choose the exact shade">
            <span className="visually-hidden">Colour picker</span>
            <input type="color" id={id("native")} value={current.toLowerCase()} onChange={(e) => custom(e.target.value)} />
          </label>
          <label className="acc__hex">
            <span className="acc__hex-label">Hex</span>
            <input type="text" id={id("hex")} value={hex} maxLength={7} spellCheck="false" autoComplete="off" aria-invalid={bad ? "true" : undefined}
              aria-describedby={bad ? id("hex-error") : undefined} onChange={(e) => { setHex(e.target.value); setBad(false); }}
              onBlur={() => { if (hex !== current) { if (parseHex(hex)) custom(hex); else setBad(true); } }}
              onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); if (parseHex(hex)) custom(hex); else setBad(true); } }} />
          </label>
          <button type="button" className="ds-btn acc__reset" id={id("reset")} disabled={!prefs.accent} onClick={() => pick("")}>Reset</button>
        </div>
        {bad && <p className="acc__error" id={id("hex-error")} role="alert">Type a colour as # and 6 (or 3) of 0-9 and A-F, for example #0B6B6B.</p>}
        {d?.adjusted && <p className="acc__note" id={id("note")}>Too light? We darkened it a little so text stays easy to read.</p>}
        <div className="acc__preview" aria-label="Preview" role="group">
          <span className="acc__pv-btn" aria-hidden="true">Button</span>
          <span className="acc__pv-chip" aria-hidden="true">Chip</span>
          <span className="acc__pv-link" aria-hidden="true">Link</span>
        </div>
      </div>
    </div>
  );
}