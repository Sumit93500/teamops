// AD2's small shared parts: the padlock with its reason, and one notification's row (the Admin's page and a person's own).
import "../design/ad2.css";

const LOCK = "M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3";
export function LockMark({ id, why, label = "Fixed" }) {
  return (
    <span className="a2-lock" id={id} title={why}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d={LOCK} /></svg>
      <span>{label}</span><span className="a2-sr">{`. ${why}`}</span>
    </span>
  );
}

export function EventRow({ id, label, about, audience, locked, children }) {
  return (
    <li className="a2-event" data-event={id} data-locked={locked ? "1" : undefined}>
      <span className="a2-event__text">
        <strong>{label}</strong>
        <span>{about}</span>
        {audience && <span className="a2-event__who">{`For ${/^[A-Z][a-z]/.test(audience) && !audience.startsWith("Admin") ? audience.charAt(0).toLowerCase() + audience.slice(1) : audience}`}</span>}
      </span>
      <span className="a2-event__control">{locked ? <LockMark label="Always on" why={locked} /> : children}</span>
    </li>
  );
}