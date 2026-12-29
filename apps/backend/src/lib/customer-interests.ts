import type { MedusaContainer } from "@medusajs/framework/types"

import { INTEREST_MODULE } from "../modules/interest"
import type InterestModuleService from "../modules/interest/service"

/** Every interest on offer, with the customer's choices marked. */
export async function getInterests(
  container: MedusaContainer,
  customerId: string
) {
  const service = container.resolve<InterestModuleService>(INTEREST_MODULE)
  const [interests, chosen] = await Promise.all([
    service.listInterests(
      { is_active: true },
      { take: null, order: { rank: "ASC" } }
    ),
    service.listCustomerInterests({ customer_id: customerId }, { take: null }),
  ])
  const chosenIds = new Set(chosen.map(({ interest_id }) => interest_id))

  return interests.map(({ id, code, name, group, match_by, match_value }) => ({
    id,
    code,
    name,
    group,
    match_by,
    match_value,
    is_selected: chosenIds.has(id),
  }))
}
