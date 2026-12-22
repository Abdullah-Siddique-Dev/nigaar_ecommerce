import { LockClosedSolid } from "@medusajs/icons"

import { STORE_NAME } from "@lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ChevronDown from "@modules/common/icons/chevron-down"

export default function CheckoutLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="w-full bg-nigaar-cream relative small:min-h-screen">
      <header className="h-20 border-b border-nigaar-stone bg-nigaar-cream">
        <nav className="flex h-full items-center content-container justify-between">
          <LocalizedClientLink
            href="/cart"
            className="flex flex-1 basis-0 items-center gap-x-2 text-[11px] uppercase tracking-[0.2em] text-nigaar-ink hover:opacity-60"
            data-testid="back-to-cart-link"
          >
            <ChevronDown className="rotate-90" size={16} />
            <span className="hidden small:block">Back to cart</span>
            <span className="block small:hidden">Back</span>
          </LocalizedClientLink>
          <LocalizedClientLink
            href="/"
            className="font-display text-2xl small:text-3xl tracking-[0.12em] uppercase text-nigaar-ink"
            data-testid="store-link"
          >
            {STORE_NAME}
          </LocalizedClientLink>
          <div className="flex flex-1 basis-0 items-center justify-end gap-x-2 text-[11px] uppercase tracking-[0.2em] text-nigaar-taupe">
            <LockClosedSolid />
            <span className="hidden small:block">Secure checkout</span>
          </div>
        </nav>
      </header>
      <div className="relative" data-testid="checkout-container">
        {children}
      </div>
    </div>
  )
}
