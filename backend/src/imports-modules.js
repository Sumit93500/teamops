import crypto from "node:crypto";
import { writeAudit } from "./audit.js";
import { recomputeDay } from "./attendance.js";
import { decryptSecret, encryptSecret, resolveEncryptionKey } from "./crypto.js";
import { getEmploymentState } from "./employees.js";
import { DAY_MINUTES, dayNo, OFFICE_OFFSET_MIN, officeNow, toMin } from "./geo.js";
import { getLeaveBalances, getLeavePolicy, setLeaveOpening, tenureBand } from "./leave.js";
import { getPlaceSettings } from "./places.js";
import { ASSET_CATEGORIES, assignAsset, createAsset, TAG_PATTERN, toBigIntPaise } from "./assets.js";
import { assignSeat, createLicence } from "./licences.js";
import { createItem, MAX_QTY, recordOpeningBalance, STOCK_CATEGORIES, toHundredths } from "./stock.js";
import { toCsv } from "./csv.js";
import { writeXlsx } from "./xlsx.js";
import { sanitizeFileName } from "./files.js";
import { IMPORT_LIMITS, parseImportFile, readImportDate } from "./imports.js";
import { can } from "./rbac.js";

export const IMPORT_KIND_PERMS = Object.freeze({
  attendance: { formId: "attendance-corrections", permission: "import:attendance-corrections", label: "Attendance corrections" },
  "attendance-corrections": { formId: "attendance-corrections", permission: "import:attendance-corrections", label: "Attendance corrections" },
  leave: { formId: "leave-balances", permission: "import:leave-balances", label: "Leave balances" },
  "leave-balances": { formId: "leave-balances", permission: "import:leave-balances", label: "Leave balances" },
  assets: { formId: "assets", permission: "import:assets", label: "Assets" },
  licences: { formId: "licences", permission: "import:licences", label: "Licences" },
  "stock-opening": { formId: "stock-opening", permission: "import:stock-opening", label: "Stock opening balances" },
  stock: { formId: "stock-opening", permission: "import:stock-opening", label: "Stock opening balances" },
});

const fail = (error, field = null, httpStatus = 400, code = null, extra = {}) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
  ...extra,
});

const lower = (s) => String(s ?? "").trim().toLowerCase();
const cleanCell = (v) => String(v ?? "").replace(/^'(?=[=+\-@\t\r])/, "").trim();
const normHeader = (h) => cleanCell(h).toLowerCase().replace(/\s+/g, " ").replace(/\s*\*$/, "");
const sha256Hex = (v) => crypto.createHash("sha256").update(v).digest("hex");

const isTemplateRow = (cells) => {
  const first = cleanCell(cells.find((c) => cleanCell(c) !== "") ?? "");
  return first.toUpperCase() === "EXAMPLE" || first.startsWith("#");
};

const colLetter = (i) => {
  let s = "";
  for (let x = i + 1; x > 0; x = Math.floor((x - 1) / 26)) s = String.fromCharCode(65 + ((x - 1) % 26)) + s;
  return s;
};

export function readImportTime(text) {
  const s = String(text ?? "").trim().toLowerCase().replace(/\./g, ":");
  const m = /^(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm)?$/.exec(s);
  if (!m) return null;
  let h = Number(m[1]);
  const min = Number(m[2]);
  if (m[3]) {
    if (h < 1 || h > 12) return null;
    h = (h % 12) + (m[3] === "pm" ? 12 : 0);
  }
  return h <= 23 && min <= 59 ? `${String(h).padStart(2, "0")}:${String(min).padStart(2, "0")}` : null;
}

function officeHhmmToUtcIso(dateIso, hhmm) {
  const mins = toMin(hhmm);
  const utcDayMs = Date.parse(`${dateIso}T00:00:00Z`);
  return new Date(utcDayMs + (mins - OFFICE_OFFSET_MIN) * 60_000).toISOString();
}

function readRupeeAmount(text) {
  const s = String(text ?? "").replace(/₹|rs\.?|inr/gi, "").replace(/[\s,]/g, "");
  return /^\d+(?:\.\d{1,2})?$/.test(s) ? s : null;
}

function buildPeopleIndex(userRows) {
  const map = new Map();
  const byId = new Map();
  for (const u of userRows) {
    byId.set(u.id, u);
    for (const k of [u.id, u.employee_code, u.email]) {
      if (k) map.set(lower(k), u);
    }
  }
  return { byKey: map, byId };
}

function matchColumns(columns, headerCells) {
  const byHdr = new Map(columns.map((c) => [normHeader(c.header), c]));
  const problems = [];
  const index = {};
  headerCells.forEach((rawH, i) => {
    const key = normHeader(rawH);
    if (!key) return;
    const col = byHdr.get(key);
    if (!col) {
      problems.push(`Column ${colLetter(i)} ("${cleanCell(rawH)}") does not belong to this import.`);
      return;
    }
    if (col.key in index) {
      problems.push(`Column "${col.header}" appears twice.`);
      return;
    }
    index[col.key] = i;
  });
  const missing = columns.filter((c) => c.required && !(c.key in index)).map((c) => `"${c.header}"`);
  if (missing.length) problems.push(`Missing required column(s): ${missing.join(", ")}.`);
  return problems.length ? { ok: false, error: problems[0], problems } : { ok: true, index };
}

function extractRawCells(parsed, columns) {
  const data = parsed.records.filter((r) => !isTemplateRow(r.cells));
  const head = data[0];
  if (!head) return fail("The file has no header row.", "file", 400, "no-header");
  const hdr = matchColumns(columns, head.cells);
  if (!hdr.ok) {
    return fail(hdr.error, "file", 400, "headers", {
      problems: hdr.problems.map((message) => ({ row: head.row, column: null, message, reason: "header" })),
    });
  }
  const rows = data.slice(1);
  if (!rows.length) return fail("The file has headers but no rows to import.", "file", 400, "no-rows");
  if (rows.length > IMPORT_LIMITS.rows) {
    return fail(`At most ${IMPORT_LIMITS.rows} rows can be imported at once.`, "file", 400, "too-many-rows");
  }
  return { ok: true, index: hdr.index, rows };
}

function checkCsvInjectionOnRow(columns, index, rec, formulaSet) {
  const errors = [];
  const warnings = [];
  const rawByKey = {};

  for (const c of columns) {
    const ci = index[c.key];
    const rawStr = ci !== undefined ? String(rec.cells[ci] ?? "") : "";
    const trimmedStart = rawStr.trimStart();
    if (ci !== undefined && formulaSet.has(`${rec.row}:${ci}`)) {
      errors.push({ column: c.header, message: "a formula: type the value itself", reason: "formula" });
      continue;
    }
    if (/^[=@-]/.test(trimmedStart) || (trimmedStart.startsWith("+") && !/^\+[0-9 ()-]+$/.test(trimmedStart))) {
      warnings.push({
        column: c.header,
        message: "Cell starts with =, +, - or @ and is treated as plain text.",
        flag: "csv-injection",
      });
    }
    const cleaned = cleanCell(rawStr);
    if (cleaned.length > IMPORT_LIMITS.cell) {
      errors.push({ column: c.header, message: `longer than ${IMPORT_LIMITS.cell} characters`, reason: "too long" });
      continue;
    }
    rawByKey[c.key] = cleaned;
  }
  return { rawByKey, errors, warnings };
}

// ---------- Form 1: Attendance ----------

const ATT_ACTION_ALIASES = {
  "late-arrival": "late-arrival",
  "late arrival": "late-arrival",
  "wrong-in": "wrong-in",
  "wrong check-in": "wrong-in",
  "wrong-out": "wrong-out",
  "wrong check-out": "wrong-out",
  "missed-check-in": "missed-check-in",
  "missed check-in": "missed-check-in",
  "missed-check-out": "missed-check-out",
  "missed check-out": "missed-check-out",
  "add-session": "missed-check-in",
  "add session": "missed-check-in",
};

const ATT_COLUMNS = [
  { key: "employee", header: "Employee", required: true },
  { key: "date", header: "Date", required: true },
  { key: "action", header: "What to correct", required: true },
  { key: "time", header: "Correct time", required: true },
  { key: "outTime", header: "Check-out time", required: false },
  { key: "session", header: "Session", required: false },
  { key: "reason", header: "Reason", required: true },
];

async function checkAttendanceImport(tx, parsed, { actorId, now }) {
  const ext = extractRawCells(parsed, ATT_COLUMNS);
  if (!ext.ok) return ext;

  const today = officeNow(now).date;
  const settings = await getPlaceSettings(tx);
  const users = (await tx.query("SELECT id, name, email, employee_code, status, joining_date, employment_type FROM users")).rows;
  const people = buildPeopleIndex(users);
  const formulaSet = new Set((parsed.formulas ?? []).map((f) => `${f.row}:${f.col}`));
  const seenKey = new Set();

  // Track cumulative virtual sessions per person|date across rows in this file to catch intra-file overlaps & max sessions.
  const virtualDays = new Map();

  const loadDaySessions = async (userId, date) => {
    const k = `${userId}|${date}`;
    if (virtualDays.has(k)) return virtualDays.get(k);
    const dayRow = (await tx.query("SELECT id FROM attendance_days WHERE user_id = $1 AND work_date = $2", [userId, date])).rows[0];
    const sessions = dayRow
      ? (await tx.query("SELECT seq, in_hhmm, out_hhmm FROM attendance_sessions WHERE day_id = $1 ORDER BY seq ASC", [dayRow.id])).rows
          .map((s) => ({ seq: Number(s.seq), inMin: toMin(s.in_hhmm), outMin: s.out_hhmm ? toMin(s.out_hhmm) : null }))
      : [];
    const pending = (
      await tx.query("SELECT id FROM attendance_corrections WHERE user_id = $1 AND work_date = $2 AND status = 'pending' LIMIT 1", [userId, date])
    ).rows[0];
    const state = { sessions, hasPending: Boolean(pending) };
    virtualDays.set(k, state);
    return state;
  };

  const outRows = [];
  for (const rec of ext.rows) {
    const { rawByKey: raw, errors, warnings } = checkCsvInjectionOnRow(ATT_COLUMNS, ext.index, rec, formulaSet);

    const emp = raw.employee ? people.byKey.get(lower(raw.employee)) : null;
    if (!raw.employee) errors.push({ column: "Employee", message: "required", reason: "required" });
    else if (!emp) errors.push({ column: "Employee", message: "no employee matches this ID, code or email", reason: "unknown employee" });
    else if (emp.id === actorId) errors.push({ column: "Employee", message: "you cannot import attendance for yourself", reason: "self" });
    else if (emp.status === "inactive") errors.push({ column: "Employee", message: `${emp.name} is inactive`, reason: "inactive" });

    let dateIso = null;
    if (!raw.date) errors.push({ column: "Date", message: "required", reason: "required" });
    else {
      dateIso = readImportDate(raw.date);
      if (!dateIso) errors.push({ column: "Date", message: "not a valid date", reason: "not a date" });
      else if (dateIso > today) errors.push({ column: "Date", message: "cannot be in the future", reason: "future date" });
    }

    const action = raw.action ? ATT_ACTION_ALIASES[lower(raw.action)] ?? null : null;
    if (!raw.action) errors.push({ column: "What to correct", message: "required", reason: "required" });
    else if (!action) errors.push({ column: "What to correct", message: "use Late arrival, Missed check-in, Missed check-out, Wrong check-in or Wrong check-out", reason: "unknown issue" });

    const timeHhmm = raw.time ? readImportTime(raw.time) : null;
    if (!raw.time) errors.push({ column: "Correct time", message: "required", reason: "required" });
    else if (!timeHhmm) errors.push({ column: "Correct time", message: "write time as HH:MM (e.g. 09:30 or 18:15)", reason: "not a time" });

    let outTimeHhmm = null;
    if (raw.outTime) {
      outTimeHhmm = readImportTime(raw.outTime);
      if (!outTimeHhmm) errors.push({ column: "Check-out time", message: "write time as HH:MM", reason: "not a time" });
    }

    let reqSeq = null;
    if (raw.session) {
      const n = Number(raw.session);
      if (!Number.isInteger(n) || n < 1) errors.push({ column: "Session", message: "must be a positive integer", reason: "invalid session" });
      else reqSeq = n;
    }

    if (!raw.reason) errors.push({ column: "Reason", message: "required", reason: "required" });
    else if (raw.reason.length < 3 || raw.reason.length > 200 || /[<>]/.test(raw.reason)) {
      errors.push({ column: "Reason", message: "must be 3 to 200 characters without < or >", reason: "invalid reason" });
    }

    if (emp && dateIso && action) {
      const dedupeKey = `${emp.id}|${dateIso}|${action}|${reqSeq ?? ""}|${timeHhmm ?? ""}`;
      if (seenKey.has(dedupeKey)) {
        errors.push({ column: "Date", message: "duplicate row for the same employee and day", reason: "duplicate" });
      }
      seenKey.add(dedupeKey);
    }

    let resolvedPayload = null;
    if (errors.length === 0 && emp && dateIso && action && timeHhmm) {
      const empState = await getEmploymentState(tx, emp.id, dateIso);
      if (empState !== "during") {
        errors.push({
          column: "Date",
          message: empState === "before" ? "before employee's joining date" : "after employee's leaving date",
          reason: "outside employment",
        });
      } else {
        const dayState = await loadDaySessions(emp.id, dateIso);
        if (dayState.hasPending) {
          errors.push({ column: "Date", message: "a correction request is already pending for this day", reason: "pending correction" });
        } else {
          const tMin = toMin(timeHhmm);
          const outMinOpt = outTimeHhmm ? toMin(outTimeHhmm) : null;
          if (dateIso === today && (tMin > officeNow(now).minutes || (outMinOpt !== null && outMinOpt > officeNow(now).minutes))) {
            errors.push({ column: "Correct time", message: "cannot be later than current office time today", reason: "future time" });
          } else if (action === "missed-check-in") {
            if (dayState.sessions.length >= settings.maxSessions) {
              errors.push({ column: "Date", message: `already has ${settings.maxSessions} sessions (day maximum)`, reason: "max-sessions" });
            } else {
              const endM = outMinOpt ?? DAY_MINUTES;
              if (outMinOpt !== null && outMinOpt <= tMin) {
                errors.push({ column: "Check-out time", message: "check-out must be after check-in", reason: "order" });
              } else {
                const clash = dayState.sessions.find((s) => tMin < (s.outMin ?? DAY_MINUTES) && s.inMin < endM);
                if (clash) {
                  errors.push({ column: "Correct time", message: `overlaps existing session ${clash.seq}`, reason: "overlap" });
                } else {
                  const nextSeq = dayState.sessions.length + 1;
                  dayState.sessions.push({ seq: nextSeq, inMin: tMin, outMin: outMinOpt });
                  resolvedPayload = {
                    userId: emp.id,
                    date: dateIso,
                    action,
                    targetSeq: nextSeq,
                    inHhmm: timeHhmm,
                    outHhmm: outTimeHhmm,
                    reason: raw.reason,
                  };
                }
              }
            }
          } else if (action === "missed-check-out") {
            const target = reqSeq
              ? dayState.sessions.find((s) => s.seq === reqSeq)
              : dayState.sessions.find((s) => s.outMin === null);
            if (!target) {
              errors.push({ column: "What to correct", message: "no open session found on this day to close", reason: "no-open-session" });
            } else if (target.outMin !== null) {
              errors.push({ column: "Date", message: "session already has a check-out and will not be overwritten", reason: "already closed" });
            } else if (tMin <= target.inMin) {
              errors.push({ column: "Correct time", message: "check-out must be after check-in", reason: "order" });
            } else {
              const clash = dayState.sessions.find((s) => s.seq !== target.seq && target.inMin < (s.outMin ?? DAY_MINUTES) && s.inMin < tMin);
              if (clash) {
                errors.push({ column: "Correct time", message: `overlaps session ${clash.seq}`, reason: "overlap" });
              } else {
                target.outMin = tMin;
                resolvedPayload = {
                  userId: emp.id,
                  date: dateIso,
                  action,
                  targetSeq: target.seq,
                  inHhmm: null,
                  outHhmm: timeHhmm,
                  reason: raw.reason,
                };
              }
            }
          } else {
            // late-arrival / wrong-in / wrong-out
            const target = dayState.sessions.find((s) => s.seq === (reqSeq ?? 1));
            if (!target) {
              errors.push({ column: "Date", message: "no existing session found on this day", reason: "no-session" });
            } else {
              const newInMin = action === "wrong-out" ? target.inMin : tMin;
              const newOutMin = action === "wrong-out" ? tMin : target.outMin;
              if (newOutMin !== null && newOutMin <= newInMin) {
                errors.push({ column: "Correct time", message: "check-out must be after check-in", reason: "order" });
              } else {
                const endM = newOutMin ?? DAY_MINUTES;
                const clash = dayState.sessions.find((s) => s.seq !== target.seq && newInMin < (s.outMin ?? DAY_MINUTES) && s.inMin < endM);
                if (clash) {
                  errors.push({ column: "Correct time", message: `overlaps session ${clash.seq}`, reason: "overlap" });
                } else {
                  target.inMin = newInMin;
                  target.outMin = newOutMin;
                  resolvedPayload = {
                    userId: emp.id,
                    date: dateIso,
                    action,
                    targetSeq: target.seq,
                    inHhmm: action === "wrong-out" ? null : timeHhmm,
                    outHhmm: action === "wrong-out" ? timeHhmm : null,
                    reason: raw.reason,
                  };
                }
              }
            }
          }
        }
      }
    }

    const status = errors.length > 0 ? "error" : warnings.length > 0 ? "warning" : "ok";
    outRows.push({ row: rec.row, status, errors, warnings, values: errors.length === 0 ? resolvedPayload : null });
  }

  return { ok: true, rows: outRows };
}

async function applyAttendanceCommitRow(tx, { actorId, v, now, nowIso, today }) {
  const empState = await getEmploymentState(tx, v.userId, v.date);
  if (empState !== "during") {
    throw new Error(`Employee ${v.userId} is not employed on ${v.date}.`);
  }
  const pending = (
    await tx.query("SELECT id FROM attendance_corrections WHERE user_id = $1 AND work_date = $2 AND status = 'pending' LIMIT 1", [v.userId, v.date])
  ).rows[0];
  if (pending) throw new Error(`Pending correction exists on ${v.userId} for ${v.date}.`);

  await tx.query(
    `INSERT INTO attendance_days (user_id, work_date, shift_start, shift_end, grace_minutes, break_minutes, created_at, updated_at)
     VALUES ($1, $2, '09:30', '18:30', 15, 0, $3, $3)
     ON CONFLICT (user_id, work_date) DO NOTHING`,
    [v.userId, v.date, nowIso]
  );
  const dayRow = (await tx.query("SELECT * FROM attendance_days WHERE user_id = $1 AND work_date = $2 FOR UPDATE", [v.userId, v.date])).rows[0];
  const allSessions = (await tx.query("SELECT * FROM attendance_sessions WHERE day_id = $1 ORDER BY seq ASC FOR UPDATE", [dayRow.id])).rows;
  const settings = await getPlaceSettings(tx);

  let oldIn = null;
  let oldOut = null;
  let finalIn = null;
  let finalOut = null;

  if (v.action === "missed-check-in") {
    if (allSessions.length >= settings.maxSessions) {
      throw new Error(`Max sessions (${settings.maxSessions}) reached on ${v.date}.`);
    }
    const inM = toMin(v.inHhmm);
    const outM = v.outHhmm ? toMin(v.outHhmm) : null;
    const endM = outM ?? DAY_MINUTES;
    for (const s of allSessions) {
      const sIn = toMin(s.in_hhmm);
      const sEnd = s.out_hhmm ? toMin(s.out_hhmm) : DAY_MINUTES;
      if (inM < sEnd && sIn < endM) throw new Error(`Session overlap on ${v.date} with session ${s.seq}.`);
    }
    const seq = allSessions.length + 1;
    finalIn = v.inHhmm;
    finalOut = v.outHhmm ?? null;
    await tx.query(
      `INSERT INTO attendance_sessions
         (day_id, user_id, seq, in_at, out_at, in_hhmm, out_hhmm, place_type, place_ref, place_name, in_source, out_source, flags, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'office', 'head', 'Imported', 'manual', $8, '["corrected"]'::jsonb, $9)`,
      [dayRow.id, v.userId, seq, officeHhmmToUtcIso(v.date, finalIn), finalOut ? officeHhmmToUtcIso(v.date, finalOut) : null, finalIn, finalOut, finalOut ? "manual" : null, nowIso]
    );
  } else {
    const sess = allSessions.find((s) => Number(s.seq) === Number(v.targetSeq));
    if (!sess) throw new Error(`Session ${v.targetSeq} not found on ${v.date}.`);
    if (v.action === "missed-check-out" && sess.out_hhmm) {
      throw new Error(`Session ${sess.seq} on ${v.date} was already checked out.`);
    }
    oldIn = sess.in_hhmm;
    oldOut = sess.out_hhmm ?? null;
    finalIn = v.inHhmm ?? sess.in_hhmm;
    finalOut = v.outHhmm ?? sess.out_hhmm ?? null;
    const inM = toMin(finalIn);
    const outM = finalOut ? toMin(finalOut) : null;
    if (outM !== null && outM <= inM) throw new Error("Check-out must be after check-in.");
    const endM = outM ?? DAY_MINUTES;
    for (const o of allSessions) {
      if (Number(o.seq) === Number(sess.seq)) continue;
      const oIn = toMin(o.in_hhmm);
      const oEnd = o.out_hhmm ? toMin(o.out_hhmm) : DAY_MINUTES;
      if (inM < oEnd && oIn < endM) throw new Error(`Session overlap on ${v.date} with session ${o.seq}.`);
    }
    const flags = [...new Set([...(sess.flags ?? []), "corrected"])];
    await tx.query(
      `UPDATE attendance_sessions
       SET in_hhmm = $1, in_at = $2, out_hhmm = $3, out_at = $4, out_source = $5, flags = $6::jsonb
       WHERE id = $7`,
      [finalIn, officeHhmmToUtcIso(v.date, finalIn), finalOut, finalOut ? officeHhmmToUtcIso(v.date, finalOut) : null, sess.out_source ?? (finalOut ? "manual" : null), JSON.stringify(flags), sess.id]
    );
  }

  await recomputeDay(tx, dayRow.id, nowIso);
  const corrSeq = (await tx.query("SELECT nextval('attendance_corrections_seq') AS n")).rows[0].n;
  const corrId = `COR-${corrSeq}`;
  const history = [{ at: nowIso, byUserId: actorId, action: "imported", role: "hr", note: v.reason }];
  await tx.query(
    `INSERT INTO attendance_corrections
       (id, user_id, day_id, work_date, session_seq, kind, requested_in, requested_out, old_in, old_out,
        reason, status, stage, manager_id, approver_id, applied_on, note, history, version, created_at, updated_at)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'approved', 'done', $12, $12, $13, 'Imported', $14::jsonb, 1, $15, $15)`,
    [corrId, v.userId, dayRow.id, v.date, v.targetSeq, v.action, v.inHhmm, v.outHhmm, oldIn, oldOut, v.reason, actorId, today, JSON.stringify(history), nowIso]
  );
  await writeAudit(tx, {
    actorId,
    userId: v.userId,
    kind: "correction-imported",
    detail: `${corrId}: ${v.date} (${v.action})`,
    meta: { correctionId: corrId, workDate: v.date, kind: v.action },
    now,
  });
  return { id: corrId, userId: v.userId };
}

// ---------- Form 2: Leave Balances ----------

const LEAVE_COLUMNS = [
  { key: "employee", header: "Employee", required: true },
  { key: "type", header: "Leave type", required: true },
  { key: "days", header: "Days left", required: true },
  { key: "asOf", header: "As of", required: true },
];
const LEAVE_TYPE_ALIASES = { casual: "casual", "casual leave": "casual", sick: "sick", "sick leave": "sick", earned: "earned", "earned leave": "earned" };

async function checkLeaveImport(tx, parsed, { actorId, now }) {
  const ext = extractRawCells(parsed, LEAVE_COLUMNS);
  if (!ext.ok) return ext;

  const today = officeNow(now).date;
  const yearNow = Number(today.slice(0, 4));
  const polRes = await getLeavePolicy(tx);
  const bands = polRes.record.bands;
  const users = (await tx.query("SELECT id, name, email, employee_code, status, joining_date, employment_type FROM users")).rows;
  const people = buildPeopleIndex(users);
  const existing = (await tx.query("SELECT user_id, leave_type, year FROM leave_openings")).rows;
  const existingKeys = new Set(existing.map((o) => `${o.user_id}|${o.leave_type}|${o.year}`));
  const seenKeys = new Set();
  const formulaSet = new Set((parsed.formulas ?? []).map((f) => `${f.row}:${f.col}`));

  const outRows = [];
  for (const rec of ext.rows) {
    const { rawByKey: raw, errors, warnings } = checkCsvInjectionOnRow(LEAVE_COLUMNS, ext.index, rec, formulaSet);

    const emp = raw.employee ? people.byKey.get(lower(raw.employee)) : null;
    if (!raw.employee) errors.push({ column: "Employee", message: "required", reason: "required" });
    else if (!emp) errors.push({ column: "Employee", message: "no employee matches this ID, code or email", reason: "unknown employee" });
    else if (emp.id === actorId) errors.push({ column: "Employee", message: "your own leave balance cannot be imported by you", reason: "own balance" });
    else if (emp.status === "inactive") errors.push({ column: "Employee", message: `${emp.name} is inactive`, reason: "inactive" });

    const leaveType = raw.type ? LEAVE_TYPE_ALIASES[lower(raw.type)] ?? null : null;
    if (!raw.type) errors.push({ column: "Leave type", message: "required", reason: "required" });
    else if (!leaveType) errors.push({ column: "Leave type", message: "use Casual, Sick or Earned", reason: "unknown type" });

    let days = null;
    if (!raw.days) errors.push({ column: "Days left", message: "required", reason: "required" });
    else {
      const n = Number(raw.days);
      if (!/^\d+(?:\.\d+)?$/.test(raw.days) || !Number.isInteger(n * 2) || n < 0 || n > 365) {
        errors.push({ column: "Days left", message: "must be whole or half days from 0 to 365", reason: "not days" });
      } else {
        days = n;
      }
    }

    let asOf = null;
    if (!raw.asOf) errors.push({ column: "As of", message: "required", reason: "required" });
    else {
      asOf = readImportDate(raw.asOf);
      if (!asOf) errors.push({ column: "As of", message: "not a valid date", reason: "not a date" });
      else if (asOf > today) errors.push({ column: "As of", message: "cannot be in the future", reason: "future" });
      else if (Number(asOf.slice(0, 4)) !== yearNow) errors.push({ column: "As of", message: `must be in ${yearNow}`, reason: "wrong year" });
    }

    if (emp && leaveType && asOf) {
      const yr = Number(asOf.slice(0, 4));
      const key = `${emp.id}|${leaveType}|${yr}`;
      if (existingKeys.has(key)) {
        errors.push({ column: "Leave type", message: "opening balance is already imported for this person, type and year", reason: "already on record" });
      } else if (seenKeys.has(key)) {
        errors.push({ column: "Leave type", message: "duplicate opening in file for the same person and type", reason: "duplicate" });
      }
      seenKeys.add(key);

      if (errors.length === 0) {
        const empState = await getEmploymentState(tx, emp.id, asOf);
        if (empState !== "during") {
          errors.push({ column: "As of", message: empState === "before" ? "before employee joined" : "after employee left", reason: "outside employment" });
        } else {
          const band = tenureBand(emp, asOf);
          const pol = bands[band] ?? {};
          if (!pol[leaveType] || pol[leaveType].accrual === "none") {
            errors.push({ column: "Leave type", message: `${emp.name}'s band (${band}) does not accrue ${leaveType} leave`, reason: "not in band" });
          }
        }
      }
    }

    const status = errors.length > 0 ? "error" : warnings.length > 0 ? "warning" : "ok";
    outRows.push({
      row: rec.row,
      status,
      errors,
      warnings,
      values: errors.length === 0 ? { userId: emp.id, type: leaveType, days, asOf, year: Number(asOf.slice(0, 4)) } : null,
    });
  }
  return { ok: true, rows: outRows };
}

async function applyLeaveCommitRow(tx, { actorId, v, now }) {
  const existing = (
    await tx.query("SELECT 1 FROM leave_openings WHERE user_id = $1 AND leave_type = $2 AND year = $3 LIMIT 1", [v.userId, v.type, v.year])
  ).rows[0];
  if (existing) throw new Error(`Opening for ${v.userId} ${v.type} ${v.year} already exists.`);

  const cur = await getLeaveBalances(tx, { userId: v.userId, date: v.asOf, year: v.year });
  const t = cur?.record?.balances?.[v.type];
  if (!t || t.accrual === "none") throw new Error(`No leave entitlement for ${v.userId} (${v.type}).`);
  const adjust = Math.round((v.days - Number(t.balance ?? 0)) * 2) / 2;

  const res = await setLeaveOpening(tx, {
    actorId,
    userId: v.userId,
    type: v.type,
    year: v.year,
    asOf: v.asOf,
    adjust,
    carriedIn: 0,
    now,
  });
  if (!res.ok) throw new Error(res.error);
  return { id: `${v.userId}:${v.type}:${v.year}` };
}

// ---------- Form 3: Assets ----------

const ASSET_COLUMNS = [
  { key: "name", header: "Name", required: true },
  { key: "category", header: "Category", required: true },
  { key: "tag", header: "Tag", required: false },
  { key: "makeModel", header: "Make and model", required: false },
  { key: "serial", header: "Serial number", required: false },
  { key: "purchaseDate", header: "Purchase date", required: true },
  { key: "purchasePrice", header: "Purchase price", required: true },
  { key: "vendor", header: "Vendor", required: false },
  { key: "invoiceRef", header: "Invoice reference", required: false },
  { key: "warrantyUntil", header: "Warranty end", required: false },
  { key: "office", header: "Office", required: true },
  { key: "assignee", header: "Assigned to", required: false },
];

const resolveAssetCategory = (v) => {
  const s = lower(v).replace(/[\s_]+/g, "-");
  if (s === "access-card" || s === "access-cards") return { accessCard: true };
  for (const [k, def] of Object.entries(ASSET_CATEGORIES)) {
    if (k === s || lower(def.label) === lower(v)) return { key: k };
  }
  return null;
};

async function checkAssetsImport(tx, parsed, { now }) {
  const ext = extractRawCells(parsed, ASSET_COLUMNS);
  if (!ext.ok) return ext;

  const today = officeNow(now).date;
  const users = (await tx.query("SELECT id, name, email, employee_code, status, joining_date, employment_type FROM users")).rows;
  const people = buildPeopleIndex(users);
  const offices = (await tx.query("SELECT id, name FROM offices WHERE active = TRUE")).rows;
  const existingAssets = (await tx.query("SELECT tag, serial FROM assets")).rows;
  const usedTags = new Set(existingAssets.map((a) => lower(a.tag)).filter(Boolean));
  const usedSerials = new Set(existingAssets.map((a) => lower(a.serial)).filter(Boolean));
  const seenTags = new Set();
  const seenSerials = new Set();
  const formulaSet = new Set((parsed.formulas ?? []).map((f) => `${f.row}:${f.col}`));

  const outRows = [];
  for (const rec of ext.rows) {
    const { rawByKey: raw, errors, warnings } = checkCsvInjectionOnRow(ASSET_COLUMNS, ext.index, rec, formulaSet);

    if (!raw.name || raw.name.length < 2 || raw.name.length > 120 || /[<>]/.test(raw.name)) {
      errors.push({ column: "Name", message: "must be 2 to 120 characters without < or >", reason: "invalid name" });
    }

    const cat = raw.category ? resolveAssetCategory(raw.category) : null;
    if (!raw.category) errors.push({ column: "Category", message: "required", reason: "required" });
    else if (cat?.accessCard) errors.push({ column: "Category", message: "access cards are stock items, not fixed assets", reason: "access-card" });
    else if (!cat?.key) errors.push({ column: "Category", message: "unknown asset category", reason: "unknown category" });

    let tag = null;
    if (raw.tag) {
      tag = raw.tag.toUpperCase();
      if (!TAG_PATTERN.test(tag)) errors.push({ column: "Tag", message: "invalid tag format (3-20 alphanumeric/dash)", reason: "invalid tag" });
      else if (usedTags.has(lower(tag))) errors.push({ column: "Tag", message: "tag already exists", reason: "duplicate tag" });
      else if (seenTags.has(lower(tag))) errors.push({ column: "Tag", message: "duplicate tag in file", reason: "duplicate tag" });
      seenTags.add(lower(tag));
    }

    if (raw.serial) {
      if (raw.serial.length > 80 || /[<>]/.test(raw.serial)) {
        errors.push({ column: "Serial number", message: "invalid serial number", reason: "invalid serial" });
      } else if (usedSerials.has(lower(raw.serial))) {
        errors.push({ column: "Serial number", message: "serial number already exists", reason: "duplicate serial" });
      } else if (seenSerials.has(lower(raw.serial))) {
        errors.push({ column: "Serial number", message: "duplicate serial number in file", reason: "duplicate serial" });
      }
      seenSerials.add(lower(raw.serial));
    }

    let purchaseDate = null;
    if (!raw.purchaseDate) errors.push({ column: "Purchase date", message: "required", reason: "required" });
    else {
      purchaseDate = readImportDate(raw.purchaseDate);
      if (!purchaseDate || purchaseDate < "1990-01-01" || purchaseDate > today) {
        errors.push({ column: "Purchase date", message: "valid date not in the future required", reason: "invalid date" });
      }
    }

    let pricePaise = null;
    if (!raw.purchasePrice) errors.push({ column: "Purchase price", message: "required", reason: "required" });
    else {
      const cleaned = readRupeeAmount(raw.purchasePrice);
      const paise = cleaned !== null ? toBigIntPaise(cleaned) : null;
      if (paise === null) errors.push({ column: "Purchase price", message: "must be a valid rupee amount", reason: "not amount" });
      else pricePaise = paise.toString();
    }

    let warrantyUntil = null;
    if (raw.warrantyUntil) {
      warrantyUntil = readImportDate(raw.warrantyUntil);
      if (!warrantyUntil || warrantyUntil < "1990-01-01" || warrantyUntil > "2199-12-31") {
        errors.push({ column: "Warranty end", message: "not a valid date", reason: "invalid date" });
      } else if (purchaseDate && warrantyUntil < purchaseDate) {
        errors.push({ column: "Warranty end", message: "cannot be before purchase date", reason: "warranty before purchase" });
      }
    }

    const off = raw.office ? offices.find((o) => lower(o.name) === lower(raw.office) || lower(o.id) === lower(raw.office)) : null;
    if (!raw.office) errors.push({ column: "Office", message: "required", reason: "required" });
    else if (!off) errors.push({ column: "Office", message: `no active office called "${raw.office}"`, reason: "unknown office" });

    let assigneeId = null;
    if (raw.assignee) {
      const u = people.byKey.get(lower(raw.assignee));
      if (!u) errors.push({ column: "Assigned to", message: "no employee matches this ID, code or email", reason: "unknown assignee" });
      else if (u.status === "inactive") errors.push({ column: "Assigned to", message: `${u.name} is inactive`, reason: "inactive assignee" });
      else {
        const empState = await getEmploymentState(tx, u.id, purchaseDate ?? today);
        if (empState !== "during") errors.push({ column: "Assigned to", message: `${u.name} is not active on ${purchaseDate ?? today}`, reason: "inactive assignee" });
        else assigneeId = u.id;
      }
    }

    const status = errors.length > 0 ? "error" : warnings.length > 0 ? "warning" : "ok";
    outRows.push({
      row: rec.row,
      status,
      errors,
      warnings,
      values:
        errors.length === 0
          ? {
              name: raw.name,
              category: cat.key,
              tag: tag ?? "",
              makeModel: raw.makeModel ?? "",
              serial: raw.serial ?? "",
              purchaseDate,
              purchasePricePaise: Number(pricePaise),
              vendorName: raw.vendor ?? "",
              invoiceRef: raw.invoiceRef ?? "",
              warrantyUntil: warrantyUntil ?? "",
              locationId: off.id,
              assigneeId,
            }
          : null,
    });
  }
  return { ok: true, rows: outRows };
}

async function applyAssetCommitRow(tx, { actorId, actorPerms, v, now }) {
  const created = await createAsset(tx, { actorId, actorPerms, fields: v, now });
  if (!created.ok) throw new Error(created.error);
  if (v.assigneeId) {
    const issued = await assignAsset(tx, {
      actorId,
      actorPerms,
      assetId: created.record.id,
      personId: v.assigneeId,
      date: v.purchaseDate,
      condition: "good",
      notes: "Imported assignment",
      now,
    });
    if (!issued.ok) throw new Error(issued.error);
  }
  return { id: created.record.id };
}

// ---------- Form 4: Licences ----------

const LICENCE_COLUMNS = [
  { key: "software", header: "Software", required: true },
  { key: "vendor", header: "Vendor", required: false },
  { key: "seats", header: "Seats", required: true },
  { key: "cost", header: "Cost per year", required: false },
  { key: "renewal", header: "Renewal date", required: true },
  { key: "assignees", header: "Assigned to", required: false },
];

async function checkLicencesImport(tx, parsed, { now }) {
  const ext = extractRawCells(parsed, LICENCE_COLUMNS);
  if (!ext.ok) return ext;

  const today = officeNow(now).date;
  const users = (await tx.query("SELECT id, name, email, employee_code, status, joining_date, employment_type FROM users")).rows;
  const people = buildPeopleIndex(users);
  const existingSw = new Set(
    (await tx.query("SELECT software FROM licences WHERE status = 'active'")).rows.map((r) => lower(r.software))
  );
  const seenSw = new Set();
  const formulaSet = new Set((parsed.formulas ?? []).map((f) => `${f.row}:${f.col}`));

  const outRows = [];
  for (const rec of ext.rows) {
    const { rawByKey: raw, errors, warnings } = checkCsvInjectionOnRow(LICENCE_COLUMNS, ext.index, rec, formulaSet);

    if (!raw.software || raw.software.length < 2 || raw.software.length > 80 || /[<>]/.test(raw.software)) {
      errors.push({ column: "Software", message: "must be 2 to 80 characters without < or >", reason: "invalid software" });
    } else if (existingSw.has(lower(raw.software))) {
      errors.push({ column: "Software", message: "already has an active licence", reason: "already active" });
    } else if (seenSw.has(lower(raw.software))) {
      errors.push({ column: "Software", message: "duplicate software in file", reason: "duplicate" });
    }
    if (raw.software) seenSw.add(lower(raw.software));

    let seats = null;
    if (!raw.seats) errors.push({ column: "Seats", message: "required", reason: "required" });
    else {
      const s = raw.seats.replace(/,/g, "");
      if (!/^\d+$/.test(s) || Number(s) < 1 || Number(s) > 100_000) {
        errors.push({ column: "Seats", message: "must be whole number 1 to 100,000", reason: "invalid seats" });
      } else {
        seats = Number(s);
      }
    }

    let costPaise = 0;
    if (raw.cost) {
      const amt = readRupeeAmount(raw.cost);
      const p = amt !== null ? toBigIntPaise(amt) : null;
      if (p === null) errors.push({ column: "Cost per year", message: "must be valid rupees amount", reason: "not amount" });
      else costPaise = Number(p);
    }

    let renewal = null;
    if (!raw.renewal) errors.push({ column: "Renewal date", message: "required", reason: "required" });
    else {
      renewal = readImportDate(raw.renewal);
      if (!renewal || renewal < "1990-01-01" || renewal > "2100-12-31") {
        errors.push({ column: "Renewal date", message: "not a valid date", reason: "not a date" });
      } else if (renewal < today) {
        errors.push({ column: "Renewal date", message: "renewal date is already in the past", reason: "past renewal" });
      }
    }

    const assigneeIds = [];
    if (raw.assignees) {
      const parts = raw.assignees.split(/[;,]/).map((x) => x.trim()).filter(Boolean);
      const uniq = new Set();
      for (const token of parts) {
        const u = people.byKey.get(lower(token));
        if (!u) {
          errors.push({ column: "Assigned to", message: `no employee matches "${token}"`, reason: "unknown assignee" });
          break;
        }
        const st = await getEmploymentState(tx, u.id, today);
        if (u.status === "inactive" || st !== "during") {
          errors.push({ column: "Assigned to", message: `${u.name} is inactive or outside employment`, reason: "inactive assignee" });
          break;
        }
        if (!uniq.has(u.id)) {
          uniq.add(u.id);
          assigneeIds.push(u.id);
        }
      }
      if (seats !== null && assigneeIds.length > seats) {
        errors.push({ column: "Assigned to", message: `${assigneeIds.length} assignees exceed ${seats} seats`, reason: "over seat cap" });
      }
    }

    const status = errors.length > 0 ? "error" : warnings.length > 0 ? "warning" : "ok";
    outRows.push({
      row: rec.row,
      status,
      errors,
      warnings,
      values:
        errors.length === 0
          ? { software: raw.software, vendorName: raw.vendor ?? "", seats, costPerYearPaise: costPaise, renewalDate: renewal, assigneeIds }
          : null,
    });
  }
  return { ok: true, rows: outRows };
}

async function applyLicenceCommitRow(tx, { actorId, actorPerms, v, now }) {
  const created = await createLicence(tx, {
    actorId,
    actorPerms,
    fields: {
      software: v.software,
      vendorName: v.vendorName,
      seats: v.seats,
      costPerYearPaise: v.costPerYearPaise,
      renewalDate: v.renewalDate,
    },
    now,
  });
  if (!created.ok) throw new Error(created.error);
  for (const personId of v.assigneeIds) {
    const s = await assignSeat(tx, { actorId, licenceId: created.record.id, personId, notes: "Imported seat", now });
    if (!s.ok) throw new Error(s.error);
  }
  return { id: created.record.id };
}

// ---------- Form 5: Stock Opening ----------

const STOCK_COLUMNS = [
  { key: "item", header: "Item", required: true },
  { key: "location", header: "Location", required: false },
  { key: "category", header: "Category", required: false },
  { key: "itemKind", header: "Item kind", required: false },
  { key: "unit", header: "Unit", required: false },
  { key: "reorderLevel", header: "Reorder level", required: false },
  { key: "quantity", header: "Opening quantity", required: true },
  { key: "asOf", header: "As of", required: true },
  { key: "reference", header: "Reference", required: false },
];

async function checkStockImport(tx, parsed, { now }) {
  const ext = extractRawCells(parsed, STOCK_COLUMNS);
  if (!ext.ok) return ext;

  const today = officeNow(now).date;
  const items = (await tx.query("SELECT id, name, category, item_kind, unit, active FROM stock_items")).rows;
  const itemByName = new Map(items.map((i) => [lower(i.name), i]));
  const locs = (await tx.query("SELECT id, name, active FROM stock_locations WHERE active = TRUE ORDER BY created_at ASC, id ASC")).rows;
  const defaultLoc = locs[0]?.id ?? null;
  const openedPairs = new Set(
    (await tx.query("SELECT item_id, location_id FROM stock_ledger WHERE kind = 'opening'")).rows.map((r) => `${r.item_id}|${r.location_id}`)
  );
  const seenPairs = new Set();
  const formulaSet = new Set((parsed.formulas ?? []).map((f) => `${f.row}:${f.col}`));

  const outRows = [];
  for (const rec of ext.rows) {
    const { rawByKey: raw, errors, warnings } = checkCsvInjectionOnRow(STOCK_COLUMNS, ext.index, rec, formulaSet);

    if (!raw.item || raw.item.length < 2 || raw.item.length > 80 || /[<>]/.test(raw.item)) {
      errors.push({ column: "Item", message: "must be 2 to 80 characters without < or >", reason: "invalid item" });
    }

    const loc = raw.location
      ? locs.find((l) => lower(l.id) === lower(raw.location) || lower(l.name) === lower(raw.location))
      : locs.find((l) => l.id === defaultLoc);
    if (!loc) {
      errors.push({ column: "Location", message: raw.location ? `no active stock location "${raw.location}"` : "no active stock location configured", reason: "unknown location" });
    }

    const existingItem = raw.item ? itemByName.get(lower(raw.item)) : null;
    let cat = null;
    if (raw.category) {
      cat = STOCK_CATEGORIES.find((c) => lower(c) === lower(raw.category)) ?? null;
      if (!cat) errors.push({ column: "Category", message: `use one of ${STOCK_CATEGORIES.join(", ")}`, reason: "unknown category" });
    }
    const itemKind = raw.itemKind ? lower(raw.itemKind) : "consumable";
    if (!["consumable", "access-card"].includes(itemKind)) {
      errors.push({ column: "Item kind", message: "use consumable or access-card", reason: "unknown item kind" });
    }

    if (existingItem) {
      if (!existingItem.active) errors.push({ column: "Item", message: "item is inactive", reason: "inactive item" });
      if (cat && cat !== existingItem.category) errors.push({ column: "Category", message: "differs from existing item category", reason: "category mismatch" });
      if (loc && openedPairs.has(`${existingItem.id}|${loc.id}`)) {
        errors.push({ column: "Item", message: "opening balance already recorded for this item and location", reason: "already opened" });
      }
    } else {
      if (!raw.category) errors.push({ column: "Category", message: "required for a new item", reason: "required" });
      if (!raw.unit) errors.push({ column: "Unit", message: "required for a new item", reason: "required" });
    }

    let reorderLevel = "0";
    if (raw.reorderLevel) {
      const h = toHundredths(raw.reorderLevel.replace(/,/g, ""), { allowZero: true });
      if (h === null) errors.push({ column: "Reorder level", message: "must be 0 or more with at most 2 decimals", reason: "invalid number" });
      else reorderLevel = raw.reorderLevel.replace(/,/g, "");
    }

    let quantity = null;
    if (!raw.quantity) errors.push({ column: "Opening quantity", message: "required", reason: "required" });
    else {
      const qClean = raw.quantity.replace(/,/g, "");
      if (toHundredths(qClean, { allowZero: false, max: MAX_QTY }) === null) {
        errors.push({ column: "Opening quantity", message: "must be greater than 0 (max 2 decimals)", reason: "invalid quantity" });
      } else {
        quantity = qClean;
      }
    }

    let asOf = null;
    if (!raw.asOf) errors.push({ column: "As of", message: "required", reason: "required" });
    else {
      asOf = readImportDate(raw.asOf);
      if (!asOf || asOf < "1990-01-01" || asOf > today) {
        errors.push({ column: "As of", message: "valid date not in the future required", reason: "invalid date" });
      }
    }

    if (raw.item && loc) {
      const pairKey = `${lower(raw.item)}|${loc.id}`;
      if (seenPairs.has(pairKey)) {
        errors.push({ column: "Item", message: "duplicate item and location in file", reason: "duplicate" });
      }
      seenPairs.add(pairKey);
    }

    const status = errors.length > 0 ? "error" : warnings.length > 0 ? "warning" : "ok";
    outRows.push({
      row: rec.row,
      status,
      errors,
      warnings,
      values:
        errors.length === 0
          ? {
              itemName: raw.item,
              existingItemId: existingItem?.id ?? null,
              locationId: loc.id,
              category: existingItem ? existingItem.category : cat,
              itemKind: existingItem ? existingItem.item_kind : itemKind,
              unit: existingItem ? existingItem.unit : raw.unit,
              reorderLevel,
              quantity,
              asOf,
              reference: raw.reference ?? "",
            }
          : null,
    });
  }
  return { ok: true, rows: outRows };
}

async function applyStockCommitRow(tx, { actorId, v, now }) {
  let itemId = v.existingItemId;
  if (!itemId) {
    const existing = (await tx.query("SELECT id FROM stock_items WHERE LOWER(name) = LOWER($1)", [v.itemName])).rows[0];
    if (existing) {
      itemId = existing.id;
    } else {
      const created = await createItem(tx, {
        actorId,
        fields: { name: v.itemName, category: v.category, itemKind: v.itemKind, unit: v.unit, reorderLevel: v.reorderLevel },
        now,
      });
      if (!created.ok) throw new Error(created.error);
      itemId = created.record.id;
    }
  }
  const moved = await recordOpeningBalance(tx, {
    actorId,
    itemId,
    locationId: v.locationId,
    qty: v.quantity,
    date: v.asOf,
    reason: "Opening balance (imported)",
    reference: v.reference,
    now,
  });
  if (!moved.ok) throw new Error(moved.error);
  return { id: moved.record.movement.id };
}

// ---------- Unified Check + Commit + Templates for non-employee forms ----------

const FORM_HANDLERS = {
  "attendance-corrections": { columns: ATT_COLUMNS, check: checkAttendanceImport, applyRow: applyAttendanceCommitRow, auditLabel: "Attendance corrections" },
  "leave-balances": { columns: LEAVE_COLUMNS, check: checkLeaveImport, applyRow: applyLeaveCommitRow, auditLabel: "Leave balances" },
  assets: { columns: ASSET_COLUMNS, check: checkAssetsImport, applyRow: applyAssetCommitRow, auditLabel: "Assets" },
  licences: { columns: LICENCE_COLUMNS, check: checkLicencesImport, applyRow: applyLicenceCommitRow, auditLabel: "Licences" },
  "stock-opening": { columns: STOCK_COLUMNS, check: checkStockImport, applyRow: applyStockCommitRow, auditLabel: "Stock opening balances" },
};

export async function dryRunOtherImport(
  db,
  kindParam,
  { actorId, actorRole, actorPerms, originalName, bytes, now = Date.now(), encryptionKey = undefined }
) {
  const cfg = IMPORT_KIND_PERMS[lower(kindParam)];
  if (!cfg) return fail("Unknown import kind.", "kind", 404);
  if (!can(actorPerms, cfg.permission)) {
    return fail(`You don't have permission to import ${cfg.label.toLowerCase()}.`, null, 403);
  }
  const handler = FORM_HANDLERS[cfg.formId];
  const resolvedKey = resolveEncryptionKey(encryptionKey);
  const nowIso = new Date(now).toISOString();
  const expiresIso = new Date(now + IMPORT_LIMITS.tokenMinutes * 60_000).toISOString();
  const cleanName = `${cfg.formId}-file${/\.(csv|xlsx)$/i.exec(originalName ?? "")?.[0]?.toLowerCase() ?? ".csv"}`;
  const buf = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes ?? []);
  const fileSha256 = sha256Hex(buf);

  const parsed = await parseImportFile({ bytes: buf, name: sanitizeFileName(originalName || cleanName) });
  if (!parsed.ok) return parsed;

  return db.transaction(async (tx) => {
    const res = await handler.check(tx, parsed, { actorId, actorRole, actorPerms, now });
    const seq = (await tx.query("SELECT nextval('import_runs_seq') AS n")).rows[0].n;
    const runId = `IH-${seq}`;

    if (!res.ok) {
      await tx.query(
        `INSERT INTO import_runs
           (id, form_id, actor_id, file_name, file_type, file_size, file_sha256, status, failure_reason, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, 'refused', $8, $9)`,
        [runId, cfg.formId, actorId, cleanName, parsed.kind, buf.length, fileSha256, res.error, nowIso]
      );
      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "import-refused",
        detail: `${cfg.label} import refused (${runId}: ${res.code ?? "header"})`,
        meta: { runId, formId: cfg.formId, fileSha256, code: res.code ?? null },
        now,
      });
      return res;
    }

    const rawToken = `${runId}.${now.toString(36)}.${crypto.randomBytes(18).toString("hex")}`;
    const tokenHash = sha256Hex(rawToken);
    const okCount = res.rows.filter((r) => r.status === "ok").length;
    const warnCount = res.rows.filter((r) => r.status === "warning").length;
    const errCount = res.rows.filter((r) => r.status === "error").length;
    const readyCount = okCount + warnCount;

    await tx.query(
      `INSERT INTO import_runs
         (id, form_id, actor_id, file_name, file_type, file_size, file_sha256, token_hash, expires_at, status,
          total_rows, ready_rows, warning_rows, error_rows, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'checked', $10, $11, $12, $13, $14)`,
      [runId, cfg.formId, actorId, cleanName, parsed.kind, buf.length, fileSha256, tokenHash, expiresIso, res.rows.length, readyCount, warnCount, errCount, nowIso]
    );

    const CHUNK = 100;
    for (let i = 0; i < res.rows.length; i += CHUNK) {
      const slice = res.rows.slice(i, i + CHUNK);
      const ph = [];
      const params = [];
      slice.forEach((r, idx) => {
        const b = idx * 6;
        ph.push(`($${b + 1}, $${b + 2}, $${b + 3}, $${b + 4}::jsonb, $${b + 5}::jsonb, $${b + 6})`);
        params.push(
          runId,
          r.row,
          r.status,
          JSON.stringify(r.errors),
          JSON.stringify(r.warnings),
          r.values ? encryptSecret(JSON.stringify(r.values), resolvedKey) : null
        );
      });
      await tx.query(
        `INSERT INTO import_rows (run_id, row_number, status, problems, warnings, payload_enc)
         VALUES ${ph.join(", ")}`,
        params
      );
    }

    await writeAudit(tx, {
      actorId,
      userId: null,
      kind: "import-checked",
      detail: `${runId} (${cfg.formId}): ${readyCount}/${res.rows.length} ready`,
      meta: { runId, formId: cfg.formId, fileSha256, read: res.rows.length, ready: readyCount, warnings: warnCount, errors: errCount },
      now,
    });

    return {
      ok: true,
      record: {
        runId,
        formId: cfg.formId,
        token: rawToken,
        expiresAt: expiresIso,
        kind: parsed.kind,
        fileName: cleanName,
        fileSha256,
        summary: { read: res.rows.length, ready: readyCount, ok: okCount, warnings: warnCount, errors: errCount },
        rows: res.rows.map((r) => ({ row: r.row, status: r.status, problems: r.errors, warnings: r.warnings })),
      },
    };
  });
}

export async function commitOtherImport(
  db,
  kindParam,
  { actorId, actorRole, actorPerms, token, fileSha256 = null, now = Date.now(), encryptionKey = undefined }
) {
  const cfg = IMPORT_KIND_PERMS[lower(kindParam)];
  if (!cfg) return fail("Unknown import kind.", "kind", 404);
  if (!can(actorPerms, cfg.permission)) {
    return fail(`You don't have permission to import ${cfg.label.toLowerCase()}.`, null, 403);
  }
  const rawToken = String(token ?? "").trim();
  if (!rawToken) return fail("Import check token is required.", "token", 400, "token");
  const tokenHash = sha256Hex(rawToken);
  const resolvedKey = resolveEncryptionKey(encryptionKey);
  const nowIso = new Date(now).toISOString();
  const today = officeNow(now).date;

  const preRun = (await db.query("SELECT * FROM import_runs WHERE token_hash = $1", [tokenHash])).rows[0];
  if (!preRun || preRun.form_id !== cfg.formId) return fail("This import check token isn't valid.", "token", 400, "token");
  if (preRun.actor_id !== actorId) return fail("This import token belongs to someone else.", "token", 403, "wrong-user");
  if (fileSha256 && String(fileSha256).trim().toLowerCase() !== preRun.file_sha256) {
    return fail("The uploaded file digest does not match this check token.", "fileSha256", 400, "sha-mismatch");
  }
  if (preRun.status === "committed") return fail("This import token has already been used.", "token", 409, "already-imported");
  if (preRun.status !== "checked") return fail("This import check cannot be committed: upload and check again.", "token", 409, "not-checked");
  if (preRun.expires_at && new Date(preRun.expires_at).getTime() <= now) {
    return fail("This import check token has expired (30 min limit): upload the file again.", "token", 400, "expired");
  }

  const handler = FORM_HANDLERS[cfg.formId];
  try {
    return await db.transaction(async (tx) => {
      const run = (await tx.query("SELECT * FROM import_runs WHERE id = $1 FOR UPDATE", [preRun.id])).rows[0];
      if (!run || run.status !== "checked") return fail("This import token has already been used.", "token", 409, "already-imported");
      if (run.expires_at && new Date(run.expires_at).getTime() <= now) return fail("This import check token has expired.", "token", 400, "expired");

      const rowRecords = (
        await tx.query("SELECT id, row_number, status, payload_enc FROM import_rows WHERE run_id = $1 ORDER BY row_number ASC", [run.id])
      ).rows;
      const ready = rowRecords
        .filter((r) => (r.status === "ok" || r.status === "warning") && r.payload_enc)
        .map((r) => ({ dbRowId: r.id, row: Number(r.row_number), values: JSON.parse(decryptSecret(r.payload_enc, resolvedKey)) }));
      if (ready.length === 0) return fail("No valid rows are ready to import.", "rows", 400, "nothing");

      const created = [];
      for (const it of ready) {
        const res = await handler.applyRow(tx, { actorId, actorRole, actorPerms, v: it.values, now, nowIso, today });
        created.push({ row: it.row, ...res });
        await tx.query("UPDATE import_rows SET payload_enc = NULL WHERE id = $1", [it.dbRowId]);
      }

      const skipped = Math.max(0, rowRecords.length - ready.length);
      await tx.query(
        `UPDATE import_runs
         SET status = 'committed', imported_count = $1, skipped_count = $2, created_ids = $3::jsonb, committed_at = $4
         WHERE id = $5`,
        [created.length, skipped, JSON.stringify(created), nowIso, run.id]
      );
      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "import-done",
        detail: `${run.id} (${cfg.formId}): ${created.length} imported, ${skipped} skipped`,
        meta: { runId: run.id, formId: cfg.formId, fileSha256: run.file_sha256, imported: created.length, skipped },
        now,
      });
      return { ok: true, record: { runId: run.id, formId: cfg.formId, imported: created.length, skipped, created } };
    });
  } catch (err) {
    const reason = err?.message || "Commit failed and was rolled back.";
    await db.transaction(async (tx) => {
      await tx.query("UPDATE import_runs SET status = 'failed', failure_reason = $1 WHERE id = $2 AND status = 'checked'", [reason, preRun.id]);
      await tx.query("UPDATE import_rows SET payload_enc = NULL WHERE run_id = $1", [preRun.id]);
      await writeAudit(tx, {
        actorId,
        userId: null,
        kind: "import-failed",
        detail: `${preRun.id} (${cfg.formId}): rolled back`,
        meta: { runId: preRun.id, formId: cfg.formId, reason },
        now,
      });
    });
    return fail(reason, null, 409, "rolled-back");
  }
}

export async function generateOtherTemplate(kindParam, { actorPerms, format = "csv" }) {
  const cfg = IMPORT_KIND_PERMS[lower(kindParam)];
  if (!cfg) return fail("Unknown import kind.", "kind", 404);
  if (!can(actorPerms, cfg.permission)) {
    return fail(`You don't have permission to get the ${cfg.label.toLowerCase()} template.`, null, 403);
  }
  const cols = FORM_HANDLERS[cfg.formId].columns;
  const headers = cols.map((c) => c.header);
  const example = cols.map((_, i) => (i === 0 ? "EXAMPLE" : ""));
  const fmt = String(format ?? "csv").toLowerCase();
  if (fmt === "xlsx") {
    return {
      ok: true,
      name: `${cfg.formId}-template.xlsx`,
      mime: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      bytes: writeXlsx([headers, example]),
    };
  }
  return {
    ok: true,
    name: `${cfg.formId}-template.csv`,
    mime: "text/csv; charset=utf-8",
    bytes: Buffer.from(toCsv([headers, example]), "utf8"),
  };
}