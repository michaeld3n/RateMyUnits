import { NextRequest, NextResponse } from 'next/server';
import { sendReviewCopy } from '@/lib/review-copy-email';
import { submissionOwner } from '@/lib/submission-owner';
import { createClient } from '@supabase/supabase-js';

// Server-side Supabase client using service role key to bypass RLS for trusted writes
function getSupabaseAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createClient(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
}

interface ReviewSubmission {
  unitId: string;
  unitCode: string;
  unitName: string;
  universitySlug: string;
  
  // Ratings (as per new schema - matching DB column names)
  ratings: {
    overall: number;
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
  
  // Review content
  reviewText: string;
  studyTips?: string;
  gradeReceived?: string;
  
  // Semester info
  semester?: string;
  year?: number;
  
  // Verification
  verificationType: 'photo' | 'skip';
  photoFile?: string; // Base64 encoded image data
  
  // Display info
  displayName?: string;
  isAnonymous: boolean;
  
  // Review code for raffle
  reviewCode?: string;

  // Where to email a copy, if the student asked for one
  emailCopyTo?: string;
}

export async function POST(request: NextRequest) {
  try {
    console.log('📥 Review submission API called');
    
    // Check if Supabase is configured
    const supabase = getSupabaseAdmin();
    if (!supabase) {
      console.error('❌ Supabase not configured');
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 500 }
      );
    }
    
    const owner = await submissionOwner(request, supabase);
    if (owner instanceof NextResponse) return owner;
    let username: string | undefined;
    if (owner) {
      const profile = await supabase.from('student_profiles').select('username').eq('user_id', owner).maybeSingle();
      if (profile.error) return NextResponse.json({error:'Account service unavailable.'},{status:503});
      username = profile.data?.username;
    }
    let data: ReviewSubmission;
    try {
      data = await request.json();
      if (username) data.displayName = username;
      console.log('✅ Review data parsed successfully');
      console.log('📝 Unit Code:', data.unitCode);
      console.log('📝 Overall Rating:', data.ratings?.overall);
      console.log('📝 All Ratings:', JSON.stringify(data.ratings, null, 2));
    } catch (parseError) {
      console.error('❌ Failed to parse request JSON:', parseError);
      return NextResponse.json(
        { error: 'Invalid JSON in request body', details: String(parseError) },
        { status: 400 }
      );
    }
    
    // Validate required fields
    if (!data?.unitId || !data?.universitySlug || !data?.unitCode || !data?.ratings) {
      return NextResponse.json(
        { error: 'Missing required fields: unitId and universitySlug' },
        { status: 400 }
      );
    }
    
    // Validate overall rating
    if (!Number.isFinite(data.ratings.overall) || data.ratings.overall < 0 || data.ratings.overall > 10) {
      return NextResponse.json(
        { error: 'Invalid overall rating. Must be between 0 and 10.' },
        { status: 400 }
      );
    }
    
    // Validate all dimension ratings are in valid range (0 means not rated, 0.5-5.0 is valid)
    const ratingFields = [
      'instructional_clarity', 'workload', 'difficulty', 'assessment_fairness',
      'content_clarity', 'support_access', 'value_for_effort', 'enjoyment', 'stress',
      'career_relevance', 'learning_value', 'satisfaction'
    ] as const;
    
    for (const field of ratingFields) {
      const value = data.ratings[field];
      if (!Number.isFinite(value) || value < 0 || value > 5) {
        return NextResponse.json(
          { error: `Invalid rating for ${field}. Must be between 0 and 5.` },
          { status: 400 }
        );
      }
    }
    
    if (!data.isAnonymous && (typeof data.displayName !== 'string' || !data.displayName.trim())) {
      return NextResponse.json(
        { error: 'Display name is required when not anonymous' },
        { status: 400 }
      );
    }
    
    // Handle photo upload if provided
    let photoUrl: string | null = null;
    
    if (data.verificationType === 'photo' && data.photoFile) {
      try {
        // Convert base64 to buffer (if needed)
        const base64Data = data.photoFile.replace(/^data:image\/\w+;base64,/, '');
        const buffer = Buffer.from(base64Data, 'base64');
        
        // Generate unique filename
        const fileName = `verification-${Date.now()}-${Math.random().toString(36).substring(7)}.jpg`;
        
        // Upload to Supabase Storage
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('verification-files')
          .upload(fileName, buffer, {
            contentType: 'image/jpeg',
            upsert: false
          });
        
        if (uploadError) {
          console.error('Photo upload error:', uploadError);
          // Continue without photo - don't fail the entire review
        } else if (uploadData) {
          photoUrl = uploadData.path;
        }
      } catch (photoError) {
        console.error('Photo processing error:', photoError);
        // Continue without photo
      }
    }
    
    // First, get the unit's UUID from the database
    let { data: unitData, error: unitError } = await supabase
      .from('units')
      .select('id')
      .eq('code', data.unitCode)
      .single();
    
    // If unit doesn't exist, try to auto-create it
    if (unitError || !unitData) {
      console.log(`Unit ${data.unitCode} not found, attempting auto-sync...`);
      
      // Call auto-sync endpoint
      try {
        const syncResponse = await fetch(`${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001'}/api/admin/auto-sync-unit`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            unitCode: data.unitCode,
            universitySlug: data.universitySlug
          })
        });
        
        const syncResult = await syncResponse.json();
        
        if (syncResult.success && syncResult.unit) {
          unitData = { id: syncResult.unit.id };
          console.log(`✅ Auto-created unit ${data.unitCode}`);
        } else {
          return NextResponse.json(
            { 
              error: 'Unit not found in database',
              message: `${data.unitCode} doesn't exist. Please add it to lib/data/${data.universitySlug}-units.ts first, or run the sync-units API.`
            },
            { status: 404 }
          );
        }
      } catch (syncError) {
        console.error('Auto-sync failed:', syncError);
        return NextResponse.json(
          { error: 'Unit not found in database' },
          { status: 404 }
        );
      }
    }
    
    // Calculate overall rating server-side to ensure consistency (mean of 12 five-point components)
    // This ensures the overall rating is always exactly derived from the components
    const componentSum = 
      data.ratings.instructional_clarity +
      data.ratings.workload +
      data.ratings.difficulty +
      data.ratings.assessment_fairness +
      data.ratings.content_clarity +
      data.ratings.support_access +
      data.ratings.value_for_effort +
      data.ratings.enjoyment +
      data.ratings.stress +
      data.ratings.career_relevance +
      data.ratings.learning_value +
      data.ratings.satisfaction;
      
    // Store the same five-point mean used by existing rows. ScoreStars converts it for display.
    const calculatedOverallRating = componentSum / 12;

    // Insert review into Supabase
    console.log('💾 Inserting review into database...');
    
    // Prepare review data (conditionally include review_code if migration has been run)
    const reviewInsertData: any = {
      unit_id: unitData.id,
      
      // Overall rating (Calculated server-side)
      overall_rating: calculatedOverallRating,
      
      // Dimension ratings (using schema column names)
      instructional_clarity: data.ratings.instructional_clarity,
      workload: data.ratings.workload,
      difficulty: data.ratings.difficulty,
      assessment_fairness: data.ratings.assessment_fairness,
      content_clarity: data.ratings.content_clarity,
      support_access: data.ratings.support_access,
      value_for_effort: data.ratings.value_for_effort,
      enjoyment: data.ratings.enjoyment,
      stress: data.ratings.stress,
      career_relevance: data.ratings.career_relevance,
      learning_value: data.ratings.learning_value,
      satisfaction: data.ratings.satisfaction,
      
      // Review content
      review_text: data.reviewText,
      study_tips: data.studyTips || null,
      grade_received: data.gradeReceived || null,
      
      // Semester/Year
      semester: data.semester || null,
      year: data.year || null,
      
      // Display name
      display_name: data.isAnonymous ? 'Anonymous Student' : (data.displayName || 'Anonymous Student'),
      is_anonymous: data.isAnonymous,
      
      // Verification
      verification_type: data.verificationType,
      verification_file_url: photoUrl,
      is_verified: data.verificationType === 'photo' && photoUrl !== null,
      
      // Status starts as pending
      status: 'pending'
    };
    
    // Add review code if provided (only if migration has been run)
    if (data.reviewCode) {
      reviewInsertData.review_code = data.reviewCode;
    }
    
    const { data: review, error } = owner
      ? await supabase.rpc('insert_student_review', {owner_id: owner, payload: reviewInsertData})
      : await supabase.from('reviews').insert(reviewInsertData).select('id').single();
    if (error) {
      console.error('❌ Supabase error:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      
      // If review insert failed but photo was uploaded, clean up the photo
      if (photoUrl) {
        await supabase.storage
          .from('verification-files')
          .remove([photoUrl]);
      }
      
      return NextResponse.json(
        { 
          error: 'Failed to submit review',
          details: error.message || 'Database error',
          hint: error.hint || 'Check server logs for details'
        },
        { status: 500 }
      );
    }
    
    console.log('✅ Review inserted successfully:', review);
    
    const emailSent = data.emailCopyTo
      ? await sendReviewCopy({
          email: data.emailCopyTo,
          reviewCode: data.reviewCode,
          universitySlug: data.universitySlug,
          unitCode: data.unitCode,
          overallRating: calculatedOverallRating,
          ratings: data.ratings,
          reviewText: data.reviewText,
          studyTips: data.studyTips,
          semester: data.semester,
          year: data.year,
          displayName: reviewInsertData.display_name,
        })
      : false;

    return NextResponse.json({
      emailSent,
      success: true,
      message: 'Review submitted successfully and is pending approval',
      reviewId: owner ? review : review.id,
      reviewCode: data.reviewCode,
      photoUploaded: !!photoUrl
    });
    
  } catch (error) {
    console.error('❌ FATAL ERROR in review submission:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    console.error('Error details:', JSON.stringify(error, null, 2));
    
    return NextResponse.json(
      { 
        error: 'Internal server error',
        message: error instanceof Error ? error.message : 'Unknown error',
        details: 'Check server logs for more information'
      },
      { status: 500 }
    );
  }
}
