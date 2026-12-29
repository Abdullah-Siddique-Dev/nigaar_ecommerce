import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"

import { getInterestStats } from "../../../lib/interest-stats"

// Medusa lets only signed-in admin users and secret API keys through to /admin.

export async function GET(req: MedusaRequest, res: MedusaResponse) {
  res.json(await getInterestStats(req.scope))
}
