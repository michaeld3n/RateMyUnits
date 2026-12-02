import SubmittedCard from "@/components/nightdesk/SubmittedCard";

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
        text: "If you requested a copy, check your inbox (and spam folder) for your review details and raffle code!",
      }}
    />
  );
}
