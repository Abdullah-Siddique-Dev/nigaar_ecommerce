/// <reference types="jest" />
import { asValue } from "@medusajs/framework/awilix"
import {
  ContainerRegistrationKeys,
  createMedusaContainer,
} from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
} from "@medusajs/framework/workflows-sdk"

import { FAVORITE_MODULE } from "../../modules/favorite"
import { addFavoriteWorkflow } from "../add-favorite"
import {
  removeFavoritesWorkflow,
  type RemoveFavoritesInput,
} from "../remove-favorites"

type Row = { id: string; customer_id: string; product_id: string }

const PRODUCTS = [
  { id: "shirt", status: "published", sales_channels: [{ id: "web" }] },
  { id: "coat", status: "published", sales_channels: [{ id: "web" }] },
  { id: "draft", status: "draft", sales_channels: [{ id: "web" }] },
  { id: "wholesale", status: "published", sales_channels: [{ id: "b2b" }] },
]

// Workflows reject with plain objects, which `toThrow` doesn't recognize.
const withMessage = (text: string) => ({
  message: expect.stringContaining(text),
})

/** Stands in for the table, with its unique index. */
class FavoritesTable {
  rows: Row[] = []
  private nextId = 1

  async listFavorites(filters: Partial<Row>) {
    return this.rows.filter((row) =>
      Object.entries(filters).every(
        ([key, value]) => row[key as keyof Row] === value,
      ),
    )
  }

  async createFavorites(data: Partial<Row> | Partial<Row>[]) {
    const created = [data].flat().map((row) => {
      if (
        this.rows.some(
          ({ customer_id, product_id }) =>
            customer_id === row.customer_id && product_id === row.product_id,
        )
      ) {
        throw new Error("already exists")
      }

      const saved = { id: `fav_${this.nextId++}`, ...row } as Row
      this.rows.push(saved)
      return saved
    })

    return Array.isArray(data) ? created : created[0]
  }

  async deleteFavorites(ids: string | string[]) {
    this.rows = this.rows.filter(({ id }) => ![ids].flat().includes(id))
  }
}

const setUp = () => {
  const table = new FavoritesTable()
  const container = createMedusaContainer()

  container.register(FAVORITE_MODULE, asValue(table))
  container.register(
    ContainerRegistrationKeys.QUERY,
    asValue({
      graph: async ({
        filters,
      }: {
        filters: { id: string[]; status: string }
      }) => ({
        data: PRODUCTS.filter(
          ({ id, status }) =>
            filters.id.includes(id) && status === filters.status,
        ),
      }),
    }),
  )

  const add = (customer_id: string, product_id: string) =>
    addFavoriteWorkflow(container).run({
      input: { customer_id, product_id, sales_channel_ids: ["web"] },
    })
  const remove = (input: RemoveFavoritesInput) =>
    removeFavoritesWorkflow(container).run({ input })
  const saved = () =>
    table.rows.map((row) => `${row.customer_id}:${row.product_id}`)

  return { table, container, add, remove, saved }
}

describe("adding a favorite", () => {
  it("saves a product once per customer", async () => {
    const { add, saved } = setUp()

    const { result: first } = await add("ayesha", "shirt")
    const { result: second } = await add("ayesha", "shirt")
    await add("bilal", "shirt")

    expect(second.id).toBe(first.id)
    expect(saved()).toEqual(["ayesha:shirt", "bilal:shirt"])
  })

  it("accepts the same product from two requests at once", async () => {
    const { table, add, saved } = setUp()
    const list = table.listFavorites.bind(table)

    // The other request saves the product right after this one looked for it.
    jest.spyOn(table, "listFavorites").mockImplementationOnce(async () => {
      await table.createFavorites({
        customer_id: "ayesha",
        product_id: "shirt",
      })
      return []
    })

    const { result } = await add("ayesha", "shirt")

    expect(result.id).toBe((await list({}))[0].id)
    expect(saved()).toEqual(["ayesha:shirt"])
  })

  it.each(["missing", "draft", "wholesale"])(
    "refuses a product the store can't show: %s",
    async (productId) => {
      const { add, saved } = setUp()

      await expect(add("ayesha", productId)).rejects.toMatchObject(
        withMessage("was not found"),
      )
      expect(saved()).toEqual([])
    },
  )

  it("passes on a failure that is not a duplicate", async () => {
    const { table, add } = setUp()

    jest
      .spyOn(table, "createFavorites")
      .mockRejectedValueOnce(new Error("database is down"))

    await expect(add("ayesha", "shirt")).rejects.toMatchObject(
      withMessage("database is down"),
    )
  })
})

describe("removing favorites", () => {
  const setUpSaved = async () => {
    const setup = setUp()

    await setup.add("ayesha", "shirt")
    await setup.add("ayesha", "coat")
    await setup.add("bilal", "shirt")

    return setup
  }

  it("removes one favorite of one customer", async () => {
    const { remove, saved } = await setUpSaved()

    const { result } = await remove({
      customer_id: "ayesha",
      product_id: "shirt",
    })

    expect(result).toBe(1)
    expect(saved()).toEqual(["ayesha:coat", "bilal:shirt"])
  })

  it("does nothing when the product was not saved", async () => {
    const { remove, saved } = await setUpSaved()

    const { result } = await remove({
      customer_id: "bilal",
      product_id: "coat",
    })

    expect(result).toBe(0)
    expect(saved()).toHaveLength(3)
  })

  it("removes all favorites of a deleted customer", async () => {
    const { remove, saved } = await setUpSaved()

    await remove({ customer_id: "ayesha" })

    expect(saved()).toEqual(["bilal:shirt"])
  })

  it("removes a deleted product from everyone's favorites", async () => {
    const { remove, saved } = await setUpSaved()

    await remove({ product_id: "shirt" })

    expect(saved()).toEqual(["ayesha:coat"])
  })

  it("refuses to run without a customer or a product", async () => {
    const { remove, saved } = await setUpSaved()

    await expect(
      remove({ customer_id: "", product_id: "" }),
    ).rejects.toMatchObject(withMessage("is required"))
    expect(saved()).toHaveLength(3)
  })

  it("puts the favorites back when a later step fails", async () => {
    const { container, saved } = await setUpSaved()
    const failStep = createStep(
      "fail-after-removing",
      async (): Promise<StepResponse<void>> => {
        throw new Error("later step failed")
      },
    )
    const removeThenFail = createWorkflow(
      "remove-favorites-then-fail",
      (input: RemoveFavoritesInput) => {
        removeFavoritesWorkflow.runAsStep({ input })
        failStep()
      },
    )

    await expect(
      removeThenFail(container).run({ input: { customer_id: "ayesha" } }),
    ).rejects.toMatchObject(withMessage("later step failed"))
    expect(saved().sort()).toEqual([
      "ayesha:coat",
      "ayesha:shirt",
      "bilal:shirt",
    ])
  })
})
