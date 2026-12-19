// Report catalog (AD1): the Admin's page at /pages/system/report-catalog.html (settings:edit). Every report the engine has, who can run it
// today, when its settings last changed, and three switches: on or off for everyone, recommended, and the label a group is shown with. It can't
// change a report's permission or scope (those are in code). Data: data/report-catalog.js, which checks again.
import { useState } from "react";
import { catalogFor, catalogGroups, setReportEnabled, setReportRecommended, renameGroup, mayManageCatalog, MAX_LABEL } from "../../../assets/js/data/report-catalog.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { localDay } from "../../../assets/js/data/approvers.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { Field, Input, Switch } from "../components/Form.jsx";
import Table from "../components/Table.jsx";
import { useToast } from "../ui/Toast.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { REPORT_CATALOG } from "../routes.js";
import "../design/ad1.css";

const whoWords = (w) => [w.everyone ? `${w.roles.join(", ")}: ${w.everyone} ${w.everyone === 1 ? "person" : "people"}, over everyone` : "", w.team ? `${w.team} ${w.team === 1 ? "manager" : "managers"} over their team` : ""].filter(Boolean).join(" · ") || "Nobody";

function GroupNames({ userId, groups, done }) {
  const [draft, setDraft] = useState({});
  return (
    <Card id="cat-groups" title="Group names" meta="The heading each group has on the Reports page">
      <ul className="al-groups">
        {groups.map((g) => {
          const value = draft[g.group] ?? g.label;
          return (
            <li key={g.group}>
              <form className="al-group" data-group={g.group} onSubmit={(e) => { e.preventDefault(); if (done(renameGroup(userId, g.group, value), `Group name saved.`)) setDraft(({ [g.group]: _, ...rest }) => rest); }}>
                <Field id={`cat-g-${g.group.replace(/[^A-Za-z0-9]+/g, "-")}`} label={g.renamed ? `${g.group} (renamed)` : g.group}>{/* FT1: ids from group names with spaces */}
                  <Input id={`cat-g-${g.group.replace(/[^A-Za-z0-9]+/g, "-")}`} value={value} maxLength={MAX_LABEL} onChange={(e) => setDraft({ ...draft, [g.group]: e.target.value })} />
                </Field>
                <button type="submit" className="ds-btn" disabled={value === g.label}>Save</button>
              </form>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

function Content() {
  const { userId } = useSession();
  const toast = useToast();
  const rows = useData(() => catalogFor(userId) ?? [], [userId]);
  const groups = useData(() => catalogGroups(userId) ?? [], [userId]);
  const done = (r, message) => { if (!r.ok) { toast(r.error, "error"); return false; } if (r.changed) toast(message, "success"); bump(); return true; };
  const columns = [
    { key: "title", label: "Report", sort: (r) => r.title, render: (r) => <span className="al-report"><strong>{r.title}</strong><span>{r.about}</span><code className="al-code" title="The permission that owns it">{r.permission}</code></span> },
    { key: "enabled", label: "Shown", sort: (r) => (r.enabled ? 1 : 0), render: (r) => <Switch id={`cat-on-${r.id}`} label={<><span className="al-sr">{r.title}: </span>{r.enabled ? "On" : "Off"}</>} checked={r.enabled} onChange={(v) => done(setReportEnabled(userId, r.id, v), v ? `${r.title} is on.` : `${r.title} is off for everyone.`)} /> },
    { key: "recommended", label: "Recommended", sort: (r) => (r.recommended ? 1 : 0), render: (r) => <button type="button" className="al-star" id={`cat-star-${r.id}`} aria-pressed={String(r.recommended)} aria-label={`Recommended: ${r.title}`} onClick={() => done(setReportRecommended(userId, r.id, !r.recommended), r.recommended ? "No longer recommended." : "Marked recommended.")}><span aria-hidden="true">{r.recommended ? "★" : "☆"}</span></button> },
    { key: "group", label: "Group", sort: (r) => r.groupLabel, render: (r) => <Pill>{r.groupLabel}</Pill> },
    { key: "who", label: "Who can run it today", sort: (r) => r.who.people, render: (r) => <span data-who={r.id}>{whoWords(r.who)}</span> },
    { key: "changed", label: "Last changed", sort: (r) => r.lastChanged?.at ?? "", render: (r) => (r.lastChanged ? `${formatDay(localDay(r.lastChanged.at), true)}, ${r.lastChanged.by}` : "Never") },
  ];
  return (
    <div className="al-page">
      <PageHeader title="Report catalog" subtitle="Which reports are shown, and what their groups are called" back={null} />
      <p className="al-note" id="cat-note">A report turned off leaves the Reports page and the search, and can't be run, for everyone. Who may run a report, and over whom, is set in the code: this page can't widen it.</p>
      <GroupNames userId={userId} groups={groups} done={done} />
      <Table title={`${rows.length} reports`} columns={columns} rows={rows} pageSize={10} filter="Find a report" tableId="cat-table" rowProps={(r) => ({ "data-report": r.id, "data-off": r.enabled ? undefined : "1" })} />
    </div>
  );
}

export default function ReportCatalog() {
  const { userId } = useSession();
  return <OwnPage page={REPORT_CATALOG} title="Report catalog" allowed={mayManageCatalog(userId)}><Content /></OwnPage>;
}