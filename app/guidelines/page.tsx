export const metadata = {
  title: 'Community Guidelines',
  description: 'What is allowed in reviews and shared study resources on RateMyUnits.',
  alternates: { canonical: '/guidelines' },
};

export default function GuidelinesPage() {
  return (
    <main data-format="guide" className="nd-page guide-page">
      <header className="guide-head">
        <h1>Content/Moderation Policy</h1>
        <p>
          RateMyUnits helps students choose better. To keep it fair and legal, please follow these rules.
        </p>
      </header>

      <section className="guide-card">
        <h2>Our Guidelines</h2>
        <ol className="guide-numbered">
          <li>
            <strong>Focus on the unit, not people.</strong> Discuss materials, assessments, workload, difficulty, and support. Do not name or attack staff or students.
          </li>
          <li>
            <strong>Be specific and constructive.</strong> Give examples (e.g., &quot;Weekly quizzes aligned with lectures&quot;).
          </li>
          <li>
            <strong>No personal information (PII).</strong> Never include names, emails, IDs, phone numbers, or screenshots with PII.
          </li>
          <li>
            <strong>No hate, harassment, or threats.</strong> Content targeting protected categories or inciting harm is removed.
          </li>
          <li>
            <strong>Truthful and fair.</strong> Don&apos;t present rumours as facts; avoid defamatory language.
          </li>
          <li>
            <strong>Original content only.</strong> Don&apos;t paste copyrighted/private material.
          </li>
          <li>
            <strong>One experience per review.</strong> No duplicates or brigading.
          </li>
          <li>
            <strong>Moderation & takedowns.</strong> We may redact, reject, or remove content. You can flag a review for review.
          </li>
        </ol>
      </section>

      <div className="guide-pair">
        <section className="guide-callout tone-green">
          <h2>What belongs in a good review</h2>
          <ul>
            <li>Workload (hours/week) and assessment structure</li>
            <li>Clarity of materials and alignment of lectures/exams</li>
            <li>Availability of support/resources (labs, forums, consults)</li>
            <li>What you&apos;d do differently next time</li>
          </ul>
        </section>
        <section className="guide-callout tone-red">
          <h2>What doesn&apos;t belong</h2>
          <ul>
            <li>Names or identifying details of staff/students</li>
            <li>Accusations about individuals or off-topic rants</li>
            <li>Private documents, chats, or links with PII</li>
          </ul>
        </section>
      </div>

      <section className="guide-callout tone-purple">
        <h2><span className="guide-emoji" aria-hidden="true">🛡️</span> Review Process & Moderation</h2>
        <p>
          All reviews submitted to RateMyUnits go through a moderation process before being published. Our team reviews each submission to ensure it meets our community guidelines.
        </p>
        <p>
          <strong>Reviews that violate these guidelines will be rejected.</strong> This includes reviews that name individuals, contain personal information, include hateful content, or fail to focus on the unit itself.
        </p>
        <p>
          We aim to keep RateMyUnits a safe, helpful, and legal platform for students. Thank you for helping us maintain a respectful community!
        </p>
      </section>
    </main>
  );
}
