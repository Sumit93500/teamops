// CI2: a day's sessions in an attendance table (My attendance, Team attendance, the employee's attendance on their profile). The Hours cell
// keeps the day's total (the sum of the sessions, gaps not counted) and, for a day of two or more sessions, "3 sessions" that opens the
// list: each session's times, place and length (a <details>: the keyboard and screen readers get it for free). The cell's CSV value stays
// its text without the list.
import { csvValue } from "../../../assets/js/ui/csv-export.js";
import { storedRecord } from "../../../assets/js/data/attendance-store.js";
import { sessionsOf } from "../../../assets/js/data/day-sessions.js";
import { TYPE_WORDS, TYPE_DOM, duration } from "./placeLook.js";
import "../design/sessions.css";

const make = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const textOf = (td) => [...td.childNodes].map((n) => n.textContent.replace(/\s+/g, " ").trim()).filter(Boolean).join(" ");

export function sessionsDetails(day) {
  const list = day?.sessions ?? [];
  if (list.length < 2) return null;
  const box = make("details", "att-sessions");
  box.dataset.sessions = String(list.length);
  box.append(make("summary", "att-sessions__sum", `${list.length} sessions`));
  const ol = make("ol", "att-sessions__list");
  for (const s of list) {
    const li = make("li", "att-sessions__item");
    li.dataset.dom = TYPE_DOM[s.placeType] ?? "neutral";
    li.append(make("span", "att-sessions__time", `${s.in}–${s.out ?? "now"}`), make("span", "att-sessions__place", s.placeName ?? TYPE_WORDS[s.placeType] ?? "Office"),
      make("span", "att-sessions__dur", s.minutes === null || s.minutes === undefined ? "" : duration(s.minutes)));
    ol.append(li);
  }
  box.append(ol);
  return box;
}

// The check-ins of a person's stored day, for a fix's "Which check-in?": [{ value: "0", label: "1st check-in, 09:20 at Head office" }, ...]
const ORD = ["1st", "2nd", "3rd"];
export function sessionChoices(userId, date) {
  return sessionsOf(storedRecord(userId, date)).map((s, i) => ({ value: String(i), label: `${ORD[i] ?? `${i + 1}th`} check-in, ${s.in}${s.placeName ? ` at ${s.placeName}` : ""}` }));
}

// adds the sessions to a table cell (the Hours cell); its CSV value stays what it said before
export function withSessions(td, day) {
  const box = sessionsDetails(day);
  if (!box) return td;
  if (td.dataset.csv === undefined) csvValue(td, textOf(td));
  td.append(box);
  return td;
}