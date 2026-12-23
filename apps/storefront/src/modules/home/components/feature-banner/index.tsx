import Image from "next/image"

import LocalizedClientLink from "@modules/common/components/localized-client-link"

export default function FeatureBanner({
  href,
  imageUrl,
  imageAlt,
}: {
  href: string
  imageUrl: string
  imageAlt: string
}) {
  return (
    <section className="relative w-full overflow-hidden bg-nigaar-sand">
      <div className="relative h-[560px] small:h-[640px]">
        <Image
          src={imageUrl}
          alt={imageAlt}
          fill
          sizes="100vw"
          className="object-cover"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-nigaar-sand via-nigaar-sand/85 to-nigaar-sand/40 small:bg-gradient-to-r small:via-nigaar-sand/40 small:to-transparent"
        />
        <div className="content-container relative flex h-full flex-col justify-end pb-12 small:justify-center small:pb-0">
          <div className="flex max-w-md flex-col items-start gap-y-5 text-nigaar-ink">
            <span className="text-[11px] uppercase tracking-[0.28em] text-nigaar-taupe">
              New season &mdash;
            </span>
            <h2 className="font-display font-medium uppercase leading-[0.9] text-6xl small:text-8xl">
              Quiet
              <br />
              Textures
            </h2>
            <p className="max-w-sm text-sm leading-relaxed text-nigaar-ink/75">
              Wool, linen and brushed cotton in a palette of stone, camel and
              charcoal. Pieces made to be worn, not replaced.
            </p>
            <LocalizedClientLink
              href={href}
              className="bg-nigaar-ink text-white text-[11px] uppercase tracking-[0.22em] px-7 py-3.5 hover:bg-black transition-colors"
            >
              Explore collection
            </LocalizedClientLink>
          </div>
        </div>
      </div>
    </section>
  )
}
