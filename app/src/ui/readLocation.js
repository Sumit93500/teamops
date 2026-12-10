// CI1: the browser's position, read ONCE, only when this is called (the Check in / Check out button's press). Never in the background and
// never on a timer. It never rejects: a denied permission, a browser without location, a timeout or an error all give null, and the punch
// goes ahead and is stored as "location not captured" (data/check-in.js).
export const READ_TIMEOUT_MS = 8000;

// FX1: shown under a "location read, but only to within N m" warning (My locations)
export const LAPTOP_HINT = "On a laptop the reading is often rough. Open Google Maps, right-click your place, copy the two numbers and paste them here.";
export function readLocationOnce(timeoutMs = READ_TIMEOUT_MS) {
  return new Promise((resolve) => {
    const geo = globalThis.navigator?.geolocation;
    if (!geo) { resolve(null); return; }
    let done = false;
    const finish = (v) => { if (!done) { done = true; clearTimeout(guard); resolve(v); } };
    const guard = setTimeout(() => finish(null), timeoutMs + 1000);
    try {
      geo.getCurrentPosition(
        (p) => finish({ lat: p.coords.latitude, lng: p.coords.longitude, accuracyM: Math.round(p.coords.accuracy) }),
        () => finish(null),
        { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 0 });
    } catch { finish(null); }
  });
}