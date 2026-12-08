import { Readable } from "node:stream";

const SHA256_RE = /^[0-9a-f]{64}$/;

export function assertValidSha256Key(sha256) {
  if (typeof sha256 !== "string" || !SHA256_RE.test(sha256)) {
    throw new Error("Invalid file digest key.");
  }
}

// PostgreSQL content-addressed binary storage driver (default and only production driver).
export function createPostgresStorage(db) {
  const execOn = (txOrDb) => txOrDb ?? db;

  return {
    name: "postgres",

    async has(sha256, { tx = null } = {}) {
      assertValidSha256Key(sha256);
      const r = (await execOn(tx).query("SELECT 1 FROM file_blobs WHERE sha256 = $1 LIMIT 1", [sha256])).rows[0];
      return Boolean(r);
    },

    // Inserts blob if missing and locks the blob row FOR UPDATE inside the caller's transaction so concurrent cleanup cannot delete it.
    async put(sha256, bytes, { tx = null, nowIso = new Date().toISOString() } = {}) {
      assertValidSha256Key(sha256);
      const buf = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
      const runTx = async (runner) => {
        for (;;) {
          const ins = await runner.query(
            `INSERT INTO file_blobs (sha256, bytes, size, created_at)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (sha256) DO NOTHING
             RETURNING sha256`,
            [sha256, buf, buf.length, nowIso]
          );
          const locked = (
            await runner.query("SELECT sha256 FROM file_blobs WHERE sha256 = $1 FOR UPDATE", [sha256])
          ).rows[0];
          if (locked) {
            return { sha256, size: buf.length, deduped: ins.rows.length === 0 };
          }
        }
      };
      if (tx) return runTx(tx);
      return db.transaction(runTx);
    },

    async getBuffer(sha256, { tx = null } = {}) {
      assertValidSha256Key(sha256);
      const row = (await execOn(tx).query("SELECT bytes FROM file_blobs WHERE sha256 = $1", [sha256])).rows[0];
      if (!row?.bytes) return null;
      return Buffer.isBuffer(row.bytes) ? row.bytes : Buffer.from(row.bytes);
    },

    async getStream(sha256, opts = {}) {
      const buf = await this.getBuffer(sha256, opts);
      return buf ? Readable.from([buf]) : null;
    },

    async delete(sha256, { tx = null } = {}) {
      assertValidSha256Key(sha256);
      const res = await execOn(tx).query("DELETE FROM file_blobs WHERE sha256 = $1 RETURNING sha256", [sha256]);
      return res.rows.length > 0;
    },

    async cleanupUnreferenced({ tx = null } = {}) {
      const runTx = async (runner) => {
        const candidates = (
          await runner.query(
            `SELECT b.sha256
             FROM file_blobs b
             WHERE NOT EXISTS (SELECT 1 FROM files f WHERE f.sha256 = b.sha256 AND f.deleted_at IS NULL)
             ORDER BY b.sha256
             FOR UPDATE`
          )
        ).rows.map((r) => r.sha256);

        if (candidates.length === 0) return [];

        // Clear sha256 only on soft-deleted tombstone rows that have zero live references so ON DELETE RESTRICT protects all live files.
        await runner.query(
          `UPDATE files
           SET sha256 = NULL
           WHERE deleted_at IS NOT NULL
             AND sha256 = ANY($1)
             AND NOT EXISTS (SELECT 1 FROM files live WHERE live.sha256 = files.sha256 AND live.deleted_at IS NULL)`,
          [candidates]
        );

        const deleted = (
          await runner.query(
            `DELETE FROM file_blobs b
             WHERE b.sha256 = ANY($1)
               AND NOT EXISTS (SELECT 1 FROM files f WHERE f.sha256 = b.sha256 AND f.deleted_at IS NULL)
             RETURNING b.sha256`,
            [candidates]
          )
        ).rows.map((r) => r.sha256);

        return deleted;
      };
      if (tx) return runTx(tx);
      return db.transaction(runTx);
    },

    async listKeys({ tx = null } = {}) {
      return (await execOn(tx).query("SELECT sha256 FROM file_blobs ORDER BY sha256")).rows.map((r) => r.sha256);
    },
  };
}

// In-memory storage driver kept for unit tests.
export function createMemoryStorage() {
  const blobs = new Map();
  return {
    name: "memory",
    async has(sha256) {
      assertValidSha256Key(sha256);
      return blobs.has(sha256);
    },
    async put(sha256, bytes) {
      assertValidSha256Key(sha256);
      const buf = Buffer.from(bytes);
      const deduped = blobs.has(sha256);
      if (!deduped) blobs.set(sha256, buf);
      return { sha256, size: buf.length, deduped };
    },
    async getStream(sha256) {
      assertValidSha256Key(sha256);
      const b = blobs.get(sha256);
      return b ? Readable.from([b]) : null;
    },
    async getBuffer(sha256) {
      assertValidSha256Key(sha256);
      const b = blobs.get(sha256);
      return b ? Buffer.from(b) : null;
    },
    async delete(sha256) {
      assertValidSha256Key(sha256);
      return blobs.delete(sha256);
    },
    async listKeys() {
      return [...blobs.keys()].sort();
    },
  };
}