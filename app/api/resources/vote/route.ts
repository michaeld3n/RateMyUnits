import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const { resourceId, voteType } = await request.json();

    if (!resourceId || !voteType || !['like', 'dislike'].includes(voteType)) {
      return NextResponse.json({ error: 'Invalid vote data' }, { status: 400 });
    }

    if (!supabase) {
      return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
    }

    // Fetch current counts
    const { data: resource } = await supabase
      .from('resources')
      .select('like_count, dislike_count')
      .eq('id', resourceId)
      .single();

    if (!resource) {
      return NextResponse.json({ error: 'Resource not found' }, { status: 404 });
    }

    const updateData =
      voteType === 'like'
        ? { like_count: (resource.like_count || 0) + 1 }
        : { dislike_count: (resource.dislike_count || 0) + 1 };

    const { error } = await supabase
      .from('resources')
      .update(updateData)
      .eq('id', resourceId);

    if (error) {
      console.error('Resources vote update error:', error);
      return NextResponse.json({ error: 'Failed to update vote' }, { status: 500 });
    }

    return NextResponse.json({
      success: true,
      resourceId,
      voteType,
      newCount:
        voteType === 'like' ? updateData.like_count : (updateData as { dislike_count: number }).dislike_count,
    });
  } catch (err) {
    console.error('Resources vote API error:', err);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
