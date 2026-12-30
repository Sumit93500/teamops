// QA-FIX2 (#54): the demo's bank and Aadhaar details for the ten seeded people (users.js), read as the default while the employee-records box
// isn't stored (nothing is written on read). Each has a 12-digit Aadhaar that passes the check digit and a whole bank set: the account
// (store.js DEMO_PII), an IFSC and the bank's name. No pay is in here, so no one's pay changes.
const S = [
  ["EMP-1001", "HDFC0000123", "HDFC Bank", "234567812346"],
  ["EMP-1003", "ICIC0001456", "ICICI Bank", "345678123454"],
  ["EMP-1008", "SBIN0004521", "State Bank of India", "456781234562"],
  ["EMP-1017", "UTIB0000789", "Axis Bank", "567812345678"],
  ["EMP-1023", "KKBK0000654", "Kotak Mahindra Bank", "678123456786"],
  ["EMP-1029", "HDFC0002345", "HDFC Bank", "781234567899"],
  ["EMP-1042", "ICIC0000987", "ICICI Bank", "812345678900"],
  ["EMP-1061", "SBIN0007788", "State Bank of India", "923456789013"],
  ["EMP-1088", "UTIB0003210", "Axis Bank", "298765432101"],
  ["EMP-1105", "HDFC0004567", "HDFC Bank", "387654321095"],
];
// a fresh copy each call: callers change and save what they get
export const seedRecordPeople = () => Object.fromEntries(S.map(([id, ifsc, bankName, aadhaar]) => [id, { ifsc, bankName, aadhaar }]));