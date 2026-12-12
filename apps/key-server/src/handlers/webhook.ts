import { processBillingEvent, recordIgnoredDelivery } from '../billing';
import type { BillingOutcome, IssuedToken } from '../billing';
import { audit } from '../db';
import { pendingDelivery } from '../delivery';
import { nowSeconds } from '../env';
import type { Deps, Env } from '../env';
import { HttpError, json, readBodyBytes } from '../http';
import { parseProductPlanMap, ProductMapError } from '../product-map';
import { getProvider } from '../providers';
import { ProviderConfigError, WebhookVerificationError } from '../providers/types';

/** Largest webhook body accepted. Polar's subscription payload embeds the product (prices, benefits, medias). */
export const MAX_WEBHOOK_BODY_BYTES = 256 * 1024;

function misconfigured(what: string, e: Error): HttpError {
  console.error(`webhook misconfigured (${what}):`, e.message);
  return new HttpError(500, 'misconfigured', 'the webhook endpoint is not configured');
}

/**
 * `POST /webhook/:provider`: a payment provider's subscription webhook.
 *
 * Order of work, so that an unauthenticated request can never change anything:
 *  1. unknown provider -> 404; missing `POLAR_WEBHOOK_SECRET` -> 500 `misconfigured`;
 *  2. read the raw body (413 above 256 KiB) and verify signature + timestamp -> 401 `invalid_signature`
 *     (one answer for every failure, no database access);
 *  3. normalise the payload; events that are not subscription events, or are unusable, are recorded and answered 200;
 *  4. look the product up in `PRODUCT_PLAN_MAP` (unset or invalid -> 500 `misconfigured`, before any write);
 *  5. apply the event atomically ({@link processBillingEvent}); a new paying customer's token goes to
 *     `deps.delivery` (default: nothing is sent, `delivery.pending` is audited).
 *
 * Success is always 200 `{ received: true, outcome }` (`duplicate: true` for a replay), so the provider stops retrying.
 */
export async function handleWebhook(request: Request, env: Env, deps: Deps, providerName: string): Promise<Response> {
  const adapter = getProvider(providerName);
  if (!adapter) throw new HttpError(404, 'unknown_provider', 'no such payment provider');
  try {
    adapter.requireConfig(env);
  } catch (e) {
    if (e instanceof ProviderConfigError) throw misconfigured(adapter.name, e);
    throw e;
  }

  const input = { headers: request.headers, body: (await readBodyBytes(request, MAX_WEBHOOK_BODY_BYTES)) ?? new Uint8Array(0) };
  const now = nowSeconds(deps);
  try {
    await adapter.verify(input, env, now);
  } catch (e) {
    if (e instanceof WebhookVerificationError) {
      console.warn('webhook rejected:', e.reason);
      throw new HttpError(401, 'invalid_signature', 'the webhook signature could not be verified');
    }
    if (e instanceof ProviderConfigError) throw misconfigured(adapter.name, e);
    throw e;
  }

  const parsed = adapter.parse(input);
  if (parsed.kind === 'ignored') {
    const outcome = await recordIgnoredDelivery(env.DB, { provider: adapter.name, eventId: parsed.eventId, eventType: parsed.eventType, outcome: parsed.outcome }, now);
    return received(outcome);
  }

  let plan;
  try {
    plan = parseProductPlanMap(env.PRODUCT_PLAN_MAP).get(parsed.event.productRef);
  } catch (e) {
    if (e instanceof ProductMapError) throw misconfigured('PRODUCT_PLAN_MAP', e);
    throw e;
  }
  const result = await processBillingEvent(env.DB, parsed.event, plan, now);
  if (result.issued) await handOver(env, deps, result.issued, now);
  return received(result.outcome);
}

function received(outcome: BillingOutcome): Response {
  return json(outcome === 'duplicate' ? { received: true, duplicate: true } : { received: true, outcome });
}

/**
 * Give a new customer's token to the delivery service and audit the result (`delivery.sent`, `delivery.pending`
 * or `delivery.failed`). A delivery problem never fails the webhook: the subscription is already committed, a
 * provider retry would only be answered as a duplicate, and the maintainer can always mint a token with
 * `POST /admin/subscriptions/:id/token`. The token itself is never logged or stored.
 */
async function handOver(env: Env, deps: Deps, issued: IssuedToken, now: number): Promise<void> {
  let status: 'sent' | 'pending' | 'failed';
  let detail = `plan=${issued.plan}`;
  if (issued.email === '') {
    status = 'pending';
    detail += ' reason=no_email';
  } else {
    try {
      status = (await (deps.delivery ?? pendingDelivery).deliver({ email: issued.email, token: issued.token, plan: issued.plan, subscriptionId: issued.subscriptionId })).status;
    } catch (e) {
      console.error('token delivery failed:', e instanceof Error ? e.name : 'unknown');
      status = 'failed';
    }
  }
  await audit(env.DB, now, issued.subscriptionId, `delivery.${status}`, detail);
}
