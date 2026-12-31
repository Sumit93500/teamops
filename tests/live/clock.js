// POLISH-2 (D): a steady clock for the suites that read "today" and used the computer's own (their results changed with the day and the hour they ran).
// Import it first. Now is Thursday 8 October 2026, 10:00 in India, when the suite starts, and time still passes from there.
const Real = Date, START = Real.now(), NOW = Real.UTC(2026, 9, 8, 4, 30);
globalThis.Date = class Date extends Real {
  constructor(...a) { super(...(a.length ? a : [NOW + Real.now() - START])); }
  static now() { return NOW + Real.now() - START; }
};