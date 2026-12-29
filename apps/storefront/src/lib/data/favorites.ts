"use server"

import { sdk } from "@lib/config"
import { FetchError } from "@medusajs/js-sdk"
import { getAuthHeaders } from "./cookies"

export type FavoritesResult =
  /** The products the customer saved, newest first. */
  | { state: "success"; productIds: string[] }
  | { state: "signed_out" }
  | { state: "error" }

type FavoritesResponse = {
  favorites: { product_id: string; created_at: string }[]
  count: number
}

const requestFavorites = async (
  method: "GET" | "POST" | "DELETE",
  productId?: string
): Promise<FavoritesResult> => {
  const headers = await getAuthHeaders()

  if (!("authorization" in headers)) {
    return { state: "signed_out" }
  }

  const path = productId ? `/${encodeURIComponent(productId)}` : ""

  return sdk.client
    .fetch<FavoritesResponse>(`/store/customers/me/favorites${path}`, {
      method,
      headers,
      cache: "no-store",
    })
    .then(({ favorites }) => ({
      state: "success" as const,
      productIds: favorites.map(({ product_id }) => product_id),
    }))
    .catch((error) => ({
      state:
        error instanceof FetchError && error.status === 401
          ? ("signed_out" as const)
          : ("error" as const),
    }))
}

export const listFavorites = async () => requestFavorites("GET")

export const addFavorite = async (productId: string) =>
  requestFavorites("POST", productId)

export const removeFavorite = async (productId: string) =>
  requestFavorites("DELETE", productId)
