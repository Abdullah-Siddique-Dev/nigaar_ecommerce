import type {
  FilterablePriceProps,
  IPricingModuleService,
  IRegionModuleService,
  MedusaContainer,
} from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  Modules,
  ProductVariantWorkflowEvents,
} from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  acquireLockStep,
  emitEventStep,
  releaseLockStep,
} from "@medusajs/medusa/core-flows"

import {
  BASE_CURRENCY,
  getPriceChanges,
  type PriceChange,
  type StoredPrice,
} from "../lib/currency"
import { getExchangeRates } from "../lib/exchange-rates"

const LOCK_TIMEOUT_SECONDS = 30
const LOCK_TTL_SECONDS = 60

export type ConvertPricesInput = {
  variant_ids?: string[]
  shipping_option_ids?: string[]
}

type PriceSetChanges = { price_set_id: string; changes: PriceChange[] }

type PriceSetOwner = { id: string; price_set_id: string }

/**
 * Reads the link tables: `price_set` is an alias that variants have and
 * shipping options don't, and asking for it there silently returns nothing.
 * Every owner is returned when `ids` is left out.
 */
export async function getPriceSetOwners(
  container: MedusaContainer,
  type: "product_variant" | "shipping_option",
  ids?: string[]
): Promise<PriceSetOwner[]> {
  if (ids && !ids.length) {
    return []
  }

  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  if (type === "product_variant") {
    const { data } = await query.graph({
      entity: "product_variant_price_set",
      fields: ["variant_id", "price_set_id"],
      ...(ids && { filters: { variant_id: ids } }),
    })

    return data.map(({ variant_id, price_set_id }) => ({
      id: variant_id,
      price_set_id,
    }))
  }

  const { data } = await query.graph({
    entity: "shipping_option_price_set",
    fields: ["shipping_option_id", "price_set_id"],
    ...(ids && { filters: { shipping_option_id: ids } }),
  })

  return data.map(({ shipping_option_id, price_set_id }) => ({
    id: shipping_option_id,
    price_set_id,
  }))
}

/** The prices of the given sets, without the ones that belong to a price list. */
export async function getStoredPrices(
  pricing: IPricingModuleService,
  priceSetIds: string[]
): Promise<Map<string, StoredPrice[]>> {
  const pricesBySet = new Map<string, StoredPrice[]>()

  if (!priceSetIds.length) {
    return pricesBySet
  }

  const prices = await pricing.listPrices(
    // The type leaves out null, which is how the module itself skips lists.
    {
      price_set_id: priceSetIds,
      price_list_id: null,
    } as unknown as FilterablePriceProps,
    { relations: ["price_rules"], take: null }
  )
  const toQuantity = (value: unknown) =>
    value === null || value === undefined ? null : Number(value)

  for (const price of prices) {
    const setId = price.price_set_id

    if (!setId || !price.currency_code) {
      continue
    }

    pricesBySet.set(setId, [
      ...(pricesBySet.get(setId) ?? []),
      {
        id: price.id,
        currency_code: price.currency_code,
        amount: Number(price.amount),
        min_quantity: toQuantity(price.min_quantity),
        max_quantity: toQuantity(price.max_quantity),
        rules: (price.price_rules ?? []).map(({ attribute, value }) => ({
          attribute,
          value,
        })),
      },
    ])
  }

  return pricesBySet
}

/**
 * Writes with `addPrices`, which only adds and updates. The core price
 * workflows replace the whole set, and would drop a price a merchant saved
 * between the read and the write.
 */
const convertPricesStep = createStep(
  "convert-prices",
  async (input: ConvertPricesInput, { container }) => {
    const pricing = container.resolve(Modules.PRICING)
    const rates = await getExchangeRates(container)
    const [variants, shippingOptions] = await Promise.all([
      getPriceSetOwners(container, "product_variant", input.variant_ids ?? []),
      getPriceSetOwners(
        container,
        "shipping_option",
        input.shipping_option_ids ?? []
      ),
    ])
    const pricesBySet = await getStoredPrices(
      pricing,
      [...variants, ...shippingOptions].map((owner) => owner.price_set_id)
    )

    const changed: PriceSetChanges[] = [...pricesBySet]
      .map(([price_set_id, prices]) => ({
        price_set_id,
        changes: getPriceChanges(prices, rates),
      }))
      .filter(({ changes }) => changes.length)

    if (changed.length) {
      await pricing.addPrices(
        changed.map(({ price_set_id, changes }) => ({
          priceSetId: price_set_id,
          prices: changes.map(({ previous_amount: _previous, ...price }) => ({
            ...price,
          })),
        }))
      )
    }

    const changedSetIds = new Set(changed.map((set) => set.price_set_id))

    return new StepResponse(
      variants
        .filter((variant) => changedSetIds.has(variant.price_set_id))
        .map((variant) => variant.id),
      changed
    )
  },
  async (changed, { container }) => {
    if (!changed?.length) {
      return
    }

    const pricing = container.resolve(Modules.PRICING)
    const updated = changed
      .map(({ price_set_id, changes }) => ({
        priceSetId: price_set_id,
        prices: changes.flatMap(({ previous_amount, ...price }) =>
          previous_amount === undefined
            ? []
            : [{ ...price, amount: previous_amount }]
        ),
      }))
      .filter(({ prices }) => prices.length)

    if (updated.length) {
      await pricing.addPrices(updated)
    }

    const pricesBySet = await getStoredPrices(
      pricing,
      changed.map((set) => set.price_set_id)
    )
    const createdIds = changed.flatMap(({ price_set_id, changes }) =>
      changes
        .filter((change) => change.previous_amount === undefined)
        .flatMap((change) =>
          (pricesBySet.get(price_set_id) ?? [])
            .filter(
              (price) =>
                !price.rules.length &&
                price.currency_code === change.currency_code &&
                price.min_quantity === change.min_quantity &&
                price.max_quantity === change.max_quantity
            )
            .map((price) => price.id)
        )
    )

    if (createdIds.length) {
      await pricing.removePrices(createdIds)
    }
  }
)

/**
 * The storefront's shipping page and structured data quote a region's
 * `shipping_rate`. Keeps it equal to the cheapest shipping option there.
 */
const syncRegionShippingRatesStep = createStep(
  "sync-region-shipping-rates",
  async (input: ConvertPricesInput, { container }) => {
    const pricing = container.resolve(Modules.PRICING)
    const regionService: IRegionModuleService = container.resolve(Modules.REGION)
    const owners = await getPriceSetOwners(
      container,
      "shipping_option",
      input.shipping_option_ids ?? []
    )
    const pricesBySet = await getStoredPrices(
      pricing,
      owners.map((owner) => owner.price_set_id)
    )
    const cheapest = new Map<string, number>()

    for (const price of [...pricesBySet.values()].flat()) {
      const [rule, ...otherRules] = price.rules

      if (rule?.attribute !== "region_id" || otherRules.length) {
        continue
      }

      cheapest.set(
        rule.value,
        Math.min(price.amount, cheapest.get(rule.value) ?? Infinity)
      )
    }

    if (!cheapest.size) {
      return new StepResponse(undefined, [])
    }

    const regions = await regionService.listRegions({ id: [...cheapest.keys()] })
    const outdated = regions.filter(
      (region) => region.metadata?.shipping_rate !== cheapest.get(region.id)
    )

    for (const region of outdated) {
      await regionService.updateRegions(region.id, {
        metadata: {
          ...region.metadata,
          shipping_rate: cheapest.get(region.id),
        },
      })
    }

    return new StepResponse(
      undefined,
      outdated.map(({ id, metadata }) => ({ id, metadata }))
    )
  },
  async (previous, { container }) => {
    const regionService: IRegionModuleService = container.resolve(Modules.REGION)

    for (const { id, metadata } of previous ?? []) {
      await regionService.updateRegions(id, { metadata: metadata ?? {} })
    }
  }
)

/**
 * Derives every other currency's price from the rupee price, for the given
 * variants and shipping options. Rows without a rupee price are left alone.
 */
export const convertPricesWorkflow = createWorkflow(
  `convert-prices-from-${BASE_CURRENCY}`,
  (input: ConvertPricesInput) => {
    const lockKeys = transform({ input }, ({ input }) =>
      [
        ...(input.variant_ids ?? []),
        ...(input.shipping_option_ids ?? []),
      ].map((id) => `convert-prices:${id}`)
    )

    acquireLockStep({
      key: lockKeys,
      timeout: LOCK_TIMEOUT_SECONDS,
      ttl: LOCK_TTL_SECONDS,
    })

    const changedVariantIds = convertPricesStep(input)
    syncRegionShippingRatesStep(input)

    releaseLockStep({ key: lockKeys })

    // Re-indexes the products in search.
    const events = transform({ changedVariantIds }, ({ changedVariantIds }) =>
      changedVariantIds.map((id) => ({ id }))
    )
    emitEventStep({
      eventName: ProductVariantWorkflowEvents.UPDATED,
      data: events,
    })

    return new WorkflowResponse(changedVariantIds)
  }
)
