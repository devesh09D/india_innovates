import { NextRequest, NextResponse } from 'next/server';
import { getMockImpactStats } from '@/lib/mock-data';

export async function GET(req: NextRequest) {
  const stats = getMockImpactStats();
  return NextResponse.json(stats, {
    headers: {
      'Cache-Control': 'no-store, max-age=0',
    },
  });
}
