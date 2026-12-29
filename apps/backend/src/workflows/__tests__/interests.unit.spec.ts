/// <reference types="jest" />
import { asValue } from "@medusajs/framework/awilix"
import { createMedusaContainer, Modules } from "@medusajs/framework/utils"

import { getInterests } from "../../api/store/customers/me/interests/helpers"
import { StoreSetInterests } from "../../api/store/customers/me/interests/validators"
import { INTEREST_MODULE } from "../../modules/interest"
import removeDeletedCustomerInterests, {
  config,
} from "../../subscribers/remove-deleted-customer-interests"
import { setCustomerInterestsWorkflow } from "../set-customer-interests"

type Row = { id: string; customer_id: string; interest_id: string }

const INTERESTS = [
  { id: "wool", name: "Wool", rank: 2, is_active: true },
  { id: "eid", name: "Eid", rank: 0, is_active: true },
  { id: "work", name: "Work", rank: 1, is_active: true },
  { id: "velvet", name: "Velvet", rank: 3, is_active: false },
]

// Workflows reject with plain objects, which `toThrow` doesn't recognize.
const withMessage = (text: string) => ({
  message: expect.stringContaining(text),
})

const pause = () => new Promise((resolve) => setTimeout(resolve, 5))

/** Stands in for both tables, with the unique index. */
class InterestTables {
  rows: Row[] = []
  failDeletes = false
  private nextId = 1

  async listInterests(filters: { id?: string[]; is_active: boolean }) {
    return INTERESTS.filter(
      ({ id, is_active }) =>
        is_active === filters.is_active &&
        (!filters.id || filters.id.includes(id)),
    ).sort((a, b) => a.rank - b.rank)
  }

  async listCustomerInterests({ customer_id }: { customer_id: string }) {
    const found = this.rows.filter((row) => row.customer_id === customer_id)
    await pause()
    return found
  }

  async createCustomerInterests(data: Omit<Row, "id">[]) {
    await pause()

    return data.map((row) => {
      if (
        this.rows.some(
          ({ customer_id, interest_id }) =>
            customer_id === row.customer_id && interest_id === row.interest_id,
        )
      ) {
        throw new Error("already exists")
      }

      const saved = { id: `cusint_${this.nextId++}`, ...row }
      this.rows.push(saved)
      return saved
    })
  }

  async deleteCustomerInterests(ids: string[]) {
    if (this.failDeletes) {
      this.failDeletes = false
      throw new Error("database is down")
    }

    this.rows = this.rows.filter(({ id }) => !ids.includes(id))
  }
}

/** Stands in for Medusa's lock: a second owner is refused until release. */
class Locks {
  held = new Set<string>()

  async acquire(key: string) {
    if (this.held.has(key)) {
      throw new Error("already locked")
    }

    this.held.add(key)
  }

  async release(keys: string[]) {
    keys.forEach((key) => this.held.delete(key))
    return true
  }
}

const setUp = () => {
  const tables = new InterestTables()
  const locks = new Locks()
  const container = createMedusaContainer()

  container.register(INTEREST_MODULE, asValue(tables))
  container.register(Modules.LOCKING, asValue(locks))

  const set = (customer_id: string, interest_ids: string[]) =>
    setCustomerInterestsWorkflow(container).run({
      input: { customer_id, interest_ids },
    })
  const saved = (customer_id: string) =>
    tables.rows
      .filter((row) => row.customer_id === customer_id)
      .map(({ interest_id }) => interest_id)
      .sort()

  return { tables, locks, container, set, saved }
}

describe("saving a customer's interests", () => {
  it("replaces the whole list of that customer only", async () => {
    const { set, saved } = setUp()

    await set("ayesha", ["wool", "eid"])
    await set("bilal", ["wool"])
    await set("ayesha", ["eid", "work"])

    expect(saved("ayesha")).toEqual(["eid", "work"])
    expect(saved("bilal")).toEqual(["wool"])
  })

  it("keeps the rows of interests that stay", async () => {
    const { set, tables } = setUp()

    await set("ayesha", ["wool", "eid"])
    const before = tables.rows.find(({ interest_id }) => interest_id === "eid")
    await set("ayesha", ["eid"])

    expect(tables.rows).toEqual([before])
  })

  it("saves an interest once when it is sent twice", async () => {
    const { set, saved } = setUp()

    await set("ayesha", ["eid", "eid"])

    expect(saved("ayesha")).toEqual(["eid"])
  })

  it("accepts an empty list", async () => {
    const { set, saved } = setUp()

    await set("ayesha", ["eid"])
    await set("ayesha", [])

    expect(saved("ayesha")).toEqual([])
  })

  it.each(["silk", "velvet"])("refuses %s and changes nothing", async (id) => {
    const { set, saved, locks } = setUp()

    await set("ayesha", ["wool"])
    await expect(set("ayesha", ["eid", id])).rejects.toMatchObject(
      withMessage(`Interests with ids: ${id} were not found`),
    )

    expect(saved("ayesha")).toEqual(["wool"])
    expect(locks.held.size).toBe(0)
  })

  it("goes back to the old list when half of it fails", async () => {
    const { set, saved, tables, locks } = setUp()

    await set("ayesha", ["wool"])
    tables.failDeletes = true
    await expect(set("ayesha", ["eid"])).rejects.toMatchObject(
      withMessage("database is down"),
    )

    expect(saved("ayesha")).toEqual(["wool"])
    expect(locks.held.size).toBe(0)
  })

  it("keeps one of the two lists when both are saved at once", async () => {
    const { set, saved } = setUp()

    await set("ayesha", ["wool"])
    await Promise.all([set("ayesha", ["eid"]), set("ayesha", ["work"])])

    expect(saved("ayesha")).toHaveLength(1)
    expect(["eid", "work"]).toContain(saved("ayesha")[0])
  })
})

describe("a customer's interests", () => {
  it("lists what is on offer in order, with the choices marked", async () => {
    const { set, container } = setUp()

    await set("ayesha", ["wool"])
    await set("bilal", ["eid"])

    const { interests } = await getInterests({
      scope: container,
      auth_context: { actor_id: "ayesha" },
    } as unknown as Parameters<typeof getInterests>[0])

    expect(
      interests.map(({ name, is_selected }) => [name, is_selected]),
    ).toEqual([
      ["Eid", false],
      ["Work", false],
      ["Wool", true],
    ])
  })

  it("are removed when the customer is deleted", async () => {
    const { set, saved, container } = setUp()

    await set("ayesha", ["wool", "eid"])
    await set("bilal", ["wool"])
    await removeDeletedCustomerInterests({
      event: { name: "customer.deleted", data: { id: "ayesha" } },
      container,
      pluginOptions: {},
    })

    expect(config.event).toBe("customer.deleted")
    expect(saved("ayesha")).toEqual([])
    expect(saved("bilal")).toEqual(["wool"])
  })
})

describe("the request body", () => {
  it.each([
    [{}],
    [{ interest_ids: "eid" }],
    [{ interest_ids: [1] }],
    [{ interest_ids: [""] }],
    [{ interest_ids: Array(101).fill("eid") }],
  ])("refuses %j", (body) => {
    expect(StoreSetInterests.safeParse(body).success).toBe(false)
  })
})
