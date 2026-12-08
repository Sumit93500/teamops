// CI2: ui/Select.jsx is a listbox (a button with role=combobox and, while it is open, a list of role=option), not a native <select>.
// The harnesses read and drive it as a person does: open it, read the options' labels, click one by its label.
//   optionLabels(t, id)   the labels in order (opens and closes it), or null when there is no such picker
//   chosenLabel(t, id)    the label the button shows, or null
//   pick(t, id, label)    open it and click the option with exactly that label (throws when there is none, or it is disabled)
//   optionHints(t, id)    [{ label, hint, disabled }] (opens and closes it)
const isOpen = async (t, id) => (await t.getAttribute(`#${id}`, "aria-expanded")) === "true";
const rows = (t, id) => t.$$eval(`#${id}-list [role=option]`, (a) => a.map((o) => ({
  label: o.querySelector(".sel-opt__label")?.textContent.trim() ?? "", hint: o.querySelector(".sel-opt__hint")?.textContent.trim() ?? "",
  disabled: o.getAttribute("aria-disabled") === "true", selected: o.getAttribute("aria-selected") === "true" })));

export async function openList(t, id) {
  if (!(await isOpen(t, id))) await t.click(`#${id}`);
  await t.waitForSelector(`#${id}-list`);
}
export async function closeList(t, id) {
  if (await isOpen(t, id)) { await t.focus(`#${id}`); await t.keyboard.press("Escape"); }
  await t.waitForSelector(`#${id}-list`, { state: "detached" });
}
export async function optionHints(t, id) {
  if (!(await t.$(`#${id}`))) return null;
  await openList(t, id);
  const r = await rows(t, id);
  await closeList(t, id);
  return r;
}
export async function optionLabels(t, id) {
  const r = await optionHints(t, id);
  return r ? r.map((o) => o.label) : null;
}
export const chosenLabel = (t, id) => t.$eval(`#${id} .sel-button__value`, (e) => e.textContent.trim()).catch(() => null);
export async function pick(t, id, label) {
  await openList(t, id);
  const r = await rows(t, id);
  const i = r.findIndex((o) => o.label === label);
  if (i < 0 || r[i].disabled) throw new Error(`#${id}: no usable option "${label}" in ${JSON.stringify(r.map((o) => o.label))}`);
  await t.click(`#${id}-opt-${i}`);
  await t.waitForSelector(`#${id}-list`, { state: "detached" });
}