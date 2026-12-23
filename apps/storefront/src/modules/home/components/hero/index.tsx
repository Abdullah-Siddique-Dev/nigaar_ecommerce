import Image from "next/image"

import { STORE_NAME } from "@lib/util/site"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import ProductTile from "@modules/home/components/product-tile"

type HeroProps = {
  imageUrl: string
  imageAlt: string
  collectionHref: string
  products: HttpTypes.StoreProduct[]
}

const Hero = ({ imageUrl, imageAlt, collectionHref, products }: HeroProps) => {
  const [left, right] = products

  return (
    <section className="w-full overflow-hidden bg-nigaar-cream">
      <div className="content-container pb-14 pt-7 small:pb-24 small:pt-9">
        {/* The name is about 4 times as wide as its font size, so it fills the container. */}
        <h1 className="select-none whitespace-nowrap text-center font-display text-[length:calc((100vw_-_3rem)/4.02)] small:text-[length:min((100vw_-_4rem)/4.02,21.6rem)] font-medium uppercase leading-[0.76] tracking-[-0.03em] text-nigaar-ink">
          {STORE_NAME}
        </h1>

        <div className="grid grid-cols-2 gap-x-4 gap-y-9 small:grid-cols-12 small:gap-x-6">
          <div className="relative z-10 col-span-2 -mt-[2.5vw] aspect-[4/5] overflow-hidden bg-nigaar-sand motion-safe:animate-photo-reveal small:col-span-5 small:col-start-4 small:row-start-1 large:-mt-9">
            <Image
              src={imageUrl}
              alt={imageAlt}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 580px"
              className="object-cover"
            />
          </div>

          <div className="col-span-2 flex flex-col items-start gap-y-6 small:col-span-3 small:col-start-1 small:row-start-1 small:self-start small:pt-12">
            <p className="max-w-[17em] text-balance text-xl leading-snug text-nigaar-ink medium:text-[22px]">
              Coats, knitwear and tailoring for the new season.
            </p>
            <div className="flex w-full flex-wrap items-center gap-x-7 gap-y-4">
              <LocalizedClientLink
                href="/store"
                className="btn-ink w-full xsmall:w-auto"
              >
                Shop now
              </LocalizedClientLink>
              <LocalizedClientLink
                href={collectionHref}
                className="link-ink text-[15px]"
              >
                See the collection
              </LocalizedClientLink>
            </div>
          </div>

          {left && (
            <div className="small:col-span-2 small:col-start-1 small:row-start-1 small:hidden small:self-end medium:block">
              <ProductTile
                product={left}
                photoWidth={500}
                sizes="(max-width: 1024px) 50vw, 220px"
              />
            </div>
          )}

          {right && (
            <div className="small:col-span-3 small:col-start-10 small:row-start-1 small:self-center">
              <ProductTile
                product={right}
                photoWidth={700}
                sizes="(max-width: 1024px) 50vw, 340px"
              />
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Hero
