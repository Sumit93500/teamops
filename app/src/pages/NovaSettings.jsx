// Settings > Nova (FX1): the Admin's switch "Voice for Nova" (data/nova-settings.js). On by default. When it is off, Nova's microphone and
// Listen buttons are hidden for everyone; typing to Nova is unchanged. Whoever holds settings:edit (the Admin) changes it; the change is
// the only voice event on the audit trail. A person's own voice choices live in Nova's panel (Voice settings), never here.
import { novaVoiceEnabled, setNovaVoice } from "../../../assets/js/data/nova-settings.js";
import { useData, useSession, useCan } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { useToast } from "../ui/Toast.jsx";
import { Card } from "../components/Layout.jsx";
import { Switch } from "../components/Form.jsx";

export default function NovaSettings() {
  const { userId } = useSession();
  const canEdit = useCan("settings:edit");
  const toast = useToast();
  const on = useData(() => novaVoiceEnabled(), []);
  const change = (next) => {
    const r = setNovaVoice(userId, next);
    if (!r.ok) { toast(r.error, "danger"); return; }
    bump();
    toast(next ? "Voice for Nova is on." : "Voice for Nova is off. The microphone and Listen buttons are hidden for everyone.", "success");
  };
  return (
    <Card id="nova-settings" title="Nova" meta="Admin only">
      <Switch id="nova-voice-switch" label="Voice for Nova" checked={on} disabled={!canEdit} onChange={change} describedBy="nova-voice-switch-hint" />
      <p className="ds-field__helper" id="nova-voice-switch-hint">On (the default): people can speak to Nova and have its replies read aloud, using their own browser's speech tools. Off: the microphone and Listen buttons are hidden for everyone. Nothing is recorded or stored either way.</p>
    </Card>
  );
}