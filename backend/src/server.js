import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDb } from "../db/pool.js";
import { runMigrations } from "../db/migrate.js";
import { syncPermissions } from "./rbac.js";
import { createApp } from "./app.js";
import { resolveEncryptionKey } from "./crypto.js";
import { startJobRunner } from "./jobs.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_DATA_DIR = path.resolve(__dirname, "../.data/pglite");

export async function startServer({
  port = Number(process.env.PORT ?? 3001),
  dataDir = process.env.DATABASE_URL ? undefined : process.env.PGLITE_DIR ?? DEFAULT_DATA_DIR,
  startJobs = process.env.NODE_ENV !== "test",
} = {}) {
  // Fail fast at startup if APP_ENCRYPTION_KEY is missing or malformed outside PGlite / NODE_ENV=test.
  resolveEncryptionKey();
  if (dataDir) fs.mkdirSync(dataDir, { recursive: true });
  const db = await createDb(dataDir);
  await runMigrations(db);
  await syncPermissions(db);
  const { app } = createApp({ db });
  const server = await new Promise((resolve) => {
    const s = app.listen(port, () => resolve(s));
  });
  const jobRunner = startJobs ? startJobRunner({ db }) : null;
  if (jobRunner) {
    server.once("close", () => jobRunner.stop());
  }
  return { db, app, server, jobRunner };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const { server } = await startServer();
  const addr = server.address();
  console.log(`OfficeOS backend listening on http://localhost:${addr.port}`);
}