// Themed illustrations for the home page story sections. Colours come from CSS classes
// (app/nightdesk.css, .story-art) so they follow light and dark mode.
type ArtProps = { className?: string };

const Stars = ({ x, y, filled, size = 11 }: { x: number; y: number; filled: number; size?: number }) => (
  <g>
    {Array.from({ length: 10 }, (_, i) => (
      <path
        key={i}
        className={i < filled ? "art-star" : "art-star-empty"}
        transform={`translate(${x + i * (size + 3)} ${y}) scale(${size / 24})`}
        d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.6 7L12 17.3 5.8 20.9l1.6-7L2 9.2l7.1-.6z"
      />
    ))}
  </g>
);

export function FilesArt({ className }: ArtProps) {
  return (
    <svg className={`story-art ${className ?? ""}`} viewBox="0 0 600 380" role="img" aria-label="Study files being shared to a unit page">
      <circle className="art-glow" cx="455" cy="95" r="120" />
      {/* Unit page the files land on */}
      <rect className="art-card" x="330" y="70" width="210" height="250" rx="18" />
      <rect className="art-chip" x="352" y="92" width="86" height="24" rx="12" />
      <text className="art-chip-text" x="395" y="108" textAnchor="middle">BUSS1030</text>
      <text className="art-heading" x="352" y="146">Study resources</text>
      {[0, 1, 2].map((i) => (
        <g key={i} transform={`translate(352 ${166 + i * 46})`}>
          <rect className="art-row" width="166" height="36" rx="9" />
          <rect className={`art-tag art-tag-${i}`} x="10" y="9" width="34" height="18" rx="5" />
          <text className="art-tag-text" x="27" y="22" textAnchor="middle">{["PDF", "DOC", "PPT"][i]}</text>
          <rect className="art-line" x="54" y="11" width={[82, 64, 74][i]} height="6" rx="3" />
          <rect className="art-line-soft" x="54" y="22" width={[48, 60, 40][i]} height="5" rx="2.5" />
        </g>
      ))}
      {/* Files on the way up */}
      <path className="art-arrow" d="M236 250 C 270 250, 288 210, 318 196" />
      <path className="art-arrow-head" d="M312 186 l12 8 -13 6" />
      {[
        { x: 70, y: 170, r: -8, tag: "PDF", t: 0 },
        { x: 118, y: 150, r: 4, tag: "DOC", t: 1 },
        { x: 160, y: 182, r: 10, tag: "PPT", t: 2 },
      ].map((f) => (
        <g key={f.tag} transform={`translate(${f.x} ${f.y}) rotate(${f.r})`}>
          <path className="art-file" d="M0 0 h64 l20 20 v92 a8 8 0 0 1 -8 8 h-76 a8 8 0 0 1 -8 -8 v-104 a8 8 0 0 1 8 -8z" />
          <path className="art-file-fold" d="M64 0 v20 h20z" />
          <rect className={`art-tag art-tag-${f.t}`} x="10" y="34" width="38" height="20" rx="5" />
          <text className="art-tag-text" x="29" y="48" textAnchor="middle">{f.tag}</text>
          <rect className="art-line" x="10" y="66" width="58" height="6" rx="3" />
          <rect className="art-line-soft" x="10" y="80" width="46" height="5" rx="2.5" />
          <rect className="art-line-soft" x="10" y="92" width="52" height="5" rx="2.5" />
        </g>
      ))}
      <g transform="translate(70 300)">
        <rect className="art-pill" width="104" height="32" rx="16" />
        <text className="art-pill-text" x="52" y="21" textAnchor="middle">Free · 20 MB</text>
      </g>
    </svg>
  );
}

export function ReviewsArt({ className }: ArtProps) {
  return (
    <svg className={`story-art ${className ?? ""}`} viewBox="0 0 600 380" role="img" aria-label="Student review cards with scores out of ten">
      <circle className="art-glow" cx="150" cy="300" r="130" />
      {[
        { x: 60, y: 60, score: "8.0", stars: 8, name: "Engineering student", w: [190, 150, 170] },
        { x: 250, y: 150, score: "6.5", stars: 6, name: "Anonymous Student", w: [170, 190, 120] },
      ].map((c, i) => (
        <g key={i} transform={`translate(${c.x} ${c.y})`}>
          <rect className="art-card" width="290" height="172" rx="18" />
          <text className="art-score" x="22" y="40">{c.score}</text>
          <text className="art-score-of" x="70" y="40">/ 10</text>
          <Stars x={110} y={26} filled={c.stars} />
          <text className="art-muted" x="22" y="64">{c.name} · Semester 1</text>
          {c.w.map((w, j) => (
            <rect key={j} className={j ? "art-line-soft" : "art-line"} x="22" y={84 + j * 16} width={w} height="7" rx="3.5" />
          ))}
          <g transform="translate(22 138)">
            <rect className="art-thumb" width="58" height="22" rx="11" />
            <text className="art-thumb-text" x="29" y="15" textAnchor="middle">👍 {i ? 4 : 12}</text>
          </g>
        </g>
      ))}
      {/* Category bars */}
      <g transform="translate(410 44)">
        {["Workload", "Teaching", "Support"].map((label, i) => (
          <g key={label} transform={`translate(0 ${i * 30})`}>
            <text className="art-muted" x="0" y="10">{label}</text>
            <rect className="art-bar-bg" x="0" y="16" width="130" height="7" rx="3.5" />
            <rect className={`art-bar art-bar-${i}`} x="0" y="16" width={[92, 116, 70][i]} height="7" rx="3.5" />
          </g>
        ))}
      </g>
    </svg>
  );
}

export function CreditsArt({ className }: ArtProps) {
  return (
    <svg className={`story-art ${className ?? ""}`} viewBox="0 0 600 380" role="img" aria-label="A student's Credits going up as their reviews are marked helpful">
      <circle className="art-glow" cx="460" cy="290" r="130" />
      {/* Profile card */}
      <g transform="translate(60 70)">
        <rect className="art-card" width="250" height="140" rx="18" />
        <circle className="art-avatar" cx="44" cy="50" r="24" />
        <text className="art-avatar-text" x="44" y="58" textAnchor="middle">Y</text>
        <text className="art-heading" x="80" y="46">your_name</text>
        <text className="art-muted" x="80" y="66">University of Sydney</text>
        <rect className="art-pill" x="20" y="92" width="120" height="30" rx="15" />
        <text className="art-pill-text" x="80" y="112" textAnchor="middle">34.5 Credits</text>
      </g>
      {/* Helpful votes arriving */}
      {[
        { x: 340, y: 70, t: "+1  review marked helpful" },
        { x: 360, y: 118, t: "+2  notes marked helpful" },
        { x: 330, y: 166, t: "+1  review marked helpful" },
      ].map((v, i) => (
        <g key={i} transform={`translate(${v.x} ${v.y})`}>
          <rect className="art-toast" width="210" height="34" rx="17" />
          <text className="art-toast-text" x="18" y="22">{v.t}</text>
        </g>
      ))}
      {/* Rising bars */}
      <g transform="translate(70 250)">
        <line className="art-axis" x1="0" y1="90" x2="250" y2="90" />
        {[18, 30, 26, 44, 58, 72].map((h, i) => (
          <rect key={i} className={`art-bar ${i === 5 ? "art-bar-0" : "art-bar-1"}`} x={i * 40 + 6} y={90 - h} width="24" height={h} rx="5" />
        ))}
      </g>
    </svg>
  );
}

export function ShareArt({ className }: ArtProps) {
  return (
    <svg className={`story-art ${className ?? ""}`} viewBox="0 0 600 380" role="img" aria-label="A link to one review sent in a chat">
      <circle className="art-glow" cx="150" cy="110" r="120" />
      {/* Phone */}
      <rect className="art-phone" x="190" y="24" width="220" height="340" rx="30" />
      <rect className="art-screen" x="202" y="44" width="196" height="304" rx="20" />
      <g transform="translate(216 56)">
        <rect className="art-bubble-in" width="170" height="50" rx="18" />
        <text className="art-bubble-in-text" x="14" y="21">how are you prepping for</text>
        <text className="art-bubble-in-text" x="14" y="38">ELEC2104 this sem?</text>
      </g>
      <g transform="translate(236 116)">
        <rect className="art-bubble-out" width="148" height="34" rx="16" />
        <text className="art-bubble-out-text" x="14" y="22">read this review</text>
      </g>
      {/* Link preview card */}
      <g transform="translate(220 162)">
        <rect className="art-card" width="164" height="128" rx="14" />
        <rect className="art-chip" x="12" y="12" width="70" height="20" rx="10" />
        <text className="art-chip-text" x="47" y="26" textAnchor="middle">ELEC2104</text>
        <text className="art-score" x="12" y="62">7.7</text>
        <text className="art-score-of" x="56" y="62">/ 10</text>
        <Stars x={12} y={72} filled={8} size={9} />
        <rect className="art-line-soft" x="12" y="96" width="132" height="6" rx="3" />
        <rect className="art-line-soft" x="12" y="108" width="100" height="6" rx="3" />
      </g>
      <g transform="translate(216 304)">
        <rect className="art-bubble-in" width="96" height="30" rx="15" />
        <text className="art-bubble-in-text" x="14" y="20">thanks!! 🙏</text>
      </g>
    </svg>
  );
}
