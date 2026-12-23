import { StorePolicies } from "@lib/util/store-policies"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const deliveryText = (policies: StorePolicies | null) => {
  if (!policies) {
    return "Tracked to your door"
  }
  const min = policies.handlingDays.min + policies.transitDays.min
  const max = policies.handlingDays.max + policies.transitDays.max
  return min === max
    ? `Within ${max} business days`
    : `Within ${min} to ${max} business days`
}

const returnsText = (policies: StorePolicies | null) => {
  if (!policies) {
    return "See our return policy"
  }
  const prefix = policies.freeReturns ? "Free within" : "Within"
  return `${prefix} ${policies.returnWindowDays} days`
}

export default function ServiceBand({
  policies,
  countryCode,
}: {
  policies: StorePolicies | null
  countryCode: string
}) {
  const facts = [
    { title: "Delivery", text: deliveryText(policies) },
    { title: "Returns", text: returnsText(policies) },
    countryCode === "pk"
      ? { title: "Cash on delivery", text: "Pay when your order arrives" }
      : { title: "Secure checkout", text: "Your details are encrypted" },
  ]

  return (
    <section className="bg-nigaar-ink text-white">
      <ul className="content-container grid grid-cols-2 gap-x-6 gap-y-8 py-9 small:grid-cols-4 small:py-11">
        {facts.map(({ title, text }) => (
          <li key={title} className="flex flex-col gap-y-1">
            <span className="font-display text-xl uppercase tracking-[0.04em] medium:text-2xl">
              {title}
            </span>
            <span className="text-[15px] leading-snug text-white/75">
              {text}
            </span>
          </li>
        ))}
        <li>
          <LocalizedClientLink
            href="/contact"
            className="group flex flex-col gap-y-1"
          >
            <span className="font-display text-xl uppercase tracking-[0.04em] medium:text-2xl">
              Need help?
            </span>
            <span className="text-[15px] leading-snug text-white/75 underline decoration-1 underline-offset-4 group-hover:text-white">
              Contact us
            </span>
          </LocalizedClientLink>
        </li>
      </ul>
    </section>
  )
}
