// POLISH-2 (step E): every error the app notices goes through reportError(): it writes a row in this browser's error log (data/error-log.js) and,
// only when the build was given VITE_ERROR_ENDPOINT, posts the same row there. The setting is off by default: with none set, nothing leaves the
// browser. Called by the page boundary (components/ErrorBoundary.jsx) and by the two window events startErrorLog() listens to (main.jsx).
//   reportError(err, { source, route })     source: "page" | "window" | "promise" | "report" (the default, for a caller of its own)
import { recordError } from "../../../assets/js/data/error-log.js";
import { getCurrentUserId } from "../../../assets/js/core/auth.js";
import { BUILD } from "./legal.js";

const ENDPOINT = import.meta.env.VITE_ERROR_ENDPOINT ?? "";
const who = () => { try { return getCurrentUserId() ?? null; } catch { return null; } };

export function reportError(err, { source = "report", route } = {}) {
  const r = recordError({ error: err, source, route: route ?? window.location.pathname, userId: who(), build: BUILD });
  if (r.ok && ENDPOINT) {
    try { fetch(ENDPOINT, { method: "POST", keepalive: true, headers: { "Content-Type": "application/json" }, body: JSON.stringify(r.record) }).catch(() => {}); } catch { /* a report that fails is dropped */ }
  }
  return r;
}

export function startErrorLog() {
  window.addEventListener("error", (e) => {
    if (!e.error && !e.message) return;   // an image or a file that failed to load
    if (/^ResizeObserver loop/.test(e.message ?? "")) return;   // the browser's own notice, not a fault
    reportError(e.error ?? e.message, { source: "window" });
  });
  window.addEventListener("unhandledrejection", (e) => { reportError(e.reason ?? "Unhandled rejection", { source: "promise" }); });
}
