import SubmittedCard from "@/components/nightdesk/SubmittedCard";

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
