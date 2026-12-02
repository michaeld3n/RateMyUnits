import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Bookmark, GraduationCap } from "lucide-react";
import GoogleAccountButton from "@/components/nightdesk/GoogleAccountButton";
import { isAccountReturnPath } from "@/lib/account-navigation";

export const metadata: Metadata = { title: "Create a student account" };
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
            Choose your university, keep track of your reviews and save study
            resources and units for later.
          </p>
          <GoogleAccountButton next={dest} />
          <small>
            New and returning students use the same Google sign-in. Your email
            stays private.
          </small>
        </div>
        <div
          className="join-photo"
          role="img"
          aria-label="Sunlit arches in a university courtyard"
        />
      </section>
      <section className="join-library" aria-label="Your account features">
        <article>
          <GraduationCap aria-hidden="true" />
          <h2>My Uni</h2>
          <p>
            Go straight to your campus. You can change your university in
            account settings.
          </p>
        </article>
        <article>
          <BookOpen aria-hidden="true" />
          <h2>My reviews</h2>
          <p>
            Revisit reviews you wrote while signed in, including the ones you
            published as Anonymous Student.
          </p>
        </article>
        <article>
          <Bookmark aria-hidden="true" />
          <h2>My saves</h2>
          <p>
            Save a unit or an individual study resource and find it again from any
            device you sign in on.
          </p>
        </article>
      </section>
      <section className="join-credits" id="credits">
        <h2>How Credits work</h2>
        <p>
          Credits reflect votes on the approved reviews and study resources you
          contribute while signed in. Your Credits appear next to your reviews so
          other students can see how helpful your contributions have been. On a
          review you post as Anonymous Student we only show a rounded band, such
          as 25+ Credits, so it can’t be matched to your username.
        </p>
        <dl>
          <div>
            <dt>Unit reviews</dt>
            <dd>+1 per helpful vote · −0.5 per unhelpful vote</dd>
          </div>
          <div>
            <dt>Study resources</dt>
            <dd>+2 per helpful vote · −1 per unhelpful vote</dd>
          </div>
        </dl>
        <p>
          For example, a review with four helpful votes and one unhelpful vote
          earns 3.5 Credits. A resource with two helpful votes earns 4 more,
          bringing your total to 7.5. Your total can go below zero.
        </p>
      </section>
      <p>
        You can also <Link href="/explore">explore universities</Link> and write
        a review or share a study resource as a guest.
      </p>
    </main>
  );
}
