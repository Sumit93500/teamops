import crypto from "node:crypto";
import { assertValidSchemaName, createDb } from "../../db/pool.js";
import { runMigrations } from "../../db/migrate.js";

export async function createTestDb({ migrate = true } = {}) {
  const connectionString = process.env.DATABASE_URL;
  if (connectionString) {
    const schema = `test_${process.pid}_${crypto.randomBytes(4).toString("hex")}`;
    assertValidSchemaName(schema);
    const db = await createDb(undefined, { connectionString, schema });
    if (migrate) {
      await runMigrations(db);
    }
    const origClose = db.close;
    db.close = async () => {
      try {
        await db.query(`DROP SCHEMA IF EXISTS "${schema}" CASCADE`);
      } finally {
        await origClose();
      }
    };
    return db;
  }

  const db = await createDb();
  if (migrate) {
    await runMigrations(db);
  }
  return db;
}