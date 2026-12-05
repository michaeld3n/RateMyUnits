'use client';

export default function HowWeScorePage() {
  // Same names and questions as the review form (ReviewPageClient) and unit pages.
  const academicCategories = [
    { name: "Instructional Quality", icon: "👨‍🏫", description: "How effective was the teaching and instruction?" },
    { name: "Manageable Difficulty", icon: "🎯", description: "How manageable was the difficulty level?" },
    { name: "Reasonable Workload", icon: "📊", description: "How reasonable was the workload?" },
    { name: "Assessment Fairness", icon: "⚖️", description: "How fair and transparent was the assessment?" },
    { name: "Course Organisation", icon: "🗂️", description: "How well organised was the unit?" },
    { name: "Support Availability", icon: "🤝", description: "How available was support when needed?" },
  ];

  const studentExperienceCategories = [
    { name: "Enjoyment", icon: "😊", description: "How enjoyable was this unit?" },
    { name: "Low Stress Levels", icon: "😌", description: "How manageable were the stress levels?" },
    { name: "Value for Effort", icon: "💎", description: "How worthwhile was the effort invested?" },
    { name: "Career Relevance", icon: "💼", description: "How relevant is this to your career?" },
    { name: "Learning Value", icon: "🧠", description: "How much did you learn?" },
    { name: "Satisfaction", icon: "✨", description: "How satisfied were you with the overall experience?" },
  ];

  const Category = ({ category }: { category: { name: string; icon: string; description: string } }) => (
    <div className="guide-item">
      <span className="guide-emoji" aria-hidden="true">{category.icon}</span>
      <div>
        <h4>{category.name}</h4>
        <p>{category.description}</p>
      </div>
    </div>
  );

  return (
    <main data-format="guide" className="nd-page guide-page">
      <header className="guide-head">
        <h1>How We Score Units</h1>
        <p>
          Our scoring system is designed to give you a comprehensive, honest view of each unit based on real student experiences.
        </p>
      </header>

      <section className="guide-card">
        <h2><span className="guide-emoji" aria-hidden="true">⭐</span> The Basics</h2>
        <p>
          Each review consists of <strong>twelve individual ratings</strong> across different categories. 
          Every rating is out of 10. You rate with five stars, and each half star is worth one point:
        </p>
        <ul>
          <li><strong>2/10</strong> (1 star) = Poor</li>
          <li><strong>4/10</strong> (2 stars) = Below Average</li>
          <li><strong>6/10</strong> (3 stars) = Average</li>
          <li><strong>8/10</strong> (4 stars) = Good</li>
          <li><strong>10/10</strong> (5 stars) = Excellent</li>
        </ul>
        <p>
          These twelve ratings are then <strong>aggregated to create an overall score</strong> for the unit.
        </p>
      </section>

      <h2 className="guide-section-title">The Twelve Categories</h2>
      <section className="guide-card guide-group tone-blue">
        <h3 className="guide-tone-title" style={{ fontSize: 20, fontWeight: 680, marginBottom: 12 }}>Academics (6 categories)</h3>
        <div className="guide-grid">
          {academicCategories.map((category) => <Category key={category.name} category={category} />)}
        </div>
      </section>
      <section className="guide-card guide-group tone-purple">
        <h3 className="guide-tone-title" style={{ fontSize: 20, fontWeight: 680, marginBottom: 12 }}>Student Experience (6 categories)</h3>
        <div className="guide-grid">
          {studentExperienceCategories.map((category) => <Category key={category.name} category={category} />)}
        </div>
      </section>

      <section className="guide-callout tone-blue">
        <h2><span className="guide-emoji" aria-hidden="true">🎖️</span> Overall Score</h2>
        <p>
          The overall score is <strong>automatically calculated</strong> by aggregating the twelve category ratings. 
          This provides a comprehensive, data-driven assessment of the unit based on multiple dimensions of the 
          student experience, rather than a single subjective rating. The aggregation ensures that all aspects 
          of the unit are fairly represented in the final score.
        </p>
      </section>

      <section className="guide-card">
        <h2><span className="guide-emoji" aria-hidden="true">📐</span> Unit Score Calculation</h2>
        <p>
          Each unit&apos;s displayed scores are <strong>simple averages</strong> of all approved reviews:
        </p>
        <ul>
          <li>Each category score = average of that category across all approved reviews</li>
          <li>Overall score = average of all the aggregated scores from approved reviews</li>
          <li>Only reviews that have passed moderation are included in the averages</li>
        </ul>
        <p>
          <strong>Example:</strong> If a unit has 10 approved reviews with workload ratings of 
          [6, 8, 4, 8, 6, 10, 6, 8, 6, 8] out of 10, the displayed workload score would be 7.0/10.
        </p>
      </section>

      <section className="guide-callout tone-green">
        <h2><span className="guide-emoji" aria-hidden="true">✅</span> Review Moderation</h2>
        <p>
          All reviews are moderated before publication to ensure they follow our community guidelines. 
          We check for spam, inappropriate content, and adherence to our standards. This ensures that 
          only genuine, helpful reviews contribute to unit scores.
        </p>
      </section>
    </main>
  );
}
