import crypto from "node:crypto";
import {
  DUMMY_CREDENTIAL,
  generateSessionToken,
  hashPassword,
  passwordProblems,
  sha256hex,
  verifyPassword,
} from "./crypto.js";
import { capEmail, writeAudit } from "./audit.js";
import { getEffectivePermissions } from "./rbac.js";
import { defaultMailer } from "./mailer.js";

export const LOCK_AFTER = 5;
export const LOCK_MINUTES = 15;
export const INVITE_HOURS = 24;
export const RESET_MINUTES = 60;
export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
export const SESSION_COOKIE_NAME = "officeos_session";

export const MESSAGES = {
  invalid: "That email and password don't match. Check them and try again.",
  locked: "Too many attempts. Try again later, or ask your administrator to unlock your account.",
  disabled: "This account can't sign in. Ask an Admin.",
  inactive: "This account can't sign in any more. Ask HR.",
  rateLimited: "Too many login attempts. Try again shortly.",
  tokenInvalid: "This link is invalid or has expired. Ask for a new one.",
};

function publicUser(u) {
  return {
    id: u.id,
    name: u.name,
    email: u.email,
    department: u.department ?? null,
    designation: u.designation ?? null,
    role: u.role,
    status: u.status,
  };
}

function canManageTarget(actor, target) {
  if (!target) return { ok: false, error: "Employee not found.", field: "id", httpStatus: 404 };
  if (actor.id === target.id) {
    return { ok: false, error: "Use your own account page for your own sign-in.", field: null, httpStatus: 400 };
  }
  if (target.role === "admin" && actor.role !== "admin") {
    return { ok: false, error: "Only an Admin can change an Admin's sign-in.", field: null, httpStatus: 403 };
  }
  return { ok: true };
}

export async function loginWithPassword(
  db,
  {
    email,
    password,
    now = Date.now(),
    sessionTtlMs = SESSION_TTL_MS,
    verifyPasswordFn = verifyPassword,
  }
) {
  const key = String(email ?? "").trim().toLowerCase();
  const pw = String(password ?? "");
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const userRes = key
      ? await tx.query(
          `SELECT id, name, email, department, designation, role, status
           FROM users
           WHERE LOWER(email) = $1
           LIMIT 1`,
          [key]
        )
      : { rows: [] };
    const user = userRes.rows[0] ?? null;

    const credRes = user
      ? await tx.query(
          `SELECT user_id, salt, hash, algo, iterations, status, must_change, failed_count, locked_until
           FROM credentials
           WHERE user_id = $1
           FOR UPDATE`,
          [user.id]
        )
      : { rows: [] };
    const cred = credRes.rows[0] ?? null;

    let lockedUntilMs = null;
    if (cred?.locked_until) {
      const t = new Date(cred.locked_until).getTime();
      if (t > now) lockedUntilMs = t;
    } else if (!cred && key) {
      const attRes = await tx.query(
        "SELECT failed_count, locked_until FROM login_attempts WHERE email = $1 FOR UPDATE",
        [key]
      );
      if (attRes.rows[0]?.locked_until) {
        const t = new Date(attRes.rows[0].locked_until).getTime();
        if (t > now) lockedUntilMs = t;
      }
    }

    if (lockedUntilMs) {
      await writeAudit(tx, {
        actorId: user?.id ?? null,
        userId: user?.id ?? null,
        kind: "signin-failed",
        detail: "Sign-in refused: account locked.",
        meta: { reason: "locked", email: capEmail(key) },
        now,
      });
      return { ok: false, error: MESSAGES.locked, field: null, httpStatus: 423 };
    }

    let passwordOk = false;
    if (user && cred?.hash) {
      passwordOk = await verifyPasswordFn(pw, cred);
    } else {
      // Run one dummy PBKDF2 verification so unknown-email and no-hash paths match real verification timing.
      await verifyPasswordFn(pw, DUMMY_CREDENTIAL);
      passwordOk = false;
    }

    if (!passwordOk) {
      let lockedNow = false;
      const lockUntilIso = new Date(now + LOCK_MINUTES * 60_000).toISOString();

      if (cred) {
        const upd = await tx.query(
          `UPDATE credentials
           SET
             failed_count = CASE
               WHEN locked_until IS NOT NULL AND locked_until <= $1::timestamptz THEN 1
               WHEN failed_count + 1 >= $2 THEN 0
               ELSE failed_count + 1
             END,
             locked_until = CASE
               WHEN (CASE WHEN locked_until IS NOT NULL AND locked_until <= $1::timestamptz THEN 1 ELSE failed_count + 1 END) >= $2
                 THEN $3::timestamptz
               ELSE NULL
             END,
             updated_at = $1::timestamptz
           WHERE user_id = $4
           RETURNING failed_count, locked_until`,
          [nowIso, LOCK_AFTER, lockUntilIso, user.id]
        );
        lockedNow = Boolean(upd.rows[0]?.locked_until);
      } else if (key) {
        const att = await tx.query(
          `INSERT INTO login_attempts (email, failed_count, locked_until, updated_at)
           VALUES ($1, 1, NULL, $2::timestamptz)
           ON CONFLICT (email) DO UPDATE SET
             failed_count = CASE
               WHEN login_attempts.locked_until IS NOT NULL AND login_attempts.locked_until <= $2::timestamptz THEN 1
               WHEN login_attempts.failed_count + 1 >= $3 THEN 0
               ELSE login_attempts.failed_count + 1
             END,
             locked_until = CASE
               WHEN (CASE WHEN login_attempts.locked_until IS NOT NULL AND login_attempts.locked_until <= $2::timestamptz THEN 1 ELSE login_attempts.failed_count + 1 END) >= $3
                 THEN $4::timestamptz
               ELSE NULL
             END,
             updated_at = $2::timestamptz
           RETURNING failed_count, locked_until`,
          [key, nowIso, LOCK_AFTER, lockUntilIso]
        );
        lockedNow = Boolean(att.rows[0]?.locked_until);
      }

      await writeAudit(tx, {
        actorId: user?.id ?? null,
        userId: user?.id ?? null,
        kind: "signin-failed",
        detail: lockedNow ? `${LOCK_AFTER} failed sign-ins in a row.` : "Invalid email or password.",
        meta: { reason: "invalid-credentials", locked: lockedNow, email: capEmail(key) },
        now,
      });
      if (lockedNow && cred) {
        await writeAudit(tx, {
          actorId: null,
          userId: user.id,
          kind: "locked",
          detail: `Locked for ${LOCK_MINUTES} minutes.`,
          meta: { lockMinutes: LOCK_MINUTES },
          now,
        });
      }

      return {
        ok: false,
        error: lockedNow ? MESSAGES.locked : MESSAGES.invalid,
        field: null,
        httpStatus: lockedNow ? 423 : 401,
      };
    }

    if (cred.status === "disabled") {
      await writeAudit(tx, {
        actorId: user.id,
        userId: user.id,
        kind: "signin-refused",
        detail: "Sign-in refused: account disabled.",
        meta: { reason: "disabled" },
        now,
      });
      return { ok: false, error: MESSAGES.disabled, field: null, httpStatus: 403 };
    }

    if (user.status === "inactive") {
      await writeAudit(tx, {
        actorId: user.id,
        userId: user.id,
        kind: "signin-refused",
        detail: "Sign-in refused: user inactive.",
        meta: { reason: "inactive" },
        now,
      });
      return { ok: false, error: MESSAGES.inactive, field: null, httpStatus: 403 };
    }

    await tx.query(
      `UPDATE credentials
       SET failed_count = 0, locked_until = NULL, updated_at = $1::timestamptz
       WHERE user_id = $2`,
      [nowIso, user.id]
    );

    const token = generateSessionToken();
    const tokenHash = sha256hex(token);
    const sessionId = `SES-${crypto.randomUUID()}`;
    const expiresAt = new Date(now + sessionTtlMs);

    await tx.query(
      `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [sessionId, user.id, tokenHash, expiresAt.toISOString(), nowIso]
    );

    await writeAudit(tx, {
      actorId: user.id,
      userId: user.id,
      kind: "signin",
      detail: cred.must_change ? "Signed in with a temporary password." : "Signed in.",
      meta: { sessionId, mustChange: cred.must_change },
      now,
    });

    const permissions = await getEffectivePermissions(tx, user);

    return {
      ok: true,
      token,
      expiresAt,
      record: {
        user: publicUser(user),
        mustChange: Boolean(cred.must_change),
        permissions,
      },
    };
  });
}

export async function authenticateSessionToken(db, token, now = Date.now()) {
  if (!token || typeof token !== "string") return null;
  const tokenHash = sha256hex(token);
  const res = await db.query(
    `SELECT
       s.id AS session_id,
       s.expires_at,
       s.revoked_at,
       u.id, u.name, u.email, u.department, u.designation, u.role, u.status,
       c.status AS cred_status,
       c.must_change
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     JOIN credentials c ON c.user_id = u.id
     WHERE s.token_hash = $1
     LIMIT 1`,
    [tokenHash]
  );
  const row = res.rows[0];
  if (!row) return null;
  if (row.revoked_at) return null;
  if (new Date(row.expires_at).getTime() <= now) return null;
  if (row.status === "inactive" || row.cred_status === "disabled") return null;

  const user = publicUser(row);
  const permissions = await getEffectivePermissions(db, user);
  return {
    sessionId: row.session_id,
    user,
    mustChange: Boolean(row.must_change),
    permissions,
  };
}

export async function logoutSession(db, { sessionId = null, userId = null, now = Date.now() }) {
  return db.transaction(async (tx) => {
    if (sessionId) {
      await tx.query(
        `UPDATE sessions SET revoked_at = $1 WHERE id = $2 AND revoked_at IS NULL`,
        [new Date(now).toISOString(), sessionId]
      );
    }
    if (userId) {
      await writeAudit(tx, {
        actorId: userId,
        userId,
        kind: "logout",
        detail: "Signed out.",
        meta: { sessionId },
        now,
      });
    }
    return { ok: true, record: { loggedOut: true } };
  });
}

export async function changeOwnPassword(
  db,
  { userId, currentPassword, newPassword, currentSessionId = null, now = Date.now() }
) {
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const userRes = await tx.query(
      `SELECT id, name, email, department, designation, role, status
       FROM users WHERE id = $1`,
      [userId]
    );
    const user = userRes.rows[0];
    if (!user || user.status === "inactive") {
      return { ok: false, error: "Account not found.", field: null, httpStatus: 404 };
    }

    const credRes = await tx.query(
      `SELECT user_id, salt, hash, algo, iterations, status, must_change
       FROM credentials WHERE user_id = $1 FOR UPDATE`,
      [userId]
    );
    const cred = credRes.rows[0];
    if (!cred || cred.status === "disabled") {
      return { ok: false, error: MESSAGES.disabled, field: null, httpStatus: 403 };
    }

    const currentOk = await verifyPassword(currentPassword, cred);
    if (!currentOk) {
      await writeAudit(tx, {
        actorId: userId,
        userId,
        kind: "password-change-failed",
        detail: "Current password did not match.",
        meta: {},
        now,
      });
      return {
        ok: false,
        error: "Your current password isn't right.",
        field: "currentPassword",
        httpStatus: 400,
      };
    }

    const problems = passwordProblems(newPassword, user);
    if (problems.length > 0) {
      return { ok: false, error: problems[0], field: "newPassword", httpStatus: 400 };
    }

    if (String(currentPassword) === String(newPassword)) {
      return {
        ok: false,
        error: "Choose a password you haven't been using.",
        field: "newPassword",
        httpStatus: 400,
      };
    }

    const next = await hashPassword(newPassword);
    await tx.query(
      `UPDATE credentials
       SET salt = $1,
           hash = $2,
           algo = $3,
           iterations = $4,
           must_change = FALSE,
           status = 'active',
           failed_count = 0,
           locked_until = NULL,
           updated_at = $5
       WHERE user_id = $6`,
      [next.salt, next.hash, next.algo, next.iterations, nowIso, userId]
    );

    const revRes = currentSessionId
      ? await tx.query(
          `UPDATE sessions SET revoked_at = $1 WHERE user_id = $2 AND id <> $3 AND revoked_at IS NULL RETURNING id`,
          [nowIso, userId, currentSessionId]
        )
      : await tx.query(
          `UPDATE sessions SET revoked_at = $1 WHERE user_id = $2 AND revoked_at IS NULL RETURNING id`,
          [nowIso, userId]
        );
    const revokedCount = revRes.rows.length;

    await writeAudit(tx, {
      actorId: userId,
      userId,
      kind: cred.must_change ? "password-set" : "password-changed",
      detail: `${cred.must_change ? "Set their own password at first sign-in." : "Changed their own password."} Revoked ${revokedCount} other session(s).`,
      meta: { revokedCount },
      now,
    });

    return { ok: true, record: { changed: true, revokedSessions: revokedCount } };
  });
}

async function deliverOutboxEmail(db, { mailer, outboxId, to, subject, text, actorId, userId, now }) {
  let delivered = false;
  try {
    const res = await mailer.send({ to, subject, text });
    delivered = res?.ok !== false;
  } catch {
    delivered = false;
  }
  const isoNow = new Date(now).toISOString();
  if (delivered) {
    await db.query(
      `UPDATE email_outbox SET status = 'sent', sent_at = $1 WHERE id = $2`,
      [isoNow, outboxId]
    );
    return true;
  }
  await db.query(`UPDATE email_outbox SET status = 'failed' WHERE id = $1`, [outboxId]);
  await writeAudit(db, {
    actorId,
    userId,
    kind: "email-send-failed",
    detail: "Failed to deliver email.",
    meta: { outboxId },
    now,
  });
  return false;
}

export async function inviteUser(db, { actorId, targetUserId, now = Date.now(), mailer = defaultMailer }) {
  const nowIso = new Date(now).toISOString();
  const expiresAt = new Date(now + INVITE_HOURS * 3600_000).toISOString();
  const token = generateSessionToken();
  const tokenHash = sha256hex(token);
  const link = `/pages/auth/set-password.html?token=${encodeURIComponent(token)}`;
  const subject = "Your sign-in details";
  const emailText = `Welcome to the team. Set your password with this single-use link within ${INVITE_HOURS} hours: ${link}`;
  const storedBody = `Welcome to the team. Set your password with this single-use link within ${INVITE_HOURS} hours: [link sent, not stored]`;

  const txRes = await db.transaction(async (tx) => {
    const actor = (await tx.query("SELECT id, role, status FROM users WHERE id = $1", [actorId])).rows[0];
    const target = (await tx.query("SELECT id, name, email, role, status FROM users WHERE id = $1", [targetUserId])).rows[0];
    const guard = canManageTarget(actor, target);
    if (!guard.ok) return guard;
    if (target.status === "inactive") {
      return { ok: false, error: "Inactive users cannot be invited.", field: null, httpStatus: 400 };
    }

    const cred = (await tx.query("SELECT user_id, hash, status, must_change FROM credentials WHERE user_id = $1 FOR UPDATE", [target.id])).rows[0];
    if (cred?.hash && cred.status === "active" && !cred.must_change) {
      return { ok: false, error: `${target.name} already has an active account. Issue a reset instead.`, field: null, httpStatus: 409 };
    }

    await tx.query(
      `INSERT INTO credentials
         (user_id, salt, hash, algo, iterations, status, must_change, failed_count, locked_until, token_hash, token_expiry, token_kind, created_by, updated_at)
       VALUES ($1, NULL, NULL, 'PBKDF2-SHA256', 210000, 'invited', TRUE, 0, NULL, $2, $3, 'invite', $4, $5)
       ON CONFLICT (user_id) DO UPDATE SET
         status = 'invited',
         must_change = TRUE,
         token_hash = EXCLUDED.token_hash,
         token_expiry = EXCLUDED.token_expiry,
         token_kind = 'invite',
         updated_at = EXCLUDED.updated_at`,
      [target.id, tokenHash, expiresAt, actor.id, nowIso]
    );

    const outbox = await tx.query(
      `INSERT INTO email_outbox (to_email, user_id, kind, subject, body, status, expires_at, created_at)
       VALUES ($1, $2, 'invite', $3, $4, 'queued', $5, $6)
       RETURNING id`,
      [target.email, target.id, subject, storedBody, expiresAt, nowIso]
    );

    const outboxId = Number(outbox.rows[0].id);
    await writeAudit(tx, {
      actorId: actor.id,
      userId: target.id,
      kind: "account-invited",
      detail: `Invited ${target.id}; single-use invite token expires ${expiresAt}.`,
      meta: { outboxId, expiresAt },
      now,
    });

    return { ok: true, outboxId, to: target.email, userId: target.id, actorId: actor.id };
  });

  if (!txRes.ok) return txRes;
  const sent = await deliverOutboxEmail(db, {
    mailer,
    outboxId: txRes.outboxId,
    to: txRes.to,
    subject,
    text: emailText,
    actorId: txRes.actorId,
    userId: txRes.userId,
    now,
  });
  if (!sent) {
    return { ok: false, error: "Failed to send email. Re-issue to try again.", field: null, httpStatus: 502 };
  }
  return { ok: true, record: { userId: txRes.userId, outboxId: txRes.outboxId, expiresAt, emailStatus: "sent" } };
}

export async function adminResetPassword(db, { actorId, targetUserId, now = Date.now(), mailer = defaultMailer }) {
  const nowIso = new Date(now).toISOString();
  const expiresAt = new Date(now + RESET_MINUTES * 60_000).toISOString();
  const token = generateSessionToken();
  const tokenHash = sha256hex(token);
  const link = `/pages/auth/set-password.html?token=${encodeURIComponent(token)}`;
  const subject = "Reset your password";
  const emailText = `Use this single-use link within ${RESET_MINUTES} minutes to set a new password: ${link}`;
  const storedBody = `Use this single-use link within ${RESET_MINUTES} minutes to set a new password: [link sent, not stored]`;

  const txRes = await db.transaction(async (tx) => {
    const actor = (await tx.query("SELECT id, role, status FROM users WHERE id = $1", [actorId])).rows[0];
    const target = (await tx.query("SELECT id, name, email, role, status FROM users WHERE id = $1", [targetUserId])).rows[0];
    const guard = canManageTarget(actor, target);
    if (!guard.ok) return guard;

    const cred = (await tx.query("SELECT user_id, status FROM credentials WHERE user_id = $1 FOR UPDATE", [target.id])).rows[0];
    if (!cred) {
      return { ok: false, error: `${target.name} has no sign-in yet. Invite them first.`, field: null, httpStatus: 400 };
    }
    if (cred.status === "disabled") {
      return { ok: false, error: `${target.name}'s sign-in is disabled. Enable it first.`, field: null, httpStatus: 400 };
    }

    await tx.query(
      `UPDATE credentials
       SET token_hash = $1, token_expiry = $2, token_kind = 'reset', updated_at = $3
       WHERE user_id = $4`,
      [tokenHash, expiresAt, nowIso, target.id]
    );

    const revRes = await tx.query(
      `UPDATE sessions SET revoked_at = $1 WHERE user_id = $2 AND revoked_at IS NULL RETURNING id`,
      [nowIso, target.id]
    );
    const revokedCount = revRes.rows.length;

    const outbox = await tx.query(
      `INSERT INTO email_outbox (to_email, user_id, kind, subject, body, status, expires_at, created_at)
       VALUES ($1, $2, 'reset', $3, $4, 'queued', $5, $6)
       RETURNING id`,
      [target.email, target.id, subject, storedBody, expiresAt, nowIso]
    );

    const outboxId = Number(outbox.rows[0].id);
    await writeAudit(tx, {
      actorId: actor.id,
      userId: target.id,
      kind: "reset-issued",
      detail: `Password reset link issued for ${target.id}. Revoked ${revokedCount} session(s).`,
      meta: { outboxId, expiresAt, revokedCount },
      now,
    });

    return { ok: true, outboxId, to: target.email, userId: target.id, actorId: actor.id, revokedCount };
  });

  if (!txRes.ok) return txRes;
  const sent = await deliverOutboxEmail(db, {
    mailer,
    outboxId: txRes.outboxId,
    to: txRes.to,
    subject,
    text: emailText,
    actorId: txRes.actorId,
    userId: txRes.userId,
    now,
  });
  if (!sent) {
    return { ok: false, error: "Failed to send email. Re-issue to try again.", field: null, httpStatus: 502 };
  }
  return {
    ok: true,
    record: {
      userId: txRes.userId,
      outboxId: txRes.outboxId,
      expiresAt,
      revokedSessions: txRes.revokedCount,
      emailStatus: "sent",
    },
  };
}

export async function setPasswordWithToken(db, { token, newPassword, now = Date.now() }) {
  if (!token || typeof token !== "string") {
    return { ok: false, error: MESSAGES.tokenInvalid, field: "token", httpStatus: 400 };
  }
  const tokenHash = sha256hex(token);
  const nowIso = new Date(now).toISOString();

  return db.transaction(async (tx) => {
    const res = await tx.query(
      `SELECT
         c.user_id, c.status AS cred_status, c.token_expiry, c.token_kind,
         u.id, u.name, u.email, u.status AS user_status
       FROM credentials c
       JOIN users u ON u.id = c.user_id
       WHERE c.token_hash = $1
       FOR UPDATE`,
      [tokenHash]
    );
    const row = res.rows[0];
    if (
      !row ||
      !row.token_expiry ||
      new Date(row.token_expiry).getTime() <= now ||
      row.cred_status === "disabled" ||
      row.user_status === "inactive"
    ) {
      return { ok: false, error: MESSAGES.tokenInvalid, field: "token", httpStatus: 400 };
    }

    const problems = passwordProblems(newPassword, row);
    if (problems.length > 0) {
      return { ok: false, error: problems[0], field: "newPassword", httpStatus: 400 };
    }

    const next = await hashPassword(newPassword);
    await tx.query(
      `UPDATE credentials
       SET salt = $1,
           hash = $2,
           algo = $3,
           iterations = $4,
           status = 'active',
           must_change = FALSE,
           failed_count = 0,
           locked_until = NULL,
           token_hash = NULL,
           token_expiry = NULL,
           token_kind = NULL,
           updated_at = $5
       WHERE user_id = $6`,
      [next.salt, next.hash, next.algo, next.iterations, nowIso, row.user_id]
    );

    const revRes = await tx.query(
      `UPDATE sessions SET revoked_at = $1 WHERE user_id = $2 AND revoked_at IS NULL RETURNING id`,
      [nowIso, row.user_id]
    );
    const revokedCount = revRes.rows.length;

    await writeAudit(tx, {
      actorId: row.user_id,
      userId: row.user_id,
      kind: row.token_kind === "invite" ? "invite-redeemed" : "reset-redeemed",
      detail: `Password set with single-use ${row.token_kind} token. Revoked ${revokedCount} session(s).`,
      meta: { tokenKind: row.token_kind, revokedCount },
      now,
    });

    return { ok: true, record: { userId: row.user_id, set: true } };
  });
}

export async function unlockAccount(db, { actorId, targetUserId, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const actor = (await tx.query("SELECT id, role, status FROM users WHERE id = $1", [actorId])).rows[0];
    const target = (await tx.query("SELECT id, name, role, status FROM users WHERE id = $1", [targetUserId])).rows[0];
    const guard = canManageTarget(actor, target);
    if (!guard.ok) return guard;

    const cred = (await tx.query("SELECT locked_until FROM credentials WHERE user_id = $1 FOR UPDATE", [target.id])).rows[0];
    if (!cred || !cred.locked_until || new Date(cred.locked_until).getTime() <= now) {
      return { ok: false, error: `${target.name}'s account isn't locked.`, field: null, httpStatus: 400 };
    }

    await tx.query(
      `UPDATE credentials SET locked_until = NULL, failed_count = 0, updated_at = $1 WHERE user_id = $2`,
      [nowIso, target.id]
    );

    await writeAudit(tx, {
      actorId: actor.id,
      userId: target.id,
      kind: "account-unlocked",
      detail: `Unlocked ${target.id}.`,
      meta: {},
      now,
    });

    return { ok: true, record: { userId: target.id, unlocked: true } };
  });
}

export async function setAccountEnabled(db, { actorId, targetUserId, enabled, now = Date.now() }) {
  const nowIso = new Date(now).toISOString();
  return db.transaction(async (tx) => {
    const actor = (await tx.query("SELECT id, role, status FROM users WHERE id = $1", [actorId])).rows[0];
    const target = (await tx.query("SELECT id, name, role, status FROM users WHERE id = $1", [targetUserId])).rows[0];
    const guard = canManageTarget(actor, target);
    if (!guard.ok) return guard;

    const cred = (await tx.query("SELECT status, must_change FROM credentials WHERE user_id = $1 FOR UPDATE", [target.id])).rows[0];
    if (!cred) {
      return { ok: false, error: `${target.name} has no sign-in yet.`, field: null, httpStatus: 400 };
    }
    const currentlyEnabled = cred.status !== "disabled";
    if (enabled === currentlyEnabled) {
      return {
        ok: false,
        error: enabled ? `${target.name} can already sign in.` : `${target.name}'s sign-in is already disabled.`,
        field: null,
        httpStatus: 400,
      };
    }

    const nextStatus = enabled ? (cred.must_change ? "invited" : "active") : "disabled";
    await tx.query(
      `UPDATE credentials SET status = $1, updated_at = $2 WHERE user_id = $3`,
      [nextStatus, nowIso, target.id]
    );

    let revokedCount = 0;
    if (!enabled) {
      const revRes = await tx.query(
        `UPDATE sessions SET revoked_at = $1 WHERE user_id = $2 AND revoked_at IS NULL RETURNING id`,
        [nowIso, target.id]
      );
      revokedCount = revRes.rows.length;
    }

    await writeAudit(tx, {
      actorId: actor.id,
      userId: target.id,
      kind: enabled ? "account-enabled" : "account-disabled",
      detail: enabled
        ? `Enabled sign-in for ${target.id}.`
        : `Disabled sign-in for ${target.id}. Revoked ${revokedCount} session(s).`,
      meta: enabled ? {} : { revokedCount },
      now,
    });

    return { ok: true, record: { userId: target.id, status: nextStatus, revokedSessions: revokedCount } };
  });
}