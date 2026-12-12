import { authenticate, requireActive } from '../auth';
import { audit, deviceHash, listDomains, registerActivation } from '../db';
import { iso, nowSeconds } from '../env';
import type { Deps, Env } from '../env';
import { HttpError, json, readJsonObject } from '../http';
import { encodeLicenseKey } from '../license';
import { carriesDomains, keyExpiry, limitFor } from '../plans';
import type { ActivationKind } from '../plans';
import { signerFromEnv } from '../signer';

const MAX_DEVICE_ID_CHARS = 200;

function parseKind(v: unknown): ActivationKind {
  if (v === 'seat' || v === 'server') return v;
  throw new HttpError(400, 'invalid_kind', "kind must be 'seat' or 'server'");
}

function parseDeviceId(v: unknown): string {
  if (typeof v !== 'string' || v.length === 0 || v.length > MAX_DEVICE_ID_CHARS) {
    throw new HttpError(400, 'invalid_device_id', `deviceId must be a string of 1 to ${MAX_DEVICE_ID_CHARS} characters`);
  }
  return v;
}

/**
 * `POST /v1/refresh`: exchange a bearer token for a fresh license key.
 *
 * Needs `Authorization: Bearer <token>` and `{ deviceId, kind: 'seat' | 'server' }`. The token must not
 * be revoked and the subscription must be active and within its period. A known device re-uses its
 * slot (and refreshes `last_seen`); a new device takes a slot unless the plan's limit for that kind is
 * reached (409 `seat_limit_reached` / `server_limit_reached`). A plan limited to domains (`community`, `dev`)
 * needs at least one domain (409 `domains_required`, nothing consumed). Returns
 * `{ key, expiresAt, plan, kind, activationId }`; the key expires at `min(now + keyDays, period_end)`.
 */
export async function handleRefresh(request: Request, env: Env, deps: Deps): Promise<Response> {
  const { subscription, plan, org } = await authenticate(request, env);
  const now = nowSeconds(deps);
  requireActive(subscription, now);
  const body = await readJsonObject(request);
  const kind = parseKind(body['kind']);
  const deviceId = parseDeviceId(body['deviceId']);

  // Build and sign the key BEFORE taking a slot: a misconfigured signer must not consume activations.
  const signer = deps.signer ?? (await signerFromEnv(env));
  const expiresAt = keyExpiry(plan, now, subscription.period_end);
  const domains = carriesDomains(plan) ? await listDomains(env.DB, subscription.id) : [];
  if (carriesDomains(plan) && domains.length === 0) {
    // A key without a domain list is UNRESTRICTED. Subscriptions created by a payment webhook start without
    // domains, so never mint such a key for a plan that is limited to domains.
    throw new HttpError(409, 'domains_required', 'set the domains this subscription may be used on with PUT /v1/domains first');
  }
  const key = await encodeLicenseKey({ tier: plan.tier, expiry: expiresAt, licensee: org, domains }, signer);

  const slot = await registerActivation(env.DB, {
    subscriptionId: subscription.id,
    kind,
    deviceHash: await deviceHash(subscription.id, deviceId),
    limit: limitFor(plan, kind),
    now,
  });
  if (!slot.ok) {
    await audit(env.DB, now, subscription.id, 'activation.limit', `kind=${kind}`);
    throw new HttpError(
      409,
      `${kind}_limit_reached`,
      `the ${plan.name} plan allows ${limitFor(plan, kind)} ${kind} activation(s); free one with DELETE /v1/activations/:id`,
    );
  }
  if (slot.created) await audit(env.DB, now, subscription.id, 'activation.create', `kind=${kind}`);
  await audit(env.DB, now, subscription.id, 'key.issue', `kind=${kind} exp=${expiresAt}`);
  return json({ key, expiresAt: iso(expiresAt), plan: plan.name, kind, activationId: slot.id });
}
