// data/mileage.js (TE1, 2026-12-08): mileage (your own car or bike) and fuel claims. Each one IS an ordinary expense claim, sent through
// data/travel.js submitLinkedClaim (so data/expenses-store.js submitExpense, unchanged: the normal chain, the same claim list), with its
// detail kept here, keyed by the claim's id:
//   "officeos:mileage"  { version: 1, next, list: [{ id "ML-n", claimId, userId, kind "mileage" | "fuel", date, tripId | null, vehicle,
//                         km, rate, from, to, odometerStart, odometerEnd, litres, amount, at }] }
//   mileage: km x the settings' rate for the vehicle (car or bike), from and to, the odometer readings if given; the claim's category
//            is "travel". fuel: litres and the amount, with a receipt, within the settings' monthly cap per person; category "fuel".
// The same trip, or the same day, can't carry both: a mileage claim and a fuel claim (not rejected or cancelled) never share one.
// A read never writes; the claim is audited by the expense store's own history, the detail by mileage-claimed.
import { load, save } from "../core/storage.js";
import { getExpense } from "./expenses-store.js";
import { logEvent } from "./audit-trail.js";
import { expenseSettings } from "./expense-settings.js";
import { submitLinkedClaim } from "./travel.js";
import { dayText, rangeText, monthText, daysText as dayList } from "./day-text.js";   // QA-FIX 37: dates in messages as the pages write them

const KEY = "mileage";
export const VEHICLES = { car: "Car", bike: "Bike" };
export const KM_MAX = 3000, LITRES_MAX = 500;
const LIVE = ["pending", "approved", "paid"];
/** @returns {import("./types.js").Fail} */
const fail = (error, field, code) => ({ ok: false, error, ...(field ? { field } : {}), ...(code ? { code } : {}) });
const copy = (v) => JSON.parse(JSON.stringify(v));
const clean = (s) => String(s ?? "").replace(/\s+/g, " ").trim();
const box = () => { const b = load(KEY); return b && b.version === 1 && Array.isArray(b.list) && Number.isInteger(b.next) ? b : { version: 1, next: 1, list: [] }; };
const num = (v) => (v === undefined || v === null || v === "" ? null : Number(v));
const money = (n) => `₹${Number(n).toLocaleString("en-IN")}`;

export const allMileage = () => copy(box().list);
export const mileageOfClaim = (claimId) => { const m = box().list.find((x) => x.claimId === claimId); return m ? copy(m) : null; };
// the person's mileage and fuel records whose claims still count (not rejected or cancelled)
const liveOf = (userId) => box().list.filter((m) => m.userId === userId && LIVE.includes(getExpense(m.claimId)?.status));
// fuel claimed (still counting) by a person in the month of this date
export const fuelInMonth = (userId, date) => liveOf(userId).filter((m) => m.kind === "fuel" && m.date.slice(0, 7) === String(date).slice(0, 7)).reduce((s, m) => s + m.amount, 0);
export const mileageAmount = (km, vehicle, settings = expenseSettings()) => Math.round(km * settings.mileageRate[vehicle]);

// fields: { kind, date, tripId, advanceId, reason, receipt, vehicle, km, from, to, odometerStart, odometerEnd, litres, amount }
export function mileageProblem(userId, fields = {}, settings = expenseSettings()) {
  const kind = fields.kind, date = String(fields.date ?? "").trim(), tripId = fields.tripId || null;
  if (kind !== "mileage" && kind !== "fuel") return fail("Choose mileage or fuel.", "kind");
  const other = kind === "mileage" ? "fuel" : "mileage";
  const clash = liveOf(userId).find((m) => m.kind === other && (m.date === date || (tripId && m.tripId === tripId)));
  if (clash) return fail(clash.tripId && clash.tripId === tripId ? `This trip already has a ${other} claim: a trip carries mileage or fuel, not both.` : `${dayText(date)} already has a ${other} claim: a day carries mileage or fuel, not both.`, "kind", "mileage-and-fuel");
  if (kind === "mileage") {
    if (!Object.hasOwn(VEHICLES, fields.vehicle)) return fail("Choose car or bike.", "vehicle");
    const km = num(fields.km);
    if (!Number.isFinite(km) || km <= 0 || km > KM_MAX || Math.round(km * 10) !== km * 10) return fail(`Enter the distance in km (up to ${KM_MAX}, one decimal).`, "km");
    const from = clean(fields.from), to = clean(fields.to);
    if (from.length < 2 || from.length > 60 || /[<>]/.test(from)) return fail("Say where you started (2 to 60 characters).", "from");
    if (to.length < 2 || to.length > 60 || /[<>]/.test(to)) return fail("Say where you went (2 to 60 characters).", "to");
    const o1 = num(fields.odometerStart), o2 = num(fields.odometerEnd);
    if ((o1 === null) !== (o2 === null)) return fail("Give both odometer readings, or neither.", o1 === null ? "odometerStart" : "odometerEnd");
    if (o1 !== null && (!Number.isSafeInteger(o1) || !Number.isSafeInteger(o2) || o1 < 0 || o2 <= o1)) return fail("The end reading must be more than the start reading (whole km).", "odometerEnd");
    const amount = mileageAmount(km, fields.vehicle, settings);
    if (amount <= 0) return fail("The distance is too short to claim.", "km");
    return { ok: true, detail: { kind, date, tripId, vehicle: fields.vehicle, km, rate: settings.mileageRate[fields.vehicle], from, to, odometerStart: o1, odometerEnd: o2, litres: null, amount },
      claim: { category: "travel", amount, date, reason: `Mileage: ${from} to ${to}, ${km} km by ${VEHICLES[fields.vehicle].toLowerCase()} at ${money(settings.mileageRate[fields.vehicle])}/km${clean(fields.reason) ? `. ${clean(fields.reason)}` : ""}`, receipt: clean(fields.receipt) || null } };
  }
  const litres = num(fields.litres), amount = num(fields.amount), receipt = clean(fields.receipt);
  if (!Number.isFinite(litres) || litres <= 0 || litres > LITRES_MAX || Math.round(litres * 100) !== litres * 100) return fail(`Enter the litres (up to ${LITRES_MAX}, two decimals).`, "litres");
  if (!Number.isSafeInteger(amount) || amount <= 0) return fail("Enter the amount in whole rupees.", "amount");
  if (!receipt) return fail("A fuel claim needs its receipt.", "receipt");
  const used = fuelInMonth(userId, date);
  if (used + amount > settings.fuelCap) return fail(`Fuel is capped at ${money(settings.fuelCap)} a month: ${money(Math.max(0, settings.fuelCap - used))} is left for ${monthText(date)}.`, "amount", "fuel-cap");
  return { ok: true, detail: { kind, date, tripId, vehicle: null, km: null, rate: null, from: null, to: null, odometerStart: null, odometerEnd: null, litres, amount },
    claim: { category: "fuel", amount, date, reason: `Fuel: ${litres} litres${clean(fields.reason) ? `. ${clean(fields.reason)}` : ""}`, receipt } };
}
export function submitMileage(userId, fields = {}) {
  const v = mileageProblem(userId, fields);
  if (!v.ok) return v;
  const r = submitLinkedClaim(userId, v.claim, { tripId: fields.tripId, advanceId: fields.advanceId });
  if (!r.ok) return r;
  const b = box();
  const row = { id: `ML-${b.next}`, claimId: r.record.id, userId, ...v.detail, at: new Date().toISOString() };
  b.next += 1;
  b.list.push(row);
  if (!save(KEY, b)) return { ...r, detailSaved: false };
  logEvent({ actorId: userId, userId, kind: "mileage-claimed", detail: `${row.id} for ${row.claimId}: ${row.kind === "mileage" ? `${row.km} km by ${row.vehicle}` : `${row.litres} litres`}, ${money(row.amount)}${row.tripId ? ` (${row.tripId})` : ""}` });
  return { ...r, mileage: copy(row) };
}