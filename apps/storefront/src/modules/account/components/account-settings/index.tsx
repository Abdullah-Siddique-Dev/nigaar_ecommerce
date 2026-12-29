"use client"

import { useSearchParams } from "next/navigation"
import { useEffect, useState } from "react"

import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { clx } from "@modules/common/components/ui"
import AddressBook from "./address-book"
import DetailsForm from "./details-form"
import PasswordForm from "./password-form"

const TABS = [
  { id: "details", name: "Account details", shortName: "Details" },
  { id: "password", name: "Password", shortName: "Password" },
  { id: "addresses", name: "Delivery addresses", shortName: "Addresses" },
] as const

type TabId = (typeof TABS)[number]["id"]

const readTab = (): TabId =>
  TABS.find(({ id }) => `#${id}` === window.location.hash)?.id ?? "details"

type AccountSettingsProps = {
  customer: HttpTypes.StoreCustomer
  regions: HttpTypes.StoreRegion[]
}

const AccountSettings = ({ customer, regions }: AccountSettingsProps) => {
  const [activeTab, setActiveTab] = useState<TabId>("details")
  // A new object after every navigation, also when only the #tab changed.
  const searchParams = useSearchParams()

  useEffect(() => {
    const update = () => setActiveTab(readTab())

    update()
    window.addEventListener("hashchange", update)

    return () => window.removeEventListener("hashchange", update)
  }, [searchParams])

  return (
    <div data-testid="settings-page-wrapper">
      <h1 className="page-title mb-6">Account settings</h1>
      <nav aria-label="Account settings" className="mb-10">
        <ul className="flex flex-wrap gap-x-7 gap-y-1 border-b border-nigaar-stone small:gap-x-10">
          {TABS.map(({ id, name, shortName }) => (
            <li key={id} className="-mb-px">
              <LocalizedClientLink
                href={`/account/settings#${id}`}
                scroll={false}
                aria-current={id === activeTab ? "true" : undefined}
                className={clx(
                  "flex h-12 items-center whitespace-nowrap border-b-2 text-base transition-colors",
                  id === activeTab
                    ? "border-nigaar-ink font-medium text-nigaar-ink"
                    : "border-transparent text-ui-fg-subtle hover:text-nigaar-ink"
                )}
                data-testid={`${id}-tab`}
              >
                <span className="small:hidden">{shortName}</span>
                <span className="hidden small:inline">{name}</span>
              </LocalizedClientLink>
            </li>
          ))}
        </ul>
      </nav>
      {activeTab === "details" && <DetailsForm customer={customer} />}
      {activeTab === "password" && <PasswordForm email={customer.email} />}
      {activeTab === "addresses" && (
        <AddressBook addresses={customer.addresses} regions={regions} />
      )}
    </div>
  )
}

export default AccountSettings
