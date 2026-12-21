import { ArrowPath, CheckCircle, ShieldCheck, TruckFast } from "@medusajs/icons"

import { StorePolicies } from "@lib/util/store-policies"

const deliveryText = (policies: StorePolicies | null) => {
  if (!policies) {
    return "Tracked to your door"
  }
  const min = policies.handlingDays.min + policies.transitDays.min
  const max = policies.handlingDays.max + policies.transitDays.max
  return min === max
    ? `Within ${max} business days`
    : `Within ${min}-${max} business days`
}

const returnsText = (policies: StorePolicies | null) => {
  if (!policies) {
    return "Simple and hassle-free"
  }
  const prefix = policies.freeReturns ? "Free returns" : "Returns"
  return `${prefix} within ${policies.returnWindowDays} days`
}

export default function TrustBadges({
  policies,
}: {
  policies: StorePolicies | null
}) {
  const badges = [
    { icon: TruckFast, title: "Fast delivery", text: deliveryText(policies) },
    { icon: ArrowPath, title: "Easy returns", text: returnsText(policies) },
    { icon: CheckCircle, title: "Quality assured", text: "Made to last" },
    { icon: ShieldCheck, title: "Secure payment", text: "Encrypted checkout" },
  ]

  return (
    <section className="bg-nigaar-cream border-y border-nigaar-stone/60">
      <ul className="content-container grid grid-cols-2 small:grid-cols-4 gap-6 py-8">
        {badges.map(({ icon: Icon, title, text }) => (
          <li key={title} className="flex items-center gap-x-3 text-nigaar-ink">
            <Icon className="shrink-0" />
            <div className="flex flex-col">
              <span className="text-[11px] uppercase tracking-[0.18em]">
                {title}
              </span>
              <span className="text-xs text-nigaar-ink/60">{text}</span>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
