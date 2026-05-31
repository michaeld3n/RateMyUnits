import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { unitCodes } = await request.json();

    if (!Array.isArray(unitCodes) || unitCodes.length === 0) {
      return NextResponse.json({ error: 'Invalid unit codes array' }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Database connection failed' }, { status: 500 });
    }

    // First, get all units with their IDs
    const { data: units, error: unitsError } = await supabase
      .from('units')
      .select('id, code')
      .in('code', unitCodes);

    if (unitsError) {
      console.error('Error fetching units:', unitsError);
      return NextResponse.json({ error: 'Failed to fetch units' }, { status: 500 });
    }

    if (!units || units.length === 0) {
      // Return empty stats for all requested codes
      const emptyStats: Record<string, { totalReviews: number; averageRating: number }> = {};
      unitCodes.forEach(code => {
        emptyStats[code] = { totalReviews: 0, averageRating: 0 };
      });
      return NextResponse.json(emptyStats);
    }

    // Get all unit IDs
    const unitIds = units.map(u => u.id);

    // Fetch all reviews for these units in one query, including dimension ratings
    const { data: reviews, error: reviewsError } = await supabase
      .from('reviews')
      .select(`
        unit_id, 
        overall_rating,
        instructional_clarity,
        difficulty,
        workload,
        assessment_fairness,
        content_clarity,
        support_access,
        enjoyment,
        stress,
        value_for_effort,
        career_relevance,
        learning_value,
        satisfaction
      `)
      .in('unit_id', unitIds)
      .eq('status', 'approved');

    if (reviewsError) {
      console.error('Error fetching reviews:', reviewsError);
      return NextResponse.json({ error: 'Failed to fetch reviews' }, { status: 500 });
    }

    // Calculate stats per unit code
    const statsByUnit: Record<string, { 
      totalReviews: number; 
      averageRating: number;
      academicsRating: number;
      studentExperienceRating: number;
    }> = {};
    
    // Initialize all codes with zero stats
    unitCodes.forEach(code => {
      statsByUnit[code] = { 
        totalReviews: 0, 
        averageRating: 0,
        academicsRating: 0,
        studentExperienceRating: 0
      };
    });

    // Create a map from unit_id to code
    const unitIdToCode: Record<string, string> = {};
    units.forEach(unit => {
      unitIdToCode[unit.id] = unit.code;
    });

    // Group reviews by unit_id
    const reviewsByUnitId: Record<string, any[]> = {};
    reviews?.forEach(review => {
      const unitId = review.unit_id;
      if (!reviewsByUnitId[unitId]) {
        reviewsByUnitId[unitId] = [];
      }
      reviewsByUnitId[unitId].push(review);
    });

    // Calculate averages for each unit
    Object.entries(reviewsByUnitId).forEach(([unitId, unitReviews]) => {
      const code = unitIdToCode[unitId];
      if (code && unitReviews.length > 0) {
        // Calculate overall rating average
        const avgOverall = unitReviews.reduce((sum, r) => sum + r.overall_rating, 0) / unitReviews.length;
        
        // Calculate Academics rating (average of 6 components)
        const academicsComponents = [
          'instructional_clarity',
          'difficulty',
          'workload',
          'assessment_fairness',
          'content_clarity',
          'support_access'
        ];
        
        const academicsSum = unitReviews.reduce((sum, review) => {
          const componentSum = academicsComponents.reduce((cSum, comp) => cSum + (review[comp] || 0), 0);
          return sum + componentSum / academicsComponents.length;
        }, 0);
        const avgAcademics = academicsSum / unitReviews.length;
        
        // Calculate Student Experience rating (average of 6 components)
        const experienceComponents = [
          'enjoyment',
          'stress',
          'value_for_effort',
          'career_relevance',
          'learning_value',
          'satisfaction'
        ];
        
        const experienceSum = unitReviews.reduce((sum, review) => {
          const componentSum = experienceComponents.reduce((cSum, comp) => cSum + (review[comp] || 0), 0);
          return sum + componentSum / experienceComponents.length;
        }, 0);
        const avgExperience = experienceSum / unitReviews.length;
        
        statsByUnit[code] = {
          totalReviews: unitReviews.length,
          averageRating: avgOverall,
          academicsRating: avgAcademics,
          studentExperienceRating: avgExperience
        };
      }
    });

    return NextResponse.json(statsByUnit);
  } catch (error) {
    console.error('Error in bulk stats API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
