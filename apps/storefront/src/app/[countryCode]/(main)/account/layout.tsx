import { retrieveCustomer } from "@lib/data/customer"
import { retrieveOrderSummary } from "@lib/data/orders"
// TODO: Re-add Toaster component when needed
import AccountLayout from "@modules/account/templates/account-layout"

export default async function AccountPageLayout({
  dashboard,
  login,
}: {
  dashboard?: React.ReactNode
  login?: React.ReactNode
}) {
  const [customer, orders] = await Promise.all([
    retrieveCustomer().catch(() => null),
    retrieveOrderSummary(),
  ])

  return (
    <AccountLayout customer={customer} orders={orders}>
      {customer ? dashboard : login}
      {/* TODO: Re-add Toaster component when needed */}
    </AccountLayout>
  )
}
