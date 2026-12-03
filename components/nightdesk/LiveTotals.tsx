import { allUniversities } from "@/lib/universities";
import CountUp from "@/components/CountUp";

// All four numbers arrive with the page (stored totals read on the server), so the
// counters start straight away instead of waiting for separate count requests.
export default function LiveTotals({
  unitCount,
  reviewCount,
  resourceCount,
}: {
  unitCount: number;
  reviewCount: number;
  resourceCount: number;
}) {
  return (
    <dl className="home-totals">
      {(
        [
          ["Universities", allUniversities.length],
          ["Units covered", unitCount],
          ["Student reviews", reviewCount],
          ["Resources shared", resourceCount],
        ] as const
      ).map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>
            <span className="sr-only motion-reduce:not-sr-only">{value.toLocaleString()}</span>
            <span aria-hidden="true" className="motion-reduce:hidden">
              <CountUp to={value} duration={1.35} separator="," />
            </span>
          </dd>
        </div>
      ))}
    </dl>
  );
}
