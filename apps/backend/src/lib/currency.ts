/**
 * Rupees are the price a merchant enters. Every other currency is derived from
 * it, so a price in one of these gets overwritten by the next conversion.
 */
export const BASE_CURRENCY = "pkr"
export const CONVERTED_CURRENCIES = ["eur", "usd"] as const

export type ConvertedCurrency = (typeof CONVERTED_CURRENCIES)[number]

/** Rupees per one unit of each currency, e.g. `{ eur: 295.95 }`. */
export type ExchangeRates = Record<ConvertedCurrency, number>

/** Rates of 2026-12-22, used until the first daily update has run. */
export const DEFAULT_RATES: ExchangeRates = { eur: 295.95, usd: 277 }

/** A bigger move than this in one update is treated as a bad reading. */
export const MAX_RATE_CHANGE = 0.1

const BASE_ROUNDING = 100

/** Whole units, never rounding a real price down to nothing. */
export function convertFromBase(amount: number, rate: number): number {
  return amount <= 0 ? 0 : Math.max(1, Math.round(amount / rate))
}

/** Rupees rounded to the nearest hundred. */
export function convertToBase(amount: number, rate: number): number {
  return amount <= 0
    ? 0
    : Math.max(
        BASE_ROUNDING,
        Math.round((amount * rate) / BASE_ROUNDING) * BASE_ROUNDING
      )
}

export function isValidRates(value: unknown): value is ExchangeRates {
  const rates = value as Partial<ExchangeRates> | null | undefined

  return CONVERTED_CURRENCIES.every((currency) => {
    const rate = rates?.[currency]
    return typeof rate === "number" && Number.isFinite(rate) && rate > 0
  })
}

/** Whether every rate in `next` is within the allowed change of `previous`. */
export function isWithinLimit(
  previous: ExchangeRates,
  next: ExchangeRates
): boolean {
  return CONVERTED_CURRENCIES.every(
    (currency) =>
      Math.abs(next[currency] - previous[currency]) / previous[currency] <=
      MAX_RATE_CHANGE
  )
}

export type StoredPrice = {
  id: string
  currency_code: string
  amount: number
  min_quantity: number | null
  max_quantity: number | null
  rules: { attribute: string; value: string }[]
}

export type PriceChange = {
  currency_code: string
  amount: number
  min_quantity: number | null
  max_quantity: number | null
  rules: Record<string, string>
  /** Undefined when the price doesn't exist yet. */
  previous_amount?: number
}

/**
 * The writes that bring a price set in line with its rupee prices. Empty when
 * nothing differs, which is what stops an update from triggering itself again.
 *
 * Prices bound to a region alone follow too, since they win over the plain
 * currency price. Any other conditional price is left as the merchant set it.
 */
export function getPriceChanges(
  prices: StoredPrice[],
  rates: ExchangeRates
): PriceChange[] {
  const basePrices = prices.filter(
    (price) => price.currency_code === BASE_CURRENCY && !price.rules.length
  )

  return basePrices.flatMap((base) =>
    CONVERTED_CURRENCIES.flatMap((currency_code) => {
      const amount = convertFromBase(base.amount, rates[currency_code])
      const quantities = {
        min_quantity: base.min_quantity,
        max_quantity: base.max_quantity,
      }
      const existing = prices.filter(
        (price) =>
          price.currency_code === currency_code &&
          price.min_quantity === base.min_quantity &&
          price.max_quantity === base.max_quantity
      )
      const changes: PriceChange[] = existing
        .filter(
          ({ rules }) =>
            !rules.length ||
            (rules.length === 1 && rules[0].attribute === "region_id")
        )
        .filter((price) => price.amount !== amount)
        .map((price) => ({
          currency_code,
          amount,
          ...quantities,
          rules: Object.fromEntries(
            price.rules.map((rule) => [rule.attribute, rule.value])
          ),
          previous_amount: price.amount,
        }))

      if (!existing.some((price) => !price.rules.length)) {
        changes.push({ currency_code, amount, ...quantities, rules: {} })
      }

      return changes
    })
  )
}

/**
 * The rupee amount for a price set that has none yet. Converts the currency
 * the set is really sold in: that of its region price if it has one, and
 * dollars otherwise, which is what the catalog was priced in.
 */
export function getMissingBaseAmount(
  prices: StoredPrice[],
  rates: ExchangeRates
): number | undefined {
  const plain = prices.filter(
    (price) =>
      !price.rules.length &&
      price.min_quantity === null &&
      price.max_quantity === null
  )

  if (plain.some((price) => price.currency_code === BASE_CURRENCY)) {
    return undefined
  }

  const regional = prices.find((price) =>
    price.rules.some((rule) => rule.attribute === "region_id")
  )

  for (const currency of [regional?.currency_code, "usd", "eur"] as const) {
    const price = plain.find(({ currency_code }) => currency_code === currency)

    if (price) {
      return convertToBase(price.amount, rates[currency as ConvertedCurrency])
    }
  }

  return undefined
}
