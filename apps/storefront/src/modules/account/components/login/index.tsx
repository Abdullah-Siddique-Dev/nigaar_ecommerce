import { login } from "@lib/data/customer"
import { RETURN_PATH_FIELD } from "@lib/util/return-path"
import AuthError from "@modules/account/components/auth-error"
import AuthField from "@modules/account/components/auth-field"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import { Button } from "@modules/common/components/ui"
import { useActionState } from "react"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
  /** The page to go back to after signing in. */
  returnPath: string | null
}

const Login = ({ setCurrentView, returnPath }: Props) => {
  const [message, formAction] = useActionState(login, null)

  return (
    <div className="w-full" data-testid="login-page">
      <h1 className="text-[34px] leading-tight small:text-[40px]">
        Welcome back
      </h1>
      <p className="mt-2 text-base leading-6 text-ui-fg-subtle">
        Sign in to save favorites, track orders and check out faster.
      </p>
      {message?.state === "verification_required" && (
        <div
          className="mt-6 w-full border border-nigaar-stone bg-nigaar-sand p-4 text-sm leading-6"
          data-testid="login-verification-message"
        >
          We sent a verification link to <strong>{message.email}</strong>.
          Please verify your email, then sign in.
        </div>
      )}
      <form className="mt-8 w-full" action={formAction}>
        {returnPath && (
          <input type="hidden" name={RETURN_PATH_FIELD} value={returnPath} />
        )}
        <div className="flex w-full flex-col gap-y-5">
          <AuthField
            label="Email"
            name="email"
            type="email"
            title="Enter a valid email address."
            autoComplete="email"
            required
            data-testid="email-input"
          />
          <AuthField
            label="Password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            data-testid="password-input"
          />
        </div>
        <AuthError state={message} data-testid="login-error-message" />
        <SubmitButton
          size="large"
          data-testid="sign-in-button"
          className="mt-7 w-full !text-[13px]"
        >
          Sign in
        </SubmitButton>
      </form>
      <div className="mt-8 border-t border-nigaar-stone pt-7">
        <p className="mb-4 text-base leading-6">New to Nigaar?</p>
        <Button
          type="button"
          variant="secondary"
          size="large"
          onClick={() => setCurrentView(LOGIN_VIEW.REGISTER)}
          className="w-full !text-[13px]"
          data-testid="register-button"
        >
          Create an account
        </Button>
      </div>
    </div>
  )
}

export default Login
