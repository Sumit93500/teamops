// POLISH-2 (H5): compact table rows, one choice for every table, kept per person ("officeos:rows:<employeeId>": "compact"). The choice is on <html>
// (data-rows), so the css (design/tables2.css) reads it and no table draws again. Off on a phone, where a row is a card.
import { load, save, remove } from "../../../assets/js/core/storage.js";
const key = (userId) => `rows:${userId ?? "anyone"}`;
export const compactRows = (userId) => load(key(userId)) === "compact";
export function applyRows(userId) { document.documentElement.toggleAttribute("data-rows", compactRows(userId)); }
export function setCompactRows(userId, on) { if (on) save(key(userId), "compact"); else remove(key(userId)); applyRows(userId); }