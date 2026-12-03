import Link from "next/link";
import { Eye, ListChecks, Scale } from "lucide-react";

// Why RateMyUnits publishes unit reviews in the open.
export default function OpenUnits() {
  return (
    <section className="open-units" aria-labelledby="open-units-title">
      <div className="open-units-intro">
        <p className="open-units-kicker">Open by default</p>
        <h2 id="open-units-title">You pay for every unit. You should know how it went for the last cohort.</h2>
        <p>
          Universities survey students about their units every semester, but the results mostly stay inside
          the university. The next cohort enrols without seeing them, even though they pay the same fees.
        </p>
        <p>
          RateMyUnits publishes what students say about each unit, out in the open. And when a unit is
          compulsory, reviews still help: past students can tell you when the workload peaks, which
          assessment matters most and what they would do differently.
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
          <strong>Nothing is averaged away</strong>
          <span>Each review shows all twelve scores and the student’s own words, not just a star rating.</span>
        </li>
        <li>
          <Scale aria-hidden="true" />
          <strong>The method is published</strong>
          <span>
            How the overall score is worked out is <Link href="/how-we-score">written down</Link>, and the team
            checks every review against <Link href="/guidelines">public guidelines</Link>.
          </span>
        </li>
      </ul>
    </section>
  );
}
