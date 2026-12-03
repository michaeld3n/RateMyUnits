"use client";
import Link from "next/link";
import { BookOpen, Bookmark, FileText } from "lucide-react";
import { useAccount } from "@/contexts/AccountContext";
import { createAccountHref } from "@/lib/account-navigation";
import { SavedList } from "./SavedLists";

// Example rows shown to guests so they can see what My saves does before signing in.
const DEMO = {
  units: [
    ["BUSS1030", "Accounting for Decision Making", "University of Sydney"],
    ["STAT1520", "Economic and Business Statistics", "University of Western Australia"],
  ],
  resources: [
    ["COMP3308", "Week 1–6 summary notes", "Notes · 12 helpful"],
    ["BUSS1030", "Final exam practice answers", "Exam · 8 helpful"],
  ],
};

function GuestDemo({ kind }: { kind?: "units" | "resources" }) {
  const path = kind ? `/account/saves/${kind}` : "/account/saves";
  return (
    <>
      <p className="nd-lede">
        Keep the units you&apos;re considering and the study files you want to come back to, all in one place.
        Saving is free and private: only you can see your list.
      </p>
      <div className="saves-demo" aria-label="Example of My saves">
        {(kind ? [kind] : (["units", "resources"] as const)).map((k) => (
          <section key={k} className="nd-panel saves-group" aria-hidden="true">
            <div className="saves-head">
              <h2>{k === "units" ? "Saved units" : "Saved resources"} <span className="saves-count">example</span></h2>
            </div>
            <ul className="saved-rows">
              {DEMO[k].map(([code, name, detail]) => (
                <li key={code + name} className="saved-row">
                  <span className="saved-demo-link">
                    {k === "units" ? <BookOpen size={18} /> : <FileText size={18} />}
                    <span>
                      <strong>{name}</strong>
                      <small>{code} · {detail}</small>
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      <Link className="nd-primary saves-signin" href={createAccountHref(path)}>
        <Bookmark size={16} aria-hidden="true" /> Sign in to start saving
      </Link>
    </>
  );
}

export default function SavesPage({ kind }: { kind?: "units" | "resources" }) {
  const { session, loading } = useAccount();
  const heading = kind === "units" ? "Saved units" : kind === "resources" ? "Saved resources" : "My saves";
  return (
    <main className="nd-page nd-narrow saves-page">
      {kind && (
        <nav aria-label="Breadcrumb" className="saves-crumbs">
          <Link href="/account/saves">My saves</Link> / <span>{heading}</span>
        </nav>
      )}
      <h1>{heading}</h1>
      {session ? (
        <div key={session.user.id}>
          {kind ? (
            <SavedList kind={kind} />
          ) : (
            <>
              <p className="nd-lede">Units and study resources are saved separately. Open either list to see everything.</p>
              <SavedList kind="units" limit={4} />
              <SavedList kind="resources" limit={4} />
            </>
          )}
        </div>
      ) : loading ? (
        <p>Loading your account…</p>
      ) : (
        <GuestDemo kind={kind} />
      )}
    </main>
  );
}
