// CH1: who may open the app's own People pages. The page draws its own guard (ui/OwnPage.jsx allowed) from the same rule; the sidebar and
// the search use it too. The data functions check the permissions again.
//   Letters   letters:issue or letters:manage (HR; the Admin)
import { can } from "../../../assets/js/core/rbac.js";
import { LETTERS } from "../routes.js";

export const PEOPLE_PAGES = { [LETTERS]: () => can("letters:issue") || can("letters:manage") };
export const isPeoplePage = (page) => Object.hasOwn(PEOPLE_PAGES, page);
export const mayOpenPeoplePage = (page) => isPeoplePage(page) && PEOPLE_PAGES[page]();

const LETTER_ICON = "M6 2h9l5 5v15H6zM14 2v6h6M9 13h8M9 17h6";
// the sidebar item (shell/appNav.js puts it in People, after Roles). anyOf: also for letters:manage alone.
export const PEOPLE_PAGE_ITEMS = [
  { label: "Letters", icon: "file", iconPath: LETTER_ICON, href: LETTERS, permission: "letters:issue", anyOf: ["letters:manage"] },
];