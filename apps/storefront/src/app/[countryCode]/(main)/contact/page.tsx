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
  title: "Contact",
  description: `How to contact ${STORE_NAME}.`,
}

export default function ContactPage() {
  return (
    <PolicyPage title="Contact">
      <PlaceholderNotice />
      <p>
        Questions about an order, sizing, delivery or returns? The{" "}
        {STORE_NAME} team is happy to help. Please include your order number
        so we can find your order quickly.
      </p>
      <PolicySection title="Get in touch">
        <p>Our email and WhatsApp contact details will be published here.</p>
      </PolicySection>
    </PolicyPage>
  )
}
