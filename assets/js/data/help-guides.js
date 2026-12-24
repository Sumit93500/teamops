// data/help-guides.js (NV2, Round C, 2026-12-24): the Help page's step-by-step guides, by topic, and what Nova reads for "how do I ...".
// Built in, not stored: nothing here is written to the browser, and HR's own articles (data/knowledge.js) stay theirs. A guide is shown
// only when its person may open its first link (the app filters with shell/appNav.js openable), and only with its permission when it
// names one (needs), so nobody is walked to a page they can't reach.
//   GUIDE_TOPICS                 the topic buttons, in order
//   HELP_GUIDES                  [{ id, topic, title, summary, steps: [text], links: [{ label, href }], needs?, ticket }]
//   guidesFor(may, has)          -> the guides this person may follow (may(href), has(permission))
//   guideTicket(guide)           -> what a "No, this didn't help" ticket is filled in with: { category, subject, description }
// ticket: the helpdesk category (data/helpdesk.js HELPDESK_CATEGORIES) a "No" opens with.
export const GUIDE_TOPICS = ["Attendance", "Leave", "Pay", "Requests", "IT", "Tasks", "Account", "Team", "Policies"];
const L = (label, href) => ({ label, href });
export const HELP_GUIDES = [
  { id: "g-check-in", topic: "Attendance", title: "Check in and check out", summary: "Start and end your day from the dashboard.",
    steps: ["Open your dashboard.", "Under Check in, pick where you are working from (your office, home if HR allows it, or a client visit).", "Press Check in. Your browser may ask once for your location: allow it, or the punch is stored as \"location not captured\".", "At the end of the day press Check out. You can also ask Nova: \"check me in\" or \"check me out\", then Confirm."],
    links: [L("My attendance", "attendance/my-attendance.html")], ticket: "Leave and attendance" },
  { id: "g-fix-day", topic: "Attendance", title: "Fix a wrong check-in time", summary: "Ask for a correction within 7 days.",
    steps: ["Open Attendance requests.", "Press Fix a day and pick the day.", "Enter the right times and say why.", "Send it. Your manager decides first, then HR; you see the answer on the same page."],
    links: [L("Attendance requests", "attendance/requests.html"), L("My attendance", "attendance/my-attendance.html")], ticket: "Leave and attendance" },
  { id: "g-place", topic: "Attendance", title: "Ask for a temporary place to check in from", summary: "A site or a second home for a few days.",
    steps: ["Open Check-in place request.", "Give the place a name and its dates.", "Press Send request. Your manager approves it.", "Inside those dates the place shows in your Check in choices."],
    links: [L("Check-in place request", "account/place-request.html")], ticket: "Leave and attendance" },
  { id: "g-month", topic: "Attendance", title: "See your month and your late marks", summary: "Days present, late, on leave and absent.",
    steps: ["Open My attendance.", "The month's summary and calendar are at the top; pick another month with the arrows.", "Late marks show on their days; the late policy may turn every third into a half day.", "Ask Nova \"my attendance this month\" or \"late marks this month\" for the same numbers."],
    links: [L("My attendance", "attendance/my-attendance.html")], ticket: "Leave and attendance" },
  { id: "g-apply-leave", topic: "Leave", title: "Apply for leave", summary: "Pick the type and the days; your balance shows as you go.",
    steps: ["Open Apply for leave.", "Choose the type and the first and last day (or a half day).", "Write the reason and press Send request.", "Your manager approves first, then HR. Or ask Nova: \"casual leave tomorrow for a family function\", then Confirm."],
    links: [L("Apply for leave", "leave/apply-leave.html"), L("My leave", "leave/my-leave.html")], needs: "leave:create", ticket: "Leave and attendance" },
  { id: "g-cancel-leave", topic: "Leave", title: "Cancel a leave request", summary: "While it waits for a decision.",
    steps: ["Open My leave.", "Find the request under Pending.", "Press Cancel and confirm.", "An approved request can't be cancelled here: ask HR with a helpdesk ticket."],
    links: [L("My leave", "leave/my-leave.html")], ticket: "Leave and attendance" },
  { id: "g-balance", topic: "Leave", title: "Check your leave balance", summary: "What is left of each kind of leave.",
    steps: ["Open My leave: each kind shows what is left and what waits for a decision.", "Apply for leave shows the same as you choose days.", "Or ask Nova: \"my leave balance\"."],
    links: [L("My leave", "leave/my-leave.html")], ticket: "Leave and attendance" },
  { id: "g-holidays", topic: "Leave", title: "See the holiday calendar", summary: "The company's days off this year.",
    steps: ["Open Holidays.", "Optional holidays are marked: taking one uses your leave the way the policy says.", "A holiday never uses your leave balance."],
    links: [L("Holidays", "leave/holidays.html")], ticket: "Leave and attendance" },
  { id: "g-payslip", topic: "Pay", title: "Open and download your payslip", summary: "Every month once the payroll is run.",
    steps: ["Open My payslips.", "Press View on the month you want.", "Press Download PDF to keep a copy.", "A month marked not final changes until its payroll is approved."],
    links: [L("My payslips", "payroll/payslips.html")], ticket: "Payslip and pay" },
  { id: "g-pay-question", topic: "Pay", title: "Ask HR about your pay", summary: "A wrong amount, a missing allowance or a deduction.",
    steps: ["Open My requests and its Helpdesk tab.", "Press Raise a ticket and choose Payslip and pay.", "Pick the payslip and what is wrong, and describe it.", "HR answers on the ticket; you see each reply there."],
    links: [L("My requests", "requests/my-requests.html")], ticket: "Payslip and pay" },
  { id: "g-expense", topic: "Pay", title: "Claim an expense", summary: "The amount, the date and a photo of the bill.",
    steps: ["Open Claim an expense.", "Enter the amount, the date and what it was for.", "Add a photo or PDF of the bill.", "Press Claim expense. My requests shows where it is."],
    links: [L("Claim an expense", "requests/claim-expense.html"), L("My requests", "requests/my-requests.html")], ticket: "Benefits" },
  { id: "g-hr-ticket", topic: "Requests", title: "Raise an HR helpdesk ticket", summary: "Letters, benefits, policies and anything else for HR.",
    steps: ["Open My requests and its Helpdesk tab.", "Press Raise a ticket.", "Choose the category, write a subject and describe it; attach a file if it helps.", "Send it. Or ask Nova: \"raise an HR ticket: I need an experience letter\", then Confirm."],
    links: [L("My requests", "requests/my-requests.html")], ticket: "Other" },
  { id: "g-it", topic: "IT", title: "Ask IT for help", summary: "A laptop, a sign-in, software or access.",
    steps: ["Open Ask IT for help.", "Choose the kind of request and write what you need.", "Send it. My IT requests shows each update.", "Or ask Nova: \"raise an IT ticket: my laptop won't start\", then Confirm."],
    links: [L("Ask IT for help", "it/new.html"), L("My IT requests", "it/mine.html")], needs: "it:requests-create", ticket: "Other" },
  { id: "g-password", topic: "IT", title: "Change your password", summary: "From your account.",
    steps: ["Open Change password.", "Enter your current password, then the new one twice.", "Press Change password. You stay signed in on this device.", "Forgot it? Ask IT for a password reset."],
    links: [L("Change password", "account/change-password.html")], ticket: "Other" },
  { id: "g-todo", topic: "Tasks", title: "Add a personal to-do", summary: "A list only you can see.",
    steps: ["Open My to-do.", "Press New task, give it a title and, if you like, a due date.", "Tick it when it's done.", "Or ask Nova: \"remind me to send the weekly report\", then Confirm."],
    links: [L("My to-do", "tasks/my-todo.html")], ticket: "Other" },
  { id: "g-assign", topic: "Team", title: "Give someone a task", summary: "A work task with a due date.",
    steps: ["Open Team tasks.", "Press Assign a task and pick the person.", "Write the task and choose a due date, today or later.", "They see it on their to-do list; you see its progress here."],
    links: [L("Team tasks", "tasks/team.html")], needs: "tasks:assign", ticket: "Other" },
  { id: "g-approve", topic: "Team", title: "Approve or reject your team's requests", summary: "Leave, corrections, claims and visits in one place.",
    steps: ["Open Approvals.", "Open a request to see its details and the team's cover.", "Press Approve, or Reject with a reason the person will read.", "Or ask Nova: \"approve LV-2201\" or \"reject LV-2201 because the release is that week\", then Confirm."],
    links: [L("Approvals", "requests/approvals-inbox.html")], ticket: "Other" },
  { id: "g-appearance", topic: "Account", title: "Change the theme, colour or text size", summary: "For you alone.",
    steps: ["Press the palette button in the top bar, or open Appearance.", "Choose Light, Dark or Match the device, and an accent colour.", "Appearance also has density, text size and motion.", "Your choices are kept for you in this browser."],
    links: [L("Appearance", "account/appearance.html")], ticket: "Other" },
  { id: "g-profile", topic: "Account", title: "Update your personal details", summary: "Phone, address, emergency contact.",
    steps: ["Open My profile.", "Press Edit on the card you want to change.", "Save. A change HR must check waits for their approval and says so."],
    links: [L("My profile", "account/my-profile.html")], ticket: "Letters and documents" },
  { id: "g-policy", topic: "Policies", title: "Read and acknowledge a policy", summary: "The company's published policies.",
    steps: ["Open Policies.", "Open a policy to read its current version.", "Press I have read and agree when it asks for your acknowledgement.", "Or ask Nova about one: \"what is the leave policy?\"."],
    links: [L("Policies", "help/policies.html")], needs: "policies:read", ticket: "Policy question" },
];
export function guidesFor(may, has) {
  return HELP_GUIDES.filter((g) => may(g.links[0].href) && (!g.needs || has(g.needs))).map((g) => ({ ...g, links: g.links.filter((l) => may(l.href)) }));
}
export const guideTicket = (g) => ({ category: g.ticket ?? "Other", subject: `Help guide didn't help: ${g.title}`.slice(0, 120), description: `I followed "${g.title}" on the Help page and still need help with: ` });