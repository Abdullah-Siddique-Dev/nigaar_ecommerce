/**
 * Placeholder Nigaar catalog: Pakistan region (USD until switch-to-rupees has
 * run), five clothing categories,
 * twenty products with Unsplash images, and a "New Season" collection.
 *
 *   npx medusa exec ./src/scripts/seed-nigaar-catalog.ts
 *
 * Safe to re-run: regions, categories, collections and products are matched by
 * country code / handle and skipped when they already exist.
 *
 * It also sets the four Medusa demo products to draft and deactivates the demo
 * categories (Sweatshirts, Pants, Merch). Both can be reverted in Medusa Admin.
 */
import {
  batchLinkProductsToCollectionWorkflow,
  createCollectionsWorkflow,
  createProductCategoriesWorkflow,
  createProductOptionsWorkflow,
  createProductsWorkflow,
  createRegionsWorkflow,
  createShippingOptionsWorkflow,
  createTaxRegionsWorkflow,
  updateProductCategoriesWorkflow,
  updateProductsWorkflow,
} from "@medusajs/medusa/core-flows"
import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
  ProductStatus,
} from "@medusajs/framework/utils"
import type { ExecArgs } from "@medusajs/framework/types"

import { BASE_CURRENCY, convertToBase, DEFAULT_RATES } from "../lib/currency"
import { DEFAULT_REGION_STORE_POLICIES } from "../lib/region-store-policies"
import { CATALOG, CATEGORIES } from "./nigaar-catalog-data"

const REGION_NAME = "Pakistan"
const REGION_COUNTRY = "pk"
const REGION_CURRENCY = "usd"
const STANDARD_SHIPPING_USD = 5
const EXPRESS_SHIPPING_USD = 12
const COLLECTION_HANDLE = "new-season"
const COLLECTION_TITLE = "New Season"
const SIZES = ["S", "M", "L", "XL"]
const DEMO_PRODUCT_HANDLES = ["t-shirt", "sweatshirt", "sweatpants", "shorts"]
const DEMO_CATEGORY_HANDLES = ["sweatshirts", "pants", "merch"]
const INGEST_CHUNK_SIZE = 25

export default async function seedNigaarCatalog({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const link = container.resolve(ContainerRegistrationKeys.LINK)
  const fulfillment = container.resolve(Modules.FULFILLMENT)

  // ---- Prerequisites created by the initial data seed ---------------------

  const { data: stores } = await query.graph({
    entity: "store",
    fields: [
      "id",
      "default_sales_channel_id",
      "supported_currencies.currency_code",
    ],
  })
  const { data: shippingProfiles } = await query.graph({
    entity: "shipping_profile",
    fields: ["id"],
  })
  const { data: stockLocations } = await query.graph({
    entity: "stock_location",
    fields: ["id", "name"],
  })

  const store = stores[0]
  const salesChannelId = store?.default_sales_channel_id
  const shippingProfile = shippingProfiles[0]
  const stockLocation = stockLocations[0]

  if (!store || !salesChannelId || !shippingProfile || !stockLocation) {
    throw new MedusaError(
      MedusaError.Types.NOT_FOUND,
      "Store, default sales channel, shipping profile or stock location missing. Run the initial data seed first."
    )
  }

  const currencies = (store.supported_currencies ?? [])
    .map((currency) => currency?.currency_code)
    .filter((code): code is string => Boolean(code))

  if (!currencies.includes(REGION_CURRENCY)) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      `The store does not support "${REGION_CURRENCY}". Add it in Settings > Store first.`
    )
  }

  // ---- Pakistan region, tax region, shipping ------------------------------

  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name", "countries.iso_2"],
  })
  let regionId = regions.find((r) =>
    r.countries?.some((country) => country?.iso_2 === REGION_COUNTRY)
  )?.id

  if (!regionId) {
    const { result } = await createRegionsWorkflow(container).run({
      input: {
        regions: [
          {
            name: REGION_NAME,
            currency_code: REGION_CURRENCY,
            countries: [REGION_COUNTRY],
            payment_providers: ["pp_system_default"],
            metadata: {
              ...DEFAULT_REGION_STORE_POLICIES,
              shipping_rate: STANDARD_SHIPPING_USD,
            },
          },
        ],
      },
    })
    regionId = result[0].id
    logger.info(`Created region "${REGION_NAME}" (${REGION_CURRENCY})`)
  }

  const { data: taxRegions } = await query.graph({
    entity: "tax_region",
    fields: ["id", "country_code"],
  })
  if (!taxRegions.some((tax) => tax.country_code === REGION_COUNTRY)) {
    await createTaxRegionsWorkflow(container).run({
      input: [{ country_code: REGION_COUNTRY, provider_id: "tp_system" }],
    })
    logger.info(`Created tax region "${REGION_COUNTRY}"`)
  }

  const { data: serviceZones } = await query.graph({
    entity: "service_zone",
    fields: ["id", "geo_zones.country_code"],
  })
  const hasPakistanZone = serviceZones.some((zone) =>
    zone.geo_zones?.some((geo) => geo?.country_code === REGION_COUNTRY)
  )

  if (!hasPakistanZone) {
    const fulfillmentSet = await fulfillment.createFulfillmentSets({
      name: "Pakistan delivery",
      type: "shipping",
      service_zones: [
        {
          name: REGION_NAME,
          geo_zones: [{ country_code: REGION_COUNTRY, type: "country" }],
        },
      ],
    })

    await link.create({
      [Modules.STOCK_LOCATION]: { stock_location_id: stockLocation.id },
      [Modules.FULFILLMENT]: { fulfillment_set_id: fulfillmentSet.id },
    })

    const shippingRules = [
      { attribute: "enabled_in_store", value: "true", operator: "eq" as const },
      { attribute: "is_return", value: "false", operator: "eq" as const },
    ]

    await createShippingOptionsWorkflow(container).run({
      input: [
        {
          name: "Standard Shipping",
          price_type: "flat",
          provider_id: "manual_manual",
          service_zone_id: fulfillmentSet.service_zones[0].id,
          shipping_profile_id: shippingProfile.id,
          type: {
            label: "Standard",
            description: "Ships in 3-5 business days.",
            code: "standard",
          },
          prices: [
            { currency_code: REGION_CURRENCY, amount: STANDARD_SHIPPING_USD },
            { region_id: regionId, amount: STANDARD_SHIPPING_USD },
          ],
          rules: shippingRules,
        },
        {
          name: "Express Shipping",
          price_type: "flat",
          provider_id: "manual_manual",
          service_zone_id: fulfillmentSet.service_zones[0].id,
          shipping_profile_id: shippingProfile.id,
          type: {
            label: "Express",
            description: "Ships in 1-2 business days.",
            code: "express",
          },
          prices: [
            { currency_code: REGION_CURRENCY, amount: EXPRESS_SHIPPING_USD },
            { region_id: regionId, amount: EXPRESS_SHIPPING_USD },
          ],
          rules: shippingRules,
        },
      ],
    })
    logger.info("Created Pakistan delivery with Standard and Express shipping")
  }

  // ---- Categories ---------------------------------------------------------

  const { data: existingCategories } = await query.graph({
    entity: "product_category",
    fields: ["id", "handle", "is_active"],
  })
  const missingCategories = CATEGORIES.filter(
    (category) => !existingCategories.some((c) => c.handle === category.handle)
  )

  if (missingCategories.length) {
    await createProductCategoriesWorkflow(container).run({
      input: {
        product_categories: missingCategories.map((category) => ({
          name: category.name,
          handle: category.handle,
          description: category.description,
          rank: category.rank,
          is_active: true,
        })),
      },
    })
    logger.info(`Created ${missingCategories.length} categories`)
  }

  for (const category of CATEGORIES) {
    const existing = existingCategories.find((c) => c.handle === category.handle)
    if (existing) {
      await updateProductCategoriesWorkflow(container).run({
        input: {
          selector: { id: existing.id },
          update: {
            description: category.description,
            rank: category.rank,
            is_active: true,
          },
        },
      })
    }
  }

  for (const handle of DEMO_CATEGORY_HANDLES) {
    const demo = existingCategories.find((c) => c.handle === handle)
    if (demo?.is_active) {
      await updateProductCategoriesWorkflow(container).run({
        input: { selector: { id: demo.id }, update: { is_active: false } },
      })
      logger.info(`Deactivated demo category "${handle}"`)
    }
  }

  const { data: categories } = await query.graph({
    entity: "product_category",
    fields: ["id", "handle"],
  })
  const categoryId = (handle: string) => {
    const match = categories.find((c) => c.handle === handle)
    if (!match) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Category "${handle}" not found`
      )
    }
    return match.id
  }

  // ---- Collection ---------------------------------------------------------

  const { data: collections } = await query.graph({
    entity: "product_collection",
    fields: ["id"],
    filters: { handle: COLLECTION_HANDLE },
  })
  let collectionId = collections[0]?.id

  if (!collectionId) {
    const { result } = await createCollectionsWorkflow(container).run({
      input: {
        collections: [{ title: COLLECTION_TITLE, handle: COLLECTION_HANDLE }],
      },
    })
    collectionId = result[0].id
    logger.info(`Created collection "${COLLECTION_TITLE}"`)
  }

  // ---- Size option --------------------------------------------------------

  const { data: options } = await query.graph({
    entity: "product_option",
    fields: ["id", "title", "values.value"],
  })
  let sizeOptionId = options.find(
    (option) =>
      option.title === "Size" &&
      SIZES.every((size) =>
        option.values?.some((value) => value?.value === size)
      )
  )?.id

  if (!sizeOptionId) {
    const { result } = await createProductOptionsWorkflow(container).run({
      input: { product_options: [{ title: "Size", values: SIZES }] },
    })
    sizeOptionId = result[0].id
    logger.info("Created Size option")
  }

  // ---- Products -----------------------------------------------------------

  const { data: existingProducts } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "status"],
  })
  const newProducts = CATALOG.filter(
    (product) => !existingProducts.some((p) => p.handle === product.handle)
  )

  if (newProducts.length) {
    await createProductsWorkflow(container).run({
      input: {
        products: newProducts.map((product) => ({
          title: product.title,
          handle: product.handle,
          subtitle: product.subtitle,
          description: product.description,
          status: ProductStatus.PUBLISHED,
          weight: 500,
          thumbnail: product.images[0],
          images: product.images.map((url) => ({ url })),
          category_ids: [categoryId(product.category)],
          collection_id: collectionId,
          shipping_profile_id: shippingProfile.id,
          sales_channels: [{ id: salesChannelId }],
          options: [{ id: sizeOptionId! }],
          variants: SIZES.map((size) => ({
            title: size,
            sku: `${product.handle.toUpperCase()}-${size}`,
            manage_inventory: false,
            options: { Size: size },
            prices: currencies.map((currency_code) => ({
              currency_code,
              amount:
                currency_code === BASE_CURRENCY
                  ? convertToBase(product.price, DEFAULT_RATES.usd)
                  : product.price,
            })),
          })),
        })),
      },
    })
    logger.info(`Created ${newProducts.length} products`)
  } else {
    logger.info("All catalog products already exist")
  }

  // ---- Hide the Medusa demo products -------------------------------------

  const demoIds = existingProducts
    .filter(
      (product) =>
        DEMO_PRODUCT_HANDLES.includes(product.handle) &&
        product.status === ProductStatus.PUBLISHED
    )
    .map((product) => product.id)

  if (demoIds.length) {
    await updateProductsWorkflow(container).run({
      input: {
        selector: { id: demoIds },
        update: { status: ProductStatus.DRAFT },
      },
    })
    await batchLinkProductsToCollectionWorkflow(container).run({
      input: { id: collectionId, remove: demoIds },
    })
    logger.info(`Set ${demoIds.length} demo products to draft`)
  }

  // ---- Search index -------------------------------------------------------

  // product.created is handled asynchronously; replay ingestion so a
  // short-lived `medusa exec` process does not exit before indexing.
  try {
    const search = container.resolve(Modules.SEARCH)
    const { data: allProducts } = await query.graph({
      entity: "product",
      fields: ["id"],
    })
    for (
      let start = 0;
      start < allProducts.length;
      start += INGEST_CHUNK_SIZE
    ) {
      const chunk = allProducts.slice(start, start + INGEST_CHUNK_SIZE)
      await search.ingest({
        name: "product.created",
        data: chunk.map((product) => ({ id: product.id })),
      } as never)
    }
  } catch (error) {
    logger.warn(
      `Search index not refreshed: ${(error as Error).message}. Products are created; search catches up on the next product event.`
    )
  }

  logger.info("Nigaar catalog ready.")
}
