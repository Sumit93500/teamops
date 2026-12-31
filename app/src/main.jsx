// The app's entry: the old stylesheet as is, the person's appearance (A1: data/prefs.js; the pre-paint script in index.html
// has set it before this runs), the router and the toasts.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import "../../assets/css/style.css";
import "./design/tokens.css";   // D2a: the design system's tokens, after the old css so they win where names overlap
import "./design/surface.css";   // SD2: surfaces, elevation and the domain colours
import "./design/shell.css";
import "./design/sidebar.css";   // S1: the collapsible desktop sidebar
import "./design/wide-tables.css";   // CV1c: the scroll hint on wide tables; Team attendance fits its card
import "./design/polish.css";   // CV1c: what the visit screens' review found
import "./design/prefs.css";   // A1: density, text size and motion through the tokens; the Appearance panel
import "./design/motion.css";   // SD2: the motion system (docs/motion.md)
import "./ui/motion.js";   // SD2: the tab-hidden mark that rests the ambient loops
import { initPrefs } from "./data/prefs.js";
import { startNovaFavicon } from "./nova/favicon.js";   // RT4a
import { ToastProvider } from "./ui/Toast.jsx";
import { ConfirmProvider } from "./components/Confirm.jsx";
import { router } from "./router.jsx";
import { initScrollHints } from "./ui/scrollHints.js";   // CV1c
import { applyDueChanges } from "../../assets/js/data/employment-history.js";   // CH1
import { applyDueExits } from "../../assets/js/data/exits.js";   // OX1
import "./design/rt1.css";   // RT1: the restyle (sweep 1)
import "./design/rt2.css";   // RT2: cream, colour, depth, chooser, sidebar, Back, status, motion; last, so it wins over every page's own css
import "./design/rt3.css";   // RT3: the last of the old look, phone strips and emails, Nova clear of the page, the sidebar's fade once; after rt2.css
import "./design/rt4a.css";   // RT4a: the payslip on one A4 page, Do next tiles, Check where I am, NovaMark, Nova on a phone; after rt3.css
import "./design/rt4b.css";   // RT4b: table tools (Filters, Export), Reports by module, Nova's phone tuck, the banner's status dot (Round B: no Pulse bars, no day arc)
import "./design/roundb.css";   // Round B: the sidebar's head and user card, the open-page tabs, Columns and status chips, Celebrations
import "./design/ch2.css";   // CH2 (Round C): the KPI tiles' trend and delta chip, the heat grid
import "./design/fin.css";   // FIN: the hand-test findings (sort shown, rows that open, dashboards, leave, requests)
import "./design/tiles.css";   // QA-FIX2: stat tiles that open their records (components/TileLink.jsx)
import "./design/rd1.css";   // RD1: the redesign's tokens (light, dark), the sidebar and rail, workspace tabs, bottom bar, Kit and the Admin home
import "./design/rd2.css";   // RD2: the role homes, light mode's accent touch, the standard page and table, forms and dialogs
import "./design/polish1.css";   // POLISH-1: Nova's clearance, the sidebar's rail, sign-in states, list pages; last
import "./design/pagehead.css";   // POLISH-2 (H6): one page header, quiet reds; (H7) the skip link and the focus ring; last
import { startErrorLog } from "./data/reportError.js";   // POLISH-2 (E): the in-app error log
import { startTabStrips } from "./ui/tabStrips.js";   // RT3: a scrolling tab strip's edge fade and its picked tab in view

startErrorLog();   // first, so a fault in anything below is written down
// POLISH-2 (H11): the weights a page uses are asked for now, not at the first text drawn in them, so lines rarely wrap again after the first paint
if (document.fonts?.load) for (const w of [400, 500, 600, 700]) document.fonts.load(`${w} 14px Inter`).catch(() => {});
initPrefs();
startNovaFavicon();   // RT4a: the tab's icon is NovaMark in the accent
initScrollHints();
startTabStrips();
// CH1: job changes whose day has come take effect when the app loads (each once, in date order; data/employment-history.js). A read never does it.
try { applyDueChanges(); } catch (err) { console.error("job changes: applying the due ones failed", err); }
// OX1: exits HR completed ahead of the last working day close on it, the same way.
try { applyDueExits(); } catch (err) { console.error("exits: closing the due ones failed", err); }

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ToastProvider>
      <ConfirmProvider>
        <RouterProvider router={router} />
      </ConfirmProvider>
    </ToastProvider>
  </StrictMode>,
);
