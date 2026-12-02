import { CampusCards, CatalogueSearch } from "@/components/nightdesk/Catalogue";
import Map from "@/components/nightdesk/Map";
import Link from "next/link";
import AdUnit from "@/components/AdUnit";
import Directory from "@/app/universities/page";
import Regions from "@/app/regions/page";

export default async function Explore({
  searchParams,
}: {
  searchParams: Promise<{ view?: string }>;
}) {
  const { view } = await searchParams;
  const active =
    view === "universities" || view === "regions" ? view : "overview";
  return (
    <>
      <div className="nd-page explore-top">
        <h1>Explore</h1>
        <p className="nd-lede">
          Find your campus, degree and units across Australia and New Zealand.
        </p>
        <nav aria-label="Explore sections">
          {[
            ["overview", "Overview"],
            ["universities", "University directory"],
            ["regions", "Regions"],
          ].map(([id, label]) => (
            <Link
              key={id}
              aria-current={active === id ? "page" : undefined}
              href={id === "overview" ? "/explore" : "/explore?view=" + id}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
      {active === "universities" ? (
        <Directory />
      ) : active === "regions" ? (
        <Regions />
      ) : (
        <main className="nd-page explore-body">
          <h2>Choose a university</h2>
          <CampusCards />
          <section>
            <h2>Search the catalogue</h2>
            <CatalogueSearch />
          </section>
          <section>
            <div className="nd-heading">
              <h2>Campus map</h2>
              <Link href="/explore?view=regions">Explore by region</Link>
            </div>
            <Map />
          </section>
          <AdUnit slot="9606330226" />
        </main>
      )}
    </>
  );
}
