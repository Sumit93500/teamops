// data/rec-notices.js (RC1, 2026-12-15): recruitment's lines in the bell (docs/recruitment.md). Worked out from the records when read; only what a person has opened is
// stored, when they open it:  "officeos:rec-notices"  { version: 1, read: { [userId]: [key] } }
//   interviews    an interview you are on was scheduled, moved or cancelled (or you were taken off it), by someone else; until it is read or the day has passed
//   scorecards    an interview you were on has started and your scorecard isn't in (stays until it is)
//   rec-decisions an opening you asked for, or an offer you prepared, was approved or rejected; an offer was answered by someone else
// The event ids are the ones in Settings (AD2). recNotices(userId, now) -> [{ key, event, text, about, target: { type "candidate" | "opening" | "offer", id }, sticky }]
import { dayText } from "./day-text.js";   // QA-FIX2 (#50): dates in messages and the audit trail as the pages write them (23 Dec 2026)
import { load, save } from "../core/storage.js";
import { todayLocal } from "./approvers.js";
import { rowsOf, rowOf, active } from "./rec-store.js";
import { scorecardsDue } from "./rec-interviews.js";
import { openingTitle } from "./rec-requisitions.js";

const KEY = "rec-notices", KEPT = 200, DECISION_DAYS = 30;
const box = () => { const b = load(KEY); return b && b.version === 1 && b.read && typeof b.read === "object" ? b : { version: 1, read: {} }; };
const person = (id) => rowOf("candidates", id)?.name ?? id;
const WORDS = { scheduled: "You are interviewing", rescheduled: "Interview moved:", cancelled: "Interview cancelled:" };
const recent = (at, now) => now - Date.parse(at) < DECISION_DAYS * 86400000;

export function recNotices(userId, now = Date.now()) {
  if (!active(userId)) return [];
  const read = new Set(box().read[userId] ?? []), today = todayLocal(), out = [];
  for (const i of rowsOf("interviews")) {
    const on = i.panel.includes(userId), off = !on && (i.formerPanel ?? []).includes(userId);
    const last = i.history.filter((h) => Object.hasOwn(WORDS, h.what)).at(-1), key = `${i.id}:${i.history.indexOf(last)}`;
    if ((!on && !off) || !last || last.by === userId || i.date < today || read.has(key)) continue;
    out.push({ key, event: "interviews", text: off ? `You are no longer on the interview of ${person(i.candidateId)}` : `${WORDS[last.what]} ${person(i.candidateId)}`, about: i.status === "cancelled" || off ? "" : `${dayText(i.date)} ${i.time}`, date: i.date, time: i.time,
      target: i.status === "cancelled" || off ? { type: "interviews", id: null } : { type: "candidate", id: i.candidateId } });
  }
  for (const i of scorecardsDue(userId, now)) out.push({ key: `due:${i.id}`, event: "scorecards", text: `Scorecard due: ${i.candidate}`, about: i.name, target: { type: "candidate", id: i.candidateId }, sticky: true });
  const decided = (rows, owner, type, words) => {
    for (const r of rows) {
      r.history.forEach((h, n) => {
        const w = words[h.what], key = `${r.id}:${n}`;
        if (r[owner] === userId && w && h.by !== userId && !read.has(key) && recent(h.at, now)) out.push({ key, event: "rec-decisions", text: `${w}: ${openingTitle(r.requisitionId ?? r.id)}`, about: r.id, target: { type, id: r.id } });
      });
    }
  };
  decided(rowsOf("requisitions"), "hiringManagerId", "opening", { approved: "Opening approved", rejected: "Opening not approved" });
  decided(rowsOf("offers"), "preparedBy", "offer", { approved: "Offer approved", rejected: "Offer not approved", accepted: "Offer accepted", declined: "Offer declined" });
  return out;
}
export function markRecNoticeRead(userId, key) {
  if (!active(userId) || !key || key.startsWith("due:")) return false;
  const b = box(), list = b.read[userId] ?? [];
  if (list.includes(key)) return true;
  b.read[userId] = [...list, key].slice(-KEPT);
  return save(KEY, b);
}