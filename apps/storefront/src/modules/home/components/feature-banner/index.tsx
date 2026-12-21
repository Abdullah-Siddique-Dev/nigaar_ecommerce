import Image from "next/image"

import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default function FeatureBanner({
  collection,
  imageUrl,
  imageAlt = "",
}: {
  collection?: Pick<HttpTypes.StoreCollection, "title" | "handle"> | null
  imageUrl?: string | null
  imageAlt?: string
}) {
  const href = collection ? `/collections/${collection.handle}` : "/store"
  const title = collection?.title ?? "The new edit"

  return (
    <section className="bg-nigaar-sand">
      <div className="content-container grid grid-cols-1 small:grid-cols-2 items-center gap-10 py-16 small:py-24">
        <div className="flex flex-col items-start gap-y-5 text-nigaar-ink">
          <span className="text-[11px] uppercase tracking-[0.25em] text-nigaar-taupe">
            Collection &mdash;
          </span>
          <h2 className="font-display uppercase leading-[0.9] text-5xl small:text-7xl">
            {title}
          </h2>
          <p className="max-w-sm text-sm text-nigaar-ink/70">
            Explore our latest pieces, chosen for lasting materials and
            considered craftsmanship.
          </p>
          <LocalizedClientLink
            href={href}
            className="bg-nigaar-ink text-white text-[11px] uppercase tracking-[0.2em] px-6 py-3 hover:bg-black transition-colors"
          >
            Explore collection
          </LocalizedClientLink>
        </div>

        <div className="relative h-[320px] small:h-[420px] w-full">
          {imageUrl && (
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-contain drop-shadow-[0_24px_24px_rgba(21,20,19,0.2)]"
            />
          )}
          <div
            aria-hidden
            className="absolute bottom-0 inset-x-[10%] h-10 bg-nigaar-stone/80"
          />
        </div>
      </div>
    </section>
  )
}
