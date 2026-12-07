import fs from "node:fs";
import path from "node:path";
import readline from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { createDb } from "../db/pool.js";
import { runMigrations } from "../db/migrate.js";
import { syncPermissions } from "../src/rbac.js";
import { hashPassword, passwordProblems } from "../src/crypto.js";
import { writeAudit } from "../src/audit.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function bootstrapAdmin(
  db,
  { id = "EMP-1001", name, email, password, now = new Date() }
) {
  const cleanId = String(id ?? "").trim();
  const cleanName = String(name ?? "").trim();
  const cleanEmail = String(email ?? "").trim().toLowerCase();
  const pw = String(password ?? "");

  if (!cleanId) return { ok: false, error: "Employee ID is required.", field: "id" };
  if (!cleanName) return { ok: false, error: "Name is required.", field: "name" };
  if (!cleanEmail || !cleanEmail.includes("@")) {
    return { ok: false, error: "Valid email is required.", field: "email" };
  }

  const problems = passwordProblems(pw, { id: cleanId, name: cleanName, email: cleanEmail });
  if (problems.length > 0) {
    return { ok: false, error: problems[0], field: "password" };
  }

  const credFields = await hashPassword(pw);
  const isoNow = (now instanceof Date ? now : new Date(now)).toISOString();

  return db.transaction(async (tx) => {
    const existingAdmin = await tx.query(
      "SELECT id FROM users WHERE role = 'admin' LIMIT 1"
    );
    if (existingAdmin.rows.length > 0) {
      return { ok: false, error: "An Admin account already exists.", field: null };
    }

    const existingEmail = await tx.query(
      "SELECT id FROM users WHERE LOWER(email) = $1 LIMIT 1",
      [cleanEmail]
    );
    if (existingEmail.rows.length > 0) {
      return { ok: false, error: "That email is already in use.", field: "email" };
    }

    await tx.query(
      `INSERT INTO users (id, name, email, department, designation, role, status, created_at, updated_at)
       VALUES ($1, $2, $3, 'ENG', 'Administrator', 'admin', 'active', $4, $4)`,
      [cleanId, cleanName, cleanEmail, isoNow]
    );

    await tx.query(
      `INSERT INTO credentials
         (user_id, salt, hash, algo, iterations, status, must_change, failed_count, created_by, updated_at)
       VALUES ($1, $2, $3, $4, $5, 'active', FALSE, 0, 'bootstrap', $6)`,
      [cleanId, credFields.salt, credFields.hash, credFields.algo, credFields.iterations, isoNow]
    );

    await writeAudit(tx, {
      actorId: cleanId,
      userId: cleanId,
      kind: "admin-bootstrapped",
      detail: `Bootstrapped initial Admin account (${cleanId}).`,
      meta: { email: cleanEmail },
      now,
    });

    return {
      ok: true,
      record: {
        id: cleanId,
        name: cleanName,
        email: cleanEmail,
        role: "admin",
        status: "active",
      },
    };
  });
}

async function promptForMissing({ id, name, email, password }) {
  if (!process.stdin.isTTY) return { id, name, email, password };
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const finalId = id || (await rl.question("Admin Employee ID [EMP-1001]: ")).trim() || "EMP-1001";
    const finalName = name || (await rl.question("Admin Name: ")).trim();
    const finalEmail = email || (await rl.question("Admin Email: ")).trim();
    const finalPassword = password || (await rl.question("Admin Password (min 10 chars): "));
    return { id: finalId, name: finalName, email: finalEmail, password: finalPassword };
  } finally {
    rl.close();
  }
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const usingPg = Boolean(process.env.DATABASE_URL);
  const dataDir = usingPg ? undefined : process.env.PGLITE_DIR || path.resolve(__dirname, "../.data/pglite");
  if (dataDir) fs.mkdirSync(dataDir, { recursive: true });
  const input = await promptForMissing({
    id: process.env.ADMIN_ID || "EMP-1001",
    name: process.env.ADMIN_NAME || "",
    email: process.env.ADMIN_EMAIL || "",
    password: process.env.ADMIN_PASSWORD || "",
  });

  const db = await createDb(dataDir);
  try {
    await runMigrations(db);
    await syncPermissions(db);
    const result = await bootstrapAdmin(db, input);
    if (!result.ok) {
      console.error(JSON.stringify(result));
      process.exitCode = 1;
    } else {
      console.log(JSON.stringify(result));
    }
  } finally {
    await db.close();
  }
}