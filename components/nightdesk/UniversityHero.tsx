import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ExternalLink, MapPin, MessageSquare, Star } from "lucide-react";
import { campusPhotos } from "@/lib/campus-photos";
import type { UniversityProfile } from "@/lib/university-profiles";

// Shared header card for university and degree pages. Everything comes from
// props/data, so a new university only needs a profile entry and a campus photo.
const LINK_LABELS: Record<string, string> = {
  website: "Website",
  instagram: "Instagram",
  reddit: "Reddit",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  twitter: "X",
  wikipedia: "Wikipedia",
};

export default function UniversityHero({
  slug,
  name,
  profile,
  eyebrow,
  title,
  description,
  stats,
  backHref,
  backLabel,
  showLinks = true,
  variant = "university",
  highlights = [],
}: {
  slug: string;
  name: string;
  profile?: UniversityProfile;
  eyebrow?: string;
  title?: string;
  description?: string;
  stats: [label: string, value: string | number][];
  backHref?: string;
  backLabel?: string;
  showLinks?: boolean;
  /** "degree" uses a shorter cover, so a degree with little content gets a compact card. */
  variant?: "university" | "degree";
  /** Quick links to standout units (degree pages). */
  highlights?: { tone: "reviews" | "rating"; label: string; value: string; note: string; href: string }[];
}) {
  const photo = campusPhotos[slug];
  const links = showLinks ? Object.entries(profile?.socialLinks ?? {}).filter(([, url]) => url) : [];
  return (
    <section className={`uni-hero is-${variant}`} aria-labelledby="uni-hero-title">
      <div className="uni-hero-cover">
        {photo && <Image src={photo} alt="" fill preload loading="eager" fetchPriority="high" sizes="(max-width: 760px) 100vw, 1200px" />}
        <span className="uni-hero-logo">
          <img src={`/images/universities/${slug}-logo.webp`} alt={`${name} logo`} />
        </span>
        <div className="uni-hero-heading">
          {backHref ? (
            <Link href={backHref} className="uni-hero-eyebrow">{backLabel ?? name}</Link>
          ) : (
            eyebrow && <p className="uni-hero-eyebrow">{eyebrow}</p>
          )}
          <h1 id="uni-hero-title">{title ?? name}</h1>
          {profile?.location && (
            <p className="uni-hero-place">
              <MapPin aria-hidden="true" size={16} /> {profile.location}
            </p>
          )}
        </div>
      </div>
      <div className="uni-hero-body">
        {description && <p className="uni-hero-description">{description}</p>}
        {highlights.length > 0 && (
          <div className="uni-hero-highlights">
            {highlights.map((h) => (
              <Link key={h.label} href={h.href} className={`uni-hero-highlight is-${h.tone}`}>
                {h.tone === "rating" ? <Star aria-hidden="true" size={18} /> : <MessageSquare aria-hidden="true" size={18} />}
                <span>
                  <small>{h.label}</small>
                  <strong>{h.value}</strong>
                  <em>{h.note}</em>
                </span>
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            ))}
          </div>
        )}
        <dl className="uni-hero-stats">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
        {links.length > 0 && (
          <nav className="uni-hero-links" aria-label={`${name} links`}>
            {links.map(([key, url]) => (
              <a key={key} href={url} target="_blank" rel="noopener noreferrer">
                {LINK_LABELS[key] ?? key} <ExternalLink aria-hidden="true" size={13} />
              </a>
            ))}
          </nav>
        )}
      </div>
    </section>
  );
}
