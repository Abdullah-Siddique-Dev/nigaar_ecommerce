import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { updateStoresWorkflow } from "@medusajs/medusa/core-flows"

const DEFAULT_NAME = "Default Store"
const NAME = "Nigaar"

/** Names the store. Leaves it alone if someone already renamed it. */
export default async function nigaarStoreName({
  container,
}: {
  container: MedusaContainer
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: stores } = await query.graph({
    entity: "store",
    fields: ["id", "name"],
  })

  for (const store of stores) {
    if (store.name !== DEFAULT_NAME) {
      continue
    }

    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: { name: NAME },
      },
    })
    logger.info(`Renamed store "${DEFAULT_NAME}" to "${NAME}"`)
  }
}
