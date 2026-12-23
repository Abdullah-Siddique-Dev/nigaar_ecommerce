import Image from "next/image"

import { STORE_NAME } from "@lib/util/site"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

type HeroProps = {
  imageUrl: string
  imageAlt: string
}

const Hero = ({ imageUrl, imageAlt }: HeroProps) => {
  return (
    <section className="relative w-full overflow-hidden bg-nigaar-cream">
      <div className="content-container relative flex flex-col items-center pt-8 small:pt-10 pb-10 small:pb-14">
        <h1 className="relative z-0 w-full text-center font-display font-medium uppercase leading-none tracking-[-0.03em] text-nigaar-ink text-[21vw] small:text-[17vw] 2xlarge:text-[19rem] select-none">
          {STORE_NAME}
        </h1>

        <div className="relative z-10 -mt-[7vw] small:-mt-[5vw] 2xlarge:-mt-[5.5rem] w-[62vw] max-w-[400px] small:w-[30vw]">
          <div className="relative aspect-[3/4] w-full overflow-hidden shadow-[0_30px_60px_-20px_rgba(21,20,19,0.45)]">
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 62vw, 400px"
              className="object-cover"
            />
          </div>
        </div>

        <div className="mt-10 grid w-full grid-cols-2 items-end gap-6 small:absolute small:inset-x-0 small:bottom-14 small:mt-0 small:px-8 medium:px-12">
          <div className="flex flex-col items-start gap-y-5">
            <p className="text-sm small:text-base uppercase tracking-[0.2em] leading-snug text-nigaar-ink">
              Crafted
              <br />
              to endure
            </p>
            <LocalizedClientLink
              href="/store"
              className="bg-nigaar-ink text-white text-[11px] uppercase tracking-[0.22em] px-7 py-3.5 hover:bg-black transition-colors"
            >
              Shop now
            </LocalizedClientLink>
          </div>
          <div className="flex flex-col items-end gap-y-5 text-right text-nigaar-ink">
            <p className="text-sm small:text-base uppercase tracking-[0.2em] leading-snug">
              Collection
              <br />
              No. 1
            </p>
            <LocalizedClientLink
              href="/collections/new-season"
              className="text-[11px] uppercase tracking-[0.22em] text-nigaar-taupe underline-offset-4 hover:underline"
            >
              New season &rarr;
            </LocalizedClientLink>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Hero
