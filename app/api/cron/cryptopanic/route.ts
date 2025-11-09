import { NextRequest, NextResponse } from 'next/server';
import { CryptoPanicIngestService } from '@/lib/services/cron/cryptopanic.ingest.service';
import { env } from '@/lib/env';

/**
 * Vercel Cron Job: Hourly CryptoPanic Ingest
 *
 * Fetches fresh posts from CryptoPanic API and stores them in the database.
 * Should be called hourly via Vercel Cron (see vercel.json).
 *
 * Protection:
 * - Vercel Cron: Checks VERCEL_CRON=1 environment variable
 * - Manual trigger: Requires CRON_SECRET header
 */
export async function GET(request: NextRequest) {
  return handleCron(request);
}

export async function POST(request: NextRequest) {
  return handleCron(request);
}

async function handleCron(request: NextRequest) {
  // Security check: Verify this is a legitimate cron request
  const isVercelCron = request.headers.get('x-vercel-cron') === '1';
  const cronSecret = request.headers.get('authorization');
  const expectedSecret = env.CRON_SECRET;

  if (!isVercelCron && cronSecret !== `Bearer ${expectedSecret}`) {
    console.warn('[CryptoPanicCron] Unauthorized access attempt');
    return NextResponse.json(
      { error: 'Unauthorized' },
      { status: 401 }
    );
  }

  try {
    console.log('[CryptoPanicCron] Starting hourly ingest...');

    const service = new CryptoPanicIngestService();
    const metrics = await service.ingest();

    console.log('[CryptoPanicCron] ✅ Ingest completed successfully');

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      metrics,
    });
  } catch (error) {
    console.error('[CryptoPanicCron] ❌ Ingest failed:', error);

    return NextResponse.json(
      {
        success: false,
        timestamp: new Date().toISOString(),
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
