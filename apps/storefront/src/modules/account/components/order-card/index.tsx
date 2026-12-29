import { formatDate } from "@lib/util/format-date"
import { convertToLocale } from "@lib/util/money"
import { getOrderStatus } from "@lib/util/order-status"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import Thumbnail from "@modules/products/components/thumbnail"

const MAX_TILES = 4

type OrderCardProps = {
  order: HttpTypes.StoreOrder
}

const OrderCard = ({ order }: OrderCardProps) => {
  const items = order.items ?? []
  const quantity = items.reduce((total, item) => total + item.quantity, 0)
  // The last tile says how many products are left out.
  const shown = items.length > MAX_TILES ? items.slice(0, MAX_TILES - 1) : items
  const hidden = items.length - shown.length

  return (
    <LocalizedClientLink
      href={`/account/orders/details/${order.id}`}
      className="flex h-full flex-col border border-nigaar-stone p-5 transition-colors hover:border-nigaar-ink"
      data-testid="order-card"
    >
      <span
        className="text-sm font-medium uppercase leading-6 tracking-[0.12em]"
        data-testid="order-status"
      >
        {getOrderStatus(order)}
      </span>
      <span className="mt-1 font-display text-2xl font-medium uppercase leading-9 tracking-[0.04em]">
        Order #<span data-testid="order-display-id">{order.display_id}</span>
      </span>
      <span className="text-base leading-6 text-ui-fg-subtle">
        <span data-testid="order-created-at">
          {formatDate(order.created_at)}
        </span>
        {" · "}
        {quantity === 1 ? "1 item" : `${quantity} items`}
      </span>
      <span className="text-base leading-6" data-testid="order-amount">
        {convertToLocale({
          amount: order.total,
          currency_code: order.currency_code,
        })}
      </span>
      <span className="mt-auto grid grid-cols-4 gap-x-2 pt-5">
        {shown.map((item) => (
          <Thumbnail
            key={item.id}
            thumbnail={item.thumbnail}
            alt={item.product_title ?? item.title}
            size="full"
            data-testid="order-item"
          />
        ))}
        {!!hidden && (
          <span className="flex aspect-[3/4] items-center justify-center bg-nigaar-sand text-base">
            <span aria-hidden>+{hidden}</span>
            <span className="sr-only">{`and ${hidden} more products`}</span>
          </span>
        )}
      </span>
    </LocalizedClientLink>
  )
}

export default OrderCard
