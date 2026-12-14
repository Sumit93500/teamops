// PM1: what is new for a person in performance, for the bell and its count: numbers only. Nobody's words, names or praise are in here
// (the Recognition card on the dashboard is the one place public praise is shown).
import { unreadFeedback, requestsFor } from "../../../assets/js/data/feedback.js";
import { goalsToAnswer } from "../../../assets/js/data/perf-goals.js";
import { reviewsDue } from "../../../assets/js/data/manager-reviews.js";   // PM2
import { resultsNews } from "../../../assets/js/data/review-results.js";
import { asksFor, listsWaitingFor } from "../../../assets/js/data/peer-360.js";
import { plansToAcknowledge } from "../../../assets/js/data/improvement-plans.js";
import { recommendationsWaiting } from "../../../assets/js/data/pay-recommendations.js";

const n = (count, one, many) => `${count} ${count === 1 ? one : many}`;
// [{ key, count, text, query }]
export function perfNews(userId) {
  if (!userId) return [];
  const feedback = unreadFeedback(userId), asks = requestsFor(userId).waiting.length, goals = goalsToAnswer(userId).length;
  const write = reviewsDue(userId), results = resultsNews(userId), lists = listsWaitingFor(userId).length, for360 = asksFor(userId).length, plan = plansToAcknowledge(userId), recs = recommendationsWaiting(userId);   // PM2
  return [
    { key: "goals", count: goals, text: n(goals, "goal needs your answer", "goals need your answer"), query: "section=goals" },
    { key: "asks", count: asks, text: n(asks, "colleague asks for your feedback", "colleagues ask for your feedback"), query: "section=feedback" },
    { key: "feedback", count: feedback, text: n(feedback, "new piece of feedback", "new pieces of feedback"), query: "section=feedback" },
    { key: "results", count: results.ready, text: n(results.ready, "review result to read", "review results to read"), query: "section=results" },
    { key: "answers", count: results.answers, text: n(results.answers, "answer from HR about your result", "answers from HR about your results"), query: "section=results" },
    { key: "reviews", count: write, text: n(write, "review to write", "reviews to write"), query: "tab=team" },
    { key: "lists", count: lists, text: n(lists, "360 list to approve", "360 lists to approve"), query: "tab=team" },
    { key: "for360", count: for360, text: n(for360, "colleague to give 360 feedback", "colleagues to give 360 feedback"), query: "section=feedback" },
    { key: "plan", count: plan, text: n(plan, "plan to acknowledge", "plans to acknowledge"), query: "section=plan" },
    { key: "recommendations", count: recs, text: n(recs, "recommendation to decide", "recommendations to decide"), query: "tab=calibration" },
  ].filter((x) => x.count > 0);
}
export const perfNewsCount = (userId) => perfNews(userId).reduce((sum, x) => sum + x.count, 0);