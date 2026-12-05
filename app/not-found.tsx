import Link from "next/link";
import { Compass, Home, Search } from "lucide-react";

export const metadata = { title: "Page not found", robots: { index: false, follow: true } };

export default function NotFound() {
  return (
    <main className="nd-page done-page">
      <section className="done-card" aria-labelledby="nf-title">
        <div className="done-icon nf-icon" aria-hidden="true">
          <Search />
        </div>
        <h1 id="nf-title">Page not found</h1>
        <p className="done-subtitle">
          We couldn’t find that unit or page. It may have moved, or the link might have a typo.
        </p>
        <div className="done-actions">
          <Link className="nd-primary" href="/explore">
            <Compass size={16} aria-hidden="true" /> Find your university
          </Link>
          <Link className="done-secondary" href="/">
            <Home size={16} aria-hidden="true" /> Back to Home
          </Link>
          <Link className="done-secondary" href="/contact?topic=suggest-unit">
            Request a unit
          </Link>
        </div>
      </section>
    </main>
  );
}
