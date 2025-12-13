import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export async function POST(request: Request) {
  try {
    const { pageUrl, pageTitle, referrer, userAgent } = await request.json();

    // Get IP address from headers
    const forwarded = request.headers.get('x-forwarded-for');
    const ip = forwarded ? forwarded.split(',')[0] : 
               request.headers.get('x-real-ip') || 'unknown';

    // Optional: Get country from IP (requires additional service or can use Vercel/Netlify headers)
    const country = request.headers.get('x-vercel-ip-country') || 
                    request.headers.get('x-country') || null;

    if (!supabase) {
      // Supabase not configured, silently skip tracking
      return NextResponse.json({ success: false });
    }

    // Insert page view
    const { error } = await supabase
      .from('page_views')
      .insert({
        page_url: pageUrl,
        page_title: pageTitle,
        referrer: referrer,
        user_agent: userAgent,
        ip_address: ip,
        country: country,
      });

    if (error) {
      console.error('Analytics tracking error:', error);
      return NextResponse.json({ success: false });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Analytics API error:', error);
    return NextResponse.json({ success: false });
  }
}

// GET endpoint to retrieve analytics (for admin dashboard later)
export async function GET() {
  try {
    if (!supabase) {
      return NextResponse.json({ error: 'Database not configured' }, { status: 500 });
    }

    // Get total visits
    const { count: totalVisits } = await supabase
      .from('page_views')
      .select('*', { count: 'exact', head: true });

    // Get today's visits
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const { count: todayVisits } = await supabase
      .from('page_views')
      .select('*', { count: 'exact', head: true })
      .gte('created_at', today.toISOString());

    // Get top 10 pages
    const { data: topPages } = await supabase
      .rpc('get_top_pages', { limit_count: 10 });

    return NextResponse.json({
      totalVisits: totalVisits || 0,
      todayVisits: todayVisits || 0,
      topPages: topPages || [],
    });
  } catch (error) {
    console.error('Analytics GET error:', error);
    return NextResponse.json({ error: 'Failed to fetch analytics' }, { status: 500 });
  }
}
