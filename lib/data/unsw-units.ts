// ============================================================================
// UNIVERSITY OF NEW SOUTH WALES (UNSW) - COMPLETE DATA
// ============================================================================
// This file contains ALL data for the University of New South Wales:
// - Degrees (faculties/schools)
// - Majors per degree
// - Units
//
// When you add a unit here, it automatically updates everything!
// ============================================================================

import { Unit } from '../units-data';

// ============================================================================
// UNSW DEGREES (Faculties/Schools)
// ============================================================================
// TODO: Add UNSW degree structure
export const unswDegrees: Record<string, string> = {
  // Example:
  // 'commerce': 'Commerce',
  // 'science': 'Science',
  // 'engineering': 'Engineering',
};

// ============================================================================
// UNSW MAJORS BY DEGREE
// ============================================================================
// TODO: Add UNSW majors for each degree
export const unswMajorsByDegree: Record<string, string[]> = {
  // Example:
  // 'commerce': ['Accounting', 'Finance', 'Marketing'],
  // 'science': ['Computer Science', 'Mathematics', 'Physics'],
};

// ============================================================================
// UNSW UNITS
// ============================================================================
// Total UNSW units: 0
export const unswUnits: Omit<Unit, 'university' | 'universitySlug'>[] = [
  // Add UNSW units here when ready
  // Example:
  // { 
  //   id: 'comp1511', 
  //   code: 'COMP1511', 
  //   name: 'Programming Fundamentals', 
  //   level: 'Undergraduate', 
  //   faculty: 'Engineering',   // Just the faculty name, not "Degree | Engineering"
  //   majors: ['Computer Science'] 
  // },
];
