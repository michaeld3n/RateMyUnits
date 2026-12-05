import Link from "next/link";
import AdUnit from "@/components/AdUnit";
import { AD_SLOTS } from "@/lib/ads";

export const metadata = {
  title: "Frequently Asked Questions",
  description:
    "Answers about RateMyUnits: writing unit reviews, how scores out of 10 work, free study resources, optional student accounts, Credits, saves and moderation.",
  alternates: { canonical: "/faq" },
};

type Faq = { q: string; a: string[] };

const sections: { title: string; tone: string; items: Faq[] }[] = [
  {
    title: "General",
    tone: "tone-blue",
    items: [
      {
        q: "What is RateMyUnits?",
        a: [
          "A free site where university students review the units they have taken and share study resources, so the next cohort knows what to expect before they enrol.",
          "Universities collect end-of-unit surveys, but those stay private. RateMyUnits makes that experience public, written by students for students.",
        ],
      },
      {
        q: "Is it free?",
        a: ["Yes. Reading reviews, writing reviews, downloading study resources and sharing your own are all free. There are no paid tiers and nothing is locked behind an upload."],
      },
      {
        q: "Which universities are on RateMyUnits?",
        a: [
          "The University of Sydney (USYD), the University of Western Australia (UWA) and the University of Auckland (UoA).",
          "If your university or unit is missing, ask for it on the contact page. We add them based on demand.",
        ],
      },
      {
        q: "Why units and not lecturers?",
        a: [
          "Rating named staff raises privacy and defamation problems, and reviews tend to turn personal. Reviewing the unit (its workload, assessments, content and support) is more useful to the next student and fairer to everyone.",
        ],
      },
    ],
  },
  {
    title: "Reviews",
    tone: "tone-purple",
    items: [
      {
        q: "How do I write a review?",
        a: [
          "Open the unit's page and choose Write a review. You rate twelve parts of the unit, add your experience and tips, and choose the name shown on the review.",
          "You don't need an account. Every review is checked by our team before it appears.",
        ],
      },
      {
        q: "Can I review a unit I'm taking now?",
        a: ["Yes. Reviews from current and past students are both welcome. Mention how far through the unit you are if it helps."],
      },
      {
        q: "Are reviews anonymous?",
        a: [
          "You choose. Guests can post under a display name or as Anonymous Student. Signed-in students post under their username or as Anonymous Student. Your email address is never shown.",
        ],
      },
      {
        q: "Can I edit or delete my review?",
        a: ["Not from the site yet. If you need a review changed or removed, send us a message on the contact page with the unit and roughly when you posted it."],
      },
    ],
  },
  {
    title: "Scores",
    tone: "tone-amber",
    items: [
      {
        q: "How does the score out of 10 work?",
        a: [
          "Each review rates twelve parts of a unit from half a star to five stars. The unit's overall score is the average of those ratings across approved reviews, shown out of 10.",
          "Academics: Instructional Quality, Manageable Difficulty, Reasonable Workload, Assessment Fairness, Course Organisation and Support Availability.",
          "Experience: Enjoyment, Low Stress Levels, Value for Effort, Career Relevance, Learning Value and Satisfaction.",
        ],
      },
      {
        q: "Why twelve ratings instead of one?",
        a: [
          "People use a single score differently, and one bad assessment can drag it down. Twelve specific questions give a steadier overall score and show where a unit is strong or weak.",
        ],
      },
    ],
  },
  {
    title: "Study resources",
    tone: "tone-green",
    items: [
      {
        q: "What study resources can I share?",
        a: [
          "Your own notes, summaries, cheat sheets and practice answers as PDF, Word, PowerPoint, Excel, JPG or PNG files up to 20 MB, or a Google Drive link.",
          "Don't upload material you don't have the right to share, such as copyrighted textbooks or anything with personal information.",
        ],
      },
      {
        q: "Do I have to upload something to download?",
        a: ["No. Every approved resource is free to view and download, and uploading is always optional."],
      },
    ],
  },
  {
    title: "Accounts, Credits and saves",
    tone: "tone-teal",
    items: [
      {
        q: "Do I need an account?",
        a: [
          "No. Accounts are optional. Signing in with Google gives you a username, a home university, a list of your reviews, saved units and resources, and Credits.",
        ],
      },
      {
        q: "What are Credits?",
        a: [
          "You earn Credits when your approved reviews and resources are posted and when other students mark them helpful. They're mostly for fun and don't unlock anything.",
        ],
      },
      {
        q: "How do I save a unit?",
        a: ["Sign in, then use the bookmark on a unit card or the Save unit button on its page. Everything you save is under My saves."],
      },
    ],
  },
  {
    title: "Moderation and privacy",
    tone: "tone-red",
    items: [
      {
        q: "Are reviews and resources moderated?",
        a: [
          "Yes. Our team checks every review and resource before it goes public, following the Community Guidelines. Submissions that name people, include personal information or go off topic are rejected.",
        ],
      },
      {
        q: "How do I report a review or resource?",
        a: ["Use the contact page and choose Report a review or resource. Include the unit and a link to the review or file if you can."],
      },
      {
        q: "Do you use cookies?",
        a: [
          "We use essential cookies to keep you signed in, and analytics and advertising cookies to understand how the site is used and keep it free. The cookie banner lets you accept only essential cookies. The Privacy Policy has the details.",
        ],
      },
    ],
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: sections.flatMap((section) =>
    section.items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a.join(" ") },
    })),
  ),
};

export default function FAQPage() {
  return (
    <main data-format="guide" className="nd-page guide-page faq-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="guide-head">
        <h1>Frequently Asked Questions</h1>
        <p>Quick answers about reviews, scores, study resources and student accounts.</p>
      </header>

      {sections.map((section) => (
        <section key={section.title} className={`guide-callout ${section.tone}`} aria-label={section.title}>
          <h2>{section.title}</h2>
          <div className="faq-list">
            {section.items.map((item) => (
              <details key={item.q} className="faq-item">
                <summary>{item.q}</summary>
                {item.a.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </details>
            ))}
          </div>
        </section>
      ))}

      <section className="guide-card faq-more">
        <h2>Still have a question?</h2>
        <p>
          Read the <Link href="/guidelines">Community Guidelines</Link> and <Link href="/how-we-score">how we score</Link>,
          or send us a message.
        </p>
        <Link className="nd-primary" href="/contact">
          Contact us
        </Link>
      </section>

      <AdUnit slot={AD_SLOTS.displayHorizontal} className="mt-10" />
    </main>
  );
}
