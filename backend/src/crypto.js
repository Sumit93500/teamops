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