// PM1: what is new for a person in performance, for the bell and its count: numbers only. Nobody's words, names or praise are in here
// (the Recognition card on the dashboard is the one place public praise is shown).
import { unreadFeedback, requestsFor } from "../../../assets/js/data/feedback.js";
import { goalsToAnswer } from "../../../assets/js/data/perf-goals.js";

const n = (count, one, many) => `${count} ${count === 1 ? one : many}`;
// [{ key, count, text, query }]
export function perfNews(userId) {
  if (!userId) return [];
  const feedback = unreadFeedback(userId), asks = requestsFor(userId).waiting.length, goals = goalsToAnswer(userId).length;
  return [
    { key: "goals", count: goals, text: n(goals, "goal needs your answer", "goals need your answer"), query: "section=goals" },
    { key: "asks", count: asks, text: n(asks, "colleague asks for your feedback", "colleagues ask for your feedback"), query: "section=feedback" },
    { key: "feedback", count: feedback, text: n(feedback, "new piece of feedback", "new pieces of feedback"), query: "section=feedback" },
  ].filter((x) => x.count > 0);
}
export const perfNewsCount = (userId) => perfNews(userId).reduce((sum, x) => sum + x.count, 0);