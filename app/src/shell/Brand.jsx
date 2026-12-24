// The company's mark (its logo image if Settings has one, else the name's initial in a round badge), the product's mark (Round B: the
// sidebar's head) and the "Powered by OfficeOS" line that ends every page (D2a branding). The company comes from data/company.js.
import { COMPANY, PRODUCT, companyInitial } from "../data/company.js";

export function CompanyMark({ className = "brand-mark" }) {
  if (COMPANY.logo) return <img className={`${className} ${className}--img`} src={COMPANY.logo} alt="" />;
  return <span className={className} aria-hidden="true">{companyInitial()}</span>;
}

// Round B (RT4c): the product's own mark for the sidebar's head (the company's name and logo stay on About, payslips, documents and printed
// pages): a rounded square in the accent with an open ring and a dot, the ring in --ds-on-primary so it reads on every accent.
export function OfficeMark({ className = "office-mark" }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect className="office-mark__bg" width="32" height="32" rx="9" />
      <path className="office-mark__ring" d="M22.4 11.2A8 8 0 1 0 24 16" />
      <circle className="office-mark__dot" cx="22.6" cy="9.6" r="2.4" />
    </svg>
  );
}

// L1: the sign-in and error pages' footer names the company too: "© <year> <company> · Powered by OfficeOS" (the company
// from the profile store, through COMPANY.name); inside the app it stays "Powered by OfficeOS".
export function PoweredBy({ className = "", withCompany = false }) {
  // (the in-app footer keeps its markup exactly, two text nodes, so its pixels don't move)
  return (
    <footer className={`app-footer${className ? ` ${className}` : ""}`}>
      {withCompany ? <span>{`© ${new Date().getFullYear()} ${COMPANY.name} · Powered by ${PRODUCT}`}</span> : <span>Powered by {PRODUCT}</span>}
    </footer>
  );
}