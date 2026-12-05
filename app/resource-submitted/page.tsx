import SubmittedCard from "@/components/nightdesk/SubmittedCard";

// A thank-you screen: no reason for search engines to list it.
export const metadata = { title: "Resource submitted", robots: { index: false, follow: true } };

export default function ResourceSubmittedPage() {
  return (
    <SubmittedCard
      subtitle="Your Resource Has Been Submitted 🎉"
      firstStep={{ emoji: "📁", label: "Under Review" }}
      thanks={
        <>
          <strong>Thank you for contributing!</strong> Your resource will help future students access
          better study materials and prepare more effectively for their units.
        </>
      }
      note={{
        emoji: "🔍",
        title: "Moderation Check",
        text: "Our team will review your resource to ensure it meets community guidelines before it goes live.",
      }}
    />
  );
}
