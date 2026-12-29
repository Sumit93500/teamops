// ui/bellFeed.jsx (FIN, F27 and 28): the bell's Updates: every update on the person's own things in one list, grouped Today and Earlier, one
// plain sentence each; a press opens the item (and marks it read, each source in its own way); chips by category with their counts. Nothing
// about the chips is remembered.
//   UpdatesFeed({ items: [{ key, cat, text, at, href, onRead, attrs }], today })
import { useState } from "react";

const CATS = [["all", "All"], ["leave", "Leave"], ["claims", "Claims"], ["assets", "Assets and IT"], ["attendance", "Attendance"], ["tasks", "Tasks"], ["helpdesk", "Helpdesk"], ["other", "Other"]];
const localDay = (at) => { if (!at) return null; const d = new Date(at); if (Number.isNaN(d.getTime())) return null; return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };

export function UpdatesFeed({ items, today, shown = 12 }) {
  const [cat, setCat] = useState("all");
  if (!items.length) return null;
  const counts = Object.fromEntries(CATS.map(([k]) => [k, k === "all" ? items.length : items.filter((x) => x.cat === k).length]));
  const chips = CATS.filter(([k]) => counts[k] > 0);
  const list = items.filter((x) => cat === "all" || x.cat === cat).slice(0, shown);
  const groups = [["today", "Today", list.filter((x) => !x.at || localDay(x.at) === today)], ["earlier", "Earlier", list.filter((x) => x.at && localDay(x.at) !== today)]].filter(([, , l]) => l.length);
  return (
    <section className="bell-feed" id="bell-feed" aria-labelledby="bell-feed-title">
      <div className="bell-panel__header"><h3 className="bell-panel__title" id="bell-feed-title">Updates</h3></div>
      {chips.length > 2 && (
        <div className="bell-feed__chips" role="group" aria-label="Show updates about">
          {chips.map(([k, label]) => (
            <button key={k} type="button" className={`bell-feed__chip${cat === k ? " is-on" : ""}`} aria-pressed={String(cat === k)} data-feed-cat={k} onClick={() => setCat(k)}>
              {label}<span className="bell-feed__n">{counts[k]}</span>
            </button>
          ))}
        </div>
      )}
      {groups.map(([k, label, l]) => (
        <div key={k} className="bell-feed__group" data-feed-group={k}>
          <h4 className="bell-feed__when">{label}</h4>
          <ul className="bell-panel__list">
            {l.map((x) => (
              <li key={x.key} data-feed-item={x.cat} {...(x.attrs ?? {})}>
                <a className="bell-panel__item" href={x.href} onClick={() => x.onRead?.()}>
                  <span className="bell-panel__text"><span className="bell-panel__what bell-feed__text">{x.text}</span></span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}