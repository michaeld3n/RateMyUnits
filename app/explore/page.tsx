import { CampusCards, CatalogueSearch } from "@/components/nightdesk/Catalogue";
import Map from "@/components/nightdesk/Map";
import Link from "next/link";
import { BookPlus, School } from "lucide-react";
import AdUnit from "@/components/AdUnit";
import { AD_SLOTS } from "@/lib/ads";

// One overview page. The old ?view=universities / ?view=regions links still land
// here. /universities stays a standalone page; /regions and /region/* redirect here.
export const metadata = {
  title: 'Explore Universities',
  description: 'Find your university, degree and units across Australia and New Zealand.',
  alternates: { canonical: '/explore' },
};

export default function Explore() {
  return (
    <main className="nd-page explore-body">
      <h1>Explore</h1>
      <p className="nd-lede">
        Find your campus, degree and units across Australia and New Zealand.
      </p>
      <h2>Find your university</h2>
      <CampusCards />
      <section className="nd-panel explore-request" aria-labelledby="request-title">
        <div>
          <h2 id="request-title">Don’t see your university or unit?</h2>
          <p>
            RateMyUnits grows with student requests. Tell us which university, degree or unit
            to add next, and we’ll prioritise the ones students ask for most.
          </p>
        </div>
        <div className="explore-request-actions">
          <Link className="nd-primary" href="/contact?topic=suggest-uni">
            <School aria-hidden="true" size={17} /> Request a university
          </Link>
          <Link href="/contact?topic=suggest-unit">
            <BookPlus aria-hidden="true" size={17} /> Request a unit
          </Link>
        </div>
      </section>
      <section>
        <h2>Search the catalogue</h2>
        <CatalogueSearch />
      </section>
      <AdUnit slot={AD_SLOTS.displayHorizontal} className="mt-8" />
      <section>
        <h2>Campus map</h2>
        <Map />
      </section>
      <AdUnit slot="9606330226" />
    </main>
  );
}
