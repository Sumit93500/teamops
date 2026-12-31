// POLISH-2 (H4): the ONE loading shape of the app: quiet blocks in the place of what is coming, with one soft shimmer (design/skeleton.css; still
// under reduced motion). Each shape has the size of the thing it stands for, so nothing moves when it arrives.
//   <Skeleton lines={3} />               lines of text
//   <SkeletonCard lines={3} />           a card: its title and its lines
//   <SkeletonStats count={4} />          a strip of stat tiles
//   <SkeletonRows columns rows={5} />    a table's rows, inside its tbody (the shared Table draws them while `loading`)
// The page before the app has started is drawn with the same classes in index.html (#boot).
// Every shape is hidden from screen readers: the box that waits says so itself (aria-busy, or a role="status" line).
import "../design/skeleton.css";

export const Bone = ({ className = "", style, as: Tag = "span" }) => <Tag className={`sk${className ? ` ${className}` : ""}`} style={style} aria-hidden="true" />;

export default function Skeleton({ lines = 3, className = "" }) {
  return <div className={`sk-lines rd-skel${className ? ` ${className}` : ""}`} aria-hidden="true">{Array.from({ length: lines }, (_, i) => <i key={i} className="sk" />)}</div>;
}
export const SkeletonCard = ({ lines = 3, height }) => <div className="sk-card" style={height ? { minHeight: height } : undefined} aria-hidden="true"><i className="sk sk--title" /><Skeleton lines={lines} /></div>;
export const SkeletonStats = ({ count = 4 }) => (
  <div className="sk-stats" aria-hidden="true">{Array.from({ length: count }, (_, i) => <div key={i} className="sk-stat"><i className="sk sk--dot" /><Skeleton lines={2} /></div>)}</div>
);
export function SkeletonRows({ columns, rows = 5 }) {
  return Array.from({ length: rows }, (_, i) => (
    <tr key={`sk${i}`} className="tx-skeleton" aria-hidden="true">{columns.map((c, k) => <td key={c.key} hidden={c.hidden || undefined}>{k === 0 ? <span className="sk-person"><i className="sk sk--dot" /><i className="tx-skel sk" /></span> : <span className={`tx-skel sk${c.num || c.autoNum ? " sk--num" : ""}`} />}</td>)}</tr>
  ));
}