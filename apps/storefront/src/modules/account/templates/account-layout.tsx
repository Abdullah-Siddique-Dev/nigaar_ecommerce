import React from "react"

import UnderlineLink from "@modules/common/components/interactive-link"

import { OrderSummary } from "@lib/data/orders"
import { HttpTypes } from "@medusajs/types"
import AccountHeader from "../components/account-header"
import AccountNav from "../components/account-nav"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  orders: OrderSummary | null
  children: React.ReactNode
}

const AccountLayout: React.FC<AccountLayoutProps> = ({
  customer,
  orders,
  children,
}) => {
  // Signed out: the sign in page brings its own full-width layout.
  if (!customer) {
    return <div data-testid="account-page">{children}</div>
  }

  return (
    <div className="font-menu text-nigaar-ink" data-testid="account-page">
      <AccountHeader customer={customer} orders={orders} />
      <div className="content-container">
        <div className="grid grid-cols-1 small:grid-cols-[200px_minmax(0,1fr)] small:gap-x-12 medium:gap-x-16">
          <AccountNav />
          <div className="py-10 small:py-14">{children}</div>
        </div>
        <div className="flex flex-col gap-y-5 border-t border-nigaar-stone py-10 small:flex-row small:items-end small:justify-between small:py-12">
          <div>
            <h2 className="section-title mb-3">Need help?</h2>
            <p className="text-base leading-6 text-ui-fg-subtle">
              Questions about an order, sizing or delivery? Our team is here to
              help.
            </p>
          </div>
          <UnderlineLink href="/contact">Contact us</UnderlineLink>
        </div>
      </div>
    </div>
  )
}

export default AccountLayout
