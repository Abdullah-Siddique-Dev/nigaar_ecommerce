"use client"

import { useCustomer } from "@lib/context/customer-context"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const LINK_CLASSES =
  "flex h-14 flex-1 items-center justify-center whitespace-nowrap border border-nigaar-ink px-8 text-sm font-medium uppercase tracking-[0.14em] transition-colors small:flex-none small:px-12 small:text-base"

/** Invites guests to create an account. Customers don't see it. */
export default function JoinBand({ storeName }: { storeName: string }) {
  const { customer } = useCustomer()

  if (customer) {
    return null
  }

  return (
    <section
      className="border-t border-nigaar-stone/60 bg-nigaar-sand"
      data-testid="join-band"
    >
      <div className="content-container flex flex-col gap-10 py-16 small:flex-row small:items-center small:justify-between small:py-20">
        <div className="flex max-w-xl flex-col gap-y-4">
          <h2 className="font-display text-4xl small:text-5xl font-medium uppercase tracking-[0.02em] text-nigaar-ink">
            Join {storeName}
          </h2>
          <p className="text-base leading-7 text-ui-fg-subtle small:text-lg">
            Create a free account to save your addresses, follow your orders and
            check out faster.
          </p>
        </div>
        <div className="flex gap-x-3">
          <LocalizedClientLink
            href="/account?view=register"
            className={`${LINK_CLASSES} bg-nigaar-ink text-white hover:bg-black`}
          >
            Join us
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/account"
            className={`${LINK_CLASSES} text-nigaar-ink hover:bg-nigaar-ink hover:text-white`}
          >
            Sign in
          </LocalizedClientLink>
        </div>
      </div>
    </section>
  )
}
