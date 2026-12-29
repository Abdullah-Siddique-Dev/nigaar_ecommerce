import type {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { AuthEvents, MedusaError, Modules } from "@medusajs/framework/utils"

import type { StoreChangePasswordType } from "./validators"

const PROVIDER = "emailpass"

// Medusa lets only signed-in customers through to /store/customers/me, and the
// account always comes from that sign-in. Not a workflow on purpose: a workflow
// engine may keep its input, and passwords must not be kept anywhere.
export async function POST(
  req: AuthenticatedMedusaRequest<StoreChangePasswordType>,
  res: MedusaResponse
) {
  const { current_password, new_password } = req.validatedBody
  const { auth_identity_id } = req.auth_context
  const authService = req.scope.resolve(Modules.AUTH)

  const [login] = await authService.listProviderIdentities({
    auth_identity_id,
    provider: PROVIDER,
  })

  if (!login) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "This account has no password to change"
    )
  }

  const { success: isCurrentPassword } = await authService.authenticate(
    PROVIDER,
    { body: { email: login.entity_id, password: current_password } }
  )

  if (!isCurrentPassword) {
    // Not a 401, which would tell the store that the sign-in itself has ended.
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "Your current password is not correct"
    )
  }

  if (new_password === current_password) {
    throw new MedusaError(
      MedusaError.Types.INVALID_DATA,
      "The new password is the same as the current one"
    )
  }

  const { success } = await authService.updateProvider(PROVIDER, {
    entity_id: login.entity_id,
    password: new_password,
  })

  if (!success) {
    throw new MedusaError(
      MedusaError.Types.UNEXPECTED_STATE,
      "The password could not be changed"
    )
  }

  await req.scope.resolve(Modules.EVENT_BUS).emit({
    name: AuthEvents.CREDENTIALS_UPDATED,
    data: { auth_identity_id, provider: PROVIDER },
  })

  res.json({ success: true })
}
