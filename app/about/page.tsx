import Image from "next/image";
import Link from "next/link";
import { Eye, FolderOpen, HeartHandshake, MessageSquareText } from "lucide-react";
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
  {
    num: "03",
    icon: "💡",
    title: "Informed Decisions",
    desc: "For elective courses, browse RateMyUnits to see whether it is a good choice to take a unit or not. For mandatory units, browse the reviews and useful tips provided by past students!",
  },
  {
    num: "04",
    icon: "🤝",
    title: "Community Driven",
    desc: "RateMyUnits relies on the student community, and each individual's inputs. So join us, review on the site, and help us grow! Any units, universities or other features that you want to suggest? Contact us, and we will respond within a day!",
  },
];

export const metadata = {
  title: 'About',
  description: 'What RateMyUnits is and why it exists.',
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
          priority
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
              community. Our mission is to provide current and prospective
              students with transparent, student-driven insights into academic
              units, enabling them to make well-informed decisions about their
              studies through honest reviews and feedback from past and present
              students.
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
              A university unit rating platform is not a new concept. However,
              as a student in Australia, the existing options are either too
              archaic, poorly maintained, or focused on professors rather than
              units. RateMyUnits takes a different approach by evaluating units
              across <strong>12 comprehensive components</strong> that capture
              the entire student experience, from workload and assessment to
              teaching quality and real-world applicability.
            </p>
            <p>
              Most importantly, we focus on{" "}
              <strong>units of study, not individual lecturers</strong>. What
              matters most is the unit structure, content, and overall
              experience. For all the students on Reddit calling for a
              centralized platform, RateMyUnits is here to transform your
              university journey through real past student insights.
            </p>
          </div>
        </section>
        <section className="about-pillars" aria-labelledby="pillars-title">
          <h2 id="pillars-title">Why RateMyUnits exists</h2>
          <p>
            RateMyUnits does two things: honest reviews of university units, and
            free sharing of study resources.
          </p>
          <div>
            <article>
              <MessageSquareText aria-hidden="true" />
              <h3>Rate the unit, not the person</h3>
              <p>
                In the US, sites like RateMyProfessors ask students to rate
                individual teaching staff by name. Rating named people raises real
                privacy, defamation and legal concerns, especially under Australian
                law, and reviews easily turn personal instead of useful.
              </p>
              <p>
                RateMyUnits reviews the <strong>unit</strong>: its workload,
                assessments, content, support and how it felt by week ten. That is
                what you actually choose when you enrol, it stays useful when staff
                change, and every review is checked against our guidelines before it
                goes live.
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
              <p>
                Upload cheatsheets, revision notes, practice questions and guides as
                PDF, Word, PowerPoint or Excel files up to 20 MB, or share a Google
                Drive link. No account is needed, and each resource is organised by
                unit so the next cohort can find it.
              </p>
              <Link href="/explore">Share your notes</Link>
            </article>
            <article>
              <Eye aria-hidden="true" />
              <h3>Unit results should be public</h3>
              <p>
                Universities survey students about every unit, but the results
                mostly stay inside the university. Students pay for each unit
                and still enrol knowing very little about how it is run or how
                the last cohort found it.
              </p>
              <p>
                RateMyUnits does that part in the open. Every approved review is
                public, shows all twelve scores, and the scoring method is{" "}
                <Link href="/how-we-score">published</Link>. Even for a compulsory
                unit, knowing what is coming helps you prepare.
              </p>
            </article>
            <article>
              <HeartHandshake aria-hidden="true" />
              <h3>Free, and run by volunteers</h3>
              <p>
                There are no paid tiers. Reviews and study files come from
                students who give their time, and nobody has to upload anything
                to use the site.
              </p>
              <p>
                If a review or a set of notes helped you, the best way to say
                thanks is to add one of your own for the next cohort.
              </p>
              <Link href="/contact?topic=feature">Suggest an improvement</Link>
            </article>
          </div>
        </section>
        <section className="about-features">
          <h2>What goes into a RateMyUnits review?</h2>
          <p>
            Ideated and created after a realisation for the need of such a site,
            RateMyUnits is built with the goal of making your university
            experience just a bit simpler. (Or, for you to seek some petty
            revenge against a unit that screwed you over...)
          </p>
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
          <h2>⚖️ Privacy &amp; Legal</h2>
          <p>
            Our terms of use and policies are written in plain English and
            cover: what data we collect (e.g., account email, optional enrolment
            proof, usage analytics), how we use it, retention and deletion
            options, cookies/tracking, acceptable-use rules, intellectual
            property, and notice-and-takedown for defamation or copyright. We
            also outline jurisdiction, and how to contact us for privacy
            requests. You'll find Privacy Policy, Terms of Use, and Content
            Guidelines linked in the site footer on every page.
          </p>
        </section>
        <section className="about-chapter">
          <h2>💬 Get in Touch</h2>
          <div>
            <p>
              Have feedback, found a bug, or want to request new units,
              universities, or features? We&apos;d love to hear from you!
            </p>
            <p>We respond to all inquiries within 24 hours.</p>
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
