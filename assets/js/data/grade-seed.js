// QA-FIX2 (D6): the demo's grades, read as the default while nothing is stored (nothing is written on read).
// Six grades G1-G6 with notice periods 15/30/30/45/60/60 days; no pay band, so no one's pay changes.
// The designations link to them (designation title -> grade id); exit-notice.js reads the days for new resignations.
const G = [
  ["G1", "Trainee", 15], ["G2", "Associate", 30], ["G3", "Senior associate", 30],
  ["G4", "Lead", 45], ["G5", "Manager", 60], ["G6", "Head", 60],
];
const LINKS = {
  "Software Engineer": "GR-2", "Sales Executive": "GR-2", "HR Executive": "GR-2", Accountant: "GR-2", "Store Keeper": "GR-2", "IT Engineer": "GR-2",
  "Senior Software Engineer": "GR-3", "Team Lead": "GR-4", "HR Manager": "GR-5", "Finance Manager": "GR-5", Administrator: "GR-6",
};
// a fresh copy each call: callers change and save what they get
export const seedGrades = () => ({ version: 1, next: G.length + 1, retired: [], list: G.map(([code, name, days], i) => ({
  id: `GR-${i + 1}`, code, label: `${code} ${name}`, description: `Notice period ${days} days.`, status: "active", level: i + 1,
  bandMin: null, bandMax: null, createdAt: null, createdBy: null, usedEver: true, history: [] })) });
export const seedDesignationGrades = () => ({ version: 1, map: { ...LINKS }, history: [] });
export const seedNoticeByGrade = () => ({ version: 1, map: Object.fromEntries(G.map(([, , days], i) => [`GR-${i + 1}`, days])), history: [] });