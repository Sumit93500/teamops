import { writeAudit } from "./audit.js";
import { EXPORT_MAX_ROWS, exportModuleData } from "./exports.js";
import { storeGeneratedReportFile } from "./files.js";
import { OFFICE_OFFSET_MIN, officeNow } from "./geo.js";
import { defaultMailer } from "./mailer.js";
import { can, getEffectivePermissions } from "./rbac.js";
import {
  REPORT_KIND_TO_EXPORT,
  canUserAccessReport,
  computeNextRunAt,
  isUserEmployedActive,
} from "./reports.js";
import { createPostgresStorage } from "./storage.js";

export const DEFAULT_MAX_RETRIES = 3;

function formatIstStamp(ms) {
  const d = new Date(ms + OFFICE_OFFSET_MIN * 60_000);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  const hh = String(d.getUTCHours()).padStart(2, "0");
  const mi = String(d.getUTCMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${mi} IST`;
}

async function collectStreamBuffer(stream) {
  const chunks = [];
  for await (const chunk of stream) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks);
}

async function claimNextDueSchedule(db, nowMs, excludeIds) {
  const nowIso = new Date(nowMs).toISOString();
  const today = officeNow(nowMs).date;
  const excludeList = Array.from(excludeIds);

  return db.transaction(async (tx) => {
    const params = [nowIso];
    let excludeSql = "";
    if (excludeList.length > 0) {
      params.push(excludeList);
      excludeSql = `AND id <> ALL($${params.length}::text[])`;
    }

    const { rows: [sched] } = await tx.query(
      `SELECT *
       FROM report_schedules
       WHERE status = 'active'
         AND next_run_at <= $1::timestamptz
         ${excludeSql}
       ORDER BY next_run_at ASC, id ASC
       FOR UPDATE SKIP LOCKED
       LIMIT 1`,
      params
    );
    if (!sched) return null;

    const { rows: [ownerRow] } = await tx.query(
      `SELECT id, name, email, role, status, date_of_leaving
       FROM users
       WHERE id = $1`,
      [sched.owner_id]
    );
    const ownerPerms = ownerRow ? await getEffectivePermissions(tx, ownerRow) : new Set();

    let pauseReason = null;
    if (!isUserEmployedActive(ownerRow, today)) {
      pauseReason = "Schedule owner left or is inactive.";
    } else if (!canUserAccessReport(ownerPerms, sched.report_kind)) {
      pauseReason = "Schedule owner lost permission for this report.";
    }

    const scheduledForIso =
      sched.next_run_at instanceof Date ? sched.next_run_at.toISOString() : String(sched.next_run_at);

    const { rows: [existingRetry] } = await tx.query(
      `SELECT * FROM report_runs
       WHERE schedule_id = $1 AND scheduled_for = $2::timestamptz AND status = 'retry'
       ORDER BY started_at DESC, id DESC
       LIMIT 1
       FOR UPDATE`,
      [sched.id, scheduledForIso]
    );

    let runId = existingRetry?.id ?? null;
    if (!runId) {
      const { rows: [runSeq] } = await tx.query(`SELECT nextval('report_runs_seq')::bigint AS seq`);
      runId = `RR-${runSeq.seq}`;
    }

    if (pauseReason) {
      await tx.query(
        `UPDATE report_schedules
         SET status = 'paused',
             pause_reason = $2,
             version = version + 1,
             updated_at = NOW()
         WHERE id = $1`,
        [sched.id, pauseReason]
      );
      if (existingRetry) {
        await tx.query(
          `UPDATE report_runs
           SET status = 'paused', error = $2, finished_at = NOW()
           WHERE id = $1`,
          [runId, pauseReason]
        );
      } else {
        await tx.query(
          `INSERT INTO report_runs (id, schedule_id, scheduled_for, attempt, status, error, finished_at)
           VALUES ($1, $2, $3::timestamptz, 1, 'paused', $4, NOW())`,
          [runId, sched.id, scheduledForIso, pauseReason]
        );
      }
      await writeAudit(tx, {
        actorId: sched.owner_id,
        userId: sched.owner_id,
        kind: "report-schedule-auto-paused",
        detail: `Auto-paused scheduled report ${sched.id}: ${pauseReason}`,
        meta: { scheduleId: sched.id, runId, reason: pauseReason },
        now: nowMs,
      });
      return {
        claimed: true,
        paused: true,
        scheduleId: sched.id,
        runId,
        pauseReason,
      };
    }

    const attempt = Number(sched.consecutive_failures ?? 0) + 1;
    const baseMs = Math.max(nowMs, new Date(sched.next_run_at).getTime());
    const nextAdvanceMs = computeNextRunAt(
      {
        frequency: sched.frequency,
        officeHour: sched.office_hour,
        officeMinute: sched.office_minute,
        dayOfWeek: sched.day_of_week,
        dayOfMonth: sched.day_of_month,
      },
      baseMs
    );
    const nextAdvanceIso = new Date(nextAdvanceMs).toISOString();

    await tx.query(
      `UPDATE report_schedules
       SET next_run_at = $2::timestamptz,
           updated_at = NOW()
       WHERE id = $1`,
      [sched.id, nextAdvanceIso]
    );

    if (existingRetry) {
      await tx.query(
        `UPDATE report_runs
         SET status = 'running',
             attempt = $2,
             error = '',
             started_at = NOW(),
             finished_at = NULL
         WHERE id = $1`,
        [runId, attempt]
      );
    } else {
      await tx.query(
        `INSERT INTO report_runs (id, schedule_id, scheduled_for, attempt, status, sent_recipients)
         VALUES ($1, $2, $3::timestamptz, $4, 'running', '[]'::jsonb)`,
        [runId, sched.id, scheduledForIso, attempt]
      );
    }

    const sentRecipients = Array.isArray(existingRetry?.sent_recipients)
      ? existingRetry.sent_recipients.map(String)
      : [];

    return {
      claimed: true,
      paused: false,
      schedule: sched,
      ownerRow,
      ownerPerms,
      runId,
      attempt,
      scheduledForIso,
      nextAdvanceIso,
      sentRecipients,
      existingFileId: existingRetry?.file_id ?? null,
      existingRowCount: Number(existingRetry?.row_count ?? 0),
    };
  });
}

async function resolvePermittedRecipients(db, recipientIds, reportKind, today) {
  if (!Array.isArray(recipientIds) || recipientIds.length === 0) return [];
  const { rows: users } = await db.query(
    `SELECT id, email, role, status, date_of_leaving
     FROM users
     WHERE id = ANY($1::text[])`,
    [recipientIds]
  );
  const active = [];
  for (const u of users) {
    if (!isUserEmployedActive(u, today) || !u.email) continue;
    const perms = await getEffectivePermissions(db, u);
    if (!canUserAccessReport(perms, reportKind)) continue;
    active.push({ id: u.id, email: u.email });
  }
  return active;
}

/**
 * Claim and execute all currently due scheduled reports once per tick.
 * Uses SELECT ... FOR UPDATE SKIP LOCKED so concurrent instances never double-send.
 */
export async function runDueScheduledReports(
  db,
  {
    mailer = defaultMailer,
    storage = undefined,
    encryptionKey = undefined,
    maxRows = EXPORT_MAX_ROWS,
    maxRetries = DEFAULT_MAX_RETRIES,
    maxPerTick = 50,
    now = Date.now(),
    generateReportOverride = null,
  } = {}
) {
  const nowMs = typeof now === "function" ? now() : Number(now);
  const today = officeNow(nowMs).date;
  const fileStorage = storage ?? createPostgresStorage(db);
  const seenScheduleIds = new Set();
  const results = [];

  for (let i = 0; i < maxPerTick; i += 1) {
    const claim = await claimNextDueSchedule(db, nowMs, seenScheduleIds);
    if (!claim) break;

    if (claim.paused) {
      seenScheduleIds.add(claim.scheduleId);
      results.push({
        scheduleId: claim.scheduleId,
        runId: claim.runId,
        status: "paused",
        reason: claim.pauseReason,
      });
      continue;
    }

    const {
      schedule: sched,
      ownerRow,
      ownerPerms,
      runId,
      attempt,
      scheduledForIso,
      nextAdvanceIso,
      sentRecipients: priorSentRecipients = [],
      existingFileId = null,
      existingRowCount = 0,
    } = claim;
    seenScheduleIds.add(sched.id);

    try {
      const recipients = await resolvePermittedRecipients(db, sched.recipients, sched.report_kind, today);
      if (recipients.length === 0) {
        throw new Error("No active permitted recipients remain for scheduled report.");
      }

      let storedFile = null;
      let rowCount = existingRowCount;
      if (existingFileId) {
        const { rows: [fRow] } = await db.query(
          `SELECT id, original_name, mime, sha256, size
           FROM files
           WHERE id = $1 AND deleted_at IS NULL`,
          [existingFileId]
        );
        if (fRow) {
          storedFile = {
            id: fRow.id,
            originalName: fRow.original_name,
            mime: fRow.mime,
            sha256: fRow.sha256,
            size: Number(fRow.size),
          };
        }
      }

      if (!storedFile) {
        let generated;
        if (typeof generateReportOverride === "function") {
          generated = await generateReportOverride(sched, { ownerRow, attempt, now: nowMs });
        } else {
          const exportKind = REPORT_KIND_TO_EXPORT[sched.report_kind];
          const out = await exportModuleData(db, exportKind, {
            viewerId: ownerRow.id,
            viewerPerms: ownerPerms,
            format: sched.format,
            includeSensitive: can(ownerPerms, "pii:view"),
            filters: sched.filters ?? {},
            maxRows,
            now: nowMs,
            encryptionKey,
            skipAudit: true,
          });
          if (!out.ok) {
            throw new Error(out.error || "Report generation failed.");
          }
          const bytes = out.bytes ? Buffer.from(out.bytes) : await collectStreamBuffer(out.stream);
          generated = {
            filename: out.filename,
            rowCount: out.rowCount,
            bytes,
          };
        }

        rowCount = Number(generated.rowCount ?? 0);
        storedFile = await storeGeneratedReportFile(db, fileStorage, {
          scheduleId: sched.id,
          ownerId: sched.owner_id,
          format: sched.format,
          originalName: generated.filename,
          bytes: generated.bytes,
          now: nowMs,
        });

        await db.transaction(async (tx) => {
          await tx.query(
            `UPDATE report_runs SET file_id = $2, row_count = $3 WHERE id = $1`,
            [runId, storedFile.id, rowCount]
          );
        });
      }

      const subject = `[OfficeOS] Scheduled ${sched.report_kind} report: ${sched.name}`;
      const text = [
        `Scheduled report "${sched.name}" (${sched.report_kind}, ${sched.format.toUpperCase()}) generated at ${formatIstStamp(nowMs)}.`,
        `Rows: ${rowCount}`,
        `File ID: ${storedFile.id}`,
        `Download: /api/files/${storedFile.id}`,
      ].join("\n");

      const attachment = {
        name: storedFile.originalName,
        mime: storedFile.mime,
        sha256: storedFile.sha256,
        size: storedFile.size,
      };

      const sentList = [...priorSentRecipients];
      const sentSet = new Set(sentList);

      for (const recipient of recipients) {
        if (sentSet.has(recipient.id)) continue;
        await mailer.send({
          to: recipient.email,
          subject,
          text,
          attachments: [attachment],
        });
        sentList.push(recipient.id);
        sentSet.add(recipient.id);
        await db.transaction(async (tx) => {
          await tx.query(
            `UPDATE report_runs SET sent_recipients = $2::jsonb WHERE id = $1`,
            [runId, JSON.stringify(sentList)]
          );
        });
      }

      await db.transaction(async (tx) => {
        await tx.query(
          `UPDATE report_runs
           SET status = 'sent',
               row_count = $2,
               file_id = $3,
               sent_recipients = $4::jsonb,
               finished_at = NOW()
           WHERE id = $1`,
          [runId, rowCount, storedFile.id, JSON.stringify(sentList)]
        );
        await tx.query(
          `UPDATE report_schedules
           SET last_run_at = $2::timestamptz,
               consecutive_failures = 0,
               updated_at = NOW()
           WHERE id = $1`,
          [sched.id, new Date(nowMs).toISOString()]
        );
        await writeAudit(tx, {
          actorId: sched.owner_id,
          userId: sched.owner_id,
          kind: "report-run-sent",
          detail: `Delivered scheduled ${sched.report_kind} report ${sched.id} (${runId})`,
          meta: {
            scheduleId: sched.id,
            runId,
            fileId: storedFile.id,
            rowCount,
            recipientCount: recipients.length,
          },
          now: nowMs,
        });
      });

      results.push({
        scheduleId: sched.id,
        runId,
        status: "sent",
        attempt,
        rowCount,
        fileId: storedFile.id,
        recipientCount: recipients.length,
        sentRecipients: sentList,
      });
    } catch (err) {
      const errorMsg = String(err?.message || "Scheduled report failed").slice(0, 500);
      const willRetry = attempt < maxRetries;
      const finalRunStatus = willRetry ? "retry" : "failed";

      await db.transaction(async (tx) => {
        await tx.query(
          `UPDATE report_runs
           SET status = $2,
               error = $3,
               finished_at = NOW()
           WHERE id = $1`,
          [runId, finalRunStatus, errorMsg]
        );
        if (willRetry) {
          await tx.query(
            `UPDATE report_schedules
             SET consecutive_failures = $2,
                 next_run_at = $3::timestamptz,
                 updated_at = NOW()
             WHERE id = $1`,
            [sched.id, attempt, scheduledForIso]
          );
        } else {
          await tx.query(
            `UPDATE report_schedules
             SET consecutive_failures = 0,
                 last_run_at = $2::timestamptz,
                 next_run_at = $3::timestamptz,
                 updated_at = NOW()
             WHERE id = $1`,
            [sched.id, new Date(nowMs).toISOString(), nextAdvanceIso]
          );
        }
        await writeAudit(tx, {
          actorId: sched.owner_id,
          userId: sched.owner_id,
          kind: willRetry ? "report-run-retry" : "report-run-failed",
          detail: `Scheduled report ${sched.id} (${runId}) ${finalRunStatus} on attempt ${attempt}`,
          meta: {
            scheduleId: sched.id,
            runId,
            attempt,
            status: finalRunStatus,
            error: errorMsg,
          },
          now: nowMs,
        });
      });

      results.push({
        scheduleId: sched.id,
        runId,
        status: finalRunStatus,
        attempt,
        error: errorMsg,
      });
    }
  }

  return { claimed: results.length, results };
}

export function startJobRunner({
  db,
  mailer = defaultMailer,
  storage = undefined,
  encryptionKey = undefined,
  intervalMs = 60_000,
  now = () => Date.now(),
} = {}) {
  let stopped = false;
  let running = false;

  async function tick() {
    if (stopped || running) return null;
    running = true;
    try {
      return await runDueScheduledReports(db, {
        mailer,
        storage,
        encryptionKey,
        now: typeof now === "function" ? now() : now,
      });
    } catch (err) {
      console.error("[jobs] scheduled report tick failed:", err);
      return null;
    } finally {
      running = false;
    }
  }

  const timer = setInterval(() => {
    void tick();
  }, intervalMs);
  if (typeof timer.unref === "function") timer.unref();

  return {
    tick,
    stop() {
      stopped = true;
      clearInterval(timer);
    },
  };
}