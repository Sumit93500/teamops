import { spawnSync } from "node:child_process";
import crypto from "node:crypto";
import path from "node:path";
import { after } from "node:test";
import { fileURLToPath } from "node:url";
import { assertValidSchemaName, createDb } from "../../db/pool.js";
import { runMigrations } from "../../db/migrate.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DROP_SCRIPT = path.join(__dirname, "drop-schema.js");

// Tracks every schema created via DATABASE_URL so failing tests never leave schemas behind.
const activeSchemas = new Map(); // schema -> { db, connectionString }
let hooksRegistered = false;

async function dropRegisteredSchemas() {
  const entries = [...activeSchemas.entries()];
  for (const [schema, entry] of entries) {
    activeSchemas.delete(schema);
    try {
      await entry.db.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
    } catch {
      // ignore if already closed; exit handler acts as last resort
    }
    try {
      await entry.origClose();
    } catch {
      // ignore double close
    }
  }
}

function syncExitCleanup() {
  if (activeSchemas.size === 0) return;
  const byConn = new Map();
  for (const [schema, entry] of activeSchemas.entries()) {
    const arr = byConn.get(entry.connectionString) ?? [];
    arr.push(schema);
    byConn.set(entry.connectionString, arr);
  }
  activeSchemas.clear();
  for (const [conn, schemas] of byConn.entries()) {
    spawnSync(process.execPath, [DROP_SCRIPT, conn, ...schemas], { stdio: "ignore" });
  }
}

function ensureProcessHooks() {
  if (hooksRegistered) return;
  hooksRegistered = true;
  process.on("beforeExit", () => {
    void dropRegisteredSchemas();
  });
  process.on("exit", syncExitCleanup);
}

// Exported for testing cleanup guarantees on simulated failures.
export function _getActiveTestSchemas() {
  return [...activeSchemas.keys()];
}

export async function createTestDb({ migrate = true, onDrop = null } = {}) {
  const connectionString = process.env.DATABASE_URL;
  if (connectionString) {
    ensureProcessHooks();
    const schema = `test_${process.pid}_${crypto.randomBytes(4).toString("hex")}`;
    assertValidSchemaName(schema);
    const db = await createDb(undefined, { connectionString, schema });
    if (migrate) {
      await runMigrations(db);
    }
    const origClose = db.close;
    activeSchemas.set(schema, { db, connectionString, origClose });

    db.close = async () => {
      if (!activeSchemas.has(schema)) return;
      activeSchemas.delete(schema);
      try {
        await db.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
        if (typeof onDrop === "function") onDrop(schema);
      } finally {
        await origClose();
      }
    };
    try {
      after(async () => {
        await db.close();
      });
    } catch {
      // outside a test runner context; process exit hooks still clean up
    }
    return db;
  }

  const db = await createDb();
  if (migrate) {
    await runMigrations(db);
  }
  return db;
}