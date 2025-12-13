import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { allUnits } from '@/lib/units-data';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const universitySlug = searchParams.get('slug');

    if (!universitySlug) {
      return NextResponse.json(
        { error: 'University slug is required' },
        { status: 400 }
      );
    }

    // Get all unit IDs for this university
    const universityUnits = allUnits.filter(unit => unit.university === universitySlug);
    const unitIds = universityUnits.map(unit => unit.id);

    if (unitIds.length === 0) {
      return NextResponse.json({ count: 0 });
    }

    if (!supabase) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      );
    }

    // Count reviews for these units
    const { count, error } = await supabase
      .from('reviews')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'approved')
      .in('unit_id', unitIds);

    if (error) {
      console.error('Error fetching university reviews:', error);
      return NextResponse.json(
        { error: 'Failed to fetch reviews' },
        { status: 500 }
      );
    }

    return NextResponse.json({ count: count || 0 });
  } catch (error) {
    console.error('Error in university stats route:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
