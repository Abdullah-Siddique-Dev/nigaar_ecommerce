import { convertToLocale } from "@lib/util/money"
import { formatDayRange, StorePolicies } from "@lib/util/store-policies"

export const formatShippingRate = (rate: number, currencyCode: string) =>
  rate === 0 ? "Free" : convertToLocale({ amount: rate, currency_code: currencyCode })

export const PolicyPage = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <div className="content-container py-16 max-w-3xl" data-testid="policy-page">
    <h1 className="page-title mb-10">{title}</h1>
    <div className="flex flex-col gap-6 text-sm leading-7 text-nigaar-ink">
      {children}
    </div>
  </div>
)

export const PolicySection = ({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) => (
  <section className="flex flex-col gap-3 border-t border-nigaar-stone pt-6">
    <h2 className="label-caps text-nigaar-ink">{title}</h2>
    <div className="flex flex-col gap-3">{children}</div>
  </section>
)

export const PoliciesUnavailable = () => (
  <p className="text-nigaar-taupe">
    Policy details for this region haven&apos;t been published yet.
  </p>
)

export const ShippingSummary = ({
  policies,
  currencyCode,
}: {
  policies: StorePolicies
  currencyCode: string
}) => (
  <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2">
    <dt className="text-nigaar-taupe">Shipping rate</dt>
    <dd>{formatShippingRate(policies.shippingRate, currencyCode)}</dd>
    <dt className="text-nigaar-taupe">Processing time</dt>
    <dd>{formatDayRange(policies.handlingDays)} business days</dd>
    <dt className="text-nigaar-taupe">Delivery time</dt>
    <dd>{formatDayRange(policies.transitDays)} business days after dispatch</dd>
  </dl>
)

export const PlaceholderNotice = () => (
  <p
    className="border border-nigaar-stone bg-nigaar-sand px-4 py-3 text-xs text-nigaar-taupe"
    data-testid="policy-placeholder"
  >
    Draft: this page is being finalised and may change.
  </p>
)
