const fs = require('fs');

// Read the degree page file
const degreePageContent = fs.readFileSync('app/university/[slug]/degree/[degreeSlug]/page.tsx', 'utf8');

// Extract all units using regex
const unitPattern = /\{\s*id:\s*'([^']+)',\s*code:\s*'([^']+)',\s*name:\s*'([^']+)',\s*level:\s*'([^']+)',\s*faculty:\s*'([^']+)',[\s\S]*?majors:\s*\[([^\]]*)\]/g;

const units = [];
let match;
while ((match = unitPattern.exec(degreePageContent)) !== null) {
  const [, id, code, name, level, faculty, majorsStr] = match;
  units.push({ id, code, name, level, faculty });
}

console.log(`Found ${units.length} units`);
console.log('First 10 units:');
units.slice(0, 10).forEach(u => console.log(`  ${u.code}: ${u.name}`));
console.log('Last 10 units:');
units.slice(-10).forEach(u => console.log(`  ${u.code}: ${u.name}`));
