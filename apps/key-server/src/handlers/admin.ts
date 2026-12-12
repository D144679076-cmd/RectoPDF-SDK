import { constantTimeEqual, generateToken, isUuid } from '../crypto';
import { createSubscription, customerExists, tokenHash } from '../db';
import { iso, nowSeconds } from '../env';
import type { Deps, Env } from '../env';
import { bearerToken, HttpError, json, readJsonObject } from '../http';
import { PLANS, SECONDS_PER_DAY } from '../plans';
import type { PlanName } from '../plans';
import { parseDomains, parseEmail, parseOrg } from '../validation';

const MIN_ADMIN_TOKEN_CHARS = 16;
/** Sanity bound for `periodEnd`: catches seconds/milliseconds mix-ups and typos in the year. */
const MAX_PERIOD_DAYS = 3660;
const MAX_PROVIDER_REF_CHARS = 128;

/** Guard for `/admin/*`: constant-time compare against the `ADMIN_TOKEN` secret; unset or short secret fails closed. */
async function requireAdmin(request: Request, env: Env): Promise<void> {
  const secret = env.ADMIN_TOKEN;
  if (!secret || secret.length < MIN_ADMIN_TOKEN_CHARS) {
    throw new HttpError(500, 'misconfigured', 'ADMIN_TOKEN is not set (or too short)');
  }
  let presented: string;
  try {
    presented = bearerToken(request);
  } catch {
    throw new HttpError(401, 'unauthorized', 'admin token required', { 'WWW-Authenticate': 'Bearer' });
  }
  if (!(await constantTimeEqual(presented, secret))) {
    throw new HttpError(401, 'unauthorized', 'admin token required', { 'WWW-Authenticate': 'Bearer' });
  }
}

function parsePeriodEnd(v: unknown, now: number): number {
  const ms = typeof v === 'string' ? Date.parse(v) : Number.NaN;
  if (Number.isNaN(ms)) throw new HttpError(400, 'invalid_period_end', 'periodEnd must be an ISO-8601 date-time string');
  const seconds = Math.floor(ms / 1000);
  if (seconds <= now) throw new HttpError(400, 'invalid_period_end', 'periodEnd must be in the future');
  if (seconds > now + MAX_PERIOD_DAYS * SECONDS_PER_DAY) throw new HttpError(400, 'invalid_period_end', 'periodEnd is more than 10 years away');
  return seconds;
}

/**
 * `POST /admin/subscriptions`: create a `dev` or `enterprise` subscription by hand (manual sales, until
 * payment webhooks exist in task K2). Guarded by `Authorization: Bearer <ADMIN_TOKEN>`.
 *
 * Body: `{ plan: 'dev' | 'enterprise', periodEnd: ISO-8601, providerRef?: string,
 *          customerId?: uuid  |  email + org, domains }`.
 * `dev` needs 1..3 domains; `enterprise` must have none (its keys are unrestricted). Without
 * `customerId` a new customer is created from `email` and `org`. Returns 201 with the new
 * subscription and a bearer token (shown once).
 */
export async function handleAdminCreateSubscription(request: Request, env: Env, deps: Deps): Promise<Response> {
  await requireAdmin(request, env);
  const body = await readJsonObject(request);
  const now = nowSeconds(deps);

  const planName = body['plan'];
  if (planName !== 'dev' && planName !== 'enterprise') {
    throw new HttpError(400, 'invalid_plan', "plan must be 'dev' or 'enterprise' (community uses POST /v1/community)");
  }
  const plan = PLANS[planName as PlanName];
  const periodEnd = parsePeriodEnd(body['periodEnd'], now);

  let providerRef: string | null = null;
  if (body['providerRef'] !== undefined) {
    const ref = body['providerRef'];
    if (typeof ref !== 'string' || ref.length === 0 || ref.length > MAX_PROVIDER_REF_CHARS) {
      throw new HttpError(400, 'invalid_provider_ref', `providerRef must be a string of 1 to ${MAX_PROVIDER_REF_CHARS} characters`);
    }
    providerRef = ref;
  }

  let domains: string[];
  if (plan.domains === null) {
    const given = body['domains'];
    if (given !== undefined && !(Array.isArray(given) && given.length === 0)) {
      throw new HttpError(400, 'domains_not_allowed', `the ${plan.name} plan has unlimited domains: its keys carry no domain list, so none may be given`);
    }
    domains = [];
  } else {
    domains = parseDomains(body['domains'], 1, plan.domains);
  }

  let customerId: string | undefined;
  let email: string | undefined;
  let org: string | undefined;
  if (body['customerId'] !== undefined) {
    const id = body['customerId'];
    if (typeof id !== 'string' || !isUuid(id) || !(await customerExists(env.DB, id))) {
      throw new HttpError(404, 'customer_not_found', 'no such customerId');
    }
    customerId = id;
  } else {
    email = parseEmail(body['email']);
    org = parseOrg(body['org']);
  }

  const token = generateToken();
  const created = await createSubscription(env.DB, {
    customerId,
    email,
    org,
    revenueAttested: false,
    plan: plan.name,
    provider: 'manual',
    providerRef,
    periodEnd,
    domains,
    tokenHash: await tokenHash(token),
    now,
    auditAction: 'admin.subscription.create',
  });
  return json(
    {
      token,
      customerId: created.customerId,
      subscriptionId: created.subscriptionId,
      plan: plan.name,
      periodEnd: iso(periodEnd),
      domains,
      limits: { seats: plan.seats, domains: plan.domains, servers: plan.servers },
    },
    201,
  );
}
