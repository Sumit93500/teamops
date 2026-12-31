// POLISH-2 (H8): the first-visit tour, on the home only: a small card beside the thing it talks about, never over the page. Not a modal: the page stays
// usable, nothing is dimmed and the focus is not taken (the card is the first stop after the skip link; opened from Help, it takes the focus). Next,
// Back, Skip and Esc; then it is not shown again to this person. Not opened by itself in an automated browser (navigator.webdriver), where nobody
// is there to close it; Help's button still opens it.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useSession } from "../data/hooks.js";
import { isManager } from "../../../assets/js/data/reporting.js";
import { useMedia } from "../shell/media.js";
import { tourSeen, markTourSeen, tourAsked, clearTourAsk, tourSteps } from "./tour.js";

const PHONE = "(max-width: 639px)";
const shownBox = (sel) => { const e = document.querySelector(sel), r = e?.getBoundingClientRect(); return r && r.width > 0 ? r : null; };

export default function Tour({ page }) {
  const { userId, role } = useSession();
  const phone = useMedia(PHONE);
  const [step, setStep] = useState(-1), [box, setBox] = useState(null);
  const card = useRef(null), next = useRef(null), asked = useRef(false);
  const home = page?.startsWith("dashboard/");
  useEffect(() => {
    if (!home || !userId) { setStep(-1); return undefined; }
    asked.current = tourAsked();
    if (!asked.current && (tourSeen(userId) || navigator.webdriver)) return undefined;
    clearTourAsk();
    const t = setTimeout(() => { window.scrollTo({ top: 0 }); setStep(0); }, asked.current ? 250 : 1200);
    return () => clearTimeout(t);
  }, [home, userId]);
  const steps = userId ? tourSteps(role?.key === "emp" && isManager(userId) ? "mgr" : role?.key, phone) : [];
  const s = steps[step];
  useLayoutEffect(() => {
    if (!s) return undefined;
    const place = () => setBox(shownBox(s.at));
    place();
    window.addEventListener("resize", place); window.addEventListener("scroll", place, { passive: true });
    return () => { window.removeEventListener("resize", place); window.removeEventListener("scroll", place); };
  }, [s?.at]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (step === 0 && asked.current) next.current?.focus({ preventScroll: true }); }, [step]);
  const end = () => {
    const had = card.current?.contains(document.activeElement);
    markTourSeen(userId); setStep(-1);
    if (had) { const m = document.getElementById("main"); if (m) { m.tabIndex = -1; m.focus({ preventScroll: true }); } }
  };
  useEffect(() => {
    if (!s) return undefined;
    // Esc ends the tour, unless something else on the page is open and answers Esc itself
    const onKey = (e) => { if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector(".modal.is-open, #nova-panel, #bell-panel, [aria-expanded='true'][aria-haspopup]")) end(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });
  if (!s) return null;
  const W = 340, vw = document.documentElement.clientWidth;
  const at = phone || !box ? undefined : s.key === "menu" ? { left: box.right + 16, top: 120 } : { left: Math.max(16, Math.min(box.left, vw - W - 16)), top: box.bottom + 12 };
  return (
    <>
      <section className="tour" ref={card} role="region" aria-label="Quick tour" data-step={s.key} style={at}>
        <p className="tour__n">{`${step + 1} of ${steps.length}`}</p>
        <div aria-live="polite"><h2 className="tour__title">{s.title}</h2><p className="tour__text">{s.text}</p></div>
        <div className="tour__acts">
          <button type="button" className="btn btn--sm btn--ghost" data-tour="skip" onClick={end}>{step === steps.length - 1 ? "Close" : "Skip"}</button>
          {step > 0 && <button type="button" className="btn btn--sm" data-tour="back" onClick={() => setStep(step - 1)}>Back</button>}
          <button type="button" className="btn btn--sm btn--primary" ref={next} data-tour="next" onClick={() => (step === steps.length - 1 ? end() : setStep(step + 1))}>{step === steps.length - 1 ? "Done" : "Next"}</button>
        </div>
      </section>
      {box && <div className="tour-ring" aria-hidden="true" style={{ left: box.left - 4, top: box.top - 4, width: box.width + 8, height: box.height + 8 }} />}
    </>
  );
}