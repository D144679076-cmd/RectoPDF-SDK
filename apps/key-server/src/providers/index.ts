/** Registry of payment-provider adapters. Adding a provider = one adapter file + one line here. */

import { polarAdapter } from './polar';
import type { ProviderAdapter } from './types';

const ADAPTERS: ReadonlyMap<string, ProviderAdapter> = new Map([[polarAdapter.name, polarAdapter]]);

/** The adapter for a `/webhook/:provider` path segment, or `undefined` for an unknown provider. */
export function getProvider(name: string): ProviderAdapter | undefined {
  return ADAPTERS.get(name);
}

export type { BillingEvent, BillingStatus, ProviderAdapter } from './types';
