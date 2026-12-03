import Link from "next/link";
import { Eye, ListChecks, Scale } from "lucide-react";

// Why RateMyUnits publishes unit reviews in the open.
export default function OpenUnits() {
  return (
    <section className="open-units" aria-labelledby="open-units-title">
      <div className="open-units-intro">
        <p className="open-units-kicker">Open by default</p>
        <h2 id="open-units-title">Your university already asks how every unit went. Then it keeps the answers.</h2>
        <p>
          At the end of each semester you fill in a unit of study survey: how the teaching was, whether the
          workload was fair, whether you would recommend it. Those results go to the faculty and the unit
          coordinator. The students choosing that unit next semester almost never see them.
        </p>
        <p>
          You pay for every unit and spend twelve weeks in it, so you deserve to know what it will be like
          before you enrol. RateMyUnits puts what past students say out in the open. Even when a unit is
          compulsory, it helps to know when the workload peaks, which assessment matters most and what the
          last cohort would do differently.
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
