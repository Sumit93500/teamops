// POLISH-2 (H3): the ONE empty state of the app: an icon, one short sentence, and a button only when the person can act.
//   <EmptyState title text? icon? to? linkText? action? id? card? />   a block (a page or a list with nothing in it); card: the quiet form inside a home card
//   <EmptyLine id? className? as? icon? to? linkText? action?>words</EmptyLine>   the one-line form (a card's body, a table's empty row, a list's place)
//   emptyNode(words, className, tag)   the same line as a DOM node, for the pages whose rows are built by the old helpers (ui/Nodes.jsx)
// to + linkText is drawn only when this person may open that page (TileLink.jsx tileTarget, the sidebar's own rule), so an empty state never leads
// to a 403. The icon follows from the words (iconFor) unless one is given. The shared Table (components/Table.jsx) draws its empty row with EmptyLine.
import { Link } from "react-router-dom";
import { tileTarget } from "./TileLink.jsx";
import "../design/empty.css";

const TRAY = "M3 13h5l1.5 3h5L16 13h5M5.5 5h13L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5z";
const PEOPLE = "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8";
const DONE = "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20M8 12.5l2.7 2.7L16 9.8";
const FIND = "M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16M21 21l-4.3-4.3";
const DAYS = "M8 2v4M16 2v4M3 9h18M5 4h14a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2";
const LOCK = "M6 11h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1zM8 11V7a4 4 0 0 1 8 0v4";
export function iconFor(words) {
  const t = String(words ?? "");
  if (/match|these filters|not found|that isn't|doesn't exist/i.test(t)) return FIND;
  if (/isn't yours|aren't yours|can't (see|open)|isn't available/i.test(t)) return LOCK;
  if (/waiting|needs you|to do\b|to complete|is complete|is overdue|over budget|below its reorder|everyone due/i.test(t)) return DONE;
  if (/holiday|calendar|visit|event|shift|this month|in this range|next \d+ days|1:1/i.test(t)) return DAYS;
  if (/nobody|no one|employees|people|candidate|referral|reports to you/i.test(t)) return PEOPLE;
  return TRAY;
}
const Glyph = ({ d }) => <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d={d} /></svg>;

function Act({ to, linkText, action, small = false }) {
  const target = linkText ? tileTarget(to) : null;
  if (target) return <Link className={`btn es__act${small ? " btn--sm" : ""}`} to={target}>{linkText}</Link>;
  return action ?? null;
}

export default function EmptyState({ title = "No data in this range.", text, to, linkText, action, icon, id, card = false }) {
  const mark = <span className="es__icon empty__icon" aria-hidden="true"><Glyph d={icon ?? iconFor(title)} /></span>;
  if (card) {
    return (
      <div className="rd-empty es es--card" id={id} role="status">
        {mark}
        <div className="es__words"><strong>{title}</strong>{text ? <span>{text}</span> : null}</div>
        <Act to={to} linkText={linkText} action={action} small />
      </div>
    );
  }
  return (
    <div className="empty es" id={id}>
      {mark}
      <h3 className="empty__title">{title}</h3>
      {text && <p className="empty__text">{text}</p>}
      <Act to={to} linkText={linkText} action={action} />
    </div>
  );
}

export function EmptyLine({ as: Tag = "p", className = "", id, icon, to, linkText, action, children, ...rest }) {
  const words = Array.isArray(children) ? children.filter((c) => typeof c === "string").join(" ") : children;
  return (
    <Tag className={`es-line${className ? ` ${className}` : ""}`} id={id} {...rest}>
      <Glyph d={icon ?? iconFor(words)} />
      <span className="es-line__words">{children}</span>
      <Act to={to} linkText={linkText} action={action} small />
    </Tag>
  );
}

export function emptyNode(words, className = "", tag = "p") {
  const box = document.createElement(tag), NS = "http://www.w3.org/2000/svg";
  box.className = `es-line${className ? ` ${className}` : ""}`;
  const svg = document.createElementNS(NS, "svg"), d = document.createElementNS(NS, "path");
  svg.setAttribute("class", "icon"); svg.setAttribute("viewBox", "0 0 24 24"); svg.setAttribute("aria-hidden", "true");
  d.setAttribute("d", iconFor(words)); svg.append(d);
  const span = document.createElement("span"); span.className = "es-line__words"; span.textContent = words;
  box.append(svg, span);
  return box;
}