import { NextResponse } from 'next/server';
import { getSiteTotals } from '@/lib/site-stats';

export const dynamic = 'force-dynamic';

// Approved resources across the visible universities (stored total, migration 11).
export async function GET() {
  const totals = await getSiteTotals();
  return NextResponse.json({ total: totals.all.resources });
}
