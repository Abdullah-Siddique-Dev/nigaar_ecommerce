import { Metadata } from "next"

import { getStorePolicies } from "@lib/data/store-policies"
import {
  PlaceholderNotice,
  PoliciesUnavailable,
  PolicyPage,
  PolicySection,
} from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Return policy",
  description: "How to return items and get a refund.",
}

export default async function ReturnsPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const { current } = await getStorePolicies(countryCode)

  return (
    <PolicyPage title="Return policy">
      <PlaceholderNotice />
      {current ? (
        <PolicySection title="Return window">
          <p>
            You can return or exchange items within {current.returnWindowDays}{" "}
            days of delivery.{" "}
            {current.freeReturns
              ? "Return shipping is free."
              : "Return shipping costs are paid by the customer."}
          </p>
        </PolicySection>
      ) : (
        <PoliciesUnavailable />
      )}
      <PolicySection title="Condition">
        <p>
          Items must be unworn, unwashed and returned with their original tags
          and packaging. For hygiene reasons, items that have been worn or
          altered cannot be accepted.
        </p>
      </PolicySection>
      <PolicySection title="How to return">
        <p>
          Contact us with your order number and the items you want to return.
          We will confirm the return and share the address to send them to.
        </p>
      </PolicySection>
      <PolicySection title="Exchanges">
        <p>
          Need a different size? Request an exchange the same way. We send the
          new size once the original item reaches us, subject to stock.
        </p>
      </PolicySection>
      <PolicySection title="Refunds">
        <p>
          Refunds are issued within 7 business days of the return reaching us.
          Cash on delivery orders are refunded by bank transfer or mobile
          wallet. Original shipping charges are not refunded.
        </p>
      </PolicySection>
    </PolicyPage>
  )
}
