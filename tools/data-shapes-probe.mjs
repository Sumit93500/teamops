// tools/data-shapes.py's probe: imports every data module with an in-memory localStorage, calls its readers (exported functions that
// take no argument and are named get / list / all / load / read / peek ...), and prints one JSON line: each stored key -> its shape.
// Nothing is written to disk. usage: node tools/data-shapes-probe.mjs <repo root>
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(process.argv[2]);
const NOW = Date.UTC(2026, 11, 24, 4, 30);
const RealDate = Date;
globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [NOW])); } static now() { return NOW; } static UTC(...a) { return RealDate.UTC(...a); } };
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k), clear: () => mem.clear(), key: (i) => [...mem.keys()][i] ?? null, get length() { return mem.size; } };
globalThis.sessionStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };
const quiet = console.error; console.error = () => {}; console.warn = () => {};

const dir = path.join(ROOT, "assets", "js", "data");
const mods = fs.readdirSync(dir).filter((f) => f.endsWith(".js")).sort();
const READER = /^(get|list|all|load|read|peek|current|my|pending|waiting)[A-Z]|Settings$|^settings$|For$/;
const WRITER = /^(reset|clear|remove|delete|set|save|add|create|update|apply|decide|cancel|withdraw|mark|import|post|publish|approve|reject|send|run|lock|unlock|close|open|start|stop|submit|record|log|write|put|move|restore|undo|toggle|enable|disable|request|raise|assign|deactivate|reactivate|seedDemo|wipe|purge|archive|pay|finali[sz]e|generate|accept|dismiss|snooze|bump|on[A-Z]|subscribe|check)/;
for (const f of mods) {
  let m;
  try { m = await import(new URL("file:///" + path.join(dir, f).replace(/\\/g, "/")).href); } catch (e) { if (process.env.DS_DEBUG) process.stderr.write(f + " " + e.message + "\n"); continue; }
  for (const [name, fn] of Object.entries(m)) {
    if (typeof fn !== "function" || fn.length > 2 || WRITER.test(name) || /^[A-Z]/.test(name)) continue;
    try { const r = fn.length ? fn("EMP-1105", NOW) : fn(); if (r && typeof r.then === "function") r.catch(() => {}); } catch { /* a reader that needs more: skipped */ }
  }
}

function fields(o) { return Object.keys(o).slice(0, 8).join(", ") + (Object.keys(o).length > 8 ? ", ..." : ""); }
function shape(v) {
  if (Array.isArray(v)) return v.length ? `list of ${v.length}: { ${v[0] && typeof v[0] === "object" ? fields(v[0]) : typeof v[0]} }` : "empty list";
  if (v && typeof v === "object") {
    const lk = Object.keys(v).find((k) => Array.isArray(v[k]) && v[k].length && v[k][0] && typeof v[k][0] === "object");
    if (lk) return `{ ${fields(v)} }; each of ${lk}: { ${fields(v[lk][0])} }`;
    return `{ ${fields(v)} }`;
  }
  return typeof v;
}
const out = {};
for (const [k, raw] of mem) {
  if (!k.startsWith("officeos:")) continue;
  let v; try { v = JSON.parse(raw); } catch { v = raw; }
  out[k.slice(9).replace(/EMP-\d+/g, "<id>")] = shape(v).replace(/\|/g, "/");
}
console.error = quiet;
console.log(JSON.stringify(out));