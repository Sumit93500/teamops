// PL1 (2026-12-20): the app's copyright and licence words, in one place: the sign-in page, the sidebar footer and the About page read them.
// The app is proprietary: LICENSE at the repo root grants nothing; THIRD-PARTY-NOTICES.txt lists the open-source packages it is built with
// (tools/third-party-notices.py writes it from app/node_modules).
export const OWNER = "Sumit Yadav";
export const COPYRIGHT_YEAR = 2026;
export const COPYRIGHT = `© ${COPYRIGHT_YEAR} ${OWNER}. All rights reserved.`;
export const LICENCE = "Proprietary. All rights reserved: no licence is granted to copy, change or share this software.";
// the commit the app was built from (vite.config.js reads it from .git at build time), or "local" in a copy without .git
export const BUILD = typeof __APP_BUILD__ !== "undefined" ? __APP_BUILD__ : "local";