// data/nova-settings.js (FX1, 2026-12-10): the Admin's switch for Nova's voice (docs/nova.md).
//   "officeos:nova-settings"  { version: 1, voice: boolean }
// "Voice for Nova" is ON until an Admin turns it off (nothing stored = on, so a read stores nothing and every existing install keeps the
// default). When it is off, Nova's microphone and Listen buttons are hidden for everyone. The person's own voice choices (language,
// read replies aloud, send when I stop speaking) are NOT here: they are per person, in the browser (app/src/nova/voicePrefs.js).
// Whoever may edit Settings (settings:edit, the Admin) changes it; the change, and only this, goes to the audit trail.
//   novaVoiceEnabled()   mayChangeNovaSettings(actorId)   setNovaVoice(actorId, on) -> { ok, voice } | { ok: false, error }
import { load, save } from "../core/storage.js";
import { getUser } from "./store.js";
import { hasPermission } from "../config/roles.js";
import { logEvent } from "./audit-trail.js";

const KEY = "nova-settings";
const SAVE_FAILED = "Couldn't save. Browser storage may be full or disabled.";
/** @returns {import("./types.js").Fail} */
const fail = (error) => ({ ok: false, error });

export function novaVoiceEnabled() {
  const b = load(KEY);
  return !(b && b.version === 1 && b.voice === false);
}
export function mayChangeNovaSettings(actorId) {
  const u = actorId ? getUser(actorId) : null;
  return Boolean(u) && u.status !== "inactive" && hasPermission(u, "settings:edit");
}
export function setNovaVoice(actorId, on) {
  if (!mayChangeNovaSettings(actorId)) return fail("Only an Admin can change Nova's settings.");
  const want = Boolean(on);
  if (novaVoiceEnabled() === want) return { ok: true, voice: want };
  if (!save(KEY, { version: 1, voice: want })) return fail(SAVE_FAILED);
  logEvent({ actorId, userId: null, kind: "nova-voice-changed", detail: want ? "Voice for Nova turned on." : "Voice for Nova turned off." });
  return { ok: true, voice: want };
}