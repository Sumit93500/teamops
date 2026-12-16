// PY2: the payroll lines this person's bell shows (data/pay-notices.js), without the kinds that are off for them (data/notification-settings.js), each with its page.
import { payNotices } from "../../../assets/js/data/pay-notices.js";
import { bellOn } from "../../../assets/js/data/notification-settings.js";
import { pageUrl, SETTLEMENT } from "../routes.js";

export const paymentUrl = (month) => `${pageUrl("payroll/payroll-run.html")}?month=${month}&tab=payment`;
export const settlementUrl = (id) => `${pageUrl(SETTLEMENT)}?id=${id}`;
export const payNews = (userId) => (userId ? payNotices(userId) : []).filter((n) => bellOn(userId, n.event)).map((n) => ({ ...n, to: n.target.type === "payment" ? paymentUrl(n.target.id) : settlementUrl(n.target.id) }));