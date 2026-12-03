import Link from "next/link";
import { ListChecks } from "lucide-react";
import HomeBanner from "@/components/nightdesk/HomeBanner";
import { allUnits } from "@/lib/units-data";
import HomeContributions from "@/components/nightdesk/HomeContributions";
import HomeFeed from "@/components/nightdesk/HomeFeed";
import AdUnit from "@/components/AdUnit";
import { AD_SLOTS } from "@/lib/ads";
import TopReviews from "@/components/nightdesk/TopReviews";
import { getSiteTotals } from "@/lib/site-stats";
import OpenUnits from "@/components/nightdesk/OpenUnits";

export const revalidate = 60;

export default async function Home() {
  // Stored totals (one-row reads), refreshed at most once a minute with the page.
  const totals = (await getSiteTotals()).all;
  return (
    <main className="home-page">
      <HomeBanner aside={<TopReviews />} unitCount={allUnits.length} reviewCount={totals.reviews} resourceCount={totals.resources} />
      <section className="moderation-note" aria-labelledby="moderation-title">
        <div>
          <ListChecks aria-hidden="true" />
          <h2 id="moderation-title">Reviewed by the RateMyUnits team</h2>
        </div>
        <p>
          You can write a review or share a study resource as a guest. Our team
          checks every submission against the community guidelines before it
          goes public. You can choose <strong>Skip Verification</strong> on
          either form and we’ll still review your submission.
        </p>
        <p>
          <Link href="/account/create">Create an account</Link> to save units
          and resources, revisit your reviews and earn Credits.
        </p>
      </section>
      <OpenUnits />
      <HomeFeed />
      <HomeContributions />
      <section className="home-ad" aria-label="Advertisement">
        <AdUnit slot={AD_SLOTS.multiplex} format="autorelaxed" />
      </section>
    </main>
  );
}
