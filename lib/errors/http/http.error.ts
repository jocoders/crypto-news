import { HTTP_ERROR_CODES, type ServiceKey } from './http.error.types';

/**
 * Base HTTP error class for all HTTP-related errors
 */
export class HttpError extends Error {
  constructor(
    message: string,
    public service: ServiceKey,
    public status?: number,
    public statusText?: string,
    public responseText?: string,
    public meta?: Record<string, unknown>,
  ) {
    super(message);
    this.name = 'HttpError';
  }
}

/**
 * 401 Unauthorized error
 */
export class AuthError extends HttpError {
  constructor(
    service: ServiceKey,
    responseText?: string,
    meta?: Record<string, unknown>,
  ) {
    super(
      'Invalid or missing credentials',
      service,
      HTTP_ERROR_CODES.Unauthorized,
      'Unauthorized',
      responseText,
      meta,
    );
    this.name = 'AuthError';
  }
}

/**
 * 403 Forbidden error
 */
export class ForbiddenError extends HttpError {
  constructor(
    service: ServiceKey,
    responseText?: string,
    meta?: Record<string, unknown>,
  ) {
    super(
      'Access denied',
      service,
      HTTP_ERROR_CODES.Forbidden,
      'Forbidden',
      responseText,
      meta,
    );
    this.name = 'ForbiddenError';
  }
}

/**
 * 429 Rate Limit error
 */
export class RateLimitError extends HttpError {
  constructor(
    service: ServiceKey,
    public retryAfter?: number,
    responseText?: string,
    meta?: Record<string, unknown>,
  ) {
    super(
      'Rate limit exceeded',
      service,
      HTTP_ERROR_CODES.TooManyRequests,
      'Too Many Requests',
      responseText,
      meta,
    );
    this.name = 'RateLimitError';
  }
}

/**
 * 500 Internal Server Error
 */
export class InternalServerError extends HttpError {
  constructor(
    service: ServiceKey,
    meta?: Record<string, unknown>,
    responseText?: string,
  ) {
    super(
      'Internal server error',
      service,
      HTTP_ERROR_CODES.InternalServerError,
      'Internal Server Error',
      responseText,
      meta,
    );
    this.name = 'InternalServerError';
  }
}

/**
 * Generic upstream server error (5xx)
 */
export class UpstreamHttpError extends HttpError {
  constructor(
    message: string,
    service: ServiceKey,
    status: number,
    statusText: string,
    responseText?: string,
    meta?: Record<string, unknown>,
  ) {
    super(message, service, status, statusText, responseText, meta);
    this.name = 'UpstreamHttpError';
  }
}

/**
 * Helper to determine if an error is retryable
 */
export const isRetryable = (err: unknown): boolean =>
  err instanceof RateLimitError ||
  (err instanceof HttpError && (err.status ?? 0) >= 500);

/**
 * Helper to get retry delay in milliseconds from error
 */
export const getRetryAfterMs = (err: unknown): number | undefined =>
  err instanceof RateLimitError && err.retryAfter
    ? err.retryAfter * 1000
    : undefined;
