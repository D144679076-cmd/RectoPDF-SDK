import { describe, expect, it, vi } from 'vitest';
import worker, { handle } from '../src/index';
import { call, cfg, COMMUNITY_BODY, T0 } from './helpers';

describe('routing and error handling', () => {
  it('unknown paths are 404 JSON; no endpoint is served on /', async () => {
    for (const path of ['/', '/v1', '/v1/unknown', '/admin', '/admin/subscriptions/x', '/v1/activations', '/v1/activations/a/b']) {
      const { res, body } = await call('GET', path);
      expect(res.status, path).toBe(404);
      expect(body['error']).toBe('not_found');
    }
  });

  it('error bodies are JSON with a machine code and a message, and are never cached', async () => {
    const { res, body } = await call('POST', '/v1/community', { body: {} });
    expect(res.status).toBe(400);
    expect(res.headers.get('Content-Type')).toBe('application/json');
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    expect(Object.keys(body).sort()).toEqual(['error', 'message']);
  });

  it('an unexpected failure is a generic 500 that leaks nothing', async () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const broken = {
      ...cfg(),
      DB: {
        prepare: () => {
          throw new Error('boom: secret-internal-detail');
        },
        batch: () => {
          throw new Error('boom: secret-internal-detail');
        },
      } as unknown as D1Database,
    };
    const { res, body } = await call('POST', '/v1/community', { body: COMMUNITY_BODY, env: broken });
    expect(res.status).toBe(500);
    expect(body).toEqual({ error: 'internal_error', message: 'unexpected server error' });
    expect(JSON.stringify(body)).not.toContain('secret-internal-detail');
    expect(spy).toHaveBeenCalled();
    spy.mockRestore();
  });

  it('the default export serves requests with the real clock', async () => {
    const res = await worker.fetch(
      new Request('https://keys.test/v1/community', { method: 'POST', body: JSON.stringify(COMMUNITY_BODY) }),
      cfg(),
    );
    expect(res.status).toBe(201);
    const body = (await res.json()) as { periodEnd: string };
    expect(Date.parse(body.periodEnd)).toBeGreaterThan(T0);
  });

  it('handle() defaults to Date.now when no clock is injected', async () => {
    const res = await handle(new Request('https://keys.test/v1/unknown'), cfg());
    expect(res.status).toBe(404);
  });
});
