import { writeAudit } from "./audit.js";
import { officeNow } from "./geo.js";

export const NOVA_DAILY_LIMIT = 50;
export const NOVA_MAX_PROMPT_CHARS = 2000;

const fail = (error, field = null, httpStatus = 400, code = null) => ({
  ok: false,
  error,
  field,
  httpStatus,
  ...(code ? { code } : {}),
});

export const DISABLED_NOVA_PROVIDER = Object.freeze({
  name: "disabled",
  configured: false,
  async ask() {
    return {
      intent: "disabled",
      text: "Nova AI assistant is not configured on this server.",
      items: [],
      links: [],
      chips: [],
    };
  },
});

export function createNovaProvider(customProvider = null) {
  const src = customProvider ?? DISABLED_NOVA_PROVIDER;
  if (!src || typeof src.ask !== "function") {
    throw new Error("Invalid Nova provider: must define an async ask() method.");
  }
  return {
    name: String(src.name || "custom"),
    configured: Boolean(src.configured),
    ask: (input) => src.ask(input),
  };
}

/**
 * Strips secrets and direct identity numbers before text can leave server boundaries.
 */
export function redactSecretsAndPii(text) {
  return String(text ?? "")
    .replace(/\bBearer\s+[A-Za-z0-9._-]{12,}/gi, "Bearer [redacted]")
    .replace(/\b[0-9a-f]{64}\b/gi, "[redacted-hex]")
    .replace(/\b[A-Z]{5}[0-9]{4}[A-Z]\b/g, "[redacted-pan]")
    .replace(/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/g, "[redacted-id]");
}

async function readDailyUsage(dbOrTx, userId, usageDate, limit) {
  const row = (
    await dbOrTx.query(
      `SELECT request_count FROM nova_usage_daily WHERE user_id = $1 AND usage_date = $2`,
      [userId, usageDate]
    )
  ).rows[0];
  const used = Number(row?.request_count ?? 0);
  return {
    date: usageDate,
    used,
    limit,
    remaining: Math.max(0, limit - used),
  };
}

export async function getNovaStatus(
  db,
  { actorId, provider = null, dailyLimit = NOVA_DAILY_LIMIT, now = Date.now() }
) {
  const active = createNovaProvider(provider);
  const today = officeNow(now).date;
  const usage = await readDailyUsage(db, actorId, today, dailyLimit);
  return {
    ok: true,
    record: {
      provider: active.name,
      configured: active.configured,
      usage,
    },
  };
}

export async function askNova(
  db,
  { actorId, actorPerms = [], prompt, provider = null, dailyLimit = NOVA_DAILY_LIMIT, now = Date.now() }
) {
  const cleanPrompt = String(prompt ?? "").trim();
  if (!cleanPrompt) return fail("Enter a question for Nova.", "prompt", 400);
  if (cleanPrompt.length > NOVA_MAX_PROMPT_CHARS) {
    return fail(`Prompt cannot exceed ${NOVA_MAX_PROMPT_CHARS} characters.`, "prompt", 400);
  }

  const active = createNovaProvider(provider);
  const today = officeNow(now).date;
  const nowIso = new Date(now).toISOString();
  const promptBytes = Buffer.byteLength(cleanPrompt, "utf8");
  const limit = Number.isInteger(dailyLimit) && dailyLimit >= 0 ? dailyLimit : NOVA_DAILY_LIMIT;

  const prep = await db.transaction(async (tx) => {
    const user = (
      await tx.query(`SELECT id, name, department, role, status FROM users WHERE id = $1 FOR UPDATE`, [actorId])
    ).rows[0];
    if (!user || user.status === "inactive") {
      return fail("Active employees only.", null, 403);
    }

    await tx.query(
      `INSERT INTO nova_usage_daily (user_id, usage_date, request_count, updated_at)
       VALUES ($1, $2, 0, $3::timestamptz)
       ON CONFLICT (user_id, usage_date) DO NOTHING`,
      [actorId, today, nowIso]
    );
    const usageRow = (
      await tx.query(
        `SELECT request_count FROM nova_usage_daily WHERE user_id = $1 AND usage_date = $2 FOR UPDATE`,
        [actorId, today]
      )
    ).rows[0];
    const currentUsed = Number(usageRow?.request_count ?? 0);

    if (currentUsed >= limit) {
      await writeAudit(tx, {
        actorId,
        userId: actorId,
        kind: "nova-rate-limited",
        detail: `Nova daily limit reached (${currentUsed}/${limit}, prompt ${promptBytes} bytes)`,
        meta: { promptBytes, used: currentUsed, limit, date: today },
        now,
      });
      return fail(`Daily Nova limit (${limit} requests) reached. Try again tomorrow.`, null, 429, "nova-limit");
    }

    const nextUsed = currentUsed + 1;
    await tx.query(
      `UPDATE nova_usage_daily SET request_count = $1, updated_at = $2::timestamptz WHERE user_id = $3 AND usage_date = $4`,
      [nextUsed, nowIso, actorId, today]
    );

    const firstName = String(user.name ?? "").trim().split(/\s+/)[0] || "User";
    return {
      ok: true,
      scope: {
        userId: user.id,
        firstName,
        role: user.role,
        department: user.department,
        permissions: [...(actorPerms ?? [])],
        date: today,
      },
      usage: {
        date: today,
        used: nextUsed,
        limit,
        remaining: Math.max(0, limit - nextUsed),
      },
    };
  });

  if (!prep.ok) return prep;

  // Never forward raw secrets/PII patterns; provider receives only scoped caller metadata & redacted text.
  const scrubbedPrompt = redactSecretsAndPii(cleanPrompt);
  const answer = await active.ask({
    prompt: scrubbedPrompt,
    scope: prep.scope,
    now,
  });

  const responseText = String(answer?.text ?? "");
  const responseBytes = Buffer.byteLength(responseText, "utf8");
  const intent = String(answer?.intent ?? (active.configured ? "answer" : "disabled"));

  // Audit request size + provider only — NEVER store prompt or answer content.
  await writeAudit(db, {
    actorId,
    userId: actorId,
    kind: "nova-asked",
    detail: `Nova query (${active.name}, prompt ${promptBytes} bytes, reply ${responseBytes} bytes)`,
    meta: {
      provider: active.name,
      configured: active.configured,
      intent,
      promptBytes,
      responseBytes,
      used: prep.usage.used,
      limit: prep.usage.limit,
    },
    now,
  });

  return {
    ok: true,
    record: {
      provider: active.name,
      configured: active.configured,
      intent,
      text: responseText,
      items: Array.isArray(answer?.items) ? answer.items : [],
      links: Array.isArray(answer?.links) ? answer.links : [],
      chips: Array.isArray(answer?.chips) ? answer.chips : [],
      usage: prep.usage,
    },
  };
}