import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    // Check if Supabase is configured
    if (!supabase) {
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 500 }
      );
    }
    
    const { searchParams } = new URL(request.url);
    const unitId = searchParams.get('unitId');
    
    if (!unitId) {
      return NextResponse.json(
        { error: 'unitId parameter is required' },
        { status: 400 }
      );
    }
    
    // Fetch stats from materialized view (if it exists) or calculate on the fly
    const { data: stats, error } = await supabase
      .from('unit_statistics')
      .select('*')
      .eq('unit_id', unitId)
      .single();
    
    if (error && error.code !== 'PGRST116') { // PGRST116 = no rows returned
      console.error('Error fetching stats:', error);
      
      // Fallback: Calculate stats from approved reviews directly
      const { data: reviews, error: reviewsError } = await supabase
        .from('reviews')
        .select('rating_overall, rating_lecturer, rating_difficulty, rating_workload, rating_ease_of_grading, rating_teaching_quality, rating_support_availability, rating_enjoyment, rating_stress, rating_value_for_effort, rating_career_relevance, rating_learning_value, rating_satisfaction')
        .eq('unit_id', unitId)
        .eq('status', 'approved');
      
      if (reviewsError || !reviews || reviews.length === 0) {
        return NextResponse.json({
          success: true,
          stats: null,
          message: 'No reviews available for this unit'
        });
      }
      
      // Calculate averages
      const count = reviews.length;
      const calculateAvg = (field: keyof typeof reviews[0]) => {
        const sum = reviews.reduce((acc, r) => acc + (r[field] || 0), 0);
        return parseFloat((sum / count).toFixed(2));
      };
      
      const calculatedStats = {
        unit_id: unitId,
        total_reviews: count,
        avg_overall: calculateAvg('rating_overall'),
        avg_lecturer: calculateAvg('rating_lecturer'),
        avg_difficulty: calculateAvg('rating_difficulty'),
        avg_workload: calculateAvg('rating_workload'),
        avg_ease_of_grading: calculateAvg('rating_ease_of_grading'),
        avg_teaching_quality: calculateAvg('rating_teaching_quality'),
        avg_support_availability: calculateAvg('rating_support_availability'),
        avg_enjoyment: calculateAvg('rating_enjoyment'),
        avg_stress: calculateAvg('rating_stress'),
        avg_value_for_effort: calculateAvg('rating_value_for_effort'),
        avg_career_relevance: calculateAvg('rating_career_relevance'),
        avg_learning_value: calculateAvg('rating_learning_value'),
        avg_satisfaction: calculateAvg('rating_satisfaction'),
        last_updated: new Date().toISOString()
      };
      
      return NextResponse.json({
        success: true,
        stats: calculatedStats
      });
    }
    
    if (!stats) {
      return NextResponse.json({
        success: true,
        stats: null,
        message: 'No reviews available for this unit'
      });
    }
    
    return NextResponse.json({
      success: true,
      stats
    });
    
  } catch (error) {
    console.error('Error in stats endpoint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
