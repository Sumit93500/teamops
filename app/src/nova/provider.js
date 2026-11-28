// Nova's provider (NOVA): the ONE file to swap when a real assistant is plugged in at the backend stage (notes/react-parking-lot.md,
// BACKEND-STAGE). Today every answer comes from data/nova.js: plain rules over the signed-in person's own records, in this browser, with
// no network call. A provider must keep the same shape: answers are { intent, text, items, links, chips, action? }, and anything that
// changes data comes back as an action the person confirms (confirmNova), never as a change made while answering.
import { novaAnswer, novaConfirm, novaChips, novaGreeting, NOVA_NOTE } from "../../../assets/js/data/nova.js";

export const PROVIDER = "local-rules";
export const providerNote = NOVA_NOTE;
export const askNova = async (text, ctx) => novaAnswer(text, ctx);
export const confirmNova = async (action, ctx) => novaConfirm(action, ctx);
export const chipsFor = (ctx) => novaChips(ctx);
export const greetingFor = (ctx) => novaGreeting(ctx);