// Shared units data for search functionality
// 
// ============================================================================
// SINGLE SOURCE OF TRUTH FOR ALL UNITS
// ============================================================================
// University data is now organized in separate files per university:
// - lib/data/usyd-units.ts (University of Sydney - degrees, majors, units)
// - lib/data/uoa-units.ts (University of Auckland - degrees, majors, units)
// - lib/data/unsw-units.ts (University of New South Wales - degrees, majors, units)
//
// Each university file contains:
// - Degrees (faculties/schools)
// - Majors per degree
// - Units
//
// This file combines everything and provides helper functions.
// ============================================================================

import { usydUnits, usydDegrees, usydMajorsByDegree } from './data/usyd-units';
import { uoaUnits, uoaDegrees, uoaMajorsByDegree } from './data/uoa-units';
import { unswDegrees, unswMajorsByDegree } from './data/unsw-units';
import { uwaUnits, uwaDegrees, uwaMajorsByDegree } from './data/uwa-units';

export interface Unit {
  id: string;
  code: string;
  displayCode?: string; // Human-readable code shown in the UI (strips university suffix from duplicates)
  name: string;
  university: string;
  universitySlug: string;
  level?: string;
  faculty: string;
  majors?: string[]; // Array of major names this unit belongs to
}

import { allUniversities, type University } from './universities';
export { allUniversities };
export type { University };



// ============================================================================
// ALL UNITS - COMBINED FROM ALL UNIVERSITIES
// ============================================================================
// Total units combined from all universities
export const allUnits: Unit[] = [
  ...usydUnits.map(unit => ({
    ...unit,
    university: 'University of Sydney',
    universitySlug: 'usyd' as const
  })),
  ...uoaUnits.map(unit => ({
    ...unit,
    university: 'University of Auckland',
    universitySlug: 'uoa' as const
  })),
  ...uwaUnits.map(unit => ({
    ...unit,
    university: 'University of Western Australia',
    universitySlug: 'uwa' as const
  })),
];

/** One rule for "this unit belongs to this degree", used by the university page counts,
 *  the degree page and /api/catalogue/units/<uni>/<degree>: the unit's faculty is the
 *  degree, or one of its majors is one of the degree's majors. */
export function unitsInDegree(universitySlug: string, degreeSlug: string): Unit[] {
  const degreeName = getDegreeMapByUniversity(universitySlug)[degreeSlug];
  if (!degreeName) return [];
  const majors = allMajorsByDegree[universitySlug]?.[degreeSlug] ?? [];
  return allUnits.filter(
    (u) => u.universitySlug === universitySlug && (u.faculty === degreeName || !!u.majors?.some((m) => majors.includes(m))),
  );
}

// Helper function to get units by degree (extracts degree from faculty field)
export function getUnitsByDegree(degreeSlug: string, universitySlug: string): Unit[] {
  // Get degree map for the specific university
  const degreeMap = getDegreeMapByUniversity(universitySlug);
  const degreeName = degreeMap[degreeSlug];
  if (!degreeName) return [];
  
  return allUnits.filter(unit => 
    unit.universitySlug === universitySlug && 
    unit.faculty === degreeName
  );
}

// Helper function to get degree map by university
function getDegreeMapByUniversity(universitySlug: string): Record<string, string> {
  const degreeMapsByUni: Record<string, Record<string, string>> = {
    'usyd': usydDegrees,
    'uoa': uoaDegrees,
    'unsw': unswDegrees,
    'uwa': uwaDegrees
  };
  return degreeMapsByUni[universitySlug] || {};
}

/** The degree page address for a unit's faculty. Slugs are not always the name with
 *  dashes ("Medicine and Health" is `medicine-health`), so look them up. */
export function degreeSlugFor(universitySlug: string, faculty: string): string | undefined {
  return Object.entries(getDegreeMapByUniversity(universitySlug)).find(([, name]) => name === faculty)?.[0];
}

// Helper function to get all unique degrees for a university
export function getDegreesByUniversity(universitySlug: string): string[] {
  const degrees = allUnits
    .filter(unit => unit.universitySlug === universitySlug)
    .map(unit => {
      const match = unit.faculty.match(/Degree \| (.+)/);
      return match ? match[1] : null;
    })
    .filter((degree): degree is string => degree !== null);
  
  return [...new Set(degrees)];
}

// Helper function to get all unique majors for a degree
export function getMajorsByDegree(degreeSlug: string, universitySlug: string): string[] {
  const units = getUnitsByDegree(degreeSlug, universitySlug);
  const majors = units.flatMap(unit => unit.majors || []);
  return [...new Set(majors)].sort();
}

// ============================================================================
// ALL POSSIBLE MAJORS - Combined from all universities
// ============================================================================
export const allMajorsByDegree: Record<string, Record<string, string[]>> = {
  usyd: usydMajorsByDegree,
  uoa: uoaMajorsByDegree,
  unsw: unswMajorsByDegree,
  uwa: uwaMajorsByDegree
};

// Get ALL possible majors for a degree (including those with 0 units)
export function getAllPossibleMajorsByDegree(degreeSlug: string, universitySlug: string): string[] {
  return allMajorsByDegree[universitySlug]?.[degreeSlug] || [];
}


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

// ============================================================================
// COUNTING FUNCTIONS - Calculate counts dynamically from actual data
// ============================================================================

// Get total unit count for a specific university
export function getUnitCountByUniversity(universitySlug: string): number {
  return allUnits.filter(unit => unit.universitySlug === universitySlug).length;
}

// Get unit count for a specific degree at a specific university
export function getUnitCountByDegree(degreeSlug: string, universitySlug: string): number {
  const degreeMap: Record<string, string> = {
    // USYD
    'business': 'Business',
    'science': 'Science',
    'engineering': 'Engineering',
    'arts-social-sciences': 'Arts and Social Sciences',
    'law': 'Law',
    'medicine-health': 'Medicine and Health',
    'architecture-design-planning': 'Architecture, Design and Planning',
    'music': 'Music',

    // UNSW
    'business-school': 'Business School',
    'arts-design-architecture': 'Arts, Design & Architecture',
    'law-justice': 'Law & Justice',
    
    // UOA
    'arts-education': 'Arts & Education',
    'creative-arts-industries': 'Creative Arts & Industries',
    'medical-health-sciences': 'Medical & Health Sciences'
  };
  
  let degreeName = degreeMap[degreeSlug];
  
  // If not found in the static map, try to lookup from the specific university's degree map
  if (!degreeName) {
     const uniMap = getDegreeMapByUniversity(universitySlug);
     degreeName = uniMap[degreeSlug];
  }
  
  if (!degreeName) return 0;
  
  return allUnits.filter(unit => 
    unit.universitySlug === universitySlug && 
    unit.faculty === degreeName
  ).length;
}

// Get degree counts breakdown for a university
export function getDegreeCountsByUniversity(universitySlug: string): Record<string, number> {
  const degrees = getDegreesByUniversity(universitySlug);
  
  // Create a mapping to standardize degree names to slugs
  const degreeSlugMap: Record<string, string> = {
    // USYD
    'Business': 'business',
    'Science': 'science',
    'Engineering': 'engineering',
    'Arts and Social Sciences': 'arts-social-sciences',
    'Law': 'law',
    'Medicine and Health': 'medicine-health',
    'Architecture, Design and Planning': 'architecture-design-planning',
    'Music': 'music',
    
    // UNSW
    'Business School': 'business-school',
    // 'Science' and 'Engineering' are shared/handled above
    'Arts, Design & Architecture': 'arts-design-architecture',
    'Medicine & Health': 'medicine-health',
    'Law & Justice': 'law-justice',

    // UOA
     'Arts & Education': 'arts-education',
     // 'Business', 'Engineering', 'Law', 'Science' are shared
     'Creative Arts & Industries': 'creative-arts-industries',
     'Medical & Health Sciences': 'medical-health-sciences'     
  };
  
  const counts: Record<string, number> = {};
  degrees.forEach(degreeName => {
    const degreeSlug = degreeSlugMap[degreeName];
    if (degreeSlug) {
      counts[degreeSlug] = getUnitCountByDegree(degreeSlug, universitySlug);
    }
  });
  
  return counts;
}

// Get total units across ALL universities
export function getTotalUnits(): number {
  return allUnits.length;
}

// Synchronous function to get all units from local TS files (NO API CALLS)
export function getAllUnitsSync(): Unit[] {
  return allUnits;
}

// Completely synchronous version - NO async at all - EXPORTED
export function getUnitBySlugSync(universitySlug: string, unitSlug: string): Unit | null {
  // Case-insensitive: USYD ids are lowercase (buss1030), UWA ids uppercase (STAT1520),
  // and students share links in either form.
  const wanted = decodeURIComponent(unitSlug).toLowerCase();
  const foundUnit = allUnits.find(
    unit => unit.universitySlug === universitySlug && unit.id.toLowerCase() === wanted
  );
  return foundUnit || null;
}
