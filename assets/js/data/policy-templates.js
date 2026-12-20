// data/policy-templates.js (PL1, 2026-12-20): the ten starter policies the Policy Library seeds (data/policies.js). Plain words, India practice, written
// to be edited: every one is a TEMPLATE and the page says so ("Template: have HR or a lawyer review before real use") until HR publishes a version
// of its own. Text only: a blank line starts a paragraph, a line starting "- " is a point in a list. Nothing here is legal advice.
export const TEMPLATE_NOTE = "Template: have HR or a lawyer review before real use.";

export const POLICY_TEMPLATES = [
  { key: "code-of-conduct", title: "Code of conduct", area: "Conduct", status: "published", body: `This code sets out how we work with each other, with customers and with partners. It applies to everyone who works for the company, whatever their role or contract.

We expect everyone to:
- treat colleagues, customers and visitors with respect and courtesy;
- act honestly, and avoid any conflict between personal interests and the company's;
- keep company and customer information confidential;
- follow the law and the company's policies;
- raise a concern early when something looks wrong.

Gifts and hospitality: do not accept or offer anything that could influence a business decision. Tell your manager about any gift worth more than a token amount.

Conflicts of interest: tell HR in writing about any outside job, business or relationship that could affect your work here.

Raising a concern: speak to your manager, HR, or raise a Grievance ticket on the Help page. Nobody is penalised for raising a concern in good faith.

Breaking this code may lead to disciplinary action, up to and including ending employment, after a fair inquiry.` },

  { key: "leave", title: "Leave policy", area: "Time", status: "published", body: `This policy explains the kinds of leave, how to ask for it and how it is approved. The exact days for each kind are on the Leave policy settings and your own balance is on My leave.

Kinds of leave:
- Casual leave, for short personal needs;
- Sick leave, when you are unwell; a medical certificate may be asked for after two days in a row;
- Earned leave, built up as you work, for planned time off;
- Public holidays, as published on the company calendar.

How to ask: apply on Apply leave before the day wherever you can. For sudden sickness, apply on the day you return. Your manager approves or declines; HR may help where your manager is away.

Planned leave of more than five working days should be asked for at least two weeks ahead, so the team can plan.

Unused leave: what carries over to the next year and what is paid out on leaving follows the leave settings in force at the time.

Leave without pay applies only when no paid leave is left and your manager and HR agree.` },

  { key: "attendance-wfh", title: "Attendance and work from home", area: "Time", status: "published", body: `This policy covers working hours, checking in and out, and working from home.

Working hours follow your shift, shown on My attendance. Check in when you start and check out when you finish, from an approved place.

If you forget to check in or out, ask for a correction on Attendance requests within the allowed days, with a short reason.

Work from home:
- is allowed up to the days per month set in the leave settings, unless your manager agrees otherwise;
- needs your manager's approval before the day, except in an emergency;
- means being reachable during your working hours, on the usual channels;
- needs a safe, private place to work and a secure connection.

Repeated late arrival or missing check-ins are first discussed with your manager. Records are kept as the law requires.` },

  { key: "onboarding", title: "Onboarding", area: "People", status: "published", body: `This policy describes the first days and weeks of a new joiner.

Before day one, HR shares the joining date, place and documents to bring, and IT prepares the work accounts and equipment.

In the first week, the new joiner:
- completes the joining documents and the bank and tax details;
- receives the work laptop and accessories, recorded on My assets;
- meets their manager and buddy, and agrees the first goals;
- reads and acknowledges the core policies in the Policy Library.

Onboarding tasks are listed on My onboarding; each task has an owner and a due date. The probation period and its review are stated in the offer letter.

Questions at any time go to HR, or as a ticket on the Help page.` },

  { key: "offboarding", title: "Offboarding and notice period", area: "People", status: "published", body: `This policy covers resigning, the notice period and leaving well.

Resigning: send your resignation on My requests. Your manager and then HR confirm it and the last working day.

Notice period: the number of days for your grade is shown when you resign. HR may waive part of it, or agree a buyout, as recorded on the exit plan. Days not served and not waived may be recovered in the final settlement, at one daily rate for the month.

Before the last working day:
- hand over your work and documents to the person your manager names;
- return every company asset, or HR records a waiver;
- complete the exit interview if you wish to give one.

The final settlement is prepared by HR and approved by Finance. Relieving and experience letters are issued once it is complete.` },

  { key: "helpdesk", title: "Helpdesk and grievance", area: "Help", status: "published", body: `This policy explains how to ask for help and how to raise a grievance.

Questions and requests (pay, leave, documents, IT and more) go as a ticket on the Help page. Each ticket shows who has it and the date it is due.

A grievance is a serious concern about how you have been treated at work. Raise it as a Grievance ticket: only HR can read it, and you may choose to stay unnamed where the form allows.

HR will:
- acknowledge a grievance within two working days;
- look into it fairly, hearing everyone involved;
- tell you the outcome and the reasons;
- protect you from any unfair treatment for raising it in good faith.

If you are not satisfied with the outcome, you may ask for a review by a senior person not involved in the first decision.

Sexual harassment complaints follow the POSH policy and go to the Internal Committee.` },

  { key: "asset-use", title: "Acceptable use of assets and IT", area: "Assets and IT", status: "published", body: `This policy covers company laptops, phones, accessories, accounts and networks.

Company assets are for work. Light personal use is fine if it costs nothing, takes little time and breaks no rule here.

You must:
- keep your devices with you or locked away, and report loss or damage at once on My assets;
- lock your screen when you step away and use strong, private passwords;
- install software only from approved sources;
- keep company data on company systems, not on personal drives or apps.

You must not use company assets to break the law, to harass anyone, or to access, copy or share information you are not entitled to.

The company may check its own devices and accounts for security, within the law. Return every asset in working order when you leave or when asked.` },

  { key: "data-privacy", title: "Data privacy", area: "Privacy", status: "draft", body: `This policy explains how the company handles personal data about employees, candidates and customers, in line with the Digital Personal Data Protection Act, 2023.

We collect only the personal data we need, for a clear purpose, and keep it only as long as that purpose or the law requires.

Everyone handling personal data must:
- open only the records their work needs;
- never share personal data outside the company without approval;
- keep files and exports secure, and delete copies when done;
- report a suspected data breach to HR and IT at once.

You may ask HR to see, correct or update the personal data the company holds about you.

Breaking this policy may lead to disciplinary action.` },

  { key: "payroll", title: "Payroll and salary queries", area: "Pay", status: "published", body: `This policy explains how pay is worked out and how to raise a question about it.

Salary is paid monthly for the month worked, into the bank account on your record. Your payslip is on My payslips once the month's run is approved.

Pay is worked out from your salary structure, the days you were paid for, approved overtime and one-time items, less tax and statutory deductions such as PF, ESI and professional tax where they apply.

Keep your bank and tax details current. Changes made after the month's cut-off apply from the next run.

Salary queries: raise a ticket on the Help page in the Salary category, naming the month and the reason. Finance and HR answer within the due days shown on the ticket. Any correction is paid as arrears in a following run.` },

  { key: "posh", title: "Prevention of sexual harassment (POSH)", area: "Conduct", status: "draft", body: `The company does not tolerate sexual harassment. This policy follows the Sexual Harassment of Women at Workplace (Prevention, Prohibition and Redressal) Act, 2013.

Sexual harassment includes unwelcome physical contact, a demand or request for sexual favours, sexually coloured remarks, showing pornography, and any other unwelcome conduct of a sexual nature.

The Internal Committee (IC) receives and inquires into complaints. Its members, and how to reach them, are listed here once appointed.

How to complain: write to the IC within three months of the incident (or of the last of a series). The IC may extend this for good reason.

The IC will:
- keep the complaint and the people involved confidential;
- offer conciliation only if the complainant asks for it;
- complete the inquiry within the time the law sets, hearing both sides;
- recommend action, which the company carries out.

Nobody may be treated unfairly for complaining or for helping an inquiry. A false complaint made in bad faith may itself lead to action.` },
];