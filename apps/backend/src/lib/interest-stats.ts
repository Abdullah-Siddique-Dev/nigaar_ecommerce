import type { MedusaContainer } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  Modules,
} from "@medusajs/framework/utils"

import { FAVORITE_MODULE } from "../modules/favorite"
import type FavoriteModuleService from "../modules/favorite/service"
import { INTEREST_MODULE } from "../modules/interest"
import type InterestModuleService from "../modules/interest/service"

const TOP_PRODUCTS = 10

const countBy = (values: string[]) => {
  const counts = new Map<string, number>()

  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1)
  }

  return counts
}

/**
 * The numbers of the "Customer interests" admin page. Customers are those with
 * an account, because guests can't choose interests or save products.
 */
export async function getInterestStats(container: MedusaContainer) {
  const interestService =
    container.resolve<InterestModuleService>(INTEREST_MODULE)
  const favoriteService =
    container.resolve<FavoriteModuleService>(FAVORITE_MODULE)

  const [[, customers], interests, allChoices, favorites] = await Promise.all([
    container
      .resolve(Modules.CUSTOMER)
      .listAndCountCustomers(
        { has_account: true },
        { select: ["id"], take: 1 }
      ),
    interestService.listInterests(
      { is_active: true },
      { take: null, order: { rank: "ASC" } }
    ),
    interestService.listCustomerInterests(
      {},
      { select: ["id", "customer_id", "interest_id"], take: null }
    ),
    favoriteService.listFavorites(
      {},
      { select: ["id", "customer_id", "product_id"], take: null }
    ),
  ])

  const activeIds = new Set(interests.map(({ id }) => id))
  const choices = allChoices.filter(({ interest_id }) =>
    activeIds.has(interest_id)
  )
  const customersPerInterest = countBy(
    choices.map(({ interest_id }) => interest_id)
  )
  const topProducts = [
    ...countBy(favorites.map(({ product_id }) => product_id)),
  ]
    .sort(([, a], [, b]) => b - a)
    .slice(0, TOP_PRODUCTS)

  return {
    customers,
    customers_with_interests: new Set(
      choices.map(({ customer_id }) => customer_id)
    ).size,
    choices: choices.length,
    customers_with_favorites: new Set(
      favorites.map(({ customer_id }) => customer_id)
    ).size,
    favorites: favorites.length,
    interests: interests.map(({ id, name, group }) => ({
      id,
      name,
      group,
      customers: customersPerInterest.get(id) ?? 0,
    })),
    products: await withDetails(container, topProducts),
  }
}

async function withDetails(
  container: MedusaContainer,
  counts: [string, number][]
) {
  if (!counts.length) {
    return []
  }

  const { data } = await container
    .resolve(ContainerRegistrationKeys.QUERY)
    .graph({
      entity: "product",
      fields: ["id", "title", "thumbnail"],
      filters: { id: counts.map(([id]) => id) },
    })
  const products = new Map(data.map((product) => [product.id, product]))

  return counts.flatMap(([id, favorites]) => {
    const product = products.get(id)

    return product
      ? { id, title: product.title, thumbnail: product.thumbnail, favorites }
      : []
  })
}

export type InterestStats = Awaited<ReturnType<typeof getInterestStats>>
