import path from "node:path";
import { fileURLToPath } from "node:url";
import { createDb } from "./pool.js";
import { runMigrations } from "./migrate.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const DEMO_COMPANY = Object.freeze({
  name: "Northwind Technologies Pvt. Ltd.",
  overview: "",
  mission: "",
});

export const DEMO_DEPARTMENTS = Object.freeze([
  { code: "ENG", name: "Engineering", head: "Rahul Deshmukh" },
  { code: "SAL", name: "Sales", head: "Meenal Arora" },
  { code: "OPS", name: "Operations", head: "Nikhil Rao" },
  { code: "SUP", name: "Customer Support", head: "Tanvi Sethi" },
  { code: "FIN", name: "Finance", head: "Kabir Shah" },
  { code: "HR", name: "Human Resources", head: "Priya Nair" },
  { code: "IT", name: "IT", head: "" },
]);

export const DEMO_HEAD_OFFICE = Object.freeze({
  id: "OFF-1",
  name: "Head office",
  type: "head",
  address: "Sector 44, Gurugram, Haryana 122003",
  state: "Haryana",
  lat: 28.4523,
  lng: 77.0723,
  radiusM: 150,
  sample: true,
  note: "Sample coordinates: set the real location.",
});

export async function seedDemo(db, { nodeEnv = process.env.NODE_ENV } = {}) {
  if (nodeEnv === "production") {
    throw new Error("seed-demo is refused when NODE_ENV=production.");
  }

  await db.transaction(async (tx) => {
    await tx.query(
      `INSERT INTO company_settings (id, name, overview, mission)
       VALUES (1, $1, $2, $3)
       ON CONFLICT (id) DO NOTHING`,
      [DEMO_COMPANY.name, DEMO_COMPANY.overview, DEMO_COMPANY.mission]
    );

    for (const d of DEMO_DEPARTMENTS) {
      await tx.query(
        `INSERT INTO departments (code, name, head, active)
         VALUES ($1, $2, $3, TRUE)
         ON CONFLICT (code) DO NOTHING`,
        [d.code, d.name, d.head]
      );
    }

    await tx.query(
      `INSERT INTO offices (id, name, type, address, state, lat, lng, radius_m, active, sample, note)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, TRUE, $9, $10)
       ON CONFLICT (id) DO NOTHING`,
      [
        DEMO_HEAD_OFFICE.id,
        DEMO_HEAD_OFFICE.name,
        DEMO_HEAD_OFFICE.type,
        DEMO_HEAD_OFFICE.address,
        DEMO_HEAD_OFFICE.state,
        DEMO_HEAD_OFFICE.lat,
        DEMO_HEAD_OFFICE.lng,
        DEMO_HEAD_OFFICE.radiusM,
        DEMO_HEAD_OFFICE.sample,
        DEMO_HEAD_OFFICE.note,
      ]
    );
  });

  return { ok: true };
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  if (process.env.NODE_ENV === "production") {
    console.error("Refused: npm run seed-demo cannot run when NODE_ENV=production.");
    process.exit(1);
  }
  const usingPg = Boolean(process.env.DATABASE_URL);
  const dataDir = usingPg ? undefined : process.env.PGLITE_DIR || path.resolve(__dirname, "../.data/pglite");
  const db = await createDb(dataDir);
  try {
    await runMigrations(db);
    await seedDemo(db);
    console.log("Seeded demo company, departments, and head office.");
  } finally {
    await db.close();
  }
}