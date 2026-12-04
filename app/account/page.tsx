"use client";
import { useEffect, useRef, useState, FormEvent } from "react";
import { isAccountReturnPath, createAccountHref } from "@/lib/account-navigation";
import AccountCredits from "@/components/nightdesk/AccountCredits";
import AccountContributions from "@/components/nightdesk/AccountContributions";
import Link from "next/link";
import { ArrowRight, BookOpen, Bookmark, Check, Lock, LogOut, UserRound } from "lucide-react";
import { useAccount, type Profile } from "@/contexts/AccountContext";
import { allUniversities } from "@/lib/universities";
import { studentAuth as supabase } from "@/lib/student-auth";

const MAX_EXTRA = 3;
const logo = (slug: string) => `/images/universities/${slug}-logo.webp`;

/** Main university (radio cards) plus optional extra universities (chips). */
function UniversityPicker({
  main,
  extras,
  onMain,
  onExtras,
}: {
  main: string;
  extras: string[];
  onMain: (slug: string) => void;
  onExtras: (slugs: string[]) => void;
}) {
  const others = allUniversities.filter((c) => c.slug !== main);
  return (
    <>
      <fieldset className="account-unis">
        <legend>Main university <small>Opens from My Uni in the sidebar</small></legend>
        <div className="account-uni-grid">
          {allUniversities.map((c) => (
            <label key={c.slug} className="account-uni-card">
              <input
                type="radio"
                name="university"
                value={c.slug}
                checked={main === c.slug}
                onChange={() => {
                  onMain(c.slug);
                  onExtras(extras.filter((s) => s !== c.slug));
                }}
                required
              />
              <img src={logo(c.slug)} alt="" width={40} height={40} />
              <span>
                <strong>{c.name}</strong>
                <small>{c.location}</small>
              </span>
              <Check className="account-uni-tick" size={18} aria-hidden="true" />
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className="account-unis">
        <legend>
          Other universities <small>Optional, for transfer or exchange students (up to {MAX_EXTRA})</small>
        </legend>
        <div className="account-chips">
          {others.map((c) => {
            const on = extras.includes(c.slug);
            return (
              <label key={c.slug} className="account-chip">
                <input
                  type="checkbox"
                  name="other"
                  value={c.slug}
                  checked={on}
                  disabled={!on && extras.length >= MAX_EXTRA}
                  onChange={() => onExtras(on ? extras.filter((s) => s !== c.slug) : [...extras, c.slug])}
                />
                {on && <Check size={14} aria-hidden="true" />} {c.name}
              </label>
            );
          })}
        </div>
      </fieldset>
    </>
  );
}

const USERNAME_DAYS = 14;
const USERNAME_PATTERN = /^[A-Za-z0-9_]{3,24}$/;
const longDate = (d: Date) => d.toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" });
/** When this profile's username can next change, or null if it already can. */
function usernameUnlocks(profile: Profile) {
  if (!profile.username_changed_at) return null;
  const at = new Date(new Date(profile.username_changed_at).getTime() + USERNAME_DAYS * 86_400_000);
  return at.getTime() > Date.now() ? at : null;
}

type Availability = "idle" | "checking" | "available" | "taken" | "invalid";
/** Username input with a live, debounced availability check (green or red text under it). */
function UsernameField({
  value,
  onChange,
  current,
  onAvailability,
  label,
}: {
  value: string;
  onChange: (v: string) => void;
  current?: string;
  onAvailability: (a: Availability) => void;
  label: string;
}) {
  const [state, setState] = useState<Availability>("idle");
  const turn = useRef(0);
  useEffect(() => {
    const name = value.trim();
    const mine = ++turn.current;
    const set = (a: Availability) => {
      if (mine !== turn.current) return;
      setState(a);
      onAvailability(a);
    };
    if (!name || (current && name.toLowerCase() === current.toLowerCase())) return set("idle");
    if (!USERNAME_PATTERN.test(name) || /^anonymous_?student$/i.test(name)) return set("invalid");
    set("checking");
    const timer = setTimeout(async () => {
      const { data, error } = (await supabase?.rpc("username_available", { candidate: name })) ?? { data: null, error: true };
      // Before the username migration is applied the check does not exist: say nothing.
      if (error) return set("idle");
      set(data ? "available" : "taken");
    }, 350);
    return () => clearTimeout(timer);
  }, [value, current, onAvailability]);

  const note: Record<Availability, string> = {
    idle: "",
    checking: "Checking…",
    available: `${value.trim()} is available`,
    taken: `${value.trim()} is already taken`,
    invalid: "Use 3–24 letters, numbers or underscores",
  };
  return (
    <label className="account-username">
      {label}
      <input
        name="username"
        required
        pattern="[A-Za-z0-9_]{3,24}"
        placeholder="3–24 letters, numbers or underscores"
        autoComplete="username"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby="username-check"
        aria-invalid={state === "taken" || state === "invalid"}
      />
      <small id="username-check" role="status" className={`username-check is-${state}`}>{note[state]}</small>
    </label>
  );
}

/** Change username, at most once every 14 days (enforced by the database). */
function UsernameSettings({ profile, userId }: { profile: Profile; userId: string }) {
  const { refresh, updateProfile } = useAccount();
  const [name, setName] = useState(profile.username);
  const [availability, setAvailability] = useState<Availability>("idle");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const locked = usernameUnlocks(profile);
  const supported = !!profile.username_changed_at;
  const changed = name.trim() !== profile.username;

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !changed || availability === "taken" || availability === "invalid") return;
    setBusy(true);
    setStatus(null);
    const username = name.trim();
    const { error } = await supabase.from("student_profiles").update({ username }).eq("user_id", userId).select("username").single();
    setBusy(false);
    if (error) {
      setStatus({ ok: false, text: friendlyError(error.code, error.message, error.details) });
      return;
    }
    updateProfile({ username, username_changed_at: new Date().toISOString() });
    setStatus({ ok: true, text: `Saved. You’re now ${username}. You can change it again in ${USERNAME_DAYS} days.` });
    refresh();
  }

  return (
    <form onSubmit={save} className="nd-panel account-settings account-username-settings">
      <h2>Username</h2>
      {!supported ? (
        <p className="account-note"><Lock size={15} aria-hidden="true" /> Your username is <strong>{profile.username}</strong>. Username changes aren’t switched on yet.</p>
      ) : locked ? (
        <p className="account-note">
          <Lock size={15} aria-hidden="true" /> You’re <strong>{profile.username}</strong>. Usernames can change once every {USERNAME_DAYS} days, so you can pick a new one from{" "}
          <strong>{longDate(locked)}</strong>.
        </p>
      ) : (
        <>
          <UsernameField label="Your username" value={name} onChange={setName} current={profile.username} onAvailability={setAvailability} />
          <p className="account-note">Shown on reviews you post under your name, including past ones. After a change it stays fixed for {USERNAME_DAYS} days.</p>
          <div className="account-save-row">
            <button className="nd-primary" disabled={busy || !changed || availability !== "available"}>
              {busy ? "Saving…" : "Change username"}
            </button>
            <p role="status" className={status ? (status.ok ? "account-ok" : "account-bad") : undefined}>{status?.text}</p>
          </div>
        </>
      )}
      {(locked || !supported) && status && <p role="status" className={status.ok ? "account-ok" : "account-bad"}>{status.text}</p>}
    </form>
  );
}

function friendlyError(code?: string, message?: string, details?: string) {
  if (message === "username_locked")
    return `Usernames can change once every ${USERNAME_DAYS} days.${details ? ` You can change yours from ${longDate(new Date(details))}.` : ""}`;
  if (code === "23505") return "That username is already taken. Try another.";
  if (code === "23514") return "That username isn’t available. Use 3–24 letters, numbers or underscores.";
  return message || "Something went wrong. Please try again.";
}

/** Settings for an existing profile. Saves in place: no reload, no loading screen. */
function UniversitySettings({ profile, userId }: { profile: Profile; userId: string }) {
  const { refresh, updateProfile } = useAccount();
  const [main, setMain] = useState(profile.university_slug);
  const [extras, setExtras] = useState(profile.other_universities ?? []);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);
  const saved = profile.other_universities ?? [];
  const dirty = main !== profile.university_slug || extras.length !== saved.length || extras.some((s) => !saved.includes(s));

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!supabase || !dirty) return;
    setBusy(true);
    setStatus(null);
    const other_universities = extras.filter((s) => s !== main);
    let { error } = await supabase
      .from("student_profiles")
      .update({ university_slug: main, other_universities })
      .eq("user_id", userId)
      .select("university_slug")
      .single();
    // Before the extra-universities migration the column does not exist yet.
    if (error?.code === "PGRST204")
      ({ error } = await supabase.from("student_profiles").update({ university_slug: main }).eq("user_id", userId).select("university_slug").single());
    setBusy(false);
    if (error) {
      setStatus({ ok: false, text: friendlyError(error.code, error.message) });
      return;
    }
    updateProfile({ university_slug: main, other_universities });
    setStatus({ ok: true, text: `Saved. My Uni now opens ${allUniversities.find((c) => c.slug === main)?.name}.` });
    refresh();
  }

  return (
    <form onSubmit={save} className="nd-panel account-settings">
      <h2>Your universities</h2>
      <UniversityPicker main={main} extras={extras} onMain={setMain} onExtras={setExtras} />
      <div className="account-save-row">
        <button className="nd-primary" disabled={busy || !dirty}>
          {busy ? "Saving…" : "Save changes"}
        </button>
        {dirty && !busy && (
          <button
            type="button"
            className="account-reset"
            onClick={() => {
              setMain(profile.university_slug);
              setExtras(saved);
            }}
          >
            Undo changes
          </button>
        )}
        <p role="status" className={status ? (status.ok ? "account-ok" : "account-bad") : undefined}>
          {status?.text}
        </p>
      </div>
    </form>
  );
}

/** First sign-in: choose a username and university. */
function ProfileSetup({ userId }: { userId: string }) {
  const [main, setMain] = useState("");
  const [extras, setExtras] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [name, setName] = useState("");
  const [availability, setAvailability] = useState<Availability>("idle");
  const { refresh } = useAccount();

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase || !main || availability === "taken" || availability === "invalid") return;
    const username = name.trim();
    setBusy(true);
    const insert = (withExtras: boolean) =>
      supabase!.from("student_profiles").insert({
        user_id: userId,
        username,
        university_slug: main,
        ...(withExtras ? { other_universities: extras.filter((s) => s !== main) } : {}),
      });
    let { error } = await insert(true);
    if (error?.code === "PGRST204") ({ error } = await insert(false));
    setBusy(false);
    if (error) {
      setMessage(friendlyError(error.code, error.message));
      return;
    }
    setMessage("Welcome! Taking you to your university…");
    // First-time setup with no pending destination: go straight to their uni's units.
    const pending = sessionStorage.getItem("rmu-return");
    if (!isAccountReturnPath(pending)) {
      location.replace("/university/" + main + "#units");
      return;
    }
    refresh();
  }

  return (
    <form onSubmit={create} className="nd-panel account-settings">
      <h2>Set up your profile</h2>
      <p>Almost done. Pick a username and your university, and we’ll take you straight to its units.</p>
      <UsernameField label="Choose a username" value={name} onChange={setName} onAvailability={setAvailability} />
      <p className="account-note">
        Shown on reviews you post under your name. You can still post as Anonymous Student. Choose carefully: once set,
        it stays fixed for {USERNAME_DAYS} days.
      </p>
      <UniversityPicker main={main} extras={extras} onMain={setMain} onExtras={setExtras} />
      <div className="account-save-row">
        <button className="nd-primary" disabled={busy || !main || availability === "taken" || availability === "invalid" || availability === "checking"}>
          {busy ? "Creating…" : "Finish and go to my university"}
        </button>
        <p role="status" className={message.startsWith("Welcome") ? "account-ok" : "account-bad"}>{message}</p>
      </div>
    </form>
  );
}

export default function Account() {
  const { session, profile, error, loading, refresh } = useAccount();
  const [requested, setRequested] = useState("/account");
  const [message, setMessage] = useState("");
  useEffect(() => {
    const url = new URL(location.href);
    if (url.searchParams.get("error") || new URLSearchParams(location.hash.slice(1)).get("error"))
      setMessage("Google sign-in was cancelled or could not finish. Try again.");
    const next = url.searchParams.get("next");
    setRequested(isAccountReturnPath(next) ? next : "/account");
    if (!session) return;
    if (isAccountReturnPath(next)) sessionStorage.setItem("rmu-return", next);
    if (!profile) return;
    const dest = sessionStorage.getItem("rmu-return");
    sessionStorage.removeItem("rmu-return");
    if (dest === "/account#university") location.replace("/university/" + profile.university_slug);
    else if (isAccountReturnPath(dest) && dest !== "/account") location.replace(dest);
  }, [session, profile]);

  const campus = allUniversities.find((c) => c.slug === profile?.university_slug);
  const extraCampuses = allUniversities.filter((c) => profile?.other_universities?.includes(c.slug));

  if (loading)
    return (
      <main className="nd-page account-page">
        <h1>My account</h1>
        <p aria-busy="true">Loading your account…</p>
      </main>
    );

  if (!session)
    return (
      <main className="nd-page account-page">
        <h1>My account</h1>
        <section className="nd-panel">
          <h2>Your student account</h2>
          <p>Sign in to manage your university, reviews, saved units and resources, and Credits. An account is optional: you can still review and share resources as a guest.</p>
          <Link className="nd-primary" href={createAccountHref(requested)}>Create an account or sign in</Link>
          {message && <p role="status">{message}</p>}
        </section>
      </main>
    );

  return (
    <main className="nd-page account-page">
      <h1>My account</h1>
      <section className="nd-panel account-overview" aria-label="Student profile">
        <div className="profile-initial" aria-hidden="true">
          {profile?.username.slice(0, 1).toUpperCase() ?? <UserRound size={24} />}
        </div>
        <div>
          <h2>{profile?.username ?? "New student"}</h2>
          {campus && (
            <Link className="account-home-uni" href={"/university/" + campus.slug}>
              <img src={logo(campus.slug)} alt="" width={22} height={22} /> {campus.name} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          )}
          {extraCampuses.length > 0 && (
            <p>
              Also studying at{" "}
              {extraCampuses.map((c, i) => (
                <span key={c.slug}>
                  {i > 0 && ", "}
                  <Link href={"/university/" + c.slug}>{c.name}</Link>
                </span>
              ))}
            </p>
          )}
          <p>
            Member since{" "}
            <time dateTime={session.user.created_at}>
              {new Date(session.user.created_at).toLocaleDateString("en-AU", { day: "numeric", month: "long", year: "numeric" })}
            </time>

          </p>
        </div>
      </section>

      {profile && (
        <nav className="account-shortcuts" aria-label="My activity">
          <Link href="/account/reviews"><BookOpen size={17} aria-hidden="true" /> My reviews</Link>
          <Link href="/account/saves/units"><Bookmark size={17} aria-hidden="true" /> Saved units</Link>
          <Link href="/account/saves/resources"><Bookmark size={17} aria-hidden="true" /> Saved resources</Link>
        </nav>
      )}

      {error ? (
        <section className="nd-panel">
          <p role="status">{error}</p>
          <button type="button" className="resource-save" onClick={() => refresh()}>Retry loading profile</button>
        </section>
      ) : profile ? (
        <>
          <AccountContributions key={"c" + session.user.id} />
          <AccountCredits key={session.user.id} />
          <UsernameSettings key={"u" + session.user.id} profile={profile} userId={session.user.id} />
          <UniversitySettings key={session.user.id} profile={profile} userId={session.user.id} />
        </>
      ) : (
        <ProfileSetup userId={session.user.id} />
      )}

      <section className="nd-panel account-signout">
        <div>
          <h2>Signed in with Google</h2>
          <p>{session.user.email}</p>
        </div>
        <button
          type="button"
          onClick={async () => {
            // This browser only. The default scope also signs out every other device.
            const result = await supabase?.auth.signOut({ scope: "local" });
            setMessage(result?.error?.message || "Signed out.");
          }}
        >
          <LogOut size={16} aria-hidden="true" /> Sign out
        </button>
        {message && <p role="status">{message}</p>}
      </section>
    </main>
  );
}
