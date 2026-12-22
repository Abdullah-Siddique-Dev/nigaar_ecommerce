/// <reference types="jest" />
import {
  convertFromBase,
  convertToBase,
  DEFAULT_RATES,
  getMissingBaseAmount,
  getPriceChanges,
  isValidRates,
  isWithinLimit,
  type StoredPrice,
} from "../currency"

const rates = { eur: 296, usd: 277 }

const price = (overrides: Partial<StoredPrice>): StoredPrice => ({
  id: "price",
  currency_code: "pkr",
  amount: 52400,
  min_quantity: null,
  max_quantity: null,
  rules: [],
  ...overrides,
})

describe("conversion", () => {
  it.each([
    [189, 52400],
    [149, 41300],
    [129, 35700],
    [105, 29100],
    [35, 9700],
    [5, 1400],
    [12, 3300],
    [0, 0],
  ])("turns %s dollars into %s rupees", (usd, pkr) => {
    expect(convertToBase(usd, DEFAULT_RATES.usd)).toBe(pkr)
  })

  it("rounds to whole units and never to nothing", () => {
    expect(convertFromBase(52400, 296)).toBe(177)
    expect(convertFromBase(100, 296)).toBe(1)
    expect(convertFromBase(0, 296)).toBe(0)
  })
})

describe("rate checks", () => {
  it("rejects missing, zero and non-numeric rates", () => {
    expect(isValidRates(undefined)).toBe(false)
    expect(isValidRates({ eur: 296 })).toBe(false)
    expect(isValidRates({ eur: NaN, usd: 277 })).toBe(false)
    expect(isValidRates({ eur: 0, usd: 277 })).toBe(false)
    expect(isValidRates(rates)).toBe(true)
  })

  it("allows a move of up to ten percent either way", () => {
    expect(isWithinLimit(rates, { eur: 300, usd: 280 })).toBe(true)
    expect(isWithinLimit(rates, { eur: 296, usd: 310 })).toBe(false)
    expect(isWithinLimit(rates, { eur: 260, usd: 277 })).toBe(false)
  })
})

describe("getPriceChanges", () => {
  it("adds the currencies a rupee-only product lacks", () => {
    expect(getPriceChanges([price({})], rates)).toEqual([
      expect.objectContaining({ currency_code: "eur", amount: 177, rules: {} }),
      expect.objectContaining({ currency_code: "usd", amount: 189, rules: {} }),
    ])
  })

  it("changes nothing once the prices match", () => {
    const prices = [
      price({}),
      price({ currency_code: "eur", amount: 177 }),
      price({ currency_code: "usd", amount: 189 }),
    ]
    expect(getPriceChanges(prices, rates)).toEqual([])
  })

  it("leaves a product without a rupee price alone", () => {
    const prices = [price({ currency_code: "eur", amount: 10 })]
    expect(getPriceChanges(prices, rates)).toEqual([])
  })

  it("follows region prices but not other conditional ones", () => {
    const region = [{ attribute: "region_id", value: "reg_eu" }]
    const freeOver = [{ attribute: "item_total", value: "100" }]
    const changes = getPriceChanges(
      [
        price({ amount: 3000 }),
        price({ currency_code: "usd", amount: 11 }),
        price({ currency_code: "eur", amount: 9 }),
        price({ currency_code: "eur", amount: 9, rules: region }),
        price({ currency_code: "eur", amount: 0, rules: freeOver }),
      ],
      rates
    )
    expect(changes).toEqual([
      expect.objectContaining({ amount: 10, rules: {}, previous_amount: 9 }),
      expect.objectContaining({
        amount: 10,
        rules: { region_id: "reg_eu" },
        previous_amount: 9,
      }),
    ])
  })
})

describe("getMissingBaseAmount", () => {
  const shipping = (amount: number, currency_code: string) => [
    price({ currency_code: "usd", amount }),
    price({ currency_code: "eur", amount }),
    price({
      currency_code,
      amount,
      rules: [{ attribute: "region_id", value: "reg" }],
    }),
  ]

  it("reads a product's dollar price", () => {
    const prices = [
      price({ currency_code: "eur", amount: 189 }),
      price({ currency_code: "usd", amount: 189 }),
    ]
    expect(getMissingBaseAmount(prices, DEFAULT_RATES)).toBe(52400)
  })

  it("keeps a region's shipping price in its own currency", () => {
    const base = getMissingBaseAmount(shipping(10, "eur"), DEFAULT_RATES)
    expect(base).toBe(3000)
    expect(convertFromBase(base!, DEFAULT_RATES.eur)).toBe(10)
    expect(getMissingBaseAmount(shipping(5, "usd"), DEFAULT_RATES)).toBe(1400)
  })

  it("never replaces an existing rupee price", () => {
    const prices = [price({}), price({ currency_code: "usd", amount: 1 })]
    expect(getMissingBaseAmount(prices, DEFAULT_RATES)).toBeUndefined()
  })
})
