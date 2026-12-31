// POLISH-2 (F3): a long note as one line and a "Details" press for the rest. All the words stay in the page (a native <details>, so the keyboard,
// find-in-page and a screen reader have them); `summary` is the line that says what matters, the children are the rest.
//   <MoreText className? id? summary="Overtime is approved by each person's manager.">The rest.</MoreText>
export default function MoreText({ summary, className = "", id, children }) {
  return (
    <details className={`more-text${className ? ` ${className}` : ""}`} id={id}>
      <summary><span>{summary}</span> <span className="more-text__btn">Details</span></summary>
      <div className="more-text__rest">{children}</div>
    </details>
  );
}