/**
 * Token handover: how a paying customer receives the bearer token of a new subscription.
 *
 * The email provider is NOT chosen yet (task K3). Until it is, the production default is
 * {@link pendingDelivery}, which sends nothing and reports `pending`; the webhook handler then records the
 * audit action `delivery.pending` and the maintainer hands the token over with
 * `POST /admin/subscriptions/:id/token`. The plaintext token must never be logged or stored by an
 * implementation: it exists only in the call arguments.
 */

import type { PlanName } from './plans';

export interface TokenMessage {
  /** The customer's address (may be an empty string when the provider gave none). */
  email: string;
  /** The plaintext bearer token. Never log it or store it. */
  token: string;
  plan: PlanName;
  subscriptionId: string;
}

/** `sent`: handed to the customer. `pending`: nothing was sent, a human must hand the token over. */
export type DeliveryStatus = 'sent' | 'pending';

export interface TokenDelivery {
  /** Deliver one token. May throw: the handler then records `delivery.failed` (the token is discarded). */
  deliver(message: TokenMessage): Promise<{ status: DeliveryStatus }>;
}

/** The default: no email provider is configured, so nothing is delivered and the token is dropped. */
export const pendingDelivery: TokenDelivery = {
  deliver: async () => ({ status: 'pending' }),
};
