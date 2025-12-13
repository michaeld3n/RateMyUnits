// Central source of truth for unit counts per degree and university
// This data is extracted from the degree page and used across the application
// When Supabase is integrated, this will be replaced with database queries

export const unitCountsByUniversity = {
  usyd: {
    commerce: 32,
    science: 52,
    engineering: 33,
    'arts-social-sciences': 4,
    law: 8,
    'medicine-health': 0,
    architecture: 5,
    design: 3,
    music: 7,
    education: 13
  },
  uoa: {
    // To be added when UOA data is available
    commerce: 0,
    science: 0,
    engineering: 0,
    'arts-social-sciences': 0,
    law: 0,
    'medicine-health': 0,
    architecture: 0,
    design: 0,
    music: 0,
    education: 0
  },
  unsw: {
    // To be added when UNSW data is available
    commerce: 0,
    science: 0,
    engineering: 0,
    'arts-social-sciences': 0,
    law: 0,
    'medicine-health': 0,
    architecture: 0,
    design: 0,
    music: 0,
    education: 0
  }
};

// Legacy export for backward compatibility (USYD only)
export const unitCountsByDegree = unitCountsByUniversity.usyd;

// Calculate total units across ALL universities
export const getTotalUnits = (): number => {
  let total = 0;
  Object.values(unitCountsByUniversity).forEach(university => {
    Object.values(university).forEach((count: number) => {
      total += count;
    });
  });
  return total;
};

// Calculate total units for a specific university
export const getTotalUnitsByUniversity = (universitySlug: string): number => {
  const university = unitCountsByUniversity[universitySlug as keyof typeof unitCountsByUniversity];
  if (!university) return 0;
  return Object.values(university).reduce((sum: number, count: number) => sum + count, 0);
};

// Get unit count for a specific degree at a specific university
export const getUnitCountByDegree = (degreeSlug: string, universitySlug: string = 'usyd'): number => {
  const university = unitCountsByUniversity[universitySlug as keyof typeof unitCountsByUniversity];
  if (!university) return 0;
  return university[degreeSlug as keyof typeof university] || 0;
};

// Get breakdown by university
export const getUniversityBreakdown = () => {
  return {
    usyd: getTotalUnitsByUniversity('usyd'),
    uoa: getTotalUnitsByUniversity('uoa'),
    unsw: getTotalUnitsByUniversity('unsw')
  };
};
