// FIN (25): the forms guard, read by rt3.mjs (the look audit) and finr.mjs. The sheet (.modal__*) and the field (.ds-control, .input, .select,
// .textarea) are styled in the shared sheets only; a page's own rule that sets their border, height, padding, overflow or background is a
// private override, and fails. A <Modal> keeps its actions in the fixed footer (footer=).
//   privateOverrides(appSrc) -> ["file:line  selector  {props}"]       modalsWithoutFooter(appSrc) -> ["file:line id"]
import fs from "node:fs";
import path from "node:path";

export const SHARED_SHEETS = ["components/ds.css", "components/components.css", "design/fin.css", "design/rt1.css", "design/rt2.css", "design/tokens.css", "design/forms.css", "design/motion.css", "design/prefs.css", "design/surface.css", ...["tokens", "shell", "tabs", "kit", "admin-home", "motion-widths", "old-colours"].map((x) => `design/rd1/${x}.css`) /* POLISH-2 B: rd1.css is split; its parts stay shared */, "design/rd1.css", "design/rd2.css"];   // RD2: the redesign's two sheets are shared too (rd2.css styles the one dropdown and the native date / time / number boxes)
// the shared variants of a shared component (not a page's): the Modal's phone sheet, the large select field, the round search field
export const SHARED_VARIANTS = [/^\.modal--phone-sheet /, /^\.ds-select-field \.ds-control/, /^\.input--search, \.ds-field--search \.ds-control$/];
const PART = /\.(modal__dialog|modal__body|modal__header|modal__footer|ds-control|input|select|textarea)\b(?![-_])/;
const PROP = /\b(border(-[a-z-]+)?|height|min-height|max-height|padding(-[a-z-]+)?|overflow(-[xy])?|background(-color)?)\s*:/g;
const walk = (dir, ext) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => (d.isDirectory() ? (d.name === "node_modules" ? [] : walk(path.join(dir, d.name), ext)) : d.name.endsWith(ext) ? [path.join(dir, d.name)] : []));

export function privateOverrides(appSrc, extraCss = null) {
  const out = [];
  const files = walk(appSrc, ".css").map((p) => [path.relative(appSrc, p).replace(/\\/g, "/"), fs.readFileSync(p, "utf8")]);
  if (extraCss) files.push(["(extra)", extraCss]);
  for (const [rel, text] of files) {
    const s = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));
    for (const m of s.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const sel = m[1].trim().replace(/\s+/g, " "), body = m[2];
      if (!PART.test(sel) || !body.match(PROP)) continue;
      const scoped = sel.split(",").some((x) => /#[\w-]+/.test(x) || /[#.][\w-]+[^,]*\s+[^,]*\.(modal__|ds-control|input|select|textarea)/.test(x));
      if (SHARED_SHEETS.includes(rel) && !scoped) continue;
      if (SHARED_VARIANTS.some((r) => r.test(sel))) continue;
      out.push(`${rel}:${s.slice(0, m.index).split("\n").length}  ${sel.slice(0, 110)}  {${[...new Set([...body.matchAll(PROP)].map((x) => x[1]))].join(";")}}`);
    }
  }
  return out;
}

export function modalsWithoutFooter(appSrc) {
  const out = [];
  for (const p of walk(appSrc, ".jsx")) {
    const s = fs.readFileSync(p, "utf8");
    for (const m of s.matchAll(/<Modal\b/g)) {
      let i = m.index + 6, depth = 0;
      for (; i < s.length; i++) { const c = s[i]; if (c === "{") depth++; else if (c === "}") depth--; else if (c === ">" && depth === 0) break; }
      const tag = s.slice(m.index, i);
      if (!/\bfooter=/.test(tag)) out.push(`${path.relative(appSrc, p).replace(/\\/g, "/")}:${s.slice(0, m.index).split("\n").length} ${(/id="([^"]+)"/.exec(tag) ?? [])[1] ?? "?"}`);
    }
  }
  return out;
}
export const modalCount = (appSrc) => walk(appSrc, ".jsx").reduce((n, p) => n + (fs.readFileSync(p, "utf8").match(/<Modal\b/g) ?? []).length, 0);