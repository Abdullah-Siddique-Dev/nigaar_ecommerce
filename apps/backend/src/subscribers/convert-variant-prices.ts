import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"

import { convertPricesWorkflow } from "../workflows/convert-prices"

/**
 * Converts a new or edited rupee price right away. The conversion emits the
 * same event, and stops there because nothing differs the second time.
 */
export default async function convertVariantPrices({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  await convertPricesWorkflow(container).run({
    input: { variant_ids: [data.id] },
  })
}

export const config: SubscriberConfig = {
  event: ["product-variant.created", "product-variant.updated"],
}
