import { writeAudit } from "./audit.js";
import { getEmploymentState } from "./employees.js";
import { dayNo, isoOfDay, officeNow } from "./geo.js";
import { can } from "./rbac.js";

export const TASK_LIMITS = Object.freeze({ title: 120, notes: 1000, description: 2000, note: 500, open: 500 });
export const PRIORITIES = ["low", "normal", "high", "urgent"];
export const PERSONAL_STATUSES = ["pending", "in-progress", "done"];
export const WORK_STATUSES = ["pending", "in-progress", "done", "cancelled"];
const OPEN_STATUSES = new Set(["pending", "in-progress"]);
const ASSIGNEE_MOVES = {
  pending: ["in-progress", "done"],
  "in-progress": ["pending", "done"],
  done: [],
  cancelled: [],
};

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});

function checkVersion(expected, actual) {
  if (expected === undefined || expected === null) return null;
  if (Number(expected) !== Number(actual)) {
    return fail("This record was updated by someone else. Refresh and try again.", "version", 409, "stale-version");
  }
  return null;
}

function cleanText(value, max, label, required = false) {
  const s = String(value ?? "").replace(/\r\n?/g, "\n").trim();
  if (/[<>]/.test(s)) return { error: `${label} can't contain < or >.` };
  if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(s)) {
    return { error: `${label} has characters that cannot be saved.` };
  }
  if (required && !s) return { error: `Enter ${label.toLowerCase()}.` };
  if (s.length > max) return { error: `${label} can be at most ${max} characters.` };
  return { value: s };
}

function addDaysIso(iso, days) {
  return isoOfDay(dayNo(iso) + days);
}

function saneDueDate(iso, today) {
  if (typeof iso !== "string" || dayNo(iso) === null) return false;
  return iso >= "2000-01-01" && iso <= addDaysIso(today, 3650);
}

async function openTaskCountForPerson(tx, personId) {
  const row = (
    await tx.query(
      `SELECT COUNT(*)::int AS cnt
       FROM tasks
       WHERE status IN ('pending', 'in-progress')
         AND ((kind = 'personal' AND owner_id = $1) OR (kind = 'work' AND assignee_id = $1))`,
      [personId]
    )
  ).rows[0];
  return row.cnt;
}

async function activeManagerId(tx, userId) {
  const row = (await tx.query("SELECT reporting_manager_id FROM users WHERE id = $1", [userId])).rows[0];
  if (!row?.reporting_manager_id) return null;
  const mgr = (await tx.query("SELECT id, status FROM users WHERE id = $1", [row.reporting_manager_id])).rows[0];
  return mgr && mgr.status !== "inactive" && mgr.id !== userId ? mgr.id : null;
}

async function defaultReportToId(tx, assigneeId) {
  const mgr = await activeManagerId(tx, assigneeId);
  if (mgr) return mgr;
  const fallback = (
    await tx.query(
      `SELECT id FROM users
       WHERE status <> 'inactive' AND id <> $1 AND role IN ('hr', 'admin')
       ORDER BY CASE WHEN role = 'hr' THEN 0 ELSE 1 END, id ASC
       LIMIT 1`,
      [assigneeId]
    )
  ).rows[0];
  return fallback ? fallback.id : assigneeId;
}

async function assigneeProblem(tx, personId, today) {
  const person = (await tx.query("SELECT id, name, status FROM users WHERE id = $1", [personId])).rows[0];
  if (!person || person.status === "inactive") return "That person is inactive or does not exist.";
  const empState = await getEmploymentState(tx, person.id, today);
  if (empState === "before") return `${person.name} hasn't joined yet.`;
  if (empState === "after") return `${person.name} has left.`;
  return null;
}

function formatComment(row) {
  return {
    id: Number(row.id),
    taskId: row.task_id,
    actorId: row.actor_id,
    kind: row.entry_kind,
    note: row.body ?? "",
    at: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
  };
}

function formatTask(row, today, timeline = undefined) {
  const open = OPEN_STATUSES.has(row.status);
  const dueDate = row.due_date ?? null;
  const tomorrow = addDaysIso(today, 1);
  const overdue = Boolean(dueDate) && open && dueDate < today;
  const dueSoon = Boolean(dueDate) && open && (dueDate === today || dueDate === tomorrow);

  const base = {
    id: row.id,
    kind: row.kind,
    title: row.title,
    status: row.status,
    priority: row.priority,
    dueDate,
    overdue,
    dueSoon,
    createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : String(row.created_at),
    doneAt: row.done_at ? (row.done_at instanceof Date ? row.done_at.toISOString() : String(row.done_at)) : null,
    version: Number(row.version),
  };

  if (row.kind === "personal") {
    return {
      ...base,
      ownerId: row.owner_id,
      notes: row.description ?? "",
    };
  }

  return {
    ...base,
    description: row.description ?? "",
    assigneeId: row.assignee_id,
    assignerId: row.assigner_id,
    reportToId: row.report_to_id,
    startedAt: row.started_at ? (row.started_at instanceof Date ? row.started_at.toISOString() : String(row.started_at)) : null,
    cancelledAt: row.cancelled_at ? (row.cancelled_at instanceof Date ? row.cancelled_at.toISOString() : String(row.cancelled_at)) : null,
    ...(timeline !== undefined ? { timeline: timeline.map(formatComment) } : {}),
  };
}

function canReadWorkRow(row, viewerId, viewerPerms, assigneeMgrId) {
  if (row.assignee_id === viewerId || row.assigner_id === viewerId || row.report_to_id === viewerId) return true;
  if (can(viewerPerms, "tasks:view-all")) return true;
  return can(viewerPerms, "tasks:view-team") && assigneeMgrId === viewerId;
}

// ---------- reads ----------

export async function listTasks(
  db,
  { viewerId, viewerPerms, kind = null, scope = "mine", status = null, priority = null, personId = null, now = Date.now() }
) {
  const today = officeNow(now).date;
  const includePersonal = !kind || kind === "personal";
  const includeWork = !kind || kind === "work";

  const personal = [];
  if (includePersonal && scope === "mine" && can(viewerPerms, "tasks:own")) {
    const pClauses = ["kind = 'personal'", "owner_id = $1"];
    const pParams = [viewerId];
    if (status) {
      pParams.push(status);
      pClauses.push(`status = $${pParams.length}`);
    }
    if (priority) {
      pParams.push(priority);
      pClauses.push(`priority = $${pParams.length}`);
    }
    const pRows = (
      await db.query(
        `SELECT * FROM tasks WHERE ${pClauses.join(" AND ")} ORDER BY COALESCE(due_date, '9999-12-31') ASC, id ASC`,
        pParams
      )
    ).rows;
    for (const r of pRows) personal.push(formatTask(r, today));
  }

  const work = [];
  if (includeWork && can(viewerPerms, "tasks:own")) {
    const wClauses = ["t.kind = 'work'"];
    const wParams = [];
    if (status) {
      wParams.push(status);
      wClauses.push(`t.status = $${wParams.length}`);
    }
    if (priority) {
      wParams.push(priority);
      wClauses.push(`t.priority = $${wParams.length}`);
    }
    if (personId) {
      wParams.push(personId);
      wClauses.push(`t.assignee_id = $${wParams.length}`);
    }

    const rows = (
      await db.query(
        `SELECT t.*, u.reporting_manager_id AS assignee_mgr_id
         FROM tasks t
         LEFT JOIN users u ON u.id = t.assignee_id
         WHERE ${wClauses.join(" AND ")}
         ORDER BY t.due_date ASC, t.id ASC`,
        wParams
      )
    ).rows;

    for (const r of rows) {
      if (!canReadWorkRow(r, viewerId, viewerPerms, r.assignee_mgr_id)) continue;
      let matchScope = false;
      if (scope === "mine") matchScope = r.assignee_id === viewerId;
      else if (scope === "by-me") matchScope = r.assigner_id === viewerId;
      else if (scope === "report") matchScope = r.report_to_id === viewerId;
      else if (scope === "team") {
        matchScope = can(viewerPerms, "tasks:view-team") && r.assignee_id !== viewerId && r.assignee_mgr_id === viewerId;
      } else if (scope === "all") {
        matchScope = can(viewerPerms, "tasks:view-all");
      } else if (scope === "any") {
        matchScope = true;
      }
      if (!matchScope) continue;
      work.push(formatTask(r, today));
    }
  }

  return { ok: true, record: { personal, work, tasks: [...personal, ...work] } };
}

export async function getTask(db, { viewerId, viewerPerms, taskId, now = Date.now() }) {
  const today = officeNow(now).date;
  const row = (
    await db.query(
      `SELECT t.*, u.reporting_manager_id AS assignee_mgr_id
       FROM tasks t
       LEFT JOIN users u ON u.id = t.assignee_id
       WHERE t.id = $1`,
      [taskId]
    )
  ).rows[0];
  if (!row) return fail("Task not found.", null, 404);

  if (row.kind === "personal") {
    if (row.owner_id !== viewerId) return fail("Task not found.", null, 404);
    return { ok: true, record: formatTask(row, today) };
  }

  if (!canReadWorkRow(row, viewerId, viewerPerms, row.assignee_mgr_id)) {
    return fail("Task not found.", null, 404);
  }
  const comments = (
    await db.query("SELECT * FROM task_comments WHERE task_id = $1 ORDER BY id ASC", [row.id])
  ).rows;
  return { ok: true, record: formatTask(row, today, comments) };
}

// ---------- personal tasks writes ----------

export async function createTask(db, { actorId, actorPerms, fields = {}, now = Date.now() }) {
  const kind = String(fields.kind ?? (fields.assigneeId ? "work" : "personal")).trim().toLowerCase();
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  if (kind === "personal") {
    const titleRes = cleanText(fields.title, TASK_LIMITS.title, "The title", true);
    if (titleRes.error) return fail(titleRes.error, "title");
    const notesRes = cleanText(fields.notes ?? fields.description ?? "", TASK_LIMITS.notes, "The notes", false);
    if (notesRes.error) return fail(notesRes.error, "notes");
    let dueDate = null;
    if (fields.dueDate !== undefined && fields.dueDate !== null && fields.dueDate !== "") {
      if (!saneDueDate(fields.dueDate, today)) return fail("Choose a real due date.", "dueDate");
      dueDate = fields.dueDate;
    }
    const priority = fields.priority ?? "normal";
    if (!PRIORITIES.includes(priority)) return fail("Choose a priority.", "priority");

    return db.transaction(async (tx) => {
      if ((await openTaskCountForPerson(tx, actorId)) >= TASK_LIMITS.open) {
        return fail(`You can have at most ${TASK_LIMITS.open} open tasks.`);
      }
      const seq = (await tx.query("SELECT nextval('tasks_personal_seq') AS n")).rows[0].n;
      const id = `PT-${seq}`;
      await tx.query(
        `INSERT INTO tasks
           (id, kind, title, description, owner_id, status, priority, due_date, version, created_at, updated_at)
         VALUES ($1, 'personal', $2, $3, $4, 'pending', $5, $6, 1, $7, $7)`,
        [id, titleRes.value, notesRes.value, actorId, priority, dueDate, nowIso]
      );
      await writeAudit(tx, {
        actorId,
        userId: actorId,
        kind: "task-personal",
        detail: "A personal task was added.",
        meta: { taskId: id },
        now,
      });
      const saved = (await tx.query("SELECT * FROM tasks WHERE id = $1", [id])).rows[0];
      return { ok: true, record: formatTask(saved, today) };
    });
  }

  if (kind !== "work") return fail("Task kind must be personal or work.", "kind");

  const titleRes = cleanText(fields.title, TASK_LIMITS.title, "The title", true);
  if (titleRes.error) return fail(titleRes.error, "title");
  const descRes = cleanText(fields.description ?? "", TASK_LIMITS.description, "The description", false);
  if (descRes.error) return fail(descRes.error, "description");
  if (!saneDueDate(fields.dueDate, today)) return fail("Choose a real due date.", "dueDate");
  if (fields.dueDate < today) return fail("The due date can't be in the past.", "dueDate");
  const priority = fields.priority ?? "normal";
  if (!PRIORITIES.includes(priority)) return fail("Choose a priority.", "priority");

  const assigneeId = fields.assigneeId ? String(fields.assigneeId).trim() : actorId;
  const viewAll = can(actorPerms, "tasks:view-all");
  const canAssignPerm = can(actorPerms, "tasks:assign");

  return db.transaction(async (tx) => {
    if (assigneeId !== actorId) {
      if (!canAssignPerm) return fail("You don't have permission to assign tasks to others.", "assigneeId", 403);
      if (!viewAll) {
        const mgrId = await activeManagerId(tx, assigneeId);
        if (mgrId !== actorId) {
          return fail("You can only assign work tasks to yourself or your direct reports.", "assigneeId", 403);
        }
      }
    }

    const bad = await assigneeProblem(tx, assigneeId, today);
    if (bad) return fail(bad, "assigneeId");

    if ((await openTaskCountForPerson(tx, assigneeId)) >= TASK_LIMITS.open) {
      return fail(`${assigneeId === actorId ? "You have" : "They have"} ${TASK_LIMITS.open} open tasks already.`, "assigneeId");
    }

    const reportToId = fields.reportToId ? String(fields.reportToId).trim() : await defaultReportToId(tx, assigneeId);
    const repProb = await assigneeProblem(tx, reportToId, today);
    if (repProb) return fail("Choose an active person for who this reports to.", "reportToId");

    const seq = (await tx.query("SELECT nextval('tasks_work_seq') AS n")).rows[0].n;
    const id = `WT-${seq}`;
    await tx.query(
      `INSERT INTO tasks
         (id, kind, title, description, assignee_id, assigner_id, report_to_id, status, priority, due_date, version, created_at, updated_at)
       VALUES ($1, 'work', $2, $3, $4, $5, $6, 'pending', $7, $8, 1, $9, $9)`,
      [id, titleRes.value, descRes.value, assigneeId, actorId, reportToId, priority, fields.dueDate, nowIso]
    );
    await tx.query(
      `INSERT INTO task_comments (task_id, actor_id, entry_kind, body, created_at)
       VALUES ($1, $2, 'created', '', $3)`,
      [id, actorId, nowIso]
    );
    if (assigneeId !== actorId) {
      await tx.query(
        `INSERT INTO task_comments (task_id, actor_id, entry_kind, body, created_at)
         VALUES ($1, $2, 'assigned', $3, $4)`,
        [id, actorId, assigneeId, nowIso]
      );
    }

    await writeAudit(tx, {
      actorId,
      userId: assigneeId,
      kind: "task-assigned",
      detail: `${id} assigned to ${assigneeId}`,
      meta: { taskId: id, assigneeId },
      now,
    });

    const saved = (await tx.query("SELECT * FROM tasks WHERE id = $1", [id])).rows[0];
    const timeline = (await tx.query("SELECT * FROM task_comments WHERE task_id = $1 ORDER BY id ASC", [id])).rows;
    return { ok: true, record: formatTask(saved, today, timeline) };
  });
}

export async function updateTask(
  db,
  { actorId, actorPerms, taskId, changes = {}, expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const row = (
      await tx.query(
        `SELECT t.*, u.reporting_manager_id AS assignee_mgr_id
         FROM tasks t
         LEFT JOIN users u ON u.id = t.assignee_id
         WHERE t.id = $1 FOR UPDATE OF t`,
        [taskId]
      )
    ).rows[0];
    if (!row) return fail("Task not found.", null, 404);

    if (row.kind === "personal") {
      if (row.owner_id !== actorId) return fail("Task not found.", null, 404);
      const vErr = checkVersion(expectedVersion, row.version);
      if (vErr) return vErr;

      let nextTitle = row.title;
      if ("title" in changes) {
        const r = cleanText(changes.title, TASK_LIMITS.title, "The title", true);
        if (r.error) return fail(r.error, "title");
        nextTitle = r.value;
      }
      let nextNotes = row.description;
      if ("notes" in changes || "description" in changes) {
        const r = cleanText(changes.notes ?? changes.description ?? "", TASK_LIMITS.notes, "The notes", false);
        if (r.error) return fail(r.error, "notes");
        nextNotes = r.value;
      }
      let nextDue = row.due_date;
      if ("dueDate" in changes) {
        if (changes.dueDate && !saneDueDate(changes.dueDate, today)) return fail("Choose a real due date.", "dueDate");
        nextDue = changes.dueDate || null;
      }
      let nextPriority = row.priority;
      if ("priority" in changes) {
        if (!PRIORITIES.includes(changes.priority)) return fail("Choose a priority.", "priority");
        nextPriority = changes.priority;
      }
      let nextStatus = row.status;
      let nextDoneAt = row.done_at;
      if ("status" in changes) {
        if (!PERSONAL_STATUSES.includes(changes.status)) return fail("Choose a status.", "status");
        if (OPEN_STATUSES.has(changes.status) && !OPEN_STATUSES.has(row.status)) {
          if ((await openTaskCountForPerson(tx, actorId)) >= TASK_LIMITS.open) {
            return fail(`You can have at most ${TASK_LIMITS.open} open tasks.`);
          }
        }
        nextStatus = changes.status;
        nextDoneAt = nextStatus === "done" ? (row.done_at ?? nowIso) : null;
      }

      await tx.query(
        `UPDATE tasks
         SET title = $1, description = $2, due_date = $3, priority = $4, status = $5, done_at = $6, version = version + 1, updated_at = $7
         WHERE id = $8`,
        [nextTitle, nextNotes, nextDue, nextPriority, nextStatus, nextDoneAt, nowIso, row.id]
      );
      const updated = (await tx.query("SELECT * FROM tasks WHERE id = $1", [row.id])).rows[0];
      return { ok: true, record: formatTask(updated, today) };
    }

    if (!canReadWorkRow(row, actorId, actorPerms, row.assignee_mgr_id)) {
      return fail("Task not found.", null, 404);
    }
    if (row.assigner_id !== actorId) {
      return fail("Only whoever assigned a task can edit its details.", null, 403);
    }
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (!OPEN_STATUSES.has(row.status)) {
      return fail("A finished or cancelled task cannot be edited: reopen it first.", "status", 409);
    }

    const allowed = ["title", "description", "dueDate", "priority", "reportToId", "version"];
    const extra = Object.keys(changes ?? {}).find((k) => !allowed.includes(k));
    if (extra) return fail(`"${extra}" cannot be changed here.`, extra);

    let nextTitle = row.title;
    if ("title" in changes) {
      const r = cleanText(changes.title, TASK_LIMITS.title, "The title", true);
      if (r.error) return fail(r.error, "title");
      nextTitle = r.value;
    }
    let nextDesc = row.description;
    if ("description" in changes) {
      const r = cleanText(changes.description, TASK_LIMITS.description, "The description", false);
      if (r.error) return fail(r.error, "description");
      nextDesc = r.value;
    }
    let nextDue = row.due_date;
    if ("dueDate" in changes) {
      if (!saneDueDate(changes.dueDate, today)) return fail("Choose a real due date.", "dueDate");
      nextDue = changes.dueDate;
    }
    let nextPriority = row.priority;
    if ("priority" in changes) {
      if (!PRIORITIES.includes(changes.priority)) return fail("Choose a priority.", "priority");
      nextPriority = changes.priority;
    }
    let nextReportTo = row.report_to_id;
    if ("reportToId" in changes) {
      const repProb = await assigneeProblem(tx, changes.reportToId, today);
      if (repProb) return fail("Choose an active person for who this reports to.", "reportToId");
      nextReportTo = changes.reportToId;
    }

    await tx.query(
      `UPDATE tasks
       SET title = $1, description = $2, due_date = $3, priority = $4, report_to_id = $5, version = version + 1, updated_at = $6
       WHERE id = $7`,
      [nextTitle, nextDesc, nextDue, nextPriority, nextReportTo, nowIso, row.id]
    );
    await tx.query(
      `INSERT INTO task_comments (task_id, actor_id, entry_kind, body, created_at)
       VALUES ($1, $2, 'edited', 'updated task fields', $3)`,
      [row.id, actorId, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: row.assignee_id,
      kind: "task-changed",
      detail: `${row.id} edited`,
      meta: { taskId: row.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM tasks WHERE id = $1", [row.id])).rows[0];
    const timeline = (await tx.query("SELECT * FROM task_comments WHERE task_id = $1 ORDER BY id ASC", [row.id])).rows;
    return { ok: true, record: formatTask(updated, today, timeline) };
  });
}

export async function deletePersonalTask(db, { actorId, taskId }) {
  return db.transaction(async (tx) => {
    const row = (await tx.query("SELECT id, kind, owner_id FROM tasks WHERE id = $1 FOR UPDATE", [taskId])).rows[0];
    if (!row || row.kind !== "personal" || row.owner_id !== actorId) {
      return fail("Task not found.", null, 404);
    }
    await tx.query("DELETE FROM tasks WHERE id = $1", [row.id]);
    await writeAudit(tx, {
      actorId,
      userId: actorId,
      kind: "task-personal-deleted",
      detail: "A personal task was deleted.",
      meta: { taskId: row.id },
      now: Date.now(),
    });
    return { ok: true, record: { id: row.id, deleted: true } };
  });
}

export async function setWorkTaskStatus(
  db,
  { actorId, actorPerms, taskId, status, note = "", expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();
  const noteRes = cleanText(note, TASK_LIMITS.note, "The note", false);
  if (noteRes.error) return fail(noteRes.error, "note");

  return db.transaction(async (tx) => {
    const row = (
      await tx.query(
        `SELECT t.*, u.reporting_manager_id AS assignee_mgr_id
         FROM tasks t LEFT JOIN users u ON u.id = t.assignee_id WHERE t.id = $1 FOR UPDATE OF t`,
        [taskId]
      )
    ).rows[0];
    if (!row || row.kind !== "work" || !canReadWorkRow(row, actorId, actorPerms, row.assignee_mgr_id)) {
      return fail("Task not found.", null, 404);
    }
    if (row.assignee_id !== actorId) {
      return fail("Only the assigned person can change its status.", null, 403);
    }
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (!WORK_STATUSES.includes(status) || status === "cancelled") {
      return fail("Choose a status (pending, in-progress, or done).", "status");
    }
    if (row.status === status) {
      const timeline = (await tx.query("SELECT * FROM task_comments WHERE task_id = $1 ORDER BY id ASC", [row.id])).rows;
      return { ok: true, idempotent: true, record: formatTask(row, today, timeline) };
    }
    if (!ASSIGNEE_MOVES[row.status].includes(status)) {
      return fail(
        row.status === "done" || row.status === "cancelled"
          ? `A ${row.status} task must be reopened by whoever assigned it.`
          : `Task cannot move from ${row.status} to ${status}.`,
        "status",
        409
      );
    }

    const nextStarted = status === "in-progress" ? row.started_at ?? nowIso : row.started_at;
    const nextDone = status === "done" ? nowIso : row.done_at;
    await tx.query(
      `UPDATE tasks SET status = $1, started_at = $2, done_at = $3, version = version + 1, updated_at = $4 WHERE id = $5`,
      [status, nextStarted, nextDone, nowIso, row.id]
    );
    await tx.query(
      `INSERT INTO task_comments (task_id, actor_id, entry_kind, body, created_at)
       VALUES ($1, $2, 'status', $3, $4)`,
      [row.id, actorId, `${row.status} -> ${status}${noteRes.value ? `: ${noteRes.value}` : ""}`, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: row.assignee_id,
      kind: "task-status",
      detail: `${row.id}: ${row.status} -> ${status}`,
      meta: { taskId: row.id, from: row.status, to: status },
      now,
    });

    const updated = (await tx.query("SELECT * FROM tasks WHERE id = $1", [row.id])).rows[0];
    const timeline = (await tx.query("SELECT * FROM task_comments WHERE task_id = $1 ORDER BY id ASC", [row.id])).rows;
    return { ok: true, record: formatTask(updated, today, timeline) };
  });
}

export async function reassignWorkTask(
  db,
  { actorId, actorPerms, taskId, assigneeId, note = "", expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();
  const noteRes = cleanText(note, TASK_LIMITS.note, "The note", false);
  if (noteRes.error) return fail(noteRes.error, "note");
  const viewAll = can(actorPerms, "tasks:view-all");
  const canAssignPerm = can(actorPerms, "tasks:assign");

  return db.transaction(async (tx) => {
    const row = (
      await tx.query(
        `SELECT t.*, u.reporting_manager_id AS assignee_mgr_id
         FROM tasks t LEFT JOIN users u ON u.id = t.assignee_id WHERE t.id = $1 FOR UPDATE OF t`,
        [taskId]
      )
    ).rows[0];
    if (!row || row.kind !== "work" || !canReadWorkRow(row, actorId, actorPerms, row.assignee_mgr_id)) {
      return fail("Task not found.", null, 404);
    }
    if (row.assigner_id !== actorId) {
      return fail("Only whoever assigned a task can reassign it.", null, 403);
    }
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (!OPEN_STATUSES.has(row.status)) {
      return fail("A finished or cancelled task cannot be reassigned: reopen it first.", "status", 409);
    }
    if (assigneeId !== actorId) {
      if (!canAssignPerm) return fail("You don't have permission to assign tasks to others.", "assigneeId", 403);
      if (!viewAll) {
        const mgrId = await activeManagerId(tx, assigneeId);
        if (mgrId !== actorId) return fail("You can only reassign this task to yourself or a direct report.", "assigneeId", 403);
      }
    }
    if (assigneeId === row.assignee_id) {
      return fail("It is already assigned to them.", "assigneeId");
    }
    const bad = await assigneeProblem(tx, assigneeId, today);
    if (bad) return fail(bad, "assigneeId");
    if ((await openTaskCountForPerson(tx, assigneeId)) >= TASK_LIMITS.open) {
      return fail(`They already have ${TASK_LIMITS.open} open tasks.`, "assigneeId");
    }

    await tx.query(
      `UPDATE tasks
       SET assignee_id = $1, status = 'pending', started_at = NULL, version = version + 1, updated_at = $2
       WHERE id = $3`,
      [assigneeId, nowIso, row.id]
    );
    await tx.query(
      `INSERT INTO task_comments (task_id, actor_id, entry_kind, body, created_at)
       VALUES ($1, $2, 'reassigned', $3, $4)`,
      [row.id, actorId, `${row.assignee_id} -> ${assigneeId}${noteRes.value ? `: ${noteRes.value}` : ""}`, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: assigneeId,
      kind: "task-reassigned",
      detail: `${row.id}: ${row.assignee_id} -> ${assigneeId}`,
      meta: { taskId: row.id, from: row.assignee_id, to: assigneeId },
      now,
    });

    const updated = (await tx.query("SELECT * FROM tasks WHERE id = $1", [row.id])).rows[0];
    const timeline = (await tx.query("SELECT * FROM task_comments WHERE task_id = $1 ORDER BY id ASC", [row.id])).rows;
    return { ok: true, record: formatTask(updated, today, timeline) };
  });
}

export async function cancelWorkTask(
  db,
  { actorId, actorPerms, taskId, reason = "", expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();
  const reasonRes = cleanText(reason, TASK_LIMITS.note, "The reason", false);
  if (reasonRes.error) return fail(reasonRes.error, "reason");

  return db.transaction(async (tx) => {
    const row = (
      await tx.query(
        `SELECT t.*, u.reporting_manager_id AS assignee_mgr_id
         FROM tasks t LEFT JOIN users u ON u.id = t.assignee_id WHERE t.id = $1 FOR UPDATE OF t`,
        [taskId]
      )
    ).rows[0];
    if (!row || row.kind !== "work" || !canReadWorkRow(row, actorId, actorPerms, row.assignee_mgr_id)) {
      return fail("Task not found.", null, 404);
    }
    if (row.assigner_id !== actorId) return fail("Only whoever assigned a task cancels it.", null, 403);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (row.status === "cancelled") {
      const timeline = (await tx.query("SELECT * FROM task_comments WHERE task_id = $1 ORDER BY id ASC", [row.id])).rows;
      return { ok: true, idempotent: true, record: formatTask(row, today, timeline) };
    }
    if (!OPEN_STATUSES.has(row.status)) {
      return fail("Only an open task can be cancelled.", "status", 409);
    }

    await tx.query(
      "UPDATE tasks SET status = 'cancelled', cancelled_at = $1, version = version + 1, updated_at = $1 WHERE id = $2",
      [nowIso, row.id]
    );
    await tx.query(
      `INSERT INTO task_comments (task_id, actor_id, entry_kind, body, created_at)
       VALUES ($1, $2, 'cancelled', $3, $4)`,
      [row.id, actorId, reasonRes.value, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: row.assignee_id,
      kind: "task-cancelled",
      detail: `${row.id} cancelled`,
      meta: { taskId: row.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM tasks WHERE id = $1", [row.id])).rows[0];
    const timeline = (await tx.query("SELECT * FROM task_comments WHERE task_id = $1 ORDER BY id ASC", [row.id])).rows;
    return { ok: true, record: formatTask(updated, today, timeline) };
  });
}

export async function reopenWorkTask(
  db,
  { actorId, actorPerms, taskId, reason, expectedVersion = undefined, now = Date.now() }
) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();
  const reasonRes = cleanText(reason, TASK_LIMITS.note, "The reason", true);
  if (reasonRes.error) return fail(reasonRes.error, "reason");

  return db.transaction(async (tx) => {
    const row = (
      await tx.query(
        `SELECT t.*, u.reporting_manager_id AS assignee_mgr_id
         FROM tasks t LEFT JOIN users u ON u.id = t.assignee_id WHERE t.id = $1 FOR UPDATE OF t`,
        [taskId]
      )
    ).rows[0];
    if (!row || row.kind !== "work" || !canReadWorkRow(row, actorId, actorPerms, row.assignee_mgr_id)) {
      return fail("Task not found.", null, 404);
    }
    if (row.assigner_id !== actorId) return fail("Only whoever assigned a task reopens it.", null, 403);
    const vErr = checkVersion(expectedVersion, row.version);
    if (vErr) return vErr;
    if (OPEN_STATUSES.has(row.status)) {
      return fail("Task is open already.", "status", 409);
    }
    const bad = await assigneeProblem(tx, row.assignee_id, today);
    if (bad) return fail(`${bad} Reassign it instead.`, "assigneeId");
    if ((await openTaskCountForPerson(tx, row.assignee_id)) >= TASK_LIMITS.open) {
      return fail(`They already have ${TASK_LIMITS.open} open tasks.`, "assigneeId");
    }

    await tx.query(
      `UPDATE tasks
       SET status = 'pending', started_at = NULL, done_at = NULL, cancelled_at = NULL, version = version + 1, updated_at = $1
       WHERE id = $2`,
      [nowIso, row.id]
    );
    await tx.query(
      `INSERT INTO task_comments (task_id, actor_id, entry_kind, body, created_at)
       VALUES ($1, $2, 'reopened', $3, $4)`,
      [row.id, actorId, `${row.status} -> pending: ${reasonRes.value}`, nowIso]
    );
    await writeAudit(tx, {
      actorId,
      userId: row.assignee_id,
      kind: "task-reopened",
      detail: `${row.id} reopened`,
      meta: { taskId: row.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM tasks WHERE id = $1", [row.id])).rows[0];
    const timeline = (await tx.query("SELECT * FROM task_comments WHERE task_id = $1 ORDER BY id ASC", [row.id])).rows;
    return { ok: true, record: formatTask(updated, today, timeline) };
  });
}

export async function addWorkComment(
  db,
  { actorId, actorPerms, taskId, note, now = Date.now() }
) {
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();
  const noteRes = cleanText(note, TASK_LIMITS.note, "The comment", true);
  if (noteRes.error) return fail(noteRes.error, "note");

  return db.transaction(async (tx) => {
    const row = (
      await tx.query(
        `SELECT t.*, u.reporting_manager_id AS assignee_mgr_id
         FROM tasks t LEFT JOIN users u ON u.id = t.assignee_id WHERE t.id = $1 FOR UPDATE OF t`,
        [taskId]
      )
    ).rows[0];
    if (!row || row.kind !== "work" || !canReadWorkRow(row, actorId, actorPerms, row.assignee_mgr_id)) {
      return fail("Task not found.", null, 404);
    }
    if (![row.assignee_id, row.assigner_id, row.report_to_id].includes(actorId)) {
      return fail("You can read this task but not comment on it.", null, 403);
    }

    await tx.query(
      `INSERT INTO task_comments (task_id, actor_id, entry_kind, body, created_at)
       VALUES ($1, $2, 'comment', $3, $4)`,
      [row.id, actorId, noteRes.value, nowIso]
    );
    await tx.query("UPDATE tasks SET version = version + 1, updated_at = $1 WHERE id = $2", [nowIso, row.id]);
    await writeAudit(tx, {
      actorId,
      userId: row.assignee_id,
      kind: "task-commented",
      detail: `${row.id} comment added`,
      meta: { taskId: row.id },
      now,
    });

    const updated = (await tx.query("SELECT * FROM tasks WHERE id = $1", [row.id])).rows[0];
    const timeline = (await tx.query("SELECT * FROM task_comments WHERE task_id = $1 ORDER BY id ASC", [row.id])).rows;
    return { ok: true, record: formatTask(updated, today, timeline) };
  });
}