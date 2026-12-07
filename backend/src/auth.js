import crypto from "node:crypto";
import {
  generateSessionToken,
  hashPassword,
  passwordProblems,
  sha256hex,
  verifyPassword,
} from "./crypto.js";
import { writeAudit } from "./audit.js";
import { getEffectivePermissions } from "./rbac.js";

export const LOCK_AFTER = 5;
export const LOCK_MINUTES = 15;
export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
export const SESSION_COOKIE_NAME = "officeos_session";

export const MESSAGES = {
  invalid: "That email and password don't match. Check them and try again.",
  locked: "Too many attempts. Try again later, or ask your administrator to unlock your account.",
  disabled: "This account can't sign in. Ask an Admin.",
  inactive: "This account can't sign in any more. Ask HR.",
  rateLimited: "Too many login attempts. Try again shortly.",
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

export async function loginWithPassword(
  db,
  { email, password, now = Date.now(), sessionTtlMs = SESSION_TTL_MS }
) {
  const key = String(email ?? "").trim().toLowerCase();
  const pw = String(password ?? "");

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
           WHERE user_id = $1`,
          [user.id]
        )
      : { rows: [] };
    const cred = credRes.rows[0] ?? null;

    // Check existing lockout on either known account or unknown-email slot.
    let lockedUntilMs = null;
    if (cred?.locked_until) {
      const t = new Date(cred.locked_until).getTime();
      if (t > now) lockedUntilMs = t;
    } else if (!cred && key) {
      const attRes = await tx.query(
        "SELECT failed_count, locked_until FROM login_attempts WHERE email = $1",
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
        meta: { reason: "locked", email: key },
        now,
      });
      return { ok: false, error: MESSAGES.locked, field: null, httpStatus: 423 };
    }

    const passwordOk = user && cred?.hash ? await verifyPassword(pw, cred) : false;

    if (!passwordOk) {
      let lockedNow = false;
      if (cred) {
        const prevLockedExpired = cred.locked_until && new Date(cred.locked_until).getTime() <= now;
        const nextCount = (prevLockedExpired ? 0 : cred.failed_count) + 1;
        if (nextCount >= LOCK_AFTER) {
          lockedNow = true;
          const lockUntil = new Date(now + LOCK_MINUTES * 60_000).toISOString();
          await tx.query(
            `UPDATE credentials
             SET failed_count = 0, locked_until = $1, updated_at = $2
             WHERE user_id = $3`,
            [lockUntil, new Date(now).toISOString(), user.id]
          );
        } else {
          await tx.query(
            `UPDATE credentials
             SET failed_count = $1, locked_until = NULL, updated_at = $2
             WHERE user_id = $3`,
            [nextCount, new Date(now).toISOString(), user.id]
          );
        }
      } else if (key) {
        const attRes = await tx.query(
          "SELECT failed_count, locked_until FROM login_attempts WHERE email = $1",
          [key]
        );
        const slot = attRes.rows[0];
        const prevExpired = slot?.locked_until && new Date(slot.locked_until).getTime() <= now;
        const nextCount = (slot && !prevExpired ? slot.failed_count : 0) + 1;
        if (nextCount >= LOCK_AFTER) {
          lockedNow = true;
          const lockUntil = new Date(now + LOCK_MINUTES * 60_000).toISOString();
          await tx.query(
            `INSERT INTO login_attempts (email, failed_count, locked_until, updated_at)
             VALUES ($1, 0, $2, $3)
             ON CONFLICT (email) DO UPDATE SET
               failed_count = 0,
               locked_until = EXCLUDED.locked_until,
               updated_at = EXCLUDED.updated_at`,
            [key, lockUntil, new Date(now).toISOString()]
          );
        } else {
          await tx.query(
            `INSERT INTO login_attempts (email, failed_count, locked_until, updated_at)
             VALUES ($1, $2, NULL, $3)
             ON CONFLICT (email) DO UPDATE SET
               failed_count = EXCLUDED.failed_count,
               locked_until = NULL,
               updated_at = EXCLUDED.updated_at`,
            [key, nextCount, new Date(now).toISOString()]
          );
        }
      }

      await writeAudit(tx, {
        actorId: user?.id ?? null,
        userId: user?.id ?? null,
        kind: "signin-failed",
        detail: lockedNow ? `${LOCK_AFTER} failed sign-ins in a row.` : "Invalid email or password.",
        meta: { reason: "invalid-credentials", locked: lockedNow, email: key },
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
       SET failed_count = 0, locked_until = NULL, updated_at = $1
       WHERE user_id = $2`,
      [new Date(now).toISOString(), user.id]
    );

    const token = generateSessionToken();
    const tokenHash = sha256hex(token);
    const sessionId = `SES-${crypto.randomUUID()}`;
    const expiresAt = new Date(now + sessionTtlMs);

    await tx.query(
      `INSERT INTO sessions (id, user_id, token_hash, expires_at, created_at)
       VALUES ($1, $2, $3, $4, $5)`,
      [sessionId, user.id, tokenHash, expiresAt.toISOString(), new Date(now).toISOString()]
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
  { userId, currentPassword, newPassword, now = Date.now() }
) {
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
       FROM credentials WHERE user_id = $1`,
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
      [next.salt, next.hash, next.algo, next.iterations, new Date(now).toISOString(), userId]
    );

    await writeAudit(tx, {
      actorId: userId,
      userId,
      kind: cred.must_change ? "password-set" : "password-changed",
      detail: cred.must_change ? "Set their own password at first sign-in." : "Changed their own password.",
      meta: {},
      now,
    });

    return { ok: true, record: { changed: true } };
  });
}