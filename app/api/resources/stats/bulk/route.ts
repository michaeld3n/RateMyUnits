import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

export async function POST(request: Request) {
  try {
    const { universitySlug, unitCodes } = await request.json();

    if (!universitySlug || !Array.isArray(unitCodes) || unitCodes.length === 0) {
      return NextResponse.json({});
    }

    if (!supabase) {
      return NextResponse.json({});
    }

    const { data, error } = await supabase
      .from('resources')
      .select('unit_code')
      .eq('university_slug', universitySlug.toLowerCase())
      .eq('is_approved', true)
      .in('unit_code', unitCodes);

    if (error) {
      console.error('Error fetching bulk resource stats:', error);
      return NextResponse.json({});
    }

    // Count per unit code
    const counts: Record<string, number> = {};
    for (const row of data || []) {
      counts[row.unit_code] = (counts[row.unit_code] || 0) + 1;
    }

    return NextResponse.json(counts);
  } catch (err) {
    console.error('Unexpected error in bulk resource stats:', err);
    return NextResponse.json({});
  }
}
