import { Metadata } from "next"

import { getStorePolicies } from "@lib/data/store-policies"
import {
  PlaceholderNotice,
  PoliciesUnavailable,
  PolicyPage,
  PolicySection,
  ShippingSummary,
} from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Shipping information",
  description: "Shipping rates and delivery times.",
}

export default async function ShippingPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const { current, currencyCode } = await getStorePolicies(countryCode)

  return (
    <PolicyPage title="Shipping information">
      <PlaceholderNotice />
      {current ? (
        <PolicySection title="Rates and delivery times">
          <p>
            Orders to {countryCode.toUpperCase()} ship with the following rates
            and delivery times. Available methods and the final cost are shown
            at checkout before you place your order.
          </p>
          <ShippingSummary policies={current} currencyCode={currencyCode} />
        </PolicySection>
      ) : (
        <PoliciesUnavailable />
      )}
      <PolicySection title="Delivery options">
        <p>
          Choose Standard or Express delivery at checkout. Express is the
          faster option where available. Delivery to remote areas may take
          longer than the times shown above.
        </p>
      </PolicySection>
      <PolicySection title="Cash on delivery">
        <p>
          Pay in cash when your order arrives. Please keep the exact amount
          ready; our courier partner may not carry change. Orders that are
          refused at the door may affect future cash on delivery orders.
        </p>
      </PolicySection>
      <PolicySection title="Order tracking">
        <p>
          Signed-in customers can see every order and its status under Account
          &gt; Orders. The status changes to &quot;On its way&quot; once your
          order is dispatched. If you order without an account, keep your order
          number so we can find your order.
        </p>
      </PolicySection>
    </PolicyPage>
  )
}
