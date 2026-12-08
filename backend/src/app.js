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
import { can, requireAuth, requirePermission, setPermissionOverrides } from "./rbac.js";
import { checkIn, checkOut, getAttendanceDay } from "./attendance.js";
import { dayNo, officeNow } from "./geo.js";
import {
  cancelPlaceChange,
  completePlaceChange,
  decidePlaceChange,
  decidePlaceReview,
  decideTemporaryPlace,
  getPlaceChange,
  getPlaceChoices,
  getPlaceSettings,
  listPlacesToReview,
  pinPlace,
  requestPlaceChange,
  requestTemporaryPlace,
  savePlaceSettings,
  setExtraOffices,
  setHomeEligible,
} from "./places.js";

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

  // ---------- attendance (CI2) ----------
  app.post("/api/attendance/check-in", requirePermission("attendance:mark"), async (req, res) => {
    const body = req.body ?? {};
    const reading = body.lat !== undefined && body.lng !== undefined
      ? { lat: body.lat, lng: body.lng, accuracyM: body.accuracyM ?? body.accuracy }
      : body.reading ?? null;
    const result = await checkIn(db, {
      userId: req.auth.user.id,
      userPerms: req.auth.permissions,
      placeRef: body.placeRef ?? body.place ?? null,
      reading,
      source: body.source ?? "manual",
      deviceToken: body.deviceToken ?? req.headers["x-device-token"] ?? null,
      deviceLabel: body.deviceLabel ?? req.headers["user-agent"] ?? "",
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.post("/api/attendance/check-out", requirePermission("attendance:mark"), async (req, res) => {
    const body = req.body ?? {};
    const reading = body.lat !== undefined && body.lng !== undefined
      ? { lat: body.lat, lng: body.lng, accuracyM: body.accuracyM ?? body.accuracy }
      : body.reading ?? null;
    const result = await checkOut(db, {
      userId: req.auth.user.id,
      userPerms: req.auth.permissions,
      reading,
      source: body.source ?? "manual",
      deviceToken: body.deviceToken ?? req.headers["x-device-token"] ?? null,
      deviceLabel: body.deviceLabel ?? req.headers["user-agent"] ?? "",
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.get("/api/attendance/today", requirePermission("attendance:view-own"), async (req, res) => {
    const today = officeNow(now()).date;
    const record = await getAttendanceDay(db, { userId: req.auth.user.id, date: today });
    return res.json({ ok: true, record });
  });

  app.get("/api/attendance/days/:date", requirePermission("attendance:view-own"), async (req, res) => {
    if (dayNo(req.params.date) === null) {
      return res.status(400).json({ ok: false, error: "Invalid date format (YYYY-MM-DD).", field: "date" });
    }
    const record = await getAttendanceDay(db, { userId: req.auth.user.id, date: req.params.date });
    return res.json({ ok: true, record });
  });

  // ---------- places & check-in settings (CI2) ----------
  app.get("/api/places/choices", requirePermission("attendance:mark"), async (req, res) => {
    const choices = await getPlaceChoices(db, {
      userId: req.auth.user.id,
      userPerms: req.auth.permissions,
      date: officeNow(now()).date,
    });
    return res.json({ ok: true, record: { choices } });
  });

  app.get("/api/places/settings", requireAuth(), async (req, res) => {
    if (!can(req.auth.permissions, "users:edit") && !can(req.auth.permissions, "offices:view")) {
      await writeAudit(db, {
        actorId: req.auth.user.id,
        userId: req.auth.user.id,
        kind: "access-denied",
        detail: "Denied place settings read",
        meta: { permission: "offices:view", method: req.method, path: req.originalUrl || req.path },
        now: new Date(now()),
      });
      return res.status(403).json({ ok: false, error: "You don't have permission to do that.", field: null });
    }
    const settings = await getPlaceSettings(db);
    return res.json({ ok: true, record: settings });
  });

  app.put("/api/places/settings", requirePermission("users:edit"), async (req, res) => {
    const result = await savePlaceSettings(db, {
      actorId: req.auth.user.id,
      changes: req.body ?? {},
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.put("/api/places/users/:userId/home-eligible", requirePermission("users:edit"), async (req, res) => {
    const result = await setHomeEligible(db, {
      actorId: req.auth.user.id,
      targetUserId: req.params.userId,
      eligible: req.body?.homeEligible ?? req.body?.eligible,
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.put("/api/places/users/:userId/extra-offices", requirePermission("users:edit"), async (req, res) => {
    const result = await setExtraOffices(db, {
      actorId: req.auth.user.id,
      targetUserId: req.params.userId,
      officeIds: req.body?.officeIds,
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.post("/api/places/temporary", requirePermission("places:request"), async (req, res) => {
    const body = req.body ?? {};
    const result = await requestTemporaryPlace(db, {
      userId: req.auth.user.id,
      name: body.name,
      from: body.from,
      to: body.to,
      reason: body.reason,
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.post("/api/places/temporary/:id/decide", requirePermission("places:approve"), async (req, res) => {
    const body = req.body ?? {};
    const result = await decideTemporaryPlace(db, {
      actorId: req.auth.user.id,
      actorPerms: req.auth.permissions,
      placeId: req.params.id,
      decision: body.decision,
      note: body.note ?? "",
      expectedVersion: body.version,
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.get("/api/places/review", requireAuth(), async (req, res) => {
    if (!can(req.auth.permissions, "users:edit") && !can(req.auth.permissions, "places:approve")) {
      await writeAudit(db, {
        actorId: req.auth.user.id,
        userId: req.auth.user.id,
        kind: "access-denied",
        detail: "Denied places review list",
        meta: { permission: "users:edit", method: req.method, path: req.originalUrl || req.path },
        now: new Date(now()),
      });
      return res.status(403).json({ ok: false, error: "You don't have permission to do that.", field: null });
    }
    const places = await listPlacesToReview(db, { viewerId: req.auth.user.id, viewerPerms: req.auth.permissions });
    return res.json({ ok: true, record: { places } });
  });

  app.post("/api/places/:id/review", requirePermission("users:edit"), async (req, res) => {
    const body = req.body ?? {};
    const result = await decidePlaceReview(db, {
      actorId: req.auth.user.id,
      placeId: req.params.id,
      decision: body.decision,
      note: body.note ?? "",
      expectedVersion: body.version,
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.post("/api/places/:id/pin", requirePermission("places:manage"), async (req, res) => {
    const body = req.body ?? {};
    const result = await pinPlace(db, {
      actorId: req.auth.user.id,
      actorPerms: req.auth.permissions,
      placeId: req.params.id,
      lat: body.lat,
      lng: body.lng,
      note: body.note ?? "",
      expectedVersion: body.version,
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.post("/api/places/:id/change-requests", requirePermission("places:request"), async (req, res) => {
    const result = await requestPlaceChange(db, {
      userId: req.auth.user.id,
      placeId: req.params.id,
      reason: req.body?.reason ?? "",
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.get("/api/places/change-requests/:id", requireAuth(), async (req, res) => {
    const result = await getPlaceChange(db, {
      viewerId: req.auth.user.id,
      viewerPerms: req.auth.permissions,
      changeId: req.params.id,
      now: now(),
    });
    if (result === null) return res.status(404).json({ ok: false, error: "Not found.", field: null });
    if (result === false) {
      await writeAudit(db, {
        actorId: req.auth.user.id,
        userId: req.auth.user.id,
        kind: "access-denied",
        detail: "Denied place change request read",
        meta: { changeId: req.params.id, method: req.method, path: req.originalUrl || req.path },
        now: new Date(now()),
      });
      return res.status(403).json({ ok: false, error: "You don't have permission to do that.", field: null });
    }
    return res.json({ ok: true, record: result });
  });

  app.post("/api/places/change-requests/:id/decide", requirePermission("places:approve"), async (req, res) => {
    const body = req.body ?? {};
    const result = await decidePlaceChange(db, {
      actorId: req.auth.user.id,
      actorPerms: req.auth.permissions,
      changeId: req.params.id,
      decision: body.decision,
      note: body.note ?? "",
      expectedVersion: body.version,
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.post("/api/places/change-requests/:id/complete", requireAuth(), async (req, res) => {
    const settings = await getPlaceSettings(db);
    const allowed =
      can(req.auth.permissions, "places:manage") ||
      Boolean(settings.manageDepartment && req.auth.user.department === settings.manageDepartment);
    if (!allowed) {
      await writeAudit(db, {
        actorId: req.auth.user.id,
        userId: req.auth.user.id,
        kind: "access-denied",
        detail: "Denied permission: places:manage",
        meta: { permission: "places:manage", method: req.method, path: req.originalUrl || req.path },
        now: new Date(now()),
      });
      return res.status(403).json({ ok: false, error: "You don't have permission to do that.", field: null });
    }
    const body = req.body ?? {};
    const result = await completePlaceChange(db, {
      actorId: req.auth.user.id,
      actorPerms: req.auth.permissions,
      changeId: req.params.id,
      how: body.how,
      lat: body.lat,
      lng: body.lng,
      note: body.note ?? "",
      expectedVersion: body.version,
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
  });

  app.post("/api/places/change-requests/:id/cancel", requirePermission("places:request"), async (req, res) => {
    const result = await cancelPlaceChange(db, {
      userId: req.auth.user.id,
      changeId: req.params.id,
      expectedVersion: req.body?.version,
      now: now(),
    });
    if (!result.ok) {
      return res.status(result.httpStatus ?? 400).json({ ok: false, error: result.error, field: result.field ?? null });
    }
    return res.json({ ok: true, record: result.record });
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