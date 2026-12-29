import { FormEvent, useState } from "react"

import { changePassword } from "@lib/data/customer"
import useSave from "@lib/hooks/use-save"
import AuthField from "@modules/account/components/auth-field"
import { Button } from "@modules/common/components/ui"
import SaveMessage from "./save-message"

const EMPTY = { current: "", next: "" }

const PasswordForm = ({ email }: { email: string }) => {
  const [values, setValues] = useState(EMPTY)
  const { save, isSaving, result, setResult } = useSave()

  const change = (value: Partial<typeof EMPTY>) => {
    setValues((current) => ({ ...current, ...value }))
    setResult(null)
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    save(
      () => changePassword(values.current, values.next),
      () => setValues(EMPTY)
    )
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      className="max-w-[560px]"
      data-testid="password-form"
    >
      <h2 className="sr-only">Password</h2>
      {/* Tells password managers which account the new password is for. */}
      <input
        type="text"
        name="username"
        autoComplete="username"
        value={email}
        readOnly
        hidden
      />
      <div className="flex flex-col gap-y-5">
        <AuthField
          label="Current password"
          name="current_password"
          type="password"
          autoComplete="current-password"
          required
          value={values.current}
          onChange={({ target }) => change({ current: target.value })}
          data-testid="current-password-input"
        />
        <div>
          <AuthField
            label="New password"
            name="new_password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            aria-describedby="new-password-hint"
            value={values.next}
            onChange={({ target }) => change({ next: target.value })}
            data-testid="new-password-input"
          />
          <p
            id="new-password-hint"
            className="mt-2 text-base leading-6 text-ui-fg-subtle"
          >
            At least 8 characters.
          </p>
        </div>
      </div>
      <SaveMessage result={result} success="Your password is changed." />
      <Button
        type="submit"
        size="large"
        className="mt-7 w-full !text-[13px] xsmall:w-auto"
        disabled={!values.current || !values.next}
        isLoading={isSaving}
        data-testid="save-button"
      >
        Change password
      </Button>
    </form>
  )
}

export default PasswordForm
