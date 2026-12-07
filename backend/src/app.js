import express from "express";
import {
  adminResetPassword,
  authenticateSessionToken,
  changeOwnPassword,
  inviteUser,
  loginWithPassword,
  logoutSession,
  MESSAGES,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
  setAccountEnabled,
  setPasswordWithToken,
  unlockAccount,
} from "./auth.js";
import { capEmail, writeAudit } from "./audit.js";
import { createRateLimiter } from "./rate-limit.js";
import { requireAuth, requirePermission, setPermissionOverrides } from "./rbac.js";

function parseCookies(header) {
  const out = {};
  if (!header || typeof header !== "string") return out;
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const name = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    if (!name) continue;
    try {
      out[name] = decodeURIComponent(val);
    } catch {
      out[name] = val;
    }
  }
  return out;
}

function buildCookieHeader(name, value, { maxAgeSec, secure }) {
  const parts = [
    `${name}=${encodeURIComponent(value)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${maxAgeSec}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

function parseAllowedOrigins(raw) {
  return new Set(
    String(raw ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean)
      .map((s) => {
        try {
          return new URL(s).origin;
        } catch {
          return s;
        }
      })
  );
}

const MUTATING_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

export function createApp({
  db,
  now = () => Date.now(),
  sessionTtlMs = SESSION_TTL_MS,
  cookieSecure = process.env.NODE_ENV === "production" || process.env.COOKIE_SECURE === "true",
  trustProxy = Number(process.env.TRUST_PROXY ?? (process.env.NODE_ENV === "production" ? 1 : 0)),
  allowedOrigins = process.env.ALLOWED_ORIGINS ?? "",
  rateLimit = { ipMaxAttempts: 20, emailMaxAttempts: 10, windowMs: 60_000 },
  verifyPasswordFn = undefined,
  mailer = undefined,
  registerRoutes = null,
} = {}) {
  const app = express();
  app.set("trust proxy", trustProxy);
  app.use(express.json());

  const configuredOrigins = parseAllowedOrigins(allowedOrigins);

  // Reject state-changing requests carrying a disallowed Origin header.
  app.use((req, res, next) => {
    if (!MUTATING_METHODS.has(req.method)) return next();
    const rawOrigin = req.headers.origin;
    if (!rawOrigin) return next();
    let parsedOrigin = null;
    try {
      parsedOrigin = new URL(rawOrigin).origin;
    } catch {
      parsedOrigin = null;
    }
    const host = req.get("host");
    const selfOrigin = host ? `${req.protocol}://${host}` : null;
    if (parsedOrigin && (parsedOrigin === selfOrigin || configuredOrigins.has(parsedOrigin))) {
      return next();
    }
    return res.status(403).json({ ok: false, error: "Origin not allowed.", field: null });
  });

  const ipMax = rateLimit.ipMaxAttempts ?? rateLimit.maxAttempts ?? 20;
  const emailMax = rateLimit.emailMaxAttempts ?? rateLimit.maxAttempts ?? 10;
  const windowMs = rateLimit.windowMs ?? 60_000;

  const ipLimiter = createRateLimiter({ maxAttempts: ipMax, windowMs, now });
  const emailLimiter = createRateLimiter({ maxAttempts: emailMax, windowMs, now });

  app.use(async (req, res, next) => {
    req.db = db;
    req.now = now;
    const cookies = parseCookies(req.headers.cookie);
    req.sessionToken = cookies[SESSION_COOKIE_NAME] ?? null;
    req.auth = await authenticateSessionToken(db, req.sessionToken, now());
    next();
  });

  app.post("/auth/login", async (req, res) => {
    const ip = req.ip || req.socket?.remoteAddress || "unknown";
    const { email, password } = req.body ?? {};
    const cleanEmail = String(email ?? "").trim().toLowerCase();

    const ipCheck = ipLimiter.check(`ip:${ip}`);
    const emailCheck = cleanEmail ? emailLimiter.check(`email:${cleanEmail}`) : { allowed: true, shouldAudit: false };

    if (!ipCheck.allowed || !emailCheck.allowed) {
      if (!ipCheck.allowed && ipCheck.shouldAudit) {
        await writeAudit(db, {
          actorId: null,
          userId: null,
          kind: "signin-rate-limited",
          detail: "Login rate limit exceeded by IP.",
          meta: { keyType: "ip", key: `ip:${ip}`, retryAfterSec: ipCheck.retryAfterSec },
          now: new Date(now()),
        });
      }
      if (!emailCheck.allowed && emailCheck.shouldAudit) {
        await writeAudit(db, {
          actorId: null,
          userId: null,
          kind: "signin-rate-limited",
          detail: "Login rate limit exceeded by email.",
          meta: { keyType: "email", key: `email:${capEmail(cleanEmail)}`, email: capEmail(cleanEmail), retryAfterSec: emailCheck.retryAfterSec },
          now: new Date(now()),
        });
      }
      const retryAfter = Math.max(ipCheck.retryAfterSec ?? 0, emailCheck.retryAfterSec ?? 0, 1);
      res.setHeader("Retry-After", String(retryAfter));
      return res.status(429).json({ ok: false, error: MESSAGES.rateLimited, field: null });
    }

    const result = await loginWithPassword(db, {
      email,
      password,
      now: now(),
      sessionTtlMs,
      verifyPasswordFn,
    });

    if (!result.ok) {
      return res.status(result.httpStatus ?? 401).json({
        ok: false,
        error: result.error,
        field: result.field ?? null,
      });
    }

    res.setHeader(
      "Set-Cookie",
      buildCookieHeader(SESSION_COOKIE_NAME, result.token, {
        maxAgeSec: Math.floor(sessionTtlMs / 1000),
        secure: cookieSecure,
      })
    );
    return res.json({ ok: true, record: result.record });
  });

  app.post("/auth/logout", async (req, res) => {
    const result = await logoutSession(db, {
      sessionId: req.auth?.sessionId ?? null,
      userId: req.auth?.user?.id ?? null,
      now: now(),
    });
    res.setHeader(
      "Set-Cookie",
      buildCookieHeader(SESSION_COOKIE_NAME, "", {
        maxAgeSec: 0,
        secure: cookieSecure,
      })
    );
    return res.json({ ok: true, record: result.record });
  });

  app.get("/auth/me", requireAuth({ allowMustChange: true }), (req, res) => {
    return res.json({
      ok: true,
      record: {
        user: req.auth.user,
        mustChange: req.auth.mustChange,
        permissions: req.auth.permissions,
      },
    });
  });

  app.post("/auth/change-password", requireAuth({ allowMustChange: true }), async (req, res) => {
    const body = req.body ?? {};
    const currentPassword = body.currentPassword ?? body.current ?? "";
    const newPassword = body.newPassword ?? body.password ?? "";
    const result = await changeOwnPassword(db, {
      userId: req.auth.user.id,
      currentPassword,
      newPassword,
      currentSessionId: req.auth.sessionId,
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({
        ok: false,
        error: result.error,
        field: result.field ?? null,
      });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.post("/auth/set-password", async (req, res) => {
    const body = req.body ?? {};
    const token = body.token ?? "";
    const newPassword = body.newPassword ?? body.password ?? "";
    const result = await setPasswordWithToken(db, { token, newPassword, now: now() });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({
        ok: false,
        error: result.error,
        field: result.field ?? null,
      });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.post("/admin/users/:id/invite", requirePermission("users:create"), async (req, res) => {
    const result = await inviteUser(db, {
      actorId: req.auth.user.id,
      targetUserId: req.params.id,
      now: now(),
      mailer,
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.post("/admin/users/:id/reset-password", requirePermission("users:reset-password"), async (req, res) => {
    const result = await adminResetPassword(db, {
      actorId: req.auth.user.id,
      targetUserId: req.params.id,
      now: now(),
      mailer,
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.post("/admin/users/:id/unlock", requirePermission("users:edit"), async (req, res) => {
    const result = await unlockAccount(db, {
      actorId: req.auth.user.id,
      targetUserId: req.params.id,
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.post("/admin/users/:id/disable", requirePermission("users:deactivate"), async (req, res) => {
    const result = await setAccountEnabled(db, {
      actorId: req.auth.user.id,
      targetUserId: req.params.id,
      enabled: false,
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.post("/admin/users/:id/enable", requirePermission("users:deactivate"), async (req, res) => {
    const result = await setAccountEnabled(db, {
      actorId: req.auth.user.id,
      targetUserId: req.params.id,
      enabled: true,
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.put("/rbac/users/:userId/overrides", requirePermission("roles:manage"), async (req, res) => {
    const { grants = [], denies = [] } = req.body ?? {};
    const result = await setPermissionOverrides(db, {
      actorId: req.auth.user.id,
      targetUserId: req.params.userId,
      grants,
      denies,
      now: new Date(now()),
    });
    if (!result.ok) {
      return res.status(400).json({
        ok: false,
        error: result.error,
        field: result.field ?? null,
      });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.get("/api/audit", requirePermission("audit:view"), async (req, res) => {
    const rows = await db.query(
      "SELECT id, at, actor_id, user_id, kind, detail, meta FROM audit_log ORDER BY id DESC LIMIT 100"
    );
    return res.json({ ok: true, record: { entries: rows.rows } });
  });

  if (typeof registerRoutes === "function") {
    registerRoutes(app, { requireAuth, requirePermission });
  }

  app.use((err, req, res, _next) => {
    console.error(err);
    res.status(500).json({ ok: false, error: "Internal server error.", field: null });
  });

  return { app, ipLimiter, emailLimiter };
}