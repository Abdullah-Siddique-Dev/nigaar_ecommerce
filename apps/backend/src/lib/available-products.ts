import type { MedusaContainer } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  ProductStatus,
} from "@medusajs/framework/utils"

/**
 * The given products that the store can show: published, and in one of the
 * sales channels of the publishable key.
 */
export async function getAvailableProductIds(
  container: MedusaContainer,
  productIds: string[],
  salesChannelIds: string[]
): Promise<Set<string>> {
  if (!productIds.length) {
    return new Set()
  }

  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "sales_channels.id"],
    filters: { id: productIds, status: ProductStatus.PUBLISHED },
  })

  return new Set(
    products
      .filter((product) =>
        product.sales_channels?.some(
          (channel) => channel && salesChannelIds.includes(channel.id)
        )
      )
      .map((product) => product.id)
  )
}
