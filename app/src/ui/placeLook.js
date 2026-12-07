// CI2: how a place type looks everywhere (the picker, the Today timeline, the attendance tables): its icon and its area colour (design/surface.css).
export const PLACE_TYPES = ["head", "branch", "client", "home", "temporary"];
export const TYPE_WORDS = { head: "Head office", branch: "Branch office", client: "Client visit", home: "Home", temporary: "Temporary place" };
export const TYPE_DOM = { head: "attendance", branch: "approvals", client: "tasks", home: "leave", temporary: "money" };
export const TYPE_ICON = {
  head: "M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M2 21h20M8 7h4M8 11h4M8 15h4",
  branch: "M3 21h18M5 21V9l7-5 7 5v12M9 21v-6h6v6M9 11h.01M15 11h.01",
  client: "M4 8h16v11H4zM9 8V5h6v3M4 13h16",
  home: "M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z",
  temporary: "M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5",
};
export const lookOf = (type) => ({ icon: TYPE_ICON[type] ?? TYPE_ICON.head, dom: TYPE_DOM[type] ?? "neutral" });
// "2h 05m" / "45 min"
export const duration = (m) => (m === null || m === undefined ? "" : m >= 60 ? `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, "0")}m` : `${m} min`);
// "09:12" -> "9:12 AM"
export const twelve = (hm) => { const [h, m] = String(hm ?? "").split(":").map(Number); return Number.isFinite(h) ? `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${h < 12 ? "AM" : "PM"}` : hm ?? ""; };
export const FLAG_WORDS = { "outside-place": "Outside the place", "no-location": "No location", "place-rejected": "Location rejected by HR", "place-changed": "Checked out from a different place", "device-changed": "Checked out from a different device", "shared-device": "Device also registered to someone else" };
export const flagWords = (s) => [...new Set(s.flags ?? [])].map((f) => (f === "outside-place" && s.outsideByM ? `Outside the place by ${s.outsideByM} m` : FLAG_WORDS[f] ?? f));