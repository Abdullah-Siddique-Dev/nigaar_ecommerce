import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import {
  batchLinkProductsToCollectionWorkflow,
  createCollectionsWorkflow,
} from "@medusajs/medusa/core-flows"

const COLLECTION_HANDLE = "new-season"
const COLLECTION_TITLE = "New Season"

/**
 * Creates the "New Season" collection used by the storefront home page and
 * adds every product that is not in a collection yet. Products already in a
 * collection are left untouched. Runs once (tracked by db:migrate).
 */
export default async function homeNewSeasonCollection({
  container,
}: {
  container: MedusaContainer
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: existing } = await query.graph({
    entity: "product_collection",
    fields: ["id"],
    filters: { handle: COLLECTION_HANDLE },
  })

  let collectionId = existing[0]?.id

  if (!collectionId) {
    const { result } = await createCollectionsWorkflow(container).run({
      input: {
        collections: [{ title: COLLECTION_TITLE, handle: COLLECTION_HANDLE }],
      },
    })
    collectionId = result[0].id
    logger.info(`Created collection "${COLLECTION_TITLE}"`)
  }

  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "collection_id"],
  })

  const productIds = products
    .filter((product) => !product.collection_id)
    .map((product) => product.id)

  if (!productIds.length) {
    return
  }

  await batchLinkProductsToCollectionWorkflow(container).run({
    input: { id: collectionId, add: productIds },
  })
  logger.info(
    `Added ${productIds.length} product(s) to collection "${COLLECTION_TITLE}"`
  )
}
