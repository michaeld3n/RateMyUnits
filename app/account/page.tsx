"use client";
import { useEffect, useState, FormEvent } from "react";
import {
  isAccountReturnPath,
  createAccountHref,
} from "@/lib/account-navigation";
import AccountCredits from "@/components/nightdesk/AccountCredits";
import Link from "next/link";
import { BookOpen, Bookmark, UserRound } from "lucide-react";
import { useAccount } from "@/contexts/AccountContext";
import { allUniversities } from "@/lib/universities";
import { studentAuth as supabase } from "@/lib/student-auth";
export default function Account() {
  const { session, profile, error, loading, refresh } = useAccount();
  const [requested, setRequested] = useState("/account");
  const [message, setMessage] = useState(""),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    const url = new URL(location.href);
    if (
      url.searchParams.get("error") ||
      new URLSearchParams(location.hash.slice(1)).get("error")
    )
      setMessage(
        "Google sign-in was cancelled or could not finish. Try again.",
      );
    const next = url.searchParams.get("next");
    setRequested(isAccountReturnPath(next) ? next : "/account");
    if (!session) return;
    if (isAccountReturnPath(next)) sessionStorage.setItem("rmu-return", next);
    if (!profile) return;
    const dest = sessionStorage.getItem("rmu-return");
    sessionStorage.removeItem("rmu-return");
    if (dest === "/account#university")
      location.replace("/university/" + profile.university_slug);
    else if (isAccountReturnPath(dest) && dest !== "/account")
      location.replace(dest);
  }, [session, profile]);
  async function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!session || !supabase) return;
    const f = new FormData(e.currentTarget);
    setBusy(true);
    const university_slug = String(f.get("university"));
    const other_universities = f
      .getAll("other")
      .map(String)
      .filter((slug) => slug !== university_slug);
    const write = (withExtras: boolean) => {
      const fields = withExtras
        ? { university_slug, other_universities }
        : { university_slug };
      return profile
        ? supabase!
            .from("student_profiles")
            .update(fields)
            .eq("user_id", session.user.id)
        : supabase!.from("student_profiles").insert({
            user_id: session.user.id,
            username: String(f.get("username")).trim(),
            ...fields,
          });
    };
    let { error } = await write(true);
    // Before the extra-universities migration the column does not exist yet.
    if (error?.code === "PGRST204") ({ error } = await write(false));
    setBusy(false);
    setMessage(
      error
        ? error.code === "23505"
          ? "That username is already taken. Try another."
          : error.code === "23514"
            ? "That username isn’t available. Use 3–24 letters, numbers or underscores."
            : error.message
        : profile
          ? "Account saved."
          : "Welcome! Taking you to your university…",
    );
    if (error) return;
    // First-time setup with no pending destination: go straight to their uni's units.
    const pending = sessionStorage.getItem("rmu-return");
    if (!profile && !isAccountReturnPath(pending)) {
      location.replace("/university/" + university_slug + "#units");
      return;
    }
    refresh();
  }
  const campus = allUniversities.find(
    (c) => c.slug === profile?.university_slug,
  );
  const extraCampuses = allUniversities.filter((c) =>
    profile?.other_universities?.includes(c.slug),
  );
  return (
    <main className="nd-page nd-narrow">
      <h1>My account</h1>
      {session && (
        <>
          <section
            className="nd-panel account-overview"
            aria-label="Student profile"
          >
            <div className="profile-initial" aria-hidden="true">
              {profile?.username.slice(0, 1).toUpperCase() ?? (
                <UserRound size={24} />
              )}
            </div>
            <div>
              <h2>{profile?.username ?? "Student profile"}</h2>
              {campus && (
                <Link href={"/university/" + campus.slug}>{campus.name}</Link>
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
                  {new Date(session.user.created_at).toLocaleDateString(
                    "en-AU",
                    { day: "numeric", month: "numeric", year: "numeric" },
                  )}
                </time>
              </p>
            </div>
          </section>
          <AccountCredits key={session.user.id} />
          <nav className="account-shortcuts" aria-label="My activity">
            <Link href="/account/reviews">
              <BookOpen size={17} /> My reviews
            </Link>
            <Link href="/account/saves">
              <Bookmark size={17} /> My saves
            </Link>
          </nav>
        </>
      )}
      <section className="nd-panel">
        {session && (
          <h2>{profile ? "Account settings" : "Set up your profile"}</h2>
        )}
        {loading ? (
          <p>Loading your account…</p>
        ) : !session ? (
          <>
            <h2>Your student account</h2>
            <p>
              Sign in to manage your university, reviews, saved units and
              resources, and Credits.
            </p>
            <Link className="nd-primary" href={createAccountHref(requested)}>
              Create an account or sign in
            </Link>
          </>
        ) : error ? (
          <button onClick={refresh}>Retry loading profile</button>
        ) : (
          <form onSubmit={save} className="nd-form">
            {!profile && (
              <p>
                Almost done. Pick a username and your university, and we’ll
                take you straight to its units.
              </p>
            )}
            <label>
              {profile ? "Username" : "Choose a username"}
              <input
                name="username"
                required
                pattern="[A-Za-z0-9_]{3,24}"
                defaultValue={profile?.username}
                readOnly={!!profile}
                placeholder="3–24 letters, numbers or underscores"
              />
            </label>
            <label>
              Main university (opens from My Uni)
              <select
                required
                name="university"
                defaultValue={profile?.university_slug || ""}
              >
                <option disabled value="">
                  Choose your university
                </option>
                {allUniversities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <fieldset>
              <legend>
                Other universities (optional, e.g. transfer or exchange)
              </legend>
              {allUniversities.map((c) => (
                <label
                  key={c.slug}
                  style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}
                >
                  <input
                    type="checkbox"
                    name="other"
                    value={c.slug}
                    defaultChecked={profile?.other_universities?.includes(
                      c.slug,
                    )}
                    style={{ width: "auto" }}
                  />
                  {c.name}
                </label>
              ))}
            </fieldset>
            <button disabled={busy} className="nd-primary">
              {profile ? "Save account" : "Finish and go to my university"}
            </button>
          </form>
        )}
        {session && (
          <div className="nd-regions">
            <button
              onClick={async () => {
                const result = await supabase?.auth.signOut();
                setMessage(result?.error?.message || "Signed out.");
              }}
            >
              Sign out
            </button>
          </div>
        )}
        <p role="status">{message || error}</p>
      </section>
    </main>
  );
}
