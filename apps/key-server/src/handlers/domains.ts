import { authenticate } from '../auth';
import { replaceDomains } from '../db';
import { nowSeconds } from '../env';
import type { Deps, Env } from '../env';
import { HttpError, json, readJsonObject } from '../http';
import { parseDomains } from '../validation';

/**
 * `PUT /v1/domains`: replace the subscription's domain list. Needs `Authorization: Bearer <token>`.
 *
 * Body: `{ domains: [1..plan limit patterns] }`, validated exactly like sign-up (lowercase exact host or `*.host`,
 * no duplicates, not normalised). The plans with a domain limit (`community`, `dev`: 3) get the list; `enterprise`
 * keys are unrestricted and carry no domain list, so every call is 400 `domains_not_allowed`. The change applies
 * to keys issued from now on (already issued keys keep their list until they expire). Also allowed on a lapsed
 * subscription (harmless, and it lets the owner fix the list before renewing). Audited as `domains.replace`
 * with the count only. Returns `200 { domains, limits }`.
 */
export async function handlePutDomains(request: Request, env: Env, deps: Deps): Promise<Response> {
  const { subscription, plan } = await authenticate(request, env);
  if (plan.domains === null) {
    throw new HttpError(400, 'domains_not_allowed', `the ${plan.name} plan has unlimited domains: its keys carry no domain list, so none can be set`);
  }
  const body = await readJsonObject(request);
  const domains = parseDomains(body['domains'], 1, plan.domains);
  await replaceDomains(env.DB, subscription.id, domains, nowSeconds(deps));
  return json({ domains, limits: { seats: plan.seats, domains: plan.domains, servers: plan.servers } });
}
