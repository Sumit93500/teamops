// RT2: a page's colour and icon, for its header band and icon tile, its table rows' hover and its section dots (design/rt2.css). From the
// sidebar group that lists it (or, for a child page, its parent's group): one colour per area, the item's own icon.
import { APP_NAV } from "./appNav.js";
import { ICONS, SECTION_ICONS } from "../../../assets/js/ui/icons.js";
import { parentOf } from "./backNav.js";

export const GROUP_DOM = { Main: "accent", "My work": "tasks", "Time & Attendance": "attendance", Money: "money", People: "people", "IT & Assets": "desk", System: "system" };
const find = (page) => {
  for (const g of APP_NAV) {
    const item = g.items.find((i) => i.href === page);
    if (item) return { dom: GROUP_DOM[g.group] ?? "accent", icon: item.iconPath ?? ICONS[item.icon] ?? g.iconPath ?? SECTION_ICONS[g.icon] ?? ICONS.default };
  }
  return null;
};
export function pageLook(page) {
  if (!page) return { dom: "accent", icon: ICONS.default };
  return find(page) ?? find(parentOf(page)?.page?.split("?")[0]) ?? { dom: "accent", icon: ICONS.default };
}