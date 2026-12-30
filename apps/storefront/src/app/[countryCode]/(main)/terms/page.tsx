import { Metadata } from "next"

import { STORE_NAME } from "@lib/util/site"
import {
  PlaceholderNotice,
  PolicyPage,
  PolicySection,
} from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Terms of service",
  description: `Terms that apply to purchases from ${STORE_NAME}.`,
}

export default function TermsPage() {
  return (
    <PolicyPage title="Terms of service">
      <PlaceholderNotice />
      <PolicySection title="Orders">
        <p>
          By placing an order with {STORE_NAME} you agree to these terms. An
          order is confirmed when the page with your order number appears. We
          may cancel an order if an item is out of stock, a price was shown in
          error, or delivery details cannot be verified; any payment made is
          refunded in full.
        </p>
      </PolicySection>
      <PolicySection title="Prices and payment">
        <p>
          Prices are shown at checkout in your region&apos;s currency and may
          change without notice. Orders can be paid by cash on delivery or by
          the online methods shown at checkout.
        </p>
      </PolicySection>
      <PolicySection title="Products">
        <p>
          We show colours and details as accurately as we can, but screens
          vary and small differences from the photos are possible.
        </p>
      </PolicySection>
      <PolicySection title="Delivery, returns and refunds">
        <p>
          Delivery times are estimates. Returns, exchanges and refunds follow
          our shipping and return policies.
        </p>
      </PolicySection>
    </PolicyPage>
  )
}
