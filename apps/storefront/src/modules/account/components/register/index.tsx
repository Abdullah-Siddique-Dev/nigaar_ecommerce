"use client"

import { useActionState } from "react"
import AuthError from "@modules/account/components/auth-error"
import AuthField from "@modules/account/components/auth-field"
import { LOGIN_VIEW } from "@modules/account/templates/login-template"
import { SubmitButton } from "@modules/checkout/components/submit-button"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { signup } from "@lib/data/customer"
import { RETURN_PATH_FIELD } from "@lib/util/return-path"

type Props = {
  setCurrentView: (view: LOGIN_VIEW) => void
  /** The page to go back to after signing in. */
  returnPath: string | null
}

const Register = ({ setCurrentView, returnPath }: Props) => {
  const [message, formAction] = useActionState(signup, null)

  return (
    <div className="w-full" data-testid="register-page">
      <h1 className="text-[34px] leading-tight small:text-[40px]">
        Create an account
      </h1>
      <p className="mt-2 text-base leading-6 text-ui-fg-subtle">
        Save addresses, track orders and check out faster.
      </p>
      {message?.state === "verification_required" && (
        <div
          className="mt-6 w-full border border-nigaar-stone bg-nigaar-sand p-4 text-sm leading-6"
          data-testid="register-verification-message"
        >
          We sent a verification link to <strong>{message.email}</strong>.
          Please check your inbox to verify your email, then sign in.
        </div>
      )}
      <form className="mt-8 w-full" action={formAction}>
        {returnPath && (
          <input type="hidden" name={RETURN_PATH_FIELD} value={returnPath} />
        )}
        <div className="flex w-full flex-col gap-y-5">
          <div className="grid grid-cols-2 gap-x-4">
            <AuthField
              label="First name"
              name="first_name"
              required
              autoComplete="given-name"
              data-testid="first-name-input"
            />
            <AuthField
              label="Last name"
              name="last_name"
              required
              autoComplete="family-name"
              data-testid="last-name-input"
            />
          </div>
          <AuthField
            label="Email"
            name="email"
            required
            type="email"
            autoComplete="email"
            data-testid="email-input"
          />
          <AuthField
            label="Phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            data-testid="phone-input"
          />
          <AuthField
            label="Password"
            name="password"
            required
            type="password"
            autoComplete="new-password"
            data-testid="password-input"
          />
        </div>
        <AuthError state={message} data-testid="register-error" />
        <p className="mt-6 text-sm leading-6 text-ui-fg-subtle">
          By creating an account, you agree to Nigaar&apos;s{" "}
          <LocalizedClientLink href="/privacy" className="link-ink">
            Privacy Policy
          </LocalizedClientLink>{" "}
          and{" "}
          <LocalizedClientLink href="/terms" className="link-ink">
            Terms of Use
          </LocalizedClientLink>
          .
        </p>
        <SubmitButton
          size="large"
          className="mt-6 w-full !text-[13px]"
          data-testid="register-button"
        >
          Create account
        </SubmitButton>
      </form>
      <p className="mt-7 border-t border-nigaar-stone pt-7 text-base leading-6">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => setCurrentView(LOGIN_VIEW.SIGN_IN)}
          className="link-ink"
        >
          Sign in
        </button>
      </p>
    </div>
  )
}

export default Register
