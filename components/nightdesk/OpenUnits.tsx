import Link from "next/link";
import { Eye, ListChecks, Scale } from "lucide-react";

// Why RateMyUnits publishes unit reviews in the open.
export default function OpenUnits() {
  return (
    <section className="open-units" aria-labelledby="open-units-title">
      <div className="open-units-intro">
        <p className="open-units-kicker">Open by default</p>
        <h2 id="open-units-title">Your uni asks how every unit went. You rarely get to see the answers.</h2>
        <p>
          Those end-of-semester surveys go to the faculty, not to the students picking the unit next. But
          you’re the one paying for it and spending twelve weeks in it. Here, past students tell you what
          it’s really like: when the workload peaks, which assessment matters and what they’d do differently.
        </p>
      </div>
      <ul className="open-units-points">
        <li>
          <Eye aria-hidden="true" />
          <strong>Anyone can read it</strong>
          <span>Every approved review is public. No account, no paywall.</span>
        </li>
        <li>
          <ListChecks aria-hidden="true" />
          <strong>More than a star rating</strong>
          <span>See all twelve scores, plus the student’s own words.</span>
        </li>
        <li>
          <Scale aria-hidden="true" />
          <strong>No mystery scoring</strong>
          <span>
            Read <Link href="/how-we-score">how we score</Link> and the <Link href="/guidelines">guidelines</Link> we
            check every review against.
          </span>
        </li>
      </ul>
    </section>
  );
}
