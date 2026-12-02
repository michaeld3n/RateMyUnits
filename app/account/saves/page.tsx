"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useAccount } from "@/contexts/AccountContext";
import { studentAuth } from "@/lib/student-auth";
import { allUnits } from "@/lib/units-data";
import { createAccountHref } from "@/lib/account-navigation";

type SavedItem = {
  id: string;
  unit_code: string;
  university_slug: string;
  title?: string;
};
function SavedList({ kind }: { kind: "units" | "resources" }) {
  const [rows, setRows] = useState<SavedItem[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    studentAuth
      ?.rpc(kind === "units" ? "my_saved_units" : "my_saved_resources")
      .then(({ data, error }) => {
        if (active) {
          setFailed(!!error);
          setRows(error ? null : (data ?? []));
        }
      });
    return () => {
      active = false;
    };
  }, [attempt, kind]);
  return (
    <section className="nd-panel saves-group">
      <h2>{kind === "units" ? "Units" : "Study resources"}</h2>
      {failed ? (
        <p role="status">
          Could not load your saved {kind}.{" "}
          <button
            className="resource-save"
            onClick={() => {
              setFailed(false);
              setAttempt((n) => n + 1);
            }}
          >
            Try again
          </button>
        </p>
      ) : !rows ? (
        <p>Loading…</p>
      ) : !rows.length ? (
        <p>
          {kind === "units"
            ? "Select Save unit on a unit page to keep it here."
            : "Select Save resource on an individual study resource to keep it here."}
        </p>
      ) : (
        <div className="nd-list">
          {rows.map((row) => {
            const unit = allUnits.find(
              (u) =>
                u.universitySlug === row.university_slug &&
                u.code === row.unit_code,
            );
            const unitPath =
              "/university/" +
              row.university_slug +
              "/unit/" +
              (unit?.id ?? row.unit_code.toLowerCase());
            return (
              <Link
                key={row.id}
                href={
                  kind === "units"
                    ? unitPath
                    : unitPath + "/resources/" + row.id
                }
              >
                <span>
                  <strong>
                    {kind === "units"
                      ? (unit?.name ?? row.unit_code)
                      : row.title}
                  </strong>
                  <small>
                    {unit?.displayCode ?? row.unit_code} ·{" "}
                    {row.university_slug.toUpperCase()}
                  </small>
                </span>
              </Link>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default function MySaves() {
  const { session, loading } = useAccount();
  return (
    <main className="nd-page nd-narrow">
      <h1>My saves</h1>
      {session ? (
        <div key={session.user.id}>
          <SavedList kind="units" />
          <SavedList kind="resources" />
        </div>
      ) : loading ? (
        <p>Loading your account…</p>
      ) : (
        <Link className="nd-primary" href={createAccountHref("/account/saves")}>
          Sign in to see your saved units and resources
        </Link>
      )}
    </main>
  );
}
