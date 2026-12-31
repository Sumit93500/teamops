// POLISH-1 (E18): every route's page sits inside this boundary (shell/ShellHost.jsx wraps the Outlet, keyed by the path), so a page that
// throws while drawing shows "Something went wrong" with Reload, and the sidebar and top bar around it stay usable. Moving to another page
// clears it (the key changes). The test hook: in demo mode only, sessionStorage "officeos:test-crash" set to a page's path makes that page
// throw once drawn (tests/live/react/polish1.mjs E); it is never set by the app.
import { Component } from "react";
import { DEMO } from "../../../assets/js/config/demo.js";
import { reportError } from "../data/reportError.js";   // POLISH-2 (E)

const CRASH_KEY = "officeos:test-crash";
function CrashForTests({ path }) {
  let want = null;
  try { want = DEMO.mode ? window.sessionStorage.getItem(CRASH_KEY) : null; } catch { want = null; }
  if (want && want === path) throw new Error(`Test crash on ${path}`);
  return null;
}

export default class ErrorBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) { reportError(error, { source: "page", route: this.props.path }); console.warn("A page failed to draw:", error?.message ?? error, info?.componentStack?.split("\n")[1]?.trim() ?? ""); }
  render() {
    if (!this.state.error) return <><CrashForTests path={this.props.path} />{this.props.children}</>;
    return (
      <section className="card error-boundary" id="error-boundary" role="alert" aria-labelledby="error-boundary-title">
        <div className="card__body stack">
          <h1 id="error-boundary-title">Something went wrong</h1>
          <p className="ds-hint">This page could not be shown. Your saved data is safe. Reload to try again, or open another page from the menu.</p>
          <div><button type="button" className="ds-btn ds-btn--primary" id="error-boundary-reload" onClick={() => window.location.reload()}>Reload</button></div>
        </div>
      </section>
    );
  }
}