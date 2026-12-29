// FIN (A2): a dashboard card opens its own page on a click anywhere on it. The page is `to`, or else the card's own heading link (its "View
// all" / "Team visits"). Buttons, links and fields inside the card keep their own click; Enter on the focused card opens it; the hover hint is
// fin.css's .fin-open. A card with no page of its own is drawn as it is.
import { useRef, useState, useLayoutEffect } from "react";
import { useNavigate } from "react-router-dom";

const INSIDE = "button, a, input, select, textarea, label, summary, [role='button'], [role='menuitem'], [contenteditable='true']";
const HEAD_LINK = ".ds-card__actions a[href], .dh-panel__link[href], .dh-panel__head a[href]";
// the route path of an href the app drew (a <Link> inside the router), or null for none
function pathOf(href) {
  if (!href) return null;
  try { const u = new URL(href, window.location.href); return u.origin === window.location.origin ? `${u.pathname}${u.search}${u.hash}` : null; } catch { return null; }
}

export function CardOpen({ to = null, label, children, className = "" }) {
  const ref = useRef(null);
  const nav = useNavigate();
  const [target, setTarget] = useState(to);
  useLayoutEffect(() => {
    if (to) { setTarget(to); return; }
    const a = ref.current?.querySelector(HEAD_LINK);
    setTarget(a ? pathOf(a.getAttribute("href")) : null);
  });
  if (!children) return null;
  const go = () => { if (target) nav(target); };
  const open = target
    ? {
      tabIndex: 0, "data-card-open": target, title: `Open ${label}`,   // no role: the card's own buttons and links stay in the reading order
      onClick: (e) => { if (e.target.closest(INSIDE) || String(window.getSelection?.() ?? "")) return; go(); },
      onKeyDown: (e) => { if (e.key === "Enter" && e.target === e.currentTarget) { e.preventDefault(); go(); } },
    }
    : {};
  return <div ref={ref} className={`fin-open${target ? " fin-open--on" : ""}${className ? ` ${className}` : ""}`} {...open}>{children}</div>;
}