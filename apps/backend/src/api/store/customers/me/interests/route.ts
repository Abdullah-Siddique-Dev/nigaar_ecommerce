import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { setCustomerInterestsWorkflow } from "../../../../../workflows/set-customer-interests"
import { getInterests } from "./helpers"
import type { StoreSetInterestsType } from "./validators"

// Medusa lets only signed-in customers through to /store/customers/me. The
// customer always comes from that sign-in, never from the request body.

export async function GET(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  res.json(await getInterests(req))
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

  res.json(await getInterests(req))
}
