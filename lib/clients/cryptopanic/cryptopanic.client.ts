import { env } from '../../env';
import {
  CryptoPanicClientOptions,
  GetPostsOptions,
  PostsResponse,
  Item,
  Region,
} from './cryptopanic.types';
import { ValidationError } from './cryptopanic.error';
import { toHttpError } from '@/lib/errors/http/http.error.handler';
import { HttpError } from '@/lib/errors/http/http.error';
import type { ServiceKey } from '@/lib/errors/http/http.error.types';

const SERVICE: ServiceKey = 'cryptopanic';

export class CryptoPanicClient {
  private readonly token: string;
  private readonly baseUrl: string;
  private readonly defaultMode: 'private' | 'public';
  private readonly plan: 'developer' | 'growth' | 'enterprise';

  constructor(options: CryptoPanicClientOptions = {}) {
    this.token = options.token || env.CRYPTO_PANIC_TOKEN;
    this.baseUrl = options.baseUrl || env.CRYPTO_PANIC_URL;
    //this.defaultMode = options.defaultMode || 'private';
    //this.plan = options.plan || 'developer';

    if (!this.token) {
      throw new Error(
        'CryptoPanic API token is required. Set CRYPTOPANIC_TOKEN environment variable or pass token in constructor.',
      );
    }
  }

  async getPosts(
    options: GetPostsOptions = {},
    init?: RequestInit,
  ): Promise<PostsResponse> {
    this.validateOptions(options);
    this.warnEnterpriseFeatures(options);

    const url = this.buildUrl('posts/', options);
    return this.fetchWithRetry<PostsResponse>(url, init);
  }

  async getAllPages(
    options: GetPostsOptions & { maxPages?: number } = {},
  ): Promise<Item[]> {
    const { maxPages = Infinity, ...postOptions } = options;
    const allItems: Item[] = [];
    let pageCount = 0;
    let nextUrl: string | null = null;

    const firstPage = await this.getPosts(postOptions);
    allItems.push(...firstPage.results);
    nextUrl = firstPage.next;
    pageCount++;

    while (nextUrl && pageCount < maxPages) {
      const page = await this.fetchWithRetry<PostsResponse>(nextUrl);
      allItems.push(...page.results);
      nextUrl = page.next;
      pageCount++;
    }

    return allItems;
  }

  /* ==========================================================================
   * PRIVATE HELPERS
   * ======================================================================= */

  private validateOptions(options: GetPostsOptions): void {
    // Validate panic_sort requires panic_period
    if (options.panic_sort && !options.panic_period) {
      throw new ValidationError(
        'panic_sort requires panic_period to be set (1h, 6h, or 24h)',
      );
    }

    // Validate size range
    if (options.size !== undefined) {
      if (options.size < 1 || options.size > 500) {
        throw new ValidationError('size must be between 1 and 500');
      }
    }

    // Validate ISO date format for last_pull
    if (options.last_pull) {
      const date = new Date(options.last_pull);
      if (isNaN(date.getTime())) {
        throw new ValidationError('last_pull must be valid ISO 8601 date');
      }
    }

    // Validate that public and following are not both true
    if (options.public && options.following) {
      throw new ValidationError(
        'Cannot use both public=true and following=true (CryptoPanic limitation)',
      );
    }
  }

  private warnEnterpriseFeatures(options: GetPostsOptions): void {
    if (this.plan === 'enterprise') return;

    const enterpriseFeatures: (keyof GetPostsOptions)[] = [
      'last_pull',
      'panic_period',
      'panic_sort',
      'size',
      'with_content',
      'search',
    ];

    const usedFeatures = enterpriseFeatures.filter(
      (key) => options[key] !== undefined,
    );

    if (usedFeatures.length > 0) {
      console.warn(
        `[CryptoPanicClient] Enterprise-only features used: ${usedFeatures.join(', ')}. ` +
          `These may not work on ${this.plan} plan. Consider upgrading to Enterprise.`,
      );
    }
  }

  private buildUrl(endpoint: string, options: GetPostsOptions): string {
    // Ensure baseUrl has trailing slash for proper URL joining
    const base = this.baseUrl.endsWith('/') ? this.baseUrl : `${this.baseUrl}/`;
    const url = new URL(endpoint, base);
    const params = this.buildQueryParams(options);

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.append(key, String(value));
      }
    });

    return url.toString();
  }

  private buildQueryParams(
    options: GetPostsOptions,
  ): Record<string, string | boolean | number | undefined> {
    const isPublic = options.public ?? this.defaultMode === 'public';

    return {
      auth_token: this.token,
      public: isPublic || undefined,
      currencies: this.toCommaList(options.currencies, true),
      regions: this.toCommaList(options.regions, false),
      filter: options.filter,
      kind: options.kind,
      following: options.following || undefined,
      last_pull: this.sanitizeString(options.last_pull),
      panic_period: options.panic_period,
      panic_sort: options.panic_sort,
      size: options.size,
      with_content: options.with_content || undefined,
      search: this.sanitizeString(options.search),
    };
  }

  private toCommaList(
    value: string | string[] | Region | Region[] | undefined,
    uppercase: boolean,
  ): string | undefined {
    if (!value) return undefined;

    const list = Array.isArray(value) ? value : [value];
    const filtered = list.filter((item) => item && item.trim() !== '');

    if (filtered.length === 0) return undefined;

    const joined = filtered.join(',');
    return uppercase ? joined.toUpperCase() : joined;
  }

  private sanitizeString(value?: string): string | undefined {
    if (!value) return undefined;
    const trimmed = value.trim();
    return trimmed === '' ? undefined : trimmed;
  }

  private async fetchWithRetry<T>(
    url: string,
    init?: RequestInit,
    retryCount = 0,
  ): Promise<T> {
    try {
      const response = await fetch(url, init);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15_000);

      if (!response.ok) {
        // Handle 429 Rate Limit with retry logic
        if (response.status === 429 && retryCount < 3) {
          const retryAfterHeader = response.headers.get('Retry-After');
          const retryAfter = retryAfterHeader
            ? Number(retryAfterHeader)
            : Math.pow(2, retryCount); // 1s, 2s, 4s

          const safeUrl = this.stripToken(url);
          console.warn(
            `[CryptoPanicClient] Rate limited (${safeUrl}). Retrying in ${retryAfter}s... (attempt ${retryCount + 1}/3)`,
          );

          await this.sleep(retryAfter * 1000);
          return this.fetchWithRetry<T>(url, init, retryCount + 1);
        }

        // All other errors: use centralized handler
        await toHttpError(response, SERVICE, this.stripToken(url));
      }

      return (await response.json()) as T;
    } catch (error) {
      // Re-throw HTTP errors and validation errors
      if (error instanceof HttpError || error instanceof ValidationError) {
        throw error;
      }

      // Handle network/abort errors
      if (error instanceof Error) {
        const safeUrl = this.stripToken(url);
        if (error.name === 'AbortError') {
          throw new HttpError(`Request aborted: ${safeUrl}`, SERVICE);
        }
        throw new HttpError(
          `Network error: ${error.message}`,
          SERVICE,
          undefined,
          undefined,
          undefined,
          { url: safeUrl },
        );
      }

      throw error;
    }
  }

  private stripToken(url: string): string {
    try {
      const parsed = new URL(url);
      if (parsed.searchParams.has('auth_token')) {
        parsed.searchParams.set('auth_token', '[REDACTED]');
      }
      return parsed.toString();
    } catch {
      return '[invalid URL]';
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
