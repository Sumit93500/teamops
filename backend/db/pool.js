import { PGlite } from "@electric-sql/pglite";

// Wraps PGlite (and can wrap pg.Pool later) behind query(sql, params) and transaction(fn).
export async function createDb(dataDir = undefined) {
  const client = dataDir ? new PGlite(dataDir) : new PGlite();
  await client.waitReady;

  const query = (sql, params = []) => client.query(sql, params);
  const exec = (sql) => client.exec(sql);

  // Serialize transactions on this single embedded connection so concurrent requests in tests
  // don't interleave BEGIN/COMMIT blocks.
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

  return { query, exec, transaction, close };
}