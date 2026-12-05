import SubmittedCard from "@/components/nightdesk/SubmittedCard";
import ReviewCopyNote from "@/components/nightdesk/ReviewCopyNote";

// A thank-you screen: no reason for search engines to list it.
export const metadata = { title: "Review submitted", robots: { index: false, follow: true } };

export default function ReviewSubmittedPage() {
  return (
    <SubmittedCard
      subtitle="Your Review Has Been Submitted 🎉"
      firstStep={{ emoji: "📝", label: "Under Review" }}
      thanks={
        <>
          <strong>Thank you for contributing!</strong> Your insights will help future students make
          informed decisions and better prepare for their units.
        </>
      }
      note={<ReviewCopyNote />}
    />
  );
}
