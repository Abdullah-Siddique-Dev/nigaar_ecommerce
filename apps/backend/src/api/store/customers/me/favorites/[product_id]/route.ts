import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"

import { addFavoriteWorkflow } from "../../../../../../workflows/add-favorite"
import { removeFavoritesWorkflow } from "../../../../../../workflows/remove-favorites"
import { getFavorites, getSalesChannelIds } from "../helpers"

// Medusa lets only signed-in customers through to /store/customers/me. The
// customer always comes from that sign-in; the request body is never read.
// Both answer with the whole list, so the store's count can't drift.

export async function POST(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  await addFavoriteWorkflow(req.scope).run({
    input: {
      customer_id: req.auth_context.actor_id,
      product_id: req.params.product_id,
      sales_channel_ids: getSalesChannelIds(req),
    },
  })

  res.json(await getFavorites(req))
}

export async function DELETE(
  req: AuthenticatedMedusaRequest,
  res: MedusaResponse
) {
  await removeFavoritesWorkflow(req.scope).run({
    input: {
      customer_id: req.auth_context.actor_id,
      product_id: req.params.product_id,
    },
  })

  res.json(await getFavorites(req))
}
