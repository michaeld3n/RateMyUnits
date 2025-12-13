import { NextResponse } from 'next/server';
import { allUnits } from '@/lib/units-data';

export async function GET() {
  try {
    const duplicates: Record<string, string[]> = {
      usyd: [],
      unsw: [],
      uoa: []
    };

    // Get all university slugs
    const universitySlugs = ['usyd', 'unsw', 'uoa'];

    // Check each university for duplicates
    for (const slug of universitySlugs) {
      const universityUnits = allUnits.filter(u => u.universitySlug === slug);
      const codes = universityUnits.map(u => u.code);
      
      // Find duplicates
      const seen = new Set<string>();
      const dupes = new Set<string>();
      
      for (const code of codes) {
        if (seen.has(code)) {
          dupes.add(code);
        } else {
          seen.add(code);
        }
      }
      
      if (dupes.size > 0) {
        duplicates[slug] = Array.from(dupes).sort();
      }
    }

    // Check if any duplicates found
    const hasDuplicates = Object.values(duplicates).some(arr => arr.length > 0);

    // Get detailed info about duplicates
    const details: Record<string, any> = {};
    
    if (hasDuplicates) {
      for (const [slug, dupCodes] of Object.entries(duplicates)) {
        if (dupCodes.length > 0) {
          details[slug] = dupCodes.map(code => {
            const matches = allUnits.filter(u => u.universitySlug === slug && u.code === code);
            return {
              code,
              count: matches.length,
              units: matches.map(u => ({ code: u.code, name: u.name, id: u.id }))
            };
          });
        }
      }
    }

    return NextResponse.json({
      hasDuplicates,
      duplicates,
      details,
      summary: {
        totalUnits: allUnits.length,
        byUniversity: {
          usyd: allUnits.filter(u => u.universitySlug === 'usyd').length,
          unsw: allUnits.filter(u => u.universitySlug === 'unsw').length,
          uoa: allUnits.filter(u => u.universitySlug === 'uoa').length
        },
        duplicateCount: Object.values(duplicates).reduce((sum, arr) => sum + arr.length, 0)
      }
    });

  } catch (error: any) {
    return NextResponse.json({
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}
