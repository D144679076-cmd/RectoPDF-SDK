/**
 * Recto key server: a Cloudflare Worker (+ D1) that ONLY manages license keys.
 *
 * Routes (JSON):
 *   POST   /v1/community            free Community sign-up, returns a token
 *   POST   /v1/refresh              token + device -> signed license key (enforces seat/server limits)
 *   GET    /v1/status               plan, period, limits, usage, domains
 *   DELETE /v1/activations/:id      free a seat/server slot
 *   PUT    /v1/domains              replace the subscription's domain list
 *   POST   /admin/subscriptions     manual dev/enterprise subscription (ADMIN_TOKEN)
 *   POST   /admin/subscriptions/:id/token   revoke the old tokens and mint a new one (ADMIN_TOKEN)
 *   POST   /webhook/:provider       payment-provider webhook (signature verified; `polar`)
 *
 * Privacy: stores only email, organisation name and domains as personal data; tokens and device ids
 * only as SHA-256 hashes. See README.md.
 */

import type { Deps, Env } from './env';
import { handleDeleteActivation } from './handlers/activations';
import { handleAdminCreateSubscription } from './handlers/admin';
import { handleAdminRotateToken } from './handlers/admin-token';
import { handleCommunity } from './handlers/community';
import { handlePutDomains } from './handlers/domains';
import { handleRefresh } from './handlers/refresh';
import { handleStatus } from './handlers/status';
import { handleWebhook } from './handlers/webhook';
import { errorResponse, HttpError, json } from './http';
import { getProvider } from './providers';
import { SignerConfigError } from './signer';

export type { Deps, Env } from './env';

function methodNotAllowed(allow: string): HttpError {
  return new HttpError(405, 'method_not_allowed', `use ${allow}`, { Allow: allow });
}

async function route(request: Request, env: Env, deps: Deps): Promise<Response> {
  const path = new URL(request.url).pathname;
  const method = request.method;

  if (path === '/v1/community') {
    if (method !== 'POST') throw methodNotAllowed('POST');
    return handleCommunity(request, env, deps);
  }
  if (path === '/v1/refresh') {
    if (method !== 'POST') throw methodNotAllowed('POST');
    return handleRefresh(request, env, deps);
  }
  if (path === '/v1/status') {
    if (method !== 'GET') throw methodNotAllowed('GET');
    return handleStatus(request, env);
  }
  if (path === '/v1/domains') {
    if (method !== 'PUT') throw methodNotAllowed('PUT');
    return handlePutDomains(request, env, deps);
  }
  const activation = /^\/v1\/activations\/([^/]+)$/.exec(path);
  if (activation) {
    if (method !== 'DELETE') throw methodNotAllowed('DELETE');
    return handleDeleteActivation(request, env, deps, activation[1]!);
  }
  if (path === '/admin/subscriptions') {
    if (method !== 'POST') throw methodNotAllowed('POST');
    return handleAdminCreateSubscription(request, env, deps);
  }
  const rotate = /^\/admin\/subscriptions\/([^/]+)\/token$/.exec(path);
  if (rotate) {
    if (method !== 'POST') throw methodNotAllowed('POST');
    return handleAdminRotateToken(request, env, deps, rotate[1]!);
  }
  const webhook = /^\/webhook\/([^/]+)$/.exec(path);
  if (webhook) {
    if (!getProvider(webhook[1]!)) throw new HttpError(404, 'unknown_provider', 'no such payment provider');
    if (method !== 'POST') throw methodNotAllowed('POST');
    return handleWebhook(request, env, deps, webhook[1]!);
  }
  throw new HttpError(404, 'not_found', 'no such endpoint');
}

/** Route one request. Exported for tests (with an injected clock and signer). */
export async function handle(request: Request, env: Env, deps: Deps = { now: Date.now }): Promise<Response> {
  try {
    return await route(request, env, deps);
  } catch (e) {
    if (e instanceof HttpError) return errorResponse(e);
    if (e instanceof SignerConfigError) {
      console.error('misconfigured signer:', e.message);
      return json({ error: 'misconfigured', message: 'the server cannot issue keys right now' }, 500);
    }
    // Never echo internals to the client; log only what helps the maintainer (no request data).
    console.error('unhandled error:', e instanceof Error ? `${e.name}: ${e.message.slice(0, 200)}` : 'unknown');
    return json({ error: 'internal_error', message: 'unexpected server error' }, 500);
  }
}

export default {
  fetch: (request: Request, env: Env): Promise<Response> => handle(request, env),
} satisfies ExportedHandler<Env>;
