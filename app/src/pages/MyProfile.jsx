// My profile (pages/account/my-profile.html + assets/js/pages/my-profile.js), ported (round 23): the signed-in person's
// details from the live store (the header card, work details, the masked bank account and PAN, their access: the role from
// the session, the real leave approval chain). With no matching user (a session saved before employee ids), the old page's
// placeholder profile stays, as before. Save changes saves their own contact details and emergency contact through the
// store's updateOwnContact() (only those fields, only their own record); an error goes under its field, a refusal is a toast;
// Discard goes back to what was last saved. Preferred name is shown, not saved. Change photo is a placeholder.
// Components: Badge, NotBuilt. Written as JSX from the old page (tools/react/html2jsx.py).
// L2: two cards in the side column: Check-in places (your office and homes, a link to My locations) and My devices (the
// devices your check-ins registered, at most 2, this one marked, and the honest note that a browser can't prove who uses it).
import { EmptyLine } from "../components/EmptyState.jsx";   // POLISH-2 (H3)
import { useState } from "react";
import { Link } from "react-router-dom";
import { getUser, getAllDepartments, reportingManagerName, updateOwnContact } from "../../../assets/js/data/store.js";
import { DEPARTMENTS } from "../../../assets/js/data/users.js";
import { approvalChainText } from "../../../assets/js/data/leave-store.js";
import { load } from "../../../assets/js/core/storage.js";
import { devicesFor, MAX_DEVICES } from "../../../assets/js/data/devices-store.js";
import { officeOf } from "../../../assets/js/data/offices-store.js";
import { homeOf } from "../../../assets/js/data/locations-store.js";
import { currentTemporaryHome } from "../../../assets/js/data/saved-places.js";   // TE1
import { formatDay, localDateOf } from "../../../assets/js/ui/leave-view.js";
import { maskAccount, maskPan } from "../../../assets/js/ui/pii.js";
import AccountTabs from "../ui/AccountTabs.jsx";   // AD2: one list of the account sections
import Frame from "../ui/Frame.jsx";
import { ProfileRecord, ChangeRequests } from "../ui/profile.jsx";
import { ShiftCard } from "../ui/shifts.jsx";   // SH1: your shift and its history
import { JobHistoryCard, MyLettersCard } from "../ui/corehr.jsx";   // CH1: your job history and your letters
import { Badge, badgeOf, NotBuilt } from "../components/Basics.jsx";
import { Avatar } from "../ui/avatar.jsx";   // FS1
import { useToast } from "../ui/Toast.jsx";
import { PastReviews } from "../ui/results.jsx";   // PM2
import { CelebrationPrefs } from "../ui/celebrations.jsx";   // CE1 (Round B)
import { useData, useSession } from "../data/hooks.js";
import { bump } from "../data/bus.js";
import { usePerm } from "../ui/perm.js";
import { pageUrl, MY_LOCATIONS, APPEARANCE } from "../routes.js";

const PAGE = "account/my-profile.html";
const STATUS = {
  "active": { label: "Active", badge: "badge badge--success badge--dot" },
  "on-leave": { label: "On leave", badge: "badge badge--info badge--dot" },
  "inactive": { label: "Inactive", badge: "badge badge--dot" },
};
// What Save changes sends: input id -> the record's field (the store's OWN_CONTACT_FIELDS). Preferred name isn't saved.
const SAVED = {
  "p-phone": "phone", "p-email": "personalEmail", "p-city": "city", "p-address": "address",
  "e-name": "emergencyContactName", "e-rel": "emergencyContactRelation", "e-phone": "emergencyContactPhone",
};
// The old page's placeholder profile, shown when the session has no matching user.
const PLACEHOLDER = {
  initials: "AK", name: "Arjun Kapoor", meta: "Software Engineer, Engineering", role: "Employee", status: STATUS.active, id: "EMP-1105",
  work: ["EMP-1105", "Software Engineer", "Engineering", "Sneha Rao", "12 Jan 2023", "Gurugram office", "Full-time"],
  bank: "•••• •••• 4821", pan: "•••••3421F", scope: "Own records", chain: "Sneha Rao, then HR or an Admin",
  fields: { "p-name": "Arjun", "p-phone": "+91 98765 43210", "p-email": "arjun.k@example.com", "p-city": "Gurugram", "p-address": "Sector 56, Gurugram, Haryana 122011",
    "e-name": "Sunita Kapoor", "e-rel": "Mother", "e-phone": "+91 98110 55667" },
};
const WORK = ["Employee ID", "Designation", "Department", "Reporting manager", "Date of joining", "Location", "Employment type"];

// Same as initialsFrom() in ui/topbar.js.
const initialsFrom = (name) => (name ? name.split(" ").map((part) => part[0]).join("").slice(0, 2).toUpperCase() : "?");
// Live departments first, so renamed or added ones show correctly; the built-in list covers any code that isn't in the store.
const departmentName = (code) => getAllDepartments().find((d) => d.code === code)?.name ?? DEPARTMENTS.find((d) => d.code === code)?.name ?? code ?? "";
const orDash = (value) => (value ? String(value) : "—");

function profileOf(user, role) {
  const dept = departmentName(user.department);
  return {
    initials: initialsFrom(user.name), name: user.name, meta: [user.designation, dept].filter(Boolean).join(", "), role: role.label,
    status: STATUS[user.status] ?? STATUS.active, id: user.id,
    work: [user.id, orDash(user.designation), orDash(dept), orDash(reportingManagerName(user)), orDash(user.dateOfJoining), orDash(user.location), orDash(user.employmentType)],
    bank: maskAccount(user.bankAccountLast4), pan: maskPan(user.pan), scope: role.scopeLabel, chain: approvalChainText(user.id),
    fields: { "p-name": String(user.name ?? "").split(" ")[0], ...Object.fromEntries(Object.entries(SAVED).map(([id, key]) => [id, user[key] ?? ""])) },
  };
}

// Masked value, or "Not on file" (muted) when there's nothing stored.
const Sensitive = ({ term, masked }) => <div className="kv__row"><dt>{term}</dt><dd className={masked ? "masked" : "text-muted"}>{masked || "Not on file"}</dd></div>;
const Kv = ({ term, children }) => <div className="kv__row"><dt>{term}</dt><dd>{children}</dd></div>;

function Field({ id, label, type = "text", value, error, full, area, hint, disabled }) {
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  return (
    <div className={`form-field${full ? " form-field--full" : ""}`}>
      <label className="form-label" htmlFor={id}>{label}</label>
      {" "}
      {area ? <textarea defaultValue={value} className="textarea" id={id} aria-describedby={describedBy} />
        : <input className="input" id={id} type={type} defaultValue={value} disabled={disabled} aria-describedby={describedBy} />}
      {hint && <>{" "}<span className="form-hint" id={`${id}-hint`}>{hint}</span></>}
      {error && <span className="form-error" id={`${id}-error`}>{error}</span>}
    </div>
  );
}

// This browser's device token, read without making one (a profile page writes nothing).
const thisToken = () => { try { return load("device-token")?.token ?? null; } catch { return null; } };
const DEVICE_NOTE = "A browser can't prove who is using it: a device here is a random token kept in this browser, nothing more. If you clear your browser's data, this one counts as new.";
const onDay = (iso) => formatDay(localDateOf(iso), true);

function MyDevices({ userId }) {
  const list = useData(() => devicesFor(userId, userId), [userId]);
  const token = thisToken();
  if (!list.ok) return null;
  const mine = list.records;
  const here = mine.some((d) => d.token === token);
  const full = mine.length >= MAX_DEVICES && !here;
  return (
    <section className="card" id="my-devices">
      <div className="card__header"><h3 className="card__title">My devices</h3><span className="card__meta">{`${mine.length} of ${MAX_DEVICES}`}</span></div>
      <div className="card__body stack">
        {mine.length === 0 ? <EmptyLine className="text-sm text-muted">No devices yet. Your first check-in registers the device it comes from.</EmptyLine> : (
          <ul className="list" aria-label="Registered devices">
            {mine.map((d) => (
              <li className="list__item" key={d.id} data-device-id={d.id}>
                <div className="list__content">
                  <span className="list__title">{d.label}{d.token === token && <>{" "}<Badge tone="primary">This device</Badge></>}</span>
                  <span className="list__sub">{`Registered ${onDay(d.registeredAt)}, last used ${onDay(d.lastUsedAt)}`}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
        {full && <div className="alert alert--warning" id="device-limit">This device isn't registered and you already use {MAX_DEVICES}. Check-ins from it are refused until an Admin resets your devices.</div>}
        <p className="text-sm text-muted" id="device-note">{DEVICE_NOTE}</p>
      </div>
    </section>
  );
}

function CheckInPlaces({ userId }) {
  const office = useData(() => officeOf(userId), [userId]);
  const home = useData(() => homeOf(userId), [userId]);
  const temp = useData(() => currentTemporaryHome(userId), [userId]);   // TE1: on or to come
  const place = (h) => (h ? h.address : "Not set");
  return (
    <section className="card" id="my-places">
      <div className="card__header"><h3 className="card__title">Check-in places</h3><Link className="btn btn--sm" to={pageUrl(MY_LOCATIONS)}>My locations</Link></div>
      <div className="card__body">
        <dl className="kv">
          <Kv term="Office">{office ? office.name : "Not set"}</Kv>
          <Kv term="Home check-in">{home.homeEligible ? "On" : "Off"}</Kv>
          {home.homeEligible && <Kv term="Permanent home">{place(home.permanent)}</Kv>}
          {temp && ["approved", "saved", "voided"].includes(temp.state) && <Kv term="Temporary home">{`${temp.name}, ${formatDay(temp.from)} to ${formatDay(temp.to)}`}</Kv>}
        </dl>
      </div>
    </section>
  );
}

export default function MyProfile() {
  const perm = usePerm();
  const showToast = useToast();
  const { userId, role } = useSession();
  const user = useData(() => (userId ? getUser(userId) : null), [userId]);
  const p = user && role ? profileOf(user, role) : PLACEHOLDER;
  const [error, setError] = useState(null);   // { id, text }
  const [saved, setSaved] = useState(0);      // after a save the form starts again from what was saved

  // The browser checks Personal email first (type="email"); the store checks it again, and refuses any other field or record.
  const save = (e) => {
    e.preventDefault();
    if (!user || !role) return;   // the placeholder profile has nothing to save, as before (no handler)
    setError(null);
    const changes = Object.fromEntries(Object.entries(SAVED).map(([id, key]) => [key, document.getElementById(id).value.trim()]));
    const result = updateOwnContact(userId, user.id, changes);
    if (!result.ok) {
      const id = Object.keys(SAVED).find((k) => SAVED[k] === result.field);
      if (id) { setError({ id, text: result.error }); setTimeout(() => document.getElementById(id)?.focus()); }
      else showToast(result.error, "danger");
      return;
    }
    bump();
    setSaved((n) => n + 1);
    showToast("Saved.", "success");
  };
  const err = (id) => (error?.id === id ? error.text : null);

  return (
    <Frame page={PAGE}>
      <div className="page-header">
        <div>
          <h1>My account</h1>
          <p className="page-header__subtitle">Your profile, password and sign-in security</p>
        </div>
      </div>
      <AccountTabs current="account/my-profile.html" />
      <div className="stack">
        <section className="card profile">
          <Avatar userId={userId} cls="avatar avatar--xl" initials={p.initials} />
          <div className="profile__info">
            <h2 className="profile__name">{p.name}</h2>
            <p className="profile__meta">{p.meta}</p>
            <div className="profile__badges">
              <Badge tone="primary">{p.role}</Badge>
              {" "}
              <Badge {...badgeOf(p.status.badge)}>{p.status.label}</Badge>
              {" "}
              <Badge>{p.id}</Badge>
            </div>
          </div>
        </section>
        {/* E1: the whole record, in the form's five sections: view, and edit what you may change (ui/profile.jsx); your bank
            or tax change is asked for, and Finance or HR decides it */}
        {user ? (
          <div className="grid grid-main-aside">
            <div className="stack">
              <ProfileRecord userId={user.id} />
              <ChangeRequests userId={user.id} />
              <ShiftCard userId={user.id} id="my-shift-card" />
              <JobHistoryCard userId={user.id} />
              <MyLettersCard userId={user.id} />
              <PastReviews personId={user.id} id="my-past-reviews" />
            </div>
            <aside className="stack">
              <CheckInPlaces userId={user.id} />
              <MyDevices userId={user.id} />
              <CelebrationPrefs userId={user.id} />{/* CE1 (Round B): the wedding anniversary, share it, hide my celebrations */}
            </aside>
          </div>
        ) : <p className="ds-note ds-note--warning">Your employee record wasn't found, so there's nothing to show here. Ask HR.</p>}
      </div>
    </Frame>
  );
}
