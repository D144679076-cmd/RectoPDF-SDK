/**
 * Plans as configuration (decisions of 2026-12-12, see PLAN/license-key-server-pricing-plan-*.md).
 *
 * Every plan unlocks ALL features. The engine still has three tiers (Free/Pro/Enterprise), so every
 * key is minted with the highest tier byte; task L1 will collapse the engine tiers into one and this
 * constant can then change in one place.
 */

export type PlanName = 'community' | 'dev' | 'enterprise';
export type ActivationKind = 'seat' | 'server';

/** Engine tier byte for "everything unlocked": `Tier::Enterprise = 2` in `src/license/mod.rs`. */
export const FULL_ACCESS_TIER = 2;

export interface Plan {
  readonly name: PlanName;
  /** Max distinct seat activations (developers); `null` = unlimited. */
  readonly seats: number | null;
  /** Max domains a key may be locked to; `null` = unlimited (and the key then carries NO domain list). */
  readonly domains: number | null;
  /** Max distinct server activations; `null` = unlimited. */
  readonly servers: number | null;
  /** Validity of one issued key, in days (never beyond the subscription's `period_end`). */
  readonly keyDays: number;
  /** Engine tier byte written into every key of this plan. */
  readonly tier: number;
}

export const PLANS: Readonly<Record<PlanName, Plan>> = {
  community: { name: 'community', seats: 2, domains: 3, servers: 3, keyDays: 365, tier: FULL_ACCESS_TIER },
  dev: { name: 'dev', seats: 2, domains: 3, servers: 3, keyDays: 35, tier: FULL_ACCESS_TIER },
  enterprise: { name: 'enterprise', seats: null, domains: null, servers: null, keyDays: 35, tier: FULL_ACCESS_TIER },
};

/** The plan configuration for a stored plan name, or `undefined` for an unknown value. */
export function planByName(name: string): Plan | undefined {
  return Object.prototype.hasOwnProperty.call(PLANS, name) ? PLANS[name as PlanName] : undefined;
}

/** Slot limit of `plan` for an activation kind (`null` = unlimited). */
export function limitFor(plan: Plan, kind: ActivationKind): number | null {
  return kind === 'seat' ? plan.seats : plan.servers;
}

/** True when keys of this plan carry the subscription's domain list (false for unlimited-domain plans). */
export function carriesDomains(plan: Plan): boolean {
  return plan.domains !== null;
}

export const SECONDS_PER_DAY = 86_400;

/**
 * Expiry (Unix seconds) of a key issued at `nowSeconds`:
 * `min(now + keyDays, subscription.period_end)`.
 */
export function keyExpiry(plan: Plan, nowSeconds: number, periodEnd: number): number {
  return Math.min(nowSeconds + plan.keyDays * SECONDS_PER_DAY, periodEnd);
}
