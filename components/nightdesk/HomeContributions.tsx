import Image from "next/image";
import Link from "next/link";
import { BookOpenText, Files, MapPin } from "lucide-react";

const stories = [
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
    id: "study-resources",
    label: "Free resource sharing",
    Icon: Files,
    title: "Your notes could be someone’s starting point.",
    paragraphs: [
      "That revision sheet you made for finals, a set of practice questions you wrote, or your guide to a tricky practical can help the next group of students taking the same unit.",
      "RateMyUnits hosts student study files for free. Open the unit’s resources page to upload your own file up to 20 MB or share a Google Drive link. Once approved, it sits with the unit so future students can find it.",
      "Looking for material? Browse the approved uploads for your unit and open a preview or follow the resource link.",
    ],
    photo: "/images/universities/img-17.jpg",
    alt: "Outdoor study spaces on a green campus lawn",
    links: [
      ["Find resources for your unit", "/explore"],
      ["Sharing guidelines", "/guidelines"],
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
        ({ id, label, Icon, title, paragraphs, photo, alt, links }) => (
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
