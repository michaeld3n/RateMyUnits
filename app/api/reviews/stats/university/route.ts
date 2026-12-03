import { NextResponse } from 'next/server';
import { getSiteTotals } from '@/lib/site-stats';

export const dynamic = 'force-dynamic';

// Approved reviews for one university: /api/reviews/stats/university?slug=usyd
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get('slug')?.toLowerCase();
  if (!slug) return NextResponse.json({ error: 'University slug is required' }, { status: 400 });
  const totals = await getSiteTotals();
  return NextResponse.json({ total: totals[slug]?.reviews ?? 0 });
}
