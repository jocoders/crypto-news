# HTTP Error Handling

Centralized HTTP error handling for all API clients.

## Overview

This module provides a standardized way to handle HTTP errors across all API clients in the application. Instead of duplicating error handling logic in each client, we have a single source of truth for mapping HTTP status codes to typed error classes.

## Architecture

```
lib/errors/http/
├── http.error.types.ts     # Type definitions and constants
├── http.error.ts            # Error class hierarchy
├── http.error.handler.ts    # Response → Error mapper
└── README.md                # This file
```

## Error Classes

### Base Error

**`HttpError`** - Base class for all HTTP-related errors

```typescript
class HttpError extends Error {
  service: ServiceKey;        // Which service threw the error
  status?: number;            // HTTP status code
  statusText?: string;        // HTTP status text
  responseText?: string;      // Raw response body
  meta?: Record<string, unknown>; // Additional context
}
```

### Specific Errors

| Error Class | Status | Description |
|-------------|--------|-------------|
| `AuthError` | 401 | Invalid or missing credentials |
| `ForbiddenError` | 403 | Access denied |
| `RateLimitError` | 429 | Rate limit exceeded (includes `retryAfter` in seconds) |
| `InternalServerError` | 500 | Internal server error |
| `UpstreamHttpError` | 5xx | Generic upstream server error |

## Usage

### In API Clients

```typescript
import { toHttpError } from '@/lib/errors/http/http.error.handler';
import { HttpError } from '@/lib/errors/http/http.error';
import type { ServiceKey } from '@/lib/errors/http/http.error.types';

const SERVICE: ServiceKey = 'cryptopanic'; // or 'coingecko', 'db', etc.

async function fetchData(url: string) {
  const response = await fetch(url);

  if (!response.ok) {
    // Convert failed response to typed error
    await toHttpError(response, SERVICE, url);
  }

  return response.json();
}
```

### Error Handling

```typescript
import { isRetryable, getRetryAfterMs } from '@/lib/errors/http/http.error';
import { RateLimitError, AuthError } from '@/lib/errors/http/http.error';

try {
  await fetchData('/api/posts');
} catch (error) {
  // Check if error is retryable (429 or 5xx)
  if (isRetryable(error)) {
    const delayMs = getRetryAfterMs(error);
    console.log(`Retryable error. Wait ${delayMs}ms`);
  }

  // Handle specific error types
  if (error instanceof RateLimitError) {
    console.log(`Rate limited. Retry after ${error.retryAfter}s`);
  }

  if (error instanceof AuthError) {
    console.log('Authentication failed. Check credentials.');
  }
}
```

## Helper Functions

### `isRetryable(err: unknown): boolean`

Determines if an error is safe to retry (rate limits and server errors).

```typescript
if (isRetryable(error)) {
  await sleep(5000);
  return retry();
}
```

### `getRetryAfterMs(err: unknown): number | undefined`

Extracts retry delay from `RateLimitError` in milliseconds.

```typescript
const delayMs = getRetryAfterMs(error) ?? 5000;
await sleep(delayMs);
```

## Service Keys

Add your service to the `ServiceKey` union in `http.error.types.ts`:

```typescript
export type ServiceKey =
  | 'cryptopanic'
  | 'coingecko'
  | 'db'
  | 'your-service-here'
  | 'unknown';
```

## Error Metadata

All errors include a `meta` field for additional context:

```typescript
{
  service: 'cryptopanic',
  status: 429,
  statusText: 'Too Many Requests',
  responseText: '{"detail": "Rate limit exceeded"}',
  meta: {
    requestUrl: 'https://api.cryptopanic.com/posts/?auth_token=[REDACTED]'
  }
}
```

## Best Practices

1. **Always redact sensitive data** (tokens, passwords) from URLs before logging
2. **Use `toHttpError`** instead of manually throwing errors
3. **Keep domain errors separate** - HTTP errors are for protocol issues, not business logic
4. **Tag errors with service** - helps debugging in multi-service architectures
5. **Preserve response body** - useful for debugging API issues

## Migration Guide

### Before (per-service errors)

```typescript
// ❌ Old approach: duplicated in each client
if (response.status === 401) {
  throw new UnauthorizedError('Invalid token');
}
if (response.status === 429) {
  throw new RateLimitError('Too many requests', retryAfter);
}
```

### After (centralized)

```typescript
// ✅ New approach: single handler
if (!response.ok) {
  await toHttpError(response, SERVICE, url);
}
```

## Related Files

- Domain-specific errors: `lib/clients/{service}/{service}.error.ts`
- Example client: `lib/clients/cryptopanic/cryptopanic.client.ts`
