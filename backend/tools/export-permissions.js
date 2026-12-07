import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "../..");
const DEFAULT_OUT = path.resolve(__dirname, "../generated/permissions.json");

export async function buildPermissionsSnapshot(repoRoot = REPO_ROOT) {
  const permUrl = pathToFileURL(path.join(repoRoot, "assets/js/config/permissions.js")).href;
  const rolesUrl = pathToFileURL(path.join(repoRoot, "assets/js/config/roles.js")).href;
  const { PERMISSIONS, ALL_PERMISSIONS } = await import(permUrl);
  const { ROLES, ROLE_KEYS, OVERRIDABLE, ADMIN_HELD_BACK } = await import(rolesUrl);

  const modules = Object.keys(PERMISSIONS);
  const overridableSet = new Set(OVERRIDABLE);
  const permissions = Object.entries(PERMISSIONS).flatMap(([module, actions]) =>
    actions.map((action) => {
      const id = `${module}:${action}`;
      return { id, module, action, overridable: overridableSet.has(id) };
    })
  );

  const roles = Object.fromEntries(
    ROLE_KEYS.map((key) => {
      const r = ROLES[key];
      return [
        key,
        {
          key: r.key,
          label: r.label,
          landing: r.landing,
          dataScope: r.dataScope,
          scopeLabel: r.scopeLabel,
          permissions: [...r.permissions],
        },
      ];
    })
  );

  const roleCounts = Object.fromEntries(ROLE_KEYS.map((k) => [k, roles[k].permissions.length]));

  return {
    source: {
      permissions: "assets/js/config/permissions.js",
      roles: "assets/js/config/roles.js",
    },
    modules,
    permissions,
    allPermissions: [...ALL_PERMISSIONS],
    overridable: [...OVERRIDABLE],
    adminHeldBack: [...ADMIN_HELD_BACK],
    roles,
    counts: {
      modules: modules.length,
      permissions: ALL_PERMISSIONS.length,
      overridable: OVERRIDABLE.length,
      roles: roleCounts,
    },
  };
}

export async function exportPermissions(outPath = DEFAULT_OUT, repoRoot = REPO_ROOT) {
  const snapshot = await buildPermissionsSnapshot(repoRoot);
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(snapshot, null, 2) + "\n", "utf8");
  return snapshot;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const snapshot = await exportPermissions();
  console.log(
    `Exported ${snapshot.counts.permissions} permissions in ${snapshot.counts.modules} modules (${snapshot.counts.overridable} overridable) -> backend/generated/permissions.json`
  );
}