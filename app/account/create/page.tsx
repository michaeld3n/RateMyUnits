import type { Metadata } from "next";
import Link from "next/link";
import { Award, BookOpen, Bookmark, FilePlus2, GraduationCap, MessageSquarePlus } from "lucide-react";
import GoogleAccountButton from "@/components/nightdesk/GoogleAccountButton";
import { isAccountReturnPath } from "@/lib/account-navigation";

export const metadata: Metadata = { title: "Create a student account" };

const BENEFITS = [
  {
    Icon: GraduationCap,
    title: "My Uni",
    text: "Jump straight to your university’s units from anywhere on the site. Add extra universities if you’ve transferred or studied on exchange.",
  },
  {
    Icon: BookOpen,
    title: "My reviews",
    text: "Every review you write while signed in is kept in one place, so you can find it again and share the link.",
  },
  {
    Icon: Bookmark,
    title: "My saves",
    text: "Save units you’re considering and study resources you want to come back to, on any device you sign in on.",
  },
  {
    Icon: Award,
    title: "Credits",
    text: "Build a public Credits score as other students find your reviews and resources helpful. It’s shown next to your reviews.",
  },
];

export default async function CreateAccount({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const { next } = await searchParams;
  const dest =
    typeof next === "string" && isAccountReturnPath(next) ? next : "/account";
  return (
    <main className="join-page">
      <section className="join-intro">
        <div>
          <h1>Create your student account</h1>
          <p>
            A free account lets you keep your reviews, saves and university in one
            place, and earn Credits when other students find your contributions
            helpful.
          </p>
          <GoogleAccountButton next={dest} />
          <small>
            One click with Google, for new and returning students. Your email stays
            private.
          </small>
        </div>
        <div
          className="join-photo"
          role="img"
          aria-label="Sunlit arches in a university courtyard"
        />
      </section>

      <aside className="join-optional" aria-labelledby="optional-title">
        <div>
          <h2 id="optional-title">An account is optional</h2>
          <p>
            You don’t need an account to write a review or share a study resource.
            Anyone can contribute, and every submission is checked by our team
            before it goes live.
          </p>
        </div>
        <div className="join-optional-actions">
          <Link href="/explore">
            <MessageSquarePlus aria-hidden="true" size={17} /> Write a review
          </Link>
          <Link href="/explore">
            <FilePlus2 aria-hidden="true" size={17} /> Share a resource
          </Link>
        </div>
      </aside>

      <section aria-labelledby="benefits-title">
        <h2 id="benefits-title" className="join-heading">What you get with an account</h2>
        <div className="join-library">
          {BENEFITS.map(({ Icon, title, text }) => (
            <article key={title}>
              <Icon aria-hidden="true" />
              <h3>{title}</h3>
              <p>{text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="join-credits" id="credits" aria-labelledby="credits-title">
        <h2 id="credits-title">What are Credits?</h2>
        <p>
          Credits show how helpful your contributions have been to other students.
          When someone marks one of your approved reviews or study resources as
          helpful, you earn Credits. Your total appears next to the reviews you
          write, so students can tell at a glance which reviewers have a track
          record of useful advice.
        </p>
        <h3>How you earn them</h3>
        <dl>
          <div>
            <dt>Unit reviews</dt>
            <dd>+5 when approved · +1 per helpful vote · −0.5 per unhelpful vote</dd>
          </div>
          <div>
            <dt>Study resources</dt>
            <dd>+10 when approved · +2 per helpful vote · −1 per unhelpful vote</dd>
          </div>
        </dl>
        <p>
          Resources count for more because they take more work to make. For
          example, an approved review with four helpful votes and one unhelpful
          vote earns 8.5 Credits. An approved resource with two helpful votes
          earns 14 more, for a total of 22.5. Only contributions made while signed in count, and your total can go
          below zero.
        </p>
        <p>
          On a review you post as Anonymous Student, we show only a rounded band,
          such as 25+ Credits, so it can’t be matched to your username.
        </p>
        <p>
          <strong>Credits are mostly for fun.</strong> They don’t unlock anything,
          and you never need them to read reviews or download resources. We might
          add leaderboards or giveaways one day, but nothing is planned yet.
        </p>
      </section>
    </main>
  );
}
