import { NextResponse } from 'next/server';
import { allUniversities } from '@/lib/units-data';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Create client only if environment variables are set
const supabase = supabaseUrl && supabaseKey 
  ? createClient(supabaseUrl, supabaseKey)
  : null;

export async function GET() {
  try {
    // Return 0 if Supabase is not configured
    if (!supabase) {
      return NextResponse.json({ total: 0 });
    }

    const { count, error } = await supabase
      .from('reviews')
      .select('units!inner(universities!inner(slug))', { count: 'exact', head: true })
      .eq('status', 'approved')
      .in('units.universities.slug', allUniversities.map(c=>c.slug));

    if (error) {
      console.error('Error fetching total reviews:', error);
      return NextResponse.json({ total: 0 }, { status: 500 });
    }

    return NextResponse.json({ total: count || 0 });
  } catch (error) {
    console.error('Error in total reviews API:', error);
    return NextResponse.json({ total: 0 }, { status: 500 });
  }
}
