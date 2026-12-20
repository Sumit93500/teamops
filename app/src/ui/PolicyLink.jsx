// PolicyLink (PL1): one small chip on a page that opens the company's published policy for that area (by its key, data/policies.js), e.g.
// <PolicyLink policyKey="leave" place="head" />. Nothing at all is drawn (not even its line) when no published policy with that key applies to the
// person. place: "head" under a page header's subtitle, "after" right after a page header, "in" inside a card or a form. Never printed (design/pl1.css).
import { Link } from "react-router-dom";
import { publishedPolicyFor } from "../../../assets/js/data/policies.js";
import { useData, useSession } from "../data/hooks.js";
import { Icon } from "../components/icons.jsx";
import { POLICIES, pageUrl } from "../routes.js";
import { POLICY_ICON } from "../shell/pl1Access.js";
import "../design/pl1.css";

export { POLICY_ICON };

export default function PolicyLink({ policyKey, place = "in" }) {
  const { userId } = useSession();
  const p = useData(() => publishedPolicyFor(userId, policyKey), [userId, policyKey]);
  if (!p) return null;
  return (
    <p className={`pl1-chip-line pl1-chip-line--${place}`}>
      <Link className="pl1-chip" data-policy-link={policyKey} data-policy-id={p.id} to={`${pageUrl(POLICIES)}?id=${p.id}`} aria-label={`Read the policy: ${p.title}`}>
        <Icon d={POLICY_ICON} /><span>{p.title}</span>
      </Link>
    </p>
  );
}