import { NextResponse } from 'next/server';
import { allUnits } from '@/lib/units-data';

export async function GET() {
  try {
    // Count units by university
    const usydUnits = allUnits.filter(u => u.universitySlug === 'usyd');
    const unswUnits = allUnits.filter(u => u.universitySlug === 'unsw');
    const uoaUnits = allUnits.filter(u => u.universitySlug === 'uoa');

    // Check for duplicates
    const usydCodes = usydUnits.map(u => u.code);
    const usydDuplicates = usydCodes.filter((code, index) => usydCodes.indexOf(code) !== index);

    return NextResponse.json({
      totalUnits: allUnits.length,
      byUniversity: {
        usyd: {
          count: usydUnits.length,
          duplicates: [...new Set(usydDuplicates)],
          sampleUnits: usydUnits.slice(0, 5).map(u => ({ code: u.code, name: u.name }))
        },
        unsw: {
          count: unswUnits.length,
          sampleUnits: unswUnits.slice(0, 5).map(u => ({ code: u.code, name: u.name }))
        },
        uoa: {
          count: uoaUnits.length,
          sampleUnits: uoaUnits.slice(0, 5).map(u => ({ code: u.code, name: u.name }))
        }
      },
      allUniversitySlugs: [...new Set(allUnits.map(u => u.universitySlug))]
    });
  } catch (error: any) {
    return NextResponse.json({
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}
