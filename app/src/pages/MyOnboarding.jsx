// My onboarding (OX1): /pages/account/my-onboarding.html, in My work while the person has a plan: their own tasks only, never anybody else's.
import PolicyLink from "../ui/PolicyLink.jsx";   // PL1: the policy link
import { myOnboarding, setOnboardingTask } from "../../../assets/js/data/onboarding.js";
import { formatDay } from "../../../assets/js/ui/leave-view.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Card, Pill } from "../components/Layout.jsx";
import { EmptyState } from "../components/Basics.jsx";
import { useData, useSession } from "../data/hooks.js";
import { Progress, TaskGroups } from "../ui/checklists.jsx";
import { MY_ONBOARDING } from "../routes.js";

function Content() {
  const { userId } = useSession();
  const p = useData(() => myOnboarding(userId), [userId]);
  if (!p) return <><PageHeader title="My onboarding" /><EmptyState title="Nothing to do here." text="When HR starts your onboarding, your tasks show on this page." /></>;
  const mine = p.tasks.filter((t) => t.required).every((t) => t.state === "done");
  return (
    <>
      <PageHeader title="My onboarding" subtitle={`Your tasks for joining on ${formatDay(p.baseDate, true)}`} actions={<Pill tone={mine ? "success" : "info"}>{mine ? "You're all set" : "In progress"}</Pill>} />
      <PolicyLink policyKey="onboarding" place="after" />
      <Card id="my-tasks" title="Your tasks">
        <Progress plan={{ ...p, status: "open" }} />
        <TaskGroups plan={{ ...p, runs: false }} kind="onboarding" act={(t, what, note) => setOnboardingTask(userId, p.id, t.id, what, note)} />
      </Card>
    </>
  );
}
export default function MyOnboarding() {
  return <OwnPage page={MY_ONBOARDING} title="My onboarding"><Content /></OwnPage>;
}