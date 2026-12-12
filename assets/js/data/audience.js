// data/audience.js (OX1, 2026-12-12): who a company document or an announcement is for. One text, used by data/company-documents.js and
// data/announcements.js (docs/onboarding-exit-documents.md):
//   "everyone" | a department's code ("ENG") | "office:<office id>" ("office:OF-1")
// Pure reads: nothing is stored here.
//   audienceProblem(audience) -> words | null   inAudience(user, audience)   audiencePeople(audience) -> [user] (active people, by name)
//   audienceWords(audience) -> "Everyone" | "Engineering" | "Head office"   audienceChoices() -> [[value, label]]
import { getAllUsers, getAllDepartments } from "./store.js";
import { getOffices, getOffice, officeIdOf } from "./offices-store.js";

const OFFICE = "office:";
const officeId = (a) => (String(a ?? "").startsWith(OFFICE) ? String(a).slice(OFFICE.length) : null);
export function audienceProblem(audience) {
  const a = String(audience ?? "").trim();
  if (a === "everyone" || getAllDepartments().some((d) => d.code === a)) return null;
  if (officeId(a) && getOffice(officeId(a))) return null;
  return "Choose everyone, a department or an office.";
}
// is this person (a user record) in the audience? Somebody who left is in none.
export function inAudience(user, audience) {
  if (!user || user.status === "inactive") return false;
  if (audience === "everyone") return true;
  const o = officeId(audience);
  return o ? officeIdOf(user.id) === o : user.department === audience;
}
export const audiencePeople = (audience) => getAllUsers().filter((u) => inAudience(u, audience)).sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
export function audienceWords(audience) {
  if (audience === "everyone") return "Everyone";
  const o = officeId(audience);
  return o ? getOffice(o)?.name ?? "One office" : getAllDepartments().find((d) => d.code === audience)?.name ?? "One department";
}
export const audienceChoices = () => [["everyone", "Everyone"], ...getAllDepartments().map((d) => [d.code, d.name]), ...getOffices().map((o) => [`${OFFICE}${o.id}`, `${o.name} (office)`])];