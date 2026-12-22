import type { MedusaContainer } from "@medusajs/framework/types"
import {
  ContainerRegistrationKeys,
  MedusaError,
} from "@medusajs/framework/utils"
import { updateStoresWorkflow } from "@medusajs/medusa/core-flows"

import {
  DEFAULT_RATES,
  isValidRates,
  isWithinLimit,
  type ExchangeRates,
} from "./currency"

const REQUEST_TIMEOUT_MS = 10_000

/** Free, key-less sources, tried in order. Both quote against one US dollar. */
const SOURCES = [
  {
    url: "https://open.er-api.com/v6/latest/USD",
    read: (body: any) => ({ pkr: body?.rates?.PKR, eur: body?.rates?.EUR }),
  },
  {
    url: "https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/usd.json",
    read: (body: any) => ({ pkr: body?.usd?.pkr, eur: body?.usd?.eur }),
  },
]

type StoredRates = {
  rates: ExchangeRates
  updated_at: string
  /** A reading that moved too far, waiting for a second one to confirm it. */
  pending?: ExchangeRates
}

async function getStore(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const { data: stores } = await query.graph({
    entity: "store",
    fields: ["id", "metadata"],
  })

  if (!stores[0]) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Store not found")
  }

  return stores[0]
}

async function saveRates(container: MedusaContainer, stored: StoredRates) {
  const store = await getStore(container)

  await updateStoresWorkflow(container).run({
    input: {
      selector: { id: store.id },
      update: { metadata: { ...store.metadata, exchange_rates: stored } },
    },
  })
}

async function getStoredRates(
  container: MedusaContainer
): Promise<StoredRates | undefined> {
  const { metadata } = await getStore(container)
  const stored = metadata?.exchange_rates as StoredRates | undefined

  return isValidRates(stored?.rates) ? stored : undefined
}

/** The rates prices are converted with: the last accepted ones. */
export async function getExchangeRates(
  container: MedusaContainer
): Promise<ExchangeRates> {
  return (await getStoredRates(container))?.rates ?? DEFAULT_RATES
}

export async function fetchExchangeRates(): Promise<ExchangeRates> {
  const errors: string[] = []

  for (const { url, read } of SOURCES) {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      })

      if (!response.ok) {
        throw new MedusaError(
          MedusaError.Types.UNEXPECTED_STATE,
          `status ${response.status}`
        )
      }

      const { pkr, eur } = read(await response.json())
      const rates = { usd: pkr, eur: pkr / eur }

      if (!isValidRates(rates)) {
        throw new MedusaError(
          MedusaError.Types.UNEXPECTED_STATE,
          "rates missing from the response"
        )
      }

      return rates
    } catch (error) {
      errors.push(`${new URL(url).host}: ${(error as Error).message}`)
    }
  }

  throw new MedusaError(
    MedusaError.Types.UNEXPECTED_STATE,
    `No exchange rate source answered (${errors.join("; ")})`
  )
}

/**
 * Fetches today's rates and stores them. A reading that moved more than the
 * limit is held back, and accepted only when the next one agrees with it.
 */
export async function refreshExchangeRates(
  container: MedusaContainer
): Promise<boolean> {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const next = await fetchExchangeRates()
  const stored = await getStoredRates(container)
  const current = stored?.rates ?? DEFAULT_RATES
  const updated_at = new Date().toISOString()

  const isConfirmed =
    isValidRates(stored?.pending) && isWithinLimit(stored.pending, next)

  if (!isWithinLimit(current, next) && !isConfirmed) {
    await saveRates(container, {
      rates: current,
      updated_at: stored?.updated_at ?? updated_at,
      pending: next,
    })
    logger.warn(
      `Exchange rates moved too far (${JSON.stringify(current)} to ${JSON.stringify(next)}). Prices kept; the next update confirms or discards it.`
    )
    return false
  }

  await saveRates(container, { rates: next, updated_at })
  logger.info(`Exchange rates updated: ${JSON.stringify(next)}`)
  return true
}
