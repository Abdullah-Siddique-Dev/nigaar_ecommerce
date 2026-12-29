import type { AuthenticatedMedusaRequest } from "@medusajs/framework/http"

import { INTEREST_MODULE } from "../../../../../modules/interest"
import type InterestModuleService from "../../../../../modules/interest/service"

/** Every interest on offer, with the signed-in customer's choices marked. */
export async function getInterests(
  req: Pick<AuthenticatedMedusaRequest, "scope" | "auth_context">
) {
  const service = req.scope.resolve<InterestModuleService>(INTEREST_MODULE)
  const [interests, chosen] = await Promise.all([
    service.listInterests(
      { is_active: true },
      { take: null, order: { rank: "ASC" } }
    ),
    service.listCustomerInterests(
      { customer_id: req.auth_context.actor_id },
      { take: null }
    ),
  ])
  const chosenIds = new Set(chosen.map(({ interest_id }) => interest_id))

  return {
    interests: interests.map(
      ({ id, code, name, group, match_by, match_value }) => ({
        id,
        code,
        name,
        group,
        match_by,
        match_value,
        is_selected: chosenIds.has(id),
      })
    ),
  }
}
