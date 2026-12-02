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
import { allUniversities } from "@/lib/units-data";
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
    const req = profile
      ? supabase
          .from("student_profiles")
          .update({ university_slug })
          .eq("user_id", session.user.id)
      : supabase.from("student_profiles").insert({
          user_id: session.user.id,
          username: String(f.get("username")).trim(),
          university_slug,
        });
    const { error } = await req;
    setBusy(false);
    setMessage(
      error
        ? error.code === "23505"
          ? "That username is already taken. Try another."
          : error.message
        : "Account saved.",
    );
    if (!error) refresh();
  }
  const campus = allUniversities.find(
    (c) => c.slug === profile?.university_slug,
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
            <label>
              Username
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
              My university
              <select
                required
                name="university"
                defaultValue={profile?.university_slug || ""}
              >
                <option disabled value="">
                  Choose one university
                </option>
                {allUniversities.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <button disabled={busy} className="nd-primary">
              Save account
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
