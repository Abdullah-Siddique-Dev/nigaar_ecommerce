import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import { convertPricesWorkflow } from "../workflows/convert-prices"

/**
 * Converts every shipping option, not just the edited one, because a region's
 * quoted rate is the cheapest across all of its options.
 */
export default async function convertShippingPrices({
  container,
}: SubscriberArgs<unknown>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: shippingOptions } = await query.graph({
    entity: "shipping_option",
    fields: ["id"],
  })

  if (!shippingOptions.length) {
    return
  }

  await convertPricesWorkflow(container).run({
    input: { shipping_option_ids: shippingOptions.map((option) => option.id) },
  })
}

export const config: SubscriberConfig = {
  event: ["shipping-option.created", "shipping-option.updated"],
}
