import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDb } from "../db/pool.js";
import { runMigrations } from "../db/migrate.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DIR = path.resolve(__dirname, "../.data/files");
const SHA256_RE = /^[0-9a-f]{64}$/;

export async function importDiskFiles(db, dir = process.env.FILES_DIR || DEFAULT_DIR) {
  const rootDir = path.resolve(dir);
  if (!fs.existsSync(rootDir)) {
    return { scanned: 0, imported: 0, skipped: 0 };
  }
  const entries = (await fsp.readdir(rootDir, { withFileTypes: true })).filter(
    (e) => e.isFile() && SHA256_RE.test(e.name)
  );
  let imported = 0;
  let skipped = 0;
  for (const entry of entries) {
    const full = path.join(rootDir, entry.name);
    const buf = await fsp.readFile(full);
    const actualSha = crypto.createHash("sha256").update(buf).digest("hex");
    if (actualSha !== entry.name) {
      throw new Error(`Digest mismatch for ${entry.name}: computed ${actualSha}`);
    }
    const res = await db.query(
      `INSERT INTO file_blobs (sha256, bytes, size, created_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (sha256) DO NOTHING
       RETURNING sha256`,
      [actualSha, buf, buf.length]
    );
    if (res.rows.length > 0) imported += 1;
    else skipped += 1;
  }
  return { scanned: entries.length, imported, skipped };
}

if (path.resolve(process.argv[1] ?? "") === fileURLToPath(import.meta.url)) {
  const db = await createDb();
  try {
    await runMigrations(db);
    const summary = await importDiskFiles(db);
    console.log(
      `import-disk-files: scanned=${summary.scanned} imported=${summary.imported} alreadyPresent=${summary.skipped}`
    );
  } finally {
    await db.close();
  }
}