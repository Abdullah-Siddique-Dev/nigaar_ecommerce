import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import {
  CustomerWorkflowEvents,
  ProductWorkflowEvents,
} from "@medusajs/framework/utils"

import { removeFavoritesWorkflow } from "../workflows/remove-favorites"

/**
 * Medusa only marks customers and products as deleted, so the database can't
 * remove their favorites by itself.
 */
export default async function removeDeletedFavorites({
  event: { name, data },
  container,
}: SubscriberArgs<{ id: string }>) {
  await removeFavoritesWorkflow(container).run({
    input:
      name === CustomerWorkflowEvents.DELETED
        ? { customer_id: data.id }
        : { product_id: data.id },
  })
}

export const config: SubscriberConfig = {
  event: [CustomerWorkflowEvents.DELETED, ProductWorkflowEvents.DELETED],
}
