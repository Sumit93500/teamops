// The company's details, in one place (Design foundation, ruled 2026-11-12): the Settings page's Company card shows them, and
// the shell's brand, the tab title, the About page and the payslip read them. AD2: they are
// stored by the Settings page (assets/js/data/company-settings.js), whose defaults are the sample values.
//   logo: an image URL, or null (the shell then shows the name's initial in a round badge)
import { companyName } from "../../../assets/js/data/company-store.js";
import { sectionSettings, optionWords } from "../../../assets/js/data/company-settings.js";   // AD2: the restored Settings sections; untouched, the sample below
// Round 14: the name comes from the company profile store (assets/js/data/company-store.js, seeded with this same
// sample), so COMPANY.name stays the selector everything reads; the short name follows a changed name.
const SEED_NAME = "Northwind Technologies Pvt. Ltd.";
export const COMPANY = {
  get name() { return companyName(); },
  get shortName() { const s = sectionSettings("details").shortName, n = companyName(); return s || (n === SEED_NAME ? "Northwind Technologies" : n); },
  get address() { return sectionSettings("details").address; },
  get timeZone() { return optionWords("timeZone", sectionSettings("formats").timeZone); },
  get currency() { return optionWords("currency", sectionSettings("formats").currency); },
  get financialYearStarts() { return optionWords("fyStart", sectionSettings("formats").fyStart); },
  get employeeIdPrefix() { return sectionSettings("details").idPrefix; },
  get logo() { return sectionSettings("details").logo?.data ?? null; },
  // POLISH-1: the sign-in panel's line and its closing promise (name and logo above, tagline here: one config)
  get tagline() { return sectionSettings("details").tagline || "People, attendance, leave and pay, in one calm place."; },
  promise: "Your data stays inside your company workspace.",
};

export const PRODUCT = "OfficeOS";

// "Northwind Technologies Pvt. Ltd." -> "N"
export const companyInitial = (name = COMPANY.name) => (name.trim()[0] ?? "?").toUpperCase();

// The tab title: "<page> | <company>"; an old page title ends in " | OfficeOS", which the company name replaces.
export function tabTitle(docTitle) {
  const page = (docTitle ?? "").replace(/\s*\|\s*OfficeOS\s*$/, "").trim();
  return page && page !== PRODUCT ? `${page} | ${COMPANY.name}` : COMPANY.name;
}