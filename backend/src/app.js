import express from "express";
import {
  authenticateSessionToken,
  changeOwnPassword,
  loginWithPassword,
  logoutSession,
  MESSAGES,
  SESSION_COOKIE_NAME,
  SESSION_TTL_MS,
} from "./auth.js";
import { writeAudit } from "./audit.js";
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

export function createApp({
  db,
  now = () => Date.now(),
  sessionTtlMs = SESSION_TTL_MS,
  cookieSecure = process.env.NODE_ENV === "production" || process.env.COOKIE_SECURE === "true",
  rateLimit = { maxAttempts: 20, windowMs: 60_000 },
} = {}) {
  const app = express();
  app.use(express.json());

  const limiter = createRateLimiter({
    maxAttempts: rateLimit.maxAttempts,
    windowMs: rateLimit.windowMs,
    now,
  });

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
    const rl = limiter.check(ip);
    if (!rl.allowed) {
      await writeAudit(db, {
        actorId: null,
        userId: null,
        kind: "signin-rate-limited",
        detail: "Login rate limit exceeded.",
        meta: { ip, retryAfterSec: rl.retryAfterSec },
        now: new Date(now()),
      });
      res.setHeader("Retry-After", String(rl.retryAfterSec));
      return res.status(429).json({ ok: false, error: MESSAGES.rateLimited, field: null });
    }

    const { email, password } = req.body ?? {};
    const result = await loginWithPassword(db, {
      email,
      password,
      now: now(),
      sessionTtlMs,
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

  // Protected probe routes for RBAC enforcement checks
  app.get("/api/payroll/run", requirePermission("payroll:view"), (req, res) => {
    return res.json({ ok: true, record: { allowed: true, permission: "payroll:view" } });
  });

  app.get("/api/audit", requirePermission("audit:view"), async (req, res) => {
    const rows = await db.query(
      "SELECT id, at, actor_id, user_id, kind, detail, meta FROM audit_log ORDER BY id DESC LIMIT 100"
    );
    return res.json({ ok: true, record: { entries: rows.rows } });
  });

  app.use((err, req, res, _next) => {
    console.error(err);
    res.status(500).json({ ok: false, error: "Internal server error.", field: null });
  });

  return { app, limiter };
}