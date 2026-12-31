// data/clients.js (CI1, 2026-12-07): the clients a person can pick when they check in on a client visit.
//
// A small list of clients the company works with (CLIENTS, fixed here: this is demo data, and it is NOT part of data/users.js), plus the
// names people type for a client that isn't on it. A typed name is saved as PROVISIONAL and flagged for review: the adder's manager (or
// HR / an Admin, who hold visits:view-all) sees it in clientsToReview() and settles it with confirmClient(). Nothing here is read by
// an older module, so every existing record reads exactly as before.
//
// Saved under "officeos:clients" as { version: 1, seq, clients: [{ id "CL-n", name, addedBy, addedAt, status: "review" | "confirmed", reviewerId }] }.
//
//   clientsList()                          -> [{ id, name, provisional }]  the fixed clients, then the typed ones
//   findClient(name)                       -> the client with that name (ignoring case and extra spaces), or null
//   addProvisionalClient(userId, name, at) -> { ok, client, created } (a name already on the list is returned, nothing is added)
//   clientsToReview(viewerId)              -> the provisional clients this person decides on
//   confirmClient(viewerId, clientId)      -> { ok } marks one confirmed
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { managerOf } from "./reporting.js";
import { pureBox } from "./places.js";

export const CLIENTS = [
  { id: "C-1", name: "Northwind Traders" },
  { id: "C-2", name: "Globex Logistics" },
  { id: "C-3", name: "Initech Systems" },
  { id: "C-4", name: "Umbrella Foods" },
  { id: "C-5", name: "Stark Textiles" },
];
export const CLIENT_MIN = 2, CLIENT_MAX = 80;

const store = pureBox("clients", 1, () => ({ seq: 1, clients: [] }), (b) => Array.isArray(b.clients));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const same = (a, b) => clean(a).toLowerCase() === clean(b).toLowerCase();
/** @returns {import("./types.js").Fail} */
const fail = (error) => ({ ok: false, error });

export function clientsList() {
  return [...CLIENTS.map((c) => ({ id: c.id, name: c.name, provisional: false })), ...store.read().clients.map((c) => ({ id: c.id, name: c.name, provisional: c.status === "review" }))];
}
export const findClient = (name) => clientsList().find((c) => same(c.name, name)) ?? null;

export function addProvisionalClient(userId, name, at = new Date().toISOString()) {
  if (!getUser(userId)) return fail("Your account wasn't found.");
  const n = clean(name);
  if (n.length < CLIENT_MIN) return fail(`Give the client's name (at least ${CLIENT_MIN} characters).`);
  if (n.length > CLIENT_MAX) return fail(`The name can be ${CLIENT_MAX} characters at most.`);
  const found = findClient(n);
  if (found) return { ok: true, client: found, created: false };
  const box = store.read();
  const row = { id: `CL-${box.seq}`, name: n, addedBy: userId, addedAt: at, status: "review", reviewerId: managerOf(userId) ?? null };
  box.seq += 1;
  box.clients.push(row);
  if (!store.write(box)) return fail("Couldn't save. Browser storage may be full or disabled.");
  return { ok: true, client: { id: row.id, name: row.name, provisional: true }, created: true };
}

export function clientsToReview(viewerId) {
  const me = getUser(viewerId);
  if (!me) return [];
  const all = hasPermission(me, "visits:view-all");
  return store.read().clients.filter((c) => c.status === "review" && (all || c.reviewerId === viewerId))
    .map((c) => ({ id: c.id, name: c.name, addedBy: c.addedBy, addedByName: getUser(c.addedBy)?.name ?? c.addedBy, addedAt: c.addedAt }));
}

export function confirmClient(viewerId, clientId) {
  if (!clientsToReview(viewerId).some((c) => c.id === clientId)) return fail("That client isn't waiting for your review.");
  const box = store.read();
  const row = box.clients.find((c) => c.id === clientId);
  row.status = "confirmed";
  return store.write(box) ? { ok: true } : fail("Couldn't save. Browser storage may be full or disabled.");
}