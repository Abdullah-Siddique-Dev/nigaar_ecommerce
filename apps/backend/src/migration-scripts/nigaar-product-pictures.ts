import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import { updateProductsWorkflow } from "@medusajs/medusa/core-flows"

import { CATALOG } from "../scripts/nigaar-catalog-data"

const PLACEHOLDER_HOST = "https://images.unsplash.com/"

/**
 * Swaps the Unsplash placeholder of each catalog product for its own picture,
 * once on deploy (tracked by db:migrate). Products whose picture was already
 * changed in Medusa Admin are left alone. Errors are logged instead of thrown
 * so a picture problem can never stop the backend from starting.
 */
export default async function nigaarProductPictures({
  container,
}: {
  container: MedusaContainer
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  try {
    const { data: products } = await query.graph({
      entity: "product",
      fields: ["id", "handle", "thumbnail"],
      filters: { handle: CATALOG.map((product) => product.handle) },
    })

    const updates = products.flatMap(({ id, handle, thumbnail }) => {
      const images = CATALOG.find((item) => item.handle === handle)?.images
      return images && thumbnail?.startsWith(PLACEHOLDER_HOST)
        ? [{ id, thumbnail: images[0], images: images.map((url) => ({ url })) }]
        : []
    })

    if (!updates.length) {
      return
    }

    await updateProductsWorkflow(container).run({
      input: { products: updates },
    })
    logger.info(`Set the pictures of ${updates.length} products`)

    // The All Products page reads pictures from the search index. Refresh it
    // here, this short-lived process can exit before the update event is read.
    try {
      const search = container.resolve(Modules.SEARCH)
      await search.ingest({
        name: "product.updated",
        data: updates.map(({ id }) => ({ id })),
      } as never)
    } catch (error) {
      logger.warn(`Search index not refreshed: ${(error as Error).message}`)
    }
  } catch (error) {
    logger.error(`Product pictures not updated: ${(error as Error).message}`)
  }
}
