import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import type { ReactNode } from "react";

// Shared confirmation card for /review-submitted and /resource-submitted.
export default function SubmittedCard({
  subtitle,
  firstStep,
  thanks,
  note,
}: {
  subtitle: string;
  firstStep: { emoji: string; label: string };
  thanks: ReactNode;
  /** A fixed note, or a component that decides its own note (and may render nothing). */
  note?: { emoji: string; title: string; text: string } | ReactNode;
}) {
  const steps = [
    { ...firstStep, tone: "tone-blue" },
    { emoji: "⏰", label: "0-24 Hours", tone: "tone-purple" },
    { emoji: "✨", label: "Published Soon", tone: "tone-green" },
  ];
  return (
    <main className="nd-page done-page">
      <section className="done-card" aria-labelledby="done-title">
        <div className="done-icon" aria-hidden="true">
          <Check strokeWidth={3} />
        </div>
        <h1 id="done-title">Thank You!</h1>
        <p className="done-subtitle">{subtitle}</p>

        <ol className="done-steps" aria-label="What happens next">
          {steps.map((step) => (
            <li key={step.label} className={step.tone}>
              <span aria-hidden="true">{step.emoji}</span>
              <strong>{step.label}</strong>
            </li>
          ))}
        </ol>

        <div className="done-message">
          <p>{thanks}</p>
          {note && typeof note === "object" && "title" in note ? (
            <div className="done-note tone-blue">
              <span aria-hidden="true">{note.emoji}</span>
              <div>
                <strong>{note.title}</strong>
                <p>{note.text}</p>
              </div>
            </div>
          ) : (
            note
          )}
        </div>

        <div className="done-actions">
          <Link className="nd-primary" href="/universities">
            Browse Universities <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link className="done-secondary" href="/">
            <ArrowLeft size={16} aria-hidden="true" /> Back to Home
          </Link>
        </div>
      </section>
    </main>
  );
}
