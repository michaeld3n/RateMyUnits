import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

const supabase = supabaseUrl && supabaseKey
  ? createClient(supabaseUrl, supabaseKey)
  : null;

const TEST_CATEGORIES = ['assignments', 'exams', 'quizzes', 'practicals'];
const STUDY_CATEGORIES = ['general_notes'];

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const universitySlug = searchParams.get('slug');

    if (!universitySlug) {
      return NextResponse.json({ error: 'University slug is required' }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ testResources: 0, studyResources: 0 });
    }

    const { data, error } = await supabase
      .from('resources')
      .select('resource_category')
      .eq('university_slug', universitySlug.toLowerCase())
      .eq('is_approved', true);

    if (error) {
      console.error('Error fetching resource stats:', error);
      return NextResponse.json({ testResources: 0, studyResources: 0 });
    }

    const testResources = (data || []).filter(r => TEST_CATEGORIES.includes(r.resource_category)).length;
    const studyResources = (data || []).filter(r => STUDY_CATEGORIES.includes(r.resource_category)).length;

    return NextResponse.json({ testResources, studyResources });
  } catch (err) {
    console.error('Unexpected error in resource stats:', err);
    return NextResponse.json({ testResources: 0, studyResources: 0 });
  }
}
