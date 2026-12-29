// RT2: ONE status for every request and approval: Pending (amber, a clock), Approved (green, a tick), Denied (red, a cross); always the colour,
// the icon AND the word. A request the person withdrew or cancelled, or one that expired, is not a denial: a grey "Withdrawn" / "Expired".
// For display only: decisionOf() reads each module's EXISTING stored value; nothing is ever written back. A value that isn't a decision
// (Paid, In progress, Completed, a ticket's Open or Done) isn't this pill's: the module's own badge (the children) is drawn instead.
// The pill pops once when its value changes (not on its first draw).
import { createContext, useContext, useEffect, useRef, useState } from "react";

// true while Table draws rows for the old exporter (it writes each cell's text): the export keeps the module's own words
export const CsvExport = createContext(false);

const MAP = {
  pending: "pending", waiting: "pending", submitted: "pending", awaiting: "pending", "awaiting-approval": "pending", "awaiting-decision": "pending", "with-manager": "pending", "with-hr": "pending", "in-review": "pending",
  approved: "approved", accepted: "approved", granted: "approved",
  rejected: "denied", declined: "denied", denied: "denied",
  cancelled: "withdrawn", withdrawn: "withdrawn", expired: "expired",
};
// "done" is an approval only where a request's done means granted (the old asset requests); a ticket's or a task's Done stays its own
const DONE_IS_APPROVED = ["asset"];
// a module whose stored steps after a yes aren't called "approved" (a place change: approved, then IT sets it)
const MODULE_MAP = { place: { "waiting-it": "approved", armed: "approved", done: "approved" },
  policy: { acknowledged: "approved", "new-version": "pending" } };   // PL1: a policy's acknowledgement (data/policies.js)
// PL1: a module's own word in the decision's colour and icon (a policy: Acknowledged; New version, read again)
const MODULE_LABEL = { policy: { acknowledged: "Acknowledged", "new-version": "New version" } };
export const DECISION_LABEL = { pending: "Pending", approved: "Approved", denied: "Denied", withdrawn: "Withdrawn", expired: "Expired" };
export const DECISION_ORDER = { pending: 0, approved: 1, denied: 2, withdrawn: 3, expired: 4 };   // sorting by status: Pending first
export const statusRank = (value, module = "") => DECISION_ORDER[decisionOf(value, module)] ?? 9;   // for a sortable status column
export function decisionOf(value, module = "") {
  const v = String(value ?? "").toLowerCase();
  if (MODULE_MAP[module]?.[v]) return MODULE_MAP[module][v];
  if (v === "done") return DONE_IS_APPROVED.includes(module) ? "approved" : null;
  if (v.startsWith("waiting-") || v.startsWith("with-")) return "pending";   // waiting-manager, waiting-finance: still pending
  return MAP[v] ?? null;
}
const ICON = {
  pending: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
  approved: "M20 6 9 17l-5-5",
  denied: "M18 6 6 18M6 6l12 12",
  withdrawn: "M5 12h14",
  expired: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2",
};

// keep: while pending, the module's own words (who it waits for) stay beside the pill
// label (FIN 28): the pill's words when a decision needs more than one ("Approved, withdrawal declined")
export function StatusPill({ value, module = "", children, quiet = false, keep = false, label, id, ...props }) {
  const exporting = useContext(CsvExport);
  const d = decisionOf(value, module);
  const prev = useRef(d), [pop, setPop] = useState(false);
  useEffect(() => {
    if (prev.current === d) return undefined;
    prev.current = d;
    setPop(true);
    const t = window.setTimeout(() => setPop(false), 400);
    return () => window.clearTimeout(t);
  }, [d]);
  if (exporting) return children ?? null;   // the old badge (a bare pill sits beside one: Expenses' pending stage)
  if (!d) return children ?? (value && !quiet ? <span className="status-pill status-pill--other">{String(value)}</span> : null);
  const pill = (
    <span {...props} id={id} className={`status-pill status-pill--${d}${pop ? " is-popping" : ""}`} data-status={d} data-stored={String(value)}>
      <svg className="status-pill__icon" viewBox="0 0 24 24" aria-hidden="true"><path d={ICON[d]} /></svg>{label ?? MODULE_LABEL[module]?.[String(value).toLowerCase()] ?? DECISION_LABEL[d]}
    </span>
  );
  if (keep && d === "pending" && children) {
    return <span className="status-pill-keep"><span className="status-pill status-pill--pending" data-status="pending" data-stored={String(value)}><svg className="status-pill__icon" viewBox="0 0 24 24" aria-hidden="true"><path d={ICON.pending} /></svg>{DECISION_LABEL.pending}</span>{children}</span>;
  }
  return pill;
}

// The same pill as a DOM node, for the rows the dashboards build with el() (the old builders); fallback: the module's own node
export function statusPillEl(value, module = "", fallback = null) {
  const d = decisionOf(value, module);
  if (!d) return fallback ?? document.createTextNode(String(value ?? ""));
  const s = document.createElement("span");
  s.className = `status-pill status-pill--${d}`;
  s.dataset.status = d; s.dataset.stored = String(value);
  s.innerHTML = `<svg class="status-pill__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[d]}"/></svg>`;
  s.append(DECISION_LABEL[d]);
  return s;
}

// The status filter chips: All, Pending, Approved, Denied, each with its count. counts: { all, pending, approved, denied }.
export function StatusChips({ value, onChange, counts, label = "Status", id }) {
  const list = [["all", "All"], ["pending", "Pending"], ["approved", "Approved"], ["denied", "Denied"]];
  return (
    <div className="status-chips" role="group" aria-label={label} id={id}>
      {list.map(([k, text]) => (
        <button key={k} type="button" className={`status-chip${value === k ? " is-on" : ""}`} data-status-chip={k} aria-pressed={String(value === k)} onClick={() => onChange(k)}>
          {k !== "all" && <span className={`status-chip__dot status-chip__dot--${k}`} aria-hidden="true" />}{text}<span className="status-chip__n">{counts?.[k] ?? 0}</span>
        </button>
      ))}
    </div>
  );
}

// A decision line for a detail page, from fields the record already has: who decided, when, and their reason (nothing when there's none).
// Or from a record's history: its last approved / rejected / declined entry (byUserId or by, at, note); nameOf turns an id into a name.
const DECIDED = ["approved", "rejected", "declined", "denied"];
export function DecisionLine({ value, module = "", by, at, note, history, nameOf = (x) => x, dayOf = (x) => x }) {
  if (history && !by && !at) {
    const h = [...history].reverse().find((x) => DECIDED.includes(x.action));
    if (h) { by = nameOf(h.byUserId ?? h.by); at = h.at ? dayOf(h.at) : ""; note = note ?? h.note; }
  }
  const d = decisionOf(value, module);
  if (!d || d === "pending" || (!by && !at && !note)) return null;
  return (
    <p className="decision-line" data-decision-line={d}>
      <StatusPill value={value} module={module} />
      <span>{[by && `${d === "approved" ? "Approved" : d === "denied" ? "Denied" : DECISION_LABEL[d]} by ${by}`, at].filter(Boolean).join(", ")}</span>
      {note && <span className="decision-line__note">{`"${note}"`}</span>}
    </p>
  );
}