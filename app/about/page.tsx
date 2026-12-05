import Image from "next/image";
import Link from "next/link";
import { FolderOpen, HeartHandshake, MessageSquareText } from "lucide-react";
import AdUnit from "@/components/AdUnit";
import { AD_SLOTS } from "@/lib/ads";

const features = [
  {
    num: "01",
    icon: "🔒",
    title: "Anonymity",
    desc: "If you sign in with Google, your email address stays private. On each review, you choose the name other students see: your username or Anonymous Student.",
  },
  {
    num: "02",
    icon: "📊",
    title: "Standardised Review Formula & Verification",
    desc: "People have a different internal scale, depending on the range of numbers they deem 'good' or 'bad'. Although this still exists, we try to minimalize and standardize the overall ratings by using 12 carefully selected criteria for the academic and student life aspects of a unit. By doing this, the overall rating not only reflects the rating of many components (and not just one hot headed component like difficulty of marking), and aims to minimise subjective scale bias.",
  },
];

export const metadata = {
  title: 'About',
  description: 'Why a student built RateMyUnits: unit surveys stay private, so new students get honest unit reviews and free study notes from those who took it.',
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <main className="about-page">
      <header className="about-cover">
        <Image
          src="/images/universities/img-9.jpg"
          alt=""
          fill
          preload
          loading="eager"
          fetchPriority="high"
          sizes="100vw"
        />
        <div>
          <p>About RateMyUnits</p>
          <h1>
            The purpose of RateMy<span>Units</span>
          </h1>
        </div>
      </header>
      <div className="about-body">
        <section className="about-chapter">
          <h2>The idea</h2>
          <div>
            <p>
              Developed by an engineering student at the University of Sydney,
              RateMyUnits aims to create a more connected and informed university
              community.
            </p>
            <p>
              At the end of every unit, the university asks students to fill
              out a survey about it. Those surveys go to the faculty and stay
              private. The next cohort never sees them, so every semester new
              students walk into a unit with no idea what to expect, how heavy
              the workload is, or what actually helps them do well. The people
              who could tell them have already moved on.
            </p>
            <p>
              A university rating site is not a new idea. Overseas there are
              big names like RateMyProfessors, but Australia doesn’t really have
              a well-developed one. As a student here, the options I found were
              old-fashioned, awkward to use, not made by students, or focused on
              professors rather than units.{" "}
              RateMyUnits takes a different approach by evaluating units
              across <strong>12 comprehensive components</strong> that capture
              the entire student experience, from workload and assessment to
              teaching quality and real-world applicability.
            </p>
          </div>
        </section>
        <section className="about-pillars" aria-labelledby="pillars-title">
          <h2 id="pillars-title">Why RateMyUnits exists</h2>
          <div>
            <article>
              <MessageSquareText aria-hidden="true" />
              <h3>Rate your experience in the unit! (not slander your professors)</h3>
              <p>
                In the US, sites like RateMyProfessors ask students to rate
                individual teaching staff by name. Rating named people raises real
                privacy, defamation and legal concerns, especially under Australian
                law, and reviews easily turn personal instead of useful.
              </p>
              <p>
                RateMyUnits reviews the <strong>unit</strong>: its workload,
                assessments, content, support and how it felt by week ten.
              </p>
              <Link href="/explore">Find a unit</Link>
            </article>
            <article>
              <FolderOpen aria-hidden="true" />
              <h3>Study resources, completely free</h3>
              <p>
                You probably know note-sharing sites like Studocu or Course Hero.
                RateMyUnits works the same way, with one difference: it’s{" "}
                <strong>completely free</strong>. No subscription, no paywall and no
                “upload to unlock” to download what other students shared.
              </p>
              <Link href="/explore">Share your notes</Link>
            </article>
            <article>
              <HeartHandshake aria-hidden="true" />
              <h3>Free, and run by volunteers</h3>
              <p>
                There are no paid tiers. Reviews and study files come from
                students who give their time, and nobody has to upload anything
                to use the site.
              </p>
              <Link href="/contact?topic=feature">Suggest an improvement</Link>
            </article>
          </div>
        </section>
        <section className="about-features">
          <h2>What goes into a RateMyUnits review?</h2>
          <div>
            {features.map((feature) => (
              <article key={feature.num}>
                <div className="about-feature-icon">
                  <span>{feature.num}</span>
                  <span aria-hidden="true">{feature.icon}</span>
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.desc}</p>
              </article>
            ))}
          </div>
        </section>
        <section className="about-chapter">
          <h2>💬 Get in Touch</h2>
          <div>
            <p>
              Have feedback, found a bug, or want to request new units,
              universities, or features? We&apos;d love to hear from you!
            </p>
            <Link className="nd-primary" href="/contact">
              Contact Us →
            </Link>
          </div>
        </section>
        <section id="patch-notes" className="about-patch">
          <time dateTime="2026-12-01">1 December 2026</time>
          <h2>Patch notes · The RateMyUnits redesign</h2>
          <p>
            RateMyUnits has a new look from the homepage to the review form.
            Explore universities on the campus map, compare units with ten-star
            ratings, and share a link to an individual student review. You can
            also browse free study resources, contribute your own and collapse
            the sidebar for more reading room.
          </p>
        </section>
        <AdUnit slot={AD_SLOTS.displayHorizontal} className="mt-8" />
      </div>
    </main>
  );
}
