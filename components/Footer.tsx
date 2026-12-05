import Link from "next/link";
export default function Footer() {
  return (
    <footer className="nd-footer">
      <div>
        <Link className="nd-brand" href="/">
          <img src="/rmu-mark-120.webp" width="60" height="60" alt="" />
          RateMyUnits
        </Link>
        <p>Student reviews across Australia and New Zealand.</p>
        <div className="footer-actions">
          <Link className="footer-contact-link" href="/contact">
            Contact the team
          </Link>
          <Link href="https://www.instagram.com/ratemyunits">Instagram</Link>
        </div>
      </div>
      <nav aria-label="Footer">
        {[
          {
            label: "Browse",
            items: [
              ["Explore", "/explore"],
              ["Request a university", "/contact?topic=suggest-uni"],
              ["Request a unit", "/contact?topic=suggest-unit"],
              ["Statistics", "/statistics"],
            ],
          },
          {
            label: "RateMyUnits",
            items: [
              ["About", "/about"],
              ["Patch notes", "/about#patch-notes"],
              ["How we score", "/how-we-score"],
              ["FAQ", "/faq"],
              ["Work with us", "/work-with-us"],
              ["Contact", "/contact"],
            ],
          },
          {
            label: "Policies",
            items: [
              ["Community guidelines", "/guidelines"],
              ["Privacy policy", "/privacy"],
              ["Terms of service", "/terms"],
            ],
          },
        ].map((group) => (
          <section key={group.label}>
            <h2>{group.label}</h2>
            {group.items.map(([label, href]) => (
              <Link key={href} href={href}>
                {label}
              </Link>
            ))}
          </section>
        ))}
      </nav>
      <small className="footer-credit">
        © {new Date().getFullYear()} RateMyUnits. All rights reserved.
      </small>
    </footer>
  );
}
