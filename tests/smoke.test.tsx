import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { axe } from 'vitest-axe';
import apiHandler from '../api/dispatch';
import { handleDispatchRequest, handleHealthzRequest } from '../server/handler';
import { createCache } from '../server/cache';
import { createRateLimiter } from '../server/rateLimit';
import { allocateUnits } from '../shared/allocator';
import { selectRoute } from '../shared/routing';
import { App } from '../src/App';

describe('PromptWars baseline smoke suite', () => {
  it('computes deterministic unit allocation and routing', () => {
    expect(allocateUnits(3, 5)).toBe(3);
    expect(allocateUnits(7, 5)).toBe(5);
    expect(allocateUnits(0, 5)).toBe(0);
    expect(selectRoute('Need medical triage support')).toBe('medical-response');
    expect(selectRoute('Routine check')).toBe('general-dispatch');
  });

  it('handles healthz, dispatch validation, caching, and rate limiting', async () => {
    const health = handleHealthzRequest();
    expect(health).toEqual({ status: 200, body: { status: 'ok' } });

    const invalid = await handleDispatchRequest({ scenarioId: '' }, '127.0.0.1');
    expect(invalid.status).toBe(400);

    const valid = await handleDispatchRequest(
      { scenarioId: 'baseline-triage', prompt: 'Medical triage check' },
      '127.0.0.1',
    );
    expect(valid.status).toBe(200);

    const cached = await handleDispatchRequest(
      { scenarioId: 'baseline-triage', prompt: 'Medical triage check' },
      '127.0.0.1',
    );
    expect(cached.status).toBe(200);

    const cache = createCache<string>(100);
    cache.set('k', 'v');
    expect(cache.get('k')).toBe('v');
    expect(cache.get('missing')).toBeUndefined();

    const limiter = createRateLimiter(1, 1000);
    expect(limiter.allow('ip-1')).toBe(true);
    expect(limiter.allow('ip-1')).toBe(false);
  });

  it('handles Vercel API adapter method check and dispatch', async () => {
    let statusCode = 0;
    let payload: unknown;
    const mockRes = {
      status(code: number) {
        statusCode = code;
        return mockRes;
      },
      json(body: unknown) {
        payload = body;
      },
    };

    await apiHandler({ method: 'GET', headers: {} }, mockRes);
    expect(statusCode).toBe(405);

    await apiHandler(
      {
        method: 'POST',
        body: { scenarioId: 'baseline-triage', prompt: 'Routine check' },
        headers: { 'x-forwarded-for': '10.0.0.1' },
      },
      mockRes,
    );
    expect(statusCode).toBe(200);
    expect(payload).toMatchObject({ status: 'ok' });
  });

  it('renders accessible App baseline with zero axe violations', async () => {
    const { container } = render(<App />);
    expect(screen.getByRole('heading', { name: 'PromptWars PS 02' })).toBeInTheDocument();
    expect(screen.getByText('Baseline Ready')).toBeInTheDocument();

    const results = await axe(container);
    expect(results.violations).toEqual([]);
  });
});
