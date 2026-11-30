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
