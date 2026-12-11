// The topbar's search (ui/search.js): pages the person may open (sidebar items, then config/nav.js OTHER_PAGES), and
// people for whoever may view users, 5 of each; arrows move, Enter opens, Esc closes the list and then the box; Ctrl/Cmd+K
// focuses it. Below the topbar's width the box hides behind the search-open button (topbar.is-searching). Results open
// through the router.
// SD1: three kinds, 5 of each (shell/searchResults.js): pages the person may open, people whose profile they may open (name and
// department only, read through the profile's field rules), and their own requests in words. Each option says its kind first.
import { Fragment, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { searchResults, GROUPS } from "./searchResults.js";   // SD1
import { recentSearches, addRecentSearch, clearRecentSearches } from "../../../assets/js/data/search-data.js";   // CD1: recent searches, per person

const DEBOUNCE_MS = 90;
function Hit({ text, q }) {
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  return i < 0 ? text : <>{text.slice(0, i)}<mark>{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}
import { useSession } from "../data/hooks.js";
import "../design/cd1.css";   // CD1: the search's match underline
import { pageUrl } from "../routes.js";
export const SEARCH_ICON = <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>;
const CLOSE_ICON = <svg className="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>;

const results = (query, userId, role) => searchResults(query, userId, role);

// The opener lives in the topbar's actions; the box in the topbar. Both share the state passed down from Topbar.
export function SearchOpener({ searching, open, openerRef }) {
  return (
    <button type="button" className="topbar__icon-btn topbar__search-open" aria-label="Search" aria-controls="topbar-search"
      aria-expanded={String(searching)} ref={openerRef} onClick={open}>{SEARCH_ICON}</button>
  );
}

export function SearchBox({ searching, setSearching, openerRef, inputRef }) {
  const { userId, role } = useSession();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [list, setList] = useState(null);   // null: closed; else the results
  const [active, setActive] = useState(-1);
  const boxRef = useRef(null);
  const timer = useRef(null);
  const needle = query.trim().toLowerCase();

  const close = () => { clearTimeout(timer.current); setList(null); setActive(-1); };
  // CD1: an empty box offers the person's last searches (and Clear); typing searches after a short pause
  const recentList = () => { const r = recentSearches(userId); return r.length ? [...r.map((t) => ({ kind: "recent", label: t, meta: "Recent search" })), { kind: "clear", label: "Clear recent searches", meta: "" }] : null; };
  const draw = (value) => {
    const q = value.trim().toLowerCase();
    if (!q) { const r = recentList(); setList(r); setActive(r ? 0 : -1); return; }
    const r = results(q, userId, role);
    setList(r); setActive(r.length ? 0 : -1);
  };
  const drawSoon = (value) => { clearTimeout(timer.current); timer.current = setTimeout(() => draw(value), DEBOUNCE_MS); };
  useEffect(() => () => clearTimeout(timer.current), []);
  const shut = (refocus) => {
    if (!searching) return;
    close(); setSearching(false);
    if (refocus) openerRef.current?.focus();
  };
  const go = (r) => {
    if (r.kind === "clear") { clearRecentSearches(userId); close(); return; }
    if (r.kind === "recent") { setQuery(r.label); draw(r.label); inputRef.current?.focus(); return; }
    addRecentSearch(userId, query);
    close(); setQuery(""); setSearching(false); navigate(r.to);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey || e.key.toLowerCase() !== "k") return;
      if (document.querySelector(".modal.is-open")) return;
      const box = boxRef.current, opener = openerRef.current;
      if (getComputedStyle(box).display === "none") {
        if (!opener || getComputedStyle(opener).display === "none") return;
        e.preventDefault(); setSearching(true); inputRef.current.focus(); inputRef.current.select();
        return;
      }
      e.preventDefault(); inputRef.current.focus(); inputRef.current.select();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openerRef, inputRef, setSearching]);

  const onKeyDown = (e) => {
    if (e.key === "Escape") {
      if (!list && !searching) return;
      e.preventDefault();
      if (!list) shut(true); else close();
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const r = list ?? (clearTimeout(timer.current), draw(query), needle ? results(needle, userId, role) : recentList() ?? []);
      if (!r.length) return;
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (list ? (i + step + r.length) % r.length : 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (list && active >= 0) go(list[active]);
    }
  };

  return (
    <div className="topbar__search" id="topbar-search" ref={boxRef}
      onClick={(e) => { if (!e.target.closest("a, button")) inputRef.current.focus(); }}
      onBlur={(e) => { if (!boxRef.current.contains(e.relatedTarget)) shut(false); }}>
      {SEARCH_ICON}
      <input type="search" placeholder="Search" aria-label="Search" ref={inputRef} value={query}
        role="combobox" autoComplete="off" aria-autocomplete="list" aria-controls="search-results" aria-expanded={String(Boolean(list))}
        aria-activedescendant={list && active >= 0 ? `search-option-${active}` : undefined}
        onChange={(e) => { setQuery(e.target.value); drawSoon(e.target.value); }} onFocus={() => { if (!query.trim()) draw(""); }} onClick={() => { if (!query.trim() && !list) draw(""); }} onBlur={close} onKeyDown={onKeyDown} />
      <kbd>Ctrl K</kbd>
      <button type="button" className="topbar__icon-btn topbar__search-close" aria-label="Close search"
        onMouseDown={(e) => e.preventDefault()} onClick={() => shut(true)}>{CLOSE_ICON}</button>
      <div className="dropdown__menu" id="search-results" hidden={!list} role="listbox" aria-label="Search results" onMouseDown={(e) => e.preventDefault()}>
        {list && list.map((r, i) => {
          const heading = r.kind === "recent" ? (list[i - 1]?.kind === "recent" ? null : "Recent searches") : r.kind === "clear" ? null : list[i - 1]?.kind === r.kind ? null : GROUPS[r.kind];
          return (
            <Fragment key={`${r.to ?? r.kind}${i}`}>
              {heading && <div className="dropdown__label" role="presentation" data-group={r.kind}>{heading}</div>}
              <a className={`dropdown__item${i === active ? " is-active" : ""}`} id={`search-option-${i}`} href={r.to ?? "#"} tabIndex={-1}
                role="option" aria-selected={String(i === active)} data-kind={r.kind} onClick={(e) => { e.preventDefault(); go(r); }}>
                <span>{r.kind === "recent" || r.kind === "clear" ? r.label : <Hit text={r.label} q={needle} />}</span><span className="text-xs text-muted" data-kind={r.kind}>{r.meta}</span>
              </a>
            </Fragment>
          );
        })}
        {list && !list.length && <div className="dropdown__label" role="option" aria-disabled="true">No results</div>}
      </div>
    </div>
  );
}
