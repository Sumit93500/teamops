// POLISH-2 (H5): a long note in a table: two lines, the whole text in the tooltip and in the page (screen readers, find in page and exports read all of
// it). The shared Table does this by itself for a plain-text cell of a notes-like column; a page whose cell draws more than text uses it directly.
export default function Clamp({ children, className = "" }) {
  const words = typeof children === "string" ? children : "";
  return <span className={`tx-clamp${className ? ` ${className}` : ""}`} title={words || undefined}>{children}</span>;
}