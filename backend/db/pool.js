import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const { Pool } = pg;

// Wraps node-postgres (when DATABASE_URL is set) or PGlite behind { query, exec, transaction, close }.
export async function createDb(dataDir = undefined, { connectionString = process.env.DATABASE_URL } = {}) {
  if (connectionString) {
    const pool = new Pool({ connectionString });
    const query = (sql, params = []) => pool.query(sql, params);
    const exec = (sql) => pool.query(sql);
    const transaction = async (fn) => {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const result = await fn({
          query: (sql, params = []) => client.query(sql, params),
          exec: (sql) => client.query(sql),
        });
        await client.query("COMMIT");
        return result;
      } catch (err) {
        try {
          await client.query("ROLLBACK");
        } catch {
          // ignore rollback error after failed query
        }
        throw err;
      } finally {
        client.release();
      }
    };
    const close = () => pool.end();
    return { query, exec, transaction, close, dialect: "pg" };
  }

  const client = dataDir ? new PGlite(dataDir) : new PGlite();
  await client.waitReady;

  const query = (sql, params = []) => client.query(sql, params);
  const exec = (sql) => client.exec(sql);

  let txQueue = Promise.resolve();
  const transaction = (fn) => {
    const run = async () => {
      await client.query("BEGIN");
      try {
        const result = await fn({ query, exec });
        await client.query("COMMIT");
        return result;
      } catch (err) {
        try {
          await client.query("ROLLBACK");
        } catch {
          // ignore rollback error after failed query
        }
        throw err;
      }
    };
    const next = txQueue.then(run, run);
    txQueue = next.catch(() => {});
    return next;
  };

  const close = () => client.close();

  return { query, exec, transaction, close, dialect: "pglite" };
}