import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import seedNigaarCatalog from "../scripts/seed-nigaar-catalog"

/**
 * Applies the placeholder Nigaar catalog once on deploy (tracked by
 * db:migrate). Errors are logged instead of thrown so a seeding problem can
 * never stop the backend from starting; re-run it by hand with
 * `medusa exec ./src/scripts/seed-nigaar-catalog.js` from .medusa/server.
 */
export default async function nigaarCatalog({
  container,
}: {
  container: MedusaContainer
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  try {
    await seedNigaarCatalog({ container, args: [] })
  } catch (error) {
    logger.error(
      `Nigaar catalog seed failed: ${(error as Error).message}. Run seed-nigaar-catalog with medusa exec to retry.`
    )
  }
}
