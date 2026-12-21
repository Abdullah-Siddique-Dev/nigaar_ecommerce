import Image from "next/image"

import { STORE_NAME } from "@lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type HeroProps = {
  imageUrl?: string | null
  imageAlt?: string
  productHandle?: string | null
}

const Hero = ({ imageUrl, imageAlt = "", productHandle }: HeroProps) => {
  return (
    <section className="relative w-full overflow-hidden bg-nigaar-cream border-b border-nigaar-stone/60">
      <div className="content-container relative flex flex-col items-center pt-10 small:pt-14 pb-12 small:pb-16">
        <h1 className="font-display uppercase text-nigaar-ink leading-[0.8] tracking-[-0.02em] text-[19vw] small:text-[16vw] large:text-[14rem] whitespace-nowrap select-none">
          {STORE_NAME}
        </h1>

        <div className="relative -mt-[9vw] small:-mt-[8vw] large:-mt-28 flex flex-col items-center">
          {imageUrl && (
            <LocalizedClientLink
              href={productHandle ? `/products/${productHandle}` : "/store"}
              className="relative block w-[220px] h-[260px] small:w-[340px] small:h-[400px]"
            >
              <Image
                src={imageUrl}
                alt={imageAlt}
                fill
                priority
                sizes="(max-width: 1024px) 220px, 340px"
                className="object-contain drop-shadow-[0_24px_24px_rgba(21,20,19,0.25)]"
              />
            </LocalizedClientLink>
          )}
          <div
            aria-hidden
            className="h-14 w-[200px] small:h-24 small:w-[320px] bg-gradient-to-b from-nigaar-stone to-nigaar-taupe/70 shadow-[inset_0_2px_0_rgba(255,255,255,0.35)]"
          />
        </div>

        <div className="mt-10 grid w-full grid-cols-2 items-end gap-6 small:absolute small:inset-x-0 small:bottom-16 small:mt-0 small:px-8 medium:px-12">
          <div className="flex flex-col items-start gap-y-4">
            <p className="text-sm small:text-base uppercase tracking-[0.18em] leading-tight text-nigaar-ink">
              Crafted
              <br />
              to endure
            </p>
            <LocalizedClientLink
              href="/store"
              className="bg-nigaar-ink text-white text-[11px] uppercase tracking-[0.2em] px-6 py-3 hover:bg-black transition-colors"
            >
              Shop now
            </LocalizedClientLink>
          </div>
          <div className="flex flex-col items-end gap-y-4 text-right text-nigaar-ink">
            <p className="text-sm small:text-base uppercase tracking-[0.18em] leading-tight">
              Collection
              <br />
              No. 1
            </p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-nigaar-taupe">
              New season
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
