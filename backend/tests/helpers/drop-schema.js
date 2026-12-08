import pg from "pg";

const [, , connectionString, ...schemas] = process.argv;
if (!connectionString || schemas.length === 0) process.exit(0);

const pool = new pg.Pool({ connectionString, max: 1 });
try {
  for (const s of schemas) {
    if (/^[a-z0-9_]+$/.test(s)) {
      await pool.query(`DROP SCHEMA IF EXISTS "${s}" CASCADE`);
    }
  }
} finally {
  await pool.end();
}