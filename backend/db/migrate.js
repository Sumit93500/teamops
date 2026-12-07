import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDb } from "./pool.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MIGRATIONS_DIR = path.join(__dirname, "migrations");

export async function runMigrations(db, migrationsDir = MIGRATIONS_DIR) {
  await db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);

  const files = fs
    .readdirSync(migrationsDir)
    .filter((f) => f.endsWith(".sql"))
    .sort();

  const applied = [];
  for (const file of files) {
    const existing = await db.query(
      "SELECT version FROM schema_migrations WHERE version = $1",
      [file]
    );
    if (existing.rows.length > 0) continue;

    const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
    await db.transaction(async (tx) => {
      await tx.exec(sql);
      await tx.query("INSERT INTO schema_migrations (version) VALUES ($1)", [file]);
    });
    applied.push(file);
  }
  return applied;
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const usingPg = Boolean(process.env.DATABASE_URL);
  const dataDir = usingPg ? undefined : process.env.PGLITE_DIR || path.resolve(__dirname, "../.data/pglite");
  if (dataDir) fs.mkdirSync(dataDir, { recursive: true });
  const db = await createDb(dataDir);
  try {
    const applied = await runMigrations(db);
    console.log(applied.length ? `Applied migrations: ${applied.join(", ")}` : "Migrations up to date.");
  } finally {
    await db.close();
  }
}