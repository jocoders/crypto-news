#!/usr/bin/env tsx

/**
 * Local Development Script: CryptoPanic Cron Ingest
 *
 * Run this script locally to test the hourly ingest job:
 * npm run cron:cryptopanic
 *
 * This script bypasses API route security and directly invokes the service.
 */

// Load environment variables BEFORE any imports
import 'dotenv/config';

import { CryptoPanicIngestService } from '@/lib/services/cron/cryptopanic.ingest.service';

export async function main() {
  console.log('🚀 Starting CryptoPanic ingest (local)...\n');

  try {
    const service = new CryptoPanicIngestService();
    const metrics = await service.ingest();

    console.log('\n📊 Ingest Metrics:');
    console.log('─────────────────────────────────────────');
    console.log(`✅ Inserted: ${metrics.inserted}`);
    console.log(`🔄 Updated:  ${metrics.updated}`);
    console.log(`⏭  Skipped:  ${metrics.skipped}`);
    console.log(`📄 Pages:    ${metrics.pagesFetched}`);
    console.log(`⏱  Duration: ${(metrics.duration / 1000).toFixed(2)}s`);
    if (metrics.apiResponseTime) {
      console.log(
        `🌐 API Time: ${(metrics.apiResponseTime / 1000).toFixed(2)}s`,
      );
    }
    console.log(`📅 Window:   ${metrics.window.from} → ${metrics.window.to}`);
    console.log('─────────────────────────────────────────\n');

    console.log('✅ Ingest completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Ingest failed:');
    console.error(error);
    process.exit(1);
  }
}

main();
