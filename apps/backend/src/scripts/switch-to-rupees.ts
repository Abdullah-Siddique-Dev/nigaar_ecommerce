/**
 * Makes rupees the base currency: every price gets a rupee amount, the other
 * currencies are converted from it, and the Pakistan region sells in rupees.
 *
 *   npx medusa exec ./src/scripts/switch-to-rupees.ts
 *
 * Safe to re-run: a rupee price that already exists is never changed. The
 * region switches last, so a failure on the way leaves the shop as it was.
 */
import type { AddPricesDTO, ExecArgs } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils"
import {
  updateRegionsWorkflow,
  updateStoresWorkflow,
} from "@medusajs/medusa/core-flows"

import { convertAllPrices } from "../lib/convert-all-prices"
import { BASE_CURRENCY, getMissingBaseAmount } from "../lib/currency"
import { getExchangeRates } from "../lib/exchange-rates"
import { getPriceSetOwners, getStoredPrices } from "../workflows/convert-prices"

const REGION_COUNTRY = "pk"

export default async function switchToRupees({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const pricing = container.resolve(Modules.PRICING)
  const rates = await getExchangeRates(container)

  const { data: stores } = await query.graph({
    entity: "store",
    fields: [
      "id",
      "supported_currencies.currency_code",
      "supported_currencies.is_default",
    ],
  })
  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "currency_code", "countries.iso_2"],
  })
  const store = stores[0]
  const region = regions.find((candidate) =>
    candidate.countries?.some((country) => country?.iso_2 === REGION_COUNTRY)
  )

  if (!store || !region) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "Store or Pakistan region missing. Run seed-nigaar-catalog first."
    )
  }

  // ---- Store currency -----------------------------------------------------

  const currencies = (store.supported_currencies ?? []).flatMap((currency) =>
    currency ? [currency] : []
  )

  if (
    !currencies.some(
      (currency) =>
        currency.currency_code === BASE_CURRENCY && currency.is_default
    )
  ) {
    await updateStoresWorkflow(container).run({
      input: {
        selector: { id: store.id },
        update: {
          supported_currencies: [
            { currency_code: BASE_CURRENCY, is_default: true },
            ...currencies
              .filter(({ currency_code }) => currency_code !== BASE_CURRENCY)
              .map(({ currency_code }) => ({
                currency_code,
                is_default: false,
              })),
          ],
        },
      },
    })
    logger.info("Rupees added as the store's default currency")
  }

  // ---- Rupee prices -------------------------------------------------------

  const variants = await getPriceSetOwners(container, "product_variant")
  const shippingOptions = await getPriceSetOwners(container, "shipping_option")

  if (!variants.length || !shippingOptions.length) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      `Prices missing: found ${variants.length} variants and ${shippingOptions.length} shipping options`
    )
  }

  const setIds = [...variants, ...shippingOptions].map(
    (owner) => owner.price_set_id
  )
  const pricesBySet = await getStoredPrices(pricing, setIds)
  const quantities = { min_quantity: null, max_quantity: null }

  const missing = [...pricesBySet].flatMap(([priceSetId, prices]) => {
    const amount = getMissingBaseAmount(prices, rates)

    return amount === undefined
      ? []
      : [
          {
            priceSetId,
            prices: [
              {
                currency_code: BASE_CURRENCY,
                amount,
                ...quantities,
                rules: {},
              },
            ],
          },
        ]
  })

  if (missing.length) {
    await pricing.addPrices(missing)
    logger.info(`Added rupee prices to ${missing.length} price sets`)
  }

  await convertAllPrices(container)

  // ---- Pakistan region ----------------------------------------------------

  // Shipping prices tied to the region are still in its old currency.
  const currentPrices = await getStoredPrices(pricing, setIds)
  const oldRegionPriceIds: string[] = []
  const newRegionPrices: AddPricesDTO[] = []

  for (const [priceSetId, prices] of currentPrices) {
    const regional = prices.filter(
      ({ rules }) =>
        rules.length === 1 &&
        rules[0].attribute === "region_id" &&
        rules[0].value === region.id
    )
    const outdated = regional.filter(
      ({ currency_code }) => currency_code !== BASE_CURRENCY
    )
    const base = prices.find(
      ({ currency_code, rules }) =>
        currency_code === BASE_CURRENCY && !rules.length
    )

    if (!outdated.length || !base) {
      continue
    }

    oldRegionPriceIds.push(...outdated.map((price) => price.id))

    if (outdated.length === regional.length) {
      newRegionPrices.push({
        priceSetId,
        prices: [
          {
            currency_code: BASE_CURRENCY,
            amount: base.amount,
            ...quantities,
            rules: { region_id: region.id },
          },
        ],
      })
    }
  }

  if (newRegionPrices.length) {
    await pricing.addPrices(newRegionPrices)
  }

  if (region.currency_code !== BASE_CURRENCY) {
    await updateRegionsWorkflow(container).run({
      input: {
        selector: { id: region.id },
        update: { currency_code: BASE_CURRENCY },
      },
    })
    logger.info(`Region "${region.name}" now sells in rupees`)
  }

  if (oldRegionPriceIds.length) {
    await pricing.removePrices(oldRegionPriceIds)
  }

  // Again, now that the region's quoted shipping rate can follow.
  await convertAllPrices(container)
  logger.info("Rupee prices ready.")
}
