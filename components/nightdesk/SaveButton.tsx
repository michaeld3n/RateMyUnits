"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bookmark } from "lucide-react";
import { studentAuth } from "@/lib/student-auth";
import { createAccountHref } from "@/lib/account-navigation";
import { useAccount } from "@/contexts/AccountContext";
import { markUnitSaved } from "@/lib/saved-units";

type SaveTarget =
  | { kind: "unit"; campus: string; code: string }
  | { kind: "resource"; id: string };
function StudentBookmark({ target }: { target: SaveTarget }) {
  const resourceId = target.kind === "resource" ? target.id : null;
  const campus = target.kind === "unit" ? target.campus : "";
  const code = target.kind === "unit" ? target.code : "";
  const [saved, setSaved] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    if (!studentAuth) return;
    const lookup = resourceId
      ? studentAuth.rpc("my_saved_resources").select("id").eq("id", resourceId)
      : studentAuth
          .rpc("my_saved_units")
          .select("id")
          .eq("university_slug", campus)
          .eq("unit_code", code);
    lookup.maybeSingle().then(({ data, error }) => {
      if (!active) return;
      if (error) setMessage("Could not load your bookmark.");
      else setSaved(!!data);
    });
    return () => {
      active = false;
    };
  }, [resourceId, campus, code, attempt]);

  async function toggle() {
    if (!studentAuth || busy) return;
    setMessage("");
    if (saved === null) {
      setAttempt((n) => n + 1);
      return;
    }
    setBusy(true);
    const { error } =
      target.kind === "resource"
        ? await studentAuth.rpc("set_resource_saved", {
            target_resource: target.id,
            should_save: !saved,
          })
        : await studentAuth.rpc("set_unit_saved", {
            target_campus: target.campus,
            target_code: target.code,
            should_save: !saved,
          });
    if (error) setMessage("Could not update My saves. Please try again.");
    else {
      setSaved(!saved);
      // Keep unit cards elsewhere on the site in step with this page.
      if (target.kind === "unit") markUnitSaved(target.campus, target.code, !saved);
    }
    setBusy(false);
  }
  return (
    <div>
      <button
        type="button"
        className="resource-save"
        onClick={toggle}
        aria-pressed={saved ?? undefined}
        title={saved ? "Remove from My saves" : undefined}
        disabled={busy || (saved === null && !message)}
      >
        <Bookmark
          aria-hidden="true"
          size={16}
          fill={saved ? "currentColor" : "none"}
        />
        {saved === null
          ? message
            ? "Retry bookmark"
            : "Loading bookmark…"
          : saved
            ? "Saved to My saves"
            : "Save " + target.kind}
      </button>
      {message && <p role="status">{message}</p>}
    </div>
  );
}

export default function SaveButton({
  target,
  path,
}: {
  target: SaveTarget;
  path: string;
}) {
  const { session, loading } = useAccount();
  if (session)
    return <StudentBookmark key={session.user.id + path} target={target} />;
  if (loading) return null;
  return (
    <Link className="resource-save" href={createAccountHref(path)}>
      <Bookmark size={16} aria-hidden="true" /> Save {target.kind}
    </Link>
  );
}
