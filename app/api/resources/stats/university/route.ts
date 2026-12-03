import { NextResponse } from 'next/server';
import { getSiteTotals } from '@/lib/site-stats';

export const dynamic = 'force-dynamic';

// Approved resources for one university: /api/resources/stats/university?slug=usyd
export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get('slug')?.toLowerCase();
  if (!slug) return NextResponse.json({ error: 'University slug is required' }, { status: 400 });
  const totals = await getSiteTotals();
  return NextResponse.json({
    testResources: totals[slug]?.testResources ?? 0,
    studyResources: totals[slug]?.studyResources ?? 0,
  });
}
