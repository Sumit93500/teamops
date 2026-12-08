import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { writeAudit } from "./audit.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_PERMISSIONS_PATH = path.resolve(__dirname, "../generated/permissions.json");

export function loadPermissionsSnapshot(filePath = DEFAULT_PERMISSIONS_PATH) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

export async function syncPermissions(db, snapshot = loadPermissionsSnapshot()) {
  await db.transaction(async (tx) => {
    for (const r of Object.values(snapshot.roles)) {
      await tx.query(
        `INSERT INTO roles (key, label, landing, data_scope, scope_label)
         VALUES ($1, $2, $3, $4, $5)
         ON CONFLICT (key) DO UPDATE SET
           label = EXCLUDED.label,
           landing = EXCLUDED.landing,
           data_scope = EXCLUDED.data_scope,
           scope_label = EXCLUDED.scope_label`,
        [r.key, r.label, r.landing, r.dataScope, r.scopeLabel]
      );
    }

    for (const p of snapshot.permissions) {
      await tx.query(
        `INSERT INTO permissions (id, module, action, overridable)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (id) DO UPDATE SET
           module = EXCLUDED.module,
           action = EXCLUDED.action,
           overridable = EXCLUDED.overridable`,
        [p.id, p.module, p.action, Boolean(p.overridable)]
      );
    }

    for (const r of Object.values(snapshot.roles)) {
      await tx.query("DELETE FROM role_permissions WHERE role_key = $1", [r.key]);
      for (const permId of r.permissions) {
        await tx.query(
          `INSERT INTO role_permissions (role_key, permission_id)
           VALUES ($1, $2)
           ON CONFLICT DO NOTHING`,
          [r.key, permId]
        );
      }
    }
  });
}

export async function getEffectivePermissions(dbOrTx, user) {
  if (!user || user.status === "inactive") return [];

  const roleRes = await dbOrTx.query(
    `SELECT permission_id FROM role_permissions WHERE role_key = $1`,
    [user.role]
  );
  const perms = new Set(roleRes.rows.map((r) => r.permission_id));

  if (user.role !== "admin") {
    const ovRes = await dbOrTx.query(
      `SELECT o.permission_id, o.effect
       FROM user_permission_overrides o
       JOIN permissions p ON p.id = o.permission_id
       WHERE o.user_id = $1 AND p.overridable = TRUE`,
      [user.id]
    );
    for (const row of ovRes.rows) {
      if (row.effect === "grant") perms.add(row.permission_id);
      else if (row.effect === "deny") perms.delete(row.permission_id);
    }
  }

  return [...perms];
}

export function can(permissions, permission) {
  return Array.isArray(permissions) && permissions.includes(permission);
}

const LANDING_PERMISSION = {
  admin: "attendance:view-all",
  hr: "leave:approve",
  fin: "dashboard:finance",
  emp: "dashboard:view",
  it: "dashboard:view",
};

export async function setPermissionOverrides(
  db,
  { actorId, targetUserId, grants = [], denies = [], now = new Date() }
) {
  if (!Array.isArray(grants) || !Array.isArray(denies)) {
    return { ok: false, error: "Permission overrides must be lists of permissions.", field: "grants" };
  }
  const uniqueGrants = [...new Set(grants)];
  const uniqueDenies = [...new Set(denies)];

  const overlap = uniqueGrants.find((p) => uniqueDenies.includes(p));
  if (overlap) {
    return { ok: false, error: `${overlap} can't be both granted and denied.`, field: "grants" };
  }

  return db.transaction(async (tx) => {
    const actorRes = await tx.query("SELECT id, role, status FROM users WHERE id = $1", [actorId]);
    const actor = actorRes.rows[0];
    if (!actor || actor.status === "inactive" || actor.role !== "admin") {
      return { ok: false, error: "Only an Admin can change permission overrides.", field: null };
    }

    const targetRes = await tx.query("SELECT id, role, status FROM users WHERE id = $1", [targetUserId]);
    const target = targetRes.rows[0];
    if (!target) {
      return { ok: false, error: "Employee not found.", field: "userId" };
    }
    if (actor.id === target.id) {
      return { ok: false, error: "You can't change your own permission overrides.", field: null };
    }
    if (target.role === "admin") {
      return {
        ok: false,
        error: "An Admin holds every permission, so an Admin can't have permission overrides.",
        field: null,
      };
    }

    const landing = LANDING_PERMISSION[target.role];
    if (landing && uniqueDenies.includes(landing)) {
      return {
        ok: false,
        error: `${landing} can't be denied: it opens the role's dashboard.`,
        field: "denies",
      };
    }

    const requested = [...uniqueGrants, ...uniqueDenies];
    if (requested.length > 0) {
      const pRes = await tx.query(
        "SELECT id, overridable FROM permissions WHERE id = ANY($1::text[])",
        [requested]
      );
      const byId = new Map(pRes.rows.map((r) => [r.id, r.overridable]));
      for (const p of requested) {
        if (!byId.has(p)) {
          return { ok: false, error: `Unknown permission: ${p}.`, field: "grants" };
        }
        if (!byId.get(p)) {
          return { ok: false, error: `${p} can't be granted or denied: it stays with the role.`, field: "grants" };
        }
      }
    }

    await tx.query("DELETE FROM user_permission_overrides WHERE user_id = $1", [targetUserId]);
    for (const p of uniqueGrants) {
      await tx.query(
        `INSERT INTO user_permission_overrides (user_id, permission_id, effect, granted_by, created_at)
         VALUES ($1, $2, 'grant', $3, $4)`,
        [targetUserId, p, actorId, (now instanceof Date ? now : new Date(now)).toISOString()]
      );
    }
    for (const p of uniqueDenies) {
      await tx.query(
        `INSERT INTO user_permission_overrides (user_id, permission_id, effect, granted_by, created_at)
         VALUES ($1, $2, 'deny', $3, $4)`,
        [targetUserId, p, actorId, (now instanceof Date ? now : new Date(now)).toISOString()]
      );
    }

    await writeAudit(tx, {
      actorId,
      userId: targetUserId,
      kind: "permission-override",
      detail: `Updated permission overrides for ${targetUserId}.`,
      meta: { grants: uniqueGrants, denies: uniqueDenies },
      now,
    });

    const permissions = await getEffectivePermissions(tx, target);
    return {
      ok: true,
      record: { userId: targetUserId, grants: uniqueGrants, denies: uniqueDenies, permissions },
    };
  });
}

async function emitDenied(req, meta, detail) {
  const recorder = req.recordAccessDenied;
  if (typeof recorder === "function") {
    await recorder(req.db, {
      actorId: req.auth.user.id,
      userId: req.auth.user.id,
      permission: meta.permission ?? null,
      method: req.method,
      routePattern: req.route?.path ?? req.path,
      path: req.originalUrl || req.path,
      detail,
      now: req.now(),
    });
  } else {
    await writeAudit(req.db, {
      actorId: req.auth.user.id,
      userId: req.auth.user.id,
      kind: "access-denied",
      detail,
      meta: { ...meta, method: req.method, path: req.originalUrl || req.path },
      now: new Date(req.now()),
    });
  }
}

export function requireAuth({ allowMustChange = false } = {}) {
  return async (req, res, next) => {
    if (!req.auth) {
      return res.status(401).json({ ok: false, error: "Sign in required.", field: null });
    }
    if (!allowMustChange && req.auth.mustChange) {
      await emitDenied(
        req,
        { reason: "must-change" },
        "Password change required before accessing this endpoint."
      );
      return res.status(403).json({
        ok: false,
        error: "You must change your password before continuing.",
        field: "password",
      });
    }
    return next();
  };
}

export function requirePermission(permission) {
  return async (req, res, next) => {
    if (!req.auth) {
      return res.status(401).json({ ok: false, error: "Sign in required.", field: null });
    }
    if (req.auth.mustChange) {
      await emitDenied(
        req,
        { reason: "must-change", permission },
        "Password change required before accessing this endpoint."
      );
      return res.status(403).json({
        ok: false,
        error: "You must change your password before continuing.",
        field: "password",
      });
    }
    if (!can(req.auth.permissions, permission)) {
      await emitDenied(req, { permission }, `Denied permission: ${permission}`);
      return res.status(403).json({
        ok: false,
        error: "You don't have permission to do that.",
        field: null,
      });
    }
    return next();
  };
}