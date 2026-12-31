// RT2: a page's colour and icon, for its header band and icon tile, its table rows' hover and its section dots (design/rt2.css). From the
// sidebar group that lists it (or, for a child page, its parent's group): one colour per area, the item's own icon.
import { LOOK_NAV } from "./appNav.js";   // RT3: SD1's areas, not the sidebar's module groups
import { ICONS, SECTION_ICONS } from "../../../assets/js/ui/icons.js";
import { parentOf } from "./backNav.js";
import { POLICIES, ABOUT, MASTER_DATA, masterListOf } from "../routes.js";   // PL1; RD2-fix: a master list's page
import { POLICY_ICON, INFO } from "./pl1Access.js";   // PL1

export const GROUP_DOM = { Main: "accent", "My work": "tasks", "Time & Attendance": "attendance", Money: "money", People: "people", "IT & Assets": "desk", System: "system",
  // RT3: the sidebar's module groups, in RT2's area colours; no two neighbours share a colour (side.mjs M4 checks it for every role)
  Home: "accent", Me: "tasks", "My team": "leave", Time: "attendance", Pay: "money", "Assets and IT": "desk", Company: "growth", Help: "growth" /* RD2: the regroup's names */, Reports: "approvals", Masters: "stock", Setup: "system" };
const find = (page) => {
  for (const g of LOOK_NAV) {
    const item = g.items.find((i) => i.href === page);
    if (item) return { dom: GROUP_DOM[g.group] ?? "accent", icon: item.iconPath ?? ICONS[item.icon] ?? g.iconPath ?? SECTION_ICONS[g.icon] ?? ICONS.default };
  }
  return null;
};
export function pageLook(page) {
  if (!page) return { dom: "accent", icon: ICONS.default };
  if (page === POLICIES) return { dom: "growth", icon: POLICY_ICON };   // PL1: the Help and Learning colour (SD1's areas have no Policies)
  if (page === ABOUT) return { dom: "accent", icon: INFO };   // PL1: About keeps its colour; its own icon now it is in the sidebar
  if (masterListOf(page)) return pageLook(MASTER_DATA);   // RD2-fix: a master list's own page looks like the hub
  return find(page) ?? find(parentOf(page)?.page?.split("?")[0]) ?? { dom: "accent", icon: ICONS.default };
}