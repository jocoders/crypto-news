import type { ServiceKey } from './http.error.types';
import {
  AuthError,
  ForbiddenError,
  RateLimitError,
  InternalServerError,
  UpstreamHttpError,
  HttpError,
} from './http.error';

/**
 * Convert a Response object to a typed HTTP error
 *
 * This is the single source of truth for mapping HTTP status codes to error classes.
 * Use this instead of manually creating error instances in service clients.
 *
 * @param res - The failed Response object
 * @param service - Service identifier for error tracking
 * @param requestUrl - Original request URL (should have sensitive data redacted)
 * @returns Never (always throws)
 */
export async function toHttpError(
  res: Response,
  service: ServiceKey,
  requestUrl: string,
): Promise<never> {
  const responseText = await res.text().catch(() => '');
  const status = res.status;
  const statusText = res.statusText;

  // Try to extract a useful message from JSON response
  let message = `${service} request failed (${status})`;
  try {
    const json = JSON.parse(responseText);
    const candidate = json?.detail ?? json?.message ?? json?.error;
    if (candidate && typeof candidate === 'string') {
      message = candidate;
    }
  } catch {
    // Keep fallback message
  }

  // Map status codes to specific error types
  if (status === 401) {
    throw new AuthError(service, responseText, { requestUrl });
  }

  if (status === 403) {
    throw new ForbiddenError(service, responseText, { requestUrl });
  }

  if (status === 429) {
    const retryAfterHeader = res.headers.get('Retry-After');
    const retryAfter = retryAfterHeader ? Number(retryAfterHeader) : undefined;
    const validRetryAfter =
      retryAfter && Number.isFinite(retryAfter) ? retryAfter : undefined;
    throw new RateLimitError(service, validRetryAfter, responseText, {
      requestUrl,
    });
  }

  if (status === 500) {
    throw new InternalServerError(service, { requestUrl }, responseText);
  }

  if (status >= 500) {
    throw new UpstreamHttpError(
      'Upstream server error',
      service,
      status,
      statusText,
      responseText,
      { requestUrl },
    );
  }

  // Fallback for any other HTTP error
  throw new HttpError(
    `Unexpected HTTP error (${status})`,
    service,
    status,
    statusText,
    responseText,
    { requestUrl },
  );
}
