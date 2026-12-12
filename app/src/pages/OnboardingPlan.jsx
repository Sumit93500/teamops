// One onboarding plan (OX1): /pages/people/onboarding-plan.html?id=OP-n. HR sees every task grouped by who does it; a manager or IT only the tasks
// they own; anyone else is told it isn't theirs (data/onboarding.js getOnboarding).
import { useSearchParams } from "react-router-dom";
import { getOnboarding, setOnboardingTask } from "../../../assets/js/data/onboarding.js";
import { getUser } from "../../../assets/js/data/store.js";
import { formatDay, nameOf, localDateOf } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { useData, useSession } from "../data/hooks.js";
import { Progress, TaskGroups } from "../ui/checklists.jsx";
import { ONBOARDING_PLAN } from "../routes.js";

function Content() {
  const { userId } = useSession();
  const [params] = useSearchParams();
  const id = params.get("id") ?? "";
  const p = useData(() => getOnboarding(userId, id), [userId, id]);
  if (!p) return <><PageHeader title="Onboarding plan" /><EmptyState title="This plan isn't yours to see." text="Only HR and the people with a task in it can open an onboarding plan." /></>;
  return (
    <>
      <PageHeader title={`Onboarding: ${nameOf(p.userId)}`} subtitle={`${getUser(p.userId)?.designation ?? ""}${getUser(p.userId)?.designation ? ", " : ""}joins ${formatDay(p.baseDate, true)}. ${p.templateName}.`}
        actions={<Pill tone={p.status === "complete" ? "success" : "info"} id="plan-status">{p.status === "complete" ? `Complete, ${formatDay(localDateOf(p.completedAt), true)}` : "In progress"}</Pill>} />
      <Card id="plan-tasks" title={p.runs ? "Tasks" : "Your tasks"}>
        <Progress plan={p} />
        <TaskGroups plan={p} kind="onboarding" act={(t, what, note) => setOnboardingTask(userId, p.id, t.id, what, note)} />
      </Card>
    </>
  );
}
export default function OnboardingPlan() {
  return <OwnPage page={ONBOARDING_PLAN} title="Onboarding plan"><Content /></OwnPage>;
}