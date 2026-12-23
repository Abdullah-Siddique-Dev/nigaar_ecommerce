import React from "react"

import UnderlineLink from "@modules/common/components/interactive-link"

import AccountNav from "../components/account-nav"
import { HttpTypes } from "@medusajs/types"

interface AccountLayoutProps {
  customer: HttpTypes.StoreCustomer | null
  children: React.ReactNode
}

const AccountLayout: React.FC<AccountLayoutProps> = ({
  customer,
  children,
}) => {
  // Signed out: the sign in page brings its own full-width layout.
  if (!customer) {
    return <div data-testid="account-page">{children}</div>
  }

  return (
    <div className="flex-1 small:py-12" data-testid="account-page">
      <div className="flex-1 content-container h-full max-w-5xl mx-auto flex flex-col">
        <div className="grid grid-cols-1  small:grid-cols-[240px_1fr] py-12">
          <div>
            <AccountNav customer={customer} />
          </div>
          <div className="flex-1">{children}</div>
        </div>
        <div className="flex flex-col small:flex-row items-end justify-between small:border-t border-nigaar-stone py-12 gap-8">
          <div>
            <h3 className="section-title mb-4">Need help?</h3>
            <span className="txt-medium">
              Questions about an order, sizing or delivery? Our team is
              here to help.
            </span>
          </div>
          <div>
            <UnderlineLink href="/contact">Contact us</UnderlineLink>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AccountLayout
