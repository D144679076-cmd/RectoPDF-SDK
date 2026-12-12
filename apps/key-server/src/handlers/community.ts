import { generateToken } from '../crypto';
import { createSubscription, tokenHash } from '../db';
import { iso, nowSeconds } from '../env';
import type { Deps, Env } from '../env';
import { HttpError, json, readJsonObject } from '../http';
import { PLANS, SECONDS_PER_DAY } from '../plans';
import { parseDomains, parseEmail, parseOrg } from '../validation';

/**
 * `POST /v1/community`: free Community sign-up for companies under the revenue threshold.
 *
 * Body: `{ email, org, domains: [1..3 patterns], revenueUnder100k: true }`. Creates the customer and a
 * 365-day community subscription and returns a fresh bearer token. The token is shown once; only its
 * SHA-256 hash is stored. Responds 201.
 */
export async function handleCommunity(request: Request, env: Env, deps: Deps): Promise<Response> {
  const body = await readJsonObject(request);
  const plan = PLANS.community;
  const email = parseEmail(body['email']);
  const org = parseOrg(body['org']);
  const domains = parseDomains(body['domains'], 1, plan.domains ?? 1);
  if (body['revenueUnder100k'] !== true) {
    throw new HttpError(400, 'revenue_attestation_required', 'revenueUnder100k must be true: Community is for companies under the revenue threshold');
  }

  const now = nowSeconds(deps);
  const periodEnd = now + plan.keyDays * SECONDS_PER_DAY;
  const token = generateToken();
  const { subscriptionId } = await createSubscription(env.DB, {
    email,
    org,
    revenueAttested: true,
    plan: 'community',
    provider: 'community',
    providerRef: null,
    periodEnd,
    domains,
    tokenHash: await tokenHash(token),
    now,
    auditAction: 'community.signup',
  });
  return json(
    {
      token,
      subscriptionId,
      plan: plan.name,
      periodEnd: iso(periodEnd),
      domains,
      limits: { seats: plan.seats, domains: plan.domains, servers: plan.servers },
    },
    201,
  );
}
