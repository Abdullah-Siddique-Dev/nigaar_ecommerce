"use client"

import { useCustomer } from "@lib/context/customer-context"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"

/** "Hi, name" for customers, "Join us | Sign in" for guests. */
const AccountLinks = () => {
  const { customer } = useCustomer()

  if (customer) {
    return (
      <LocalizedClientLink
        href="/account"
        className="max-w-[16rem] truncate hover:opacity-70"
        data-testid="top-bar-account-link"
      >
        {customer.first_name ? `Hi, ${customer.first_name}` : "Your account"}
      </LocalizedClientLink>
    )
  }

  return (
    <div
      className={clx("flex items-center gap-x-3 transition-opacity", {
        // Keep the space, but don't show "Sign in" to a customer who is signed in.
        "invisible opacity-0": customer === undefined,
      })}
    >
      <LocalizedClientLink
        href="/account?view=register"
        className="hover:opacity-70"
        data-testid="top-bar-join-link"
      >
        Join us
      </LocalizedClientLink>
      <span aria-hidden>|</span>
      <LocalizedClientLink
        href="/account"
        className="hover:opacity-70"
        data-testid="top-bar-sign-in-link"
      >
        Sign in
      </LocalizedClientLink>
    </div>
  )
}

export default AccountLinks
