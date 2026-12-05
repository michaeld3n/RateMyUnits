import SubmittedCard from "@/components/nightdesk/SubmittedCard";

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
      note={{
        emoji: "📧",
        title: "Check Your Email",
        text: "If you requested a copy, check your inbox (and spam folder) for your review details and review code.",
      }}
    />
  );
}
