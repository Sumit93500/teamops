// RD1 (F9): the unsaved-changes tracker as one small store, so the workspace tabs can show the amber dot and ask "Discard changes?".
// The shell's guard (Shell.jsx ActiveGuard, RT2) and UserForm's own guard write it; nothing is stored.
//   isDirty()  setDirty(bool)  useDirty()  discardChanges(): clears it and tells the guard to let the next navigation through
import { useSyncExternalStore } from "react";

let dirty = false;
const listeners = new Set();
const discardHooks = new Set();
export const isDirty = () => dirty;
export function setDirty(on) {
  if (dirty === Boolean(on)) return;
  dirty = Boolean(on);
  listeners.forEach((f) => f());
}
// the person chose Discard on a tab: every guard drops its changes (and lets the navigation through without asking again)
export function discardChanges() {
  discardHooks.forEach((f) => f());
  setDirty(false);
}
export function onDiscard(f) { discardHooks.add(f); return () => discardHooks.delete(f); }
const subscribe = (f) => { listeners.add(f); return () => listeners.delete(f); };
export const useDirty = () => useSyncExternalStore(subscribe, isDirty, () => false);