// RC1: the recruitment lines this person's bell shows (data/rec-notices.js), without the kinds that are off for them (data/notification-settings.js), each with its page.
import { recNotices } from "../../../assets/js/data/rec-notices.js";
import { bellOn } from "../../../assets/js/data/notification-settings.js";
import { pageUrl, CANDIDATE, OPENING, OFFER, MY_INTERVIEWS } from "../routes.js";

const PAGE = { candidate: CANDIDATE, opening: OPENING, offer: OFFER };
export const recNews = (userId) => (userId ? recNotices(userId) : []).filter((n) => bellOn(userId, n.event)).map((n) => ({ ...n, to: PAGE[n.target.type] ? `${pageUrl(PAGE[n.target.type])}?id=${n.target.id}` : pageUrl(MY_INTERVIEWS) }));