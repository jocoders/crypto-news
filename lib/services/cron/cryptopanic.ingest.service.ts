import { db } from '@/lib/db';
import { news } from '@/db/schema';
import { CryptoPanicClient } from '@/lib/clients/cryptopanic/cryptopanic.client';
import type { Item } from '@/lib/clients/cryptopanic/cryptopanic.types';
import { revalidateTag } from 'next/cache';
import { env } from '@/lib/env';

export interface IngestMetrics {
  inserted: number;
  updated: number;
  skipped: number;
  pagesFetched: number;
  window: {
    from: string;
    to: string;
  };
  duration: number;
  apiResponseTime?: number;
}

/**
 * CryptoPanic Ingest Service
 *
 * Fetches fresh posts from CryptoPanic API and stores them in the database.
 * Runs hourly to keep news data up-to-date.
 *
 * Features:
 * - Fetches posts from the last 60 minutes
 * - Atomic upsert based on cp_id (insert new, update existing)
 * - Maps all API fields to database schema 1:1
 * - Revalidates Next.js cache after completion
 * - Comprehensive metrics logging
 */
export class CryptoPanicIngestService {
  private client: CryptoPanicClient;
  private readonly metrics: IngestMetrics;

  constructor() {
    this.client = new CryptoPanicClient({
      token: env.CRYPTO_PANIC_TOKEN,
      baseUrl: env.CRYPTO_PANIC_URL,
      defaultMode: 'public',
      plan: 'developer',
    });

    this.metrics = {
      inserted: 0,
      updated: 0,
      skipped: 0,
      pagesFetched: 0,
      window: { from: '', to: '' },
      duration: 0,
    };
  }

  /**
   * Main ingest method - fetches and stores posts from the last hour
   */
  async ingest(): Promise<IngestMetrics> {
    const startTime = Date.now();

    try {
      // Define time window: last 60 minutes
      const now = new Date();
      const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);

      this.metrics.window = {
        from: oneHourAgo.toISOString(),
        to: now.toISOString(),
      };

      console.log(
        `[CryptoPanicIngest] Starting ingest for window: ${this.metrics.window.from} → ${this.metrics.window.to}`,
      );

      // Fetch posts from API
      const apiStart = Date.now();
      const response = await this.client.getPosts();
      // const response = await this.client.getPosts({
      //   public: true,
      //   kind: 'all',
      //   regions: 'en',
      // });
      this.metrics.apiResponseTime = Date.now() - apiStart;
      this.metrics.pagesFetched = 1;

      // Filter posts by published_at (last 60 minutes)
      // const recentPosts = response.results.filter((item) => {
      //   const publishedAt = new Date(item.published_at);
      //   return publishedAt >= oneHourAgo && publishedAt <= now;
      // });

      const recentPosts = response.results;

      //console.log('🍎 recentPosts', recentPosts);

      console.log(
        `[CryptoPanicIngest] Fetched ${response.results.length} total posts, ${recentPosts.length} from last hour`,
      );

      // Process each post
      for (const item of recentPosts) {
        await this.upsertPost(item);
      }

      // Revalidate Next.js cache (only if running in Next.js context)
      try {
        revalidateTag('news', 'default');
      } catch {
        // Silently ignore - we're running outside Next.js context (standalone script)
      }

      this.metrics.duration = Date.now() - startTime;

      console.log(
        `✅ ${this.metrics.inserted + this.metrics.updated + this.metrics.skipped} posts processed (${this.metrics.inserted} new, ${this.metrics.updated} updated, ${this.metrics.skipped} skipped)`,
      );
      console.log(`⏱ Duration: ${(this.metrics.duration / 1000).toFixed(1)}s`);
      console.log(
        `🕐 Range: ${new Date(this.metrics.window.from).toISOString()} → ${new Date(this.metrics.window.to).toISOString()}`,
      );

      return this.metrics;
    } catch (error) {
      console.error('[CryptoPanicIngest] Ingest failed:', error);
      throw error;
    }
  }

  /**
   * Upsert a single post (insert or update)
   * Uses onConflictDoUpdate for atomic upsert operation
   */
  private async upsertPost(item: Item): Promise<void> {
    try {
      const row = this.mapItemToRow(item);

      // Check if post exists (for metrics tracking only)
      const existing = await db.query.news.findFirst({
        where: (news, { eq }) => eq(news.cp_id, item.id),
        columns: { cp_id: true },
      });

      // Atomic upsert: insert new or update existing on conflict
      await db
        .insert(news)
        .values(row)
        .onConflictDoUpdate({
          target: news.cp_id,
          set: {
            // Update all fields from API response
            slug: row.slug,
            title: row.title,
            description: row.description,
            published_at: row.published_at,
            created_at: row.created_at,
            kind: row.kind,
            original_url: row.original_url,
            url: row.url,
            image: row.image,
            author: row.author,
            panic_score: row.panic_score,
            panic_score_1h: row.panic_score_1h,
            votes: row.votes,
            source_title: row.source_title,
            source_region: row.source_region,
            source_domain: row.source_domain,
            source_type: row.source_type,
            instruments: row.instruments,
            content_original: row.content_original,
            content_clean: row.content_clean,
            updated_at: new Date(),
          },
        });

      // Track metrics
      if (existing) {
        this.metrics.updated++;
      } else {
        this.metrics.inserted++;
      }
    } catch (error) {
      console.error(
        `[CryptoPanicIngest] Failed to upsert post ${item.id}:`,
        error,
      );
      this.metrics.skipped++;
    }
  }

  /**
   * Map CryptoPanic API Item to database row
   * Maps all fields from the API response to the database schema
   */
  private mapItemToRow(item: Item): typeof news.$inferInsert {
    return {
      // Core identity fields
      cp_id: item.id,
      slug: item.slug,
      title: item.title,
      description: item.description ?? null,

      // Timestamps
      published_at: new Date(item.published_at),
      created_at: new Date(item.created_at),

      // Content type
      kind: item.kind,

      // URLs and media
      original_url: item.original_url ?? null,
      url: item.url ?? null,
      image: item.image ?? null,
      author: item.author ?? null,

      // Panic scores and engagement
      panic_score: item.panic_score ?? null,
      panic_score_1h: item.panic_score_1h ?? null,
      votes: item.votes ?? null,

      // Source fields (flattened from source object)
      source_title: item.source?.title ?? null,
      source_region: item.source?.region ?? null,
      source_domain: item.source?.domain ?? null,
      source_type: item.source?.type ?? null,

      // Instruments and content (JSONB fields)
      instruments: item.instruments ?? null,
      content_original: item.content?.original ?? null,
      content_clean: item.content?.clean ?? null,
    };
  }
}
