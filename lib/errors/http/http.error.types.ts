export const HTTP_ERROR_CODES = {
  Unauthorized: 401,
  Forbidden: 403,
  TooManyRequests: 429,
  InternalServerError: 500,
} as const;

export type HttpStatusCode =
  | 400
  | 401
  | 403
  | 404
  | 408
  | 409
  | 410
  | 422
  | 425
  | 426
  | 429
  | 500
  | 501
  | 502
  | 503
  | 504;

export type ServiceKey = 'cryptopanic' | 'coingecko' | 'db' | 'unknown';
