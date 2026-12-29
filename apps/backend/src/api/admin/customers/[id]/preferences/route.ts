import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { getInterests } from "../../../../../lib/customer-interests"
import { FAVORITE_MODULE } from "../../../../../modules/favorite"
import type FavoriteModuleService from "../../../../../modules/favorite/service"

/** One customer's interests and number of saved products. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const { id } = req.params
  const [interests, [, favorites]] = await Promise.all([
    getInterests(req.scope, id),
    req.scope
      .resolve<FavoriteModuleService>(FAVORITE_MODULE)
      .listAndCountFavorites({ customer_id: id }, { select: ["id"], take: 1 }),
  ])

  res.json({
    interests: interests.flatMap(({ is_selected, id, name, group }) =>
      is_selected ? { id, name, group } : []
    ),
    favorites,
  })
}
