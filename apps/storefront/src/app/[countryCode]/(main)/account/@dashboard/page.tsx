import { Metadata } from "next"
import { Suspense } from "react"

import { listOrders } from "@lib/data/orders"
import NextFavorites from "@modules/account/components/next-favorites"
import OrderOverview from "@modules/account/components/order-overview"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const MAX_ORDERS = 3

export const metadata: Metadata = {
  title: "Profile",
  description: "Your recent orders and products picked for you.",
}

export default async function Profile(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const orders = await listOrders(MAX_ORDERS).catch(() => null)

  return (
    <div
      className="flex flex-col gap-y-14 small:gap-y-20"
      data-testid="profile-page-wrapper"
    >
      <div>
        <h1 className="page-title mb-8">Profile</h1>
        <section>
          <div className="mb-6 flex items-end justify-between gap-x-6">
            <h2 className="section-title">Recent orders</h2>
            {!!orders?.length && (
              <LocalizedClientLink
                href="/account/orders"
                className="whitespace-nowrap text-base underline-offset-4 hover:underline"
              >
                View all
              </LocalizedClientLink>
            )}
          </div>
          <OrderOverview orders={orders} />
        </section>
      </div>
      <Suspense>
        <NextFavorites countryCode={countryCode} />
      </Suspense>
    </div>
  )
}
