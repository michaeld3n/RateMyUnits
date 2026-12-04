"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { studentAuth } from "@/lib/student-auth";

type Counts = { reviews_submitted: number; reviews_approved: number; resources_submitted: number; resources_approved: number };

/** How many reviews and resources this student has submitted (migration 14). */
export default function AccountContributions() {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [error, setError] = useState(false);
  const [retry, setRetry] = useState(0);
  useEffect(() => {
    let active = true;
    async function load() {
      const response = await studentAuth?.rpc("my_contribution_counts").single<Counts>();
      if (active) {
        setCounts(response?.data ?? null);
        setError(!response?.data);
      }
    }
    load();
    window.addEventListener("focus", load);
    return () => {
      active = false;
      window.removeEventListener("focus", load);
    };
  }, [retry]);
  return (
    <section className="nd-panel credits-panel" aria-labelledby="contributions-heading">
      <h2 id="contributions-heading">My contributions</h2>
      {counts ? (
        <dl>
          {(
            [
              ["Reviews submitted", counts.reviews_submitted, counts.reviews_approved],
              ["Resources submitted", counts.resources_submitted, counts.resources_approved],
            ] as const
          ).map(([label, submitted, approved]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{submitted.toLocaleString()}</dd>
              <dd className="contribution-approved">{approved.toLocaleString()} approved</dd>
            </div>
          ))}
        </dl>
      ) : error ? (
        <p role="status">
          Your counts are temporarily unavailable.{" "}
          <button type="button" onClick={() => setRetry((x) => x + 1)}>Try again</button>
        </p>
      ) : (
        <p role="status">Loading your contributions…</p>
      )}
      <p><Link href="/account/reviews">See my reviews</Link></p>
    </section>
  );
}
