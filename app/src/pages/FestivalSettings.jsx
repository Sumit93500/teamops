// Settings > Festival themes (Round C, block 2): the Admin's switches for the check-in banner's festival themes (data/festivals.js).
// "Festival themes" (on by default) and one switch per festival, and one for the company's own holidays with no festival. Whoever holds
// settings:edit (the Admin) changes them; each change goes to the audit trail. Nothing stored before is rewritten: a missing key is "all on".
// A person's own Motion setting still wins (the still frame). The next date of each festival is shown, or "No date checked yet".
import { FESTIVALS, COMPANY_ROW, festivalThemes, festivalDays, setFestivalThemes } from "../../../assets/js/data/festivals.js";
import { officeNow } from "../../../assets/js/data/shift-engine.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import { useData, useSession, useCan } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { Card } from "../components/Layout.jsx";
import { Switch } from "../components/Form.jsx";

// the next day a festival's theme is on (its first day on or after today), or null
function nextDate(f, today) {
  const y = Number(today.slice(0, 4));
  for (const year of [y, y + 1, y + 2]) for (const s of festivalDays(f, year)) if (s.last >= today) return s.main;
  return null;
}

export default function FestivalSettings() {
  const { userId } = useSession();
  const canEdit = useCan("settings:edit");
  const toast = useToast();
  const today = officeNow().date;
  const d = useData(() => { const s = festivalThemes(); return { all: s.all, off: [...s.off] }; }, []);
  const change = (next, words) => {
    const r = setFestivalThemes(userId, next);
    if (!r.ok) { toast(r.error, "danger"); return; }
    bump();
    toast(words, "success");
  };
  const rows = [...FESTIVALS.map((f) => [f, nextDate(f, today)]).sort((a, b) => (a[1] ?? "9999") < (b[1] ?? "9999") ? -1 : (a[1] ?? "9999") > (b[1] ?? "9999") ? 1 : 0), [COMPANY_ROW, null]];
  return (
    <Card id="festival-settings" title="Festival themes" meta="Admin only">
      <Switch id="festival-themes-switch" label="Festival themes" checked={d.all} disabled={!canEdit} describedBy="festival-themes-hint"
        onChange={(on) => change({ all: on }, on ? "Festival themes are on." : "Festival themes are off. The banner keeps its everyday colours.")} />
      <p className="ds-field__helper" id="festival-themes-hint">On (the default): from three days before a festival to the end of its day, the dashboard banner takes the festival's colours and a small decoration, with a chip such as "Diwali in 2 days" and, on the day, the festival's greeting. Everyone's own Motion setting still applies. Attendance, check-in and permissions never change.</p>
      <ul className="fest-list" id="festival-list" aria-label="Festivals">
        {rows.map(([f, next]) => (
          <li key={f.id} className="fest-list__row" data-festival-row={f.id}>
            <Switch id={`festival-switch-${f.id}`} label={f.name} checked={!d.off.includes(f.id)} disabled={!canEdit || !d.all} describedBy={`festival-next-${f.id}`}
              onChange={(on) => change({ id: f.id, on }, `${f.name}: theme ${on ? "on" : "off"}.`)} />
            <span className="fest-list__next" id={`festival-next-${f.id}`}>{f.id === COMPANY_ROW.id ? "From the holiday list" : next ? formatDay(next, true) : "No date checked yet"}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}