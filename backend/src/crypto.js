import crypto from "node:crypto";
import { promisify } from "node:util";

const pbkdf2Async = promisify(crypto.pbkdf2);

export const PBKDF2_ALGO = "PBKDF2-SHA256";
export const PBKDF2_ITERATIONS = 210000;
export const KEY_BYTES = 32;
export const MIN_PASSWORD_LENGTH = 10;

// Fixed valid credential used to run PBKDF2 on unknown-email / no-hash login paths for constant-time parity.
export const DUMMY_CREDENTIAL = Object.freeze({
  salt: "AAAAAAAAAAAAAAAAAAAAAA==",
  hash: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
  algo: PBKDF2_ALGO,
  iterations: PBKDF2_ITERATIONS,
});

export const COMMON_PASSWORDS = [
  "password", "password1", "password123", "passw0rd", "123456789", "1234567890",
  "12345678910", "qwerty123", "qwertyuiop", "iloveyou123", "welcome123", "welcome@123",
  "admin12345", "letmein123", "abc1234567", "1q2w3e4r5t", "zaq12wsxcv", "football123",
  "monkey12345", "sunshine123", "princess123", "northwind123", "officeos123",
  "changeme123", "india12345", "p@ssw0rd123", "password@123", "qwerty@123",
  "asdfghjkl1", "11111111111",
];

export async function hashPassword(password) {
  const saltBytes = crypto.randomBytes(16);
  const derived = await pbkdf2Async(
    String(password),
    saltBytes,
    PBKDF2_ITERATIONS,
    KEY_BYTES,
    "sha256"
  );
  return {
    salt: saltBytes.toString("base64"),
    hash: derived.toString("base64"),
    algo: PBKDF2_ALGO,
    iterations: PBKDF2_ITERATIONS,
  };
}

export async function verifyPassword(password, cred) {
  if (!cred?.hash || !cred?.salt || cred.algo !== PBKDF2_ALGO) return false;
  const iterations = Number(cred.iterations) || PBKDF2_ITERATIONS;
  const saltBytes = Buffer.from(cred.salt, "base64");
  const expected = Buffer.from(cred.hash, "base64");
  if (!saltBytes.length || !expected.length) return false;
  const derived = await pbkdf2Async(String(password ?? ""), saltBytes, iterations, expected.length, "sha256");
  return crypto.timingSafeEqual(derived, expected);
}

export function sha256hex(text) {
  return crypto.createHash("sha256").update(String(text)).digest("hex");
}

export function generateSessionToken() {
  return crypto.randomBytes(32).toString("base64url");
}

export const ENCRYPTION_KEY_ENV = "APP_ENCRYPTION_KEY";
export const ENCRYPTION_KEY_ID_ENV = "APP_ENCRYPTION_KEY_ID";
export const DEFAULT_KEY_ID = "k1";
const DEV_FALLBACK_KEY = Buffer.from(
  "9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08",
  "hex"
);
const ENC_PREFIX = "enc:v1:";

function validateHexKey(raw, label = ENCRYPTION_KEY_ENV) {
  const clean = String(raw).trim();
  if (!/^[0-9a-fA-F]{64}$/.test(clean)) {
    throw new Error(`${label} must be exactly 64 hexadecimal characters (32 bytes).`);
  }
  return Buffer.from(clean, "hex");
}

function validateKeyId(kid) {
  const clean = String(kid ?? DEFAULT_KEY_ID).trim() || DEFAULT_KEY_ID;
  if (!/^[a-zA-Z0-9_-]{1,24}$/.test(clean)) {
    throw new Error(`${ENCRYPTION_KEY_ID_ENV} must be 1-24 characters of [a-zA-Z0-9_-].`);
  }
  return clean;
}

// Dev fallback is allowed ONLY when DATABASE_URL is unset (PGlite) or NODE_ENV === "test".
// When a key is supplied via env/argument, it must be strictly 64 hex chars (no passphrase hashing).
export function resolveEncryptionKey(explicitKey = null, env = process.env) {
  const provided = explicitKey !== null && explicitKey !== undefined
    ? String(explicitKey)
    : env?.[ENCRYPTION_KEY_ENV];

  if (provided !== undefined && provided !== null && String(provided).trim() !== "") {
    return validateHexKey(provided, ENCRYPTION_KEY_ENV);
  }

  const isPglite = !env?.DATABASE_URL || String(env.DATABASE_URL).trim() === "";
  const isTest = env?.NODE_ENV === "test";
  if (isPglite || isTest) {
    return DEV_FALLBACK_KEY;
  }

  throw new Error(
    `${ENCRYPTION_KEY_ENV} is required when DATABASE_URL is set outside NODE_ENV=test.`
  );
}

export function resolveEncryptionConfig(explicitConfig = null, env = process.env) {
  if (explicitConfig && typeof explicitConfig === "object" && !Buffer.isBuffer(explicitConfig)) {
    const activeKid = validateKeyId(explicitConfig.kid ?? env?.[ENCRYPTION_KEY_ID_ENV] ?? DEFAULT_KEY_ID);
    const activeHex = explicitConfig.keys?.[activeKid] ?? explicitConfig.key ?? null;
    const activeKey = resolveEncryptionKey(activeHex, env);
    const keysById = new Map([[activeKid, activeKey]]);
    for (const [k, hex] of Object.entries(explicitConfig.keys ?? {})) {
      keysById.set(validateKeyId(k), validateHexKey(hex, `key[${k}]`));
    }
    return { kid: activeKid, key: activeKey, keysById };
  }

  const kid = validateKeyId(env?.[ENCRYPTION_KEY_ID_ENV] ?? DEFAULT_KEY_ID);
  const key = Buffer.isBuffer(explicitConfig)
    ? explicitConfig
    : resolveEncryptionKey(explicitConfig, env);
  return { kid, key, keysById: new Map([[kid, key]]) };
}

export function encryptSecret(plaintext, keyMaterial = null, env = process.env) {
  if (plaintext === null || plaintext === undefined || plaintext === "") return null;
  const { kid, key } = resolveEncryptionConfig(keyMaterial, env);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);
  const encrypted = Buffer.concat([cipher.update(String(plaintext), "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${ENC_PREFIX}${kid}:${iv.toString("base64")}:${tag.toString("base64")}:${encrypted.toString("base64")}`;
}

export function decryptSecret(stored, keyMaterial = null, env = process.env) {
  if (stored === null || stored === undefined || stored === "") return null;
  const str = String(stored);
  if (!str.startsWith(ENC_PREFIX)) return str;
  const parts = str.slice(ENC_PREFIX.length).split(":");
  const cfg = resolveEncryptionConfig(keyMaterial, env);

  let key;
  let ivB64;
  let tagB64;
  let ctB64;
  if (parts.length === 4) {
    const [kid, ...rest] = parts;
    [ivB64, tagB64, ctB64] = rest;
    key = cfg.keysById.get(kid) ?? cfg.key;
  } else if (parts.length === 3) {
    // Backwards-compatible read of Step 4 enc:v1:<iv>:<tag>:<ct> rows without kid.
    [ivB64, tagB64, ctB64] = parts;
    key = cfg.key;
  } else {
    throw new Error("Malformed encrypted value.");
  }

  const decipher = crypto.createDecipheriv("aes-256-gcm", key, Buffer.from(ivB64, "base64"));
  decipher.setAuthTag(Buffer.from(tagB64, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(ctB64, "base64")), decipher.final()]).toString("utf8");
}

export function passwordProblems(password, user) {
  const pw = String(password ?? "");
  const low = pw.toLowerCase();
  const out = [];
  if (pw.length < MIN_PASSWORD_LENGTH) {
    out.push(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  const email = String(user?.email ?? "").toLowerCase();
  const local = email.split("@")[0] ?? "";
  const name = String(user?.name ?? "").toLowerCase();
  const names = [email, local, name, name.replace(/\s+/g, ""), String(user?.id ?? "").toLowerCase()].filter(
    (x) => x.length >= 3
  );
  const norm = (s) => s.replace(/[^a-z0-9]/g, "");
  if (names.some((n) => low === n || norm(low) === norm(n))) {
    out.push("Don't use your name, email or employee ID.");
  }
  if (COMMON_PASSWORDS.includes(low)) {
    out.push("That's a common password. Choose something harder to guess.");
  }
  return out;
}