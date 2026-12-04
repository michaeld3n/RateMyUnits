import Link from "next/link";
import { Award, BookOpenText, Check, Files, Share2 } from "lucide-react";
import type { ComponentType } from "react";
import { CreditsArt, FilesArt, ReviewsArt, ShareArt } from "./StoryArt";

type Story = {
  id: string;
  label: string;
  Icon: typeof Files;
  title: string;
  paragraphs: string[];
  points?: string[];
  Art: ComponentType;
  links: string[][];
};

const stories: Story[] = [
  {
    id: "study-resources",
    label: "Free study file sharing",
    Icon: Files,
    title: "Share your notes for free. Find the ones you need.",
    paragraphs: [
      "RateMyUnits is a free home for student study files. Upload the revision sheet you made for finals, your practice questions or your lab guide, and it stays with that unit for every student who takes it next.",
      "Looking for material? Open your unit’s resources page to browse approved notes, preview files in the browser and save the ones you want to My saves.",
    ],
    points: [
      "Free to upload and free to download",
      "No account needed: share as a guest or as Anonymous Student",
      "PDF, Word, PowerPoint and Excel up to 20 MB, or a Google Drive link",
      "Checked by our team before it goes live, and organised by unit",
    ],
    Art: FilesArt,
    links: [
      ["Share your notes", "/explore"],
      ["Sharing guidelines", "/guidelines"],
    ],
  },
  {
    id: "student-reviews",
    label: "Student reviews",
    Icon: BookOpenText,
    title: "What’s the unit like by week ten?",
    paragraphs: [
      "A handbook can tell you the prerequisites. A student who’s taken the unit can tell you when the assignments pile up, which tutorials helped and what they’d practise before the first lab.",
      "Read how students rated twelve parts of the experience, from workload to teaching clarity. Open a review for the details, or send a classmate a link to that exact review.",
      "Already taken the unit? Leave the advice you wish you’d had. Guest reviews are welcome, and you choose whether to use a display name or publish as Anonymous Student.",
    ],
    Art: ReviewsArt,
    links: [
      ["Find a unit to review", "/explore"],
      ["How ratings work", "/how-we-score"],
    ],
  },
  {
    id: "credits",
    label: "Credits",
    Icon: Award,
    title: "Get credit for the advice you give.",
    paragraphs: [
      "Sign in with Google before you post, and your reviews and study files start earning Credits: 5 for each approved review and 10 for each approved resource. Every time another student marks one as helpful, your total goes up.",
      "Your Credits show next to your name on every review you write, so the next person reading can tell you've helped people before. A helpful vote on a review is worth 1 Credit. On a study resource it's worth 2, because notes take longer to make.",
      "It's mostly for fun. Credits don't unlock anything. We might try leaderboards or giveaways one day, but not yet.",
    ],
    Art: CreditsArt,
    links: [
      ["Create a free account", "/account/create"],
      ["How Credits work", "/account/create#credits"],
    ],
  },
  {
    id: "share-reviews",
    label: "Share a review",
    Icon: Share2,
    title: "Friend asking about a unit? Send them the review.",
    paragraphs: [
      "Every review has its own link. Press Share review and your friend opens that exact review, scores and tips included, without scrolling through the whole unit page.",
      "Study files work the same way. When a classmate asks where you found those practice questions, send them the resource page.",
    ],
    Art: ShareArt,
    links: [
      ["Find a unit", "/explore"],
      ["Read the latest reviews", "/#student-activity"],
    ],
  },
];

export default function HomeContributions() {
  return (
    <div className="home-stories">
      {stories.map(
        ({ id, label, Icon, title, paragraphs, points, Art, links }) => (
          <section className="home-story" aria-labelledby={id} key={id}>
            <div className="story-image has-art">
              <Art />
            </div>
            <div className="story-text">
              <p className="story-topic">
                <Icon size={19} aria-hidden="true" />
                {label}
              </p>
              <h2 id={id}>{title}</h2>
              {paragraphs.map((p) => (
                <p key={p}>{p}</p>
              ))}
              {points && (
                <ul className="story-points">
                  {points.map((point) => (
                    <li key={point}>
                      <Check size={17} aria-hidden="true" />
                      {point}
                    </li>
                  ))}
                </ul>
              )}
              <div className="story-links">
                {links.map(([text, url]) => (
                  <Link key={text} href={url}>
                    {text}
                  </Link>
                ))}
              </div>
            </div>
          </section>
        ),
      )}
    </div>
  );
}
