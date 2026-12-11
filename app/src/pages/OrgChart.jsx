// Org chart (CD1): the app's own page at /pages/users/org-chart.html, in the sidebar's People group, for everyone signed in. The tree of each active
// person's reporting manager as it stands now (data/org-chart.js: cycle-safe, at most 12 levels, roots are people with no manager or an inactive
// one). Levels 1 and 2 show; the rest is collapsed until opened. Each box: name (opens the person's directory card), designation, department and a
// count of direct reports; nothing personal. Expand and collapse with the box's button or the keys: Down and Up move through what shows, Right opens
// (or goes to the first report), Left closes (or goes to the manager), Enter toggles, Home and End. The search box expands the way to each match
// and highlights it. "Show only my line" is me, everyone above me and everyone under me. Expand all and Collapse all. On a phone the same tree is an
// indented list; printing shows the whole tree without the controls (design/cd1.css).
import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { orgChart, orgPathTo, orgLineOf } from "../../../assets/js/data/org-chart.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader } from "../components/Layout.jsx";
import { FilterSearch } from "../components/Controls.jsx";
import { Switch } from "../components/Form.jsx";
import { initialsOf } from "../components/Form.jsx";
import { useData, useSession } from "../data/hooks.js";
import { ORG_CHART, DIRECTORY, pageUrl } from "../routes.js";
import "../design/cd1.css";

const initialOpen = (roots) => { const s = new Set(); const walk = (n) => { if (n.level < 2) s.add(n.id); n.reports.forEach(walk); }; roots.forEach(walk); return s; };
const allIds = (roots) => { const s = new Set(); const walk = (n) => { s.add(n.id); n.reports.forEach(walk); }; roots.forEach(walk); return s; };

function Mark({ text, q }) {
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  return i < 0 ? text : <>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

function Node({ n, open, toggle, line, hits, q, focusId, setFocus, parentId }) {
  const kids = n.reports.filter((k) => !line || line.has(k.id));
  const isOpen = open.has(n.id);
  const hit = hits.has(n.id);
  return (
    <li role="none" className="cd-org__node" data-level={n.level}>
      <div role="treeitem" aria-level={n.level} aria-expanded={kids.length ? String(isOpen) : undefined} aria-selected={hit ? "true" : "false"} data-id={n.id} data-parent={parentId ?? ""}
        data-match={hit ? "1" : undefined} className={`cd-org__box${hit ? " is-match" : ""}`} tabIndex={focusId === n.id ? 0 : -1} onFocus={() => setFocus(n.id)}>
        <span className="cd-org__avatar" aria-hidden="true">{initialsOf(n.name)}</span>
        <div className="cd-org__who">
          <Link className="cd-org__name" to={`${pageUrl(DIRECTORY)}?person=${encodeURIComponent(n.id)}`} tabIndex={-1}><Mark text={n.name} q={q} /></Link>
          <span className="cd-org__sub">{n.designation}{n.designation && n.department ? " · " : ""}{n.department}</span>
          {n.loop && <span className="cd-org__loop">Reporting loop: this person's manager reports back to them</span>}
        </div>
        <span className="cd-org__count" title="Direct reports">{n.count} {n.count === 1 ? "report" : "reports"}</span>
        {kids.length > 0 && <button type="button" className="cd-org__toggle" tabIndex={-1} aria-label={`${isOpen ? "Collapse" : "Expand"} ${n.name}`} onClick={() => toggle(n.id)}><span aria-hidden="true">{isOpen ? "−" : "+"}</span></button>}
      </div>
      {kids.length > 0 && (
        <ul role="group" className={`cd-org__kids${isOpen ? "" : " is-collapsed"}`}>
          {kids.map((k) => <Node key={k.id} n={k} open={open} toggle={toggle} line={line} hits={hits} q={q} focusId={focusId} setFocus={setFocus} parentId={n.id} />)}
        </ul>
      )}
    </li>
  );
}

export default function OrgChart() {
  const { userId } = useSession();
  const tree = useData(() => orgChart(), []);
  const [open, setOpen] = useState(null);   // null: the default (levels 1 and 2)
  const [query, setQuery] = useState("");
  const [mine, setMine] = useState(false);
  const [focusId, setFocus] = useState(null);
  const root = useRef(null);
  const q = query.trim().toLowerCase();
  const base = open ?? initialOpen(tree.roots);
  const line = useMemo(() => (mine ? orgLineOf(userId) : null), [mine, userId, tree]);
  const hits = useMemo(() => {
    const s = new Set();
    if (q) for (const [id, n] of tree.byId) if (n.name.toLowerCase().includes(q) && (!line || line.has(id))) s.add(id);
    return s;
  }, [q, tree, line]);
  // what is open: the chosen set, plus the way to every match, plus the whole line when "only my line" is on
  const shown = useMemo(() => {
    const s = new Set(base);
    for (const id of hits) for (const a of orgPathTo(id).slice(0, -1)) s.add(a);
    if (line) for (const id of line) s.add(id);
    return s;
  }, [base, hits, line]);
  const toggle = (id) => setOpen((cur) => { const s = new Set(cur ?? shown); s.has(id) ? s.delete(id) : s.add(id); return s; });
  const visible = () => [...root.current.querySelectorAll('[role="treeitem"]')].filter((el) => !el.closest(".is-collapsed"));
  const focusEl = (el) => { if (el) { el.focus(); setFocus(el.dataset.id); } };
  const onKey = (e) => {
    const el = e.target.closest?.('[role="treeitem"]');
    if (!el || e.target !== el) return;
    const list = visible(), i = list.indexOf(el), id = el.dataset.id;
    const hasKids = el.hasAttribute("aria-expanded"), isOpen = el.getAttribute("aria-expanded") === "true";
    if (e.key === "ArrowDown") { e.preventDefault(); focusEl(list[i + 1]); }
    else if (e.key === "ArrowUp") { e.preventDefault(); focusEl(list[i - 1]); }
    else if (e.key === "Home") { e.preventDefault(); focusEl(list[0]); }
    else if (e.key === "End") { e.preventDefault(); focusEl(list[list.length - 1]); }
    else if (e.key === "ArrowRight") { e.preventDefault(); if (hasKids && !isOpen) toggle(id); else if (hasKids) focusEl(list[i + 1]); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); if (hasKids && isOpen) toggle(id); else if (el.dataset.parent) focusEl(root.current.querySelector(`[role="treeitem"][data-id="${el.dataset.parent}"]`)); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (hasKids) toggle(id); }
  };
  const first = focusId ?? tree.roots[0]?.id;
  const roots = tree.roots.filter((r) => !line || line.has(r.id));

  return (
    <OwnPage page={ORG_CHART} title="Org chart">
      <PageHeader title="Org chart" subtitle="Who reports to whom."
        actions={<><button type="button" className="ds-btn cd-noprint" id="org-expand" onClick={() => setOpen(allIds(tree.roots))}>Expand all</button>
          <button type="button" className="ds-btn cd-noprint" id="org-collapse" onClick={() => setOpen(new Set())}>Collapse all</button></>} />
      <div className="cd-panel">
        <div className="cd-bar cd-noprint">
          <FilterSearch label="Find a person" value={query} onChange={setQuery} placeholder="Name" />
          <Switch id="org-mine" label="Show only my line" checked={mine} onChange={setMine} />
          {q && <p className="cd-note" id="org-found" role="status">{hits.size ? `${hits.size} ${hits.size === 1 ? "match" : "matches"}` : "No results"}</p>}
        </div>
        {tree.hidden > 0 && <p className="cd-note">{tree.hidden} {tree.hidden === 1 ? "person is" : "people are"} more than 12 levels down and not drawn.</p>}
        {roots.length ? (
          <ul role="tree" aria-label="Org chart" className="cd-org" id="org-tree" ref={root} onKeyDown={onKey}>
            {roots.map((r) => <Node key={r.id} n={r} open={shown} toggle={toggle} line={line} hits={hits} q={q} focusId={first} setFocus={setFocus} parentId={null} />)}
          </ul>
        ) : <p className="cd-note">No one to show.</p>}
      </div>
    </OwnPage>
  );
}