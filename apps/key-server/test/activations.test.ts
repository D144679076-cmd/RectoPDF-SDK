import { env } from 'cloudflare:test';
import { describe, expect, it } from 'vitest';
import { adminSub, call, countRows, refresh, S0, signup } from './helpers';

describe('DELETE /v1/activations/:id', () => {
  it('frees a slot: a 3rd seat is rejected until one activation is deleted', async () => {
    const { token } = await adminSub();
    const a = await refresh(token, 'dev-a');
    await refresh(token, 'dev-b');
    expect((await refresh(token, 'dev-c')).res.status).toBe(409);

    const del = await call('DELETE', `/v1/activations/${a.body['activationId']}`, { token });
    expect(del.res.status).toBe(200);
    expect(del.body).toEqual({ deleted: true, id: a.body['activationId'] });

    expect((await refresh(token, 'dev-c')).res.status).toBe(200);
    expect((await refresh(token, 'dev-a')).res.status).toBe(409); // the freed device is now a newcomer
    const status = await call('GET', '/v1/status', { token });
    expect(status.body['usage']).toEqual({ seats: 2, servers: 0 });
  });

  it('freeing a server slot does not touch seats', async () => {
    const { token } = await adminSub();
    const servers = [];
    for (const d of ['s1', 's2', 's3']) servers.push((await refresh(token, d, 'server')).body['activationId']);
    await refresh(token, 'p1', 'seat');
    expect((await refresh(token, 's4', 'server')).res.status).toBe(409);
    await call('DELETE', `/v1/activations/${servers[0]}`, { token });
    expect((await refresh(token, 's4', 'server')).res.status).toBe(200);
    expect((await call('GET', '/v1/status', { token })).body['usage']).toEqual({ seats: 1, servers: 3 });
  });

  it('a second delete of the same id is 404', async () => {
    const { token } = await adminSub();
    const a = await refresh(token, 'dev-a');
    const url = `/v1/activations/${a.body['activationId']}`;
    expect((await call('DELETE', url, { token })).res.status).toBe(200);
    const again = await call('DELETE', url, { token });
    expect(again.res.status).toBe(404);
    expect(again.body['error']).toBe('activation_not_found');
  });

  it("cannot delete another subscription's activation: 404, and the other slot stays", async () => {
    const mine = await adminSub({ email: 'me@me.example' });
    const theirs = await adminSub({ email: 'them@them.example' });
    const their = await refresh(theirs.token, 'their-device');
    const attempt = await call('DELETE', `/v1/activations/${their.body['activationId']}`, { token: mine.token });
    expect(attempt.res.status).toBe(404);
    expect(attempt.body['error']).toBe('activation_not_found');
    expect(await countRows('activations', 'subscription_id = ?', theirs.subscriptionId)).toBe(1);
  });

  it.each(['not-a-uuid', '12345', 'A'.repeat(36), '00000000-0000-0000-0000-000000000000', '..%2F..'])('404 for the id %s', async (id) => {
    const { token } = await adminSub();
    const { res, body } = await call('DELETE', `/v1/activations/${id}`, { token });
    expect(res.status).toBe(404);
    expect(body['error']).toBe('activation_not_found');
  });

  it('writes an audit row without the device id', async () => {
    const { token, subscriptionId } = await adminSub();
    const a = await refresh(token, 'dev-a');
    await call('DELETE', `/v1/activations/${a.body['activationId']}`, { token });
    const rows = await env.DB.prepare("SELECT at, detail FROM audit WHERE subscription_id = ? AND action = 'activation.delete'").bind(subscriptionId).all();
    expect(rows.results).toEqual([{ at: S0, detail: '' }]);
  });

  it('works on a lapsed subscription (freeing a slot is harmless) but not with a revoked token', async () => {
    const { token, subscriptionId } = await signup();
    const a = await refresh(token, 'd1');
    const later = Date.UTC(2028, 0, 1);
    expect((await call('DELETE', `/v1/activations/${a.body['activationId']}`, { token, now: later })).res.status).toBe(200);
    const b = await refresh(token, 'd2');
    await env.DB.prepare('UPDATE tokens SET revoked_at = ? WHERE subscription_id = ?').bind(S0, subscriptionId).run();
    const revoked = await call('DELETE', `/v1/activations/${b.body['activationId']}`, { token });
    expect(revoked.res.status).toBe(401);
    expect(await countRows('activations', 'subscription_id = ?', subscriptionId)).toBe(1);
  });

  it('401 without a valid token; 405 for other methods', async () => {
    const { token } = await adminSub();
    const a = await refresh(token, 'dev-a');
    const url = `/v1/activations/${a.body['activationId']}`;
    expect((await call('DELETE', url)).res.status).toBe(401);
    expect((await call('DELETE', url, { token: 'recto_wrong' })).res.status).toBe(401);
    const get = await call('GET', url, { token });
    expect(get.res.status).toBe(405);
    expect(get.res.headers.get('Allow')).toBe('DELETE');
    expect(await countRows('activations', 'id = ?', a.body['activationId'])).toBe(1);
  });
});
