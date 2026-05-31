import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = supabaseUrl && supabaseKey 
  ? createClient(supabaseUrl, supabaseKey)
  : null;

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

    if (!supabase) {
      return NextResponse.json({ total: 0 });
    }

    // First, get the university ID from the slug
    const { data: university, error: uniError } = await supabase
      .from('universities')
      .select('id')
      .eq('slug', universitySlug.toLowerCase())
      .single();

    if (uniError || !university) {
      console.error('Error fetching university:', uniError);
      return NextResponse.json({ total: 0 });
    }

    // Now count approved reviews for units belonging to this university
    // Use count: exact + head: true to get only the count, no row data
    const { count, error: reviewError } = await supabase
      .from('reviews')
      .select('units!inner(university_id)', { count: 'exact', head: true })
      .eq('status', 'approved')
      .eq('units.university_id', university.id);

    if (reviewError) {
      console.error('Error fetching reviews:', reviewError);
      return NextResponse.json({ total: 0 });
    }

    return NextResponse.json(
      { total: count || 0 },
      { headers: { 'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300' } }
    );
  } catch (error) {
    console.error('Error in university stats route:', error);
    return NextResponse.json({ total: 0 });
  }
}
