import crypto from "node:crypto";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";

const SHA256_RE = /^[0-9a-f]{64}$/;
export const DEFAULT_FILES_DIR = path.resolve(import.meta.dirname, "../.data/files");

export function resolveFilesDir(overrideDir = undefined) {
  const raw = overrideDir !== undefined && overrideDir !== null && String(overrideDir).trim() !== ""
    ? String(overrideDir).trim()
    : process.env.FILES_DIR && String(process.env.FILES_DIR).trim() !== ""
      ? String(process.env.FILES_DIR).trim()
      : "";
  return raw ? path.resolve(raw) : DEFAULT_FILES_DIR;
}

export function assertValidSha256Key(sha256) {
  if (typeof sha256 !== "string" || !SHA256_RE.test(sha256)) {
    throw new Error("Invalid file digest key.");
  }
}

async function fileExists(targetPath) {
  try {
    await fsp.access(targetPath, fs.constants.F_OK);
    return true;
  } catch {
    return false;
  }
}

// Local-disk content-addressed storage driver (sha256 keys, outside any served web root).
export function createLocalStorage({ dir = undefined } = {}) {
  const rootDir = resolveFilesDir(dir);

  function pathFor(sha256) {
    assertValidSha256Key(sha256);
    const full = path.resolve(rootDir, sha256);
    if (path.dirname(full) !== rootDir) {
      throw new Error("Refusing path outside storage root.");
    }
    return full;
  }

  return {
    name: "local-disk",
    rootDir,

    async has(sha256) {
      return fileExists(pathFor(sha256));
    },

    async put(sha256, bytes) {
      const dest = pathFor(sha256);
      const buf = Buffer.isBuffer(bytes) ? bytes : Buffer.from(bytes);
      await fsp.mkdir(rootDir, { recursive: true });

      if (await fileExists(dest)) {
        return { sha256, size: buf.length, deduped: true };
      }

      const tmp = path.join(rootDir, `.tmp-${process.pid}-${crypto.randomUUID()}`);
      try {
        await fsp.writeFile(tmp, buf);
        try {
          await fsp.rename(tmp, dest);
          return { sha256, size: buf.length, deduped: false };
        } catch (err) {
          // Concurrent upload of identical sha256 wins safely (Windows rename may throw EEXIST/EPERM).
          if ((err?.code === "EEXIST" || err?.code === "EPERM") && (await fileExists(dest))) {
            return { sha256, size: buf.length, deduped: true };
          }
          throw err;
        }
      } finally {
        await fsp.unlink(tmp).catch(() => {});
      }
    },

    async getStream(sha256) {
      const dest = pathFor(sha256);
      if (!(await fileExists(dest))) return null;
      return fs.createReadStream(dest);
    },

    async getBuffer(sha256) {
      const dest = pathFor(sha256);
      try {
        return await fsp.readFile(dest);
      } catch (err) {
        if (err?.code === "ENOENT") return null;
        throw err;
      }
    },

    async delete(sha256) {
      const dest = pathFor(sha256);
      try {
        await fsp.unlink(dest);
        return true;
      } catch (err) {
        if (err?.code === "ENOENT") return false;
        throw err;
      }
    },

    async listKeys() {
      try {
        const entries = await fsp.readdir(rootDir, { withFileTypes: true });
        return entries
          .filter((e) => e.isFile() && SHA256_RE.test(e.name))
          .map((e) => e.name)
          .sort();
      } catch (err) {
        if (err?.code === "ENOENT") return [];
        throw err;
      }
    },
  };
}

// In-memory storage driver adhering to the same interface (pluggable alternative / unit helper).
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