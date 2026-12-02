import { campusPhotos } from "@/lib/campus-photos";

export default function CampusPhoto({
  slug,
  name,
}: {
  slug: string;
  name: string;
}) {
  return (
    <div className="campus-photo">
      <img className="campus-landscape" src={campusPhotos[slug]} alt="" />
      <img
        className="campus-logo"
        src={`/images/universities/${slug}-logo.webp`}
        alt={name + " logo"}
      />
    </div>
  );
}
