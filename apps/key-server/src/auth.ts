import { bearerToken, HttpError } from './http';
import { findTokenOwner, tokenHash } from './db';
import type { SubscriptionRow } from './db';
import { planByName } from './plans';
import type { Plan } from './plans';
import type { Env } from './env';

export interface Authenticated {
  subscription: SubscriptionRow;
  plan: Plan;
  /** Customer organisation name (becomes the key's licensee). */
  org: string;
}

/**
 * Resolve the request's bearer token to its subscription.
 * 401 `missing_token` / `invalid_token` / `token_revoked`. Does NOT check the subscription's status:
 * use {@link requireActive} where a live subscription is needed.
 */
export async function authenticate(request: Request, env: Env): Promise<Authenticated> {
  const token = bearerToken(request);
  const owner = await findTokenOwner(env.DB, await tokenHash(token));
  if (!owner) throw new HttpError(401, 'invalid_token', 'unknown token', { 'WWW-Authenticate': 'Bearer' });
  if (owner.revokedAt !== null) throw new HttpError(401, 'token_revoked', 'this token has been revoked', { 'WWW-Authenticate': 'Bearer' });
  const plan = planByName(owner.subscription.plan);
  if (!plan) throw new HttpError(500, 'internal_error', 'subscription has an unknown plan');
  return { subscription: owner.subscription, plan, org: owner.org };
}

/**
 * Require an `active` subscription that has not passed its `period_end`.
 * 403 `subscription_inactive` or `subscription_expired`.
 */
export function requireActive(sub: SubscriptionRow, nowSeconds: number): void {
  if (sub.status !== 'active') throw new HttpError(403, 'subscription_inactive', `subscription is ${sub.status}`);
  if (nowSeconds >= sub.period_end) throw new HttpError(403, 'subscription_expired', 'the subscription period has ended');
}
