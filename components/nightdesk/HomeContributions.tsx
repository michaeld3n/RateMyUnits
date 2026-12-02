import Image from "next/image";
import Link from "next/link";
import { BookOpenText, Check, Files, MapPin } from "lucide-react";

type Story = {
  id: string;
  label: string;
  Icon: typeof Files;
  title: string;
  paragraphs: string[];
  points?: string[];
  photo: string;
  alt: string;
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
    photo: "/images/universities/img-17.jpg",
    alt: "Outdoor study spaces on a green campus lawn",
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
    photo: "/images/universities/img-1.jpg",
    alt: "Sunlight on the stone arches of a university courtyard",
    links: [
      ["Find a unit to review", "/explore?view=universities"],
      ["How ratings work", "/how-we-score"],
    ],
  },
  {
    id: "campus-discovery",
    label: "Campus discovery",
    Icon: MapPin,
    title: "Start at your university. Follow your interests.",
    paragraphs: [
      "Explore campuses in Australia and New Zealand, then move from a degree to its majors and units. If you already have a unit code or subject in mind, use catalogue search to go straight there.",
      "Planning electives with a friend? Open the unit page together to compare student experiences and see which study resources are already available.",
    ],
    photo: "/images/universities/img-11.jpg",
    alt: "An aerial view across Sydney Harbour",
    links: [
      ["Explore universities", "/explore"],
      ["Browse regions", "/explore?view=regions"],
    ],
  },
];

export default function HomeContributions() {
  return (
    <div className="home-stories">
      {stories.map(
        ({ id, label, Icon, title, paragraphs, points, photo, alt, links }) => (
          <section className="home-story" aria-labelledby={id} key={id}>
            <div className="story-image">
              <Image
                src={photo}
                alt={alt}
                fill
                sizes="(max-width: 850px) 100vw, 46vw"
              />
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
                  <Link key={url} href={url}>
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
