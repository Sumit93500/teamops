// One connected app (FT1) at /pages/system/connected-app.html?app=<key>: a cream panel with what the app is for, its state, the NON-secret settings
// (its own fields only: names and choices, never a key, token or password), Connect / Save / Disconnect, and its history. Back goes to Connected
// apps (shell/backLinks.js). DEMO MODE: Connect records the intent only. Data: data/integrations.js, which checks everything again.
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { connectedApp, connectApp, updateAppSettings, disconnectApp, mayManageIntegrations, APP_STATE, DEMO_NOTE, SECRET_NOTE } from "../../../assets/js/data/integrations.js";
import { getUser } from "../../../assets/js/data/store.js";
import OwnPage from "../ui/OwnPage.jsx";
import { PageHeader, Pill } from "../components/Layout.jsx";
import { Field, Input, Select } from "../components/Form.jsx";
import { useConfirm } from "../components/Confirm.jsx";
import { useToast } from "../ui/Toast.jsx";
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { CONNECTED_APP } from "../routes.js";
import { STATE_TONE, dayOf } from "./ConnectedApps.jsx";
import "../design/ft1.css";

function Settings({ app, userId }) {
  const toast = useToast(), confirm = useConfirm();
  const [f, setF] = useState(() => Object.fromEntries(app.fields.map((x) => [x.key, app.settings[x.key] ?? ""])));
  const [error, setError] = useState(null);
  const on = app.status === "connected";
  const set = (k) => (e) => { const v = e.target.value; setF((s) => ({ ...s, [k]: v })); setError(null); };
  const done = (r, words) => {
    if (!r.ok) { setError(r); document.getElementById(`ft1-f-${r.field}`)?.focus(); return; }
    bump(); toast(r.demo ? `${words} ${DEMO_NOTE}` : words, "success");
  };
  const submit = (e) => { e.preventDefault(); done(on ? updateAppSettings(userId, app.key, f) : connectApp(userId, app.key, f), on ? "Saved." : `${app.name} connected.`); };
  const off = async () => { if (await confirm({ message: `Disconnect ${app.name}?\nIts settings stay here, so it can be connected again.`, confirmLabel: "Disconnect", danger: true })) done(disconnectApp(userId, app.key), `${app.name} disconnected.`); };
  return (
    <form className="ft1-form" id="ft1-form" onSubmit={submit} noValidate>
      {app.fields.map((x) => (
        <Field key={x.key} id={`ft1-f-${x.key}`} label={x.label} required={x.required} hint={x.hint || undefined} error={error?.field === x.key ? error.error : undefined}>
          {x.type === "select"
            ? <Select id={`ft1-f-${x.key}`} value={f[x.key]} onChange={set(x.key)} placeholder="Choose" options={x.options} hint={x.hint || undefined} error={error?.field === x.key ? error.error : undefined} />
            : <Input id={`ft1-f-${x.key}`} value={f[x.key]} onChange={set(x.key)} maxLength={80} autoComplete="off" spellCheck={false} hint={x.hint || undefined} error={error?.field === x.key ? error.error : undefined} />}
        </Field>
      ))}
      {error && !error.field && <p className="ds-note ds-note--danger" role="alert" id="ft1-error">{error.error}</p>}
      <p className="ft1-secret" id="ft1-secret">{SECRET_NOTE}</p>
      <div className="ft1-actions">
        <button type="submit" className="ds-btn ds-btn--primary" id="ft1-save">{on ? "Save changes" : "Connect"}</button>
        {on && <button type="button" className="ds-btn ds-btn--danger" id="ft1-disconnect" onClick={off}>Disconnect</button>}
      </div>
    </form>
  );
}

function Content() {
  const { userId } = useSession();
  const [params] = useSearchParams();
  const key = params.get("app") ?? "";
  const app = useData(() => connectedApp(userId, key), [userId, key]);
  if (!app) return (<div className="ft1-page"><PageHeader title="Connected app" /><p className="ds-note" id="ft1-missing">That app isn't in the list.</p></div>);
  return (
    <div className="ft1-page" id="ft1-app" data-app={app.key} data-state={app.state}>
      <PageHeader title={app.name} subtitle={app.purpose} />
      <section className="ft1-panel" aria-label={`${app.name} settings`}>
        <div className="ft1-panel__head">
          <Pill tone={STATE_TONE[app.state]} id="ft1-state" data-app-state={app.state}>{APP_STATE[app.state]}</Pill>
          {app.status === "connected" && <span className="ft1-panel__meta">{`Connected by ${app.byName}, ${dayOf(app.at)}`}</span>}
          <span className="ft1-panel__meta">{`Last sync: ${app.lastSync ? dayOf(app.lastSync) : "never (demo)"}`}</span>
        </div>
        <p className="ds-note ds-note--warning ft1-demo" role="note" id="ft1-demo-note">{DEMO_NOTE}</p>
        <Settings key={`${app.key}:${app.status}:${app.at}`} app={app} userId={userId} />
      </section>
      {app.history.length > 0 && (
        <section className="ft1-panel" aria-label="History">
          <h2 className="ft1-panel__title">History</h2>
          <ol className="ft1-history" id="ft1-history">
            {[...app.history].reverse().map((h, i) => <li key={`${h.at}-${i}`}><span>{h.what}</span><span>{`${getUser(h.by)?.name ?? h.by}, ${dayOf(h.at)}`}</span></li>)}
          </ol>
        </section>
      )}
    </div>
  );
}

export default function ConnectedApp() {
  const { userId } = useSession();
  return <OwnPage page={CONNECTED_APP} title="Connected app" allowed={mayManageIntegrations(userId)}><Content /></OwnPage>;
}