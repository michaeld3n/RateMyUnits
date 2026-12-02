'use client';

export default function HowWeScorePage() {
  const academicCategories = [
    {
      name: "Lecturer",
      icon: "👨‍🏫",
      description: "How effective was the lecturer?"
    },
    {
      name: "Difficulty of Unit",
      icon: "🎯",
      description: "How challenging was the content?"
    },
    {
      name: "Workload",
      icon: "📊",
      description: "How heavy was the workload?"
    },
    {
      name: "Ease of Grading",
      icon: "⚖️",
      description: "How fair and transparent was the grading?"
    },
    {
      name: "Teaching Quality",
      icon: "📚",
      description: "How well was the material taught?"
    },
    {
      name: "Support Availability",
      icon: "🤝",
      description: "How accessible was help when needed?"
    }
  ];

  const studentExperienceCategories = [
    {
      name: "Enjoyment",
      icon: "😊",
      description: "How enjoyable was this unit?"
    },
    {
      name: "Stress Levels",
      icon: "😰",
      description: "How stressful was this unit?"
    },
    {
      name: "Value for Effort",
      icon: "💎",
      description: "Was the effort worth the reward?"
    },
    {
      name: "Career Relevance",
      icon: "💼",
      description: "How useful is this unit in real-world applications?"
    },
    {
      name: "Learning Value",
      icon: "🧠",
      description: "How much did you learn from this unit?"
    },
    {
      name: "Overall Satisfaction",
      icon: "✨",
      description: "How satisfied were you overall?"
    }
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
          All ratings use a 1-5 star scale, where:
        </p>
        <ul>
          <li><strong>1 star</strong> = Poor</li>
          <li><strong>2 stars</strong> = Below Average</li>
          <li><strong>3 stars</strong> = Average</li>
          <li><strong>4 stars</strong> = Good</li>
          <li><strong>5 stars</strong> = Excellent</li>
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
          [3, 4, 2, 4, 3, 5, 3, 4, 3, 4], the displayed workload score would be 3.5 stars.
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
