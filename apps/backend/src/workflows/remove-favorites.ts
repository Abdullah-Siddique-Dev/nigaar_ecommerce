import { MedusaError } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"

import { FAVORITE_MODULE } from "../modules/favorite"
import type FavoriteModuleService from "../modules/favorite/service"

/** One favorite, all of a customer's, or everyone's for one product. */
export type RemoveFavoritesInput =
  | { customer_id: string; product_id?: string }
  | { customer_id?: undefined; product_id: string }

const removeFavoritesStep = createStep(
  "remove-favorites",
  async (
    { customer_id, product_id }: RemoveFavoritesInput,
    { container }
  ) => {
    // An empty filter would match every favorite in the store.
    if (!customer_id && !product_id) {
      throw new MedusaError(
        MedusaError.Types.INVALID_ARGUMENT,
        "A customer or a product is required to remove favorites"
      )
    }

    const favorites = container.resolve<FavoriteModuleService>(FAVORITE_MODULE)
    const removed = await favorites.listFavorites(
      {
        ...(customer_id && { customer_id }),
        ...(product_id && { product_id }),
      },
      { take: null }
    )

    if (removed.length) {
      await favorites.deleteFavorites(removed.map(({ id }) => id))
    }

    return new StepResponse(
      removed.length,
      removed.map(({ id, customer_id, product_id, created_at }) => ({
        id,
        customer_id,
        product_id,
        created_at,
      }))
    )
  },
  async (removed, { container }) => {
    if (!removed?.length) {
      return
    }

    await container
      .resolve<FavoriteModuleService>(FAVORITE_MODULE)
      .createFavorites(removed)
  }
)

/** Deletes the rows for good and returns how many there were. */
export const removeFavoritesWorkflow = createWorkflow(
  "remove-favorites",
  (input: RemoveFavoritesInput) => {
    return new WorkflowResponse(removeFavoritesStep(input))
  }
)
