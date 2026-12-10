// Nova's conversation (NOVA): kept in memory only, for one signed-in person. Nothing is stored or sent. It is cleared on sign out
// (data/hooks.js signOutNow) and whenever someone else is signed in, so nobody ever sees another person's chat.
import { useSyncExternalStore } from "react";

let state = { userId: null, messages: [], open: false };
let next = 1;
const listeners = new Set();
const emit = () => listeners.forEach((f) => f());
const set = (patch) => { state = { ...state, ...patch }; emit(); };

export function chatFor(userId) {
  if (state.userId !== userId) state = { userId, messages: [], open: false };
  return state;
}
export function addMessage(userId, message) {
  chatFor(userId);
  const id = next++;
  set({ messages: [...state.messages, { id, ...message }] });
  return id;   // FX1: Listen and "Read replies aloud" name the reply they read
}
export function updateMessage(userId, id, patch) {
  if (state.userId !== userId) return;
  set({ messages: state.messages.map((m) => (m.id === id ? { ...m, ...patch } : m)) });
}
export function setOpen(open) { set({ open }); }
export function clearNovaChat() { state = { userId: null, messages: [], open: false }; emit(); }
export function useChat(userId) {
  return useSyncExternalStore((f) => { listeners.add(f); return () => listeners.delete(f); }, () => chatFor(userId));
}