import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function GET() {
  console.log('🧪 Test endpoint called');
  
  try {
    // Test 1: Check if Supabase is configured
    if (!supabase) {
      return NextResponse.json({
        success: false,
        error: 'Supabase not configured',
        checks: {
          supabase: false
        }
      });
    }

    // Test 2: Check if we can query the database
    const { data: units, error: unitsError } = await supabase
      .from('units')
      .select('id, code')
      .limit(1);

    // Test 3: Check if reviews table exists and has review_code column
    const { data: reviews, error: reviewsError } = await supabase
      .from('reviews')
      .select('id, review_code')
      .limit(1);

    return NextResponse.json({
      success: true,
      checks: {
        supabase: true,
        unitsTable: !unitsError,
        reviewsTable: !reviewsError,
        reviewCodeColumn: !reviewsError,
        unitCount: units?.length || 0,
        reviewCount: reviews?.length || 0
      },
      errors: {
        units: unitsError?.message,
        reviews: reviewsError?.message
      }
    });

  } catch (error) {
    console.error('Test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
}
