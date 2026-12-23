// data/reports-pl1.js (PL1, 2026-12-20): the Policy Library's two catalog reports (data/reports.js appends them; docs/policies.md). Both for
// policies:manage, both read through data/policies.js with the viewer, so its rules hold: counts per policy, never anyone's name, never a policy's words.
import { ackRowsFor, versionRowsFor, POLICY_AREAS } from "./policies.js";
import { getUser } from "./store.js";
import { localDay } from "./approvers.js";

const col = (key, label, type = "text") => ({ key, label, type });
const areaFilter = { key: "area", label: "Area", type: "select", options: [{ value: "", label: "Every area" }, ...POLICY_AREAS.map((a) => ({ value: a, label: a }))] };

export const PL1_DEFS = [
  { id: "policy-ack-status", title: "Policy Library acknowledgement status", group: "Documents", permission: "policies:manage",   // RT4a: the title (the id is kept)
    about: "Each published policy: how many people it applies to, how many have acknowledged its current version, how many only an older version, and how many not yet. Counts only.",
    columns: [col("policy", "Policy"), col("area", "Area"), col("version", "Version", "number"), col("from", "In effect from", "date"), col("audience", "Applies to", "number"),
      col("acknowledged", "Acknowledged", "number"), col("newVersion", "Older version only", "number"), col("pending", "Not yet", "number")],
    filters: [areaFilter],
    run: (f, v) => ackRowsFor(v.id).filter((r) => !f.area || r.area === f.area)
      .map((r) => ({ policy: r.title, area: r.area, version: r.version, from: r.effectiveFrom, audience: r.audience, acknowledged: r.acknowledged, newVersion: r.newVersion, pending: r.pending })) },
  { id: "policy-versions", title: "Policy versions", group: "Documents", permission: "policies:manage",
    about: "Every version of every policy: the one in use, the replaced ones and any next version still in draft, with who published it and when.",
    columns: [col("policy", "Policy"), col("area", "Area"), col("version", "Version", "number"), col("state", "State"), col("from", "In effect from", "date"), col("by", "Published by"), col("on", "Published on", "date")],
    filters: [areaFilter],
    run: (f, v) => versionRowsFor(v.id).filter((r) => !f.area || r.area === f.area)
      .map((r) => ({ policy: r.title, area: r.area, version: r.version, state: r.state, from: r.effectiveFrom, by: r.publishedBy ? getUser(r.publishedBy)?.name ?? r.publishedBy : "", on: r.publishedAt ? localDay(r.publishedAt) : "" })) },
];