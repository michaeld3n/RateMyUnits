import { NextRequest, NextResponse } from 'next/server';
import { supabase, PUBLIC_REVIEW_FIELDS } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ unitId: string }> }
) {
  try {
    // Check if Supabase is configured
    if (!supabase) {
      return NextResponse.json(
        { error: 'Database not configured' },
        { status: 500 }
      );
    }
    
    const { unitId } = await params;
    
    // Fetch only approved reviews for this unit
    const { data: reviews, error } = await supabase
      .from('reviews')
      .select(PUBLIC_REVIEW_FIELDS + ',unit_id,status,updated_at')
      .eq('unit_id', unitId)
      .eq('status', 'approved')
      .order('created_at', { ascending: false });
    
    if (error) {
      console.error('Error fetching reviews:', error);
      return NextResponse.json(
        { error: 'Failed to fetch reviews' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      reviews: reviews || [],
      count: reviews?.length || 0
    });
    
  } catch (error) {
    console.error('Error in reviews endpoint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
