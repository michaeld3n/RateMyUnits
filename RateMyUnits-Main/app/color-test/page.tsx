'use client';

export default function ColorTest() {
  const getRatingColor = (rating: number) => {
    // Smooth red to green spectrum based on rating (0-10 scale)
    // 0 = red (255, 0, 0), 5 = yellow (255, 255, 0), 10 = green (0, 255, 0)
    const normalized = Math.max(0, Math.min(10, rating)) / 10; // Normalize to 0-1
    
    let r, g;
    if (normalized <= 0.5) {
      // Red to yellow (0-5 rating)
      r = 255;
      g = Math.round(normalized * 2 * 255);
    } else {
      // Yellow to green (5-10 rating)
      r = Math.round((1 - (normalized - 0.5) * 2) * 255);
      g = 255;
    }
    
    return `rgb(${r}, ${g}, 0)`;
  };

  // Generate all ratings from 0.0 to 10.0 in 0.1 increments
  const ratings = [];
  for (let i = 0; i <= 100; i++) {
    ratings.push(i / 10);
  }

  return (
    <div className="min-h-screen bg-gray-900 p-8">
      <h1 className="text-3xl font-bold text-white mb-8">Rating Color Gradient (0.0 - 10.0)</h1>
      
      <div className="grid grid-cols-10 gap-4">
        {ratings.map((rating) => (
          <div
            key={rating}
            className="flex flex-col items-center p-4 bg-gray-800 rounded-lg"
          >
            <span className="text-3xl mb-2" style={{ color: getRatingColor(rating) }}>★</span>
            <span className="text-xl font-bold mb-1" style={{ color: getRatingColor(rating) }}>
              {rating.toFixed(1)}
            </span>
            <span className="text-xs text-gray-400">
              {getRatingColor(rating)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-12 mb-8">
        <h2 className="text-2xl font-bold text-white mb-4">Continuous Gradient Bar</h2>
        <div className="h-24 rounded-lg" style={{
          background: 'linear-gradient(to right, rgb(255, 0, 0), rgb(255, 255, 0) 50%, rgb(0, 255, 0))'
        }}>
          <div className="flex justify-between items-end h-full pb-2 px-4">
            <span className="text-white font-bold">0.0</span>
            <span className="text-white font-bold">5.0</span>
            <span className="text-white font-bold">10.0</span>
          </div>
        </div>
      </div>
    </div>
  );
}
