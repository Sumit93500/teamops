// data/demo-it.js (NOVA, 2026-11-28): the demo's IT person, made on first use. Nobody holds the IT role in the seed (data/users.js
// is unchanged: seeding someone would move every headcount, attendance summary and payroll run). So the sign-in page's IT shortcut,
// in demo mode only, adds Kunal Bhatia through the store's own addUser (as an Admin adding an employee would: the IT department
// joins the list with him, his created day is kept), then signs him in. Once he exists, the shortcut simply signs him in.
//   demoItPerson()               the first active person with the IT role, or null
//   ensureDemoItPerson(now)      { ok, record, created } ; refused when demo mode is off or no Admin is active
import { DEMO } from "../config/demo.js";
import { getAllUsers, addUser } from "./store.js";
import { officeNow } from "./shift-engine.js";
import { formatDay } from "../ui/leave-view.js";

export const DEMO_IT_PERSON = Object.freeze({ name: "Kunal Bhatia", email: "kunal.bhatia@northwind.com", department: "IT", designation: "IT Engineer", role: "it" });

export function demoItPerson() {
  return getAllUsers().find((u) => u.role === "it" && u.status !== "inactive") ?? null;
}

export function ensureDemoItPerson(now = Date.now()) {
  if (!DEMO.mode) return { ok: false, error: "The demo's IT person is made only in demo mode." };
  const have = demoItPerson();
  if (have) return { ok: true, record: have, created: false };
  const admin = getAllUsers().find((u) => u.role === "admin" && u.status !== "inactive");
  if (!admin) return { ok: false, error: "An Admin is needed to add the demo's IT person." };
  const r = addUser(admin.id, { ...DEMO_IT_PERSON, dateOfJoining: formatDay(officeNow(now).date, true), employmentType: "Full-time" });
  return r.ok ? { ok: true, record: r.record, created: true } : r;
}