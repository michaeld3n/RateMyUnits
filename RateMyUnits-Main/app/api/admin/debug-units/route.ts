import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { allUnits } from '@/lib/units-data';

/**
 * Debug endpoint - Check what will be sent to Supabase
 * GET /api/admin/debug-units
 */
export async function GET() {
  try {
    if (!supabase) {
      return NextResponse.json(
        { error: 'Supabase not configured' },
        { status: 500 }
      );
    }

    // Get universities
    const { data: universities, error: uniError } = await supabase
      .from('universities')
      .select('id, slug, name');

    if (uniError) {
      return NextResponse.json({
        error: 'Failed to fetch universities',
        details: uniError
      }, { status: 500 });
    }

    // Create university map
    const universityMap = new Map(
      universities?.map(uni => [uni.slug, uni.id]) || []
    );

    // Prepare sample units (first 5 from each university)
    const samplesByUni = new Map<string, any[]>();
    
    allUnits.forEach(unit => {
      if (!samplesByUni.has(unit.universitySlug)) {
        samplesByUni.set(unit.universitySlug, []);
      }
      const samples = samplesByUni.get(unit.universitySlug)!;
      if (samples.length < 5) {
        const universityId = universityMap.get(unit.universitySlug);
        samples.push({
          original: unit,
          prepared: universityId ? {
            university_id: universityId,
            code: unit.code,
            name: unit.name,
            level: 'Undergraduate',
            faculty: unit.faculty || null
          } : null,
          universityFound: !!universityId
        });
      }
    });

    // Count by university
    const countsByUni = new Map<string, number>();
    allUnits.forEach(unit => {
      countsByUni.set(
        unit.universitySlug,
        (countsByUni.get(unit.universitySlug) || 0) + 1
      );
    });

    return NextResponse.json({
      success: true,
      totalUnitsInFiles: allUnits.length,
      universitiesInDatabase: universities?.length || 0,
      universities: universities?.map(u => ({
        slug: u.slug,
        name: u.name,
        unitsInFiles: countsByUni.get(u.slug) || 0,
        hasUniversity: true
      })),
      missingUniversities: Array.from(countsByUni.keys()).filter(
        slug => !universityMap.has(slug)
      ),
      sampleUnits: Object.fromEntries(samplesByUni.entries()),
      message: 'This shows what data will be sent to Supabase'
    });

  } catch (error) {
    console.error('Debug error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error },
      { status: 500 }
    );
  }
}
