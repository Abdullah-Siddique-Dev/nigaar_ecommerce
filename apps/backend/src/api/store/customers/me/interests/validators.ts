import { z } from "@medusajs/framework/zod"

export const StoreSetInterests = z.object({
  interest_ids: z.array(z.string().min(1)).max(100),
})

export type StoreSetInterestsType = z.infer<typeof StoreSetInterests>
