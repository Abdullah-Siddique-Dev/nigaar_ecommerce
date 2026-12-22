import { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import switchToRupees from "../scripts/switch-to-rupees"

/**
 * Switches the shop to rupees once on deploy (tracked by db:migrate). Errors
 * are logged instead of thrown so a pricing problem can never stop the backend
 * from starting; re-run it by hand with
 * `medusa exec ./src/scripts/switch-to-rupees.js` from .medusa/server.
 */
export default async function rupeePrices({
  container,
}: {
  container: MedusaContainer
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  try {
    await switchToRupees({ container, args: [] })
  } catch (error) {
    logger.error(
      `Switch to rupees failed: ${(error as Error).message}. Run switch-to-rupees with medusa exec to retry.`
    )
  }
}
