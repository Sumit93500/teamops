// Engagement (EN1): /pages/engagement/engagement.html, Main, for everyone signed in (docs/engagement.md). Surveys, Polls, Suggestions and
// Events; each tab has your own side first and, for engagement:manage, the running of it under it. The address: ?tab=, ?survey=<id> to
// answer, ?results=<id> for HR's results.
import { useSearchParams } from "react-router-dom";
import { surveysWaiting } from "../../../assets/js/data/surveys.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader } from "../components/Layout.jsx";
import { Segmented } from "../components/Controls.jsx";
import { useData, useSession } from "../data/hooks.js";
import { MySurveys, AnswerForm, ManageSurveys, SurveyResults } from "../ui/surveys.jsx";
import { Polls } from "../ui/polls.jsx";
import { SendBox, MySuggestions, Triage } from "../ui/suggestions.jsx";
import { Upcoming, ManageEvents } from "../ui/events.jsx";
import { ENGAGEMENT } from "../routes.js";

const TABS = [["surveys", "Surveys"], ["polls", "Polls"], ["suggestions", "Suggestions"], ["events", "Events"]];

export default function Engagement() {
  const { userId } = useSession();
  const [params, setParams] = useSearchParams();
  const waiting = useData(() => surveysWaiting(userId), [userId]);
  const asked = params.get("tab"), tab = TABS.some(([k]) => k === asked) ? asked : "surveys";
  const survey = params.get("survey"), results = params.get("results");
  const go = (patch) => setParams(Object.fromEntries(Object.entries({ tab, ...patch }).filter(([, v]) => v)));
  return (
    <OwnPage page={ENGAGEMENT} title="Engagement">
      <PageHeader title="Engagement" subtitle="Surveys, polls, ideas and company events." />
      <div className="ds-stack">
        <Segmented label="Engagement" options={TABS.map(([value, label]) => ({ value, label: value === "surveys" && waiting ? `${label} (${waiting})` : label }))} value={tab} onChange={(t) => setParams({ tab: t })} />
        {tab === "surveys" && (survey ? <AnswerForm key={survey} id={survey} onDone={() => go({})} /> : results ? <SurveyResults key={results} id={results} onBack={() => go({})} />
          : <><MySurveys onOpen={(id) => go({ survey: id })} /><ManageSurveys onResults={(id) => go({ results: id })} /></>)}
        {tab === "polls" && <Polls />}
        {tab === "suggestions" && <><SendBox /><MySuggestions /><Triage /></>}
        {tab === "events" && <><Upcoming /><ManageEvents /></>}
      </div>
    </OwnPage>
  );
}