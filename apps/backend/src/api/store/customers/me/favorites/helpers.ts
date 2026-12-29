import type {
  AuthenticatedMedusaRequest,
  MedusaStoreRequest,
} from "@medusajs/framework/http"

import { getAvailableProductIds } from "../../../../../lib/available-products"
import { FAVORITE_MODULE } from "../../../../../modules/favorite"
import type FavoriteModuleService from "../../../../../modules/favorite/service"

/** The sales channels of the publishable key that the request was sent with. */
export const getSalesChannelIds = (req: AuthenticatedMedusaRequest) =>
  (req as unknown as MedusaStoreRequest).publishable_key_context
    .sales_channel_ids

/**
 * The signed-in customer's favorites, newest first. Products that the store
 * can't show right now are left out, so the count matches the page.
 */
export async function getFavorites(req: AuthenticatedMedusaRequest) {
  const saved = await req.scope
    .resolve<FavoriteModuleService>(FAVORITE_MODULE)
    .listFavorites(
      { customer_id: req.auth_context.actor_id },
      { take: null, order: { created_at: "DESC" } }
    )
  const available = await getAvailableProductIds(
    req.scope,
    saved.map(({ product_id }) => product_id),
    getSalesChannelIds(req)
  )
  const favorites = saved
    .filter(({ product_id }) => available.has(product_id))
    .map(({ product_id, created_at }) => ({ product_id, created_at }))

  return { favorites, count: favorites.length }
}
