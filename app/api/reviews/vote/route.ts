import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// Simple API to increment like/dislike count directly in Supabase
export async function POST(request: Request) {
  try {
    const { reviewId, voteType } = await request.json();
    console.log(`[VOTE API] Incrementing ${voteType} for review ${reviewId}`);

    if (!reviewId || !voteType || !['like', 'dislike'].includes(voteType)) {
      return NextResponse.json(
        { error: 'Invalid vote data' },
        { status: 400 }
      );
    }

    if (!supabase) {
      return NextResponse.json(
        { error: 'Database connection failed' },
        { status: 500 }
      );
    }

    // Get current counts
    const { data: review } = await supabase
      .from('reviews')
      .select('like_count, dislike_count')
      .eq('id', reviewId)
      .single();

    if (!review) {
      return NextResponse.json(
        { error: 'Review not found' },
        { status: 404 }
      );
    }

    // Increment the appropriate count
    const updateData = voteType === 'like' 
      ? { like_count: (review.like_count || 0) + 1 }
      : { dislike_count: (review.dislike_count || 0) + 1 };

    console.log(`[VOTE API] Updating review ${reviewId} with:`, updateData);

    const { error } = await supabase
      .from('reviews')
      .update(updateData)
      .eq('id', reviewId);

    if (error) {
      console.error(`[VOTE API] Error updating review ${reviewId}:`, error);
      return NextResponse.json(
        { error: 'Failed to update vote' },
        { status: 500 }
      );
    }

    console.log(`[VOTE API] Successfully incremented ${voteType} for review ${reviewId}`);
    return NextResponse.json({ 
      success: true,
      reviewId,
      voteType,
      newCount: voteType === 'like' ? updateData.like_count : updateData.dislike_count
    });
  } catch (error) {
    console.error('[VOTE API] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
