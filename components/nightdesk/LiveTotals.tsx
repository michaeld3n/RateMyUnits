"use client";
import { allUniversities } from "@/lib/universities";
import CountUp from "@/components/CountUp";
import { useEffect, useState } from "react";
// unitCount comes from the server so the browser never downloads the unit catalogue.
export default function LiveTotals({ unitCount }: { unitCount: number }) {
  const [counts, setCounts] = useState<number[]>([]);
  useEffect(() => {
    const abort = new AbortController();
    Promise.all(
      ["reviews", "resources"].map(async (type) => {
        const r = await fetch("/api/" + type + "/stats/total", {
          signal: abort.signal,
        });
        if (!r.ok) throw Error();
        return (await r.json()).total;
      }),
    )
      .then(setCounts)
      .catch(() => {});
    return () => abort.abort();
  }, []);
  return (
    <dl className="home-totals">
      {(
        [
          ["Universities", allUniversities.length],
          ["Units covered", unitCount],
          ["Student reviews", counts[0]],
          ["Resources shared", counts[1]],
        ] as const
      ).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            {value == null ? (
              "—"
            ) : (
              <>
                <span className="sr-only motion-reduce:not-sr-only">
                  {value.toLocaleString()}
                </span>
                <span aria-hidden="true" className="motion-reduce:hidden">
                  <CountUp to={value} duration={1.35} separator="," />
                </span>
              </>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}
