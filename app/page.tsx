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
export const metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  // Stored totals (one-row reads), refreshed at most once a minute with the page.
  const totals = (await getSiteTotals()).all;
  return (
    <main className="home-page">
      <HomeBanner aside={<TopReviews />} unitCount={allUnits.length} reviewCount={totals.reviews} resourceCount={totals.resources} />
      <OpenUnits />
      <HomeFeed />
      <HomeContributions />
      <section className="home-ad" aria-label="Advertisement">
        <AdUnit slot={AD_SLOTS.multiplex} format="autorelaxed" />
      </section>
    </main>
  );
}
