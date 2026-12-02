import { NextResponse } from 'next/server';
import { allUniversities } from '@/lib/units-data';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

export async function GET() {
  try {
    if (!supabase) {
      return NextResponse.json({ total: 0 });
    }

    const { count, error } = await supabase
      .from('resources')
      .select('id', { count: 'exact', head: true })
      .eq('is_approved', true)
      .in('university_slug', allUniversities.map(c=>c.slug));

    if (error) {
      console.error('Error fetching total resources:', error);
      return NextResponse.json({ total: 0 }, { status: 500 });
    }

    return NextResponse.json({ total: count || 0 });
  } catch (error) {
    console.error('Unexpected error:', error);
    return NextResponse.json({ total: 0 }, { status: 500 });
  }
}
