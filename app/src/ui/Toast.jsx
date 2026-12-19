// Toasts, as ui/toast.js draws them: a .toast-container (role status, polite) at the end of the page, each
// toast .toast.toast--<type> with its text and a close button, gone after 4 s. The text is plain text (React
// escapes it; the old helper took pre-escaped HTML). RT2: a success toast leads with a drawn tick (and a small burst when the
// message is an approval), and a line drains along the bottom for as long as the toast stays; all aria-hidden decoration.
import { createContext, useCallback, useContext, useState } from "react";
import { motionMs } from "./motion.js";   // SD2

const ToastContext = createContext(() => {});
export const useToast = () => useContext(ToastContext);

let nextId = 1;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  // SD2: a toast slides out before it goes (at once with motion off)
  const drop = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const remove = useCallback((id) => {
    const ms = motionMs("--dur");
    if (!ms) { drop(id); return; }
    setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => drop(id), ms);
  }, [drop]);
  const show = useCallback((message, type = "info", duration = 4000) => {
    const id = nextId++;
    setToasts((list) => [...list, { id, message, type, duration }]);
    setTimeout(() => remove(id), duration);
  }, [remove]);
  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-container" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast--${t.type}${t.leaving ? " is-leaving" : ""}`}>
            {t.type === "success" && <span className="toast__tick" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              {/^approved/i.test(String(t.message)) && <span className="toast__burst">{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <i key={n} />)}</span>}</span>}
            <div className="toast__body"><div className="toast__text">{t.message}</div></div>
            <span className="toast__drain" aria-hidden="true" style={{ "--toast-ms": `${t.duration}ms` }} />
            <button className="toast__close" type="button" aria-label="Dismiss" onClick={() => remove(t.id)}>×</button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
