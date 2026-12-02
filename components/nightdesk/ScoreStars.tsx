import { Star } from "lucide-react";

type ScoreStarsProps = { rating: number; showStars?: boolean };

export default function ScoreStars({
  rating,
  showStars = true,
}: ScoreStarsProps) {
  // The API stores five-point means. Use the same rounded score for glyphs and text.
  const score = Math.round(Math.min(10, Math.max(0, rating * 2)) * 10) / 10;
  return (
    <span className="score-stars">
      {showStars && (
        <span
          className="rating-glyphs"
          aria-hidden="true"
          style={{ color: `hsl(${score * 12} 75% 53%)` }}
        >
          {Array.from({ length: 10 }, (_, i) => {
            const fraction = Math.min(1, Math.max(0, score - i));
            return (
              <span key={i} className="rating-glyph">
                <Star className="empty-star" />
                {fraction > 0 && (
                  <Star
                    className="filled-star"
                    style={{
                      clipPath: `inset(0 ${(1 - fraction) * 100}% 0 0)`,
                    }}
                  />
                )}
              </span>
            );
          })}
        </span>
      )}
      <span>
        {score.toFixed(1)} <small>/ 10</small>
      </span>
    </span>
  );
}
