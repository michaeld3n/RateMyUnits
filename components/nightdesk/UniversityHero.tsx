import Image from "next/image";
import Link from "next/link";
import { ExternalLink, MapPin } from "lucide-react";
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
}) {
  const photo = campusPhotos[slug];
  const links = showLinks ? Object.entries(profile?.socialLinks ?? {}).filter(([, url]) => url) : [];
  return (
    <section className="uni-hero" aria-labelledby="uni-hero-title">
      <div className="uni-hero-cover">
        {photo && <Image src={photo} alt="" fill priority sizes="(max-width: 760px) 100vw, 1200px" />}
        <img className="uni-hero-logo" src={`/images/universities/${slug}-logo.webp`} alt={`${name} logo`} />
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
