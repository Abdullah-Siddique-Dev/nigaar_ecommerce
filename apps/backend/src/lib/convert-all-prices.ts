import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import { convertPricesWorkflow } from "../workflows/convert-prices"

const BATCH_SIZE = 50

/**
 * Converts the whole catalog and every shipping option. The options go through
 * in one run, since a region's cheapest rate is read across all of them.
 */
export async function convertAllPrices(
  container: MedusaContainer
): Promise<number> {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const [{ data: variants }, { data: shippingOptions }] = await Promise.all([
    query.graph({ entity: "product_variant", fields: ["id"] }),
    query.graph({ entity: "shipping_option", fields: ["id"] }),
  ])
  let changed = 0

  for (let start = 0; start < variants.length; start += BATCH_SIZE) {
    const { result } = await convertPricesWorkflow(container).run({
      input: {
        variant_ids: variants
          .slice(start, start + BATCH_SIZE)
          .map((variant) => variant.id),
      },
    })
    changed += result.length
  }

  if (shippingOptions.length) {
    await convertPricesWorkflow(container).run({
      input: { shipping_option_ids: shippingOptions.map((option) => option.id) },
    })
  }

  return changed
}
