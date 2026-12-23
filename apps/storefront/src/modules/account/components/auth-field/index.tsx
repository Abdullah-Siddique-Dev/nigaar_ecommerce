"use client"

import { InputHTMLAttributes, useId, useState } from "react"

import Eye from "@modules/common/icons/eye"
import EyeOff from "@modules/common/icons/eye-off"

type AuthFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string
}

/** Form field for the sign in and create account views: label above the box. */
const AuthField = ({ label, type = "text", ...props }: AuthFieldProps) => {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const isPassword = type === "password"

  return (
    <div className="flex w-full flex-col gap-y-2">
      <label htmlFor={id} className="text-[15px] leading-5 text-nigaar-ink">
        {label}
        {!props.required && (
          <span className="text-ui-fg-subtle"> (optional)</span>
        )}
      </label>
      <div className="relative">
        <input
          {...props}
          id={id}
          type={isPassword && visible ? "text" : type}
          className={`block h-12 w-full appearance-none border border-nigaar-stone bg-ui-bg-field pl-4 text-base text-nigaar-ink transition-colors hover:border-nigaar-taupe focus:border-nigaar-ink focus:outline-none focus:ring-1 focus:ring-nigaar-ink ${
            isPassword ? "pr-12" : "pr-4"
          }`}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-ui-fg-subtle hover:text-nigaar-ink focus:outline-none focus-visible:text-nigaar-ink focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-nigaar-ink"
          >
            {visible ? <Eye /> : <EyeOff />}
          </button>
        )}
      </div>
    </div>
  )
}

export default AuthField
