/// <reference types="jest" />
import { asValue } from "@medusajs/framework/awilix"
import {
  ContainerRegistrationKeys,
  createMedusaContainer,
  Modules,
} from "@medusajs/framework/utils"

import { FAVORITE_MODULE } from "../../modules/favorite"
import { INTEREST_MODULE } from "../../modules/interest"
import { getInterestStats } from "../interest-stats"

const INTERESTS = [
  { id: "eid", name: "Eid", group: "Occasion", is_active: true },
  { id: "work", name: "Work", group: "Occasion", is_active: true },
  { id: "linen", name: "Linen", group: "Fabric", is_active: true },
  { id: "velvet", name: "Velvet", group: "Fabric", is_active: false },
]

/** `choices` and `favorites` are pairs of a customer and what they chose. */
const getStats = ({
  customers = 0,
  choices = [],
  favorites = [],
  deletedProducts = [],
}: {
  customers?: number
  choices?: [string, string][]
  favorites?: [string, string][]
  deletedProducts?: string[]
}) => {
  const container = createMedusaContainer()
  const graph = jest.fn(async ({ filters }: { filters: { id: string[] } }) => ({
    data: filters.id
      .filter((id) => !deletedProducts.includes(id))
      .sort()
      .map((id) => ({ id, title: `The ${id}`, thumbnail: null })),
  }))

  container.register({
    [Modules.CUSTOMER]: asValue({
      // Guests are left out by this filter.
      listAndCountCustomers: async (filters: object) => {
        expect(filters).toEqual({ has_account: true })
        return [[], customers]
      },
    }),
    [INTEREST_MODULE]: asValue({
      listInterests: async (filters: { is_active: boolean }) =>
        INTERESTS.filter(({ is_active }) => is_active === filters.is_active),
      listCustomerInterests: async () =>
        choices.map(([customer_id, interest_id]) => ({
          customer_id,
          interest_id,
        })),
    }),
    [FAVORITE_MODULE]: asValue({
      listFavorites: async () =>
        favorites.map(([customer_id, product_id]) => ({
          customer_id,
          product_id,
        })),
    }),
    [ContainerRegistrationKeys.QUERY]: asValue({ graph }),
  })

  return { stats: getInterestStats(container), graph }
}

describe("customer interests in numbers", () => {
  it("counts customers per interest, also the ones nobody chose", async () => {
    const stats = await getStats({
      customers: 5,
      choices: [
        ["ayesha", "eid"],
        ["ayesha", "linen"],
        ["bilal", "eid"],
      ],
    }).stats

    expect(stats).toMatchObject({
      customers: 5,
      customers_with_interests: 2,
      choices: 3,
    })
    expect(stats.interests).toEqual([
      { id: "eid", name: "Eid", group: "Occasion", customers: 2 },
      { id: "work", name: "Work", group: "Occasion", customers: 0 },
      { id: "linen", name: "Linen", group: "Fabric", customers: 1 },
    ])
  })

  it("leaves out interests that are no longer offered", async () => {
    const stats = await getStats({
      customers: 2,
      choices: [
        ["ayesha", "velvet"],
        ["bilal", "velvet"],
        ["bilal", "work"],
      ],
    }).stats

    expect(stats).toMatchObject({ customers_with_interests: 1, choices: 1 })
  })

  it("lists the most saved products first", async () => {
    const stats = await getStats({
      customers: 3,
      favorites: [
        ["ayesha", "coat"],
        ["ayesha", "shirt"],
        ["bilal", "shirt"],
        ["bilal", "gone"],
        ["chand", "shirt"],
        ["chand", "coat"],
      ],
      deletedProducts: ["gone"],
    }).stats

    expect(stats).toMatchObject({ favorites: 6, customers_with_favorites: 3 })
    expect(stats.products).toEqual([
      { id: "shirt", title: "The shirt", thumbnail: null, favorites: 3 },
      { id: "coat", title: "The coat", thumbnail: null, favorites: 2 },
    ])
  })

  it("lists at most 10 products", async () => {
    const { stats } = getStats({
      favorites: Array.from({ length: 14 }, (_, i) => ["ayesha", `p${i}`]),
    })

    expect((await stats).products).toHaveLength(10)
  })

  it("works before anyone has chosen or saved anything", async () => {
    const { stats, graph } = getStats({})

    expect(await stats).toMatchObject({
      customers: 0,
      customers_with_interests: 0,
      choices: 0,
      favorites: 0,
      products: [],
    })
    expect(graph).not.toHaveBeenCalled()
  })
})
