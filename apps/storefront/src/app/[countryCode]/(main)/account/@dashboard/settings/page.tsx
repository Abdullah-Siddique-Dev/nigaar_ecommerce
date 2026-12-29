import { Metadata } from "next"
import { notFound } from "next/navigation"

import { retrieveCustomer } from "@lib/data/customer"
import { listRegions } from "@lib/data/regions"
import AccountSettings from "@modules/account/components/account-settings"

export const metadata: Metadata = {
  title: "Account settings",
  description: "Your details, password and delivery addresses.",
}

export default async function Settings() {
  const [customer, regions] = await Promise.all([
    retrieveCustomer(),
    listRegions(),
  ])

  if (!customer) {
    notFound()
  }

  return <AccountSettings customer={customer} regions={regions} />
}
