// data/it-desk/common.js (POLISH-2, step B): who is who, finding a request, moving it one step and its audit line
// Part of data/it-desk.js, which lists the whole and exports it: import from there, not from here.

import { getUser, getAllUsers } from "../store.js";
import { hasPermission } from "../../config/roles.js";
import { pushTimeline, writeItBox } from "../it-store.js";
import { isSensitive, canMove, STATUSES } from "../it-rules.js";

export const IT_WAITING_KIND = "itApprovals";   // the waiting kind the inbox, bell, sidebar and Admin dashboard will count (screens round)

export const copy = (v) => JSON.parse(JSON.stringify(v));

/** @returns {import("../types.js").Fail} */
export const fail = (error, field) => (field ? { ok: false, error, field } : { ok: false, error });

export const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";

const officeDay = (now) => new Date(now + 330 * 60000).toISOString().slice(0, 10);

export const active = (id) => { const u = id ? getUser(String(id)) : null; return u && u.status !== "inactive" ? u : null; };

export const can = (u, p) => Boolean(u) && u.status !== "inactive" && hasPermission(u, p);

export const isIT = (u) => can(u, "it:requests-handle") && u.role === "it";

export const isApprover = (u) => can(u, "it:approve") && u.role !== "it";

export const sees = (u, r) => Boolean(u) && (isIT(u) || isApprover(u) || r.requesterId === u.id);

export const findReq = (b, id) => b.requests.find((r) => r.id === id) ?? null;

export const subjectOf = (r) => (r.subjectPersonId ? getUser(r.subjectPersonId) : null);

export const sensitiveNow = (r) => isSensitive(r.type, subjectOf(r)?.role);

export const worked = (r, id) => { r.workedBy = [...new Set([...(r.workedBy ?? []), id])]; };

export const nameOf = (id) => getUser(id)?.name ?? id;

// IT2 (break-glass): the active Admins. Exactly one means that Admin may approve what is about or raised by themself, with a written reason.
export const adminCount = () => getAllUsers().filter((u) => u.role === "admin" && u.status !== "inactive").length;

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const showDate = (iso) => `${Number(iso.slice(8))} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;

// One status move, checked against TRANSITIONS, with its timeline entry.
export function move(b, r, to, actorId, note, now) {
  if (!canMove(r.status, to)) return `This request is ${STATUSES[r.status]?.label.toLowerCase() ?? r.status}: it can't become ${STATUSES[to]?.label.toLowerCase() ?? to}.`;
  pushTimeline(b, r.id, actorId, "status", `${r.status} -> ${to}${note ? `: ${note}` : ""}`, now);
  r.status = to;
  return null;
}

export function save(b) { return writeItBox(b); }

export const audit = (actorId, kind, r, extra = "") => ({ actorId, userId: r.subjectPersonId ?? null, kind, detail: `${r.id} (${r.type})${extra ? `: ${extra}` : ""}` });