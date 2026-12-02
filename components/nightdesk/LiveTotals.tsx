"use client";
import { allUnits, allUniversities } from "@/lib/units-data";
import CountUp from "@/components/CountUp";
import { useEffect, useState } from "react";
export default function LiveTotals() {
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
          ["Units covered", allUnits.length],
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
