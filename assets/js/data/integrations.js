// data/integrations.js (FT1, 2026-12-19): Connected apps, the Admin's catalog of outside services (docs/connected-apps.md). DEMO MODE honesty:
// in this browser build Connect records the intent and the non-secret settings only; no real connection is made until the live backend is on.
//   "officeos:connected-apps"  { version: 1, next, list: [{ id "INT-n", key, status "connected" | "disconnected", by, at, settings { <field>: text },
//                                 demo, history [{ at, by, what }] }] }   one row per app, written the first time it is connected
// A setting is only one of the app's own fields (below), never a key, a token, a password or anything shaped like one: those belong to the
// backend's vault, and this store refuses them. The state is worked out when read: connected with every required field = "connected",
// connected with a required field empty = "needs-attention", else "not-connected". Last sync is null in the demo (nothing syncs).
// Who: integrations:manage (the Admin only, not overridable per person). Every write is one audit row: the app's key and what changed, never a value.
import { load, save, remove } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { DEMO } from "../config/demo.js";
import { logEvent } from "./audit-trail.js";

const KEY = "connected-apps";
export const DEMO_NOTE = "Demo: no real connection is made until the live backend is on.";
export const SECRET_NOTE = "Keys, tokens and passwords are never typed or kept here. The live backend asks for them in its own vault.";
export const APP_STATE = { connected: "Connected", "not-connected": "Not connected", "needs-attention": "Needs attention" };
const text = (key, label, required = false, hint = "") => ({ key, label, type: "text", required, hint });
const pick = (key, label, options, required = false) => ({ key, label, type: "select", options, required });
// The catalog. The fields are what a person may see and type: names, choices and numbers, never a credential.
export const INTEGRATIONS = [
  { key: "google-workspace", name: "Google Workspace", purpose: "Create and close work accounts and calendars for joiners and leavers.", area: "Accounts",
    fields: [text("domain", "Company domain", true, "For example northwind.com"), pick("sync", "Accounts to sync", ["Everyone", "Only new joiners"], true)] },
  { key: "microsoft-365", name: "Microsoft 365", purpose: "Create and close work accounts and mailboxes for joiners and leavers.", area: "Accounts",
    fields: [text("domain", "Tenant domain", true, "For example northwind.onmicrosoft.com"), pick("sync", "Accounts to sync", ["Everyone", "Only new joiners"], true)] },
  { key: "slack", name: "Slack", purpose: "Post approvals and announcements to a channel.", area: "Messages",
    fields: [text("workspace", "Workspace name", true), text("channel", "Channel for announcements", true, "For example #announcements")] },
  { key: "teams", name: "Microsoft Teams", purpose: "Post approvals and announcements to a team channel.", area: "Messages",
    fields: [text("team", "Team name", true), text("channel", "Channel", true)] },
  { key: "bank-file", name: "Bank payment file", purpose: "Send the salary bank file to the bank's portal in its own layout.", area: "Money",
    fields: [pick("bank", "Bank", ["HDFC Bank", "ICICI Bank", "State Bank of India", "Axis Bank", "Kotak Mahindra Bank", "Other"], true), text("layout", "File layout name", false, "As the bank names it")] },
  { key: "sms-whatsapp", name: "SMS and WhatsApp", purpose: "Send approval alerts to phones by text or WhatsApp.", area: "Messages",
    fields: [text("sender", "Sender name", true, "Up to 11 letters or digits"), pick("channels", "Send by", ["SMS", "WhatsApp", "SMS and WhatsApp"], true)] },
  { key: "biometric", name: "Biometric devices", purpose: "Bring in punches from fingerprint and face devices at the offices.", area: "Attendance",
    fields: [text("vendor", "Device maker", true), text("devices", "Number of devices", false, "A whole number")] },
  { key: "accounting", name: "Accounting export", purpose: "Send payroll and expense journals to the accounting software.", area: "Money",
    fields: [pick("tool", "Accounting software", ["Tally", "Zoho Books", "QuickBooks", "Other"], true), pick("when", "Send", ["After each approved run", "Once a month"], true)] },
  { key: "esign", name: "e-Sign", purpose: "Have offer letters and relieving letters signed online.", area: "Documents",
    fields: [text("provider", "Provider", true), pick("letters", "Letters to sign", ["Offers only", "Offers and relieving letters", "All letters"], true)] },
];
export const INTEGRATION_KEYS = INTEGRATIONS.map((a) => a.key);
const VALUE_MAX = 80;
// A name that reads like a credential, or a value shaped like one (a long run of letters and digits with no space, a known token prefix,
// a private key block, a URL that carries a password). Refused even when the field is one of the app's own.
const SECRET_NAME = /key|token|secret|pass|pwd|auth|credential|bearer|private|signature|cert/i;
const SECRET_VALUE = /(-----BEGIN|\bsk-[A-Za-z0-9]|\bxox[abprs]-|\bAKIA[0-9A-Z]{8}|\bghp_|\bya29\.|:\/\/[^\s/:@]+:[^\s/@]+@|bearer\s+\S)/i;
export const looksSecret = (name, value) => {
  const v = String(value ?? "");
  if (SECRET_NAME.test(String(name ?? ""))) return true;
  if (SECRET_VALUE.test(v)) return true;
  return /^[A-Za-z0-9_+/=.-]{24,}$/.test(v) && /[A-Za-z]/.test(v) && /[0-9]/.test(v);
};

/** @returns {import("./types.js").Fail} */
const fail = (error, field) => ({ ok: false, error, ...(field ? { field } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const iso = () => new Date().toISOString();
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const active = (id) => { const u = id ? getUser(id) : null; return u && u.status !== "inactive" ? u : null; };
export const mayManageIntegrations = (id) => { const u = active(id); return Boolean(u) && hasPermission(u, "integrations:manage"); };
export const appOf = (key) => INTEGRATIONS.find((a) => a.key === key) ?? null;
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";

// the state as read: connected with every required field, needs attention when one is missing, else not connected
export function stateOf(app, row) {
  if (!row || row.status !== "connected") return "not-connected";
  return app.fields.every((f) => !f.required || clean(row.settings?.[f.key])) ? "connected" : "needs-attention";
}
// Every app with its state, for integrations:manage; null for anyone else.
export function connectedApps(viewerId) {
  if (!mayManageIntegrations(viewerId)) return null;
  const rows = box().list;
  return INTEGRATIONS.map((a) => {
    const r = rows.find((x) => x.key === a.key) ?? null;
    return { ...copy(a), id: r?.id ?? null, status: r?.status ?? "not-connected", state: stateOf(a, r), by: r?.by ?? null, byName: r?.by ? getUser(r.by)?.name ?? r.by : "",
      at: r?.at ?? null, settings: copy(r?.settings ?? {}), demo: r ? Boolean(r.demo) : DEMO.mode, lastSync: null, history: copy(r?.history ?? []) };
  });
}
export const connectedApp = (viewerId, key) => connectedApps(viewerId)?.find((a) => a.key === key) ?? null;
// counts for the dashboard line and the report: { connected, attention, off }
export function appCounts(viewerId) {
  const list = connectedApps(viewerId);
  if (!list) return null;
  return { connected: list.filter((a) => a.state === "connected").length, attention: list.filter((a) => a.state === "needs-attention").length, off: list.filter((a) => a.state === "not-connected").length };
}

// Checks the settings against the app's own fields: only those, each a short plain value (a choice from its list), never a secret.
function checkSettings(app, settings = {}) {
  const out = {};
  for (const name of Object.keys(settings ?? {})) {
    if (!app.fields.some((f) => f.key === name)) return fail(looksSecret(name, "") ? "Keys, tokens and passwords can't be kept here." : `${name} isn't a setting of ${app.name}.`, name);
  }
  for (const f of app.fields) {
    const v = clean(settings?.[f.key]);
    if (!v) { out[f.key] = ""; continue; }
    if (looksSecret(f.key, v)) return fail(`${f.label}: that looks like a key or a password. ${SECRET_NOTE}`, f.key);
    if (v.length > VALUE_MAX || /[<>]/.test(v)) return fail(`${f.label}: up to ${VALUE_MAX} characters, without < or >.`, f.key);
    if (f.type === "select" && !f.options.includes(v)) return fail(`${f.label}: choose one from the list.`, f.key);
    out[f.key] = v;
  }
  if (app.key === "sms-whatsapp" && out.sender && !/^[A-Za-z0-9]{1,11}$/.test(out.sender)) return fail("Sender name: up to 11 letters or digits.", "sender");
  if (app.key === "biometric" && out.devices && !/^\d{1,4}$/.test(out.devices)) return fail("Number of devices: a whole number.", "devices");
  if ((app.key === "google-workspace" || app.key === "microsoft-365") && out.domain && !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(out.domain)) return fail("Write the domain, like northwind.com.", "domain");
  return { ok: true, settings: out };
}
function write(actorId, key, fn, kind, detail) {
  if (!mayManageIntegrations(actorId)) return fail("Only an Admin can change connected apps.");
  const app = appOf(key);
  if (!app) return fail("That app isn't in the list.");
  const b = box();
  let row = b.list.find((x) => x.key === key);
  const no = fn(app, row, b, (r) => { row = r; });
  if (no) return no;
  if (!save(KEY, b)) return fail(SAVE_FAILED);
  const words = typeof detail === "function" ? detail() : detail;
  logEvent({ actorId, userId: null, kind, detail: `${key}${words ? `: ${words}` : ""}` });
  return { ok: true, record: connectedApp(actorId, key), demo: DEMO.mode, note: DEMO.mode ? DEMO_NOTE : "" };
}
// Connect: records the intent and the settings (demo: no connection is made).
export function connectApp(actorId, key, settings = {}) {
  let changed = [];
  return write(actorId, key, (app, row, b, set) => {
    if (row?.status === "connected") return fail(`${app.name} is already connected.`);
    const s = checkSettings(app, settings);
    if (!s.ok) return s;
    const at = iso();
    if (row) Object.assign(row, { status: "connected", by: actorId, at, settings: s.settings, demo: DEMO.mode });
    else { row = { id: `INT-${b.next}`, key, status: "connected", by: actorId, at, settings: s.settings, demo: DEMO.mode, history: [] }; b.next += 1; b.list.push(row); set(row); }
    row.history.push({ at, by: actorId, what: DEMO.mode ? "connected (demo)" : "connected" });
    changed = Object.keys(s.settings).filter((k) => s.settings[k]);
    return null;
  }, "integration-connected", () => `${DEMO.mode ? "demo, " : ""}fields set: ${changed.length}`);
}
// Changes the settings of a connected app (field names in the audit row, never a value).
export function updateAppSettings(actorId, key, settings = {}) {
  let names = [];
  const r = write(actorId, key, (app, row) => {
    if (row?.status !== "connected") return fail(`Connect ${app.name} first.`);
    const s = checkSettings(app, settings);
    if (!s.ok) return s;
    names = Object.keys(s.settings).filter((k) => (row.settings?.[k] ?? "") !== s.settings[k]);
    if (!names.length) return fail("Nothing changed.");
    row.settings = s.settings;
    row.history.push({ at: iso(), by: actorId, what: `settings changed: ${names.join(", ")}` });
    return null;
  }, "integration-changed", () => `fields ${names.join(", ")}`);
  return r;
}
export function disconnectApp(actorId, key) {
  return write(actorId, key, (app, row) => {
    if (row?.status !== "connected") return fail(`${app.name} isn't connected.`);
    Object.assign(row, { status: "disconnected", by: actorId, at: iso() });
    row.history.push({ at: row.at, by: actorId, what: "disconnected" });
    return null;
  }, "integration-disconnected", "");
}
export function resetIntegrations() { remove(KEY); }