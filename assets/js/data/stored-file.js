// data/stored-file.js (OX1, 2026-12-12): one small file kept inside a record, as a data URL, for data/company-documents.js and
// data/my-documents.js. The rules are data/file-rules.js's checkFile (PDF, JPG or PNG, read from the first bytes) with a 1 MB limit. The demo
// keeps the text in browser storage; the backend will keep real files and give a link in place of `data`.
//   toStored(kind, { name, bytes }) -> { ok, file: { name, mime, size, data } } | { ok: false, code, error }   fileMeta(file) -> { name, mime, size }
import { checkFile } from "./file-rules.js";

export const FULL = "There isn't enough space in this browser to keep this. Remove a file you no longer need, or try a smaller one.";
function base64(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(s);
}
export function toStored(kind, file) {
  if (!file?.bytes) return { ok: false, code: "none", error: "Choose a file.", field: "file" };
  const c = checkFile(kind, file.name, file.bytes);
  if (!c.ok) return { ...c, field: "file" };
  return { ok: true, file: { name: c.name, mime: c.mime, size: file.bytes.length, data: `data:${c.mime};base64,${base64(file.bytes)}` } };
}
export const fileMeta = (f) => ({ name: f.name, mime: f.mime, size: f.size });