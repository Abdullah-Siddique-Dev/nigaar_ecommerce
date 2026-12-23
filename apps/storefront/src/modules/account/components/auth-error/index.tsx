import { CustomerAuthState } from "@lib/data/customer"

type AuthErrorProps = {
  state: CustomerAuthState
  "data-testid"?: string
}

/** Error line for the sign in and create account views. */
const AuthError = ({ state, "data-testid": dataTestId }: AuthErrorProps) => (
  <div role="alert">
    {state?.state === "error" && (
      <p
        className="mt-4 text-[15px] leading-6 text-red-700"
        data-testid={dataTestId}
      >
        {/* The auth action returns String(error), e.g. "Error: Invalid..." */}
        {state.error.replace(/^Error:\s*/, "")}
      </p>
    )}
  </div>
)

export default AuthError
