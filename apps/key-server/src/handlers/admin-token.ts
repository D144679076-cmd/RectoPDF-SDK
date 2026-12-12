import { requireAdmin } from '../auth';
import { generateToken, isUuid } from '../crypto';
import { rotateTokens, subscriptionExists, tokenHash } from '../db';
import { nowSeconds } from '../env';
import type { Deps, Env } from '../env';
import { HttpError, json } from '../http';

/**
 * `POST /admin/subscriptions/:id/token`: hand-over of a token by the maintainer (until an email provider exists).
 *
 * Guarded by `Authorization: Bearer <ADMIN_TOKEN>`. Revokes every live token of the subscription and returns ONE
 * new token (shown once, only its SHA-256 hash is stored): `200 { token, subscriptionId, revokedTokens }`.
 * Works for any subscription, also a lapsed one. 404 `subscription_not_found` for an unknown or malformed id.
 * Needs no body.
 */
export async function handleAdminRotateToken(request: Request, env: Env, deps: Deps, subscriptionId: string): Promise<Response> {
  await requireAdmin(request, env);
  if (!isUuid(subscriptionId) || !(await subscriptionExists(env.DB, subscriptionId))) {
    throw new HttpError(404, 'subscription_not_found', 'no such subscription');
  }
  const token = generateToken();
  const revokedTokens = await rotateTokens(env.DB, subscriptionId, await tokenHash(token), nowSeconds(deps), 'admin.token.rotate');
  return json({ token, subscriptionId, revokedTokens });
}
