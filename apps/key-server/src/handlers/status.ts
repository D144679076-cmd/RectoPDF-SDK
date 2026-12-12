import { authenticate } from '../auth';
import { listActivations, listDomains } from '../db';
import { iso } from '../env';
import type { Env } from '../env';
import { json } from '../http';

/**
 * `GET /v1/status`: the subscription behind the bearer token.
 *
 * Works for any non-revoked token, also when the subscription has lapsed, so an owner can see why
 * refresh fails. Returns plan, status, period end, limits (`null` = unlimited), seats/servers used,
 * the domains and the activations (ids and timestamps only).
 */
export async function handleStatus(request: Request, env: Env): Promise<Response> {
  const { subscription, plan } = await authenticate(request, env);
  const [domains, activations] = await Promise.all([listDomains(env.DB, subscription.id), listActivations(env.DB, subscription.id)]);
  return json({
    plan: plan.name,
    status: subscription.status,
    periodEnd: iso(subscription.period_end),
    keyDays: plan.keyDays,
    limits: { seats: plan.seats, domains: plan.domains, servers: plan.servers },
    usage: {
      seats: activations.filter((a) => a.kind === 'seat').length,
      servers: activations.filter((a) => a.kind === 'server').length,
    },
    domains,
    activations: activations.map((a) => ({ id: a.id, kind: a.kind, firstSeen: iso(a.first_seen), lastSeen: iso(a.last_seen) })),
  });
}
