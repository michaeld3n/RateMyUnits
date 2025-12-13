import { NextRequest, NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// POST - Approve a review by ID
export async function POST(request: NextRequest) {
  try {
    // Check if Supabase is configured
    if (!supabase) {
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 500 }
      );
    }
    
    // TODO: Add authentication check here
    // const session = await getServerSession();
    // if (!session || !session.user.isAdmin) {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }
    
    const { reviewId } = await request.json();
    
    if (!reviewId) {
      return NextResponse.json(
        { error: 'reviewId is required' },
        { status: 400 }
      );
    }
    
    // First, get the review to check if it has a photo
    const { data: reviewData, error: fetchError } = await supabase
      .from('reviews')
      .select('verification_photo_url')
      .eq('id', reviewId)
      .single();
    
    if (fetchError) {
      console.error('Error fetching review:', fetchError);
      return NextResponse.json(
        { error: 'Review not found' },
        { status: 404 }
      );
    }
    
    // Update review status to approved
    const { data, error } = await supabase
      .from('reviews')
      .update({ 
        status: 'approved',
        moderated_at: new Date().toISOString()
      })
      .eq('id', reviewId)
      .select()
      .single();
    
    if (error) {
      console.error('Error approving review:', error);
      return NextResponse.json(
        { error: 'Failed to approve review' },
        { status: 500 }
      );
    }
    
    // Delete verification photo if it exists
    let photoDeleted = false;
    if (reviewData.verification_photo_url) {
      const { error: deleteError } = await supabase.storage
        .from('verification-photos')
        .remove([reviewData.verification_photo_url]);
      
      if (deleteError) {
        console.warn('Warning: Could not delete photo:', deleteError);
        // Continue anyway - approval succeeded
      } else {
        photoDeleted = true;
        console.log(`Photo deleted: ${reviewData.verification_photo_url}`);
      }
    }
    
    // Refresh the materialized view to update statistics
    const { error: refreshError } = await supabase.rpc('refresh_unit_statistics');
    
    if (refreshError) {
      console.warn('Warning: Could not refresh statistics:', refreshError);
      // Continue anyway - statistics will update on next scheduled refresh
    }
    
    return NextResponse.json({
      success: true,
      message: 'Review approved successfully',
      review: data,
      photoDeleted
    });
    
  } catch (error) {
    console.error('Error in admin approve endpoint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
