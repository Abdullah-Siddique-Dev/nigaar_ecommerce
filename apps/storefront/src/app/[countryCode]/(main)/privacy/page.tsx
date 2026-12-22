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
  title: "Privacy policy",
  description: `How ${STORE_NAME} collects and uses personal data.`,
}

export default function PrivacyPage() {
  return (
    <PolicyPage title="Privacy policy">
      <PlaceholderNotice />
      <PolicySection title="What we collect">
        <p>
          {STORE_NAME} collects the information you give us when you place an
          order or create an account: your name, email address, phone number
          and delivery address, and the items you buy.
        </p>
      </PolicySection>
      <PolicySection title="How we use it">
        <p>
          We use this information to process and deliver your order, contact
          you about it, and provide customer service. We do not sell your
          personal information.
        </p>
      </PolicySection>
      <PolicySection title="Who we share it with">
        <p>
          We share only what is needed with our courier partners to deliver
          your order and with payment providers to process online payments.
          Card and wallet details are handled by the payment provider and are
          not stored by {STORE_NAME}.
        </p>
      </PolicySection>
      <PolicySection title="Cookies">
        <p>
          Cookies keep your cart and sign-in session working. They are not used
          for advertising.
        </p>
      </PolicySection>
      <PolicySection title="Your choices">
        <p>
          You can view and update your details in your account at any time, or
          contact us to have your account and personal information deleted.
        </p>
      </PolicySection>
    </PolicyPage>
  )
}
