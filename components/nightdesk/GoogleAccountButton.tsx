"use client";
import { useEffect, useState } from "react";

// Google blocks OAuth inside app webviews (error 403 disallowed_useragent),
// so students arriving from Instagram, TikTok etc. must open a real browser.
const IN_APP_BROWSER =
  /Instagram|FBAN|FBAV|FB_IAB|FBIOS|Messenger|TikTok|musical_ly|BytedanceWebview|Snapchat|LinkedInApp|MicroMessenger|Line\/|Twitter/i;
import Link from "next/link";
import { useAccount } from "@/contexts/AccountContext";
import { studentAuth } from "@/lib/student-auth";
import { isAccountReturnPath } from "@/lib/account-navigation";

export default function GoogleAccountButton({ next }: { next: string }) {
  const { session, profile, loading } = useAccount();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [inApp, setInApp] = useState(false);
  useEffect(() => setInApp(IN_APP_BROWSER.test(navigator.userAgent)), []);
  const dest = isAccountReturnPath(next) ? next : "/account";

  if (session) {
    const href = profile
      ? dest === "/account#university"
        ? "/university/" + profile.university_slug
        : dest
      : "/account?next=" + encodeURIComponent(dest);
    return (
      <Link className="nd-primary" href={href}>
        {profile
          ? "Continue to your account"
          : "Finish setting up your account"}
      </Link>
    );
  }

  async function login() {
    if (!studentAuth || busy) return;
    setBusy(true);
    setMessage("");
    try {
      const settings = await fetch(
        process.env.NEXT_PUBLIC_SUPABASE_URL + "/auth/v1/settings",
        {
          headers: { apikey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY! },
        },
      );
      if (settings.ok && (await settings.json()).external?.google === false) {
        setMessage(
          "Google sign-in is awaiting activation. You can still browse units and write guest reviews.",
        );
        setBusy(false);
        return;
      }
      // Use the registered callback URL. Keep the requested destination across Google's redirect.
      if (dest === "/account") sessionStorage.removeItem("rmu-return");
      else sessionStorage.setItem("rmu-return", dest);
      const { error } = await studentAuth.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: location.origin + "/account" },
      });
      if (error) throw error;
    } catch {
      setMessage("Google sign-in could not start. Please try again.");
      setBusy(false);
    }
  }
  if (inApp)
    return (
      <div>
        <p role="status">
          Google sign-in doesn’t work inside this app’s built-in browser. Tap
          the ••• or share menu and choose <strong>Open in browser</strong>{" "}
          (Safari or Chrome), then sign in there.
        </p>
        <button
          className="nd-primary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(location.href);
              setMessage("Link copied. Paste it into Safari or Chrome.");
            } catch {
              setMessage("Copy this page’s address into Safari or Chrome.");
            }
          }}
        >
          Copy link to open in your browser
        </button>
        {message && <p role="status">{message}</p>}
      </div>
    );
  return (
    <div>
      <button
        className="nd-primary"
        onClick={login}
        disabled={loading || busy || !studentAuth}
      >
        {busy ? "Opening Google…" : "Continue with Google"}
      </button>
      {message && <p role="status">{message}</p>}
    </div>
  );
}
