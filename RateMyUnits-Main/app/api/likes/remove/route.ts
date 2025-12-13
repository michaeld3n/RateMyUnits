import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// POST - Remove a like from a review
export async function POST(request: NextRequest) {
  try {
    // Check if Supabase is configured
    if (!supabase) {
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 500 }
      );
    }
    
    const { reviewId } = await request.json();
    
    if (!reviewId) {
      return NextResponse.json(
        { error: 'reviewId is required' },
        { status: 400 }
      );
    }
    
    // Get IP address
    const ipAddress = request.headers.get('x-forwarded-for') || 
                     request.headers.get('x-real-ip') || 
                     'unknown';
    
    // Remove like
    const { error } = await supabase
      .from('review_likes')
      .delete()
      .eq('review_id', reviewId)
      .eq('ip_address', ipAddress);
    
    if (error) {
      console.error('Error removing like:', error);
      return NextResponse.json(
        { error: 'Failed to remove like' },
        { status: 500 }
      );
    }
    
    // Get updated like count
    const { count, error: countError } = await supabase
      .from('review_likes')
      .select('*', { count: 'exact', head: true })
      .eq('review_id', reviewId);
    
    return NextResponse.json({
      success: true,
      message: 'Like removed successfully',
      likeCount: count || 0
    });
    
  } catch (error) {
    console.error('Error in likes remove endpoint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
