import { DispatchRequestSchema, DispatchResponseSchema } from '../shared/schemas';
import type { DispatchResponse } from '../shared/types';
import { createCache } from './cache';
import { createRateLimiter } from './rateLimit';
import { runDispatch } from './swarm';

export interface HandlerResult<T> {
  status: number;
  body: T;
}

const dispatchCache = createCache<DispatchResponse>(30_000);
const rateLimiter = createRateLimiter(30, 60_000);

/**
 * Handles liveness health check requests.
 */
export function handleHealthzRequest(): HandlerResult<{ status: 'ok' }> {
  return { status: 200, body: { status: 'ok' } };
}

/**
 * Validates, rate-limits, caches, and dispatches a scenario request.
 */
export function handleDispatchRequest(
  rawBody: unknown,
  clientIp: string,
): Promise<HandlerResult<DispatchResponse | { error: string }>> {
  if (!rateLimiter.allow(clientIp)) {
    return Promise.resolve({ status: 429, body: { error: 'Rate limit exceeded' } });
  }

  const parsed = DispatchRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return Promise.resolve({ status: 400, body: { error: 'Invalid dispatch request' } });
  }

  const cacheKey = `${parsed.data.scenarioId}:${parsed.data.prompt}`;
  const cached = dispatchCache.get(cacheKey);
  if (cached) {
    return Promise.resolve({ status: 200, body: cached });
  }

  const response = DispatchResponseSchema.parse(runDispatch(parsed.data));
  dispatchCache.set(cacheKey, response);
  return Promise.resolve({ status: 200, body: response });
}
