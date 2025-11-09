/**
 * CryptoPanic Domain Errors
 *
 * These errors represent domain-specific issues (not HTTP errors).
 * For HTTP errors (401, 403, 429, 5xx), use the centralized HTTP error layer.
 */

/**
 * Validation error for CryptoPanic API request parameters
 */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
  }
}
