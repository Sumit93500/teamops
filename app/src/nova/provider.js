// Nova's provider (NOVA): the ONE file to swap when a real assistant is plugged in at the backend stage (notes/react-parking-lot.md,
// BACKEND-STAGE). Today every answer comes from data/nova.js: plain rules over the signed-in person's own records, in this browser, with
// no network call. A provider must keep the same shape: answers are { intent, text, items, links, chips, action? }, and anything that
// changes data comes back as an action the person confirms (confirmNova), never as a change made while answering.
//
// NV2 (Round C): the answerProvider interface, in full (docs/nova.md has it too). A provider is an object with these five members:
//   ask(text, ctx)            -> Promise<Answer>
//   confirm(action, ctx, lang) -> Promise<{ ok, text, links?, navigate? }>   runs an action the person confirmed, through the stores
//   chips(ctx)                -> { role, chips: [label] }                       the quick replies, by the page (ctx.page) then the role
//   greeting(ctx)             -> { text }
//   say(text, lang)           -> text                                           the app's own lines in the asker's language
// The data it may be given (ctx), and nothing else:
//   userId    the person signed in: every answer is about them only (someone else's pay, bank, PAN, leave, attendance, tasks,
//             documents or claims is refused in words)
//   now       the instant (ms); page: the path the person is on; pages: the pages they may open [{ label, group, href }];
//   help      the Help answers and guides they may follow [{ q, a, steps?, links }]; waiting: what waits for their decision, by kind (counts)
//   reading   on confirm of a punch only: the location read once on the Confirm press (or null)
// Answer: { intent, text, items: [text], links: [{ label, href }], chips: [label], action?, card?, lang?, go? }
//   action  { kind (one of data/nova-actions.js NOVA_ACTION_KINDS), title, confirm, cancel, ...what the card shows }: shown as a
//           Confirm card; nothing runs until Confirm, and confirm() checks everything again (the card may be stale)
//   card    { kind: "bars" | "tasks" | "chart", ... }   lang  "hi" | "hinglish" when the question was    go  open the one link now
import { novaAnswer, novaConfirm, novaChips, novaGreeting, novaSay, NOVA_NOTE } from "../../../assets/js/data/nova.js";

export const PROVIDER = "local-rules";
export const providerNote = NOVA_NOTE;
export const answerProvider = {
  ask: async (text, ctx) => novaAnswer(text, ctx),
  confirm: async (action, ctx, lang = "en") => novaConfirm(action, ctx, lang),
  chips: (ctx) => novaChips(ctx),
  greeting: (ctx) => novaGreeting(ctx),
  say: (text, lang = "en") => novaSay(text, lang),
};
export const askNova = (text, ctx) => answerProvider.ask(text, ctx);
export const confirmNova = (action, ctx, lang) => answerProvider.confirm(action, ctx, lang);
export const chipsFor = (ctx) => answerProvider.chips(ctx);
export const greetingFor = (ctx) => answerProvider.greeting(ctx);
export const sayIn = (text, lang) => answerProvider.say(text, lang);