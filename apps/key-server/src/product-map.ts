/** The `PRODUCT_PLAN_MAP` variable: which provider product buys which plan. */

import type { PlanName } from './plans';

/** Plans a product may map to. `community` is free and has its own sign-up. */
export type PaidPlanName = Extract<PlanName, 'dev' | 'enterprise'>;

/** `PRODUCT_PLAN_MAP` is unset or invalid. Mapped to `500 misconfigured`. */
export class ProductMapError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ProductMapError';
  }
}

const MAX_PRODUCT_REF_CHARS = 128;

/**
 * Parse `PRODUCT_PLAN_MAP`: a JSON object `{ "<provider product id>": "dev" | "enterprise" }`.
 * An empty object is valid (every product is then unknown); an unset variable, invalid JSON, a non-object,
 * an empty or over-long key, or any plan other than `dev` / `enterprise` is an error.
 */
export function parseProductPlanMap(raw: string | undefined): ReadonlyMap<string, PaidPlanName> {
  if (raw === undefined || raw.trim() === '') throw new ProductMapError('PRODUCT_PLAN_MAP is not set');
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new ProductMapError('PRODUCT_PLAN_MAP is not valid JSON');
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) throw new ProductMapError('PRODUCT_PLAN_MAP must be a JSON object');
  const map = new Map<string, PaidPlanName>();
  for (const [product, plan] of Object.entries(parsed)) {
    if (product.length === 0 || product.length > MAX_PRODUCT_REF_CHARS) throw new ProductMapError('PRODUCT_PLAN_MAP has an invalid product id');
    if (plan !== 'dev' && plan !== 'enterprise') throw new ProductMapError("PRODUCT_PLAN_MAP values must be 'dev' or 'enterprise'");
    map.set(product, plan);
  }
  return map;
}
