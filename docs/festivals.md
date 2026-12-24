# Festival themes

Round C, block 2 (2026-12-24). The dashboard banner takes a festival's look from three days before it to the end of its day. The table and the rules are in `assets/js/data/festivals.js`. The banner draws it in `app/src/ui/heroBanner.jsx` (`useFestival`, `FestDeco`) with `app/src/design/festivals.css`. The Admin's switches are in `app/src/pages/FestivalSettings.jsx`. The harness is `tests/live/react/festivals.mjs`.

## When

| day | greeting | chip |
|---|---|---|
| 3, 2 or 1 days before (the lead-up) | the normal one ("Good afternoon, Priya") | "Diwali in 3 days", "Diwali in 2 days", "Diwali tomorrow" |
| the festival's day (each day of a multi-day festival; a moon-sighted one also the day either side) | "Happy Diwali, Priya", "Merry Christmas, Priya", "Eid Mubarak, Priya" | "Happy Diwali" |
| a solemn day (Good Friday, Muharram) | the normal one | "Good Friday today" |

- The date is the office date (`officeNow()`), read again once a minute.
- When two festivals overlap, the nearer one wins. When they fall on the same day, the higher priority wins.
- A year with no date in the table has no theme that year.

## The company's own holidays

The holiday list (`data/holidays.js`, the Holidays page) is read too. A company holiday is themed in one of three ways:

- **On a festival's date:** that festival's theme.
- **Named as a festival** (for example "Holi" on a date the table doesn't have): that festival's look.
- **Any other holiday** ("Foundation Day"): the neutral look, which is soft gold, the person's own accent and slow sparkles. Its chip uses the holiday's own name: "Foundation Day in 2 days", then on the day "Happy Foundation Day".

These holidays have the same lead-up and are controlled by the same switches (the "Company holidays (no festival)" row).

## Looks

The aurora's three fields take the festival's colours in place of the part of the day's colours. At most one decoration layer is added: simple abstract shapes in the lower part of the banner, behind every word. There are no photos and no religious figures.

| look | festivals | shapes |
|---|---|---|
| snow | Christmas | slowly falling flakes, a string of twinkling lights |
| diya | Diwali | small flickering flames on their bowls, slow sparkles |
| powder | Holi | pink, yellow, blue and green colour clouds that puff |
| crescent | Eid-ul-Fitr, Eid-ul-Zuha, Eid-e-Milad | a crescent and twinkling stars |
| bands | Republic Day, Independence Day | saffron, white and green bands in a slow wave |
| fireworks | New Year | gold bursts |
| kites | Makar Sankranti, Pongal, Baisakhi | drifting kites |
| dandiya | Navratri, Durga Puja, Karwa Chauth (colours only) | rotating rings of dots |
| sparkle | every other festival, and the company's own holidays | slow sparkles |
| calm | Good Friday, Muharram | the colours only, nothing moving |

Motion follows the same rules as the rest of the banner:

- Only transform and opacity move.
- Everything pauses while the tab is hidden (`:root[data-tab-hidden]`).
- Nothing moves under reduced motion, or when the person's Motion setting is off. The still frame is drawn instead.
- Nothing shows in print.

The greeting, the worked time and the shift bar's labels keep 4.5:1 on every palette, in light and dark (festivals.mjs C).

## Control

Settings > Festival themes is only for someone with settings:edit (the Admin). No new permission was added. It has:

- one switch for all festival themes (on by default);
- one switch per festival, plus one for the company's own holidays.

The switches are stored under a new key, `officeos:festival-themes`, as `{ version: 1, all, off: [ids] }`. A missing key means all are on, so nothing stored before is rewritten. Each change adds a `festival-themes-changed` audit row.

A person's own Motion setting still wins. A theme never changes attendance rules, check-in or any permission.

## The dates, and where they were checked (2026-12-24)

The brief gave the 2026 and 2027 dates as verified. Every other date was checked against two or more public calendars. A date the sources disagreed on was left out (that year has no theme). Fixed-date festivals fill every year.

### Fixed date, every year

| festival | date |
|---|---|
| New Year | 1 Jan |
| Republic Day | 26 Jan |
| Independence Day | 15 Aug |
| Gandhi Jayanti | 2 Oct |
| Christmas | 25 Dec |

### By year

| festival | 2027 | 2028 | 2029 | 2030 |
|---|---|---|---|---|
| Makar Sankranti | 15 Jan (checked) | | | |
| Pongal | 15 Jan (checked) | | | |
| Maha Shivratri | 6 Mar | 23 Feb | 11 Feb | |
| Eid-ul-Fitr (±1 day) | 10 Mar | 27 Feb | 14 Feb | 4 Feb |
| Holi | 22 and 23 Mar | 11 Mar | 27 and 28 Feb | 19 and 20 Mar |
| Good Friday | 26 Mar | 14 Apr | 30 Mar | 19 Apr |
| Baisakhi | 14 Apr (checked) | | | |
| Ram Navami | 15 Apr | | | 12 Apr |
| Mahavir Jayanti | 19 Apr | 7 Apr | | |
| Eid-ul-Zuha (±1 day) | 17 May | | | |
| Buddha Purnima | 20 May | | | |
| Muharram (±1 day) | 16 Jun | 4 Jun | | |
| Eid-e-Milad (±1 day) | 15 Aug | | | |
| Raksha Bandhan | 17 Aug | 5 Aug | | 13 Aug |
| Janmashtami | 25 Aug | 13 Aug | | |
| Ganesh Chaturthi | 4 Sep | | 11 Sep | |
| Onam | 12 Sep | 1 Sep | | |
| Navratri (9 days) | from 30 Sep | | | |
| Durga Puja | 7 and 8 Oct (checked) | | | |
| Dussehra | 9 Oct | 27 Sep | 16 Oct | |
| Karwa Chauth | 18 Oct (checked) | | | |
| Diwali | 29 Oct | 17 Oct | 5 Nov | 26 Oct |
| Guru Nanak Jayanti | 14 Nov | | | |

- Dates marked "(checked)" for 2027 were checked in this round. The other 2027 dates came with the brief as already verified.
- The ±1 day on the Eids and Muharram covers moon sighting. The 2029 and 2030 Eid-ul-Fitr dates were a day apart in the sources (14 or 15 Feb 2029, 4 or 5 Feb 2030); the day either side covers both.
- Good Friday is computed: Easter by the Gregorian computus, less two days. festivals.mjs T4 recomputes it.
- Holi's two days are Holika Dahan and Rangwali Holi. Only Rangwali Holi was confirmed for 2028.

### Left out (sources disagreed, or no second source)

- **Lohri 2027:** 13 or 14 Jan.
- **Lohri, Makar Sankranti, Pongal and Baisakhi, 2028 to 2030:** not checked by two sources.
- **Ram Navami 2028:** 3 or 4 Apr.
- **Ganesh Chaturthi 2028, Navratri 2028:** one source each.
- **Raksha Bandhan 2029:** 23 or 24 Aug.
- **Janmashtami 2029:** 31 Aug or 1 Sep.
- **Maha Shivratri 2030:** 1 or 2 Mar.
- **Dussehra 2030:** 5 or 6 Oct.
- **Janmashtami and Ganesh Chaturthi 2030:** one source.
- **Eid-ul-Zuha, Eid-e-Milad and Buddha Purnima, 2028 to 2030; Guru Nanak Jayanti, Durga Puja and Karwa Chauth, 2028 to 2030:** not found in two sources.

### Sources

- timeanddate.com, India holidays 2028, 2029 and 2030 (timeanddate.com/holidays/india/2028 and the 2029 and 2030 pages; the monthly calendars).
- Drik Panchang: Holi 2029 (drikpanchang.com/festivals/holi/festivals-holi-rangwali.html?year=2029); Baisakhi 2027 (the April 2027 festivals).
- calendarific.com/holidays/2028/in, 2029/in.
- CalendarLabs: India 2028, Hindu holidays 2029 and 2030.
- globalholidayscalendar.com/countries/india/2028 (its expected DoPT dates).
- hinducalculator.com/indian-calendar/2028 and /2029.
- samvat.in/festivals/2029 and /2030.
- when-is.com (Holi 2029), calendardate.com (Holi 2029 and 2030).
- hindutone.com (Makar Sankranti 2027); officeholidays.com (Sankranti and Pongal 2027).
- hindupad.com (Hindu festivals 2027).

Lunar dates can still move by a day with a regional panchang. Before a festival, an Admin can turn its theme off, or add the day to the holiday list.

## Checks

festivals.mjs:

- **T, the table:** every row has its dates or a fixed date; the brief's dates are exact; each year's dates fall in that year; Good Friday matches Easter; the spread is used only on moon-sighted days.
- **W, when:** the lead-up and day; the dates that have no theme; Eid's spread; Holi's two days; a missing year; overlaps; the switches; the company's own holidays; a solemn day.
- **B, the page:** Christmas on 21, 22, 24, 25 and 26 Dec 2026; Diwali and Holi; a company holiday; every role's dashboard; check-in unchanged.
- **R, the switches and Motion.**
- **C, contrast:** 13 palettes, light and dark.
- **M, motion:** keyframes, every look, a hidden tab, reduced motion.
- **G, Settings.**
- **S, 20 screens.**
- **E, errors.**

Four mutants:

- the theme starts 4 days early;
- the wrong year is looked up;
- the switch is ignored;
- the company holidays are ignored.
