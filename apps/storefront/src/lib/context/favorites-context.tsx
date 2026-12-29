"use client"

import { useParams, useRouter } from "next/navigation"
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react"

import { useCustomer } from "@lib/context/customer-context"
import { endExpiredSession } from "@lib/data/customer"
import {
  addFavorite,
  FavoritesResult,
  listFavorites,
  removeFavorite,
} from "@lib/data/favorites"
import { RETURN_PATH_FIELD } from "@lib/util/return-path"
import FavoritesError from "@modules/favorites/components/favorites-error"

interface FavoritesContext {
  /** Newest first, `undefined` until the customer's favorites are loaded. */
  favoriteIds: string[] | undefined
  /** `undefined` until the customer's favorites are loaded. */
  isFavorite: (productId: string) => boolean | undefined
  /** Shows the change at once. Sends guests to sign in and back. */
  setFavorite: (productId: string, isFavorite: boolean) => void
  /** Loads the list again, for pages that show all of it. */
  reloadFavorites: () => void
}

const FavoritesContext = createContext<FavoritesContext | null>(null)

const FAILED: FavoritesResult = { state: "error" }

export const FavoritesProvider = ({
  children,
}: {
  children?: React.ReactNode
}) => {
  const { customer, clearCustomer } = useCustomer()
  const { countryCode } = useParams<{ countryCode: string }>()
  const router = useRouter()

  const customerId = customer?.id
  const currentCustomerId = useRef(customerId)
  // What the server confirmed, and for whom.
  const [saved, setSaved] = useState<{
    customerId: string
    productIds: string[]
  }>()
  // Clicks that the server hasn't answered yet, shown on top of `saved`.
  const [changes, setChanges] = useState<Record<string, boolean>>({})
  const lastChange = useRef<Record<string, symbol>>({})
  // Clicks from before it was known who visits.
  const [waiting, setWaiting] = useState<Record<string, boolean>>({})
  const [error, setError] = useState<string | null>(null)

  const savedIds =
    customerId && saved?.customerId === customerId
      ? saved.productIds
      : undefined

  const undoChange = (productId: string) =>
    setChanges(({ [productId]: _undone, ...others }) => others)

  const goToSignIn = () => {
    const { pathname, search } = window.location
    const params = new URLSearchParams({
      [RETURN_PATH_FIELD]: `${pathname}${search}`,
    })

    router.push(`/${countryCode}/account?${params}`)
  }

  // The backend forgets a sign-in before the store's cookie runs out.
  const forgetCustomer = async () => {
    clearCustomer()
    await endExpiredSession().catch(() => {})
  }

  const reloadFavorites = useCallback(async () => {
    if (!customerId) {
      return
    }

    const result = await listFavorites().catch(() => FAILED)

    if (currentCustomerId.current !== customerId) {
      return
    }

    if (result.state === "success") {
      setSaved({ customerId, productIds: result.productIds })
    } else if (result.state === "signed_out") {
      forgetCustomer()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customerId])

  useEffect(() => {
    currentCustomerId.current = customerId
    reloadFavorites()
  }, [customerId, reloadFavorites])

  const setFavorite = async (productId: string, isFavorite: boolean) => {
    setError(null)

    if (customer === null) {
      goToSignIn()
      return
    }

    setChanges((current) => ({ ...current, [productId]: isFavorite }))

    if (!customer) {
      setWaiting((current) => ({ ...current, [productId]: isFavorite }))
      return
    }

    const change = Symbol()
    lastChange.current[productId] = change

    const request = isFavorite ? addFavorite : removeFavorite
    const result = await request(productId).catch(() => FAILED)

    if (result.state === "success") {
      setSaved({ customerId: customer.id, productIds: result.productIds })
    }

    // A later click on the same heart decides what it shows.
    if (lastChange.current[productId] !== change) {
      return
    }

    undoChange(productId)

    if (result.state === "signed_out") {
      goToSignIn()
      await forgetCustomer()
    } else if (result.state === "error") {
      setError(
        isFavorite
          ? "We couldn't add this product to your favorites. Please try again."
          : "We couldn't remove this product from your favorites. Please try again."
      )
    }
  }

  useEffect(() => {
    const clicks = Object.entries(waiting)

    if (!clicks.length || customer === undefined) {
      return
    }

    setWaiting({})
    clicks.forEach(([productId]) => undoChange(productId))

    if (customer) {
      clicks.forEach((click) => setFavorite(...click))
    } else {
      goToSignIn()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customer, waiting])

  const isFavorite = (productId: string) =>
    changes[productId] ??
    (customer === null ? false : savedIds?.includes(productId))

  const favoriteIds = savedIds && [
    ...Object.keys(changes).filter(
      (id) => changes[id] && !savedIds.includes(id)
    ),
    ...savedIds.filter((id) => changes[id] !== false),
  ]

  return (
    <FavoritesContext.Provider
      value={{ favoriteIds, isFavorite, setFavorite, reloadFavorites }}
    >
      {children}
      <FavoritesError message={error} onClose={() => setError(null)} />
    </FavoritesContext.Provider>
  )
}

export const useFavorites = () => {
  const context = useContext(FavoritesContext)
  if (context === null) {
    throw new Error("useFavorites must be used within a FavoritesProvider")
  }
  return context
}
