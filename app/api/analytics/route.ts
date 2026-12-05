import { NextResponse } from 'next/server';
import { getProductionAnalyticsSummary } from '@/lib/server/repositories';

export async function GET() {
  try {
    const summary = getProductionAnalyticsSummary();
    return NextResponse.json(summary);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Failed to load analytics.' },
      { status: 500 }
    );
  }
}
