// CE1 (Round B): the wishes on this person's wall (data/celebrations.js wallFor: their own day and 3 days after), for the bell and its count.
// A count only, linking to the dashboard where the wall is; never who did not wish.
import { wallFor } from "../../../assets/js/data/celebrations.js";
import { todayIso } from "../../../assets/js/ui/leave-view.js";

export const wishNews = (userId) => (userId ? wallFor(userId, todayIso()).length : 0);