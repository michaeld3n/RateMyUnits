const fs = require('fs');

// Read the degree page file  
const degreePageContent = fs.readFileSync('app/university/[slug]/degree/[degreeSlug]/page.tsx', 'utf8');

// Extract all units with more details
const unitPattern = /\{\s*id:\s*'([^']+)',\s*code:\s*'([^']+)',\s*name:\s*'([^']+)',\s*level:\s*'([^']+)',\s*faculty:\s*'Degree \| ([^']+)',/g;

const units = [];
let match;
while ((match = unitPattern.exec(degreePageContent)) !== null) {
  const [, id, code, name, level, facultyName] = match;
  units.push({
    id,
    code,
    name,
    university: 'University of Sydney',
    universitySlug: 'usyd',
    level,
    faculty: `Degree | ${facultyName}`
  });
}

// Generate the new units-data.ts content
const unitsDataContent = `// Shared units data for search functionality
export interface Unit {
  id: string;
  code: string;
  name: string;
  university: string;
  universitySlug: string;
  level: string;
  faculty: string;
}

export interface University {
  slug: string;
  name: string;
  location: string;
  country: string;
  nicknames: string[]; // Common abbreviations/nicknames
}

// All universities
export const allUniversities: University[] = [
  {
    slug: 'usyd',
    name: 'University of Sydney',
    location: 'Sydney, NSW',
    country: 'Australia',
    nicknames: ['USYD', 'Sydney Uni', 'Sydney University', 'USyd']
  },
  {
    slug: 'uoa',
    name: 'University of Auckland',
    location: 'Auckland',
    country: 'New Zealand',
    nicknames: ['UOA', 'Auckland Uni', 'Auckland University', 'UoA']
  },
  {
    slug: 'unsw',
    name: 'University of New South Wales',
    location: 'Sydney, NSW',
    country: 'Australia',
    nicknames: ['UNSW', 'UNSW Sydney', 'New South Wales', 'NSW Uni']
  }
];

// All units across all universities (${units.length} units)
export const allUnits: Unit[] = [
${units.map(u => `  { id: '${u.id}', code: '${u.code}', name: '${u.name.replace(/'/g, "\\'")}', university: '${u.university}', universitySlug: '${u.universitySlug}', level: '${u.level}', faculty: '${u.faculty}' }`).join(',\n')}
];

// Search function to find matching units
export function searchUnits(query: string, limit: number = 3): Unit[] {
  if (!query || query.trim().length === 0) {
    return [];
  }

  const searchTerm = query.toLowerCase().trim();
  
  // Filter units that match the search term in code or name
  const matches = allUnits.filter(unit => 
    unit.code.toLowerCase().includes(searchTerm) ||
    unit.name.toLowerCase().includes(searchTerm)
  );

  // Sort by relevance: exact code match > starts with > contains
  const sorted = matches.sort((a, b) => {
    const aCode = a.code.toLowerCase();
    const bCode = b.code.toLowerCase();
    const aName = a.name.toLowerCase();
    const bName = b.name.toLowerCase();

    // Exact match in code gets highest priority
    if (aCode === searchTerm) return -1;
    if (bCode === searchTerm) return 1;

    // Code starts with search term
    if (aCode.startsWith(searchTerm) && !bCode.startsWith(searchTerm)) return -1;
    if (bCode.startsWith(searchTerm) && !aCode.startsWith(searchTerm)) return 1;

    // Name starts with search term
    if (aName.startsWith(searchTerm) && !bName.startsWith(searchTerm)) return -1;
    if (bName.startsWith(searchTerm) && !aName.startsWith(searchTerm)) return 1;

    // Alphabetical by code
    return aCode.localeCompare(bCode);
  });

  return sorted.slice(0, limit);
}

// Search function to find matching universities
export function searchUniversities(query: string, limit: number = 3): University[] {
  if (!query || query.trim().length === 0) {
    return [];
  }

  const searchTerm = query.toLowerCase().trim();
  
  // Filter universities that match the search term in name, location, or nicknames
  const matches = allUniversities.filter(uni => 
    uni.name.toLowerCase().includes(searchTerm) ||
    uni.location.toLowerCase().includes(searchTerm) ||
    uni.nicknames.some(nickname => nickname.toLowerCase().includes(searchTerm))
  );

  // Sort by relevance: exact nickname match > starts with > contains
  const sorted = matches.sort((a, b) => {
    const aName = a.name.toLowerCase();
    const bName = b.name.toLowerCase();
    
    // Check for exact nickname match
    const aExactNickname = a.nicknames.some(n => n.toLowerCase() === searchTerm);
    const bExactNickname = b.nicknames.some(n => n.toLowerCase() === searchTerm);
    
    if (aExactNickname && !bExactNickname) return -1;
    if (bExactNickname && !aExactNickname) return 1;
    
    // Check for nickname starts with
    const aNicknameStarts = a.nicknames.some(n => n.toLowerCase().startsWith(searchTerm));
    const bNicknameStarts = b.nicknames.some(n => n.toLowerCase().startsWith(searchTerm));
    
    if (aNicknameStarts && !bNicknameStarts) return -1;
    if (bNicknameStarts && !aNicknameStarts) return 1;

    // Name starts with search term
    if (aName.startsWith(searchTerm) && !bName.startsWith(searchTerm)) return -1;
    if (bName.startsWith(searchTerm) && !aName.startsWith(searchTerm)) return 1;

    // Alphabetical by name
    return aName.localeCompare(bName);
  });

  return sorted.slice(0, limit);
}
`;

// Write the new file
fs.writeFileSync('lib/units-data.ts', unitsDataContent);

console.log(`✅ Generated lib/units-data.ts with ${units.length} units!`);
console.log(`\n📊 Unit Breakdown by Faculty:`);

const byFaculty = units.reduce((acc, u) => {
  const faculty = u.faculty.replace('Degree | ', '');
  acc[faculty] = (acc[faculty] || 0) + 1;
  return acc;
}, {});

Object.entries(byFaculty).sort((a, b) => b[1] - a[1]).forEach(([faculty, count]) => {
  console.log(`  ${faculty}: ${count} units`);
});
