import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { getInterests } from "../../../../../lib/customer-interests"
import { setCustomerInterestsWorkflow } from "../../../../../workflows/set-customer-interests"
import type { StoreSetInterestsType } from "./validators"

// Medusa lets only signed-in customers through to /store/customers/me. The
// customer always comes from that sign-in, never from the request body.

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  res.json({
    interests: await getInterests(req.scope, req.auth_context.actor_id),
  })
}

/** Replaces the customer's whole list. */
export async function POST(
  req: AuthenticatedMedusaRequest<StoreSetInterestsType>,
  res: MedusaResponse
) {
  await setCustomerInterestsWorkflow(req.scope).run({
    input: {
      customer_id: req.auth_context.actor_id,
      interest_ids: req.validatedBody.interest_ids,
    },
  })

  res.json({
    interests: await getInterests(req.scope, req.auth_context.actor_id),
  })
}
