# Nova, the in-app assistant (NOVA)

Built in NOVA (2026-11-28). Nova answers questions about the signed-in person's own records, opens pages, and adds a to-do after a Confirm. It runs in the browser: no network call, no language model. Its answers come from plain rules over the same read functions and permission checks the pages use.

## Where it is

- **The launcher (SD2):** a 72 px orb at the bottom right of every page after sign-in (`#nova-open`, "Ask Nova"): Nova's own four-point mark with an orbit, on an indigo-to-cyan sphere with a warm glint, a soft breathing glow and a green online dot (the motion system's two ambient loops, resting while the tab is hidden). "Ask Nova" shows beside it until the person first opens it (remembered per person, `officeos:nova-hinted:<id>`, in a try/catch). The sign-in pages have no Shell, so no launcher.
- **The panel (SD2):**
  - about 440 x 720 (88% of the window at most); **Expand** makes it a full-height side panel of about 520 px; the whole screen on a phone (560 px and narrower), where Expand isn't offered;
  - the header: Nova's orb, "Nova", "Online · answers from your office data", Expand, Close;
  - the first message greets by first name and time of day and offers the role's suggestions as cards in two columns, each with a decorative emoji (🏖️ leave, 🕘 attendance, ✅ tasks, 💸 pay, 👥 team, 📣 announcements; `aria-hidden`, the words kept);
  - bubbles with a small avatar and the office time; a typing row before each answer (always cleared); result cards drawn from the answer (leave bars, a task list; the words stay for screen readers); a Confirm card for a change, with a clear Confirm and Don't add it; a friendly error if an answer fails; a "Latest" button when scrolled up;
  - the question box: Enter sends, Shift+Enter starts a new line;
  - opening it puts focus in the question box;
  - Esc or the close button closes it and puts focus back on the button;
  - the conversation is a log that announces new answers (`role="log"`, `aria-live="polite"`) and scrolls to the newest one.
- **The note:** "Nova answers from your own office data in this browser. Nothing you type is sent anywhere."

## The files

| file | what |
|---|---|
| `assets/js/data/nova.js` | the answers (additive): `novaChips`, `novaGreeting`, `novaAnswer`, `novaConfirm`, `novaRole`; nothing here writes except `novaConfirm` |
| `app/src/nova/provider.js` | **the one adapter** a real assistant replaces at the backend stage (same answer shape; changes still come back as actions to confirm) |
| `app/src/nova/Nova.jsx`, `app/src/design/nova.css` | the button and the panel |
| `app/src/nova/chat.js` | the conversation, in memory only: cleared on sign out (`data/hooks.js` `signOutNow`) and whenever someone else is signed in |
| `assets/js/data/demo-it.js` | the demo's IT person, made on first use (below) |
| `assets/js/data/nova-actions.js` | NV2: what Nova may do, each a Confirm card first (`offerNovaAction`), run after Confirm (`runNovaAction`) |
| `assets/js/data/nova-hindi.js` | NV2: Hindi and Hinglish in (`novaLang`, `toEnglish`) and out (`inLang`), a fixed map |
| `assets/js/data/help-guides.js` | NV2: the Help page's 20 step-by-step guides, which Nova also reads for "how do I ..." |
| `app/src/design/nv2.css` | NV2: the accent Confirm card, soft chips, the phone's bottom sheet, the Help page's Ask Nova and guides |

## NV2 (Round C): the answerProvider interface

`app/src/nova/provider.js` exports one `answerProvider`. A real assistant at the backend stage replaces this object and nothing else:

| member | gives |
|---|---|
| `ask(text, ctx)` | a Promise of an Answer |
| `confirm(action, ctx, lang)` | a Promise of `{ ok, text, links?, navigate? }`: runs an action the person confirmed, through the stores, checking everything again |
| `chips(ctx)` | `{ role, chips }`: the page's chips first (`ctx.page`), then the role's |
| `greeting(ctx)` | `{ text }` |
| `say(text, lang)` | the app's own lines (a cancel) in the asker's language |

**The data a provider may be given (`ctx`), and nothing else:** `userId` (the person signed in; every answer is about them only), `now`,
`page` (the path they are on), `pages` (the pages they may open), `help` (the Help answers and guides they may follow), `waiting` (counts
of what waits for their decision) and, on confirming a punch only, `reading` (the location read once on the Confirm press, or null).

**The Answer:** `{ intent, text, items, links, chips, action?, card?, lang?, go? }`. `action` is a Confirm card: nothing runs until the
person presses Confirm. `card` is `bars`, `tasks` or `chart` (`{ type: "bar" | "area", chart }`, drawn by the shared chart layer with
its name and table). `lang` is `hi` or `hinglish` when the question was. `go` opens the one link at once (a command such as "take me to").

## NV2: actions, each only after Confirm

| action | asked as | runs |
|---|---|---|
| `open-page` | "can you open my leave" (a plain "take me to ..." still goes straight there) | the router, to a page in `ctx.pages` |
| `check-in`, `check-out` | "check me in", "check out kar do" | `data/check-in.js` `checkInFrom` / `checkOutNow`, the person's first usable place, the location read once on Confirm; the office's location policy applies as on the dashboard |
| `apply-leave` | "casual leave tomorrow for a family function" | `applyLeaveUnderPolicy` (the Apply for leave page's call); days beyond the balance: the form |
| `add-task` | "remind me to ..." | `createPersonalTask` |
| `raise-ticket` | "raise an IT ticket: ...", "raise an HR ticket: ..." | `createRequest` (it-issue) / `createTicket` (the category from its words) |
| `decide-leave` | "approve LV-2201", "reject LV-2201 because ..." | `decideLeave`, only a request in `pendingFor` the person; a rejection needs a reason |
| `mark-read` | "mark the latest announcement read" | `markAnnouncementRead` |

Each runs the store's own write, with the store's own audit row where it writes one, and then one more audit row of kind `nova-action`
whose detail is the action's name and nothing else (no words, dates or ids; area Tasks and news). A card may be stale, so every check
runs again on Confirm.

## NV2: more answers, chips, Hindi and Hinglish

- Own data: this month's attendance and late marks, charts by asking (attendance, hours, leave: the person's own only), who is on
  leave today (HR and the Admin: everyone; a manager: their team, names only; anyone else: refused), birthdays today (the company switch
  and each hide flag hold), my tickets (helpdesk and IT), a policy (its published version, the first lines and a link), the Help guides'
  steps for "how do I ...", and "what can you do" by role.
- Chips: on a page with its own (leave, attendance, payroll, tasks, IT, announcements, requests, help) those come first.
- Hindi and Hinglish: a question with Devanagari is Hindi; one with Hindi words in Latin letters is Hinglish. It is read in English by a
  fixed map (phrases first, then words, with word edges for both scripts) and answered sentence by sentence in its own language; names
  of pages, leave types and people stay as the app writes them. Privacy is checked on the English form ("Rohan ki salary kitni hai" is
  refused). 30 phrasings are tested (`nv2.mjs` H).

## NV2: voice, browser support

The microphone says Stop while it listens, the status line says how to stop, Test microphone checks it, and on a page that isn't secure
(http) the reason is said under the box instead of trying.

| Browser | speech to text (the microphone) | reading replies aloud |
|---|---|---|
| Chrome, Edge (desktop, Android) | yes (the browser's own speech service: needs the internet) | yes |
| Safari (macOS, iOS) | yes, from Safari 14.1 | yes |
| Firefox | no: the microphone is hidden and the reason said | yes |
| Samsung Internet | yes, in recent versions | yes |
| Any browser on http (not https) | no: "The microphone works only on a secure (https) page." | yes |

Hindi (`hi-IN`) listening and voices depend on the device: when there is no Hindi voice, Nova says so and replies stay as text.

## Round B: the N orb is back

- **NovaMark is RT4a's orb again** (`app/src/nova/NovaMark.jsx`, `nova/favicon.js` and the mark's rules in `design/rt4a.css`, exactly as
  at fd056eb): RT4b's Pulse bars (five bars on the accent circle) went, everywhere they were: Nova's button, the panel's header and its
  messages, the sign-in page, About and the browser tab's icon. See RT4a below for the orb and its states.

## RT4b: Nova steps aside on a phone

- **On a phone** the closed button steps aside (a 160 ms fade, none under reduced motion) while the page scrolls down and while a text field
  has focus, and comes back on scroll up and on blur. A field inside Nova itself doesn't count. Above 560 px nothing changes.

## RT4a: NovaMark, Nova on a phone, voice never silent

- **NovaMark** (`app/src/nova/NovaMark.jsx`): an original mark, a soft orb in the person's accent colour (`--ds-primary`, which `derive()`
  keeps at 4.5:1 with `--ds-on-primary`) with one flowing "N" line in `--ds-on-primary`; the orb's rim lightens, never where the N runs. States:
  **idle** (the halo breathes slowly), **listening** (a ring of twelve bars, moving in turn), **thinking** (three dots in place of the N),
  **unread** (a small badge: a reply came while the panel was closed). `prefers-reduced-motion` and the app's Motion setting stop every loop.
  It replaces the indigo-to-cyan sphere and the online dot on the button, the panel's header and its messages; it is on the sign-in page
  ("Nova, your assistant, is ready once you sign in."), on About (the Assistant row) and is the browser tab's icon (`nova/favicon.js`: an SVG
  data URL drawn from the page's colours, again when the theme or the accent changes; no HTML page was edited).
- **On a phone** (560 px and narrower) the button leaves the top bar and floats at the bottom right (56 px), 16 px above the safe area
  (`env(safe-area-inset-bottom)`) and the browser's own bar; `.main > .content` keeps an 88 px band under every page (screen only), so the end
  of a page scrolls clear of it. Above 560 px nothing changed (72 px, the 72 px band). The drawer still hides it while open.
- **Voice never fails silently** (`nova/voice.js` `VOICE_MESSAGES`): no speech-to-text in this browser (Firefox, for example; said in the
  panel, not only by hiding the microphone), the microphone blocked for this site (with "click the padlock in the address bar, open Site
  settings, set Microphone to Allow"), no microphone, the microphone in use by another app, nothing heard (an error, or a session that ended
  with no words), no network (also checked before starting), a microphone that never started (no sound within 8 s), a page that isn't https.
  **Test microphone** (a small line under the box, when Voice for Nova is on) asks for the microphone once and closes it at once; nothing is
  recorded or kept.

## Voice (FX1)

Browser speech only: `SpeechRecognition` (and the webkit-prefixed one) and `speechSynthesis`. No package, no backend, no request made by
the app. **The backend stage will replace browser speech with a server provider** (the same adapter idea as `provider.js`); until then
the browser may send the voice to its own speech service, and the first-use notice says so.

- **Microphone (push to talk).** Press the mic, a "Listening" state shows (moving bars and a ring on the mic; still under reduced motion;
  `aria-live`). A second tap, Esc, leaving the page, the tab losing focus or being hidden stops it. The words fill the text box and are
  **never sent on their own**; voice alone never confirms a change (a Confirm card still needs a click).
- **Listen.** Every reply has a Listen / Stop button. One utterance at a time; it stops on navigation and when a new reply arrives.
- **Personal settings** (the gear in Nova's header; `app/src/nova/voicePrefs.js`, key `officeos:nova-voice:<id>`, nothing stored until
  changed): Read replies aloud (off), Send when I stop speaking (off), Voice language (English (India) en-IN; Hindi hi-IN; English UK /
  US). No voice for the language: "This device has no Hindi voice, so replies stay as text."
- **First-use notice**, once per person (`officeos:nova-voice-notice:<id>`): "Your browser may send your voice to its own speech service
  to turn it into text. The app does not record or store audio."
- **No SpeechRecognition:** the mic is hidden and Nova's settings say so in one line; Listen still works where `speechSynthesis` exists.
  A blocked or failing microphone: "The microphone is blocked. Allow it in the browser's site settings." under the box, no crash.
- **Admin switch "Voice for Nova"** (Settings, Nova; `data/nova-settings.js`, key `officeos:nova-settings`; on by default; the existing
  `settings:edit` permission, so no new one). Off: the mic, Listen and the gear are hidden for everyone. It is the **only** voice
  event in the audit trail (kind `nova-voice-changed`); the personal settings and the speech itself are not audited.
- Files: `app/src/nova/voice.js`, `voicePrefs.js`, `app/src/pages/NovaSettings.jsx`; checks `tests/live/fx1.mjs` (D) and
  `tests/live/react/fx1.mjs` (V, with fake speech objects injected by `addInitScript`).

## What Nova answers

Each answer is about the person asking, read for their id only:

- **Leave:** the balance by type, as My leave reads it; apply for leave (opens the form).
- **Attendance:** today's attendance in words, with Mark attendance to open: "Check in with one press on the Mark attendance page." (QF1: no location is read; Nova itself still doesn't punch).
- **Tasks:** open, overdue and due today, naming the overdue and today's ones.
- **Pay:** the latest payslip's month and net pay, as My payslips picks it ("not final yet" when the month isn't approved).
- **People and dates:** the person's manager (or "no manager on record"); the next holidays.
- **Approvals waiting:** counted by kind, from the app's `waitingFor`, so only what this person may decide.
- **IT requests:** the person's own IT requests.
- **Announcements:** the latest ones meant for them.
- **Pages:**
  - "take me to <page>" searches the menu's index of the pages this person may open, and opens it when one page matches;
  - a how-to question is answered from the Help page's answers for this person.
- **Anything else:** a polite fallback, with quick replies and the pages whose names match.

**Quick replies by role** (`novaRole`): employee, manager (an employee with direct reports), HR, Finance, IT, Admin. A "Take me to" reply appears only for a page the person may open.

## Privacy

- **About the asker only.** Nova answers about the person asking and nobody else. A question that names someone else (by name or id) together with pay, bank or PAN details, tasks, leave, attendance, documents or claims, or personal details is refused in words, with what Nova can do instead. Where the person's role has a page for it, such as Finance's Payroll run or HR's Leave approvals, Nova offers that page.
- **No more than the screens show.** Nova reads no stored file. So someone who may not open expense files or employee documents (the Admin) gets none through Nova either. A personal task's words are never read for anyone but its owner.
- **The chat stays in this browser.** Nothing is stored (the chat is in memory), and it goes on sign out.

## Changes only after Confirm

"Remind me to …" (or "add a task …") offers to add a personal to-do with **Confirm** and **Don't add it**. Nothing is stored until Confirm. Confirm calls `createPersonalTask`, the to-do page's own write, so the audit trail records it as the page would ("A personal task was added", never its words). This is the only change Nova makes.

## The demo's IT person (step 1)

Nobody holds the IT role in the seed, and `data/users.js` is unchanged (ruled 2026-11-28). Seeding someone would move every headcount, attendance summary and payroll run. Instead, in demo mode the sign-in page's IT shortcut adds Kunal Bhatia the first time it is pressed: IT Engineer, role IT, joining that day. It adds him through `addUser`, as an Admin adding an employee would, so the IT department joins the list with him. The shortcut then signs him in. After that the shortcut names him and signs him in. With demo mode off there is no shortcut.

## Checks

- `tests/live/nova.mjs`, 3 zones:
  - S: the seed and the demo's IT person;
  - C: quick replies by role;
  - I: every intent;
  - X: privacy;
  - A: Confirm;
  - W: no writes, words only.
- `tests/live/react/nova.mjs`:
  - L: the IT shortcut;
  - O: the button and the panel;
  - G: the greeting and quick replies;
  - Q: answers;
  - P: privacy;
  - A: Confirm;
  - M: the phone;
  - S: sign out;
  - R: another person;
  - X: widths and themes;
  - Z: contrast.
- The cases: `tests/cases/nova.csv`.
