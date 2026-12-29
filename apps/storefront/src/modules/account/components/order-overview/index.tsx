import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import OrderCard from "../order-card"

type OrderOverviewProps = {
  /** `null` when the orders could not be loaded. */
  orders: HttpTypes.StoreOrder[] | null
}

const OrderOverview = ({ orders }: OrderOverviewProps) => {
  if (!orders) {
    return (
      <p className="text-base leading-6 text-ui-fg-subtle">
        We couldn&apos;t load your orders. Please reload the page.
      </p>
    )
  }

  if (orders.length) {
    return (
      <ul
        className="grid gap-4 medium:grid-cols-3 medium:gap-6"
        data-testid="orders-wrapper"
      >
        {orders.map((order) => (
          <li key={order.id}>
            <OrderCard order={order} />
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div
      className="flex flex-col items-center gap-y-3 bg-nigaar-sand px-6 py-12 text-center"
      data-testid="no-orders-container"
    >
      <p className="section-title">No orders yet</p>
      <p className="text-base leading-6 text-ui-fg-subtle">
        Your orders and their status will show here.
      </p>
      <LocalizedClientLink
        href="/store"
        className="mt-3 inline-flex h-12 items-center justify-center bg-nigaar-ink px-8 text-[13px] font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-black"
        data-testid="continue-shopping-button"
      >
        Shop all
      </LocalizedClientLink>
    </div>
  )
}

export default OrderOverview
