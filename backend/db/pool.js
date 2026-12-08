import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

const { Pool } = pg;
const SCHEMA_RE = /^[a-z0-9_]+$/;
const RETRYABLE_TX_CODES = new Set(["40P01", "40001"]);

export class TransactionConflictError extends Error {
  constructor(message = "Please try again.", causeCode = "tx-conflict") {
    super(message);
    this.name = "TransactionConflictError";
    this.httpStatus = 409;
    this.field = null;
    this.code = causeCode;
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Retries transient deadlock (40P01) and serialization (40001) errors up to maxRetries times with 20-100ms jitter.
export async function withTxRetry(runAttempt, maxRetries = 3, delayFn = null) {
  for (let attempt = 0; attempt <= maxRetries; attempt += 1) {
    try {
      return await runAttempt();
    } catch (err) {
      const code = err?.code;
      if (!RETRYABLE_TX_CODES.has(code)) throw err;
      if (attempt === maxRetries) {
        throw new TransactionConflictError("Please try again.", code);
      }
      const jitterMs = 20 + Math.floor(Math.random() * 81);
      await (delayFn ? delayFn(jitterMs) : sleep(jitterMs));
    }
  }
}

export function assertValidSchemaName(schema) {
  if (typeof schema !== "string" || !SCHEMA_RE.test(schema)) {
    throw new Error(`Invalid schema name "${schema}": must match ^[a-z0-9_]+$`);
  }
}

// Wraps node-postgres (when DATABASE_URL is set) or PGlite behind { query, exec, transaction, close }.
export async function createDb(
  dataDir = undefined,
  { connectionString = process.env.DATABASE_URL, schema = undefined } = {}
) {
  if (schema !== undefined && schema !== null) {
    assertValidSchemaName(schema);
  }

  if (connectionString) {
    if (schema) {
      const initPool = new Pool({ connectionString });
      try {
        await initPool.query(`CREATE SCHEMA IF NOT EXISTS "${schema}"`);
      } finally {
        await initPool.end();
      }
    }

    const pool = new Pool({
      connectionString,
      ...(schema ? { options: `-c search_path=${schema}` } : {}),
    });
    const query = (sql, params = []) => pool.query(sql, params);
    const exec = (sql) => pool.query(sql);
    const transaction = (fn) =>
      withTxRetry(async () => {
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
      });
    const close = () => pool.end();
    return { query, exec, transaction, close, dialect: "pg", schema: schema ?? null };
  }

  const client = dataDir ? new PGlite(dataDir) : new PGlite();
  await client.waitReady;

  const query = (sql, params = []) => client.query(sql, params);
  const exec = (sql) => client.exec(sql);

  let txQueue = Promise.resolve();
  const transaction = (fn) => {
    const run = () =>
      withTxRetry(async () => {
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
      });
    const next = txQueue.then(run, run);
    txQueue = next.catch(() => {});
    return next;
  };

  const close = () => client.close();

  return { query, exec, transaction, close, dialect: "pglite", schema: null };
}