import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { CustomerWorkflowEvents } from "@medusajs/framework/utils"

import { setCustomerInterestsWorkflow } from "../workflows/set-customer-interests"

/**
 * Medusa only marks customers as deleted, so the database can't remove their
 * interests by itself.
 */
export default async function removeDeletedCustomerInterests({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  await setCustomerInterestsWorkflow(container).run({
    input: { customer_id: data.id, interest_ids: [] },
  })
}

export const config: SubscriberConfig = {
  event: CustomerWorkflowEvents.DELETED,
}
