import { MedusaError } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"

import { getAvailableProductIds } from "../lib/available-products"
import { FAVORITE_MODULE } from "../modules/favorite"
import type FavoriteModuleService from "../modules/favorite/service"

export type AddFavoriteInput = {
  customer_id: string
  product_id: string
  sales_channel_ids: string[]
}

const validateProductStep = createStep(
  "validate-product",
  async ({ product_id, sales_channel_ids }: AddFavoriteInput, { container }) => {
    const available = await getAvailableProductIds(
      container,
      [product_id],
      sales_channel_ids
    )

    if (!available.has(product_id)) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        `Product with id: ${product_id} was not found`
      )
    }
  }
)

const createFavoriteStep = createStep(
  "create-favorite",
  async ({ customer_id, product_id }: AddFavoriteInput, { container }) => {
    const favorites = container.resolve<FavoriteModuleService>(FAVORITE_MODULE)
    const findSaved = async () => {
      const [saved] = await favorites.listFavorites({ customer_id, product_id })
      return saved
    }

    let favorite = await findSaved()
    let createdId: string | undefined

    if (!favorite) {
      try {
        favorite = await favorites.createFavorites({ customer_id, product_id })
        createdId = favorite.id
      } catch (error) {
        // Another request may have saved the same product in between.
        favorite = await findSaved()

        if (!favorite) {
          throw error
        }
      }
    }

    return new StepResponse(favorite, createdId)
  },
  async (createdId, { container }) => {
    if (!createdId) {
      return
    }

    await container
      .resolve<FavoriteModuleService>(FAVORITE_MODULE)
      .deleteFavorites(createdId)
  }
)

/** Saves a product for a customer. Saving it again changes nothing. */
export const addFavoriteWorkflow = createWorkflow(
  "add-favorite",
  (input: AddFavoriteInput) => {
    validateProductStep(input)

    return new WorkflowResponse(createFavoriteStep(input))
  }
)
