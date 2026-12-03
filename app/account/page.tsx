"use client";
import { useEffect, useState, FormEvent } from "react";
import { isAccountReturnPath, createAccountHref } from "@/lib/account-navigation";
import AccountCredits from "@/components/nightdesk/AccountCredits";
import Link from "next/link";
import { ArrowRight, BookOpen, Bookmark, Check, LogOut, UserRound } from "lucide-react";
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

function friendlyError(code?: string, message?: string) {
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
  const { refresh } = useAccount();

  async function create(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabase || !main) return;
    const username = String(new FormData(e.currentTarget).get("username")).trim();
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
      <label className="account-username">
        Choose a username
        <input name="username" required pattern="[A-Za-z0-9_]{3,24}" placeholder="3–24 letters, numbers or underscores" autoComplete="username" />
        <small>Shown on reviews you post under your name. You can still post as Anonymous Student.</small>
      </label>
      <UniversityPicker main={main} extras={extras} onMain={setMain} onExtras={setExtras} />
      <div className="account-save-row">
        <button className="nd-primary" disabled={busy || !main}>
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
      <main className="nd-page nd-narrow account-page">
        <h1>My account</h1>
        <p aria-busy="true">Loading your account…</p>
      </main>
    );

  if (!session)
    return (
      <main className="nd-page nd-narrow account-page">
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
    <main className="nd-page nd-narrow account-page">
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
            {profile && <> · Username can’t be changed</>}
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
          <AccountCredits key={session.user.id} />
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
            const result = await supabase?.auth.signOut();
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
