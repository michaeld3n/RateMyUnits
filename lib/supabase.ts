import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Only create client if environment variables are set
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey,{auth:{persistSession:false,autoRefreshToken:false,detectSessionInUrl:false,storageKey:"ratemyunits-public"}})
  : null;

// Columns that are safe to show publicly. Never use select('*') on reviews:
// it would also return review_code, verification_file_url and moderation notes.
export const PUBLIC_REVIEW_FIELDS = 'id,overall_rating,instructional_clarity,workload,difficulty,assessment_fairness,content_clarity,support_access,value_for_effort,enjoyment,stress,career_relevance,learning_value,satisfaction,review_text,study_tips,semester,year,display_name,is_anonymous,created_at,like_count,dislike_count,grade_received,is_verified';
const REVIEW_STAT_FIELDS = 'overall_rating,instructional_clarity,workload,difficulty,assessment_fairness,content_clarity,support_access,value_for_effort,enjoyment,stress,career_relevance,learning_value,satisfaction';

// ============================================================================
// REVIEW STATISTICS
// ============================================================================

export interface ReviewStats {
  totalReviews: number;
  averageRating: number;
  dimensionAverages: {
    instructional_clarity: number;
    workload: number;
    difficulty: number;
    assessment_fairness: number;
    content_clarity: number;
    support_access: number;
    value_for_effort: number;
    enjoyment: number;
    stress: number;
    career_relevance: number;
    learning_value: number;
    satisfaction: number;
  };
  ratingDistribution: {
    '0-1': number;
    '1-2': number;
    '2-3': number;
    '3-4': number;
    '4-5': number;
    '5-6': number;
    '6-7': number;
    '7-8': number;
    '8-9': number;
    '9-10': number;
  };
}

/**
 * Fetch review statistics for a specific unit from Supabase
 * @param unitCode - The unit code (e.g., 'BUSS1000')
 * @returns Review statistics or null if no reviews found
 */
export async function getReviewStats(unitCode: string, universitySlug: string = 'usyd'): Promise<ReviewStats | null> {
  if (!supabase) {
    console.warn('Supabase client not initialized');
    return null;
  }

  try {
    // First, find the university ID
    const { data: uni, error: uniError } = await supabase
      .from('universities')
      .select('id')
      .eq('slug', universitySlug)
      .single();

    if (uniError || !uni) {
      console.warn(`University ${universitySlug} not found in database`);
      return null;
    }

    // Now get the unit that belongs to this university
    const { data: unit, error: unitError } = await supabase
      .from('units')
      .select('id')
      .eq('code', unitCode)
      .eq('university_id', uni.id)
      .single();

    if (unitError || !unit) {
      console.warn(`Unit ${unitCode} for ${universitySlug} not found in database`);
      return null;
    }

    // Get all approved reviews for this unit
    const { data: reviews, error: reviewsError } = await supabase
      .from('reviews')
      .select(REVIEW_STAT_FIELDS)
      .eq('unit_id', unit.id)
      .eq('status', 'approved');

    if (reviewsError) {
      console.error('Error fetching reviews:', reviewsError);
      return null;
    }

    if (!reviews || reviews.length === 0) {
      return {
        totalReviews: 0,
        averageRating: 0,
        dimensionAverages: {
          instructional_clarity: 0,
          workload: 0,
          difficulty: 0,
          assessment_fairness: 0,
          content_clarity: 0,
          support_access: 0,
          value_for_effort: 0,
          enjoyment: 0,
          stress: 0,
          career_relevance: 0,
          learning_value: 0,
          satisfaction: 0,
        },
        ratingDistribution: {
          '0-1': 0,
          '1-2': 0,
          '2-3': 0,
          '3-4': 0,
          '4-5': 0,
          '5-6': 0,
          '6-7': 0,
          '7-8': 0,
          '8-9': 0,
          '9-10': 0,
        }
      };
    }

    // Calculate averages
    const totalReviews = reviews.length;
    const sumOverall = reviews.reduce((sum, r) => sum + (r.overall_rating || 0), 0);
    const averageRating = sumOverall / totalReviews;

    // Calculate dimension averages (only count non-zero values)
    const dimensions = [
      'instructional_clarity',
      'workload',
      'difficulty',
      'assessment_fairness',
      'content_clarity',
      'support_access',
      'value_for_effort',
      'enjoyment',
      'stress',
      'career_relevance',
      'learning_value',
      'satisfaction'
    ];

    const dimensionAverages: any = {};
    dimensions.forEach(dim => {
      const values = reviews
        .map(r => (r as Record<string, number>)[dim])
        .filter(v => v && v > 0);
      dimensionAverages[dim] = values.length > 0
        ? values.reduce((sum: number, v: number) => sum + v, 0) / values.length
        : 0;
    });

    // Calculate rating distribution (convert 5-point scale to 10-point scale)
    const ratingDistribution = {
      '0-1': 0,
      '1-2': 0,
      '2-3': 0,
      '3-4': 0,
      '4-5': 0,
      '5-6': 0,
      '6-7': 0,
      '7-8': 0,
      '8-9': 0,
      '9-10': 0,
    };

    reviews.forEach(review => {
      const rating = (review.overall_rating || 0); // Already on 10-point scale
      if (rating >= 0 && rating < 1) ratingDistribution['0-1']++;
      else if (rating >= 1 && rating < 2) ratingDistribution['1-2']++;
      else if (rating >= 2 && rating < 3) ratingDistribution['2-3']++;
      else if (rating >= 3 && rating < 4) ratingDistribution['3-4']++;
      else if (rating >= 4 && rating < 5) ratingDistribution['4-5']++;
      else if (rating >= 5 && rating < 6) ratingDistribution['5-6']++;
      else if (rating >= 6 && rating < 7) ratingDistribution['6-7']++;
      else if (rating >= 7 && rating < 8) ratingDistribution['7-8']++;
      else if (rating >= 8 && rating < 9) ratingDistribution['8-9']++;
      else if (rating >= 9 && rating <= 10) ratingDistribution['9-10']++;
    });

    return {
      totalReviews,
      averageRating: Math.round(averageRating * 10) / 10,
      dimensionAverages,
      ratingDistribution
    };

  } catch (error) {
    console.error('Error in getReviewStats:', error);
    return null;
  }
}

/**
 * Fetch recent approved reviews for a unit
 * @param unitCode - The unit code
 * @param limit - Number of reviews to fetch (default: 5)
 */
export async function getRecentReviews(unitCode: string, universitySlug: string = 'usyd', limit: number = 5, sharedId?: string) {
  if (!supabase) {
    console.warn('⚠️ Supabase client not initialized');
    return [];
  }

  try {
    console.log('🔍 getRecentReviews: Looking for unit with code:', unitCode);
    
    // First, find the university ID
    const { data: uni, error: uniError } = await supabase
      .from('universities')
      .select('id')
      .eq('slug', universitySlug)
      .single();

    if (uniError || !uni) {
        console.warn(`University ${universitySlug} not found in database`);
        return [];
    }

    // Get the unit_id
    const { data: unit, error: unitError } = await supabase
      .from('units')
      .select('id')
      .eq('code', unitCode)
      .eq('university_id', uni.id)
      .single();

    if (unitError || !unit) {
      console.warn(`⚠️ Unit ${unitCode} not found in database`, unitError);
      return [];
    }

    const approved = () => supabase!.from('reviews').select(PUBLIC_REVIEW_FIELDS).eq('unit_id', unit.id).eq('status', 'approved');
    const {data: recent, error} = await approved().order('created_at', {ascending:false}).limit(limit);
    if (error) throw error;
    const reviews = recent || [];
    if (sharedId && /^[a-f0-9-]{36}$/i.test(sharedId) && !reviews.some(review=>review.id===sharedId)) {
      const {data:shared} = await approved().eq('id',sharedId).maybeSingle();
      if (shared) reviews.push(shared);
    }
    // Author Credits for signed-in contributors. Guest/legacy reviews have none.
    // Ignored if the credits migration has not been applied yet.
    const credits = new Map<string, {credits: number | null; credit_tier: number | null}>();
    if (reviews.length) {
      const {data: rows} = await supabase.rpc('review_author_credits', {review_ids: reviews.map(r => r.id)});
      for (const row of (rows ?? []) as {review_id: string; credits: number | null; credit_tier: number | null}[])
        credits.set(row.review_id, {credits: row.credits === null ? null : Number(row.credits), credit_tier: row.credit_tier});
    }
    return reviews.map(review => ({...review, author_credits: credits.get(review.id)?.credits ?? null, author_credit_tier: credits.get(review.id)?.credit_tier ?? null}));

  } catch (error) {
    console.error('❌ Error in getRecentReviews:', error);
    return [];
  }
}
