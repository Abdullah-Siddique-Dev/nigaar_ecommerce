import { z } from "@medusajs/framework/zod"

export const StoreChangePassword = z.object({
  current_password: z.string().min(1),
  new_password: z.string().min(8).max(128),
})

export type StoreChangePasswordType = z.infer<typeof StoreChangePassword>
