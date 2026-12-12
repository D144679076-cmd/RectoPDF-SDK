import { authenticate } from '../auth';
import { isUuid } from '../crypto';
import { audit, deleteActivation } from '../db';
import { nowSeconds } from '../env';
import type { Deps, Env } from '../env';
import { HttpError, json } from '../http';

/**
 * `DELETE /v1/activations/:id`: free one seat/server slot of the caller's own subscription.
 *
 * 404 `activation_not_found` when the id does not exist or belongs to another subscription (the two
 * cases are indistinguishable on purpose). Allowed on lapsed subscriptions: freeing a slot is harmless.
 */
export async function handleDeleteActivation(request: Request, env: Env, deps: Deps, id: string): Promise<Response> {
  const { subscription } = await authenticate(request, env);
  if (!isUuid(id) || !(await deleteActivation(env.DB, subscription.id, id))) {
    throw new HttpError(404, 'activation_not_found', 'no such activation in this subscription');
  }
  await audit(env.DB, nowSeconds(deps), subscription.id, 'activation.delete');
  return json({ deleted: true, id });
}
