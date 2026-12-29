import type { MedusaContainer } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import {
  createProductTagsWorkflow,
  updateProductsWorkflow,
} from "@medusajs/medusa/core-flows"

import { INTEREST_MODULE } from "../modules/interest"
import type InterestModuleService from "../modules/interest/service"
import { CATEGORIES } from "../scripts/nigaar-catalog-data"

const OCCASIONS = [
  "Everyday",
  "Work",
  "Eid",
  "Weddings",
  "Evenings out",
  "Travel",
]
const FABRICS = ["Cotton", "Linen", "Wool", "Denim"]

const byTag = (group: string, names: string[]) =>
  names.map((name) => ({
    code: `${group}-${name}`.toLowerCase().replace(/ /g, "-"),
    name,
    group,
    match_by: "tag" as const,
    match_value: name,
  }))

const INTERESTS = [
  ...byTag("Occasion", OCCASIONS),
  ...byTag("Fabric", FABRICS),
  ...CATEGORIES.map(({ handle, name }) => ({
    code: `clothing-${handle}`,
    name,
    group: "Clothing",
    match_by: "category" as const,
    match_value: handle,
  })),
].map((interest, rank) => ({ ...interest, rank }))

// Fabrics follow the product texts. The liner jacket's text names none.
const PRODUCT_TAGS: Record<string, string[]> = {
  "wool-overcoat": ["Work", "Weddings", "Evenings out", "Wool"],
  "utility-field-jacket": ["Everyday", "Travel", "Cotton"],
  "quilted-liner-jacket": ["Everyday", "Travel"],
  "denim-trucker-jacket": ["Everyday", "Evenings out", "Denim"],
  "merino-crewneck": ["Work", "Travel", "Wool"],
  "cable-knit-sweater": ["Everyday", "Wool"],
  "ribbed-cardigan": ["Everyday", "Work", "Cotton", "Wool"],
  "roll-neck-sweater": ["Work", "Evenings out", "Wool"],
  "oxford-button-down": ["Everyday", "Work", "Eid", "Cotton"],
  "linen-camp-shirt": ["Everyday", "Eid", "Travel", "Linen"],
  "flannel-overshirt": ["Everyday", "Travel", "Cotton"],
  "poplin-dress-shirt": ["Work", "Eid", "Weddings", "Evenings out", "Cotton"],
  "pleated-wool-trousers": ["Work", "Eid", "Weddings", "Evenings out", "Wool"],
  "relaxed-chinos": ["Everyday", "Work", "Travel", "Cotton"],
  "straight-leg-denim": ["Everyday", "Evenings out", "Denim"],
  "drawstring-linen-trousers": ["Everyday", "Eid", "Travel", "Linen"],
  "heavyweight-tee": ["Everyday", "Travel", "Cotton"],
  "pique-polo": ["Everyday", "Work", "Cotton"],
  "loopback-hoodie": ["Everyday", "Travel", "Cotton"],
  "crew-sweatshirt": ["Everyday", "Travel", "Cotton"],
}

async function createMissingInterests(container: MedusaContainer) {
  const service = container.resolve<InterestModuleService>(INTEREST_MODULE)
  const existing = await service.listInterests({}, { take: null })
  const missing = INTERESTS.filter(
    ({ code }) => !existing.some((interest) => interest.code === code)
  )

  if (missing.length) {
    await service.createInterests(missing)
  }

  return missing.length
}

/** Adds the tags to the catalog products. Tags they already have stay. */
async function tagProducts(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const values = [...OCCASIONS, ...FABRICS]

  const { data: existingTags } = await query.graph({
    entity: "product_tag",
    fields: ["id", "value"],
    filters: { value: values },
  })
  const missing = values.filter(
    (value) => !existingTags.some((tag) => tag.value === value)
  )
  const createdTags = missing.length
    ? (
        await createProductTagsWorkflow(container).run({
          input: { product_tags: missing.map((value) => ({ value })) },
        })
      ).result
    : []
  const tagIds = new Map(
    [...existingTags, ...createdTags].map(({ id, value }) => [value, id])
  )

  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "handle", "tags.id"],
    filters: { handle: Object.keys(PRODUCT_TAGS) },
  })
  const updates = products.flatMap(({ id, handle, tags }) => {
    const current = (tags ?? []).flatMap((tag) => (tag ? [tag.id] : []))
    const added = (PRODUCT_TAGS[handle] ?? [])
      .flatMap((value) => tagIds.get(value) ?? [])
      .filter((tagId) => !current.includes(tagId))

    return added.length ? [{ id, tag_ids: [...current, ...added] }] : []
  })

  if (updates.length) {
    await updateProductsWorkflow(container).run({
      input: { products: updates },
    })
  }

  return updates.length
}

/**
 * Creates the interests that customers can choose from and tags the catalog
 * products to match, once on deploy (tracked by db:migrate). Errors are logged
 * instead of thrown so a problem here can never stop the backend from
 * starting. Safe to re-run from .medusa/server:
 *
 *   npx medusa exec ./src/migration-scripts/nigaar-interests.js
 */
export default async function nigaarInterests({
  container,
}: {
  container: MedusaContainer
}) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

  try {
    const interestCount = await createMissingInterests(container)
    const productCount = await tagProducts(container)

    logger.info(
      `Created ${interestCount} interests and tagged ${productCount} products`
    )
  } catch (error) {
    logger.error(`Interests not set up: ${(error as Error).message}`)
  }
}
