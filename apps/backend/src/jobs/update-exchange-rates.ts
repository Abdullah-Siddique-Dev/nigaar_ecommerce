import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

import { convertAllPrices } from "../lib/convert-all-prices"
import { refreshExchangeRates } from "../lib/exchange-rates"

/** Any failure leaves the current prices in place until the next run. */
export default async function updateExchangeRates(container: MedusaContainer) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  try {
    await refreshExchangeRates(container)
  } catch (error) {
    logger.error(
      `Exchange rates not updated, keeping the last ones: ${(error as Error).message}`
    )
  }

  // Runs even without new rates, to catch prices a failed event left behind.
  const changed = await convertAllPrices(container)
  logger.info(`Converted prices of ${changed} product variants`)
}

export const config = {
  name: "update-exchange-rates",
  schedule: "0 1 * * *",
}
