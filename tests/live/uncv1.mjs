// CV1: the history pins compare ./js with frozen copies from before CV1. CV1 added one `// CV1` import (data/night-fix.js) and CV1b one `// CV1b` import (data/visit-days.js) plus the visit hook on deriveDay's last line (not pinned), to data/attendance-store.js
// and, in checkAgainstRecord(), a three-line night-shift judgement (a missed check-out on a night shift's start date is judged by data/night-fix.js;
// every other day falls through to the old rule). This puts the text back, so a pin still sees what it always pinned. The new behaviour is pinned
// by visits.mjs (N1-N15).
// RD2-D: the punch rules add one `// RD2-D` import (data/punch-window.js) and, in checkAgainstRecord(), "&& !shiftOverOn(...)" on the today rule
// (after the shift's end a missed check-out of today is fixed by a regularization, R4); put back the same way. The new rule is pinned by rd2d.mjs D.
export const unCV1 = (s) => String(s)
  .replace(/^import .*\/\/ CV1b?\r?\n/gm, "")
  .replace(/^  \/\/ CV1: a night shift's check-out is the next morning[^\r\n]*\r?\n  const night = [^\r\n]*\r?\n  if \(night\) [^\r\n]*\r?\n/m, "")
  .replace(/^import [^\r\n]*\/\/ RD2-D[^\r\n]*\r?\n/gm, "")   // RD2-D
  .replace(/if \(date === today && !shiftOverOn\(record\.userId, date\)\) (return fail\("You can still check out today from Mark attendance\.", "date"\);)   \/\/ RD2-D[^\r\n]*/, "if (date === today) $1");   // RD2-D
