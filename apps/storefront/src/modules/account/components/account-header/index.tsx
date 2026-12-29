import { OrderSummary } from "@lib/data/orders"
import { formatDate } from "@lib/util/format-date"
import { getOrderStatus } from "@lib/util/order-status"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type AccountHeaderProps = {
  customer: HttpTypes.StoreCustomer
  /** `null` when the orders could not be loaded. */
  orders: OrderSummary | null
}

const getInitials = ({
  first_name,
  last_name,
  email,
}: HttpTypes.StoreCustomer) =>
  [first_name, last_name]
    .map((name) => Array.from(name?.trim() ?? "")[0] ?? "")
    .join("") || email.slice(0, 1)

/** The band above every account page. */
const AccountHeader = ({ customer, orders }: AccountHeaderProps) => {
  const name = [customer.first_name, customer.last_name]
    .filter(Boolean)
    .join(" ")
  const stats = [
    orders && {
      label: "Orders",
      value: orders.count,
      href: "/account/orders",
      testId: "orders-count",
    },
    {
      label: "Addresses",
      value: customer.addresses.length,
      href: "/account/settings#addresses",
      testId: "addresses-count",
    },
    orders?.latest && {
      label: "Latest order",
      value: getOrderStatus(orders.latest),
      href: `/account/orders/details/${orders.latest.id}`,
      testId: "latest-order-status",
    },
  ].filter((stat) => !!stat)

  return (
    <div className="bg-nigaar-sand" data-testid="account-header">
      <div className="content-container flex flex-col gap-y-7 py-8 small:flex-row small:items-center small:justify-between small:gap-x-10 small:py-12">
        <div className="flex min-w-0 items-center gap-x-5">
          <span
            aria-hidden
            className="flex h-16 w-16 shrink-0 items-center justify-center bg-nigaar-ink font-display text-2xl uppercase tracking-[0.04em] text-nigaar-cream small:h-20 small:w-20 small:text-3xl"
          >
            {getInitials(customer)}
          </span>
          <div className="min-w-0">
            <p
              className="line-clamp-2 break-words font-display text-3xl font-medium uppercase leading-tight tracking-[0.02em] small:text-4xl"
              data-testid="customer-name"
            >
              {name || customer.email}
            </p>
            {customer.created_at && (
              <p className="mt-1 text-base leading-6 text-ui-fg-subtle">
                Member since{" "}
                {formatDate(customer.created_at, {
                  month: "long",
                  year: "numeric",
                })}
              </p>
            )}
          </div>
        </div>
        <ul className="grid shrink-0 grid-cols-3 gap-x-4 border-t border-nigaar-stone pt-5 small:flex small:gap-x-12 small:border-0 small:pt-0">
          {stats.map(({ label, value, href, testId }) => (
            <li key={label}>
              <LocalizedClientLink href={href} className="group block">
                <span
                  className="block font-display text-xl leading-7 small:text-3xl small:leading-9"
                  data-testid={testId}
                >
                  {value}
                </span>
                <span className="block text-base leading-6 text-ui-fg-subtle underline-offset-4 group-hover:underline">
                  {label}
                </span>
              </LocalizedClientLink>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default AccountHeader
